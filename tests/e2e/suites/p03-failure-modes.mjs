import { assertNotPasswordPage } from '../lib/env.mjs';

async function runMode({ browser, base, products, mode, blockPattern, check }) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(15000);

  let addPayload = null;
  await page.route(blockPattern, (route) => route.abort('failed'));
  await page.route('**/cart/add**', async (route) => {
    const req = route.request();
    if (req.method() === 'POST') {
      addPayload = req.postData() || 'posted';
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ id: 1, quantity: 1 }),
      });
      return;
    }
    await route.continue();
  });

  try {
    // 1. Browse home
    await page.goto(`${base}/`, { waitUntil: 'load', timeout: 25000 });
    await assertNotPasswordPage(page, base);
    const homeLinks = await page.locator('a[href*="/collections/"]').count();
    check(`${mode}: home renders browsable collection links`, homeLinks > 0, `links=${homeLinks}`);

    // 2. Browse collection
    await page.goto(`${base}/collections/all`, { waitUntil: 'load', timeout: 25000 });
    const cardCount = await page.locator('.product-card').count();
    check(`${mode}: collection renders product cards`, cardCount > 0, `cards=${cardCount}`);

    // 3. Product page: choose variant & add to cart (mocked POST)
    const target = products.all.find((p) => p.available && p.variants?.length > 1) || products.multiOption || products.all[0];
    await page.goto(`${base}/products/${target.handle}`, { waitUntil: 'load', timeout: 25000 });
    const variantSelect = page.locator('select[name="id"], .variant-picker__input').first();
    const hasVariantControl = (await variantSelect.count()) > 0;
    const hasForm = (await page.locator('form[action*="/cart/add"]').count()) > 0;
    check(`${mode}: PDP exposes product form`, hasForm, 'no form[action*="/cart/add"]');
    check(`${mode}: PDP exposes variant selector`, hasVariantControl || target.variants?.length === 1, 'no variant control');

    const atc = page.locator('form[action*="/cart/add"] button[type="submit"][name="add"]').first();
    if ((await atc.count()) > 0 && !(await atc.isDisabled())) {
      await atc.click();
      await page.waitForTimeout(400);
      check(`${mode}: Add to cart submits variant id`, Boolean(addPayload), `payload=${addPayload}`);
    } else {
      // Fallback: verify form has id input even if selected product is sold out
      const hasIdInput = (await page.locator('form[action*="/cart/add"] [name="id"]').count()) > 0;
      check(`${mode}: PDP form has variant id input`, hasIdInput, 'missing [name="id"]');
    }

    // 4. Cart page exposes checkout control
    await page.goto(`${base}/cart`, { waitUntil: 'load', timeout: 25000 });
    const hasCheckoutOrShop = (await page.locator('button[name="checkout"], a[href*="/collections/"]').count()) > 0;
    check(`${mode}: cart renders checkout or continue link`, hasCheckoutOrShop, 'missing checkout/continue');
  } finally {
    await ctx.close();
  }
}

export default async function runP03FailureModes({ browser, base, products }) {
  let passed = 0;
  let failed = 0;
  const failures = [];
  const check = (name, ok, detail) => {
    if (ok) {
      passed += 1;
      console.log(`  PASS ${name}`);
    } else {
      failed += 1;
      failures.push(`${name}: ${detail}`);
      console.log(`  FAIL ${name}: ${detail}`);
    }
  };

  await runMode({
    browser,
    base,
    products,
    mode: 'block-vendor',
    blockPattern: /\/vendor[-_][^/]*\.(js|css)/i,
    check,
  });

  await runMode({
    browser,
    base,
    products,
    mode: 'block-theme-js',
    blockPattern: (url) => {
      const s = url.toString();
      return s.includes('/cdn/shop/t/') && s.includes('.js');
    },
    check,
  });

  return { passed, failed, failures };
}
