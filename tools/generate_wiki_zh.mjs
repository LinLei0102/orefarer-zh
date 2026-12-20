// 从当前 site/ 主 bundle 抽出游戏内维基指南，并用游戏自带 Markdown 渲染器把中文源稿渲染成 HTML。
// 输入：translations/source/wiki/zh-guides.json（{ id: { titleZh, mdZh } }）
// 输出：translations/source/wiki/raw-guides.json、translations/wiki-guides.zh.json
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const assets = fs.readdirSync('site/assets').filter(x => /^index-.*\.js$/.test(x));
if (!assets.length) throw new Error('site/assets 中没有主 bundle，请先运行 node tools/mirror_assets.mjs');
const bundle = 'site/assets/' + assets[0];
const src0 = fs.readFileSync(bundle, 'utf8');

const mapMatch = /([A-Za-z_$][\w$]*)=Object\.assign\(\{"\.\.\/wiki\/guides\//.exec(src0);
const mdMatch = /html:([A-Za-z_$][\w$]*)\([A-Za-z_$][\w$]*,\{wikiPages:/.exec(src0);
if (!mapMatch || !mdMatch) throw new Error('未能定位指南映射或 Markdown 渲染函数（bundle 结构已变化）');
const mapVarName = mapMatch[1], mdFnName = mdMatch[1];
const patched = src0 + `\nwindow.__OREFARER_GUIDES=${mapVarName};window.__OREFARER_MD=${mdFnName};`;

const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--no-sandbox'] });
const page = await browser.newPage();
await page.route('**/assets/' + path.basename(bundle), route => route.fulfill({ status: 200, contentType: 'application/javascript; charset=utf-8', body: patched }));
await page.goto('https://play.orefarer.space/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.__OREFARER_GUIDES && window.__OREFARER_MD, { timeout: 30000 });

const raw = await page.evaluate(() => {
  const out = [];
  for (const [key, mdRaw] of Object.entries(window.__OREFARER_GUIDES)) {
    const id = key.split('/').pop().replace(/^\d+-/, '').replace(/\.md$/, '');
    const md = mdRaw.replaceAll('{{DISCOVERY_RADIUS}}', '4');
    out.push({ id, title: (/^# (.+)/.exec(md) || [])[1]?.trim(), md, html: window.__OREFARER_MD(md, { wikiPages: new Map() }) });
  }
  return out;
});
fs.mkdirSync('translations/source/wiki', { recursive: true });
fs.writeFileSync('translations/source/wiki/raw-guides.json', JSON.stringify({ guides: raw }, null, 2));

const zh = JSON.parse(fs.readFileSync('translations/source/wiki/zh-guides.json', 'utf8'));
const out = [];
for (const g of raw) {
  const z = zh[g.id] || {};
  const titleZh = z.titleZh || null;
  const mdZh = z.mdZh || null;
  let htmlZh = null;
  if (mdZh) htmlZh = await page.evaluate(m => window.__OREFARER_MD(m, { wikiPages: new Map() }), mdZh);
  out.push({ id: g.id, title: g.title, titleZh, origHtml: g.html, htmlZh, missing: htmlZh ? [] : ['missing zh-guides entry'] });
}
fs.writeFileSync('translations/wiki-guides.zh.json', JSON.stringify(out, null, 2));
console.log('guides', out.length, 'translated', out.filter(x => x.htmlZh && !x.missing.length).length);
for (const x of out) console.log(x.id, 'titleZh=', x.titleZh, 'md=', (zh[x.id]?.mdZh || '').length, 'htmlZh=', x.htmlZh?.length || 0, 'missing=', x.missing.length);
await browser.close();
