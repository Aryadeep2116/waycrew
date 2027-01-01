export class ApiError extends Error {constructor(message:string,public status:number){super(message)}}
export async function api<T=any>(path:string,body?:unknown,method?:string):Promise<T>{
 const response=await fetch(`/api${path}`,{credentials:'same-origin',method:method??(body===undefined?'GET':'POST'),headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
 const text=await response.text();let data:any={};try{data=text?JSON.parse(text):{};}catch{data={};}
 if(!response.ok)throw new ApiError(typeof data.error==='string'?data.error:'Something went wrong. Please retry.',response.status);
 return data;
}
export const uid=()=>crypto.randomUUID();
export function download(data:Blob,name:string){const a=document.createElement('a');a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
export async function copy(text:string){try{await navigator.clipboard.writeText(text)}catch{const el=document.createElement('textarea');el.value=text;document.body.append(el);el.select();document.execCommand('copy');el.remove()}}
