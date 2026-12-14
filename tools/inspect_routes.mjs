import fs from 'node:fs';
const s=fs.readFileSync('recon/index-CimZglF5.js','utf8');
const set=new Set(); for(const m of s.matchAll(/['"`](\/api\/[^'"`$? ]*)/g)) set.add(m[1]);
console.log([...set].sort().join('\n'));
for(const q of ['const Lg=', 'Lg=', '/api/lore', '/api/news', 'new WebSocket', '/ws']){let i=s.indexOf(q); console.log('\n###',q,i); console.log(s.slice(Math.max(0,i-350),i+900));}