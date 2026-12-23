// Opt-in browser regression test. Run with Playwright available to Node and Chrome installed.
// node tests/workspace.browser.cjs
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

async function check() {
  const { createServer } = await import('vite');
  const server = await createServer({ server: { host: '127.0.0.1', open: false } });
  let browser;
  try {
    await server.listen();
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage();
    page.setDefaultTimeout(6000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => { window.print = () => {}; });
    await page.goto(server.resolvedUrls.local[0]);
    const click = selector => page.locator(selector).first().click();
    await page.setViewportSize({ width: 320, height: 700 });
    await click('#btn-home-scan');
    const scanner = page.locator('[role=dialog]');
    await scanner.waitFor();
    assert.ok(await scanner.evaluate(dialog => {
      const root = document.querySelector('.ec-mobile-root');
      return dialog.scrollWidth <= dialog.clientWidth &&
        Number(getComputedStyle(dialog).zIndex) > Number(getComputedStyle(root).zIndex);
    }), 'Scanner must fit and paint above the workspace');
    await page.keyboard.press('Escape');
    await scanner.waitFor({ state: 'hidden' });
    await page.setViewportSize({ width: 390, height: 700 });
    for (const view of ['home', 'equipment', 'team', 'inspections']) {
      await click('[data-nav=' + view + ']');
      const search = page.locator('.search-bar:visible');
      assert.equal(await search.evaluate(e => e.offsetHeight), 48, view);
      const clear = search.locator('.search-clear-btn');
      assert.equal(await clear.isVisible(), false);
      if (view !== 'home') {
        await search.locator('input').fill('QA');
        await clear.click();
        assert.equal(await search.locator('input').inputValue(), '');
      }
      if (view === 'team') {
        const calls = await page.locator('.ct-actions .act-call').evaluateAll(
          links => links.map(link => link.getBoundingClientRect().left)
        );
        assert.ok(calls.length > 1 && Math.max(...calls) - Math.min(...calls) < 1);
      }
    }
    await page.locator('.insp-row').last().scrollIntoViewIfNeeded();
    await page.waitForFunction(() => {
      const header = document.querySelector('.insp-sticky-header');
      const viewport = header.closest('.app-scroll');
      return viewport.scrollTop > 0 &&
        Math.abs(header.getBoundingClientRect().top - viewport.getBoundingClientRect().top) < 1;
    });
    await click('[data-nav=schedule]');
    for (const width of [320, 390, 579, 580, 768, 769, 1024, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      const arrows = page.locator('.mx-month-nav .mx-nav-arrow');
      await arrows.first().waitFor({ state: 'visible' });
      assert.equal(await arrows.count(), 2);
      assert.ok(await page.locator('.mx-board-head .mx-view-switcher').evaluate(list => {
        const bounds = list.getBoundingClientRect();
        return [...list.querySelectorAll('[role=tab]')].every(tab => {
          const box = tab.getBoundingClientRect();
          return tab.offsetHeight >= 44 && box.top >= bounds.top - 0.5 && box.bottom <= bounds.bottom + 0.5;
        });
      }), 'View controls must fit their track at ' + width);
      for (const arrow of await arrows.all()) {
        const box = await arrow.boundingBox();
        assert.ok(box && box.x >= 0 && box.x + box.width <= width);
      }
      const arrow = await arrows.first().isEnabled() ? arrows.first() : arrows.last();
      const label = page.locator('.mx-month-label');
      const initialMonth = await label.innerText();
      await arrow.click();
      await page.waitForFunction(initial => document.querySelector('.mx-month-label')?.innerText !== initial, initialMonth);
    }

    await click('[data-nav=inspections]');
    await click('.insp-row');
    const notes = page.locator('#insp-notes-input');
    const canvas = page.locator('#insp-sig-canvas');
    const sign = async () => {
      await canvas.hover();
      await page.mouse.down();
      const box = await canvas.boundingBox();
      await page.mouse.move(box.x + 20, box.y + 20, { steps: 5 });
      await page.mouse.up();
      await page.waitForFunction(() => Object.values(JSON.parse(localStorage.electrocore_drafts || '{}')).some(d => d.sig));
    };
    const verifyUnsigned = async () => {
      await page.waitForFunction(() => Object.values(JSON.parse(localStorage.electrocore_drafts)).every(d => !d.sig));
      assert.equal(await canvas.evaluate(c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some(Boolean)), false);
      await click('#insp-print-btn');
      assert.equal(await page.locator('#a4-sheet img').count(), 0);
      await click('#insp-save-btn');
      assert.equal(await page.evaluate(() => localStorage.getItem('electrocore_records')), null);
    };
    await sign();
    await notes.fill('QA');
    await verifyUnsigned();
    await sign();
    await click('.check-item');
    await verifyUnsigned();
    await sign();
    await click('.item-note-btn');
    await verifyUnsigned();
    await sign();
    await click('[data-nav=home]');
    await click('#home-avatar');
    await click('.profile-tech-btn:not(.active)');
    await click('[data-nav=inspections]');
    if (!await canvas.isVisible()) await click('.insp-row');
    await verifyUnsigned();
    assert.ok((await notes.inputValue()).startsWith('QA'));
    assert.equal(await page.locator('.check-item').first().getAttribute('aria-checked'), 'true');
    await page.locator('.check-item[aria-checked=false]').evaluateAll(rows => rows.forEach(row => row.click()));
    await sign();
    await click('#insp-save-btn');
    await page.waitForFunction(() => !!localStorage.electrocore_records);
    assert.ok(await page.evaluate(() => {
      const record = JSON.parse(localStorage.electrocore_records)[0];
      return record.sig && record.tech === JSON.parse(localStorage.electrocore_active_tech);
    }));
    assert.deepEqual(errors, []);
    console.log('Month navigation and draft signature regressions passed');
  } finally {
    await browser?.close();
    await server.close();
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });
