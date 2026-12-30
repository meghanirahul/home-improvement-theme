import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runL03({ browser, base, products, helpers }) {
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

  // Detect if /ar is enabled on the dev store; otherwise force dir="rtl"
  let arLive = false;
  try {
    const r = await fetch(`${base}/ar`, { redirect: 'manual', signal: AbortSignal.timeout(6000) });
    arLive = r.status === 200;
  } catch {
    arLive = false;
  }
  const prefix = arLive ? '/ar' : '';
  console.log(`  INFO rtl mode: ${arLive ? 'live /ar locale' : 'simulated dir="rtl" (/ar not published)'}`);

  const routes = [
    { name: 'index', path: `${prefix}/` },
    { name: 'collection', path: `${prefix}/collections/all` },
    { name: 'search', path: `${prefix}/search?q=handle` },
    { name: 'cart', path: `${prefix}/cart` }
  ];
  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `${prefix}/products/${pdp.handle}` });

  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    for (const route of routes) {
      await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      if (!arLive) {
        await page.evaluate(() => {
          document.documentElement.setAttribute('dir', 'rtl');
        });
      }
      await page.waitForTimeout(300);

      const dir = await page.evaluate(() => document.documentElement.dir);
      const ov = await helpers.noOverflowX(page);
      check(`RTL ${route.name}: dir=rtl & no overflowX`, dir === 'rtl' && ov.ok, `dir=${dir} overflow=+${ov.overflow}px`);

      if (route.name === 'collection') {
        // Test filter drawer opens cleanly in RTL
        const trigger = page.locator('[data-facets-trigger]').first();
        if ((await trigger.count()) > 0) {
          await trigger.click();
          await page.waitForFunction(() => document.querySelector('ironwood-drawer[id^="facets-drawer-"]')?.dataset?.state === 'open', { timeout: 10000 });
          await page.waitForTimeout(400);
          const dVis = await helpers.visible(page, 'ironwood-drawer[id^="facets-drawer-"] .facets-drawer__header');
          check('RTL collection filter drawer visible', dVis.ok, dVis.reasons.join('; '));
          await page.keyboard.press('Escape');
          await page.waitForTimeout(400);
        }
        // Breadcrumbs check
        const bc = await page.locator('.breadcrumbs').count();
        check('RTL collection breadcrumbs rendered', bc > 0, 'missing .breadcrumbs');
      }

      if (route.name === 'product') {
        const bc = await page.locator('.breadcrumbs').count();
        check('RTL product breadcrumbs rendered', bc > 0, 'missing .breadcrumbs');
      }
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
