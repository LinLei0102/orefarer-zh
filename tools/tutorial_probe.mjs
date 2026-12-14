import { chromium } from 'playwright-core';
import fs from 'node:fs';
const session = JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
fs.mkdirSync('recon/tutorial',{recursive:true});
const browser = await chromium.launch({headless:true, executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args:['--no-sandbox']});
const context = await browser.newContext({viewport:{width:1600,height:1000}, locale:'en-US'});
await context.addInitScript(s=>localStorage.setItem('infinite-space-mmo-guest',s), JSON.stringify(session));
const page = await context.newPage();
page.on('pageerror',e=>console.log('PAGEERR',String(e).slice(0,200)));
page.on('request',r=>{if(r.url().includes('/api/tutorial')) console.log('TUTORIAL_REQ',r.postData())});
await page.goto('https://play.orefarer.space/',{waitUntil:'domcontentloaded',timeout:60000}); await page.waitForTimeout(4500);
async function closeWelcome(){const p=page.getByText('Good to see you').first(); if(await p.count()){await page.mouse.click(1092,360); console.log('clicked welcome close at fixed point'); await page.waitForTimeout(800);}}
async function tutorialText(){return await page.evaluate(()=>{const nodes=[...document.querySelectorAll('div,section')].filter(e=>e.innerText?.startsWith('Tutorial\n')); if(!nodes.length)return null; const smallest=nodes.sort((a,b)=>a.innerText.length-b.innerText.length)[0]; return smallest.innerText;});}
await closeWelcome();
for(let i=0;i<30;i++){const t=await tutorialText(); if(!t){console.log('NO TUTORIAL'); break;} fs.writeFileSync(`recon/tutorial/step-${String(i).padStart(2,'0')}.txt`,t); console.log('\n--- STEP',i,'---\n'+t); const btn=page.getByRole('button',{name:/^(CONTINUE|GOT IT|START|MINE|OK|CLOSE|DONE)$/i}); await page.waitForTimeout(1200); let clicked=false; for(const name of ['CONTINUE','GOT IT','START','OK','DONE']){const b=page.getByRole('button',{name,exact:true}); if(await b.isVisible().catch(()=>false)&&await b.isEnabled().catch(()=>false)){console.log('click',name); await b.click(); clicked=true; break;}} if(!clicked){console.log('no enabled advance button'); break;} await page.waitForTimeout(1200);}
await page.screenshot({path:'recon/tutorial/final.png'}); fs.writeFileSync('recon/tutorial/final-body.txt',await page.locator('body').innerText());
await context.storageState({path:'recon/tutorial/state.json'}); await browser.close();