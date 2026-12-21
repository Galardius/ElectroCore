// Build first. Run with Playwright available to Node and Chrome installed.
// Optional MECHANIX_PREVIOUS_DIST supplies a real earlier production bundle.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const dist = path.resolve('dist');
const previous = path.resolve(process.env.MECHANIX_PREVIOUS_DIST || process.env.ELECTROCORE_PREVIOUS_DIST || dist);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
  '.webmanifest': 'application/manifest+json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
let phase = 'previous';
let resumeDownload;
const server = http.createServer((request, response) => {
  const root = phase === 'previous' ? previous : dist;
  const route = new URL(request.url, 'http://localhost').pathname;
  response.setHeader('Cache-Control', 'no-store');
  if (route === '/test-download') {
    if (phase === 'fail') return response.writeHead(503).end();
    resumeDownload = () => response.end('ready');
    return;
  }
  const file = path.resolve(root, ['/', '/mobile', '/mobile/'].includes(route) ? 'index.html' : '.' + route);
  if (!file.startsWith(root + path.sep) || !fs.statSync(file, { throwIfNoEntry: false })?.isFile()) {
    return response.writeHead(404).end();
  }
  response.setHeader('Content-Type', types[path.extname(file)] || 'image/png');
  if (route === '/sw.js' && ['fail', 'retry'].includes(phase)) {
    // Simulate a later release with a missing or slow cache asset.
    response.end(fs.readFileSync(file, 'utf8')
      .replace("const VERSION = '", "const VERSION = 'test-")
      .replace('const ASSETS = [', 'const ASSETS = ["/test-download",'));
  } else response.end(fs.readFileSync(file));
});

const notes = p => p.locator('#insp-notes-input');
const click = (p, selector) => p.locator(selector).first().click();
const nav = (p, view) => click(p, '[data-nav=' + view + ']');
const saved = (p, id, value) => p.waitForFunction(([key, text]) =>
  JSON.parse(localStorage.electrocore_drafts || '{}')[key]?.notes === text, [id, value]);
const data = p => p.evaluate(() => Object.fromEntries(Object.entries(localStorage)
  .filter(([k]) => k.startsWith('electrocore_'))));
