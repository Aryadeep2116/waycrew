/** Original authored launch pack. Stable IDs are persisted; never rename released IDs. */
export const CONTENT_VERSION = 'waycrew-season-1.0.0';
export type Modality = 'seated' | 'standing' | 'walking';
export type Goal = 'consistency' | 'mobility' | 'light';
export type Energy = 'low' | 'usual';
export type Minutes = 3 | 5 | 10 | 15;
export interface Stop { id: string; name: string; at: number; reveal: string }
export interface Chapter { id: string; name: string; stops: Stop[]; branches: {id:string;name:string;scene:string}[]; finale:string;collectible:string;color:string;terrain:string;postcard:{title:string;caption:string;motif:string} }
const stops = (prefix:string, names:string[], reveals:string[]):Stop[] => names.map((name,i)=>({id:`${prefix}-${i+1}`,name,at:[1,2,3,5,7][i]!,reveal:reveals[i]!}));
export const chapters:Chapter[] = [
 {id:'firefly-valley',name:'Firefly Valley',color:'#B7FF00',terrain:'valley',collectible:'Lantern',
 stops:stops('valley',['Trailhead','Lantern Fork','Fern Hollow','Moss Bridge','Beacon Hill'],[
 'A small lamp wakes beside the trail register. Its warm circle is just wide enough for the first step.',
 'Two lantern hooks sway above the fork. A creek murmurs left; a loose ribbon of fireflies drifts right.',
 'The hollow opens like a folded letter. Under a fern, an old keeper has left room for your crew in the logbook.',
 'Light slips across the mossy stones. The bridge is visible again, and the far bank no longer feels so far away.',
 'Every window in the valley answers the hilltop lantern. Far away, a coastal lighthouse sends back a single blink.']),
 branches:[{id:'creek',name:'Follow the creek',scene:'You follow pale pebbles along the water. A tiny wooden waterwheel carries your glow downstream to the hollow.'},{id:'fireflies',name:'Follow the fireflies',scene:'Fireflies gather into a floating doorway. Beyond it, ferns shelter a forgotten lantern with your route reflected in its glass.'}],
 finale:'The valley lights are restored. Take the lantern toward the coast; someone there has been waiting for its glow.',postcard:{title:'A valley, relit',caption:'Small lights found a way across.',motif:'lantern'}},
 {id:'glasswater-coast',name:'Glasswater Coast',color:'#8BDDD1',terrain:'coast',collectible:'Sea-glass lens',
 stops:stops('coast',['Tide Steps','Split Pier','Shell Cove','Wind Arch','Moon Lighthouse'],[
 'The tide has swept the steps clean. Your lantern finds a line of green glass hidden between the stones.',
 'The pier ends in two weathered signs. One points down toward tide pools, the other up toward a ribbon of cliff.',
 'An empty shell catches the valley light. Its quiet echo points toward the broken lens of the lighthouse.',
 'Wind threads the stone arch like a needle. On the other side, the lighthouse stairs are finally in sight.',
 'The sea-glass lens settles into its frame. A silver beam reaches the pines, where a radio mast waits in silence.']),
 branches:[{id:'reef',name:'Take the reef walk',scene:'Between shallow pools, a crab has gathered glass into a sparkling cairn. You borrow one smooth piece and leave a lantern reflection.'},{id:'cliff',name:'Take the cliff path',scene:'Above the waves, an abandoned lookout holds a lens wrapped in sailcloth. The wind turns its edges the color of moonlight.'}],
 finale:'The coastal signal shines again. Its beam carries the valley greeting inland, to a tower among the pines.',postcard:{title:'A message across water',caption:'The coast answered our light.',motif:'lens'}},
 {id:'whispering-pines',name:'Whispering Pines',color:'#A2C89A',terrain:'forest',collectible:'Pine compass',
 stops:stops('pines',['Needle Gate','Twin Tracks','Owl Hide','Rope Crossing','Echo Tower'],[
 'Pine needles soften the entrance. A receiver beside the gate clicks once when the coastal beam passes overhead.',
 'Two tracks disappear between the trunks. An owl calls from one; a cluster of wooden chimes answers from the other.',
 'The old hide shelters a radio battery and a handwritten frequency. There is space for one more mark on the tuning dial.',
 'A rope crossing trembles above a dry stream. Its wooden boards carry the faint rhythm of a faraway broadcast.',
 'The radio returns with a clear greeting. Above the canopy, a weather station on the ridge blinks through the mist.']),
 branches:[{id:'owl',name:'Follow the owl calls',scene:'An owl watches from a hollow trunk. Beneath its perch, a brass switch clicks into place and a sleepy radio begins to hum.'},{id:'chimes',name:'Follow the wind chimes',scene:'Chimes lead to a sheltered workshop. A spare radio coil hangs beside a note: for whoever comes this way next.'}],
 finale:'Echo Tower is speaking again. Its first message is a weather report from a summit nobody has seen clearly for years.',postcard:{title:'We heard you',caption:'A quiet tower found its voice.',motif:'compass'}},
 {id:'cloudline-ridge',name:'Cloudline Ridge',color:'#B8C9EF',terrain:'ridge',collectible:'Weather vane',
 stops:stops('ridge',['Base Camp','Mist Divide','Sky Shelf','Weather Station','Dawn Peak'],[
 'At base camp, the radio forecast sits beneath a stone. A narrow blue strip of sky opens just above the tents.',
 'Mist divides the ridge into two paths. One follows warm light; the other slips beneath a low bank of clouds.',
 'The sky shelf holds a bench facing nothing but white. Then the mist thins, revealing a second ridge beyond it.',
 'A weather vane turns for the first time in ages. Its arrow points to a summit hidden behind the last cloud.',
 'Dawn lifts the cloud curtain. In the distance, dunes curve around an observatory with an unfinished map on its roof.']),
 branches:[{id:'sun',name:'Follow the sun',scene:'A warm seam in the mist guides you past flat golden stones. In a sheltered nook, a sun dial marks the route onward.'},{id:'clouds',name:'Follow the clouds',scene:'The cloud path leads beneath a rock overhang. Drops gather along its edge, framing a tiny window onto the summit.'}],
 finale:'The hidden summit has a name again. The weather vane turns toward the dunes, where the night sky needs a careful reader.',postcard:{title:'Above the cloudline',caption:'The view waited for us.',motif:'vane'}},
 {id:'ember-dunes',name:'Ember Dunes',color:'#E4B486',terrain:'dunes',collectible:'Brass astrolabe',
 stops:stops('dunes',['Sand Gate','Crescent Fork','Star Well','Old Observatory','Meteor Camp'],[
 'Beyond the sand gate, the ridge signal glows like an ember. Half of a star chart rests inside an empty water jar.',
 'A crescent dune splits the trail. Footprints curl around its base while three bright stars point over its shoulder.',
 'The well reflects a sky full of dots. A small brass ring fits neatly around the missing corner of the chart.',
 'The observatory dome rolls open. Its telescope needs no lens tonight: the valley lantern lights the map spread below it.',
 'The completed star map names a northern crossing. Six islands appear in its margin, connected by a faint green ribbon.']),
 branches:[{id:'footprints',name:'Follow the footprints',scene:'Bootprints end at a shaded shelter. Its keeper left a charcoal tracing of the southern sky, with one constellation circled.'},{id:'constellations',name:'Follow the constellations',scene:'Three stars line up over a low dune. Beyond it, a mosaic in the sand supplies the missing angle of the chart.'}],
 finale:'The star map is assembled. Carry its brass astrolabe north; five signals are ready to meet their final reflection.',postcard:{title:'A sky we pieced together',caption:'Every mark helped the map make sense.',motif:'astrolabe'}},
 {id:'aurora-isles',name:'Aurora Isles',color:'#AAE1D8',terrain:'isles',collectible:'Aurora prism',
 stops:stops('isles',['Ferry Dock','Ice Channel','Mirror Lake','Signal House','Northern Crown'],[
 'The ferry bell answers the five distant signals. A quiet boat waits at the dock with a lantern hook on its bow.',
 'Two channels shine between the islands. One follows reflections in still water; the other follows the north star.',
 'Mirror Lake holds the whole journey upside down. At its edge, a clear prism separates the lantern light into six colors.',
 'Inside the signal house, six empty windows wait. Your collected lights find them one by one, without dimming the places they came from.',
 'The northern crown glows above the islands. Every place you helped is still shining. Beyond the water, another season is waiting.']),
 branches:[{id:'reflections',name:'Follow reflections',scene:'Reflected lanterns form stepping stones across the still channel. Their source is a little boathouse filled with polished mirror fragments.'},{id:'north-star',name:'Follow the north star',scene:'The north star leads past a dark inlet to a high wooden platform. A prism hangs there, catching the first green edge of dawn.'}],
 finale:'The six signals meet in the aurora prism. This season stays in your atlas; a new journey starts whenever your crew is ready.',postcard:{title:'All our lights, together',caption:'Different days. One shared horizon.',motif:'prism'}}
];

