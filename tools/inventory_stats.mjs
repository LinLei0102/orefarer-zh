import fs from 'node:fs';
const dict=JSON.parse(fs.readFileSync('extract/runtime-dictionary.json','utf8'));
function leaves(o,p=''){let out=[];for(const [k,v] of Object.entries(o)){const q=p?p+'.'+k:k;if(typeof v==='string')out.push({key:q,value:v});else if(v&&typeof v==='object'&&v.$fn)out.push({key:q,fn:v.$fn});else if(v&&typeof v==='object')out=out.concat(leaves(v,q));}return out;}
const dl=leaves(dict); const ds=new Set(dl.filter(x=>x.value!=null).map(x=>x.value));
const c=JSON.parse(fs.readFileSync('extract/bundle_strings_candidates.json','utf8')).strings;
const extra=c.filter(x=>!ds.has(x.value));
console.log('dict leaves',dl.length,'strings',dl.filter(x=>x.value!=null).length,'functions',dl.filter(x=>x.fn).length);
console.log('candidates',c.length,'already in dict',c.length-extra.length,'outside dict',extra.length);
const lens=extra.map(x=>x.value.length).sort((a,b)=>a-b); console.log('outside chars',lens.reduce((a,b)=>a+b,0),'median',lens[lens.length>>1]);
const buckets={multi:extra.filter(x=>/\s/.test(x.value)),single:extra.filter(x=>!/\s/.test(x.value))}; console.log('multiword',buckets.multi.length,'singleword',buckets.single.length);
fs.writeFileSync('extract/outside_dict_candidates.json',JSON.stringify(extra,null,2));
let lines=extra.map(x=>x.value.replace(/\r?\n/g,' ⏎ ')).sort();
fs.writeFileSync('recon/outside_candidates.txt',lines.join('\n'));