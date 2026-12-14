import fs from 'node:fs';
const s=fs.readFileSync('recon/index-CimZglF5.js','utf8');
for(const q of ['Veyran ','Nuclear ','Liquid Hydrogen ','Fueled ']){let idx=-1,n=0;while((idx=s.indexOf(q,idx+1))>=0){const snip=s.slice(Math.max(0,idx-90),idx+180);if(/Laser|laser/.test(snip)&&!/laser-head|laserHead|laser_heads/.test(snip)){console.log('\n'+idx,snip);if(++n>=14)break;}}}