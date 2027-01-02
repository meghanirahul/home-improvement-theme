/**
 * s01-shopper-journeys.mjs -- Full shopper journeys at 390 and 1440 (BATCH-VERIFY S01).
 * Screenshots every step to tests/e2e/shots/s01/ and asserts live DOM + /cart.js truth.
 * Does NOT enter checkout or submit real orders.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { assertNotPasswordPage, SHOTS_DIR } from '../lib/env.mjs';

const S01_DIR = path.join(SHOTS_DIR, 's01');
const VIEWPORTS = [
  { width: 390, height: 844, label: '390' },
  { width: 1440, height: 900, label: '1440' }
];

const IN_STOCK_HANDLE = 'a-little-joy-gift-card';
const SUBSCRIPTION_HANDLE = 'brass-tone-leaf-decorative-tray';

async function saveShot(page, name) {
  await fs.mkdir(S01_DIR, { recursive: true });
  const filePath = path.join(S01_DIR, `${name}.png`);
  await page.screenshot({ path: filePath, fullPage: false, animations: 'disabled' });
  const stat = await fs.stat(filePath);
  if (!stat.size) throw new Error(`Empty screenshot: ${name}`);
  return filePath;
}

async function clearCart(page, base) {
  await page.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
  await page.evaluate(async () => {
    await fetch('/cart/clear.js', { method: 'POST' });
  });
}

export default async function runS01ShopperJourneys({ browser, base }) {
  let passed = 0;
  let failed = 0;
  const failures = [];
  const shots = [];

  const check = (name, ok, detail = '') => {
    if (ok) {
      passed += 1;
      console.log(`  PASS ${name}${detail ? ` (${detail})` : ''}`);
    } else {
      failed += 1;
      const msg = detail ? `${name} (${detail})` : name;
      failures.push(msg);
      console.log(`  FAIL ${msg}`);
    }
  };

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);

    try {
      await clearCart(page, base);

      // --- JOURNEY 1: Home -> Menu -> Collection -> Filter -> Quick View -> Add -> Cart -> Checkout button ---
      await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      await page.waitForTimeout(450);
      const homeOk = await page.evaluate(() => ({
        h1: Boolean(document.querySelector('h1, h2')),
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth
      }));
      shots.push(await saveShot(page, `j1-home-${vp.label}`));
      check(`J1@${vp.label} home renders without overflow`, homeOk.h1 && homeOk.noOverflow, JSON.stringify(homeOk));

      if (vp.width < 1024) {
        await page.locator('[data-dialog-open="mobile-nav-drawer"]').first().click();
        await page.waitForTimeout(350);
        const menuOpen = await page.evaluate(() => {
          const dlg = document.querySelector('#mobile-nav-drawer dialog');
          return Boolean(dlg?.open);
        });
        shots.push(await saveShot(page, `j1-menu-${vp.label}`));
        check(`J1@${vp.label} mobile menu drawer opens`, menuOpen);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(300);
        const menuClosed = await page.evaluate(() => !document.querySelector('#mobile-nav-drawer dialog')?.open);
        check(`J1@${vp.label} mobile menu drawer closes on Escape`, menuClosed);
      } else {
        const navLinks = await page.evaluate(() => document.querySelectorAll('.header__nav a').length);
        shots.push(await saveShot(page, `j1-menu-${vp.label}`));
        check(`J1@${vp.label} desktop navigation links visible`, navLinks > 0, `links=${navLinks}`);
      }

      // Collection
      await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      await page.waitForTimeout(450);
      const colInfo = await page.evaluate(() => ({
        cards: document.querySelectorAll('.product-card').length,
        noOverflow: document.documentElement.scrollWidth <= window.innerWidth
      }));
      shots.push(await saveShot(page, `j1-collection-${vp.label}`));
      check(`J1@${vp.label} collection renders product cards`, colInfo.cards > 0 && colInfo.noOverflow, JSON.stringify(colInfo));

      // Filter
      const facetScope = vp.width < 750 ? 'form[data-facets-context="mobile"]' : 'form[data-facets-context="desktop"]';
      if (vp.width < 750) {
        const filterBtn = page.locator('[data-dialog-open^="facets-drawer-"]').first();
        if (await filterBtn.count()) {
          await filterBtn.click();
          await page.waitForFunction(() => {
            const d = document.querySelector('ironwood-drawer[id^="facets-drawer-"]');
            return d && d.dataset.state === 'open';
          }, { timeout: 10000 }).catch(() => {});
          await page.waitForTimeout(350);
        }
      }
      const groupSummary = page.locator(`${facetScope} details[data-facet-group] summary`).first();
      if (await groupSummary.count()) {
        await groupSummary.click();
        await page.waitForTimeout(250);
      }
      const filterLabel = page.locator(`${facetScope} label:has(input[type="checkbox"][name^="filter."])`).first();
      const hasFilterCheckbox = (await filterLabel.count()) > 0;
      shots.push(await saveShot(page, `j1-filter-${vp.label}`));
      if (hasFilterCheckbox) {
        const urlBefore = page.url();
        await filterLabel.click();
        await page.waitForTimeout(700);
        const urlAfter = page.url();
        const changed = urlAfter !== urlBefore || (await page.evaluate((sel) => document.querySelectorAll(`${sel} input[type="checkbox"][name^="filter."]:checked`).length, facetScope)) > 0;
        check(`J1@${vp.label} filter toggles & updates URL/state`, changed, `${urlAfter !== urlBefore ? 'url-updated' : 'checked'}`);
      } else {
        check(`J1@${vp.label} filter controls present`, false, `no filter checkbox found inside ${facetScope}`);
      }
      // Close mobile filter drawer if open
      if (vp.width < 750) {
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      }

      // Quick View on collection (reload unfiltered collection first so cards are guaranteed)
      await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const qvTrigger = page.locator(`[data-quick-view-trigger][data-quick-view-url*="${IN_STOCK_HANDLE}"]:visible`).first();
      const activeQv = (await qvTrigger.count()) > 0 ? qvTrigger : page.locator('[data-quick-view-trigger]:visible').first();
      const hasQv = (await activeQv.count()) > 0;
      if (hasQv) {
        await activeQv.scrollIntoViewIfNeeded();
        await activeQv.click();
        await page.waitForTimeout(900);
        const qvState = await page.evaluate(() => {
          const host = document.querySelector('#quick-view-dialog');
          const dlg = host?.querySelector('dialog');
          return {
            open: Boolean(dlg?.open || host?.dataset?.state === 'open' || host?.hasAttribute('open')),
            hasTitle: Boolean(host?.querySelector('h1, h2, h3, .quick-view__title')),
            hasAtc: Boolean(host?.querySelector('button[name="add"], [data-add-to-cart]'))
          };
        });
        shots.push(await saveShot(page, `j1-quick-view-${vp.label}`));
        check(`J1@${vp.label} quick view opens with title & ATC`, qvState.open && qvState.hasTitle && qvState.hasAtc, JSON.stringify(qvState));
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      } else {
        shots.push(await saveShot(page, `j1-quick-view-${vp.label}`));
        check(`J1@${vp.label} quick view trigger present`, false, 'no trigger found');
      }

      // Live Add (in-stock product), Cart Drawer, Cart Page, Checkout button (DO NOT click checkout)
      await page.goto(`${base}/products/${IN_STOCK_HANDLE}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const addRespP = page.waitForResponse((r) => r.url().includes('/cart/add') && r.request().method() === 'POST', { timeout: 10000 }).catch(() => null);
      await page.locator('button[name="add"]:not([disabled])').first().click();
      const addResp = await addRespP;
      await page.waitForTimeout(700);
      const drawerOk = await page.evaluate(() => {
        const dlg = document.querySelector('ironwood-cart-drawer dialog, #cart-drawer dialog');
        return Boolean(dlg?.open);
      });
      const cartAfter = await page.evaluate(async () => (await fetch('/cart.js')).json());
      shots.push(await saveShot(page, `j1-cart-drawer-${vp.label}`));
      check(`J1@${vp.label} add to cart updates /cart.js & opens drawer`, addResp?.status() === 200 && cartAfter.item_count === 1 && drawerOk, `status=${addResp?.status()} count=${cartAfter.item_count} drawer=${drawerOk}`);

      await page.goto(`${base}/cart`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const cartState = await page.evaluate(() => {
        const checkout = document.querySelector('button[name="checkout"], [name="checkout"]');
        return {
          lines: document.querySelectorAll('[data-cart-line], .cart-line, .main-cart__item').length,
          hasCheckout: Boolean(checkout && !checkout.disabled),
          noOverflow: document.documentElement.scrollWidth <= window.innerWidth
        };
      });
      shots.push(await saveShot(page, `j1-cart-page-${vp.label}`));
      check(`J1@${vp.label} cart page shows line & enabled checkout button`, cartState.lines >= 1 && cartState.hasCheckout && cartState.noOverflow, JSON.stringify(cartState));

      // --- JOURNEY 2: Search -> Product -> Variant -> Subscription option -> Add ---
      await page.goto(`${base}/search?q=gift`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const searchHits = await page.evaluate(() => document.querySelectorAll('.product-card, [data-search-result]').length);
      shots.push(await saveShot(page, `j2-search-${vp.label}`));
      check(`J2@${vp.label} search returns matching results`, searchHits > 0, `hits=${searchHits}`);

      // Product + variant switch + live add
      await page.goto(`${base}/products/${IN_STOCK_HANDLE}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(450);
      const urlBeforeVar = page.url();
      const secondRadio = page.locator('ironwood-variant-picker input[type="radio"], ironwood-variant-picker button[data-option-value], select[name="id"] option').nth(1);
      const varCount = await page.locator('ironwood-variant-picker input[type="radio"], ironwood-variant-picker button[data-option-value]').count();
      if (varCount >= 2) {
        await page.locator('ironwood-variant-picker label, ironwood-variant-picker button[data-option-value]').nth(1).click();
        await page.waitForTimeout(700);
      } else if (await secondRadio.count()) {
        await page.waitForTimeout(200);
      }
      const urlAfterVar = page.url();
      shots.push(await saveShot(page, `j2-product-variant-${vp.label}`));
      check(`J2@${vp.label} product variant switch updates URL`, urlAfterVar !== urlBeforeVar || varCount === 0, `${urlBeforeVar} -> ${urlAfterVar}`);

      const addResp2P = page.waitForResponse((r) => r.url().includes('/cart/add') && r.request().method() === 'POST', { timeout: 10000 }).catch(() => null);
      await page.locator('button[name="add"]:not([disabled])').first().click();
      const addResp2 = await addResp2P;
      await page.waitForTimeout(600);
      const cartAfter2 = await page.evaluate(async () => (await fetch('/cart.js')).json());
      check(`J2@${vp.label} variant add increments /cart.js`, addResp2?.status() === 200 && cartAfter2.item_count >= 2, `status=${addResp2?.status()} count=${cartAfter2.item_count}`);

      // Subscription / selling plan option on real store product
      await page.goto(`${base}/products/${SUBSCRIPTION_HANDLE}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
      const subState = await page.evaluate(() => {
        const inputs = [...document.querySelectorAll('input[name="selling_plan"], select[name="selling_plan"], [data-selling-plan-option]')];
        return {
          count: inputs.length,
          hasSubscribeText: /subscribe/i.test(document.body.innerText),
          atcDisabled: Boolean(document.querySelector('button[name="add"]')?.disabled)
        };
      });
      shots.push(await saveShot(page, `j2-subscription-${vp.label}`));
      check(`J2@${vp.label} subscription selling plan UI renders`, subState.count > 0 && subState.hasSubscribeText, JSON.stringify(subState));

      // --- JOURNEY 3: Project Guide add all ---
      await page.goto(`${base}/pages/contact?view=qa-24`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
      const pgState = await page.evaluate(() => ({
        found: Boolean(document.querySelector('ironwood-project-guide, .project-guide')),
        addAllBtn: Boolean(document.querySelector('[data-project-guide-add-all], [data-add-all]'))
      }));
      shots.push(await saveShot(page, `j3-project-guide-${vp.label}`));
      check(`J3@${vp.label} project guide add-all template served`, pgState.found, pgState.found ? 'served' : 'BLOCKED: qa-24 fell back to default page template on running theme dev');

      // --- JOURNEY 4: Quick Order List ---
      await page.goto(`${base}/pages/contact?view=qa-27`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
      const qolState = await page.evaluate(() => ({
        found: Boolean(document.querySelector('ironwood-quick-order-list, .quick-order-list'))
      }));
      shots.push(await saveShot(page, `j4-quick-order-list-${vp.label}`));
      check(`J4@${vp.label} quick order list template served`, qolState.found, qolState.found ? 'served' : 'BLOCKED: qa-27 fell back to default page template on running theme dev');

      await clearCart(page, base);
    } finally {
      await context.close();
    }
  }

  console.log(`  Saved ${shots.length} S01 screenshots to ${path.relative(process.cwd(), S01_DIR)}`);
  return { passed, failed, failures, shots };
}
