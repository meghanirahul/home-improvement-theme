import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { BASE, SHOTS_DIR, ensureServer, assertNotPasswordPage } from './lib/env.mjs';
import { discoverProducts } from './lib/products.mjs';

const MODE = (process.argv[2] || 'check').toLowerCase(); // 'before' | 'after' | 'check'
const SAVE_SHOTS = MODE === 'before' || MODE === 'after';
const SHOT_SUBDIR = MODE === 'before' ? 'mobile-before' : MODE === 'after' ? 'mobile-after' : null;
const OUT_DIR = SHOT_SUBDIR ? path.join(SHOTS_DIR, SHOT_SUBDIR) : null;
const EVIDENCE_DIR = path.resolve(import.meta.dirname, '..', '..', 'docs', 'qa-evidence');
const ONLY_BROWSER = process.env.ONLY_BROWSER ? process.env.ONLY_BROWSER.toLowerCase() : null;

async function launch(name) {
  if (name === 'webkit') {
    return { browser: await webkit.launch({ headless: true }), channel: 'webkit' };
  }
  for (const channel of ['msedge', 'chrome']) {
    try {
      return { browser: await chromium.launch({ channel, headless: true }), channel };
    } catch {
      // try next
    }
  }
  throw new Error('Could not launch msedge or chrome');
}

async function waitReady(page) {
  await page.evaluate(async () => {
    const imgs = [...document.querySelectorAll('img')].slice(0, 20);
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((r) => {
              img.addEventListener('load', r, { once: true });
              img.addEventListener('error', r, { once: true });
              setTimeout(r, 1800);
            })
      )
    );
  });
  await page.waitForTimeout(250);
}

