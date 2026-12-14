import { chromium } from 'playwright-core';
import fs from 'node:fs';
const session = JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
fs.mkdirSync('recon/ui',{recursive:true});
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args:['--no-sandbox']});
const context = await browser.newContext({viewport:{width:1600,height:1000}, locale:'en-US'});
await context.addInitScript(s=>localStorage.setItem('infinite-space-mmo-guest',s), JSON.stringify(session));
const page = await context.newPage();
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});
let wsIndex=0; page.on('websocket',ws=>{ws.on('framereceived',e=>{const p=typeof e.payload==='string'?e.payload:Buffer.from(e.payload).toString('utf8');fs.writeFileSync(`recon/ui/ws-recv-${++wsIndex}.txt`,p);});});
await page.goto('https://play.orefarer.space/',{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForTimeout(5000);
async function dump(name){await page.screenshot({path:`recon/ui/${name}.png`}); fs.writeFileSync(`recon/ui/${name}.txt`,await page.locator('body').innerText()); console.log('\n=== '+name+' ===\n'+(await page.locator('body').innerText()).slice(0,1600));}
await dump('01-before');
const ack=page.getByRole('button',{name:'ACKNOWLEDGE ORDERS'}); if(await ack.count()){await ack.click(); await page.waitForTimeout(1500);}
await dump('02-after-ack');
console.log('dialogs',await page.locator('[role=dialog]').count(), await page.locator('[role=dialog]').evaluateAll(els=>els.map(e=>({cls:e.className,text:e.innerText.slice(0,100)}))));
await browser.close();