export interface Exercise { id:string;title:string;modality:Modality|'any';equipment:string[];difficulty:'gentle';alternative:string;instructions:string[];minSeconds:number;maxSeconds:number;illustrationId:string;tags:string[] }
type ExerciseRow=[string,string,Modality,string,string];
const movementRows:ExerciseRow[] = [
 ['heel-taps','Alternating heel taps','seated','Sit on a stable chair with both feet resting on the floor. Slide one heel forward a little, return it, then change sides. Keep the movement comfortable.','Move one ankle at a time without sliding your foot.'],
 ['foot-lifts','Gentle foot lifts','seated','Sit supported. Lift one foot just clear of the floor, lower it softly, then try the other. Smaller movements are welcome.','Keep your toes down and lift only the heel.'],
 ['hand-open','Open and close hands','seated','Rest your forearms comfortably. Slowly open your hands, soften the fingers, then close them loosely. Do not squeeze hard.','Move a few fingers at a time.'],
 ['shoulder-rolls','Small shoulder circles','seated','Sit comfortably and let your arms rest. Draw very small circles with your shoulders, then relax. Keep your neck easy.','Gently lift and lower your shoulders instead.'],
 ['ankle-rocks','Heel-to-toe rocks','seated','Keep both feet under your knees. Rock gently from heels to toes without forcing the ankle. Let the floor support you.','Rock one foot at a time.'],
 ['palm-turns','Palm turns','seated','Rest your elbows by your sides. Turn your palms upward, then downward, through a comfortable range. Keep the movement slow.','Rest forearms on your lap and turn only as far as easy.'],
 ['seated-reach','Low alternating reaches','seated','Sit supported. Reach one hand a little forward below shoulder height, return it to your lap, then switch. Keep your back comfortable.','Slide your hands along your thighs instead.'],
 ['seated-side-taps','Seated side taps','seated','Keep a stable seated position. Tap one foot a short distance to the side and bring it back. Alternate sides at your pace.','Keep both feet in place and tap your toes.'],
 ['weight-shifts','Supported weight shifts','standing','Stand beside a sturdy counter. With both feet down, shift a little weight from one side to the other. Use support whenever you want.','Try seated side taps.'],
 ['standing-heel','Supported heel raises','standing','Hold a stable support. Lift your heels slightly, then lower slowly. You can keep the movement very small.','Lift your heels while seated.'],
 ['toe-taps','Forward toe taps','standing','Stand beside support. Tap one foot a little forward, return it, then switch. Keep your weight over the supporting foot.','Tap one heel forward while seated.'],
 ['side-steps','Small side steps','standing','Choose clear, level space. Take one small step sideways and bring the other foot near it. Return slowly. Stay near support.','Try seated side taps.'],
 ['wall-reach','Low wall reaches','standing','Stand within easy reach of a wall. Slide one hand a little forward along it below shoulder height, then return. Alternate gently.','Reach forward while seated.'],
 ['standing-march','Easy supported march','standing','Hold a steady support. Lift one foot a little, lower softly, then change sides. No need to bring your knees high.','Use gentle foot lifts while seated.'],
 ['arm-sway','Relaxed arm sway','standing','Stand comfortably with room around you. Let your arms move gently forward and back below shoulder height. Keep the range easy.','Move your hands forward and back while seated.'],
 ['standing-palm','Standing palm turns','standing','Stand comfortably beside support. Keep elbows near your body and turn your palms up and down slowly. Stop whenever you want.','Try palm turns while seated.'],
 ['easy-walk','Easy level walk','walking','Walk at a comfortable pace on a clear, level route. Keep attention on your surroundings. There is no speed target.','Walk in place beside support or use seated heel taps.'],
 ['short-loop','A familiar short loop','walking','Choose a short, familiar loop with clear footing. Walk gently and turn with small steps. Stay close to where you started.','Use easy supported marching.'],
 ['quiet-steps','Quiet comfortable steps','walking','Take easy steps on a clear route. Let each foot meet the ground softly without changing your natural stride. Look ahead.','Alternate gentle foot lifts while seated.'],
 ['window-walk','Walk to a nearby view','walking','Choose a nearby window or safe landmark. Walk toward it at your own pace, then turn slowly and return.','Look toward a window while doing seated heel taps.'],
 ['out-and-back','Short out and back','walking','Choose a clear stretch. Walk a little way, turn carefully using several steps, and return. Keep the route easy.','Try a few supported side steps.'],
 ['room-circuit','Room circuit','walking','Walk around a clear part of the room. Give furniture plenty of space and make wide, unhurried turns.','March gently beside stable support.'],
 ['soft-pace','Easy pace check','walking','Walk gently at a pace that feels comfortable. Slow down whenever you wish. No distance or step count is required.','Try seated ankle rocks at your own pace.'],
 ['familiar-path','Familiar path wander','walking','Pick a familiar, level path with safe footing. Move at an easy pace and stay aware of people and obstacles.','Use a clear indoor route or seated foot lifts.']
];
export const exercises:Exercise[] = movementRows.map(([id,title,modality,cue,alternative])=>({id,title,modality,equipment:modality==='seated'?['stable chair']:[],difficulty:'gentle',alternative,instructions:[cue,'Stay within a comfortable range. Pause or stop if anything feels uncomfortable.'],minSeconds:15,maxSeconds:120,illustrationId:modality,tags:[modality,'beginner','low-impact']}));
for (const [id,title,cue] of [['settle','Settle in','Find comfortable support and clear space. Start with tiny, easy movements of your hands or feet.'],['rest','Rest and transition','Let your movement settle. Rest comfortably, breathe normally, and get ready only when you feel ready.'],['cooldown','Easy finish','Make your movements smaller and slower. Finish in a comfortable position; there is no need to push.']] as const) exercises.push({id,title,modality:'any',equipment:[],difficulty:'gentle',alternative:'Remain comfortably still and pause the timer if you need more time.',instructions:[cue,'You can stop at any time.'],minSeconds:15,maxSeconds:120,illustrationId:id,tags:['transition','beginner']});
export interface PlanBlock { exerciseId:string; seconds:number }
export interface Plan { id:string;title:string;minutes:Minutes;modality:Modality;goal:Goal;energy:Energy;equipment:string[];availability:('indoor'|'outdoor')[];reason:string;blocks:PlanBlock[] }
const recipes:Record<Modality,Record<Goal,{title:string;ids:string[]}>> = {
 seated:{consistency:{title:'A little chair-side light',ids:['heel-taps','foot-lifts','hand-open','seated-side-taps']},mobility:{title:'Room to move, seated',ids:['palm-turns','shoulder-rolls','ankle-rocks','seated-reach']},'light':{title:'An easy seated rhythm',ids:['seated-side-taps','heel-taps','seated-reach','foot-lifts']}},
 standing:{consistency:{title:'Find your standing rhythm',ids:['weight-shifts','toe-taps','arm-sway','standing-march']},mobility:{title:'Gentle standing space',ids:['standing-palm','wall-reach','arm-sway','weight-shifts']},'light':{title:'Small steps, shared light',ids:['side-steps','standing-march','standing-heel','toe-taps']}},
 walking:{consistency:{title:'A familiar little wander',ids:['easy-walk','short-loop','window-walk','soft-pace']},mobility:{title:'An unhurried walking break',ids:['quiet-steps','out-and-back','soft-pace','room-circuit']},'light':{title:'Follow your own pace',ids:['familiar-path','room-circuit','easy-walk','window-walk']}}
};
/** Curated recipes use authored blocks, with additional rounds rather than unsafe longer holds. */
function makeBlocks(ids:string[],minutes:Minutes,energy:Energy):PlanBlock[] {
 const blocks:PlanBlock[]=[{exerciseId:'settle',seconds:30}];
 let remaining=minutes*60-60, i=0;
 while(remaining>0){const movement=Math.min(energy==='low'?30:45,remaining-15);if(movement<=0){blocks.push({exerciseId:'rest',seconds:remaining});break;}blocks.push({exerciseId:ids[i++%ids.length]!,seconds:movement},{exerciseId:'rest',seconds:15});remaining-=movement+15;}
 blocks.push({exerciseId:'cooldown',seconds:30});return blocks;
}
export const plans:Plan[]=[];
for(const modality of ['seated','standing','walking'] as const) for(const goal of ['consistency','mobility','light'] as const) for(const minutes of [3,5,10,15] as const) for(const energy of ['low','usual'] as const){const r=recipes[modality][goal];plans.push({id:`${modality}-${goal.replace(' ','-')}-${minutes}-${energy}`,title:energy==='low'?`${r.title} · low energy`:r.title,minutes,modality,goal,energy,equipment:modality==='seated'?['stable chair']:[],availability:['indoor','outdoor'],reason:`${minutes} minutes of ${modality} movement with ${energy==='low'?'shorter movement blocks and more frequent rests':'gentle transitions'}. No specialist equipment.`,blocks:makeBlocks(r.ids,minutes,energy)});}

