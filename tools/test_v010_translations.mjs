import { chromium } from 'playwright-core'; import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
const cases=JSON.parse(fs.readFileSync('src/test-010-expected.json','utf8'));
const b=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});
const c=await b.newContext();
await c.addInitScript(s=>{localStorage.setItem('infinite-space-mmo-guest',s);localStorage.setItem('orefarer-zh-lang','zh');},JSON.stringify(session));
const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(String(e).slice(0,300)));
await p.goto('http://127.0.0.1:8787/',{waitUntil:'domcontentloaded',timeout:60000});
await p.waitForFunction(()=>window.__orefarerZH,{timeout:15000});
await p.waitForTimeout(2500);
const results=[];
for(const x of cases){
  const out=await p.evaluate(s=>window.__orefarerZH.translate(s),x.input);
  const ok=out===x.expected;
  results.push({input:x.input,expected:x.expected,out,ok});
  if(!ok)console.log('FAIL',JSON.stringify(x.input),'expected',JSON.stringify(x.expected),'got',JSON.stringify(out));
}
const fails=results.filter(x=>!x.ok);
const version=await p.evaluate(()=>window.__orefarerZH.version);
console.log(JSON.stringify({version,total:results.length,passed:results.length-fails.length,failed:fails.length,pageErrors:errs.length,errors:errs.slice(0,5)},null,2));
fs.mkdirSync('recon/maint9',{recursive:true});
fs.writeFileSync('recon/maint9/v010-translations.json',JSON.stringify({summary:{version,total:results.length,passed:results.length-fails.length,failed:fails.length,pageErrors:errs.length},fails,results},null,2));
await b.close();
process.exitCode=(fails.length||errs.length)?1:0;
