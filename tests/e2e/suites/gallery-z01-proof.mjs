/**
 * BATCH-GALLERY Z01/Z02: Captures 390x844 and 1440x900 screenshots for product
 * gallery, zoom, quick view, collection (badges + filters + sort), and home
 * image banner; measures CLS per page and JS bytes before/after interaction.
 */
export default async function run({ browser, base, products, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const check = (name, ok, detail = '') => {
    if (ok) {
      passed++;
      console.log(`  PASS: ${name}${detail ? ` (${detail})` : ''}`);
    } else {
      failed++;
      failures.push(`${name}: ${detail}`);
      console.log(`  FAIL: ${name} -- ${detail}`);
    }
  };

  const measureCls = async (page, url) => {
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(1200);
    return page.evaluate(async () => {
      let total = 0;
      await new Promise((resolve) => {
        try {
          const po = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!entry.hadRecentInput) total += entry.value;
            }
          });
          po.observe({ type: 'layout-shift', buffered: true });
          setTimeout(() => {
            po.disconnect();
            resolve();
          }, 300);
        } catch {
          resolve();
        }
      });
      return Number(total.toFixed(4));
    });
  };

  const multi =
    products.all.find((p) => (p.media || p.images || []).length >= 3) ||
    products.multiOption ||
    products.all[0];

  for (const vp of [
    { width: 390, height: 844, tag: '390' },
    { width: 1440, height: 900, tag: '1440' }
  ]) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();

    try {
      // Home page
      const homeCls = await measureCls(page, `${base}/`);
      await helpers.shot(page, `gallery-home-${vp.tag}`, { fullPage: false });
      check(`home CLS < 0.1 @${vp.tag}`, homeCls < 0.1, `cls=${homeCls}`);

      // Collection page (badges + filters + sort)
      const colCls = await measureCls(page, `${base}/collections/all`);
      await helpers.shot(page, `gallery-collection-${vp.tag}`, { fullPage: false });
      check(`collection CLS < 0.1 @${vp.tag}`, colCls < 0.1, `cls=${colCls}`);

      // Quick view screenshot
      const qvTrigger = page.locator('a[data-quick-view-trigger]:visible').first();
      if ((await qvTrigger.count()) > 0) {
        await qvTrigger.click();
        await page.waitForSelector('#quick-view-dialog dialog[open]', { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(500);
        await helpers.shot(page, `gallery-quickview-${vp.tag}`, { fullPage: false });
        check(`quick view screenshot @${vp.tag}`, (await page.locator('#quick-view-dialog dialog[open]').count()) > 0);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      }

      // Product page (CLS + JS bytes before/after interaction + zoom shot)
      if (multi) {
        const pdpCls = await measureCls(page, `${base}/products/${encodeURIComponent(multi.handle)}`);
        await helpers.shot(page, `gallery-pdp-${vp.tag}`, { fullPage: false });
        check(`product CLS < 0.1 @${vp.tag}`, pdpCls < 0.1, `cls=${pdpCls}`);

        if (vp.tag === '1440') {
          const before = await page.evaluate(() => {
            const entries = performance.getEntriesByType('resource');
            const js = entries.filter((e) => /\.js(\?|$)/.test(e.name) && e.name.includes('/assets/'));
            const totalTransfer = js.reduce((sum, e) => sum + (e.transferSize || e.encodedBodySize || 0), 0);
            const vendors = js.filter((e) => e.name.includes('vendor--')).map((e) => ({
              name: e.name.split('/').pop().split('?')[0],
              bytes: e.transferSize || e.encodedBodySize || 0
            }));
            return { totalTransfer, vendors };
          });
          console.log(`  INFO: PDP JS before zoom interaction: ${JSON.stringify(before)}`);
          const pswpLoadedBefore = before.vendors.some((v) => v.name.includes('photoswipe'));
          check('PhotoSwipe core NOT loaded before zoom open', !pswpLoadedBefore, JSON.stringify(before.vendors));

          const zoomBtn = page.locator('.product-gallery__slide.is-active [data-gallery-zoom]').first();
          if ((await zoomBtn.count()) > 0) {
            await zoomBtn.click();
            await page.waitForSelector('.pswp--open', { timeout: 5000 }).catch(() => {});
            await page.waitForTimeout(500);
            await helpers.shot(page, `gallery-zoom-${vp.tag}`, { fullPage: false });
            const after = await page.evaluate(() => {
              const entries = performance.getEntriesByType('resource');
              const vendors = entries
                .filter((e) => e.name.includes('vendor--'))
                .map((e) => ({
                  name: e.name.split('/').pop().split('?')[0],
                  bytes: e.transferSize || e.encodedBodySize || 0
                }));
              return vendors;
            });
            console.log(`  INFO: PDP vendor files after zoom interaction: ${JSON.stringify(after)}`);
            check(
              'PhotoSwipe loaded on zoom open',
              after.some((v) => v.name.includes('vendor--photoswipe.js')),
              JSON.stringify(after)
            );
            await page.keyboard.press('Escape');
            await page.waitForTimeout(300);
          }
        }
      }
    } finally {
      await context.close();
    }
  }

  return { passed, failed, failures };
}
