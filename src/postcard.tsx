import {renderToStaticMarkup} from 'react-dom/server';
import {Atlas} from './Atlas';
import {chapters} from './content';
export async function makePostcard(chapterIndex:number,lights:number,total:number,season:number,members:number){
 const chapter=chapters[chapterIndex];const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;const ctx=canvas.getContext('2d')!;
 await document.fonts.ready;ctx.fillStyle='#050706';ctx.fillRect(0,0,1080,1350);
 const raw=renderToStaticMarkup(<Atlas chapter={chapterIndex} lights={lights}/>).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ');
 const url=URL.createObjectURL(new Blob([raw],{type:'image/svg+xml'}));const img=new Image();await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=reject;img.src=url});ctx.drawImage(img,55,280,970,750);URL.revokeObjectURL(url);
 ctx.fillStyle='#F4F7F2';ctx.font='800 42px Manrope';ctx.fillText('WAYCREW  /  FIELD POSTCARD',70,105);ctx.font='800 57px Manrope';ctx.fillText(chapter.name,70,215);ctx.fillStyle=chapter.color;ctx.font='800 84px Manrope';ctx.fillText(`${total} lights, together.`,70,1110);ctx.fillStyle='#A4AEA5';ctx.font='500 28px Manrope';ctx.fillText(chapter.postcard.caption,70,1175);ctx.fillText(`Season ${season} · ${members} trail ${members===1?'friend':'friends'} · ${chapter.collectible}`,70,1230);ctx.font='500 24px Manrope';ctx.fillText('Every rep moves you forward.',70,1295);
 return await new Promise<Blob>(resolve=>canvas.toBlob(b=>resolve(b!),'image/png'));
}
