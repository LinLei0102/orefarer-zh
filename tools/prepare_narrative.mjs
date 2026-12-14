import fs from 'node:fs';
fs.mkdirSync('translations/source/news',{recursive:true}); fs.mkdirSync('translations/out/news',{recursive:true});
const lore=JSON.parse(fs.readFileSync('recon/api-get/lore.json','utf8')).pages; fs.writeFileSync('translations/source/lore.json',JSON.stringify(lore,null,2));
const ev=JSON.parse(fs.readFileSync('recon/ws/recv-3.txt','utf8')).data.events[0]; fs.writeFileSync('translations/source/event.json',JSON.stringify({eventId:ev.eventId,name:ev.name,html:ev.html,boards:ev.boards.map(b=>({key:b.key,name:b.name}))},null,2));
const news=JSON.parse(fs.readFileSync('recon/api-get/news-details.json','utf8')).map(x=>x.article);
const groups=[[0,4],[4,7],[7,8],[8,14],[14,18],[18,20],[20,22]];
for(let i=0;i<groups.length;i++){const arr=news.slice(...groups[i]); const name=String(i+1).padStart(2,'0'); fs.writeFileSync(`translations/source/news/news-${name}.json`,JSON.stringify(arr,null,2)); console.log(name,arr.map(a=>a.id).join(','), 'plain',arr.reduce((s,a)=>s+a.html.replace(/<[^>]*>/g,' ').length,0));}
console.log('lore',lore.length,'event html',ev.html.length,'news',news.length);