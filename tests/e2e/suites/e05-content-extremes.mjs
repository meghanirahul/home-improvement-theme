import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runE05({ browser, base, products, helpers }) {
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

  const context = await browser.newContext({ viewport: { width: 360, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    // 1. No-image / gift card product
    if (products.noImage) {
      await page.goto(`${base}/products/${products.noImage.handle}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      const ov = await helpers.noOverflowX(page);
      check('no-image product renders cleanly @360', ov.ok, `overflow=+${ov.overflow}px`);
    }

    // 2. Missing collection returns clean 404
    const resp = await page.goto(`${base}/collections/__does_not_exist__`, { waitUntil: 'domcontentloaded' });
    check('missing collection shows 404 cleanly', resp && resp.status() === 404 && (await page.locator('main').count()) > 0, `status=${resp?.status()}`);

    // 3. Longest product title stress test + very long announcement injection
    const pdp = products.all.reduce((best, p) => (!best || (p.title?.length || 0) > (best.title?.length || 0) ? p : best), null);
    if (pdp) {
      await page.goto(`${base}/products/${pdp.handle}`, { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => {
        const h1 = document.querySelector('h1');
        if (h1) h1.textContent = 'SuperLongUnbreakableProductTitleForLayoutStressTest'.repeat(3);
      });
      const ov = await helpers.noOverflowX(page);
      check('extreme long title does not overflow @360', ov.ok, `overflow=+${ov.overflow}px`);
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
