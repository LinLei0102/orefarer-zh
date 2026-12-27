import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

// v1.2.0 DOM regression: render the real upstream v0.8.11 news article through
// the local mirror + userscript, verify the localized table/layout, then switch
// to the original English and back to Chinese. No upstream writes are made.
const VERSION = '1.2.0';
const BASE = 'http://127.0.0.1:8787/';
const OUT = 'recon/maint8/v0811-dom.json';
const SHOT = 'report/screenshots/v0811-news-zh.png';
const session = JSON.parse(fs.readFileSync('recon/private/session.json', 'utf8'));
const expectedZhRows = [
  ['型号', 'I 级', 'II 级', 'III 级', 'IV 级'],
  ['掘进者、擎载者、独角鲸', '2 小时', '6 小时', '12 小时', '24 小时'],
  ['远行者、飞镖、搬运者、回旋镖', '2 小时', '4 小时', '6 小时', '8 小时'],
  ['先驱者 I、蜂群统领 I', '—', '—', '—', '24 小时'],
  ['补给艇 I', '—', '—', '—', '8 小时']
];
const expectedEnRows = [
  ['Model', 'Tier I', 'Tier II', 'Tier III', 'Tier IV'],
  ['Delver, Atlas, Narwhal', '2 h', '6 h', '12 h', '24 h'],
  ['Wayfarer, Dart, Porter, Boomerang', '2 h', '4 h', '6 h', '8 h'],
  ['Pioneer I, Swarmkeeper I', '—', '—', '—', '24 h'],
  ['Tender I', '—', '—', '—', '8 h']
];
const expectedZhPhrases = [
  '0.8.11 更新日志 —— 船坞生产线与蓝图耗时调整',
  '现在，每座船坞都可以同时建造船体或可部署设施、进行蓝图作业，并拆解飞船。',
  '本次更新还包含更多改动！',
  '蓝图耗时',
  '大多数飞船的蓝图复制时间已大幅缩短。详见下表。',
  '现在，拆解飞船采用对应飞船蓝图完整的基础复制时间。船匠可缩短该时间。',
  '交付与空间站',
  '回旋镖可以向你的船坞项目交付材料。',
  '玩家空间站的仓储槽位现在每个可容纳 200 m³。',
  '在专精型 NPC 空间站，每个槽位可存放的该站专精矿石或其精炼产品数量翻倍。'
];
const checks = [];
function check(name, ok, detail) { checks.push({ name, ok: !!ok, detail: detail === undefined ? '' : detail }); }
const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
const sameRows = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const browser = await chromium.launch({ headless: true, executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'zh-CN' });
await ctx.addInitScript(s => {
  if (!localStorage.getItem('infinite-space-mmo-guest')) localStorage.setItem('infinite-space-mmo-guest', s);
  if (!localStorage.getItem('orefarer-zh-lang')) localStorage.setItem('orefarer-zh-lang', 'zh');
}, JSON.stringify(session));
await ctx.addInitScript({ path: path.resolve('dist/orefarer-zh.user.js') });
const page = await ctx.newPage();
const pageErrors = [];
const consoleErrors = [];
page.on('pageerror', e => pageErrors.push(String(e).slice(0, 300)));
page.on('console', m => { if (m.type() === 'error') consoleErrors.push(m.text().slice(0, 240)); });
async function waitForLanguage(lang) {
  await page.waitForFunction(([l, v]) => window.__orefarerZH && window.__orefarerZH.language === l && window.__orefarerZH.version === v, [lang, VERSION], { timeout: 20000 });
  await page.waitForTimeout(5500);
  const welcome = page.locator('#welcome-dialog');
  if (await welcome.isVisible().catch(() => false)) {
    const closer = welcome.locator('.dialog-close');
    if (await closer.count()) { await closer.first().click({ force: true }); await page.waitForTimeout(350); }
  }
  const tutorial = page.locator('button.tutorial-toggle');
  if (await tutorial.isVisible().catch(() => false)) { await tutorial.click({ force: true }); await page.waitForTimeout(350); }
}
async function openArticle(buttonLabel, hint) {
  // After a script-triggered reload the app may restore the news dialog itself;
  // clicking the header shortcut again would toggle it closed.
  const dialog = page.locator('#news-dialog');
  if (!(await dialog.isVisible().catch(() => false))) await page.locator('[data-shortcut="news"]').click();
  await page.waitForSelector('#news-dialog');
  await page.waitForTimeout(550);
  const article = page.locator('#news-dialog article.news-entry').filter({ hasText: hint }).first();
  const button = article.locator('button').filter({ hasText: buttonLabel }).first();
  await button.click();
  await page.waitForSelector('#news-dialog table');
  await page.waitForTimeout(1200);
}
async function snapshot() {
  return await page.evaluate(() => {
    const d = document.querySelector('#news-dialog');
    if (!d) return null;
    const table = d.querySelector('table');
    const wrap = table && table.parentElement;
    return {
      version: window.__orefarerZH.version, lang: window.__orefarerZH.language, text: d.innerText, buttons:[...d.querySelectorAll('button')].map(b=>b.innerText.trim()), dialogTag:d.tagName, dialogCls:d.className, dialogOpen:d.hasAttribute('open'),
      dialogRole: d.getAttribute('role'), dialogAria: d.getAttribute('aria-label'), closeAria: d.querySelector('.dialog-close') ? d.querySelector('.dialog-close').getAttribute('aria-label') : null,
      headings: [...d.querySelectorAll('h1,h2,h3')].map(h => h.innerText.trim()),
      tables: d.querySelectorAll('table').length,
      rows: table ? [...table.querySelectorAll('tr')].map(tr => [...tr.children].map(c => c.innerText.trim())) : [],
      cells: table ? [...table.querySelectorAll('th,td')].map(c => ({ tag: c.tagName, scope: c.getAttribute('scope'), cls: c.className })) : [],
      wrapper: wrap ? { tag: wrap.tagName, cls: wrap.className, role: wrap.getAttribute('role'), aria: wrap.getAttribute('aria-label'), tabindex: wrap.getAttribute('tabindex') } : null
    };
  });
}
await page.goto(BASE, { waitUntil: 'domcontentloaded', timeout: 60000 });
await waitForLanguage('zh');
await openArticle('阅读文章和评论', '0.8.11');
const zh = await snapshot();
fs.mkdirSync('report/screenshots', { recursive: true });
await page.screenshot({ path: SHOT });
const zhText = norm(zh.text);
check('local mirror boots real app with userscript v1.2.0', zh.version === VERSION && zh.lang === 'zh', { version: zh.version, lang: zh.lang });
check('news article title is localized', zh.headings.includes('0.8.11 更新日志 —— 船坞生产线与蓝图耗时调整'), zh.headings);
check('section headings are localized', zh.headings.includes('蓝图耗时') && zh.headings.includes('交付与空间站'), zh.headings);
for (const phrase of expectedZhPhrases) check('zh rendered text: ' + phrase.slice(0, 32), zhText.includes(norm(phrase)), zhText.slice(0, 320));
check('rendered zh table matches all 25 cells', zh.tables === 1 && sameRows(zh.rows, expectedZhRows), { tables: zh.tables, rows: zh.rows });
check('original table scroll wrapper/role/tabindex/classes retained and label localized', zh.wrapper && zh.wrapper.tag === 'DIV' && zh.wrapper.cls === 'news-table-scroll' && zh.wrapper.role === 'region' && zh.wrapper.aria === '表格' && zh.wrapper.tabindex === '0', zh.wrapper);
const zhHeaderCells = zh.cells.slice(0, 5), zhBodyCells = zh.cells.slice(5);
check('header semantic cells/scopes/classes retained', zhHeaderCells.length === 5 && zhHeaderCells.every(c => c.tag === 'TH' && c.scope === 'col' && c.cls === (zhHeaderCells.indexOf(c) === 0 ? 'news-table-left' : 'news-table-right')), zhHeaderCells);
check('body semantic cells/classes retained', zhBodyCells.length === 20 && zhBodyCells.every((c, i) => c.tag === 'TD' && c.cls === (i % 5 === 0 ? 'news-table-left' : 'news-table-right')), zhBodyCells.length);
const zhLatin = zhText.match(/[A-Za-z]{2,}/g) || [];
check('no untranslated English words remain in the rendered zh article (Roman tiers and NPC allowed)', sameRows(zhLatin, ['II', 'III', 'IV', 'NPC']), zhLatin);
check('no raw English labels/cells leak into zh article', !/Release Notes|Blueprint times|Deliveries and stations|Tier I\b|Model\b|\bhours?\b|\bDelver\b|\bAtlas\b|\bNarwhal\b|\bWayfarer\b|\bBoomerang\b|\bSwarmkeeper\b|\bTender\b/.test(zhText), zhText);
check('zh document title/version footer intact', await page.title() === '星矿远航' && (await page.locator('body').innerText()).includes('v0.10.1'), await page.title());

