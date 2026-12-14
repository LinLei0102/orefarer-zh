import fs from 'node:fs';
const files=fs.readdirSync('translations/out').filter(f=>/^ui-\d+\.zh\.json$/.test(f)).sort(); const all={}; const duplicates=[]; let count=0;
for(const f of files){const o=JSON.parse(fs.readFileSync('translations/out/'+f,'utf8')); for(const [k,v] of Object.entries(o)){if(k in all&&all[k]!==v)duplicates.push({k,f}); all[k]=v; count++;}}
if(fs.existsSync('translations/manual-overrides.json'))Object.assign(all,JSON.parse(fs.readFileSync('translations/manual-overrides.json','utf8')));
const whitelist=/(?:Orefarer|Pro|PRO|Discord|Stripe|Google Play|Pay2win|Pay2play|UTC|XP|TP|NPC|Wiki|Windows|m³|m3|T[1-4]|WebP|PNG|SVG|JSON|API|URL|MMO|UI|IPv4|IPv6|Ko-Fi|Android|iOS|NASA|CPU|NaN|Return)/g;
const leftover=[]; const same=[]; const noCjk=[];
for(const [k,v] of Object.entries(all)){const stripped=v.replace(/<[^>]*>/g,' ').replace(/\{[A-Za-z_][A-Za-z0-9_]*\}/g,' ').replace(whitelist,'').replace(/\bT\d+\b/g,'').replace(/\b[hm]\b/g,''); if(/[A-Za-z]{3,}/.test(stripped)) leftover.push([k,v]); if(k.trim()===v.trim()) same.push([k,v]); if(!/[\u4e00-\u9fff]/.test(v)) noCjk.push([k,v]);}
console.log('files',files.length,'runtimeDictEntries',Object.keys(all).length,'rawCount',count,'duplicates',duplicates.length);
console.log('leftoverLatin',leftover.length); console.log(leftover.slice(0,60).map(x=>JSON.stringify(x[0])+' => '+JSON.stringify(x[1])).join('\n'));
console.log('\nnoCJK',noCjk.length); console.log(noCjk.slice(0,30).map(x=>JSON.stringify(x[0])+' => '+JSON.stringify(x[1])).join('\n'));
console.log('\nsame',same.length); console.log(same.slice(0,20).map(x=>JSON.stringify(x[0])).join('\n'));
fs.mkdirSync('recon/audit',{recursive:true});fs.writeFileSync('recon/audit/qa-translations.json',JSON.stringify({leftover,noCjk,same,duplicates},null,2));