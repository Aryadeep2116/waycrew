import {afterEach,describe,expect,it} from 'vitest';
import request from 'supertest';
import {createApp} from '../server/app';
import {id} from '../server/game';
import {chapters} from '../src/content';

let close:Array<()=>void>=[];
afterEach(()=>{for(const fn of close)fn();close=[];});

describe('deployment and request hardening',()=>{
 it('serves from any working directory and publishes embeddable CSP headers',async()=>{
  const cwd=process.cwd();
  try{
   process.chdir('/tmp');
   const instance=createApp(':memory:');close.push(()=>instance.db.close());
   const res=await request(instance.app).get('/api/health');
   expect(res.status).toBe(200);expect(res.body.ok).toBe(true);
   expect(res.headers['content-security-policy']).toContain("frame-ancestors 'self'");
   expect(res.headers['x-frame-options']).toBeUndefined();
   expect(res.body).toEqual({ok:true,version:'1.0.0'});
  }finally{process.chdir(cwd);}
 });

 it('accepts same-origin and forwarded-host writes while blocking cross-site writes',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const sameOrigin=await request(instance.app).post('/api/guest').set('Origin','https://3000-demo.e2b.app').set('Sec-Fetch-Site','same-origin').send({nickname:'Preview'});
  expect(sameOrigin.status).toBe(201);
  const proxied=await request(instance.app).post('/api/guest').set('Origin','https://crew.example').set('X-Forwarded-Host','crew.example').send({nickname:'Proxied'});
  expect(proxied.status).toBe(201);
  const crossSite=await request(instance.app).post('/api/guest').set('Origin','https://evil.example').set('Sec-Fetch-Site','cross-site').send({nickname:'Evil'});
  expect(crossSite.status).toBe(403);
 });

 it('rejects a guided completion without a session instead of failing with 500',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const agent=request.agent(instance.app);
  const created=await agent.post('/api/guest').send({nickname:'Timer'});
  const res=await agent.post('/api/complete').send({eventId:id(),crewId:created.body.crew.id,kind:'guided',seconds:0});
  expect(res.status).toBe(409);
  expect(res.body.error).toContain('No unfinished session');
 });

 it('accepts custom equipment preferences in mission selection and profile updates',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const agent=request.agent(instance.app);
  const created=await agent.post('/api/guest').send({nickname:'Custom',preferences:{equipment:['yoga mat']}});
  expect(created.status).toBe(201);
  expect((await agent.post('/api/mission').send({equipment:['foam roller']})).status).toBe(200);
  expect((await agent.patch('/api/profile').send({preferences:{equipment:['step stool']}})).status).toBe(200);
  expect((await agent.get('/api/mission')).status).toBe(200);
 });

 it('returns a safe local story for events without a checkpoint',async()=>{
  const instance=createApp(':memory:');close.push(()=>instance.db.close());
  const agent=request.agent(instance.app);
  const created=await agent.post('/api/guest').send({nickname:'Rest'});
  const eventId=id();
  expect((await agent.post('/api/complete').send({eventId,crewId:created.body.crew.id,kind:'rest',seconds:0})).status).toBe(200);
  const story=await agent.post('/api/story').send({eventId});
  expect(story.status).toBe(200);expect(story.body.mode).toBe('local');
  expect((await agent.post('/api/story').send({eventId:id()})).status).toBe(404);
  expect(chapters).toHaveLength(6);
 });
});
