import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runB06({ browser, base, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 360, height: 640 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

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

  try {
    await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    await page.waitForTimeout(400);

    const trigger = page.locator('[data-dialog-open^="facets-drawer-"]').first();
    await trigger.click();
    await page.waitForFunction(() => {
      const d = document.querySelector('ironwood-drawer[id^="facets-drawer-"]');
      return d && d.dataset.state === 'open';
    }, { timeout: 10000 });
    await page.waitForTimeout(450);

    // Open EVERY filter group inside the mobile drawer
    await page.evaluate(() => {
      document.querySelectorAll('form[data-facets-context="mobile"] details[data-facet-group]').forEach((d) => {
        d.open = true;
      });
    });
    await page.waitForTimeout(200);

    // Body scroll lock check
    const locked = await page.evaluate(() => {
      const ho = getComputedStyle(document.documentElement).overflowY;
      const bo = getComputedStyle(document.body).overflowY;
      const bp = getComputedStyle(document.body).position;
      return ho === 'hidden' || bo === 'hidden' || bp === 'fixed';
    });
    check('body scroll locked while drawer open', locked, 'overflow not hidden');

    // Header visible
    const headerVis = await helpers.visible(page, 'ironwood-drawer[id^="facets-drawer-"] .facets-drawer__header');
    check('drawer header visible', headerVis.ok, headerVis.reasons.join('; '));

    // Footer "Clear all" visible at 360x640 with every group open
    const clearVis = await helpers.visible(page, 'form[data-facets-context="mobile"] .facets__actions [data-facet-clear]');
    check('Clear all button visible at 360x640 with all groups open', clearVis.ok, clearVis.reasons.join('; '));

    // Footer "Show N results" visible at 360x640 with every group open
    const showBtn = page.locator('form[data-facets-context="mobile"] .facets__actions button[type="submit"]').first();
    const showVis = await helpers.visible(page, showBtn);
    const showText = (await showBtn.count()) > 0 ? (await showBtn.innerText()).trim() : '';
    check(
      'Show N results button visible at 360x640 with all groups open',
      showVis.ok && /Show\s+\d+\s+result/i.test(showText),
      `vis=${showVis.ok} (${showVis.reasons.join('; ')}) text="${showText}"`
    );

    const overflow = await helpers.noOverflowX(page);
    check('no horizontal overflow at 360x640', overflow.ok, `overflow=+${overflow.overflow}px`);
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
