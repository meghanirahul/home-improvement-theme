import { assertNotPasswordPage } from '../lib/env.mjs';

const VIEWPORTS = [
  { width: 360, height: 640, label: '360' },
  { width: 768, height: 1024, label: '768' },
  { width: 1280, height: 800, label: '1280' }
];

export default async function runB09({ browser, base, products, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const check = (name, ok, msg) => {
    if (ok) {
      passed += 1;
      console.log(`  PASS ${name}`);
    } else {
      failed += 1;
      failures.push(`${name}: ${msg}`);
      console.log(`  FAIL ${name}: ${msg}`);
    }
  };

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    try {
      // --- Predictive Search QA ---
      await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);

      const searchTrigger = page.locator('[data-predictive-search-open]').first();
      await searchTrigger.click();
      await page.waitForFunction(() => {
        const h = document.querySelector('#predictive-search-dialog');
        return h && h.dataset.state === 'open';
      }, { timeout: 10000 });
      await page.waitForTimeout(350);

      const closeVis = await helpers.visible(page, '#predictive-search-dialog .predictive-search__close');
      check(`search close reachable @${vp.label}`, closeVis.ok, closeVis.reasons.join('; '));

      const panelVis = await helpers.visible(page, '#predictive-search-dialog .predictive-search__panel-wrap');
      check(`search panel visible @${vp.label}`, panelVis.ok, panelVis.reasons.join('; '));

      // No results query
      const input = page.locator('#predictive-search-dialog [data-predictive-input]').first();
      await input.fill('zzzxqvnonexistent99999');
      await page.waitForFunction(() => {
        const el = document.querySelector('#predictive-search-dialog [data-predictive-results]');
        return Boolean(el && el.innerText.trim().length > 0);
      }, { timeout: 6000 }).catch(() => {});
      const noResText = await page.locator('#predictive-search-dialog [data-predictive-results]').innerText();
      check(`search handles no results @${vp.label}`, noResText.trim().length > 0, 'empty results area on no-match query');

      // Overflow check with long query
      await input.fill('superlongquery'.repeat(8));
      await page.waitForTimeout(200);
      const sOv = await helpers.noOverflowX(page);
      check(`search no overflowX @${vp.label}`, sOv.ok, `+${sOv.overflow}px`);

      // Close search (combobox Escape dismisses listbox first, second Escape closes dialog)
      await page.keyboard.press('Escape');
      await page.waitForTimeout(150);
      const stillOpenAfterFirstEsc = await page.evaluate(() => Boolean(document.querySelector('#predictive-search-dialog')?.dataset?.state));
      if (stillOpenAfterFirstEsc) {
        await page.keyboard.press('Escape');
      }
      await page.waitForFunction(() => {
        const h = document.querySelector('#predictive-search-dialog');
        return h && !h.dataset.state;
      }, { timeout: 10000 });

      // --- Quick View QA (collection page) ---
      await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);

      // Prefer gift card or multi-option trigger if available
      const qvTrigger = products.giftCard
        ? page.locator(`[data-quick-view-trigger][data-quick-view-url*="${products.giftCard.handle}"]:visible`).first()
        : page.locator('[data-quick-view-trigger]:visible').first();
      const activeQvTrigger = (await qvTrigger.count()) > 0 ? qvTrigger : page.locator('[data-quick-view-trigger]:visible').first();

      if ((await activeQvTrigger.count()) > 0) {
        await activeQvTrigger.scrollIntoViewIfNeeded();
        await activeQvTrigger.click();
        await page.waitForFunction(() => {
          const h = document.querySelector('#quick-view-dialog');
          return h && h.dataset.state === 'open';
        }, { timeout: 10000 });
        await page.waitForTimeout(450);

        const qvCloseVis = await helpers.visible(page, '#quick-view-dialog .quick-view-dialog__close');
        check(`quick-view close reachable @${vp.label}`, qvCloseVis.ok, qvCloseVis.reasons.join('; '));

        const qvPanel = await page.evaluate(() => {
          const p = document.querySelector('#quick-view-dialog .quick-view-dialog__panel');
          if (!p) return null;
          const cs = getComputedStyle(p);
          return { overflowY: cs.overflowY, maxH: cs.maxBlockSize || cs.maxHeight, scrollH: p.scrollHeight, clientH: p.clientHeight };
        });
        check(
          `quick-view panel scrollable @${vp.label}`,
          Boolean(qvPanel && (qvPanel.overflowY === 'auto' || qvPanel.overflowY === 'scroll')),
          `got ${JSON.stringify(qvPanel)}`
        );

        const qvOv = await helpers.noOverflowX(page);
        check(`quick-view no overflowX @${vp.label}`, qvOv.ok, `+${qvOv.overflow}px`);

        // Close before next check
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => {
          const h = document.querySelector('#quick-view-dialog');
          return h && !h.dataset.state;
        }, { timeout: 10000 });
      } else {
        console.log(`  SKIP quick-view @${vp.label}: no [data-quick-view-trigger] on /collections/all`);
      }

      // --- Slow + Failed Fetch QA (1280 only to keep runtime tight) ---
      if (vp.label === '1280') {
        // Predictive search failed fetch must not crash or throw unhandled rejection
        await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
        await page.route('**/search/suggest**', (route) => route.abort('failed'));
        await page.locator('[data-predictive-search-open]').first().click();
        await page.waitForFunction(() => {
          const h = document.querySelector('#predictive-search-dialog');
          return h && h.dataset.state === 'open';
        }, { timeout: 10000 });
        await page.locator('#predictive-search-dialog [data-predictive-input]').first().fill('wrench');
        await page.waitForTimeout(700);
        const stillOpen = await page.evaluate(() => Boolean(document.querySelector('#predictive-search-dialog')?.dataset?.state === 'open'));
        check('search stays stable on failed fetch', stillOpen, 'dialog closed or crashed');
        await page.unroute('**/search/suggest**');

        // Predictive search slow fetch + typing newer term keeps latest clean
        await page.route('**/search/suggest**', async (route) => {
          const u = route.request().url();
          if (u.includes('slowfirst')) {
            await new Promise((r) => setTimeout(r, 900));
          }
          await route.fulfill({
            status: 200,
            contentType: 'text/html',
            body: `<div data-predictive-search-results data-results-count="1"><p>${u.includes('slowfirst') ? 'STALE' : 'FRESH'}</p></div>`
          });
        });
        const sInput = page.locator('#predictive-search-dialog [data-predictive-input]').first();
        await sInput.fill('slowfirst');
        await page.waitForTimeout(320);
        await sInput.fill('fastsecond');
        await page.waitForTimeout(1300);
        const resultText = await page.locator('#predictive-search-dialog [data-predictive-results]').innerText();
        check(
          'search ignores stale slow response',
          !resultText.includes('STALE') && resultText.includes('FRESH'),
          `got "${resultText.trim()}"`
        );
        await page.unroute('**/search/suggest**');
        await page.keyboard.press('Escape');

        // Quick view failed fetch falls back to PDP navigation
        await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
        await page.route('**/*section_id=quick-view*', (route) =>
          route.fulfill({ status: 500, contentType: 'text/plain', body: 'boom' })
        );
        const firstQv = page.locator('[data-quick-view-trigger]:visible').first();
        if ((await firstQv.count()) > 0) {
          const targetUrl = await firstQv.getAttribute('data-quick-view-url');
          await Promise.all([
            page.waitForURL((u) => u.pathname.includes(targetUrl || '/products/'), { timeout: 10000 }),
            firstQv.click()
          ]);
          check('quick-view failed fetch falls back to PDP', page.url().includes('/products/'), `landed on ${page.url()}`);
        }
        await page.unroute('**/*section_id=quick-view*');
      }
    } finally {
      await context.close();
    }
  }

  return { passed, failed, failures };
}
