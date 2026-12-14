import fs from 'node:fs';
const session=JSON.parse(fs.readFileSync('recon/private/session.json','utf8'));
const base='https://play.orefarer.space';
async function get(p){const r=await fetch(base+p,{headers:{Authorization:'Bearer '+session.token}}); const t=await r.text(); console.log(r.status,p,t.length); if(!r.ok) return null; try{return JSON.parse(t)}catch{return t}}
const news=JSON.parse(fs.readFileSync('recon/api-get/news.json','utf8'));
fs.mkdirSync('recon/api-get/news',{recursive:true}); const details=[];
for(const a of news.articles){const d=await get('/api/news/'+a.id); if(d){fs.writeFileSync('recon/api-get/news/'+a.id+'.json',JSON.stringify(d,null,2)); details.push({id:a.id,...d}); const c=await get('/api/news/'+a.id+'/comments'); if(c)fs.writeFileSync('recon/api-get/news/'+a.id+'-comments.json',JSON.stringify(c,null,2)); }}
fs.writeFileSync('recon/api-get/news-details.json',JSON.stringify(details,null,2));
const lore=JSON.parse(fs.readFileSync('recon/api-get/lore.json','utf8')); const loreD=[];
for(const p of lore.pages){const d=await get('/api/lore/'+p.id); if(d){fs.writeFileSync('recon/api-get/lore-'+p.id+'.json',JSON.stringify(d,null,2)); loreD.push(d);} const l=await get('/api/lore/'+p.id+'/leaderboard'); if(l)fs.writeFileSync('recon/api-get/lore-'+p.id+'-leaderboard.json',JSON.stringify(l,null,2));}
fs.writeFileSync('recon/api-get/lore-details.json',JSON.stringify(loreD,null,2));
console.log('detail news',details.length,'keys',details[0]&&Object.keys(details[0])); console.log('lore',loreD.length,loreD[0]&&Object.keys(loreD[0]));