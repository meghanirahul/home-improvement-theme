import { assertNotPasswordPage } from '../lib/env.mjs';

const VIEWPORTS = [
  { width: 320, height: 640, label: '320' },
  { width: 390, height: 844, label: '390' },
  { width: 768, height: 1024, label: '768' },
  { width: 1024, height: 768, label: '1024' },
  { width: 1440, height: 900, label: '1440' },
  { width: 1920, height: 1080, label: '1920' },
  { width: 844, height: 390, label: 'landscape' },
  { width: 640, height: 480, label: '200pct-zoom' }
];

export default async function runE06({ browser, base, products, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const routes = [
    { name: 'index', path: '/' },
    { name: 'collection', path: '/collections/all' }
  ];
  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `/products/${pdp.handle}` });

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    try {
      for (const route of routes) {
        await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, base);
        await page.waitForTimeout(200);
        const ov = await helpers.noOverflowX(page);
        if (ov.ok) {
          passed += 1;
          console.log(`  PASS ${route.name}@${vp.label}`);
        } else {
          failed += 1;
          const msg = `${route.name}@${vp.label}: overflowX +${ov.overflow}px (${ov.scrollWidth}>${ov.innerWidth})`;
          failures.push(msg);
          console.log(`  FAIL ${msg}`);
        }
      }
    } finally {
      await context.close();
    }
  }

  return { passed, failed, failures };
}
