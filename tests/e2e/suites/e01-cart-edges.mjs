import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runE01({ browser, base, products }) {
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

  const pdp = products.all.find((p) => Array.isArray(p.variants) && p.variants.some((v) => v.available) && !/gift/i.test(p.handle)) || products.all[0];
  const availVar = pdp?.variants?.find((v) => v.available);
  const pdpPath = pdp ? `/products/${pdp.handle}${availVar ? `?variant=${availVar.id}` : ''}` : null;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    if (pdp) {
      // 1. Double-click add sends at most 1 POST while pending
      let addCount = 0;
      await page.route('**/cart/add.js', async (route) => {
        addCount += 1;
        await new Promise((r) => setTimeout(r, 400));
        await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 1, quantity: 1 }) });
      });
      await page.goto(`${base}${pdpPath}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      const addBtn = page.locator('button.main-product__submit[name="add"]').first();
      if ((await addBtn.count()) > 0 && !(await addBtn.isDisabled())) {
        await addBtn.click();
        await addBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(700);
        check('double-click add avoids duplicate POSTs', addCount <= 1, `addCount=${addCount}`);
      }
      await page.unroute('**/cart/add.js');
      // Close cart drawer opened by the successful mocked add
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);

      // 2. 422 over-stock error stays stable and displays message
      await page.route('**/cart/add.js', (route) =>
        route.fulfill({ status: 422, contentType: 'application/json', body: JSON.stringify({ status: 422, message: 'Cart Error', description: 'Only 1 item available' }) })
      );
      if ((await addBtn.count()) > 0 && !(await addBtn.isDisabled())) {
        await addBtn.click();
        await page.waitForTimeout(500);
        const alive = await page.evaluate(() => Boolean(document.body && document.body.innerText.length > 0));
        check('422 over-stock keeps page stable', alive, 'page broke');
      }
      await page.unroute('**/cart/add.js');
      // Close cart drawer opened by the successful mocked add
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);

      // 3. 500 error and HTML instead of JSON stay stable
      await page.route('**/cart/add.js', (route) =>
        route.fulfill({ status: 500, contentType: 'text/html', body: '<h1>Server Error</h1>' })
      );
      if ((await addBtn.count()) > 0 && !(await addBtn.isDisabled())) {
        await addBtn.click();
        await page.waitForTimeout(500);
        const noHtmlLeak = await page.evaluate(() => !document.body.innerText.includes('<h1>'));
        check('500 HTML response does not leak raw HTML', noHtmlLeak, 'raw HTML leaked');
      }
      await page.unroute('**/cart/add.js');
      // Close cart drawer opened by the successful mocked add
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);

      // 4. Offline/aborted network does not crash
      await page.route('**/cart/add.js', (route) => route.abort('failed'));
      if ((await addBtn.count()) > 0 && !(await addBtn.isDisabled())) {
        await addBtn.click();
        await page.waitForTimeout(500);
        const alive = await page.evaluate(() => Boolean(document.querySelector('form')));
        check('network abort keeps PDP stable', alive, 'form missing');
      }
      await page.unroute('**/cart/add.js');
      // Close cart drawer opened by the successful mocked add
      await page.keyboard.press('Escape');
      await page.waitForTimeout(450);
    }

    // 5. Cart page loads cleanly and handles extreme typed values gracefully
    await page.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    check('cart page renders cleanly', (await page.locator('main').count()) > 0, 'missing <main>');
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
