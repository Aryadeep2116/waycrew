import express,{type Request,type Response,type NextFunction} from 'express';
import {randomBytes} from 'node:crypto';
import {readdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {existsSync} from 'node:fs';
import {z} from 'zod';
import {openDatabase} from './db.js';
import {projectPath} from './paths.js';
import {AppError,Game,hash,id,validTimezone} from './game.js';
import {cheers} from '../src/content.js';
import {buildContext,chooseMission,selectLocalPlan,writeStory} from '../src/ai.js';
import {chapters} from '../src/content.js';
import type {Preferences} from './types.js';

const preferenceSchema=z.object({goal:z.enum(['consistency','mobility','light']).optional(),minutes:z.union([z.literal(3),z.literal(5),z.literal(10),z.literal(15)]).optional(),modality:z.enum(['seated','standing','walking']).optional(),energy:z.enum(['low','usual']).optional(),outdoor:z.boolean().optional(),equipment:z.array(z.string().max(24)).max(8).optional(),reducedMotion:z.boolean().optional()}).strict();
const nickname=z.string().trim().min(1).max(24).regex(/^[\p{L}\p{N} ._-]+$/u,'Use letters, numbers, spaces or simple punctuation.');
const timezone=z.string().max(64).refine(validTimezone,'Invalid time zone');
const completionSchema=z.object({eventId:z.string().uuid(),crewId:z.string().uuid(),kind:z.enum(['self-report','guided','rest']),seconds:z.number().int().min(0).max(7200).default(0),activity:z.string().trim().max(60).optional(),workoutId:z.string().uuid().optional(),branchId:z.string().max(40).optional()}).strict();

export function createApp(dbPath=process.env.DATABASE_PATH??'data/waycrew.sqlite',options:{clock?:()=>Date}={}){
 const db=openDatabase(dbPath),game=new Game(db,options.clock);db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(game.now());const app=express();
 app.disable('x-powered-by');app.use(express.json({limit:'20kb'}));
 app.use((req,res,next)=>{res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','same-origin');res.setHeader('Content-Security-Policy',"frame-ancestors 'self' https://arena.ai https://*.arena.ai https://*.e2b.app");res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');if(req.path.startsWith('/api/'))res.setHeader('Cache-Control','no-store');next();});
 app.use('/api',(req,res,next)=>{if(!['GET','HEAD','OPTIONS'].includes(req.method)){
  const origin=req.get('origin'),hosts=[req.get('host'),req.get('x-forwarded-host')?.split(',')[0]?.trim()].filter(Boolean);
  if(req.get('sec-fetch-site')==='cross-site')return next(new AppError(403,'Requests must come from this app.'));
  if(origin&&req.get('sec-fetch-site')!=='same-origin'){try{if(!hosts.includes(new URL(origin).host))throw new Error();}catch{return next(new AppError(403,'Requests must come from this app.'));}}
  if(!req.is('application/json'))return next(new AppError(415,'Send JSON data.'));
 }next();});
 const buckets=new Map<string,{n:number,start:number}>();
 app.use('/api',(req,res,next)=>{const now=Date.now(),sensitive=/invite|join|mission|notes/.test(req.path),limit=sensitive?60:600,key=`${req.ip}:${sensitive}`,old=buckets.get(key);if(!old||now-old.start>60000)buckets.set(key,{n:1,start:now});else if(++old.n>limit)return next(new AppError(429,'Please wait a minute and try again.'));if(buckets.size>5000)for(const [k,v]of buckets)if(now-v.start>60000)buckets.delete(k);next();});
 function setSession(res:Response,guestId:string){const token=randomBytes(32).toString('base64url');db.prepare('INSERT INTO sessions VALUES(?,?,?,?)').run(hash(token),guestId,new Date(game.clock().getTime()+365*86400000).toISOString(),game.now());res.cookie('waycrew_session',token,{httpOnly:true,sameSite:'lax',secure:process.env.COOKIE_SECURE==='true',maxAge:365*86400000,path:'/'});}
 function current(req:Request,res:Response){const token=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith('waycrew_session='))?.slice('waycrew_session='.length);if(token&&/^[A-Za-z0-9_-]{43}$/.test(token)){const row=db.prepare('SELECT guest_id FROM sessions WHERE token_hash=? AND expires_at>?').get(hash(token),game.now()) as {guest_id:string}|undefined;if(row)return row.guest_id;}
  const guestId=game.demo();setSession(res,guestId);return guestId;
 }
 function wrap(fn:(req:Request,res:Response,guestId:string)=>unknown){return (req:Request,res:Response,next:NextFunction)=>{try{const originalJson=res.json.bind(res);res.json=(body:unknown)=>{if(body&&typeof body==='object'&&'serverTime' in (body as Record<string,unknown>)&&buildAsset)Object.assign(body as Record<string,unknown>,{build:buildAsset});return originalJson(body);};Promise.resolve(fn(req,res,current(req,res))).catch(next);}catch(e){next(e);}};}
 app.get('/api/health',(_req,res)=>res.json({ok:true,version:'1.0.0'}));
 app.get('/api/ai/status',(_req,res)=>res.json({configured:!!process.env.OPENAI_API_KEY,mode:process.env.OPENAI_API_KEY?'Validated model with authored fallback':'Authored local selector'}));
 app.get('/api/state',wrap((req,res,g)=>{if(req.query.crewId&&req.query.crewId!==game.crew(g).id)throw new AppError(403,'You are not a member of this crew.');res.json(game.state(g));}));
 app.post('/api/guest',wrap((req,res)=>{const input=z.object({nickname:nickname.default('Wanderer'),preferences:preferenceSchema.optional(),timezone:timezone.default('UTC')}).strict().parse(req.body);const g=game.newGuest(input.nickname,false,input.preferences);game.createCrew(g,'My trail',input.timezone);setSession(res,g);res.status(201).json(game.state(g));}));
 app.patch('/api/profile',wrap((req,res,g)=>{const input=z.object({nickname:nickname.optional(),avatar:z.enum(['fern','moon','star','peak']).optional(),preferences:preferenceSchema.optional()}).strict().parse(req.body);if(input.nickname)db.prepare('UPDATE guests SET nickname=? WHERE id=?').run(input.nickname,g);if(input.avatar)db.prepare('UPDATE guests SET avatar=? WHERE id=?').run(input.avatar,g);if(input.preferences)db.prepare('UPDATE preferences SET value=? WHERE guest_id=?').run(JSON.stringify({...game.preferences(g),...input.preferences}),g);res.json(game.state(g));}));
 app.post('/api/complete',wrap((req,res,g)=>{const input=completionSchema.parse(req.body);if(input.kind==='guided'&&!input.workoutId)throw new AppError(409,'No unfinished session to confirm.');const result=game.complete(g,input);res.json({result,state:game.state(g)});}));
 app.post('/api/workout',wrap((req,res,g)=>{const input=z.object({planId:z.string().max(100)}).strict().parse(req.body);const workout=game.startWorkout(g,input.planId);res.status(201).json({workout,state:game.state(g)});}));
 app.patch('/api/workout/:id',wrap((req,res,g)=>{const input=z.object({action:z.enum(['pause','resume','skip','discard'])}).strict().parse(req.body);const workout=game.updateWorkout(g,String(req.params.id),input.action);res.json({workout,state:game.state(g)});}));
 app.post('/api/crew',wrap((req,res,g)=>{const input=z.object({name:z.string().trim().min(1).max(32),timezone:timezone.optional()}).strict().parse(req.body);if(game.guest(g).demo)throw new AppError(400,'Start your own trail first.');game.createCrew(g,input.name,input.timezone??game.crew(g).timezone);res.status(201).json(game.state(g));}));
 app.post('/api/invite',wrap((_req,res,g)=>res.json(game.invite(g))));
 app.get('/api/invite/:token',wrap((req,res)=>res.json(game.previewInvite(String(req.params.token)))));
 app.post('/api/invite/revoke',wrap((_req,res,g)=>{const crew=game.crew(g);if(crew.owner_id!==g)throw new AppError(403,'Only the owner can revoke invitations.');db.prepare('UPDATE invites SET revoked=1 WHERE crew_id=?').run(crew.id);res.json({ok:true});}));
 app.post('/api/join',wrap((req,res,g)=>{const input=z.object({token:z.string().trim().min(1).max(100)}).strict().parse(req.body);const joined=game.join(g,input.token);res.json({...joined,state:game.state(g)});}));
 app.post('/api/leave',wrap((_req,res,g)=>{if(game.guest(g).demo)throw new AppError(400,'Start your own trail to leave the demo.');game.leave(g);res.json(game.state(g));}));
 app.post('/api/signal',wrap((req,res,g)=>{const input=z.object({branchId:z.string().max(40)}).strict().parse(req.body);game.signal(g,input.branchId);res.json(game.state(g));}));
 app.post('/api/react',wrap((req,res,g)=>{const input=z.object({eventId:z.string().uuid(),cheer:z.string().max(100)}).strict().parse(req.body);if(!cheers.includes(input.cheer))throw new AppError(400,'Choose a preset cheer.');const crew=game.crew(g),event=db.prepare('SELECT id FROM activity_events WHERE id=? AND crew_id=?').get(input.eventId,crew.id);if(!event)throw new AppError(404,'Activity not found in your crew.');db.prepare('INSERT OR IGNORE INTO reactions VALUES(?,?,?,?,?)').run(id(),input.eventId,g,input.cheer,game.now());game.evaluateChallenges(crew.id,game.progress(crew.id).season);res.json(game.state(g));}));
 app.post('/api/notes',wrap((req,res,g)=>{const input=z.object({kind:z.enum(['message','reminder']).default('message'),body:z.string().trim().min(1).max(160),remindOn:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional()}).strict().parse(req.body);const note=game.postNote(g,input);res.status(201).json({note,state:game.state(g)});}));
 app.delete('/api/notes/:id',wrap((req,res,g)=>{game.deleteNote(g,String(req.params.id));res.json({ok:true,state:game.state(g)});}));
 app.post('/api/notes/:id/ack',wrap((req,res,g)=>{game.ackNote(g,String(req.params.id));res.json({ok:true,state:game.state(g)});}));
 app.post('/api/demo/reset',wrap((req,res,g)=>{if(!game.guest(g).demo)throw new AppError(403,'Only an isolated demo can be reset.');const input=z.object({scenario:z.enum(['main','solo','return','fork','finale','season']).default('main')}).strict().parse(req.body);const fresh=game.demo(input.scenario);setSession(res,fresh);res.json(game.state(fresh));}));
 app.get('/api/export',wrap((_req,res,g)=>{res.setHeader('Content-Disposition','attachment; filename="waycrew-my-data.json"');res.json({exportedAt:game.now(),guest:game.guest(g),preferences:game.preferences(g),history:db.prepare('SELECT * FROM completions WHERE guest_id=? ORDER BY created_at').all(g),notes:'Anonymous guest data. Session credentials and private invite links are excluded.'});}));
 function context(g:string,overrides:Record<string,unknown>){const p=game.preferences(g),progress=game.progress(game.crew(g).id);const recent=db.prepare('SELECT plan_id FROM mission_assignments WHERE guest_id=? ORDER BY created_at DESC LIMIT 12').all(g) as {plan_id:string}[];const last=db.prepare('SELECT MAX(created_at) stamp FROM completions WHERE guest_id=? AND seconds>0').get(g) as {stamp:string|null};return buildContext({...p,...overrides,recentPlanIds:recent.map(r=>r.plan_id),daysSinceLastActivity:last.stamp?Math.max(0,Math.floor((game.clock().getTime()-Date.parse(last.stamp))/86400000)):0,chapterId:chapters[progress.chapterIndex].id,fork:progress.branchId,progress:progress.chapterLights} as Parameters<typeof buildContext>[0]);}
 app.post('/api/story',wrap(async(req,res,g)=>{const {eventId}=z.object({eventId:z.string().uuid()}).strict().parse(req.body);const crew=game.crew(g);const event=db.prepare('SELECT result FROM completions WHERE id=? AND crew_id=?').get(eventId,crew.id) as {result:string}|undefined;if(!event)throw new AppError(404,'Saved event not found.');let result:{chapterId?:string;checkpoint?:string|null;branchId?:string|null;reveal?:string};try{result=JSON.parse(event.result);}catch{throw new AppError(404,'Saved event not found.');}const chapter=chapters.find(c=>c.id===result.chapterId),stop=chapter?.stops.find(s=>s.name===result.checkpoint);if(!chapter||!stop)return res.json({headline:'A little further',reveal:result.reveal??'Another light joins the trail.',mode:'local'});const story=await writeStory({chapterId:chapter.id,checkpointId:stop.id,branchId:result.branchId,verifiedEventType:stop.at===7?'finale':stop.at===3?'branch':'checkpoint'});res.json(story);}));
 app.get('/api/mission',wrap((req,res,g)=>{const overrides={...req.query};if(overrides.minutes)overrides.minutes=Number(overrides.minutes) as never;if(overrides.outdoor)overrides.outdoor=(overrides.outdoor==='true') as never;const swap=Number(overrides.swap??0);delete overrides.swap;const result=selectLocalPlan(context(g,overrides),Number.isFinite(swap)?swap:0);res.json({planId:result.plan.id,reason:result.reason,mode:result.mode});}));
 app.post('/api/mission',wrap(async(req,res,g)=>{const input=preferenceSchema.parse(req.body);const result=await chooseMission(context(g,input as Partial<Preferences>));res.json({planId:result.plan.id,reason:result.reason,mode:result.mode});}));
 app.use('/api',(_req,_res,next)=>next(new AppError(404,'Endpoint not found.')));
 const dist=projectPath('dist');
 let buildAsset='';
 if(existsSync(dist)){
  try{const assetsDir=resolve(dist,'assets');const built=readdirSync(assetsDir).find(f=>/^index-.*\.js$/.test(f));if(built)buildAsset='assets/'+built;}catch{/* ignore */}
  app.use(express.static(dist));
  app.get('/{*path}',(_req,res)=>res.sendFile(resolve(dist,'index.html')));
 }
 app.use((err:unknown,_req:Request,res:Response,_next:NextFunction)=>{if(err instanceof z.ZodError)return res.status(400).json({error:err.issues[0]?.message??'Invalid request.'});if(err instanceof AppError)return res.status(err.status).json({error:err.message});if(err instanceof SyntaxError)return res.status(400).json({error:'Invalid JSON body.'});console.error('Request failed:',err instanceof Error?err.name:'Unknown error');return res.status(500).json({error:'Could not save right now. Your progress is safe; please retry.'});});
 return {app,db,game};
}
