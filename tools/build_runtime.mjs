import fs from 'node:fs'; import path from 'node:path'; import { parse } from 'node-html-parser';
const VERSION='1.1.0';
const readJSON=f=>JSON.parse(fs.readFileSync(f,'utf8'));
const dict={}; const conflicts=[]; let dictFiles=0;
for(let i=1;i<=14;i++){const f=`translations/out/ui-${String(i).padStart(2,'0')}.zh.json`; if(!fs.existsSync(f))continue; dictFiles++; const obj=readJSON(f); for(const [k,v] of Object.entries(obj)){if(typeof v!=='string'||!v.trim())continue; if(dict[k]&&dict[k]!==v)conflicts.push({key:k,old:dict[k],next:v,file:f}); dict[k]=v;}}
if(fs.existsSync('translations/manual-overrides.json')){const o=readJSON('translations/manual-overrides.json'); for(const [k,v] of Object.entries(o)){if(typeof v==='string'&&v)dict[k]=v;}}
let rules=[]; for(const f of ['src/rules-extra.json']){if(!fs.existsSync(f))continue;const r=readJSON(f);rules.push(...r);}
// 自动把词典中含 {x}/{y}/{stationName} 等占位符的整句转成运行期正则模板。
const placeholderRules=[]; const placeholderMisses=[];
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for(const [src,val] of Object.entries(dict)){
  const reNames=[...src.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)].map(m=>m[1]);
  if(!reNames.length) continue;
  if(reNames.some(n=>!val.includes('{'+n+'}'))){placeholderMisses.push({src:src.slice(0,120),reNames,val:val.slice(0,120)});continue;}
  const idxByName={}; let next=1, re='', last=0;
  for(const m of src.matchAll(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g)){
    re += escRe(src.slice(last,m.index));
    const name=m[1]; if(!(name in idxByName)) idxByName[name]=next++;
    re += '(.+?)'; last=m.index+m[0].length;
  }
  re += escRe(src.slice(last));
  const to=val.replace(/\{([A-Za-z_][A-Za-z0-9_]*)\}/g,(m,n)=> idxByName[n] ? '$'+idxByName[n] : m);
  placeholderRules.push({id:'placeholder:'+src.slice(0,40).replace(/\s+/g,' '),re,to,tr:Object.values(idxByName)});
}
rules.push(...placeholderRules);
if(fs.existsSync('translations/out/templates.json')){const r=readJSON('translations/out/templates.json');const arr=Array.isArray(r)?r:r.rules;
  const rawValueIds=new Set(['welcome.greeting','pro.reportPlayer','settings.unblockPlayer','client.chat.deleteMessageBy']);
  for(const rule of arr){const copy={...rule}; if(!copy.tr && !rawValueIds.has(copy.id)){try{const groups=new RegExp('(?:'+copy.re+')|').exec('').length-1; if(groups>0)copy.tr=Array.from({length:groups},(_,i)=>i+1);}catch{}} rules.push(copy);}
}
const loreOrig=readJSON('translations/source/lore.json'); const loreZh=fs.existsSync('translations/out/lore.zh.json')?readJSON('translations/out/lore.zh.json'):{};
const eventOrig=readJSON('translations/source/event.json'); const eventZh=fs.existsSync('translations/out/event.zh.json')?readJSON('translations/out/event.zh.json'):{};
const newsList=[]; for(let i=1;i<=11;i++){const f=`translations/source/news/news-${String(i).padStart(2,'0')}.json`; if(fs.existsSync(f))newsList.push(...readJSON(f));}
const newsZh={}; for(let i=1;i<=11;i++){const f=`translations/out/news/news-${String(i).padStart(2,'0')}.zh.json`; if(fs.existsSync(f)){const o=readJSON(f); Object.assign(newsZh,Array.isArray(o)?Object.fromEntries(o.map(x=>[x.id,x])):o);}}
// Plain titles participate in the ordinary text dictionary as a fallback.
for(const p of loreOrig){const z=loreZh[p.id]; if(z){if(typeof z==='string'){if(z)dict[p.title]=z;}else{if(z.title)dict[p.title]=z.title;if(z.html)dict[p.html]=z.html;}}}
if(eventZh){if(eventZh.name)dict[eventOrig.name]=eventZh.name;if(eventZh.html)dict[eventOrig.html]=eventZh.html;}
for(const a of newsList){const z=newsZh[a.id]; if(z){if(z.title)dict[a.title]=z.title;if(z.previewHtml)dict[a.previewHtml]=z.previewHtml;if(z.html)dict[a.html]=z.html;}}
// Rich HTML block map for live-userscript rendering: innerHTML -> translated innerHTML.
const htmlBlocks={}; const blockSel='p,li,h1,h2,h3,h4,strong'; const blockConflicts=[];
function addBlocks(origHtml,zhHtml){if(!zhHtml)return; const a=parse(origHtml), b=parse(zhHtml); const ae=[a,...a.querySelectorAll(blockSel)], be=[b,...b.querySelectorAll(blockSel)]; for(let i=0;i<Math.min(ae.length,be.length);i++){const s=ae[i].innerHTML.replace(/\s+/g,' ').trim().replace(/\s*\/>/g,'>'), t=be[i].innerHTML.trim(); if(!/[A-Za-z]{2}/.test(s)||!t)continue; if(htmlBlocks[s]&&htmlBlocks[s]!==t)blockConflicts.push({s:s.slice(0,80),a:htmlBlocks[s].slice(0,80),b:t.slice(0,80)}); else htmlBlocks[s]=t;}}
for(const p of loreOrig){const z=loreZh[p.id]; if(z&&typeof z==='object'&&z.html)addBlocks(p.html,z.html);}
if(eventZh&&eventZh.html)addBlocks(eventOrig.html,eventZh.html);
for(const a of newsList){const z=newsZh[a.id]; if(z&&z.html)addBlocks(a.html,z.html);}
// Plain block rules from translated paragraphs give a second path for text rendered through React.
const blockRules=[]; function addBlockRules(origHtml,zhHtml,prefix){if(!zhHtml)return; const a=parse(origHtml), b=parse(zhHtml); const ae=[a,...a.querySelectorAll(blockSel)], be=[b,...b.querySelectorAll(blockSel)]; for(let i=0;i<Math.min(ae.length,be.length);i++){const s=ae[i].textContent.replace(/\s+/g,' ').trim(), t=be[i].textContent.replace(/\s+/g,' ').trim(); if(!/[A-Za-z]{2}/.test(s)||!t||s===t)continue; blockRules.push({id:prefix+'-'+i,re:'^'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$',to:t});}}
for(const p of loreOrig){const z=loreZh[p.id]; if(z&&typeof z==='object'&&z.html)addBlockRules(p.html,z.html,p.id);}
if(eventZh&&eventZh.html)addBlockRules(eventOrig.html,eventZh.html,'event');
for(const a of newsList){const z=newsZh[a.id]; if(z&&z.html)addBlockRules(a.html,z.html,a.id);}
const core=fs.readFileSync('src/engine-core.js','utf8');
const envBase={version:VERSION,dict,rules,blockRules,htmlBlocks};
const wikiMap={}; if(fs.existsSync('translations/wiki-guides.zh.json')){for(const g of readJSON('translations/wiki-guides.zh.json')){if(g.title&&g.titleZh&&g.title!==g.titleZh){if(dict[g.title]&&dict[g.title]!==g.titleZh)conflicts.push({key:g.title,old:dict[g.title],next:g.titleZh,file:'wiki-guides.zh.json'});dict[g.title]=g.titleZh;}if(g.id&&g.htmlZh)wikiMap[g.id]={title:g.titleZh||g.title,html:g.htmlZh};}}
fs.mkdirSync('dist',{recursive:true});
const localScript='/* Orefarer ZH runtime '+VERSION+' — local mirror */\n(function(){\n'+core+'\nwindow.__orefarerZH = installOrefarerZH({win:window,pageWin:window,doc:document,mirrored:true,version:'+JSON.stringify(VERSION)+',dict:'+JSON.stringify(dict)+',rules:'+JSON.stringify(rules)+',blockRules:'+JSON.stringify(blockRules)+',htmlBlocks:'+JSON.stringify(htmlBlocks)+',wikiMap:'+JSON.stringify(wikiMap)+'});\n})();\n';
fs.writeFileSync('dist/orefarer-zh.js',localScript);
const meta=['// ==UserScript==','// @name         《星矿远航》简体中文汉化','// @namespace    local.orefarer.zh','// @version      '+VERSION,'// @description  为在线网页游戏 Orefarer（星矿远航）提供简体中文界面与剧情汉化；Alt+L 切换中英文。','// @icon         https://play.orefarer.space/icons/asteroid.svg','// @match        https://play.orefarer.space/*','// @run-at       document-start','// @grant        GM_getValue','// @grant        GM_setValue','// @grant        GM_registerMenuCommand','// @grant        GM_unregisterMenuCommand','// @grant        GM_xmlhttpRequest','// @grant        unsafeWindow','// @noframes','// ==/UserScript==',''].join('\n');
const wrapper='(function(){\n\'use strict\';\nvar pageWin=(typeof unsafeWindow!==\'undefined\'&&unsafeWindow)?unsafeWindow:window;\nvar gm={getValue:function(k,d){try{return GM_getValue(k,d)}catch(e){return d}},setValue:function(k,v){try{GM_setValue(k,v)}catch(e){}},registerMenuCommand:function(t,f){try{return GM_registerMenuCommand(t,f)}catch(e){return null}},unregisterMenuCommand:function(id){try{if(typeof GM_unregisterMenuCommand===\'function\')GM_unregisterMenuCommand(id)}catch(e){}},xmlhttpRequest:function(o){try{if(typeof GM_xmlhttpRequest===\'function\')return GM_xmlhttpRequest(o)}catch(e){}try{if(typeof GM!==\'undefined\'&&typeof GM.xmlHttpRequest===\'function\')return GM.xmlHttpRequest(o)}catch(e){}return null}};\n'+core+'\nvar api=installOrefarerZH({win:window,pageWin:pageWin,doc:document,mirrored:false,version:'+JSON.stringify(VERSION)+',dict:'+JSON.stringify(dict)+',rules:'+JSON.stringify(rules)+',blockRules:'+JSON.stringify(blockRules)+',htmlBlocks:'+JSON.stringify(htmlBlocks)+',wikiMap:'+JSON.stringify(wikiMap)+',gm:gm});\ntry{pageWin.__orefarerZH=api;}catch(e){}\n})();\n';
fs.writeFileSync('dist/orefarer-zh.user.js',meta+wrapper);
const narrative={lore:{},news:{},event:null}; for(const p of loreOrig){const z=loreZh[p.id]; if(z&&typeof z==='object')narrative.lore[p.id]={title:z.title,html:z.html};} for(const a of newsList){const z=newsZh[a.id]; if(z)narrative.news[a.id]={title:z.title,previewHtml:z.previewHtml,html:z.html};} if(eventZh&&eventZh.name)narrative.event={name:eventZh.name,html:eventZh.html,boards:eventZh.boards||{}};
fs.mkdirSync('translations/out',{recursive:true}); fs.writeFileSync('translations/out/narrative-zh.json',JSON.stringify(narrative,null,2));
const report={version:VERSION,dictFiles,dictEntries:Object.keys(dict).length,rules:rules.length,placeholderRules:placeholderRules.length,placeholderMisses:placeholderMisses.length,blockRules:blockRules.length,htmlBlocks:Object.keys(htmlBlocks).length,wikiGuides:Object.keys(wikiMap).length,dictConflicts:conflicts.length,blockConflicts:blockConflicts.length,loreTranslated:Object.keys(narrative.lore).length,newsTranslated:Object.keys(narrative.news).length,eventTranslated:!!narrative.event};
if(placeholderMisses.length)fs.writeFileSync('dist/placeholder-misses.json',JSON.stringify(placeholderMisses,null,2));
fs.writeFileSync('dist/build-report.json',JSON.stringify(report,null,2)); if(conflicts.length)fs.writeFileSync('dist/conflicts.json',JSON.stringify({dictConflicts:conflicts,blockConflicts},null,2)); console.log(report); console.log('local bytes',localScript.length,'userscript bytes',fs.statSync('dist/orefarer-zh.user.js').size);
