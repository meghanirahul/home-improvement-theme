import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runE03({ browser, base }) {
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

  const cases = [
    { name: 'special chars query', path: `/search?q=${encodeURIComponent(`' " < > & % # 🔧`)}` },
    { name: '200-char query', path: `/search?q=${'a'.repeat(200)}` },
    { name: 'spaces only query', path: `/search?q=${encodeURIComponent('   ')}` },
    { name: 'bad sort_by', path: '/collections/all?sort_by=nonexistent_sort' },
    { name: 'page 999', path: '/collections/all?page=999' },
    { name: 'price min > max', path: '/collections/all?filter.v.price.gte=9999&filter.v.price.lte=10' },
    { name: 'negative price', path: '/collections/all?filter.v.price.gte=-50' }
  ];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    for (const c of cases) {
      const resp = await page.goto(`${base}${c.path}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      const result = await page.evaluate(() => {
        const html = document.documentElement.outerHTML;
        return {
          liquidErr: /Liquid error/i.test(html),
          transMissing: /translation missing:/i.test(document.body?.innerText || ''),
          hasMain: Boolean(document.querySelector('main'))
        };
      });
      check(
        c.name,
        resp && resp.status() < 500 && result.hasMain && !result.liquidErr && !result.transMissing,
        `status=${resp?.status()} ${JSON.stringify(result)}`
      );
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
