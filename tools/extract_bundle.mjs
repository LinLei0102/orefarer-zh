import fs from 'node:fs';
import * as acorn from 'acorn';
const file=process.argv[2]||'recon/index-CimZglF5.js';
const src=fs.readFileSync(file,'utf8');
const ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module',locations:true,ranges:true});
const entries=[]; const keyNodes=new Set();
function walk(node,parent){
  if(!node||typeof node!=='object') return;
  if(node.type==='Property' && !node.computed && node.key){ keyNodes.add(node.key); }
  if(node.type==='PropertyDefinition' && !node.computed && node.key){ keyNodes.add(node.key); }
  if(node.type==='MethodDefinition' && !node.computed && node.key){ keyNodes.add(node.key); }
  if(node.type==='Literal' && typeof node.value==='string' && !keyNodes.has(node)) entries.push({kind:'string',value:node.value,start:node.start,end:node.end,line:node.loc.start.line});
  if(node.type==='TemplateElement' && node.value && typeof node.value.cooked==='string') entries.push({kind:'template',value:node.value.cooked,raw:node.value.raw,start:node.start,end:node.end,line:node.loc.start.line});
  for(const [k,v] of Object.entries(node)){ if(['loc','start','end','range','keyNodes'].includes(k))continue; if(Array.isArray(v)) for(const c of v) if(c&&typeof c==='object'&&c.type) walk(c,node); else {} else if(v&&typeof v==='object'&&v.type) walk(v,node); }
}
walk(ast,null);
const byVal=new Map(); for(const e of entries){const a=byVal.get(e.value)||{value:e.value,count:0,kinds:{},locs:[]}; a.count++;a.kinds[e.kind]=(a.kinds[e.kind]||0)+1;if(a.locs.length<6)a.locs.push(e.line);byVal.set(e.value,a);}
const all=[...byVal.values()];
fs.mkdirSync('extract',{recursive:true});
fs.writeFileSync('extract/bundle_strings_all.json',JSON.stringify({file,totalOccurrences:entries.length,unique:all.length,strings:all},null,2));
const natural=all.filter(x=>/[A-Za-z]{2,}/.test(x.value)&&(/\s/.test(x.value.trim())||/^[A-Z][a-z]+/.test(x.value)||/[’'!?.:]/.test(x.value))&&x.value.length<=5000).sort((a,b)=>a.value.localeCompare(b.value));
fs.writeFileSync('extract/bundle_strings_candidates.json',JSON.stringify({count:natural.length,strings:natural},null,2));
console.log('occurrences',entries.length,'unique',all.length,'candidate',natural.length);
const lens=natural.map(x=>x.value.length).sort((a,b)=>a-b); console.log('length sum',lens.reduce((a,b)=>a+b,0),'median',lens[lens.length>>1],'max',lens[lens.length-1]);
console.log(natural.slice(0,80).map(x=>x.value.replace(/\n/g,'\\n')).join('\n'));