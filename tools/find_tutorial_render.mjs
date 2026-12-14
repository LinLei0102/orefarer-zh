import fs from 'node:fs';
const s=fs.readFileSync('recon/index-CimZglF5.js','utf8');
const q='o$('; let i=s.indexOf(q),n=0; while(i>=0&&n<10){console.log('\n###',i);console.log(s.slice(Math.max(0,i-450),i+950));i=s.indexOf(q,i+1);n++;}