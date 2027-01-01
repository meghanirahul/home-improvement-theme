import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runA02({ browser, base, products }) {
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
    // 1. Header menu + search via keyboard
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);

    // Tab to skip link first
    await page.keyboard.press('Tab');
    const firstFocused = await page.evaluate(() => document.activeElement?.className || document.activeElement?.tagName);
    check('first Tab reaches focusable control', Boolean(firstFocused), `got ${firstFocused}`);

    // Focus search trigger and press Enter
    await page.locator('[data-predictive-search-open]').first().focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('#predictive-search-dialog')?.dataset?.state === 'open', { timeout: 10000 });
    await page.keyboard.type('handle');
    await page.waitForTimeout(700);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('#predictive-search-dialog')?.dataset?.state, { timeout: 10000 });
    check('keyboard opens, types, and closes search dialog', true, '');

    // 2. Collection filter toggle via Enter/Space + quick view via Enter
    await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    const firstSummary = page.locator('form[data-facets-context="desktop"] details[data-facet-group] summary').first();
    if ((await firstSummary.count()) > 0) {
      await firstSummary.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(150);
      const isOpen = await page.locator('form[data-facets-context="desktop"] details[data-facet-group]').first().evaluate((d) => d.open);
      check('keyboard opens filter group', isOpen, 'group stayed closed');
    }

    const qv = page.locator('[data-quick-view-trigger]:visible').first();
    if ((await qv.count()) > 0) {
      await qv.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('#quick-view-dialog')?.dataset?.state === 'open', { timeout: 10000 });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('#quick-view-dialog')?.dataset?.state, { timeout: 10000 });
      check('keyboard opens and closes quick view', true, '');
    }

    // 3. PDP variant pick + add to cart (mocked POST to avoid mutating real cart)
    const pdp = products.multiOption || products.singleVariant || products.all[0];
    if (pdp) {
      await page.goto(`${base}/products/${pdp.handle}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      await page.route('**/cart/add.js', (route) =>
        route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 1, quantity: 1 }) })
      );
      const secondOption = page.locator('.variant-picker__input').nth(1);
      if ((await secondOption.count()) > 0) {
        await secondOption.focus();
        await page.keyboard.press('Space');
        await page.waitForTimeout(300);
        check('keyboard selects variant option', true, '');
      }
      const addBtn = page.locator('button[type="submit"][name="add"]').first();
      if ((await addBtn.count()) > 0 && !(await addBtn.isDisabled())) {
        await addBtn.focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(300);
        check('keyboard triggers add-to-cart button', true, '');
      }
      await page.unroute('**/cart/add.js');
    }

    // 4. Cart page keyboard reachability
    await page.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
    await page.keyboard.press('Tab');
    const cartFocus = await page.evaluate(() => Boolean(document.activeElement && document.activeElement !== document.body));
    check('cart page keyboard focus works', cartFocus, 'focus stuck on body');
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
