import { chromium } from 'playwright-core'; import fs from 'node:fs';
const src=fs.readFileSync('recon/index-CimZglF5.js','utf8');
let patched=src.replace('function Un(e,t,i){const r=', 'function Un(e,t,i){(globalThis.__OREFARER_UN=globalThis.__OREFARER_UN||[]).push({id:e,title:t,body:i});const r=');
if(patched===src)throw new Error('Un patch failed');
patched += '\nwindow.__OREFARER_Q5=Q5;window.__OREFARER_MD=$5;';
const dict={}; for(let i=1;i<=14;i++){const f=`translations/out/ui-${String(i).padStart(2,'0')}.zh.json`;Object.assign(dict,JSON.parse(fs.readFileSync(f,'utf8')));} Object.assign(dict,JSON.parse(fs.readFileSync('translations/manual-overrides.json','utf8')));
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});const ctx=await browser.newContext({viewport:{width:1600,height:1000},locale:'zh-CN'});const page=await ctx.newPage();
await page.route('**/assets/index-CimZglF5.js',route=>route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:patched}));
await page.goto('http://127.0.0.1:8787/',{waitUntil:'domcontentloaded',timeout:60000});await page.waitForFunction(()=>window.__OREFARER_Q5&&window.__OREFARER_UN,{timeout:30000});
const raw=await page.evaluate(()=>({q5:window.__OREFARER_Q5,un:window.__OREFARER_UN}));
fs.mkdirSync('translations/source/wiki',{recursive:true});fs.writeFileSync('translations/source/wiki/raw-guides.json',JSON.stringify(raw,null,2));
const missing=[]; const out=[]; const wikiExtra=JSON.parse(fs.readFileSync('translations/wiki-extra.json','utf8'));
for(const rec of raw.un){const id=rec.id,title=rec.title; let titleZh=dict[title]||null; let bodyZh=null; let miss=[]; if(typeof rec.body==='string'){bodyZh=dict[rec.body]||null; if(!titleZh)miss.push('title:'+title); if(bodyZh==null)miss.push('body:'+rec.body.slice(0,70));}else if(Array.isArray(rec.body)){const items=[]; for(const it of rec.body){const z=dict[it]; if(z==null){miss.push('item:'+it.slice(0,70));items.push(it);}else items.push(z);} bodyZh=items; if(!titleZh)miss.push('title:'+title);}else miss.push('unknown-body');
 if(wikiExtra[id]){titleZh=wikiExtra[id].titleZh||titleZh;bodyZh=wikiExtra[id].bodyZh||bodyZh;miss=[];}
 let htmlZh=null; if(titleZh&&bodyZh!=null&&!miss.length){let md;if(Array.isArray(bodyZh))md='# '+titleZh+'\n\n'+bodyZh.map((l,c)=>`${c+1}. ${l}`).join('\n');else md='# '+titleZh+'\n\n'+bodyZh; htmlZh=await page.evaluate(m=>window.__OREFARER_MD(m),md);} else if(titleZh&&bodyZh!=null){ // partial: render what is translated, report missing item
   if(Array.isArray(bodyZh)){missing.push({id,title,miss}); md='# '+titleZh+'\n\n'+bodyZh.map((l,c)=>`${c+1}. ${l}`).join('\n'); htmlZh=await page.evaluate(m=>window.__OREFARER_MD(m),md);} else missing.push({id,title,miss}); } else missing.push({id,title,miss});
 out.push({id,title,titleZh,origHtml:(raw.q5.find(x=>x.id===id)||{}).html||null,htmlZh,missing:miss});}
fs.writeFileSync('translations/wiki-guides.zh.json',JSON.stringify(out,null,2));console.log('guides',out.length,'translated',out.filter(x=>x.htmlZh&&!x.missing.length).length);for(const x of out)console.log(x.id,'titleZh=',x.titleZh,'htmlZh=',x.htmlZh?.length||0,'missing=',x.missing.length,x.missing.slice(0,2));if(missing.length){fs.writeFileSync('recon/wiki-missing.json',JSON.stringify(missing,null,2));}await browser.close();
