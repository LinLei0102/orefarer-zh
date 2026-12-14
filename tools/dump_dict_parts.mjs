import fs from 'node:fs';
const dict=JSON.parse(fs.readFileSync('extract/runtime-dictionary.json','utf8'));
function leaves(o,p=''){let out=[];for(const [k,v] of Object.entries(o)){const q=p?p+'.'+k:k;if(typeof v==='string')out.push({key:q,value:v,type:'string'});else if(v&&typeof v==='object'&&v.$fn)out.push({key:q,fn:v.$fn,type:'fn'});else if(v&&typeof v==='object')out=out.concat(leaves(v,q));}return out;}
const dl=leaves(dict);
fs.writeFileSync('recon/dict_strings.tsv',dl.filter(x=>x.type==='string').map(x=>JSON.stringify(x.key)+'\t'+JSON.stringify(x.value)).join('\n'));
fs.writeFileSync('recon/dict_functions.txt',dl.filter(x=>x.type==='fn').map(x=>x.key+'\t'+x.fn).join('\n'));
const fn=dl.filter(x=>x.type==='fn'); console.log('functions',fn.length); console.log(fn.map(x=>x.key+' :: '+x.fn).slice(0,55).join('\n'));