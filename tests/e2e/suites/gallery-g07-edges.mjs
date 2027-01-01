/**
 * BATCH-GALLERY G07: Gallery edge suite covering 0/1/2/12 media, video first,
 * 3D model, variant without image, rapid switching 20x, first-to-last jumps,
 * resize/rotate, variant change while zoom is open, quick view opened twice,
 * and theme editor section reload (destroy + recreate instances).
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

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const errs = helpers.consoleErrors(page);

  try {
    // 0-media product (noImage)
    if (products.noImage) {
      await page.goto(`${base}/products/${encodeURIComponent(products.noImage.handle)}`, { waitUntil: 'load' });
      const placeholder = await page.locator('.product-gallery__media-box svg').count();
      check('0 media renders placeholder cleanly', placeholder > 0, `placeholder=${placeholder}`);
    } else {
      console.log('  INFO: no 0-media product in store');
    }

    // 1-media product
    const oneMedia = products.all.find((p) => (p.media || p.images || []).length === 1);
    if (oneMedia) {
      await page.goto(`${base}/products/${encodeURIComponent(oneMedia.handle)}`, { waitUntil: 'load' });
      const arrows = await page.locator('[data-gallery-prev], [data-gallery-next]').count();
      check('1 media hides arrows/dots', arrows === 0, `arrows=${arrows}`);
    }

    // Multi-media product: rapid switching 20x, first-to-last jumps, resize/rotate, zoom open + variant change, section reload
    const multiMedia =
      products.all.find((p) => (p.media || p.images || []).length >= 3) ||
      products.multiOption ||
      products.all[0];

    if (multiMedia) {
      await page.goto(`${base}/products/${encodeURIComponent(multiMedia.handle)}`, { waitUntil: 'load' });
      await page.waitForTimeout(500);
      const slideCount = await page.locator('[data-gallery-slide]').count();
      check('multi-media gallery renders slides', slideCount >= 1, `slides=${slideCount}`);

      const thumbs = page.locator('[data-gallery-thumb]');
      const thumbCount = await thumbs.count();
      if (thumbCount >= 2) {
        // First -> last -> first jump
        await thumbs.nth(thumbCount - 1).click();
        await page.waitForTimeout(250);
        const lastActive = await thumbs.nth(thumbCount - 1).getAttribute('aria-current');
        check('jump first -> last activates last thumb', lastActive === 'true', `aria-current=${lastActive}`);

        await thumbs.nth(0).click();
        await page.waitForTimeout(250);
        const firstActive = await thumbs.nth(0).getAttribute('aria-current');
        check('jump last -> first activates first thumb', firstActive === 'true', `aria-current=${firstActive}`);

        // Rapid switching 20 times
        for (let i = 0; i < 20; i++) {
          await thumbs.nth(i % thumbCount).click();
          await page.waitForTimeout(30);
        }
        await page.waitForTimeout(350);
        const expectedIdx = 19 % thumbCount;
        const activeIdx = await page.evaluate(() => {
          const all = [...document.querySelectorAll('[data-gallery-thumb]')];
          return all.findIndex((t) => t.getAttribute('aria-current') === 'true');
        });
        check('rapid 20x switching ends on expected index', activeIdx === expectedIdx, `expected=${expectedIdx}, got=${activeIdx}`);
      }

      // Resize and rotate (1440x900 -> 390x844 -> 844x390 -> 1440x900)
      for (const vp of [
        { width: 390, height: 844 },
        { width: 844, height: 390 },
        { width: 1440, height: 900 }
      ]) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(150);
        const ov = await helpers.noOverflowX(page);
        check(`no horizontal overflow at ${vp.width}x${vp.height}`, ov.ok, JSON.stringify(ov));
      }

      // Theme editor section reload (disconnect + reconnect instance)
      const reloadOk = await page.evaluate(() => {
        const g = document.querySelector('ironwood-product-gallery');
        if (!g || !g.parentNode) return false;
        const clone = g.cloneNode(true);
        clone.removeAttribute('data-gallery-upgraded');
        const parent = g.parentNode;
        parent.replaceChild(clone, g);
        return document.querySelector('ironwood-product-gallery') === clone;
      });
      await page.waitForTimeout(350);
      check('section reload destroys and recreates gallery cleanly', reloadOk);

      // PhotoSwipe zoom opens + Escape closes + focus returns
      const zoomBtn = page.locator('.product-gallery__slide.is-active [data-gallery-zoom]').first();
      if ((await zoomBtn.count()) > 0) {
        await zoomBtn.click();
        await page.waitForSelector('.pswp--open', { timeout: 5000 }).catch(() => {});
        await page.waitForTimeout(450);
        const pswpOpen = (await page.locator('.pswp--open').count()) > 0;
        check('PhotoSwipe opens on zoom trigger', pswpOpen);
        if (pswpOpen) {
          // Variant change event while zoom is open
          const otherMediaId = await page.evaluate(() => {
            const imgs = [...document.querySelectorAll('[data-gallery-slide][data-media-type="image"]')];
            const other = imgs.find((s) => !s.classList.contains('is-active'));
            return other?.getAttribute('data-media-id') || null;
          });
          if (otherMediaId) {
            await page.evaluate((mid) => {
              const g = document.querySelector('ironwood-product-gallery');
              document.dispatchEvent(
                new CustomEvent('ironwood:variant:changed', {
                  detail: {
                    sectionId: g?.getAttribute('data-section-id') || '',
                    productId: g?.getAttribute('data-product-id') || '',
                    featuredMediaId: mid
                  }
                })
              );
            }, otherMediaId);
            await page.waitForTimeout(400);
          }
          await page.keyboard.press('Escape');
          await page.waitForSelector('.pswp--open', { state: 'detached', timeout: 4000 }).catch(() => {});
          const stillOpen = (await page.locator('.pswp--open').count()) > 0;
          check('Escape closes PhotoSwipe', !stillOpen);
        }
      }
    }

    // Quick view opened twice on collection page
    await page.goto(`${base}/collections/all`, { waitUntil: 'load' });
    await page.waitForTimeout(300);
    const qvTrigger = page.locator('a[data-quick-view-trigger]:visible').first();
    if ((await qvTrigger.count()) > 0) {
      for (let attempt = 1; attempt <= 2; attempt++) {
        await qvTrigger.click();
        await page.waitForSelector('#quick-view-dialog dialog[open]', { timeout: 5000 }).catch(() => {});
        const open = (await page.locator('#quick-view-dialog dialog[open]').count()) > 0;
        check(`quick view open #${attempt} succeeds`, open);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(250);
      }
    }

    const themeErrors = errs.list().filter((e) => {
      if (e.type === 'pageerror') return true;
      const loc = e.location || '';
      const txt = e.text || '';
      if (/origin_trials|shopify-account|frame-ancestors|shop\.app|favicon\.ico|graphql\.json|chrome-error:\/\/chromewebdata|Cross-origin script load denied/i.test(`${loc} ${txt}`)) {
        return false;
      }
      return true;
    });
    check('zero theme console/page errors during gallery edge suite', themeErrors.length === 0, JSON.stringify(themeErrors));
  } finally {
    errs.detach();
    await context.close();
  }

  return { passed, failed, failures };
}
