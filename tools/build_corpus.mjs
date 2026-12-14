import fs from 'node:fs';
const dict=JSON.parse(fs.readFileSync('extract/runtime-dictionary.json','utf8'));
function leaves(o,p=''){let out=[];for(const [k,v] of Object.entries(o)){const q=p?p+'.'+k:k;if(typeof v==='string')out.push({key:q,value:v});else if(v&&typeof v==='object'&&!v.$fn)out=out.concat(leaves(v,q));}return out;}
const dl=leaves(dict); const map=new Map();
for(const x of dl){if(!/[A-Za-z]{2,}/.test(x.value))continue;let e=map.get(x.value)||{source:x.value,hints:[]};e.hints.push('dict:'+x.key);map.set(x.value,e);}
const out=JSON.parse(fs.readFileSync('extract/outside_dict_candidates.json','utf8'));
for(const x of out){if(!/[A-Za-z]{2,}/.test(x.value))continue;let e=map.get(x.value)||{source:x.value,hints:[]};e.hints.push('bundle:'+x.locs.slice(0,3).join(','));map.set(x.value,e);}
const all=[...map.values()].sort((a,b)=>a.source.localeCompare(b.source));
for(const e of all)e.hints=[...new Set(e.hints)].slice(0,6);
fs.mkdirSync('translations/source',{recursive:true}); fs.mkdirSync('translations/chunks',{recursive:true}); fs.mkdirSync('translations/out',{recursive:true});
fs.writeFileSync('translations/source/ui-corpus.json',JSON.stringify(all,null,2));
const CH=280;let n=0;for(let i=0;i<all.length;i+=CH){n++;const chunk=all.slice(i,i+CH);fs.writeFileSync(`translations/chunks/ui-${String(n).padStart(2,'0')}.json`,JSON.stringify(chunk,null,2));}
console.log('corpus',all.length,'chunks',n,'chars',all.reduce((s,e)=>s+e.source.length,0));
for(let i=1;i<=n;i++){const c=JSON.parse(fs.readFileSync(`translations/chunks/ui-${String(i).padStart(2,'0')}.json`,'utf8'));console.log(String(i).padStart(2,'0'),c.length,c[0].source.slice(0,45),'=>',c.at(-1).source.slice(0,45));}