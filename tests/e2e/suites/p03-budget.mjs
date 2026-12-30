import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runP03({ browser, base, products }) {
  const routes = [
    { name: 'index', path: '/' },
    { name: 'collection', path: '/collections/all' },
    { name: 'search', path: '/search?q=handle' },
    { name: 'cart', path: '/cart' }
  ];
  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `/products/${pdp.handle}` });

  let passed = 0;
  let failed = 0;
  const failures = [];
  const rows = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    for (const route of routes) {
      let requests = 0;
      let jsBytes = 0;
      let cssBytes = 0;
      const onResp = (res) => {
        requests += 1;
        const ct = (res.headers()['content-type'] || '').toLowerCase();
        const cl = Number(res.headers()['content-length'] || '0');
        if (ct.includes('javascript')) jsBytes += cl;
        else if (ct.includes('css')) cssBytes += cl;
      };
      page.on('response', onResp);

      await page.addInitScript(() => {
        window.__ironwoodCls = 0;
        try {
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) window.__ironwoodCls += entry.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        } catch {
          // unsupported
        }
      });

      await page.goto(`${base}${route.path}`, { waitUntil: 'load' });
      await assertNotPasswordPage(page, base);
      await page.waitForTimeout(500);
      page.off('response', onResp);

      const cls = await page.evaluate(() => Number((window.__ironwoodCls || 0).toFixed(4)));
      const row = `${route.name}: req=${requests}, js=${Math.round(jsBytes / 1024)}KB, css=${Math.round(cssBytes / 1024)}KB, CLS=${cls}`;
      rows.push(row);
      if (cls < 0.1) {
        passed += 1;
        console.log(`  PASS ${row}`);
      } else {
        failed += 1;
        failures.push(row);
        console.log(`  FAIL ${row}`);
      }
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures, rows };
}
