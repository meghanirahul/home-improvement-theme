import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runE04({ browser, base, products }) {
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

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: false });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    // Collection filters & sort work without JS via real GET form + submit
    await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    const colNoJs = await page.evaluate(() => ({
      hasForm: Boolean(document.querySelector('form[data-facets-form][method="get"]')),
      hasSubmit: Boolean(document.querySelector('form[data-facets-form] button[type="submit"]')),
      hiddenItems: document.querySelectorAll('li[data-facet-item][hidden]').length
    }));
    check('no-JS collection has GET form, submit, and shows all facet values', colNoJs.hasForm && colNoJs.hasSubmit && colNoJs.hiddenItems === 0, JSON.stringify(colNoJs));

    // Search works without JS
    await page.goto(`${base}/search?q=handle`, { waitUntil: 'domcontentloaded' });
    check('no-JS search renders results', (await page.locator('.product-card, .search-result').count()) > 0, 'no search results');

    // PDP add-to-cart form works without JS
    const pdp = products.singleVariant || products.all[0];
    if (pdp) {
      await page.goto(`${base}/products/${pdp.handle}`, { waitUntil: 'domcontentloaded' });
      const hasForm = (await page.locator('form[action*="/cart/add"]').count()) > 0;
      check('no-JS PDP has native cart add form', hasForm, 'missing cart/add form');
    }

    // Cart page works without JS
    await page.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
    check('no-JS cart renders main content', (await page.locator('main').count()) > 0, 'missing <main>');
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
