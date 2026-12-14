import fs from 'node:fs';
const files=['recon/index-CimZglF5.js','site-index.html'];
const s=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');
for(const re of [/\/(?:icons|assets|fonts|banners|lore|audio|sounds|music|images)\/[A-Za-z0-9_./-]+/g, /assets\/[A-Za-z0-9_.-]+\.(?:js|css|svg|png|webp|json|woff2?|ttf)/g]){const set=new Set(); for(const m of s.matchAll(re)){set.add(m[0].replace(/[.,;:`'"\)]+$/,''));} console.log('\n'+[...set].sort().join('\n'));}