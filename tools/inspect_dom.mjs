import { chromium } from 'playwright-core'; import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1600,height:1000},locale:'en-US'}); await context.addInitScript(s=>localStorage.setItem('infinite-space-mmo-guest',s),JSON.stringify(session));
const page=await context.newPage(); await page.goto('https://play.orefarer.space/',{waitUntil:'domcontentloaded'}); await page.waitForTimeout(5000);
const data=await page.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].slice(0,160).map((e,i)=>({i,tag:e.tagName,text:e.innerText.replace(/\s+/g,' ').slice(0,80),aria:e.getAttribute('aria-label'),title:e.getAttribute('title'),cls:e.className?.toString().slice(0,80)})));
console.log(data.map(x=>JSON.stringify(x)).join('\n'));
const html=await page.evaluate(()=>document.querySelector('#root').innerHTML); fs.writeFileSync('recon/ui/root.html',html); console.log('root html bytes',html.length);
await browser.close();