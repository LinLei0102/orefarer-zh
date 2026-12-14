import fs from 'node:fs';
const s=fs.readFileSync('recon/index-CimZglF5.js','utf8');
for(const q of ['function $5(', 'const $5=', '$5=', 'function W1(', 'K5(']){let i=s.indexOf(q); console.log('\n###',q,i); if(i>=0)console.log(s.slice(Math.max(0,i-250),i+900));}