await page.evaluate(() => window.__orefarerZH.setLanguage('en', true));
await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
await waitForLanguage('en');
await openArticle('Read article and comments', '0.8.11');
const en = await snapshot();
const enText = norm(en.text);
check('toggle to English restores the original article', en.lang === 'en' && en.headings.includes('0.8.11 Release Notes') && en.headings.includes('Blueprint times') && en.headings.includes('Deliveries and stations'), { lang: en.lang, headings: en.headings });
check('English article text is byte-for-behavior original wording', enText.includes('At each shipyard, you can now build a hull or deployable, work on a blueprint, and scrap a ship at the same time.') && enText.includes("Ship scrapping now uses the matching blueprint's full base copy time. Shipwright reduces that time.") && enText.includes('Player-station storage slots now hold 200 m³ each.'), enText.slice(0, 400));
check('English table matches raw 25 cells', sameRows(en.rows, expectedEnRows), en.rows);
check('English wrapper/classes/scope unchanged', en.wrapper && en.wrapper.cls === 'news-table-scroll' && en.wrapper.role === 'region' && en.wrapper.aria === 'Table' && en.wrapper.tabindex === '0' && en.cells.length === 25 && en.cells[0].tag === 'TH' && en.cells[5].tag === 'TD', { wrapper: en.wrapper, cells: en.cells.length });
check('English dialog text/cells contain no Chinese artifacts from the localization', !/[\u4e00-\u9fff]/.test(enText) && en.rows.every(r => r.every(c => !/[\u4e00-\u9fff]/.test(c))), enText.match(/[\u4e00-\u9fff]+/g));

