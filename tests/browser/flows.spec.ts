import {test,expect,type Page} from '@playwright/test';
import fs from 'node:fs/promises';
async function startOwn(page:Page,name:string){await page.goto('/');await page.getByRole('button',{name:'Start my own trail',exact:true}).click();await page.getByLabel('Trail nickname').fill(name);await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByRole('button',{name:'Start my trail',exact:true}).click();await expect(page.getByText('Interactive demo · sample crew')).toHaveCount(0);await expect(page.getByRole('button',{name:'Start my 3 minutes'})).toBeVisible();}
async function report(page:Page){await page.getByRole('button',{name:'I already moved',exact:true}).click();await page.getByRole('button',{name:'Confirm my movement'}).click();await expect(page.getByText('SAVED TO YOUR JOURNEY')).toBeVisible();}
test('demo vertical slice persists once, rest and additional movement, postcard download',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`)});
 await page.goto('/');await expect(page.getByText('4 / 7 lights')).toBeVisible();await report(page);await expect(page.getByText('5',{exact:true})).toHaveCount(0);const state=await (await page.request.get('/api/state')).json();expect(state.progress.total).toBe(5);expect(state.history.filter((h:any)=>h.guestId===state.guest.id)).toHaveLength(1);
 await page.reload();await expect(page.getByText('5 / 7 lights')).toBeVisible();await report(page);expect((await (await page.request.get('/api/state')).json()).progress.total).toBe(5);
 await page.getByRole('button',{name:'Skip reveal'}).click();await page.getByRole('button',{name:'Rest today'}).click();await page.getByRole('button',{name:'Save a rest day'}).click();await expect(page.getByText('SAVED TO YOUR JOURNEY')).toBeVisible();await page.getByRole('button',{name:'Skip reveal'}).click();await page.getByRole('button',{name:'Me',exact:true}).click();const download=page.waitForEvent('download');await page.getByRole('button',{name:'Download a postcard'}).click();expect((await download).suggestedFilename()).toBe('waycrew-postcard.png');expect(errors).toEqual([]);
});
test('two isolated real guests join, contribute and cheer; peer syncs within five seconds',async({browser})=>{
 const a=await browser.newContext({viewport:{width:390,height:844}}),b=await browser.newContext({viewport:{width:390,height:844}}),c=await browser.newContext();const pa=await a.newPage(),pb=await b.newPage(),pc=await c.newPage();
 await startOwn(pa,'Aster');await pa.getByRole('button',{name:'Crew',exact:true}).click();await pa.getByRole('button',{name:'Invite a trail friend'}).click();const invite=await pa.getByLabel('Invite link').inputValue();await pa.getByRole('button',{name:'Close dialog'}).click();
 await pb.goto(invite);await pb.getByLabel('Trail nickname').fill('Briar');await pb.getByRole('button',{name:'Continue',exact:true}).click();await pb.getByRole('button',{name:'Join the crew',exact:true}).click();await expect(pa.getByText('Briar',{exact:true})).toBeVisible({timeout:5000});await report(pb);
 await expect(pa.getByText('Briar',{exact:true})).toHaveCount(2,{timeout:5000});await pa.getByRole('button',{name:'Send a cheer'}).first().click();await pa.getByRole('button',{name:'Thanks for the light',exact:true}).click();await pb.getByRole('button',{name:'Skip reveal'}).click();await pb.getByRole('button',{name:'Crew',exact:true}).click();await expect(pb.getByText('Thanks for the light',{exact:true})).toBeVisible({timeout:5000});
 const sa=await (await pa.request.get('/api/state')).json();await pc.goto('/');expect((await pc.request.get(`/api/state?crewId=${sa.crew.id}`)).status()).toBe(403);expect(sa.progress.total).toBe(1);await a.close();await b.close();await c.close();
});
test('guided pause refresh resume and all-skipped session earns no light',async({page})=>{
 await page.goto('/');await page.getByRole('button',{name:'Start my 3 minutes'}).click();await page.getByRole('button',{name:'Pause',exact:true}).click();const before=await (await page.request.get('/api/state')).json();await page.reload();await page.getByRole('button',{name:'Resume mission',exact:true}).click();await expect(page.getByRole('button',{name:'Pause',exact:true})).toBeVisible();await page.getByRole('button',{name:'End early',exact:true}).click();await page.getByRole('button',{name:'Discard this session'}).click();
 await page.getByRole('button',{name:'Start my 3 minutes'}).click();for(let i=0;i<6;i++)await page.getByRole('button',{name:'Skip this step'}).click();await page.getByRole('button',{name:'Confirm & light the trail'}).click();await expect(page.getByText('SAVED TO YOUR JOURNEY')).toBeVisible();const after=await (await page.request.get('/api/state')).json();expect(after.progress.total).toBe(before.progress.total);expect(after.history[0].seconds).toBeLessThan(3);expect(after.history[0].credited).toBe(0);
});
test('offline queue survives reload then reconciles once',async({page,context})=>{
 await page.goto('/');await expect(page.getByText('4 / 7 lights')).toBeVisible();await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await expect(page.getByText('4 / 7 lights')).toBeVisible();await context.setOffline(true);await page.getByRole('button',{name:'I already moved'}).click();await page.getByRole('button',{name:'Confirm my movement'}).click();await expect(page.getByText('1 activity pending confirmation')).toBeVisible();await page.reload();await expect(page.getByText('4 / 7 lights')).toBeVisible();await context.setOffline(false);await expect(page.getByText('SAVED TO YOUR JOURNEY')).toBeVisible({timeout:10000});const state=await (await page.request.get('/api/state')).json();expect(state.progress.total).toBe(5);expect(state.history.filter((h:any)=>h.guestId===state.guest.id)).toHaveLength(1);
});
test.describe('controlled network failure',()=>{
 test.use({serviceWorkers:'block'});
 test('server save error retries safely, keyboard dialogs and reduced motion',async({page})=>{
 await page.goto('/');await page.route('**/api/complete',route=>route.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Test server unavailable; retry your saved activity.'})}));await page.getByRole('button',{name:'I already moved'}).click();await page.getByRole('button',{name:'Confirm my movement'}).click();await expect(page.getByRole('alert')).toContainText('Test server unavailable');await page.unroute('**/api/complete');await page.getByRole('button',{name:'Confirm my movement'}).click();await expect(page.getByText('SAVED TO YOUR JOURNEY')).toBeVisible();expect((await (await page.request.get('/api/state')).json()).progress.total).toBe(5);await page.getByRole('button',{name:'Skip reveal'}).click();await page.getByRole('button',{name:'Me',exact:true}).click();await page.getByLabel('Reduced motion').check();await expect(page.locator('.phone')).toHaveClass(/reduce-motion/);await page.getByRole('button',{name:'About WAYCREW and AI mode'}).click();await expect(page.getByText('Authored local mode')).toBeVisible();await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).toHaveCount(0);
});
});
test('five viewport screenshots, all tabs, chapters and no horizontal overflow',async({page},info)=>{
 await fs.mkdir('output/screenshots',{recursive:true});await page.goto('/');await expect(page.getByText('4 / 7 lights')).toBeVisible();
 for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[1440,900]]){await page.setViewportSize({width,height});for(const tab of ['Today','Trail','Crew','Me']){await page.getByRole('button',{name:tab,exact:true}).click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);await page.screenshot({path:`output/screenshots/${info.project.name}-${width}-${tab}.png`,fullPage:true});}}
 await page.getByRole('button',{name:'Trail',exact:true}).click();for(const name of ['Firefly Valley','Glasswater Coast','Whispering Pines','Cloudline Ridge','Ember Dunes','Aurora Isles']){await page.getByRole('button',{name:`View ${name}`,exact:true}).click();await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()}
});

test('crew notes, today reminders, acknowledgements and direct connect from demo',async({browser})=>{
 const a=await browser.newContext({viewport:{width:390,height:844}}),b=await browser.newContext({viewport:{width:390,height:844}});
 const pa=await a.newPage(),pb=await b.newPage();
 await pa.goto('/');await expect(pa.getByText('A GENTLE REMINDER FROM YOUR CREW')).toBeVisible();
 await pa.getByRole('button',{name:'Got it'}).first().click();
 await pa.getByRole('button',{name:'Leave a note',exact:true}).click();
 await pa.getByRole('dialog').getByPlaceholder(/saving a little time/i).fill('Three quiet minutes tonight, everyone.');
 await pa.getByRole('button',{name:'Post to the crew'}).click();
 await expect(pa.getByText('Your note is on the crew board.')).toBeVisible();
 await pa.getByRole('button',{name:'Crew',exact:true}).click();
 await expect(pa.getByText('Three quiet minutes tonight, everyone.')).toBeVisible();
 await pa.getByRole('button',{name:'Invite a trail friend'}).click();
 const invite=await pa.getByLabel('Invite link').inputValue();await pa.getByRole('button',{name:'Close dialog'}).click();
 await pb.goto(invite);await pb.getByLabel('Trail nickname').fill('Briar');await pb.getByRole('button',{name:'Continue',exact:true}).click();
 await pb.getByRole('button',{name:'Join the crew',exact:true}).click();
 await expect(pa.getByText('Briar',{exact:true})).toBeVisible({timeout:5000});
 await pb.getByRole('button',{name:'Leave a note',exact:true}).click();
 await pb.getByRole('button',{name:'Gentle reminder'}).click();
 await pb.getByRole('dialog').getByPlaceholder(/three quiet minutes after dinner/i).fill('Remember our little lantern tonight.');
 await pb.getByRole('button',{name:'Post to the crew'}).click();
 await expect(pa.getByText('Remember our little lantern tonight.')).toBeVisible({timeout:5000});
 await pa.getByRole('button',{name:'Today',exact:true}).click();
 await expect(pa.getByText('Remember our little lantern tonight.')).toBeVisible();
 await pa.getByRole('button',{name:'Got it'}).first().click();
 await pa.getByRole('button',{name:'Crew',exact:true}).click();
 await expect(pa.getByText('1 friend got it')).toBeVisible({timeout:5000});
 await a.close();await b.close();
});
