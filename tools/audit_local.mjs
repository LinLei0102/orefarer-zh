import { chromium } from 'playwright-core'; import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8')); const mode=process.argv[2]||'zh';
fs.mkdirSync('recon/audit',{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});
const context=await browser.newContext({viewport:{width:1600,height:1000},locale:'zh-CN'});
await context.addInitScript(s=>{localStorage.setItem('infinite-space-mmo-guest',s);localStorage.setItem('orefarer-zh-lang','zh');},JSON.stringify(session));
const page=await context.newPage(); const errs=[]; page.on('pageerror',e=>errs.push(String(e))); page.on('console',m=>{if(m.type()==='error')errs.push('console:'+m.text())});
await page.goto('http://127.0.0.1:8787/',{waitUntil:'domcontentloaded',timeout:60000}); await page.waitForTimeout(6500);
const close=page.locator('.welcome-dialog .dialog-close'); if(await close.count()) await close.first().click().catch(()=>{}); await page.waitForTimeout(800);
const data=await page.evaluate(()=>{const out={texts:[],attrs:[],meta:{title:document.title,lang:document.documentElement.lang,zh:window.__orefarerZH?window.__orefarerZH.getStats():null}}; const skip='script,style,noscript,textarea,code,pre,[data-zh-ui],.chat-message,.news-comment,.player-name'; const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()){const p=n.parentElement; if(!p||p.closest(skip))continue; const t=n.nodeValue.trim(); if(!/[A-Za-z]{2,}/.test(t))continue; out.texts.push({text:t,parent:p.tagName,cls:String(p.className||'').slice(0,80),aria:p.closest('button,[role=button]')?.getAttribute('aria-label')||null});} for(const el of document.querySelectorAll('*')){if(el.closest(skip))continue; for(const a of ['title','aria-label','placeholder','alt']){const v=el.getAttribute(a); if(v&&/[A-Za-z]{2,}/.test(v))out.attrs.push({attr:a,value:v,tag:el.tagName,cls:String(el.className||'').slice(0,70)});}} return out;});
const counts={}; for(const t of data.texts){const k=t.text.replace(/\s+/g,' ');counts[k]=(counts[k]||0)+1;}
fs.writeFileSync('recon/audit/local-residual.json',JSON.stringify(data,null,2)); await page.screenshot({path:'recon/audit/local-current.png'});
console.log('errors',errs.length,errs.slice(0,5)); console.log('stats',JSON.stringify(data.meta)); console.log('text nodes with Latin',data.texts.length,'unique',Object.keys(counts).length,'attrs',data.attrs.length);
console.log('--- unique text residual ---'); console.log(Object.entries(counts).map(([k,v])=>v+'× '+k).join('\n').slice(0,7000)); console.log('\n--- attrs ---\n'+data.attrs.map(a=>a.attr+': '+a.value).slice(0,80).join('\n'));
await browser.close();