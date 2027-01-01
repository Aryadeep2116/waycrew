import type Database from 'better-sqlite3';
import {randomUUID,randomBytes,createHash} from 'node:crypto';
import {chapters,plans,evaluateChallenges,type ChallengeEvent} from '../src/content.js';
import {defaultPreferences,type CompletionInput,type CrewNoteInput,type CrewRow,type GuestRow,type Preferences,type WorkoutRow} from './types.js';

export class AppError extends Error{constructor(public status:number,message:string){super(message);}}
export const id=()=>randomUUID();
export const hash=(value:string)=>createHash('sha256').update(value).digest('hex');
export function dayKey(time:Date,timezone:string){return new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).format(time);}
export function validTimezone(value:string){try{new Intl.DateTimeFormat('en',{timeZone:value});return true;}catch{return false;}}
export function nextReset(time:Date,timezone:string){let low=time.getTime(),high=low+27*3600000;const current=dayKey(time,timezone);while(high-low>1000){const middle=Math.floor((low+high)/2);if(dayKey(new Date(middle),timezone)===current)low=middle;else high=middle;}return new Date(Math.ceil(high/1000)*1000).toISOString();}
export class Game{
 constructor(public db:Database.Database,public clock:()=>Date=()=>new Date()){}
 now(){return this.clock().toISOString();}
 guest(guestId:string){const row=this.db.prepare('SELECT * FROM guests WHERE id=?').get(guestId) as GuestRow|undefined;if(!row)throw new AppError(401,'Guest session expired. Start again.');return row;}
 crew(guestId:string){const row=this.db.prepare('SELECT c.* FROM crews c JOIN memberships m ON m.crew_id=c.id WHERE m.guest_id=?').get(guestId) as CrewRow|undefined;if(!row)throw new AppError(404,'No current crew.');return row;}
 preferences(guestId:string){return JSON.parse((this.db.prepare('SELECT value FROM preferences WHERE guest_id=?').get(guestId) as {value:string}).value) as Preferences;}
 newGuest(nickname='You',demo=false,preferences:Partial<Preferences>={}){const guestId=id();this.db.prepare('INSERT INTO guests VALUES(?,?,?,?,?)').run(guestId,nickname,['fern','moon','star','peak'][Math.floor(Math.random()*4)],demo?1:0,this.now());this.db.prepare('INSERT INTO preferences VALUES(?,?)').run(guestId,JSON.stringify({...defaultPreferences,...preferences}));return guestId;}
 createCrew(guestId:string,name='My trail',timezone='UTC'){
  if(!validTimezone(timezone))throw new AppError(400,'Choose a valid IANA time zone.');
  if(this.db.prepare('SELECT 1 FROM memberships WHERE guest_id=?').get(guestId))this.leave(guestId,false);
  const crewId=id();this.db.prepare('INSERT INTO crews VALUES(?,?,?,?,?,?,?)').run(crewId,name,timezone,guestId,this.guest(guestId).demo,0,this.now());this.db.prepare('INSERT INTO memberships VALUES(?,?,?)').run(guestId,crewId,this.now());this.db.prepare('INSERT INTO expeditions VALUES(?,?,1,0,NULL)').run(id(),crewId);return crewId;
 }
 total(crewId:string){return (this.db.prepare('SELECT COUNT(*) n FROM daily_credits WHERE crew_id=?').get(crewId) as {n:number}).n;}
 progress(crewId:string){const total=this.total(crewId),season=Math.floor(total/42)+1,chapterIndex=Math.floor((total%42)/7),chapterLights=total%7;const row=this.db.prepare('SELECT branch_id FROM chapter_states WHERE crew_id=? AND season=? AND chapter_index=?').get(crewId,season,chapterIndex) as {branch_id:string|null}|undefined;const signals=this.db.prepare('SELECT s.id,s.guest_id guestId,g.nickname,s.branch_id branchId,s.created_at createdAt FROM signals s JOIN guests g ON g.id=s.guest_id WHERE s.crew_id=? AND s.season=? AND s.chapter_index=? ORDER BY s.created_at DESC').all(crewId,season,chapterIndex);return {total,season,chapterIndex,chapterLights,branchId:row?.branch_id??null,signals};}
 workout(guestId:string){const row=this.db.prepare("SELECT * FROM workout_sessions WHERE guest_id=? AND status IN ('active','paused','ready') ORDER BY started_at DESC LIMIT 1").get(guestId) as WorkoutRow|undefined;return row?this.advanceWorkout(row):null;}
 advanceWorkout(row:WorkoutRow){
  const plan=plans.find(p=>p.id===row.plan_id);if(!plan)throw new AppError(409,'This mission is no longer available.');
  const now=this.clock().getTime();let delta=row.status==='active'&&row.segment_started_at!==null?Math.max(0,(now-row.segment_started_at)/1000):0;
  while(delta>0&&row.block_index<plan.blocks.length){const left=plan.blocks[row.block_index].seconds-row.block_elapsed,used=Math.min(left,delta);row.block_elapsed+=used;row.active_seconds+=used;delta-=used;if(row.block_elapsed>=plan.blocks[row.block_index].seconds){row.block_index++;row.block_elapsed=0;}}
  if(row.block_index>=plan.blocks.length)row.status='ready';row.segment_started_at=row.status==='active'?now:null;row.updated_at=this.now();
  this.db.prepare('UPDATE workout_sessions SET status=?,block_index=?,block_elapsed=?,active_seconds=?,segment_started_at=?,updated_at=? WHERE id=?').run(row.status,row.block_index,row.block_elapsed,row.active_seconds,row.segment_started_at,row.updated_at,row.id);
  return {id:row.id,planId:row.plan_id,crewId:row.crew_id,status:row.status,blockIndex:row.block_index,blockElapsed:row.block_elapsed,activeSeconds:row.active_seconds,startedAt:row.started_at,segmentStartedAt:row.segment_started_at,updatedAt:row.updated_at};
 }
 startWorkout(guestId:string,planId:string){if(!plans.some(p=>p.id===planId))throw new AppError(400,'Unknown mission.');if(this.workout(guestId))throw new AppError(409,'Resume or discard your unfinished session first.');const crew=this.crew(guestId),workoutId=id();this.db.prepare('INSERT INTO workout_sessions VALUES(?,?,?,?,?,0,0,0,?,?,?)').run(workoutId,guestId,crew.id,planId,'active',this.clock().getTime(),this.now(),this.now());this.db.prepare('INSERT INTO mission_assignments VALUES(?,?,?,?)').run(id(),guestId,planId,this.now());return this.workout(guestId);}
 updateWorkout(guestId:string,workoutId:string,action:string){const row=this.db.prepare('SELECT * FROM workout_sessions WHERE id=? AND guest_id=?').get(workoutId,guestId) as WorkoutRow|undefined;if(!row)throw new AppError(404,'Session not found.');if(!['active','paused','ready'].includes(row.status))throw new AppError(409,'This session is already closed.');this.advanceWorkout(row);if(action==='discard')row.status='discarded';else if(action==='pause'&&row.status==='active')row.status='paused';else if(action==='resume'&&row.status==='paused')row.status='active';else if(action==='skip'&&row.status!=='ready'){row.block_index++;row.block_elapsed=0;if(row.block_index>=(plans.find(p=>p.id===row.plan_id)?.blocks.length??0))row.status='ready';}row.segment_started_at=row.status==='active'?this.clock().getTime():null;this.db.prepare('UPDATE workout_sessions SET status=?,block_index=?,block_elapsed=?,segment_started_at=?,updated_at=? WHERE id=?').run(row.status,row.block_index,row.block_elapsed,row.segment_started_at,this.now(),row.id);return this.workout(guestId);}
 complete(guestId:string,input:CompletionInput){return this.db.transaction(()=>{
  const existing=this.db.prepare('SELECT guest_id,result FROM completions WHERE id=?').get(input.eventId) as {guest_id:string;result:string}|undefined;
  if(existing){if(existing.guest_id!==guestId)throw new AppError(409,'Event identifier already used.');return JSON.parse(existing.result);}
  const crew=this.crew(guestId);if(input.crewId!==crew.id)throw new AppError(409,'This activity belongs to your previous crew. Rejoin that crew to save it.');
  const before=this.progress(crew.id);let seconds=input.kind==='rest'?0:input.seconds;
  if(input.kind==='guided'){
   const row=this.db.prepare('SELECT * FROM workout_sessions WHERE id=? AND guest_id=? AND crew_id=?').get(input.workoutId,guestId,crew.id) as WorkoutRow|undefined;
   if(!row||!['active','paused','ready'].includes(row.status))throw new AppError(409,'No unfinished session to confirm.');
   seconds=Math.floor(this.advanceWorkout(row).activeSeconds);this.db.prepare("UPDATE workout_sessions SET status='completed',segment_started_at=NULL WHERE id=?").run(row.id);
  }
  seconds=Math.floor(Math.max(0,Math.min(7200,seconds)));
  const now=this.now(),key=dayKey(this.clock(),crew.timezone),chapter=chapters[before.chapterIndex];
  const credited=seconds>=180&&!this.db.prepare('SELECT 1 FROM daily_credits WHERE guest_id=? AND crew_id=? AND day_key=?').get(guestId,crew.id,key);
  let branchId=before.branchId;
  if(credited&&before.chapterLights===2){
   const signal=this.db.prepare('SELECT branch_id FROM signals WHERE crew_id=? AND season=? AND chapter_index=? ORDER BY (guest_id != ?) DESC,created_at DESC LIMIT 1').get(crew.id,before.season,before.chapterIndex,guestId) as {branch_id:string}|undefined;
   branchId=chapter.branches.some(b=>b.id===input.branchId)?input.branchId!:signal?.branch_id??chapter.branches[0].id;
   this.db.prepare('INSERT INTO fork_choices VALUES(?,?,?,?,?,?,?)').run(id(),crew.id,guestId,before.season,before.chapterIndex,branchId,now);
  }
  const light=before.chapterLights+(credited?1:0),stop=credited?chapter.stops.find(s=>s.at===light):undefined;
  const reveal=light===3&&credited?chapter.branches.find(b=>b.id===branchId)?.scene??stop?.reveal:stop?.reveal;
  const result={before:before.total,after:before.total+(credited?1:0),credited,seconds,chapterId:chapter.id,branchId,reveal:reveal??(input.kind==='rest'?'Rest recorded. Your trail stays right here.':credited?'Another light joins the trail. The next stop is closer.':seconds<180?'Your effort is saved. Three active minutes light a beacon.':'Your minutes are saved. Your first light today is already on the trail.'),season:before.season,checkpoint:stop?.name??null};
  this.db.prepare('INSERT INTO completions VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)').run(input.eventId,guestId,crew.id,input.workoutId??null,input.kind,input.activity??(input.kind==='guided'?'Guided mission':input.kind==='rest'?'Rest':'Movement'),seconds,credited?1:0,key,before.season,chapter.id,branchId,JSON.stringify(result),now);
  if(credited){
   this.db.prepare('INSERT INTO daily_credits VALUES(?,?,?,?)').run(guestId,crew.id,key,input.eventId);
   this.db.prepare('INSERT INTO chapter_states VALUES(?,?,?,?,?) ON CONFLICT(crew_id,season,chapter_index) DO UPDATE SET lights=excluded.lights,branch_id=COALESCE(excluded.branch_id,chapter_states.branch_id)').run(crew.id,before.season,before.chapterIndex,light,branchId);
   this.db.prepare('INSERT INTO expeditions VALUES(?,?,?,?,?) ON CONFLICT(crew_id,season) DO UPDATE SET total=excluded.total,completed_at=excluded.completed_at').run(id(),crew.id,before.season,((before.total)%42)+1,(before.total+1)%42===0?now:null);
   if(light===7)this.db.prepare('INSERT OR IGNORE INTO collectibles VALUES(?,?,?,?,?,?)').run(id(),crew.id,before.season,chapter.id,chapter.collectible,now);
   if((before.total+1)%42===0)this.db.prepare('INSERT OR IGNORE INTO expeditions VALUES(?,?,?,0,NULL)').run(id(),crew.id,before.season+1);
  }
  this.db.prepare('INSERT INTO activity_events VALUES(?,?,?,?,?,?,?)').run(input.eventId,crew.id,guestId,input.kind,input.eventId,JSON.stringify(result),now);
  this.evaluateChallenges(crew.id,before.season);return result;
 })();}
 evaluateChallenges(crewId:string,season:number){
  const since=new Date(this.clock().getTime()-7*86400000).toISOString();
  const rows=this.db.prepare('SELECT c.id,c.guest_id guestId,c.kind type,c.activity,c.seconds,c.created_at createdAt,w.plan_id planId FROM completions c LEFT JOIN workout_sessions w ON w.id=c.workout_id WHERE c.crew_id=? AND c.created_at>=?').all(crewId,since) as (ChallengeEvent&{activity:string;planId:string|null})[];
  const events:ChallengeEvent[]=rows.map(e=>({...e,modality:e.planId?plans.find(p=>p.id===e.planId)?.modality:/walk/i.test(e.activity)?'walking':/seat/i.test(e.activity)?'seated':/stand/i.test(e.activity)?'standing':undefined}));
  const signals=this.db.prepare("SELECT id,guest_id guestId,'signal' type,created_at createdAt FROM signals WHERE crew_id=? AND created_at>=?").all(crewId,since) as ChallengeEvent[];
  events.push(...signals);
  const reactions=this.db.prepare('SELECT r.id,r.guest_id guestId,r.cheer,r.created_at createdAt,a.created_at eventAt FROM reactions r JOIN activity_events a ON a.id=r.event_id WHERE a.crew_id=? AND r.created_at>=?').all(crewId,since) as (ChallengeEvent&{cheer:string;eventAt:string})[];
  const recentSignals=[...signals].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  for(const r of reactions){events.push({...r,type:'cheer'});const signal=recentSignals.find(s=>s.createdAt<=r.eventAt);if(/thank/i.test(r.cheer)&&signal)events.push({...r,type:'thank-you',signalId:signal.id});}
  const members=(this.db.prepare('SELECT COUNT(*) n FROM memberships WHERE crew_id=?').get(crewId) as {n:number}).n;
  for(const challengeId of evaluateChallenges(events,members))this.db.prepare('INSERT OR IGNORE INTO challenge_progress VALUES(?,?,?,?)').run(crewId,challengeId,season,this.now());
 }
 invite(guestId:string){const crew=this.crew(guestId);if(crew.demo)throw new AppError(400,'Start your own trail to invite real friends.');if(crew.owner_id!==guestId)throw new AppError(403,'Only the crew owner can manage invitations.');this.db.prepare('UPDATE invites SET revoked=1 WHERE crew_id=?').run(crew.id);const token=randomBytes(24).toString('base64url'),code=randomBytes(6).toString('hex').toUpperCase(),expires=new Date(this.clock().getTime()+7*86400000).toISOString();this.db.prepare('INSERT INTO invites VALUES(?,?,?,?,?,0,?)').run(id(),crew.id,hash(token),hash(code),expires,this.now());return {token,code,expiresAt:expires};}
 lookupInvite(token:string){if(!/^[A-Za-z0-9_-]{8,64}$/.test(token))throw new AppError(400,'That invitation is malformed.');const row=this.db.prepare('SELECT i.*,c.name,c.archived FROM invites i JOIN crews c ON c.id=i.crew_id WHERE token_hash=? OR code_hash=?').get(hash(token),hash(token.toUpperCase())) as {crew_id:string;name:string;revoked:number;expires_at:string;archived:number}|undefined;if(!row)throw new AppError(404,'Invitation not found. Check the link or code.');if(row.revoked||row.archived)throw new AppError(410,'This invitation has been revoked. Ask for a new one.');if(row.expires_at<this.now())throw new AppError(410,'This invitation has expired. Ask for a new one.');return row;}
 previewInvite(token:string){const row=this.lookupInvite(token),count=(this.db.prepare('SELECT COUNT(*) n FROM memberships WHERE crew_id=?').get(row.crew_id) as {n:number}).n;return {name:row.name,members:count,full:count>=5};}
 join(guestId:string,token:string){return this.db.transaction(()=>{if(this.guest(guestId).demo)throw new AppError(400,'Start your own guest trail before joining.');const invite=this.lookupInvite(token),current=this.crew(guestId);if(current.id===invite.crew_id)return {alreadyJoined:true};if((this.db.prepare('SELECT COUNT(*) n FROM memberships WHERE crew_id=?').get(invite.crew_id) as {n:number}).n>=5)throw new AppError(409,'This crew is full (five friends).');this.leave(guestId,false);this.db.prepare('INSERT INTO memberships VALUES(?,?,?)').run(guestId,invite.crew_id,this.now());return {alreadyJoined:false};})();}
 leave(guestId:string,makeSolo=true){const crew=this.crew(guestId);this.db.prepare('DELETE FROM memberships WHERE guest_id=?').run(guestId);this.db.prepare("UPDATE workout_sessions SET status='discarded',segment_started_at=NULL WHERE guest_id=? AND status IN ('active','paused','ready')").run(guestId);const next=this.db.prepare('SELECT guest_id FROM memberships WHERE crew_id=? ORDER BY joined_at,guest_id LIMIT 1').get(crew.id) as {guest_id:string}|undefined;if(!next){this.db.prepare('UPDATE crews SET archived=1,owner_id=NULL WHERE id=?').run(crew.id);this.db.prepare('UPDATE invites SET revoked=1 WHERE crew_id=?').run(crew.id);}else if(crew.owner_id===guestId){this.db.prepare('UPDATE crews SET owner_id=? WHERE id=?').run(next.guest_id,crew.id);this.db.prepare('UPDATE invites SET revoked=1 WHERE crew_id=?').run(crew.id);}if(makeSolo)this.createCrew(guestId,'My trail',crew.timezone);}
 signal(guestId:string,branchId:string){const crew=this.crew(guestId),progress=this.progress(crew.id);if(progress.chapterLights!==2)throw new AppError(409,'Signals open at the second checkpoint.');if(!chapters[progress.chapterIndex].branches.some(b=>b.id===branchId))throw new AppError(400,'Unknown path.');this.db.prepare('INSERT INTO signals VALUES(?,?,?,?,?,?,?) ON CONFLICT(crew_id,guest_id,season,chapter_index) DO UPDATE SET branch_id=excluded.branch_id,created_at=excluded.created_at').run(id(),crew.id,guestId,progress.season,progress.chapterIndex,branchId,this.now());this.evaluateChallenges(crew.id,progress.season);}
 notes(crewId:string,guestId:string){
  return this.db.prepare('SELECT n.id,n.guest_id guestId,g.nickname,g.avatar,n.kind,n.body,n.remind_on remindOn,n.created_at createdAt,(SELECT COUNT(*) FROM crew_note_receipts r WHERE r.note_id=n.id) acks,EXISTS(SELECT 1 FROM crew_note_receipts r WHERE r.note_id=n.id AND r.guest_id=?) acknowledged FROM crew_notes n JOIN guests g ON g.id=n.guest_id WHERE n.crew_id=? ORDER BY n.created_at DESC,n.rowid DESC LIMIT 60').all(guestId,crewId);
 }
 postNote(guestId:string,input:CrewNoteInput){
  const body=input.body.trim().replace(/\s+/g,' ');
  if(body.length<1||body.length>160)throw new AppError(400,'Write a short note of up to 160 characters.');
  const crew=this.crew(guestId);
  let remindOn:string|null=null;
  if(input.kind==='reminder'){
   const today=dayKey(this.clock(),crew.timezone),day=input.remindOn??today;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||Number.isNaN(Date.parse(day+'T12:00:00Z')))throw new AppError(400,'Choose a valid reminder day.');
   const limit=new Date(today+'T12:00:00Z');limit.setUTCDate(limit.getUTCDate()+14);
   if(day<today||day>limit.toISOString().slice(0,10))throw new AppError(400,'Reminders can be set for the next two weeks.');
   remindOn=day;
  }
  this.db.prepare('INSERT INTO crew_notes VALUES(?,?,?,?,?,?,?)').run(id(),crew.id,guestId,input.kind,body,remindOn,this.now());
  return this.notes(crew.id,guestId)[0];
 }
 deleteNote(guestId:string,noteId:string){
  const crew=this.crew(guestId);
  const note=this.db.prepare('SELECT guest_id FROM crew_notes WHERE id=? AND crew_id=?').get(noteId,crew.id) as {guest_id:string}|undefined;
  if(!note)throw new AppError(404,'Note not found in your crew.');
  if(note.guest_id!==guestId&&crew.owner_id!==guestId)throw new AppError(403,'Only the author or crew owner can remove a note.');
  this.db.prepare('DELETE FROM crew_notes WHERE id=?').run(noteId);
 }
 ackNote(guestId:string,noteId:string){
  const crew=this.crew(guestId);
  if(!this.db.prepare('SELECT 1 FROM crew_notes WHERE id=? AND crew_id=?').get(noteId,crew.id))throw new AppError(404,'Note not found in your crew.');
  this.db.prepare('INSERT OR IGNORE INTO crew_note_receipts VALUES(?,?,?)').run(noteId,guestId,this.now());
 }
 state(guestId:string){
  const guest=this.guest(guestId),crew=this.crew(guestId),progress=this.progress(crew.id),history=this.db.prepare('SELECT c.id,c.guest_id guestId,g.nickname,g.avatar,c.kind,c.activity,c.seconds,c.credited,c.created_at createdAt,c.day_key dayKey,c.chapter_id chapterId,c.branch_id branchId,c.season FROM completions c JOIN guests g ON g.id=c.guest_id WHERE c.crew_id=? ORDER BY c.created_at DESC,c.rowid DESC LIMIT 100').all(crew.id) as {id:string;guestId:string;nickname:string;seconds:number;credited:number;dayKey:string}[];
  const members=this.db.prepare('SELECT g.id,g.nickname,g.avatar,(SELECT COUNT(*) FROM daily_credits d WHERE d.guest_id=g.id AND d.crew_id=m.crew_id) lights,(SELECT MAX(c.created_at) FROM completions c WHERE c.guest_id=g.id AND c.crew_id=m.crew_id) lastActive FROM memberships m JOIN guests g ON g.id=m.guest_id WHERE m.crew_id=? ORDER BY m.joined_at').all(crew.id);
  const allMine=this.db.prepare('SELECT seconds,day_key dayKey,credited,created_at createdAt FROM completions WHERE guest_id=? ORDER BY created_at DESC').all(guestId) as {seconds:number;dayKey:string;credited:number;createdAt:string}[];
  const today=dayKey(this.clock(),crew.timezone);const week=Array.from({length:7},(_,i)=>{const date=new Date(today+'T12:00:00Z');date.setUTCDate(date.getUTCDate()-(6-i));const day=date.toISOString().slice(0,10),events=allMine.filter(e=>e.dayKey===day);return {day,seconds:events.reduce((s,e)=>s+e.seconds,0),credited:events.some(e=>e.credited)};});
  const reactions=this.db.prepare('SELECT r.id,r.event_id eventId,r.guest_id guestId,g.nickname,r.cheer,r.created_at createdAt FROM reactions r JOIN guests g ON g.id=r.guest_id JOIN activity_events a ON a.id=r.event_id WHERE a.crew_id=? ORDER BY r.created_at DESC LIMIT 100').all(crew.id);
  return {guest:{id:guest.id,nickname:guest.nickname,avatar:guest.avatar,demo:!!guest.demo,preferences:this.preferences(guestId)},crew:{id:crew.id,name:crew.name,timezone:crew.timezone,ownerId:crew.owner_id,totalLights:progress.total,resetAt:nextReset(this.clock(),crew.timezone)},members,progress,history,reactions,today,notes:this.notes(crew.id,guestId),collectibles:this.db.prepare('SELECT id,season,chapter_id chapterId,title,created_at createdAt FROM collectibles WHERE crew_id=? ORDER BY created_at').all(crew.id),challenges:this.db.prepare('SELECT challenge_id challengeId,season,completed_at completedAt FROM challenge_progress WHERE crew_id=?').all(crew.id),workout:this.workout(guestId),stats:{minutes:Math.floor(allMine.reduce((s,e)=>s+e.seconds,0)/60),activeDays:new Set(allMine.filter(e=>e.seconds>0).map(e=>e.dayKey)).size,week,lastActive:allMine.find(e=>e.seconds>0)?.createdAt??null},mode:process.env.OPENAI_API_KEY?'Model-assisted selection with authored fallback':'Local authored content · no model key',serverTime:this.now()};
 }
 demo(scenario='main'){
  const guestId=this.newGuest('You',true),crewId=this.createCrew(guestId,scenario==='solo'?'Quiet Wanderer':'Night Owls','UTC');
  const friends=scenario==='solo'?[]:['Pip','Sol','Kit'].map(n=>{const g=this.newGuest(n,true);this.db.prepare('INSERT INTO memberships VALUES(?,?,?)').run(g,crewId,this.now());return g;});
  const actualClock=this.clock,now=actualClock();const count=scenario==='solo'?0:scenario==='fork'?2:scenario==='finale'?6:scenario==='season'?42:scenario==='return'?1:4;
  try{
   for(let i=0;i<count;i++){
    const contributor=scenario==='return'?guestId:friends[i%friends.length];
    const daysAgo=scenario==='main'?(i<2?1:0):scenario==='return'?4:Math.floor((count-1-i)/3)+1;
    const time=new Date(now.getTime()-daysAgo*86400000-(count-i)*1000);this.clock=()=>time;
    this.complete(contributor,{eventId:id(),crewId,kind:'self-report',seconds:180,activity:'Sample movement',branchId:chapters[Math.floor(i/7)%6].branches[1].id});
   }
  }finally{this.clock=actualClock;}
  if(friends.length){
   const today=dayKey(actualClock(),'UTC');
   this.db.prepare('INSERT INTO crew_notes VALUES(?,?,?,?,?,?,?)').run(id(),crewId,friends[0],'message','Leaving a small lamp by the trail. Three quiet minutes after dinner is plenty for me.',null,this.now());
   this.db.prepare('INSERT INTO crew_notes VALUES(?,?,?,?,?,?,?)').run(id(),crewId,friends[1],'reminder','A gentle reminder: our three minutes count whenever you get to them today.',today,this.now());
  }
  return guestId;
 }
}
