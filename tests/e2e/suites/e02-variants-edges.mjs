import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runE02({ browser, base, products }) {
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

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    const multi = products.multiOption || products.all[0];
    if (multi) {
      // Valid ?variant=
      const firstVar = multi.variants?.[0];
      if (firstVar) {
        const res = await page.goto(`${base}/products/${multi.handle}?variant=${firstVar.id}`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, base);
        check('valid ?variant= loads HTTP 200', res && res.status() < 400, `status=${res?.status()}`);
      }

      // Invalid ?variant=
      const resBad = await page.goto(`${base}/products/${multi.handle}?variant=999999999999999`, { waitUntil: 'domcontentloaded' });
      const htmlBad = await page.content();
      check('invalid ?variant= degrades cleanly without Liquid error', resBad && resBad.status() < 500 && !/Liquid error/i.test(htmlBad), `status=${resBad?.status()}`);
    }

    const soldOut = products.soldOut;
    if (soldOut) {
      await page.goto(`${base}/products/${soldOut.handle}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      const html = await page.content();
      check('sold-out product renders cleanly without Liquid error', !/Liquid error/i.test(html), 'Liquid error found');
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