async function auditSurface(page, name, { isOverlay = false, isCollection = false } = {}) {
  return page.evaluate(
    ({ surface, overlay, collection }) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const overflowX = Math.max(0, document.documentElement.scrollWidth - vw);

      const isVisible = (el) => {
        if (!el || el.nodeType !== 1) return false;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return false;
        let n = el;
        while (n && n.nodeType === 1) {
          const cs = getComputedStyle(n);
          if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) <= 0.01) {
            return false;
          }
          n = n.parentElement;
        }
        return true;
      };

      const labelOf = (el) => {
        const cls =
          typeof el.className === 'string' && el.className.trim()
            ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.')
            : '';
        const txt = (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 28);
        return `${el.tagName.toLowerCase()}${el.id ? '#' + el.id : ''}${cls}${txt ? `["${txt}"]` : ''}`;
      };

      // Scope to open dialog/drawer if auditing an overlay
      let scope = document;
      if (overlay) {
        const openDlg = [...document.querySelectorAll('dialog[open]')].pop();
        if (openDlg) scope = openDlg;
      }

      // 1. Touch targets under 44x44
      const interactive = [...scope.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"]')];
      const targetsUnder44 = [];
      const inlineLinksUnder24 = [];
      for (const el of interactive) {
        if (!isVisible(el)) continue;
        if (el.disabled) continue;
        if (el.closest('[hidden], .visually-hidden, .sr-only, .skip-link')) continue;
        const r = el.getBoundingClientRect();
        // Skip hidden radio/checkbox inputs that use a visible label proxy
        if (el.tagName === 'INPUT' && (el.type === 'radio' || el.type === 'checkbox') && r.width <= 2 && r.height <= 2) {
          continue;
        }
        const cs = getComputedStyle(el);
        const isInlineText =
          el.tagName === 'A' &&
          cs.display === 'inline' &&
          !el.classList.contains('btn') &&
          !el.closest('header, nav, .site-header, .header');
        if (isInlineText) {
          if (r.height < 23.5) {
            inlineLinksUnder24.push({ el: labelOf(el), w: Math.round(r.width), h: Math.round(r.height) });
          }
          continue;
        }
        if (r.width < 43.5 || r.height < 43.5) {
          targetsUnder44.push({ el: labelOf(el), w: Math.round(r.width), h: Math.round(r.height) });
        }
      }

      // 2. Text under 12px
      const textUnder12 = [];
      const seenTextEls = new Set();
      const walker = document.createTreeWalker(scope === document ? document.body : scope, NodeFilter.SHOW_TEXT);
      let node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || !node.nodeValue.trim()) continue;
        const el = node.parentElement;
        if (!el || seenTextEls.has(el)) continue;
        if (el.closest('.visually-hidden, .sr-only, script, style, noscript, svg, template')) continue;
        if (!isVisible(el)) continue;
        const fsPx = parseFloat(getComputedStyle(el).fontSize);
        if (fsPx < 11.95) {
          seenTextEls.add(el);
          textUnder12.push({
            el: labelOf(el),
            fontSize: Math.round(fsPx * 10) / 10,
            text: node.nodeValue.trim().slice(0, 24)
          });
        }
      }

      // 3. Inputs under 16px
      const inputsUnder16 = [];
      const inputs = [...scope.querySelectorAll('input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="submit"]):not([type="button"]), select, textarea')];
      for (const el of inputs) {
        if (!isVisible(el)) continue;
        const fsPx = parseFloat(getComputedStyle(el).fontSize);
        if (fsPx < 15.95) {
          inputsUnder16.push({
            el: labelOf(el),
            type: el.getAttribute('type') || el.tagName.toLowerCase(),
            fontSize: Math.round(fsPx * 10) / 10,
            h: Math.round(el.getBoundingClientRect().height)
          });
        }
      }

      // 4. Section padding over 40px (only meaningful on full pages, not overlays)
      const sectionPaddingOver40 = [];
      if (!overlay && surface !== 'footer') {
        const secs = [...document.querySelectorAll('main .shopify-section')];
        for (const sec of secs) {
          const targets = [sec, ...sec.children].slice(0, 2);
          for (const t of targets) {
            if (!isVisible(t)) continue;
            const cs = getComputedStyle(t);
            const pt = parseFloat(cs.paddingTop) || 0;
            const pb = parseFloat(cs.paddingBottom) || 0;
            if (pt > 40.5 || pb > 40.5) {
              sectionPaddingOver40.push({
                el: labelOf(t),
                pt: Math.round(pt),
                pb: Math.round(pb)
              });
              break;
            }
          }
        }
      }

      // 5. Header height
      const headerEl =
        document.querySelector('.site-header') ||
        document.querySelector('header.header') ||
        document.querySelector('.shopify-section-group-header-group header') ||
        document.querySelector('header');
      const headerHeight = headerEl && isVisible(headerEl) ? Math.round(headerEl.getBoundingClientRect().height) : 0;
      const announcementEl = document.querySelector('.announcement-bar, .shopify-section-group-header-group [class*="announcement"]');
      const announcementHeight = announcementEl && isVisible(announcementEl) ? Math.round(announcementEl.getBoundingClientRect().height) : 0;

      // 6. Collection first product visible without scroll
      let firstProduct = null;
      if (collection) {
        const card = document.querySelector('.product-card, [data-product-card], .collection__grid > li, .collection__grid > div');
        if (card) {
          const r = card.getBoundingClientRect();
          firstProduct = {
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            height: Math.round(r.height),
            vw,
            vh,
            topVisibleNoScroll: r.top < vh && r.top >= 0,
            fullCardVisibleNoScroll: r.top >= 0 && r.bottom <= vh,
            pctVisible: r.top >= vh ? 0 : Math.round((Math.min(vh, r.bottom) - Math.max(0, r.top)) / Math.max(1, r.height) * 100)
          };
        } else {
          firstProduct = { found: false };
        }
      }

      return {
        surface,
        vw,
        vh,
        overflowX,
        targetsUnder44Count: targetsUnder44.length,
        targetsUnder44Sample: targetsUnder44.slice(0, 8),
        inlineLinksUnder24Count: inlineLinksUnder24.length,
        textUnder12Count: textUnder12.length,
        textUnder12Sample: textUnder12.slice(0, 8),
        inputsUnder16Count: inputsUnder16.length,
        inputsUnder16Sample: inputsUnder16.slice(0, 8),
        sectionPaddingOver40Count: sectionPaddingOver40.length,
        sectionPaddingOver40Sample: sectionPaddingOver40.slice(0, 8),
        headerHeight,
        announcementHeight,
        firstProduct
      };
    },
    { surface: name, overlay: isOverlay, collection: isCollection }
  );
}

async function saveShot(page, name, fullPage = false) {
  if (!OUT_DIR) return null;
  await fs.mkdir(OUT_DIR, { recursive: true });
  const file = path.join(OUT_DIR, `${name}.png`);
  await page.screenshot({ path: file, fullPage, animations: 'disabled' });
  return path.relative(path.resolve(import.meta.dirname, '..', '..'), file).replace(/\\/g, '/');
}

async function clearCart(page) {
  await page.evaluate(async () => {
    await fetch('/cart/clear.js', { method: 'POST', headers: { Accept: 'application/json' } });
  });
}

async function addOneItem(page, variantId) {
  return page.evaluate(async (id) => {
    const res = await fetch('/cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ id, quantity: 1 })
    });
    return res.ok;
  }, variantId);
}

