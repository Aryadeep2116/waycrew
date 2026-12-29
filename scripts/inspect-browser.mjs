import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
await fs.mkdir('output/screenshots',{recursive:true});
const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:390,height:844}});
page.on('pageerror',e=>console.log('PAGE ERROR:',e.message));page.on('response',r=>{if(r.status()>=400)console.log('HTTP',r.status(),r.url())});
await page.goto('http://127.0.0.1:3000');await page.getByRole('button',{name:'Start my 3 minutes'}).waitFor();await page.screenshot({path:'output/screenshots/today-first.png',fullPage:true});console.log(await page.locator('body').innerText());await browser.close();
