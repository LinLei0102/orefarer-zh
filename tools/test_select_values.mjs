import { chromium } from 'playwright-core';
import fs from 'node:fs';

const session = JSON.parse(fs.readFileSync('recon/private/session.json', 'utf8'));
const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  args: ['--no-sandbox']
});
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 }, locale: 'zh-CN' });
await context.addInitScript(s => {
  localStorage.setItem('infinite-space-mmo-guest', s);
  localStorage.setItem('orefarer-zh-lang', 'zh');
}, JSON.stringify(session));
const page = await context.newPage();
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
await page.goto('http://127.0.0.1:8787/', { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => window.__orefarerZH, { timeout: 15000 });
await page.waitForTimeout(5000);
for (const sel of ['.welcome-dialog .dialog-close', 'button.dialog-close']) {
  const l = page.locator(sel);
  if (await l.count() && await l.first().isVisible().catch(() => false)) await l.first().click().catch(() => {});
}
async function ensureStation() {
  for (let i = 0; i < 12; i++) {
    if (await page.locator('.station-machines button').count()) return;
    const start = page.getByText('开始分配', { exact: false });
    if (await start.count() && await start.first().isVisible().catch(() => false)) await start.first().click().catch(() => {});
    const open = page.getByRole('button', { name: /打开空间站/ });
    if (await open.count() && await open.first().isVisible().catch(() => false)) await open.first().click().catch(() => {});
    await page.waitForTimeout(600);
  }
}
await ensureStation();
const fab = page.locator('.station-machines button').filter({ hasText: /^制造$/ }).first();
if (await fab.count()) {
  await fab.evaluate(el => el.click());
  await page.waitForFunction(() => [...document.querySelectorAll('.station-recipe-filters select')]
    .some(s => s.getBoundingClientRect().width > 0), { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(800);
}

const checks = [];
const check = (name, ok, detail) => checks.push({ name, ok: !!ok, detail });

const selects = await page.evaluate(() => [...document.querySelectorAll('.station-recipe-filters select')]
  .filter(s => { const r = s.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
  .map(s => ({ value: s.value, options: [...s.options].map(o => ({ value: o.value, text: o.textContent })) })));
const category = selects.find(s => s.options.some(o => o.text === '全部分类'));
const tier = selects.find(s => s.options.some(o => o.text === '全部等级'));
check('category select present', !!category, selects.length);
check('tier select present', !!tier, selects.length);

if (category) {
  const engines = category.options.find(o => o.text === '引擎');
  check('category label is Chinese', !!engines, engines && engines.text);
  check('category value stays English', engines && engines.value === 'Engines', engines && engines.value);
  const locator = page.locator('.station-recipe-filters select').filter({ has: page.locator('option', { hasText: '全部分类' }) }).first();
  await locator.selectOption('Engines');
  await page.waitForTimeout(800);
  const selectedValue = await locator.inputValue();
  const headings = await page.locator('.station-recipe-group h4').allTextContents();
  check('category selection applies', selectedValue === 'Engines', selectedValue);
  check('category heading follows selection', headings.some(h => h.includes('引擎')), headings);
}

if (tier) {
  const locator = page.locator('.station-recipe-filters select').filter({ has: page.locator('option', { hasText: '全部等级' }) }).first();
  await locator.selectOption('2');
  await page.waitForTimeout(600);
  check('tier selection applies', (await locator.inputValue()) === '2', await locator.inputValue());
  const body = await page.locator('body').innerText();
  check('tier filter visible in cards', /T2/.test(body), /T2/.test(body));
}

const hiddenPairs = await page.evaluate(() => {
  const wanted = { '常用组件': 'Common components', '设计包': 'Design Packages', '激光头': 'Laser heads', '手册': 'Manuals' };
  const out = [];
  for (const o of document.querySelectorAll('option')) {
    const t = o.textContent.trim();
    if (wanted[t]) out.push({ text: t, value: o.value, ok: o.value === wanted[t] });
  }
  return out;
});
check('hidden refining select values preserved', hiddenPairs.length >= 4 && hiddenPairs.every(x => x.ok), hiddenPairs);

const failed = checks.filter(x => !x.ok);
console.log(JSON.stringify({ total: checks.length, passed: checks.length - failed.length, failed: failed.length, pageErrors: errs.length, checks, errors: errs.slice(0, 5) }, null, 2));
fs.mkdirSync('recon/maint9', { recursive: true });
fs.writeFileSync('recon/maint9/select-values.json', JSON.stringify({ checks, errors: errs }, null, 2));
await browser.close();
process.exitCode = failed.length || errs.length ? 1 : 0;