async function runForBrowser(browserName, products) {
  const { browser, channel } = await launch(browserName);
  const pdpProduct = products.multiOption || products.all[0];
  const pdpPath = pdpProduct ? `/products/${pdpProduct.handle}` : '/collections/all';
  const availVariant =
    products.all.flatMap((p) => p.variants || []).find((v) => v.available) ||
    pdpProduct?.variants?.[0] ||
    null;

  const report = { browser: browserName, channel, viewports: {} };

  try {
    const viewports = [
      { label: '390x844', width: 390, height: 844, isMobile: true, hasTouch: true, takeShots: SAVE_SHOTS },
      { label: '360x740', width: 360, height: 740, isMobile: true, hasTouch: true, takeShots: false }
    ];
    if (SAVE_SHOTS && browserName === 'chromium') {
      viewports.push({ label: '1440x900', width: 1440, height: 900, isMobile: false, hasTouch: false, takeShots: true, desktopOnly: true });
    }

    for (const vp of viewports) {
      const ctx = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        hasTouch: vp.hasTouch
      });
      const page = await ctx.newPage();
      page.setDefaultTimeout(15000);
      const vpResults = {};

      try {
        if (vp.desktopOnly) {
          // Capture 1440 BEFORE/AFTER comparison shots only
          for (const [label, urlPath] of [
            ['home', '/'],
            ['collection', '/collections/all'],
            ['product', pdpPath],
            ['cart-empty', '/cart'],
            ['search', '/search?q=a']
          ]) {
            await page.goto(`${BASE}${urlPath}`, { waitUntil: 'domcontentloaded' });
            await assertNotPasswordPage(page, BASE);
            await waitReady(page);
            await saveShot(page, `${label}-1440`, true);
          }
          // Filled cart drawer 1440
          if (availVariant) {
            await addOneItem(page, availVariant.id);
            await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
            await waitReady(page);
            const cartBtn = page.locator('.header__cart').first();
            if (await cartBtn.isVisible()) {
              await cartBtn.click();
              await page.waitForTimeout(450);
              await saveShot(page, 'cart-filled-1440', false);
              await page.keyboard.press('Escape');
              await page.waitForTimeout(200);
            }
            await clearCart(page);
          }
          // Quick view 1440
          await page.goto(`${BASE}/collections/all`, { waitUntil: 'domcontentloaded' });
          await waitReady(page);
          const qvBtn = page.locator('[data-quick-view-trigger]:visible').first();
          if (await qvBtn.count()) {
            await qvBtn.scrollIntoViewIfNeeded();
            await qvBtn.click();
            await page.waitForTimeout(700);
            await saveShot(page, 'quick-view-1440', false);
          }
          continue;
        }

        // Start clean
        await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, BASE);
        await clearCart(page);

        // 1. HOME
        await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
        await waitReady(page);
        vpResults.home = await auditSurface(page, 'home');
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'home-390', true);
          await saveShot(page, 'home-fold-390', false);
        }

        // 10. FOOTER (on home)
        await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
        await page.waitForTimeout(300);
        vpResults.footer = await auditSurface(page, 'footer');
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'footer-390', false);
        }
        await page.evaluate(() => window.scrollTo(0, 0));

        // 7. MENU
        const menuBtn = page.locator('[data-dialog-open="mobile-nav-drawer"]').first();
        if (await menuBtn.isVisible()) {
          await menuBtn.click();
          await page.waitForTimeout(400);
          vpResults.menu = await auditSurface(page, 'menu', { isOverlay: true });
          if (vp.takeShots && browserName === 'chromium') {
            await saveShot(page, 'menu-390', false);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        } else {
          vpResults.menu = { error: 'menu trigger not visible' };
        }

        // 6. SEARCH overlay + page
        const searchBtn = page.locator('[data-predictive-search-open]').first();
        if (await searchBtn.isVisible()) {
          await searchBtn.click();
          await page.waitForTimeout(400);
          vpResults.searchOverlay = await auditSurface(page, 'search-overlay', { isOverlay: true });
          if (vp.takeShots && browserName === 'chromium') {
            await saveShot(page, 'search-overlay-390', false);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        }
        await page.goto(`${BASE}/search?q=a`, { waitUntil: 'domcontentloaded' });
        await waitReady(page);
        vpResults.search = await auditSurface(page, 'search');
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'search-390', true);
        }

        // 2. COLLECTION
        await page.goto(`${BASE}/collections/all`, { waitUntil: 'domcontentloaded' });
        await waitReady(page);
        vpResults.collection = await auditSurface(page, 'collection', { isCollection: true });
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'collection-390', true);
          await saveShot(page, 'collection-fold-390', false);
        }

        // 8. FILTERS
        const filterBtn = page.locator('[data-dialog-open^="facets-drawer-"]').first();
        if (await filterBtn.isVisible()) {
          await filterBtn.click();
          await page.waitForTimeout(400);
          vpResults.filters = await auditSurface(page, 'filters', { isOverlay: true });
          if (vp.takeShots && browserName === 'chromium') {
            await saveShot(page, 'filters-390', false);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        } else {
          vpResults.filters = { error: 'filter trigger not visible' };
        }

        // 9. QUICK VIEW
        const qvBtn = page.locator('[data-quick-view-trigger]:visible').first();
        if (await qvBtn.count()) {
          await qvBtn.scrollIntoViewIfNeeded();
          await qvBtn.click();
          await page.waitForSelector('dialog[open] .quick-view-dialog__panel', { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(450);
          vpResults['quick-view'] = await auditSurface(page, 'quick-view', { isOverlay: true });
          if (vp.takeShots && browserName === 'chromium') {
            await saveShot(page, 'quick-view-390', false);
          }
          await page.keyboard.press('Escape');
          await page.waitForTimeout(250);
        } else {
          vpResults['quick-view'] = { error: 'quick-view trigger not found' };
        }

        // 3. PRODUCT
        await page.goto(`${BASE}${pdpPath}`, { waitUntil: 'domcontentloaded' });
        await waitReady(page);
        vpResults.product = await auditSurface(page, 'product');
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'product-390', true);
          await saveShot(page, 'product-fold-390', false);
        }

        // 4. CART EMPTY
        await page.goto(`${BASE}/cart`, { waitUntil: 'domcontentloaded' });
        await waitReady(page);
        vpResults['cart-empty'] = await auditSurface(page, 'cart-empty');
        if (vp.takeShots && browserName === 'chromium') {
          await saveShot(page, 'cart-empty-390', true);
        }

        // 5. CART FILLED (page + drawer)
        if (availVariant) {
          await addOneItem(page, availVariant.id);
          await page.goto(`${BASE}/cart`, { waitUntil: 'domcontentloaded' });
          await waitReady(page);
          vpResults['cart-filled'] = await auditSurface(page, 'cart-filled');
          if (vp.takeShots && browserName === 'chromium') {
            await saveShot(page, 'cart-filled-390', true);
          }
          await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
          await waitReady(page);
          const cartBtn = page.locator('.header__cart').first();
          if (await cartBtn.isVisible()) {
            await cartBtn.click();
            await page.waitForTimeout(450);
            vpResults['cart-drawer-filled'] = await auditSurface(page, 'cart-drawer-filled', { isOverlay: true });
            if (vp.takeShots && browserName === 'chromium') {
              await saveShot(page, 'cart-drawer-filled-390', false);
            }
            await page.keyboard.press('Escape');
            await page.waitForTimeout(200);
          }
          await clearCart(page);
        }

        report.viewports[vp.label] = vpResults;
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }

  return report;
}