const ready = async p => {
  await p.waitForFunction(() => !!navigator.serviceWorker.controller);
  await p.locator('#ec-splash').waitFor({ state: 'hidden' });
};
const form = async (p, id) => {
  await nav(p, 'inspections');
  if (await notes(p).isVisible()) await nav(p, 'inspections');
  await click(p, '[data-open-insp="' + id + '"]');
};
async function sign(p) {
  const canvas = p.locator('#insp-sig-canvas');
  await canvas.hover();
  const box = await canvas.boundingBox();
  await p.mouse.down();
  await p.mouse.move(box.x + 40, box.y + 25, { steps: 6 });
  await p.mouse.up();
}
async function finish(p) {
  await p.locator('#insp-notes-input:enabled').waitFor();
  await p.locator('.check-item[aria-checked=false]').evaluateAll(rows => rows.forEach(row => row.click()));
  await sign(p);
  await click(p, '#insp-save-btn');
  await p.locator('.insp-row').first().waitFor();
}
async function run() {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const base = 'http://127.0.0.1:' + server.address().port;
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 }, colorScheme: 'light' });
    ctx.setDefaultTimeout(8000);
    const errors = [];
    ctx.on('weberror', e => errors.push(e.error().message));
    await ctx.addInitScript(() => { window.print = () => {}; });
    const page = async (mobile = false) => {
      const p = await ctx.newPage();
      if (mobile) await p.setViewportSize({ width: 390, height: 844 });
      await p.goto(base + (mobile ? '/mobile/' : '/'));
      await ready(p);
      return p;
    };
    let a = await page();
    await nav(a, 'inspections');
    const [one, two, three] = await a.locator('.insp-row').evaluateAll(rows => rows.map(r => r.dataset.openInsp));
    await click(a, '[data-open-insp="' + three + '"]');
    await finish(a);
    await click(a, '[data-open-insp="' + one + '"]');
    await notes(a).fill('before upgrade');
    await saved(a, one, 'before upgrade');
    await nav(a, 'home');
    await click(a, '#home-avatar');
    await click(a, '.profile-theme-btn');
    const before = await data(a);
    phase = 'current';
    if (previous !== dist) {
      await click(a, '#home-avatar');
      await click(a, '#pwa-update');
      await a.waitForFunction(async () => (await navigator.serviceWorker.getRegistration()).waiting?.state === 'installed');
      await a.goto('about:blank');
      await a.waitForTimeout(800);
      await a.goto(base + '/');
      await ready(a);
      assert.deepEqual(await data(a), before);
      console.log('Previous release upgraded without changing stored data');
    }
    const b = await page(true);
    await Promise.all([form(a, one), form(b, two)]);
    await Promise.all([notes(a).fill('first'), notes(b).fill('second')]);
    await Promise.all([saved(a, one, 'first'), saved(b, two, 'second')]);
    assert.equal(await notes(a).inputValue(), 'first');
    await form(b, one);
    await b.waitForFunction(() => document.querySelector('#insp-notes-input')?.disabled);
    await notes(a).fill('live handoff');
    await b.waitForFunction(() => document.querySelector('#insp-notes-input')?.value === 'live handoff');
    assert.equal(await notes(b).isDisabled(), true);
    await nav(a, 'home');
    await b.waitForFunction(() => !document.querySelector('#insp-notes-input').disabled);
    assert.equal(await notes(b).inputValue(), 'live handoff');
    await sign(b);
    await a.waitForFunction(id => JSON.parse(localStorage.electrocore_drafts)[id].sig, one);
    await click(a, '#home-avatar');
    await click(a, '.profile-tech-btn:not(.active)');
    await b.waitForFunction(id => !JSON.parse(localStorage.electrocore_drafts)[id].sig, one);
    await b.waitForFunction(() => document.querySelector('#app-toast').classList.contains('show'));
    assert.equal(await notes(b).inputValue(), 'live handoff');
    await click(a, '#home-avatar');
    await click(a, '.profile-theme-btn');
    await b.waitForFunction(() => document.querySelector('.ec-mobile-root').dataset.mobileTheme === 'light');
    await form(a, two);
    await Promise.all([finish(a), finish(b)]);
    const records = JSON.parse((await data(a)).electrocore_records);
    assert.equal(records.length, 3);
    assert.deepEqual(records.slice(0, 2).map(r => r.notes).sort(), ['live handoff', 'second']);
    assert.deepEqual(JSON.parse((await data(a)).electrocore_drafts), {});
    await click(b, '#btn-open-records');
    await form(a, three);
    await notes(a).fill('later record');
    await finish(a);
    await click(b, '#sheet-body .entry-row');
    assert.ok((await b.locator('#a4-sheet').textContent()).includes(records[0].notes));
    await click(b, '#sheet-close');
    await b.waitForTimeout(350);
    const owner = await page();
    await form(owner, three);
    await notes(owner).fill('survives close');
    await saved(owner, three, 'survives close');
    await form(b, three);
    assert.ok(await notes(b).isDisabled());
    await owner.close();
    await b.locator('#insp-notes-input:enabled').waitFor();
    assert.equal(await notes(b).inputValue(), 'survives close');
    console.log('History selection and owner-window closure passed');
    await Promise.all([nav(a, 'team'), nav(b, 'team')]);
    await click(a, '.star-btn');
    await b.waitForFunction(() => document.querySelector('.star-btn[aria-pressed=true]'));
    console.log('Concurrent edits, handoff, signatures, settings, favorites and simultaneous saves passed');
    await nav(a, 'home');
    await click(a, '#home-avatar');
    const revision = fs.readFileSync(path.join(dist, 'sw.js'), 'utf8').match(/VERSION = '([a-f0-9]+)/)[1];
    assert.equal(await a.locator('#pwa-version bdi').innerText(), revision.slice(0, 10));
    const copy = JSON.parse(fs.readFileSync('src/content/ui.he.json', 'utf8')).workspace;
    const status = text => a.waitForFunction(t => document.querySelector('#pwa-status')?.textContent === t, text);
    phase = 'fail';
    await click(a, '#pwa-update');
    await status(copy.installFailed);
    console.log('Download error reported');
    const snapshot = await data(a);
    await ctx.setOffline(true);
    await b.reload();
    await ready(b);
    assert.deepEqual(await data(b), snapshot);
    phase = 'retry';
    await ctx.setOffline(false);
    await a.waitForTimeout(500);
    if (!await a.locator('#pwa-update').isDisabled()) await click(a, '#pwa-update');
    await status(copy.downloading);
    for (let i = 0; !resumeDownload && i < 50; i++) await a.waitForTimeout(50);
    resumeDownload();
    await status(copy.update);
    await a.close();
    assert.ok(await b.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting));
    await b.goto('about:blank');
    await b.waitForTimeout(800);
    await ctx.setOffline(true);
    a = await page(true);
    assert.deepEqual(await data(a), snapshot);
    assert.equal(await a.evaluate(async () => (await caches.keys()).filter(k => k.startsWith('electrocore-app-test-')).length), 1);
    assert.deepEqual(errors, []);
    console.log('Failed download, offline fallback, retry, waiting and activation passed');
  } finally {
    await browser.close();
    server.close();
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
