#!/usr/bin/env node
// 星矿远航本地汉化镜像服务：静态前端来自 site/，游戏 API 与实时 WebSocket 透明转发至上游。
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { WebSocket, WebSocketServer } from 'ws';
const ROOT=path.dirname(fileURLToPath(import.meta.url)); const SITE=path.join(ROOT,'site');
const UPSTREAM=(process.env.OREFARER_UPSTREAM||'https://play.orefarer.space').replace(/\/$/,'');
const HOST=process.env.OREFARER_ZH_HOST||'127.0.0.1'; const PORT=Number(process.env.OREFARER_ZH_PORT||process.env.PORT||8787);
const NARRATIVE=path.join(ROOT,'translations/out/narrative-zh.json');
function langFrom(req){const m=/orefarer_zh_lang=(zh|en)/.exec(req.headers.cookie||'');return m?m[1]:'zh';}
function loadNarrative(){try{return JSON.parse(fs.readFileSync(NARRATIVE,'utf8'));}catch{return {lore:{},news:{},event:null};}}
const MIME={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.mjs':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.ico':'image/x-icon','.ttf':'font/ttf','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
function injectRuntime(html){const tags='<!-- Orefarer ZH localisation layer -->\n<script>window.__OREFARER_MIRROR__=true;</script>\n<script src="/__zh/orefarer-zh.js"></script>\n';return /<\/head>/i.test(html)?html.replace(/<\/head>/i,tags+'</head>'):tags+html;}
function sendJson(res,status,obj){const body=Buffer.from(JSON.stringify(obj));res.writeHead(status,{'content-type':'application/json; charset=utf-8','content-length':body.length,'cache-control':'no-store'});res.end(body);}
function rewriteNarrativeJson(pathname,data,nar){if(!nar)return data; if(pathname==='/api/lore'&&Array.isArray(data?.pages)){let n=0;for(const p of data.pages){const z=nar.lore?.[p.id];if(z){if(z.title)p.title=z.title;if(z.html)p.html=z.html;n++;}}return {data,changed:n};} if(pathname==='/api/news'&&Array.isArray(data?.articles)){let n=0;for(const a of data.articles){const z=nar.news?.[a.id];if(z&&z.title){a.title=z.title;n++;}if(z&&z.previewHtml){a.previewHtml=z.previewHtml;}}return {data,changed:n};} const nm=/^\/api\/news\/([^/]+)$/.exec(pathname); if(nm&&data&&data.article){const z=nar.news?.[data.article.id||nm[1]];if(z){for(const k of ['title','previewHtml','html'])if(z[k])data.article[k]=z[k];return {data,changed:1};}}return {data,changed:0};}
function rewriteSnapshot(obj,nar){if(!nar?.event||obj?.type!=='snapshot'||!Array.isArray(obj.data?.events))return obj;let changed=0;for(const e of obj.data.events){if(e?.eventId===nar.event.eventId||e?.name===nar.event.name||e?.html){if(nar.event.name&&(!nar.event.eventId||e.eventId===nar.event.eventId)){if(e.name)e.name=nar.event.name;if(nar.event.html&&e.html)e.html=nar.event.html;}if(Array.isArray(e.boards)&&nar.event.boards){for(const b of e.boards){const z=nar.event.boards[b.key]||nar.event.boards[b.name];if(z){b.name=z;changed++;}}}}changed++;}return obj;}
async function readBody(req){const chunks=[];for await(const c of req)chunks.push(c);return Buffer.concat(chunks);}
async function proxyHttp(req,res){
  // v0.10.0 splits player/world APIs onto api.orefarer.space while account/session stay on play.orefarer.space.
  const apiBase=(/^\/api\/(session|email|account|pro|readiness|health)(?:\/|$)/.test(req.url))?UPSTREAM:'https://api.orefarer.space';
  const u=new URL(req.url,apiBase); const headers={};
  for(const [k,v] of Object.entries(req.headers)){ if(['host','connection','content-length','accept-encoding','origin','referer','sec-fetch-site','sec-fetch-mode','sec-fetch-dest'].includes(k.toLowerCase())) continue; headers[k]=v; }
  headers.origin=UPSTREAM; headers.referer=UPSTREAM+'/'; headers.host=new URL(UPSTREAM).host;
  let body; if(!['GET','HEAD'].includes(req.method)) body=await readBody(req);
  try {
    // Transient upstream failures (including 503 from pilot assignment) should not leave players stuck on "Connecting".
    const idempotent=['GET','HEAD'].includes(req.method);
    let upstream;
    for(let attempt=1;;attempt++){
      try{
        upstream=await fetch(u,{method:req.method,headers,body,redirect:'manual'});
        if(idempotent&&upstream.status===503&&attempt<4){await new Promise(r=>setTimeout(r,350*attempt));continue;}
        break;
      }
      catch(err){ if(attempt>=3||!idempotent) throw err; await new Promise(r=>setTimeout(r,300*attempt)); }
    }
    let buf=Buffer.from(await upstream.arrayBuffer()); const ct=upstream.headers.get('content-type')||'';
    if(langFrom(req)==='zh' && req.method==='GET' && ct.includes('json') && /^\/api\/(lore|news)(\/|$)/.test(u.pathname)){
      try { const data=JSON.parse(buf.toString('utf8')); const r=rewriteNarrativeJson(u.pathname,data,loadNarrative()); if(r.changed) buf=Buffer.from(JSON.stringify(r.data)); } catch(e) {}
    }
    const out={}; for(const [k,v] of upstream.headers.entries()){ if(['content-length','content-encoding','transfer-encoding','connection','content-type','set-cookie','content-security-policy'].includes(k.toLowerCase())) continue; out[k]=v; }
    out['content-type']=ct||'application/json'; delete out['content-encoding']; out['content-length']=String(buf.length);
    // Narrative bodies depend on the language cookie; never let a translated response be reused after switching languages.
    if(req.method==='GET'&&/^\/api\/(lore|news)(\/|$)/.test(u.pathname))out['cache-control']='no-store';
    res.writeHead(upstream.status,out); res.end(buf);
  } catch(err) {
    console.error('[proxy]',req.method,req.url,String(err));
    if(!res.headersSent) sendJson(res,502,{error:'Upstream unavailable',detail:String(err)}); else res.end();
  }
}

function serveStatic(req,res,pathname){if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);res.end('Method Not Allowed');return;}if(pathname==='/__zh/orefarer-zh.js'){try{const buf=fs.readFileSync(path.join(ROOT,'dist/orefarer-zh.js'));res.writeHead(200,{'content-type':'application/javascript; charset=utf-8','content-length':buf.length,'cache-control':'no-store'});res.end(buf);}catch{sendJson(res,404,{error:'Runtime not built'});}return;}let rel;try{rel=decodeURIComponent(pathname);}catch{rel=pathname;}if(rel==='/'||rel==='')rel='/index.html';const abs=path.resolve(SITE,'.'+rel);if(!abs.startsWith(SITE+path.sep)&&abs!==SITE){res.writeHead(403);res.end('Forbidden');return;}let st;try{st=fs.statSync(abs);}catch{st=null;}if(!st||!st.isFile()){sendJson(res,404,{error:'Not found in local mirror'});return;}let buf=fs.readFileSync(abs);let ct=MIME[path.extname(abs).toLowerCase()]||'application/octet-stream';if(rel==='/index.html'||rel==='/'){buf=Buffer.from(injectRuntime(buf.toString('utf8')));ct=MIME['.html'];}else if(/\.(js)$/.test(rel)&&buf.includes('https://api.orefarer.space')){buf=Buffer.from(buf.toString('utf8').replace(/\bconst ([A-Za-z_$][\w$]*)="https:\/\/api\.orefarer\.space"/g,'const $1=location.origin'));}res.writeHead(200,{'content-type':ct,'content-length':buf.length,'cache-control':'no-store'});res.end(req.method==='HEAD'?undefined:buf);}
const server=http.createServer(async(req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname.startsWith('/api/')){await proxyHttp(req,res);return;}serveStatic(req,res,u.pathname);});
const wss=new WebSocketServer({noServer:true});
const WS_UPSTREAM=(()=>{try{const assets=fs.readdirSync(path.join(SITE,'assets')).filter(x=>/^index-.*\.js$/.test(x));if(assets.some(x=>fs.readFileSync(path.join(SITE,'assets',x),'utf8').includes('https://api.orefarer.space')))return 'wss://api.orefarer.space/ws';}catch{}return UPSTREAM.replace(/^http/,'ws')+'/ws';})();
server.on('upgrade',(req,socket,head)=>{const u=new URL(req.url,'http://localhost');if(u.pathname!=='/ws'){socket.destroy();return;}const lang=langFrom(req);wss.handleUpgrade(req,socket,head,(client)=>{const upstream=new WebSocket(WS_UPSTREAM,{headers:{origin:UPSTREAM,'user-agent':req.headers['user-agent']||'OrefarerLocalMirror'}});const pending=[];let open=false;client.on('message',(data,isBinary)=>{if(upstream.readyState===WebSocket.OPEN)upstream.send(data,{binary:isBinary});else pending.push([data,isBinary]);});upstream.on('open',()=>{open=true;for(const [d,b] of pending.splice(0))upstream.send(d,{binary:b});});upstream.on('message',(data,isBinary)=>{let out=data;if(!isBinary&&lang==='zh'){try{const obj=JSON.parse(data.toString('utf8'));if(obj.type==='snapshot'){const nar=loadNarrative();if(nar?.event){const before=JSON.stringify(obj);const changed=rewriteSnapshot(obj,nar);if(JSON.stringify(changed)!==before)out=Buffer.from(JSON.stringify(changed));}}}catch{}}if(client.readyState===WebSocket.OPEN)client.send(out,{binary:isBinary});});const closeBoth=()=>{try{client.close();}catch{}try{upstream.close();}catch{}};client.on('close',closeBoth);upstream.on('close',closeBoth);client.on('error',closeBoth);upstream.on('error',(e)=>{console.error('[ws upstream]',String(e));closeBoth();});});});
server.listen(PORT,HOST,()=>{console.log(`星矿远航·本地汉化镜像已启动：http://${HOST}:${PORT}/`);console.log(`上游服务：${UPSTREAM}（账号、多人世界与存档仍在服务器；静态前端与汉化层在本地）`);});