function summarize(allReports) {
  const rows = [];
  for (const r of allReports) {
    for (const [vp, surfaces] of Object.entries(r.viewports)) {
      for (const [s, m] of Object.entries(surfaces)) {
        if (!m || m.error) {
          rows.push(`${r.browser} ${vp} ${s}: ERROR ${m?.error || 'missing'}`);
          continue;
        }
        const fp = m.firstProduct ? ` fp=${m.firstProduct.topVisibleNoScroll}(top=${m.firstProduct.top},vis=${m.firstProduct.pctVisible}%)` : '';
        rows.push(
          `${r.browser} ${vp} ${s}: ovX=${m.overflowX} t<44=${m.targetsUnder44Count} txt<12=${m.textUnder12Count} inp<16=${m.inputsUnder16Count} pad>40=${m.sectionPaddingOver40Count} hdr=${m.headerHeight} ann=${m.announcementHeight}${fp}`
        );
      }
    }
  }
  return rows.join('\n');
}

async function main() {
  await ensureServer(BASE);
  const products = await discoverProducts(BASE);
  const browsers = ONLY_BROWSER ? [ONLY_BROWSER] : ['chromium', 'webkit'];
  const results = [];
  for (const b of browsers) {
    console.log(`[mobile-audit] mode=${MODE} browser=${b} ...`);
    const r = await runForBrowser(b, products);
    results.push(r);
  }
  console.log('\n=== MOBILE AUDIT SUMMARY ===');
  console.log(summarize(results));

  if (MODE === 'before' || MODE === 'after') {
    await fs.mkdir(EVIDENCE_DIR, { recursive: true });
    const outFile = path.join(EVIDENCE_DIR, `mobile-audit-${MODE}.json`);
    await fs.writeFile(outFile, JSON.stringify({ mode: MODE, generatedAt: new Date().toISOString(), base: BASE, results }, null, 2), 'utf8');
    console.log(`\nSaved JSON: ${outFile}`);
    if (OUT_DIR) console.log(`Saved shots: ${OUT_DIR}`);
  }
}

main().catch((err) => {
  console.error(`[mobile-audit] ERROR: ${err.message}`);
  process.exit(1);
});
