import { chromium } from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';

const origin = process.env.APP_URL || 'http://127.0.0.1:3000';
const out = path.resolve('output/video');
await fs.mkdir(out, { recursive: true });
const browser = await chromium.launch({ headless: true });
const clips = [], records = [];
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const navigation = (page, name) => page.getByRole('navigation').getByRole('button', { name, exact: true }).click();
async function recorded(name, storageState) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, recordVideo: { dir: out, size: { width: 390, height: 844 } }, storageState });
  const started = Date.now();
  const page = await context.newPage();
  const record = { name, context, page, started };
  records.push(record);
  await page.goto(origin);
  await page.getByRole('button', { name: 'Start my 3 minutes' }).waitFor();
  return record;
}
async function clip(record, name, caption, action, seconds = 7) {
  const start = (Date.now() - record.started) / 1000;
  if (action) await action(record.page);
  const used = (Date.now() - record.started) / 1000 - start;
  await sleep(Math.max(1500, seconds * 1000 - used * 1000));
  const end = (Date.now() - record.started) / 1000;
  clips.push({ record: record.name, name, caption, start, end });
  console.log(`Recorded: ${name} (${(end - start).toFixed(1)}s)`);
}
async function setup(page, nickname) {
  await page.getByRole('button', { name: 'Start my own trail', exact: true }).click();
  await page.getByLabel('Trail nickname').fill(nickname);
  await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Start my trail', exact: true }).click();
  await page.getByText('Your own trail is ready.', { exact: false }).waitFor();
}
try {
  const demo = await recorded('demo');
  await clip(demo, 'welcome', 'A small move lights a world you share.\nClearly labeled, isolated sample crew.', null, 8);
  await clip(demo, 'mission', 'Choose a comfortable pace.\n3 minutes counts as much as 15.', async p => {
    await p.getByRole('button', { name: 'Mission details', exact: true }).click();
    await sleep(2200);
    await p.getByRole('dialog').evaluate(el => el.scrollTop = el.scrollHeight);
    await sleep(2200);
    await p.getByRole('button', { name: 'Close dialog' }).click();
  }, 10);
  await clip(demo, 'guided', 'A real guided timer, with pause and skip.\nThis short preview is discarded; no light earned.', async p => {
    await p.getByRole('button', { name: 'Start my 3 minutes' }).click();
    await sleep(4500);
    await p.getByRole('button', { name: 'Pause', exact: true }).click();
    await sleep(1800);
    await p.getByRole('button', { name: 'End workout' }).click();
    await sleep(1400);
    await p.getByRole('button', { name: 'Discard this session' }).click();
  }, 12);
  await clip(demo, 'self-report', 'Normal self-report flow for this short demo.\nSample activity is labeled in the journal.', async p => {
    await p.getByRole('button', { name: 'I already moved', exact: true }).click();
    await p.getByRole('dialog').locator('select').first().selectOption('Seated movement');
    await p.getByLabel('Active minutes').fill('3');
    await sleep(3500);
    await p.getByRole('button', { name: 'Confirm my movement' }).click();
    await p.getByText('SAVED TO YOUR JOURNEY').waitFor();
  }, 9);
  await clip(demo, 'saved-result', 'Saved first. Then the trail reveals.\nFour lights become five: Moss Bridge.', async p => {
    await sleep(2000);
    await p.getByRole('button', { name: 'See our trail' }).scrollIntoViewIfNeeded();
    await sleep(2600);
    await p.getByRole('button', { name: 'See our trail' }).click();
  }, 10);
  await clip(demo, 'worlds', 'Six authored worlds. Distinct paths and keepsakes.\nFuture chapters stay locked until earned.', async p => {
    for (const name of ['Glasswater Coast', 'Whispering Pines', 'Cloudline Ridge', 'Ember Dunes', 'Aurora Isles']) {
      await p.getByRole('button', { name: `View ${name}`, exact: true }).click();
      await sleep(1900);
    }
  }, 12);

  // Invitation setup occurs in unrecorded contexts so no private token appears in final footage.
  const setupA = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pa = await setupA.newPage(); await pa.goto(origin); await setup(pa, 'Aspen');
  await navigation(pa, 'Crew');
  await pa.getByRole('button', { name: 'Create a new crew', exact: true }).click();
  await pa.getByLabel('Crew name', { exact: true }).fill('Moonpath Friends');
  await pa.getByRole('button', { name: 'Create crew', exact: true }).click();
  await pa.getByRole('button', { name: 'Invite a trail friend', exact: true }).click();
  const invitation = await pa.getByLabel('Invite link', { exact: true }).inputValue();
  const setupB = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const pb = await setupB.newPage(); await pb.goto(invitation);
  await pb.getByLabel('Trail nickname').fill('River');
  await pb.getByRole('button', { name: 'Continue', exact: true }).click();
  await pb.getByRole('button', { name: 'Join the crew', exact: true }).click();
  await pb.getByText('Your own trail is ready.', { exact: false }).waitFor();
  const stateA = await setupA.storageState(), stateB = await setupB.storageState();
  await setupA.close(); await setupB.close();
  const a = await recorded('guest-a', stateA), b = await recorded('guest-b', stateB);
  await navigation(a.page, 'Crew');
  await clip(a, 'real-crew', 'Two isolated guest sessions, one shared server.\nPrivate invite setup omitted to protect its token.', async p => {
    await p.getByText('River', { exact: true }).waitFor();
  }, 8);
  await clip(b, 'friend-moves', 'Guest B: River logs a sample self-report.\nThis is real shared-server state, not a simulated friend.', async p => {
    await p.getByRole('button', { name: 'I already moved', exact: true }).click();
    await p.getByLabel('Active minutes').fill('3');
    await sleep(2800);
    await p.getByRole('button', { name: 'Confirm my movement' }).click();
    await p.getByText('SAVED TO YOUR JOURNEY').waitFor();
  }, 8);
  await clip(a, 'sync', 'Guest A receives the contribution automatically.\nNo manual refresh; the shared trail has one light.', async p => {
    await p.getByText('added a light', { exact: false }).waitFor({ timeout: 5000 });
    await navigation(p, 'Today');
    await sleep(3000);
    await navigation(p, 'Crew');
    await p.getByRole('button', { name: 'Send a cheer', exact: false }).first().scrollIntoViewIfNeeded();
  }, 9);
  await clip(a, 'cheer', 'Small acknowledgments matter.\nPreset cheers add connection, never extra distance.', async p => {
    await p.getByRole('button', { name: 'Send a cheer', exact: false }).first().click();
    await sleep(1800);
    await p.getByRole('dialog').getByRole('button', { name: 'Thanks for the light', exact: true }).click();
  }, 7);
  await clip(b, 'cheer-arrives', 'Guest B sees the same crew activity and cheer.\nThe backend keeps the journey in sync.', async p => {
    await p.getByRole('button', { name: 'Skip reveal', exact: true }).click();
    await navigation(p, 'Crew');
    await p.locator('.cheer').first().waitFor({ timeout: 5000 });
    await p.locator('.cheer').first().scrollIntoViewIfNeeded();
  }, 7);

  await navigation(demo.page, 'Today');
  await demo.page.getByRole('button', { name: 'Explore', exact: false }).click();
  await demo.page.getByRole('button', { name: 'Return after four quiet days', exact: true }).click();
  await clip(demo, 'return', 'After a gap, your trail is still here.\nA shorter return or rest, without debt or streak loss.', async p => {
    await p.getByRole('button', { name: 'Rest today', exact: true }).click();
    await sleep(3000);
    await p.getByRole('button', { name: 'Close dialog' }).click();
  }, 8);
  await clip(demo, 'ai-mode', 'Authored local mode - no live model claimed.\nOptional AI can choose approved content, never score.', async p => {
    await p.getByRole('button', { name: 'About WAYCREW and AI mode' }).click();
    await p.getByText('Authored local mode', { exact: true }).waitFor();
  }, 10);
  await demo.page.getByRole('button', { name: 'Close dialog' }).click();
  await navigation(demo.page, 'Me');
  await clip(demo, 'postcard', 'An earned world is worth sharing.\nPostcards contain no private invitation token.', async p => {
    await p.getByRole('button', { name: 'Download a postcard', exact: true }).scrollIntoViewIfNeeded();
    const event = p.waitForEvent('download');
    await p.getByRole('button', { name: 'Download a postcard', exact: true }).click();
    const download = await event; await download.saveAs(path.join(out, 'actual-postcard.png'));
    await sleep(1600);
    await navigation(p, 'Today');
  }, 8);
  for (const record of records) {
    const video = record.page.video(); await record.context.close();
    const filename = path.join(out, `${record.name}.webm`); await video.saveAs(filename); record.file = filename;
  }
  await fs.writeFile(path.join(out, 'clips.json'), JSON.stringify({ origin, recordedAt: new Date().toISOString(), records: records.map(r => ({ name: r.name, file: r.file })), clips, notes: 'Actual browser capture. Fictional sample names. Invite setup performed through browser UI off camera. No model API used. No fabricated timer completion.' }, null, 2));
  console.log(`Saved ${clips.length} actual clips; ${(clips.reduce((n,c)=>n+c.end-c.start,0)).toFixed(1)} seconds.`);
} finally {
  await browser.close();
}
