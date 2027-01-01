import {useEffect,useId,useState} from 'react';
import {chapters} from './content';

/** A smooth, ascending trail so every checkpoint reads in order from bottom-left to top-right. */
const POINTS:readonly [number,number][]=[[58,250],[112,214],[160,172],[222,124],[278,58]];
const THRESHOLDS=[1,2,3,5,7];
const ROUTE='M 26 278 C 38 265 46 256 58 250 C 82 236 94 224 112 214 C 132 202 142 186 160 172 C 182 155 200 140 222 124 C 246 104 262 82 278 58';
const FORK_SPURS=['M 112 214 Q 92 232 74 244','M 112 214 Q 132 194 152 190'];
const FIREFLIES:readonly [number,number,number,number][]=[
 [42,120,0,5.2],[86,92,1.1,6.3],[132,108,2.2,5.8],[176,82,0.6,6.8],[214,64,1.7,5.4],
 [262,112,2.8,6.1],[304,142,0.9,5.6],[72,188,3.1,6.6],[148,226,1.4,5.9],[190,204,2.5,6.4],
 [244,180,0.3,5.1],[296,196,3.6,6.9],[118,64,2,6],[318,92,1.2,5.5],[40,220,2.7,6.2],[206,250,0.5,5.7]
];

export function Atlas({chapter=0,lights=0,compact=false,onStop,animateFrom,branchId}:{chapter?:number;lights?:number;compact?:boolean;onStop?:(i:number)=>void;animateFrom?:number;branchId?:string|null}){
 const [shownLights,setShownLights]=useState(animateFrom??lights);
 useEffect(()=>{const timer=setTimeout(()=>setShownLights(lights),80);return()=>clearTimeout(timer)},[lights]);
 const id=useId().replaceAll(':','');
 const info=chapters[chapter]??chapters[0]!;
 const progress=Math.min(100,shownLights/7*100);
 const chosen=info.branches.findIndex(b=>b.id===branchId);
 const glowOpacity=0.06+Math.min(lights,7)*0.03;
 return <svg className={`atlas atlas-chapter-${chapter+1} ${compact?'compact':''}`} viewBox="0 0 340 302" role="img" aria-label={`Illustrated ${info.name} trail. ${lights} of 7 lights. Checkpoints at 1, 2, 3, 5 and 7.`}>
  <defs>
   <linearGradient id={`${id}sky`} x2="0" y2="1"><stop stopColor="#142a1b"/><stop offset="1" stopColor="#09120e"/></linearGradient>
   <linearGradient id={`${id}creek`} x2="0" y2="1"><stop stopColor="#6cc8b4" stopOpacity=".45"/><stop offset="1" stopColor="#3e7f77" stopOpacity=".08"/></linearGradient>
   <filter id={`${id}glow`} x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="3"/></filter>
   <pattern id={`${id}grid`} width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#abc8a4" strokeOpacity=".035"/></pattern>
   <mask id={`${id}lit`}><path d={ROUTE} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" pathLength="100" strokeDasharray={`${progress} 100`}/></mask>
  </defs>
  <rect width="340" height="302" rx="20" fill={`url(#${id}sky)`}/>
  <rect width="340" height="302" fill={`url(#${id}grid)`}/>
  <g fill="none" stroke="#668463" strokeOpacity=".12" strokeWidth="1"><path d="M-20 64Q70 4 166 76T370 50M-20 77Q75 14 161 87T370 64M-20 90Q73 29 158 99T370 78M-20 103Q69 47 155 111T370 92"/><path d="M-20 270Q60 190 187 242T380 224M-20 282Q60 202 187 254T380 236M-20 294Q60 214 187 266T380 248"/></g>
  <circle cx="45" cy="44" r="12" fill="#dde8ba" opacity=".8"/><circle cx="50" cy="40" r="11" fill="#142a1b"/>
  {chapter===0&&<g className="valley-scene">
   <path d="M-10 96Q68 46 138 96T252 76L350 104V186Q280 142 196 180T0 166Z" fill="#1b3321"/>
   <path d="M-10 156Q72 108 142 158T282 132L350 156V302H0Z" fill="#142a1c"/>
   <path d="M-10 214Q78 172 162 214T350 196V302H0Z" fill="#0f2117"/>
   <path d="M110 214C90 232 68 250 44 266C24 280 6 286 -10 292" fill="none" stroke={`url(#${id}creek)`} strokeWidth="13" strokeLinecap="round"/>
   <path className="atlas-shimmer" d="M110 214C90 232 68 250 44 266C24 280 6 286 -10 292" fill="none" stroke="#9fe3d1" strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="2 8" pathLength="100"/>
   <g fill="#0c1c14" opacity=".9">
    {[[24,170],[48,158],[76,166],[128,132],[176,108],[252,100],[310,122],[326,158],[296,176]].map(([x,y],i)=><path key={i} d={`M${x} ${y}L${x-7} ${y+17}H${x-3}L${x-10} ${y+30}H${x+10}L${x+3} ${y+17}H${x+7}Z`}/>)}
   </g>
   <g transform="translate(222 124) rotate(-36)" opacity={lights>=5?1:.7}>
    <path d="M-20 8Q0 -8 20 8" fill="none" stroke="#8ba486" strokeWidth="4" strokeLinecap="round"/>
    <path d="M-18 5Q0 -9 18 5" fill="none" stroke="#c6d9b8" strokeWidth="1.2"/>
    <path d="M-12 1V8M0 -3V5M12 1V8" stroke="#6b8568" strokeWidth="1"/>
   </g>
   <path d="M232 104Q254 78 278 68Q310 62 340 92V142H222Z" fill="#1c3423"/>
   <g transform="translate(278 58)">
    {lights>0&&<circle cx="0" cy="-4" r={10+lights*1.6} fill="#B7FF00" opacity={glowOpacity} filter={`url(#${id}glow)`} className="atlas-beacon"/>}
    <path d="M-10 14L-8 -14H8L10 14Z" fill="#27402c" stroke="#7c9c78" strokeWidth="1"/>
    <path d="M-12 -14L0 -24L12 -14Z" fill="#304d34"/>
    <rect x="-5" y="-10" width="10" height="12" rx="2" fill={lights>=7?'#E2FF8C':lights>0?'#B7FF00':'#2f4b31'} stroke="#8da985" strokeWidth=".8"/>
   </g>
   {POINTS.slice(0,4).map(([x,y],i)=>lights>=THRESHOLDS[i]&&<g key={i} transform={`translate(${x+12} ${y-14})`}>
    <circle cx="0" cy="0" r="7" fill="#B7FF00" opacity=".18" filter={`url(#${id}glow)`}/>
    <path d="M-2 6V-4H2V6M-3 -4H3L0 -8Z" fill="#B7FF00" stroke="#2a3c22" strokeWidth=".6"/>
   </g>)}
   {FIREFLIES.map(([x,y,delay,dur],i)=><circle key={i} cx={x} cy={y} r={i%3===0?2:1.4} fill={i%4===0?'#ECFFAD':'#B7FF00'} className="atlas-firefly" style={{animationDelay:`${delay}s`,animationDuration:`${dur}s`,opacity:0.22+Math.min(lights,7)*0.1}}/>)}
  </g>}
  {chapter===1&&<g><path d="M0 110Q80 70 145 152T340 166V302H0Z" fill="#143032"/><path d="M0 142Q70 90 128 180T340 194M0 169Q80 120 120 205T340 221M0 203Q60 165 108 235T340 251" fill="none" stroke="#548a86" opacity=".3"/><path d="M180 0L163 74 205 100 186 145 234 177 214 215 286 248 340 237V0Z" fill="#26362a"/><path d="M214 215L286 248 340 237" stroke="#a5af81" strokeWidth="3" fill="none"/></g>}
  {chapter===2&&<g fill="#203b2b">{[12,42,190,220,303,325].map((x,i)=><g key={x} transform={`translate(${x} ${70+i%3*45})`}><path d="M0 -42L-18 5H-10L-25 29H25L10 5H18Z"/><path d="M0 15V48" stroke="#668465"/></g>)}<path d="M0 240Q80 213 155 240T340 230V302H0Z" fill="#10271c"/></g>}
  {chapter===3&&<g><path d="M0 170L70 48 129 141 202 22 340 184V302H0Z" fill="#23382d"/><path d="M37 106L70 48 101 97 78 88 64 104ZM170 73L202 22 241 79 208 66 196 79Z" fill="#799083" opacity=".5"/><path d="M0 217Q90 180 168 211T340 190" stroke="#c0d2bd" strokeWidth="19" opacity=".12" fill="none"/></g>}
  {chapter===4&&<g><path d="M0 135Q90 58 174 132T340 104V302H0Z" fill="#343323"/><path d="M0 193Q140 114 228 194T340 188V302H0Z" fill="#242b20"/><path d="M0 252Q120 173 218 246T340 240" stroke="#b0a471" opacity=".2" fill="none"/><g stroke="#b0bd91" opacity=".5"><path d="M32 36L74 22 112 46 153 32" fill="none"/>{[32,74,112,153].map((x,i)=><circle key={x} cx={x} cy={[36,22,46,32][i]} r="2"/>)}</g></g>}
  {chapter===5&&<g><path d="M0 51Q80 5 155 65T340 27M0 68Q80 22 155 82T340 44" stroke="#8ad69b" opacity=".12" strokeWidth="14" fill="none"/><path d="M0 165Q60 135 102 169L134 236 73 262 0 246ZM206 99L259 88 322 135 340 207 271 224 216 184Z" fill="#334b3e"/><path d="M0 276L340 243M0 287L340 254" stroke="#749e94" opacity=".3"/></g>}
  <g fill="none" stroke="#66865b" strokeWidth="1.3" opacity=".5">{[[30,155],[51,113],[291,215],[309,185],[217,266]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}><path d="M0 10V-13M-9 0L0-13 9 0M-12 6L0-7 12 6"/></g>)}</g>
  <path d={ROUTE} fill="none" stroke="#09120e" strokeOpacity=".7" strokeWidth="7" strokeLinecap="round"/>
  <path d={ROUTE} fill="none" stroke="#a9bca1" strokeOpacity=".42" strokeWidth="2" strokeDasharray="3 5" pathLength="100" strokeLinecap="round"/>
  <path className="lit-route" d={ROUTE} fill="none" stroke="#B7FF00" strokeWidth="3.4" pathLength="100" strokeDasharray={`${progress} 100`} strokeLinecap="round"/>
  {progress>0&&<path className="atlas-shimmer" d={ROUTE} fill="none" stroke="#F1FFC2" strokeWidth="2" strokeDasharray="4 96" pathLength="100" strokeLinecap="round" mask={`url(#${id}lit)`}/>}
  {FORK_SPURS.map((d,i)=><path key={i} d={d} fill="none" stroke={chosen===i?'#B7FF00':'#88a884'} strokeOpacity={chosen<0?.3:chosen===i?.85:.18} strokeWidth={chosen===i?2.4:1.4} strokeDasharray={chosen===i?undefined:'2 4'} strokeLinecap="round"/>)}
  {POINTS.map(([x,y],i)=>{
   const reached=shownLights>=THRESHOLDS[i]!,stop=info.stops[i];
   return <g key={i} onClick={()=>onStop?.(i)} className={onStop?'map-stop':''} role={onStop?'button':undefined} tabIndex={onStop?0:undefined}
    onKeyDown={e=>{if(e.key==='Enter'||e.key===' ')onStop?.(i)}} aria-label={`${stop?.name??`Checkpoint ${i+1}`}, ${THRESHOLDS[i]} lights${lights>=THRESHOLDS[i]!?', reached':', ahead'}`}>
    <title>{`${stop?.name??`Checkpoint ${i+1}`} · ${THRESHOLDS[i]} lights`}</title>
    <circle cx={x} cy={y} r="19" fill="transparent"/>
    {reached&&<circle cx={x} cy={y} r="13" fill="#B7FF00" opacity=".26" filter={`url(#${id}glow)`} className="atlas-beacon"/>}
    <circle cx={x} cy={y} r="9.5" fill={reached?'#B7FF00':'#122116'} stroke={reached?'#E6FF9A':'#7d9a76'} strokeWidth="1.7"/>
    <text x={x} y={y+3.1} textAnchor="middle" fontSize="8.5" fontWeight="800" fill={reached?'#18260d':'#c6d5bf'}>{THRESHOLDS[i]}</text>
   </g>;
  })}
  <g stroke="#b9c3a0" fill="none" strokeWidth="1.3" opacity=".75"><path d="M245 104V85L253 78 261 85V104M247 86H259M250 90V96M244 104H263"/><path d="M44 230L53 215 62 230ZM53 215V230"/><path d="M77 145Q90 129 104 143M77 149Q90 133 104 147M80 139V150M99 139V150"/></g>
  <text x="20" y="29" fill="#b1bfaa" fontSize="8" letterSpacing="2">FIELD NOTES / 0{chapter+1}</text><text x="22" y="285" fill="#82947e" fontSize="8" letterSpacing="1">ONE SMALL MOVE, A LITTLE FURTHER.</text>
  <g transform="translate(311 269)" stroke="#8c9b7e" strokeWidth="1" fill="none"><path d="M0-11V11M-7 0H7M0-11L-3-5M0-11L3-5"/><text x="-3" y="-15" fill="#8c9b7e" fontSize="7" stroke="none">N</text></g>
 </svg>;
}

export function Pose({modality='seated'}:{modality?:string}){return <svg className="pose" viewBox="0 0 160 150" role="img" aria-label={`${modality} movement illustration`}><circle cx="80" cy="72" r="65" fill="#18251a"/><g fill="none" stroke="#B7FF00" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"><circle cx="78" cy="33" r="11"/>{modality==='seated'?<><path d="M78 49V83H111L111 118M78 61L99 76M78 84L58 113"/><path d="M53 59V92H94M58 92V124M90 92V124" stroke="#83937b" strokeWidth="3"/></>:<><path d="M78 49L72 84 50 120M72 84L104 111M77 57L104 70M77 57L54 75"/><path d="M38 125H117" stroke="#83937b" strokeWidth="2"/></>}</g></svg>}
