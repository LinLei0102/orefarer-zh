import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const live=fs.existsSync('site/assets')?fs.readdirSync('site/assets').find(x=>/^index-.*\.js$/.test(x)):null; const file=process.argv[2]||(live?'site/assets/'+live:'recon/index-current.js');
const out=process.argv[3]||'extract/runtime-dictionary.json';
const src=fs.readFileSync(file,'utf8'); const hash=path.basename(file);
// Patch a served copy of the bundle so the app exposes its runtime string table.
// The top-level variable holding the dictionary is minified; detect it from its `{pro:{...},lore:{...}}` shape (v0.8.x used `p`, v0.9.x uses `h`).
const dictVar=(()=>{const m=/([A-Za-z_$][\w$]*)=\{pro:\{[^{}]*report:/.exec(src);if(m)return m[1];const m2=/\b([A-Za-z_$][\w$]*)=\{pro:\{|,([A-Za-z_$][\w$]*)=\{pro:\{/.exec(src);return m2?(m2[1]||m2[2]):'p';})();
const patched=src+'\nglobalThis.__OREFARER_P='+dictVar+';';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});
const page=await browser.newPage();
await page.route('**/assets/'+hash, route=>route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:patched}));
await page.goto('https://play.orefarer.space/',{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForFunction(()=>globalThis.__OREFARER_P,{timeout:30000});
const data=await page.evaluate(()=>JSON.stringify(globalThis.__OREFARER_P,(k,v)=>typeof v==='function'?{$fn:v.toString()}:v,2));
fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,data);
console.log('dumped',out,'bytes',data.length); await browser.close();