import { chromium } from 'playwright-core';
import fs from 'node:fs'; import path from 'node:path';
const live=fs.existsSync('site/assets')?fs.readdirSync('site/assets').find(x=>/^index-.*\.js$/.test(x)):null; const file=process.argv[2]||(live?'site/assets/'+live:'recon/index-current.js');
const out=process.argv[3]||'extract/runtime-dictionary.json';
const src=fs.readFileSync(file,'utf8'); const hash=path.basename(file);
// Patch a served copy of the bundle so the app exposes its runtime string table.
const patched=src+'\nglobalThis.__OREFARER_P=p;';
const browser=await chromium.launch({headless:true,executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--no-sandbox']});
const page=await browser.newPage();
await page.route('**/assets/'+hash, route=>route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body:patched}));
await page.goto('https://play.orefarer.space/',{waitUntil:'domcontentloaded',timeout:60000});
await page.waitForFunction(()=>globalThis.__OREFARER_P,{timeout:30000});
const data=await page.evaluate(()=>JSON.stringify(globalThis.__OREFARER_P,(k,v)=>typeof v==='function'?{$fn:v.toString()}:v,2));
fs.mkdirSync(path.dirname(out),{recursive:true}); fs.writeFileSync(out,data);
console.log('dumped',out,'bytes',data.length); await browser.close();