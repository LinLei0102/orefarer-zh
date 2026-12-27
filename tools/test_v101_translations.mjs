import { chromium } from 'playwright-core'; import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
const cases=JSON.parse(fs.readFileSync('src/test-101-expected.json','utf8'));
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
// DOM fixtures for sibling text nodes produced by v0.10.1 upgrade UI.
const fixtures=[
  {name:'upgrade checkbox ship',parts:['Upgrade existing ','ship'],tag:'label',cls:'shipyard-upgrade',expected:'升级现有飞船'},
  {name:'upgrade checkbox container',parts:['Upgrade existing ','container'],tag:'label',cls:'shipyard-upgrade',expected:'升级现有容器'},
  {name:'existing select ship',parts:['Existing ','ship','<select><option>Generalized</option></select>'],tag:'label',cls:'',expected:'现有飞船 通用型'},
  {name:'existing select container',parts:['Existing ','container','<select><option>Generalized</option></select>'],tag:'label',cls:'',expected:'现有容器 通用型'},
  {name:'upgrade hint ship',parts:['Upgrade an existing ','ship',' to reuse materials and skip scrapping time. Scrap Handler increases the amount recovered.'],tag:'p',cls:'status',expected:'升级现有飞船 可复用材料并跳过拆解耗时。废料处理员会提高可回收的材料量。'},
  {name:'upgrade hint container',parts:['Upgrade an existing ','container',' to reuse materials and skip scrapping time. Scrap Handler increases the amount recovered.'],tag:'p',cls:'status',expected:'升级现有容器 可复用材料并跳过拆解耗时。废料处理员会提高可回收的材料量。'}
];
for(const f of fixtures){
  const out=await p.evaluate(async cfg=>{
    const box=document.createElement('div');box.id='__zh_v101_fixture';
    const el=document.createElement(cfg.tag);if(cfg.cls)el.className=cfg.cls;
    for(const part of cfg.parts){if(part.startsWith('<'))el.insertAdjacentHTML('beforeend',part);else el.appendChild(document.createTextNode(part));}
    box.appendChild(el);document.body.appendChild(box);
    await new Promise(r=>setTimeout(r,80));
    const txt=box.innerText.replace(/\s+/g,' ').trim();box.remove();return txt;
  },f);
  const ok=out===f.expected;
  results.push({input:'DOM:'+f.name,expected:f.expected,out,ok});
  if(!ok)console.log('FAIL DOM',f.name,'expected',JSON.stringify(f.expected),'got',JSON.stringify(out));
}
const fails=results.filter(x=>!x.ok);
const version=await p.evaluate(()=>window.__orefarerZH.version);
console.log(JSON.stringify({version,total:results.length,passed:results.length-fails.length,failed:fails.length,pageErrors:errs.length,errors:errs.slice(0,5)},null,2));
fs.mkdirSync('recon/v101',{recursive:true});
fs.writeFileSync('recon/v101/v101-translations.json',JSON.stringify({summary:{version,total:results.length,passed:results.length-fails.length,failed:fails.length,pageErrors:errs.length},fails,results},null,2));
await b.close();
process.exitCode=(fails.length||errs.length)?1:0;