export const encouragements = ['A small beginning is still a beginning.','Your light has a place here.','There is room for your pace.','A few minutes can be enough for today.','The trail keeps what you have done.','You do not have to make up yesterday.','Rest is allowed here.','One comfortable step at a time.','A shorter route is still a route.','Your crew moves in different rhythms.','You can change your plan.','No finish line is going anywhere.','Coming back counts as a new start.','There is no score for pushing harder.','Today can be simple.','The next light can wait until you are ready.','Little efforts leave a trace.','You brought a little more light.','Take the version that fits your day.','Your own pace belongs on this map.','Pause whenever you need.','The journey is shared; the pace is yours.'];
export const returnMessages = ['Your trail is right where you left it.','Welcome back. Nothing needs catching up.','The lantern stayed lit while you were away.','Pick up from here, with as little as three minutes.','Your route has no late arrivals.','Today can be a gentle restart.','The atlas saved your place.','There is no missed-day debt on this trail.','A rest or a small return: both are welcome.','The next step is yours whenever you are ready.'];
export const cheers = ['Thanks for the light','Glad you are here','Your pace belongs here','That helped our trail','A little goes a long way','Thanks for the signal','See you at the next stop','Rest well, trail friend','We made room for today','A lovely little step','Our map is growing','Thank you for showing up'];
export interface ChallengeEvent {id:string;guestId:string;type:string;createdAt:string;modality?:string;seconds?:number;signalId?:string}
export interface Challenge {id:string;title:string;description:string;soloDescription:string;badge:string}
export const challenges:Challenge[]=[
 {id:'different-times',title:'Passing the lantern',description:'Two people move at least an hour apart this week.',soloDescription:'Move on two different days this week.',badge:'Lantern relay'},
 {id:'two-ways',title:'Two ways forward',description:'Try two movement types across the crew this week.',soloDescription:'Try two comfortable movement types this week.',badge:'Trail sampler'},
 {id:'signal-thanks',title:'Message received',description:'Send a thank-you after a route signal.',soloDescription:'Leave a route signal for your future self.',badge:'Little envelope'},
 {id:'gentle-return',title:'An open gate',description:'Save a movement after a break of four days.',soloDescription:'Return after four days, whenever that happens naturally.',badge:'Open gate'},
 {id:'small-start',title:'Pocket-sized adventure',description:'Save a three-minute movement. Longer is not better.',soloDescription:'Save one three-minute movement.',badge:'Pocket map'},
 {id:'rest-room',title:'Room for rest',description:'Record a rest day and a movement during the week.',soloDescription:'Record rest and movement during the week.',badge:'Camp cushion'},
 {id:'warm-welcome',title:'A warm campsite',description:'Two different members send a cheer this week.',soloDescription:'Leave yourself one encouraging cheer.',badge:'Camp pennant'}
];
/** Caller persists awards under UNIQUE(crew, week, challenge), using authoritative events only. */
export function evaluateChallenges(events:ChallengeEvent[],crewSize:number):string[]{
 const movement=events.filter(e=>['completion','movement','self-report','guided'].includes(e.type)&&(e.seconds??0)>0);
 const days=new Set(movement.map(e=>e.createdAt.slice(0,10)));
 const thanks=events.some(e=>e.type==='thank-you'&&!!e.signalId);
 const returning=Array.from(new Set(movement.map(e=>e.guestId))).some(guestId=>{const sorted=movement.filter(e=>e.guestId===guestId).map(e=>Date.parse(e.createdAt)).sort((a,b)=>a-b);return sorted.some((t,i)=>i>0&&t-sorted[i-1]!>=4*86400000)});
 const qualify:Record<string,boolean>={
 'different-times':crewSize===1?days.size>=2:movement.some(a=>movement.some(b=>a.guestId!==b.guestId&&Math.abs(Date.parse(a.createdAt)-Date.parse(b.createdAt))>=3600000)),
 'two-ways':new Set(movement.map(e=>e.modality).filter(Boolean)).size>=2,
 'signal-thanks':crewSize===1?events.some(e=>e.type==='signal'):thanks,
 'gentle-return':returning,
 'small-start':movement.some(e=>(e.seconds??0)>=180&&(e.seconds??0)<240),
 'rest-room':movement.length>0&&events.some(e=>e.type==='rest'),
 'warm-welcome':new Set(events.filter(e=>e.type==='cheer').map(e=>e.guestId)).size>=(crewSize===1?1:2)
 };return challenges.filter(c=>qualify[c.id]).map(c=>c.id);
}
export function validateContent(pack:{chapters:Chapter[];exercises:Exercise[];plans:Plan[]}={chapters,exercises,plans}):string[]{
 const errors:string[]=[];for(const [name,items] of Object.entries(pack)){const ids=items.map(x=>x.id);if(new Set(ids).size!==ids.length)errors.push(`Duplicate ${name} IDs`);}
 const ids=new Set(pack.exercises.map(e=>e.id));
 for(const p of pack.plans){if(p.blocks.reduce((n,b)=>n+b.seconds,0)!==p.minutes*60)errors.push(`Wrong duration: ${p.id}`);for(const b of p.blocks){if(!ids.has(b.exerciseId))errors.push(`Missing exercise: ${b.exerciseId}`);const e=pack.exercises.find(x=>x.id===b.exerciseId);if(e&&(b.seconds<e.minSeconds||b.seconds>e.maxSeconds))errors.push(`Block duration outside limits: ${p.id}`);}}
 for(const c of pack.chapters){if(c.stops.map(s=>s.at).join(',')!=='1,2,3,5,7')errors.push(`Checkpoint thresholds: ${c.id}`);if(c.branches.length!==2)errors.push(`Branches: ${c.id}`);if(new Set(c.stops.map(s=>s.id)).size!==5)errors.push(`Stop IDs: ${c.id}`);}
 return errors;
}

