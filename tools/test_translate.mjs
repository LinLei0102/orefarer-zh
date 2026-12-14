import { chromium } from 'playwright-core'; import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
const tests=JSON.parse(fs.readFileSync(process.argv[2]||'src/test-strings.json','utf8'));
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});const c=await b.newContext();await c.addInitScript(s=>localStorage.setItem('infinite-space-mmo-guest',s),JSON.stringify(session));const p=await c.newPage();await p.goto('http://127.0.0.1:8787/',{waitUntil:'domcontentloaded'});await p.waitForTimeout(4500);
for(const s of tests){const out=await p.evaluate(x=>window.__orefarerZH.translate(x),s);console.log('\nIN : '+s+'\nOUT: '+out);}
await b.close();