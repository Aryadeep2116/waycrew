import {afterEach,describe,expect,it} from 'vitest';
import request from 'supertest';
import {createApp} from '../server/app';
import {openDatabase} from '../server/db';
import {Game,dayKey} from '../server/game';

let close:Array<()=>void>=[];
afterEach(()=>{for(const fn of close)fn();close=[];});

async function realGuest(app:ReturnType<typeof createApp>['app'],name:string){
 const agent=request.agent(app);
 const res=await agent.post('/api/guest').send({nickname:name});
 expect(res.status).toBe(201);
 return {agent,state:res.body};
}

describe('crew notes and gentle reminders',()=>{
 it('seeds isolated demo notes and a today reminder',async()=>{
  const {app,db}=createApp(':memory:');close.push(()=>db.close());
  const demo=request.agent(app);
  const state=(await demo.get('/api/state')).body;
  expect(state.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(state.notes).toHaveLength(2);
  expect(state.notes.map((n:any)=>n.kind).sort()).toEqual(['message','reminder']);
  expect(state.notes.find((n:any)=>n.kind==='reminder').remindOn).toBe(state.today);
  expect((await demo.post('/api/notes').send({kind:'message',body:'Hello demo'})).status).toBe(201);
  expect((await demo.get('/api/state')).body.notes).toHaveLength(3);
 });

 it('posts messages and reminders, syncs to crew, acknowledges and deletes safely',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const a=await realGuest(instance.app,'Aster'),b=await realGuest(instance.app,'Briar'),outsider=await realGuest(instance.app,'Outsider');
  const invite=(await a.agent.post('/api/invite').send({})).body;
  expect((await b.agent.post('/api/join').send({token:invite.token})).status).toBe(200);
  const message=await a.agent.post('/api/notes').send({kind:'message',body:'  Saving three quiet minutes after dinner.  '});
  expect(message.status).toBe(201);
  expect(message.body.note.body).toBe('Saving three quiet minutes after dinner.');
  expect(message.body.note.remindOn).toBeNull();
  const crewState=message.body.state;
  expect(crewState.today).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  const tomorrow=new Date(crewState.today+'T12:00:00Z');tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
  const reminder=await b.agent.post('/api/notes').send({kind:'reminder',body:'Remember our three minutes tonight',remindOn:tomorrow.toISOString().slice(0,10)});
  expect(reminder.status).toBe(201);
  expect(reminder.body.note.remindOn).toBe(tomorrow.toISOString().slice(0,10));
  expect(reminder.body.state.notes).toHaveLength(2);
  expect((await a.agent.get('/api/state')).body.notes).toHaveLength(2);
  const ack=await a.agent.post(`/api/notes/${reminder.body.note.id}/ack`).send({});
  expect(ack.status).toBe(200);
  expect(ack.body.state.notes.find((n:any)=>n.id===reminder.body.note.id)).toMatchObject({acks:1,acknowledged:1});
  expect((await a.agent.post(`/api/notes/${reminder.body.note.id}/ack`).send({})).body.state.notes.find((n:any)=>n.id===reminder.body.note.id).acks).toBe(1);
  // Outsiders cannot read, acknowledge or delete another crew's notes
  expect((await outsider.agent.post(`/api/notes/${reminder.body.note.id}/ack`).send({})).status).toBe(404);
  expect((await outsider.agent.delete(`/api/notes/${reminder.body.note.id}`).send({})).status).toBe(404);
  // Only author or owner can remove
  expect((await a.agent.delete(`/api/notes/${reminder.body.note.id}`).send({})).status).toBe(200);
  expect((await b.agent.get('/api/state')).body.notes).toHaveLength(1);
  expect((await b.agent.delete(`/api/notes/${message.body.note.id}`).send({})).status).toBe(403);
  expect((await a.agent.delete(`/api/notes/${message.body.note.id}`).send({})).status).toBe(200);
  expect((await a.agent.get('/api/state')).body.notes).toHaveLength(0);
 });

 it('rejects invalid note bodies and reminder dates',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const a=await realGuest(instance.app,'Aster');
  const today=dayKey(new Date(),'UTC');
  expect((await a.agent.post('/api/notes').send({kind:'message',body:'   '})).status).toBe(400);
  expect((await a.agent.post('/api/notes').send({kind:'message',body:'x'.repeat(161)})).status).toBe(400);
  expect((await a.agent.post('/api/notes').send({kind:'reminder',body:'Too late',remindOn:'2020-01-01'})).status).toBe(400);
  expect((await a.agent.post('/api/notes').send({kind:'reminder',body:'Bad date',remindOn:'not-a-date'})).status).toBe(400);
  const far=new Date(today+'T12:00:00Z');far.setUTCDate(far.getUTCDate()+30);
  expect((await a.agent.post('/api/notes').send({kind:'reminder',body:'Too far',remindOn:far.toISOString().slice(0,10)})).status).toBe(400);
  expect((await a.agent.post('/api/notes').send({kind:'message',body:'Fine',remindOn:'2020-01-01'})).status).toBe(201);
 });

 it('applies migration 002 cleanly and preserves notes across restarts',async()=>{
  const path='/tmp/waycrew-notes-migration.sqlite';
  try{
   const first=openDatabase(path),game=new Game(first,()=>new Date('2026-12-28T12:00Z'));
   const guest=game.newGuest('Aster'),crew=game.createCrew(guest);
   const note=game.postNote(guest,{kind:'reminder',body:'Three minutes together',remindOn:'2026-12-28'}) as {id:string};
   first.close();
   const second=openDatabase(path),reopened=new Game(second,()=>new Date('2026-12-28T12:00Z'));
   expect(second.prepare('SELECT version FROM schema_version ORDER BY version').all()).toEqual([{version:1},{version:2}]);
   expect(reopened.notes(crew,guest)).toHaveLength(1);
   expect(reopened.notes(crew,guest)[0]).toMatchObject({id:note.id,body:'Three minutes together',remindOn:'2026-12-28'});
   second.close();
  }finally{
   const fs=await import('node:fs');
   for(const suffix of ['','-wal','-shm'])fs.rmSync(path+suffix,{force:true});
  }
 });
});