await page.evaluate(() => window.__orefarerZH.setLanguage('zh', true));
await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
await waitForLanguage('zh');
await openArticle('阅读文章和评论', '0.8.11');
const zh2 = await snapshot();
check('toggle back to Chinese re-localizes title/table exactly', zh2.lang === 'zh' && sameRows(zh2.headings, zh.headings) && sameRows(zh2.rows, expectedZhRows) && norm(zh2.text) === zhText, { headings: zh2.headings, changed: norm(zh2.text) !== zhText });
check('wrapper/cells remain identical after round trip', sameRows(zh2.wrapper, zh.wrapper) && sameRows(zh2.cells, zh.cells), zh2.wrapper);
check('native article dialog and its controls have localized accessible names in zh', zh2.dialogTag === 'DIALOG' && zh2.dialogAria === '新闻' && zh2.closeAria === '关闭新闻' && zh2.buttons.includes('全部文章') && zh2.buttons.includes('发表评论') && !zh2.buttons.some(b => /All articles|Post comment/.test(b)), { tag: zh2.dialogTag, aria: zh2.dialogAria, close: zh2.closeAria, buttons: zh2.buttons });
check('no page errors during real local mirror run', pageErrors.length === 0, pageErrors);
check('no console errors during real local mirror run', consoleErrors.length === 0, consoleErrors);
const failed = checks.filter(c => !c.ok);
const report = { ok: failed.length === 0, total: checks.length, passed: checks.length - failed.length, failed: failed.length, version: VERSION, zh: { headings: zh.headings, rows: zh.rows, wrapper: zh.wrapper, buttons: zh2.buttons, dialogTag: zh2.dialogTag, dialogCls: zh2.dialogCls }, en: { headings: en.headings, rows: en.rows }, pageErrors, consoleErrors, checks };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
console.log(JSON.stringify({ ok: report.ok, total: report.total, passed: report.passed, failed: report.failed, pageErrors, consoleErrors, failures: failed }, null, 2));
await browser.close();
process.exitCode = report.ok ? 0 : 1;
