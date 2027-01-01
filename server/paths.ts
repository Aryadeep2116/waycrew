import {existsSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

/** Resolve the repository root from the running module so migrations and dist work from any CWD. */
export function projectRoot(){
 let dir=dirname(fileURLToPath(import.meta.url));
 for(let i=0;i<6;i++){
  if(existsSync(resolve(dir,'package.json'))&&existsSync(resolve(dir,'migrations')))return dir;
  const parent=dirname(dir);
  if(parent===dir)break;
  dir=parent;
 }
 return process.cwd();
}

export const projectPath=(...parts:string[])=>resolve(projectRoot(),...parts);
