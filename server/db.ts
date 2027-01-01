import Database from 'better-sqlite3';
import {readFileSync,mkdirSync,readdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {chapters,exercises,plans} from '../src/content.js';
import {projectPath} from './paths.js';

export function openDatabase(filename:string){
 if(filename!==':memory:')mkdirSync(dirname(resolve(filename)),{recursive:true});
 const db=new Database(filename);
 db.pragma('journal_mode = WAL');db.pragma('foreign_keys = ON');db.pragma('busy_timeout = 5000');
 db.exec('CREATE TABLE IF NOT EXISTS schema_version(version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
 const migrations=projectPath('migrations');
 for(const file of readdirSync(migrations).filter(name=>/^\d+_.*\.sql$/.test(name)).sort()){
  const version=Number(file.split('_')[0]);
  if(db.prepare('SELECT 1 FROM schema_version WHERE version=?').get(version))continue;
  db.exec(readFileSync(resolve(migrations,file),'utf8'));
  db.prepare('INSERT INTO schema_version VALUES(?,?)').run(version,new Date().toISOString());
 }
 seedContent(db);return db;
}
export function seedContent(db:Database.Database){
 db.transaction(()=>{
  for(const exercise of exercises)db.prepare('INSERT INTO exercises VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,content_version=excluded.content_version').run(exercise.id,'1',JSON.stringify(exercise));
  for(const plan of plans){
   db.prepare('INSERT INTO plans VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value,content_version=excluded.content_version').run(plan.id,'1',JSON.stringify(plan));
   for(const [i,block]of plan.blocks.entries())db.prepare('INSERT INTO plan_blocks VALUES(?,?,?,?) ON CONFLICT(plan_id,block_index) DO UPDATE SET exercise_id=excluded.exercise_id,seconds=excluded.seconds').run(plan.id,i,block.exerciseId,block.seconds);
  }
 })();
 if(chapters.length!==6)throw new Error('Launch pack requires six chapters');
}
