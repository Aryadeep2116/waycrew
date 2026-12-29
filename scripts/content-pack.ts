import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { z } from 'zod';
import { chapters, exercises, plans, CONTENT_VERSION, validateContent } from '../src/content.js';

const command=process.argv[2]??'validate';
const staging=resolve('content-staging');
const file=resolve(staging,'pack.json');
const shape=z.object({version:z.string().min(1),chapters:z.array(z.object({id:z.string(),name:z.string(),stops:z.array(z.object({id:z.string(),name:z.string(),at:z.number(),reveal:z.string()})),branches:z.array(z.object({id:z.string(),name:z.string(),scene:z.string()})),finale:z.string(),collectible:z.string(),color:z.string(),terrain:z.string(),postcard:z.object({title:z.string(),caption:z.string(),motif:z.string()})})),exercises:z.array(z.object({id:z.string(),title:z.string(),modality:z.enum(['seated','standing','walking','any']),equipment:z.array(z.string()),difficulty:z.literal('gentle'),alternative:z.string(),instructions:z.array(z.string()),minSeconds:z.number(),maxSeconds:z.number(),illustrationId:z.string(),tags:z.array(z.string())})),plans:z.array(z.object({id:z.string(),title:z.string(),minutes:z.union([z.literal(3),z.literal(5),z.literal(10),z.literal(15)]),modality:z.enum(['seated','standing','walking']),goal:z.enum(['consistency','mobility','light']),energy:z.enum(['low','usual']),equipment:z.array(z.string()),availability:z.array(z.enum(['indoor','outdoor'])),reason:z.string(),blocks:z.array(z.object({exerciseId:z.string(),seconds:z.number()}))}))});
if(command==='generate'){
 await mkdir(staging,{recursive:true});await writeFile(file,JSON.stringify({version:`${CONTENT_VERSION}-staged`,chapters,exercises,plans},null,2));
 console.log('Authored content copied to content-staging/pack.json. Edit and review before explicit publish. No model run claimed.');
}else if(command==='validate'){
 const pack=process.argv[3]?shape.parse(JSON.parse(await readFile(resolve(process.argv[3]),'utf8'))):{chapters,exercises,plans};
 const errors=validateContent(pack);if(errors.length)throw new Error(errors.join('\n'));console.log(`Valid: ${pack.chapters.length} chapters, ${pack.exercises.length} exercises, ${pack.plans.length} plans.`);
}else if(command==='publish'){
 if(!process.argv.includes('--reviewed'))throw new Error('Publish requires --reviewed after human review of staging.');
 const pack=shape.parse(JSON.parse(await readFile(file,'utf8')));const errors=validateContent(pack);if(errors.length)throw new Error(errors.join('\n'));
 await mkdir(resolve('content-packs'),{recursive:true});const target=resolve('content-packs',`${pack.version.replace(/[^a-zA-Z0-9.-]/g,'_')}.json`);await copyFile(file,target,1);console.log(`Published reviewed pack: ${target}. Deployment adoption is an explicit source/version update; runtime is unchanged.`);
}else throw new Error('Use generate, validate [path], or publish --reviewed.');
