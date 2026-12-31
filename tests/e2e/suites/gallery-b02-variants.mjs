/**
 * BATCH-GALLERY B02: Selecting variants jumps directly to the matching image
 * (not stopped one slide early by scroll-snap-stop: always).
 * Sequence: 1>2>3>1>3>2>1 slowly and at 60ms intervals.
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

  // Pick a product with >= 3 distinct variant images
  const candidate =
    products.all.find((p) => {
      const ids = new Set(
        (p.variants || []).map((v) => v.featured_media?.id || v.featured_image?.id).filter(Boolean)
      );
      return ids.size >= 3;
    }) || products.multiOption;

  if (!candidate) {
    console.log('  INFO: No product with 3+ variant images found.');
    return { passed, failed, failures };
  }

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  try {
    await page.goto(`${base}/products/${encodeURIComponent(candidate.handle)}`, {
      waitUntil: 'load'
    });
    await page.waitForTimeout(400);

    const thumbs = page.locator('.product-gallery__thumb');
    const thumbCount = await thumbs.count();
    check('gallery has at least 3 thumbnails/slides', thumbCount >= 3, `count=${thumbCount}`);

    if (thumbCount >= 3) {
      const snapStop = await page.evaluate(() => {
        const s = document.querySelector('.product-gallery__slide');
        return s ? getComputedStyle(s).scrollSnapStop : 'missing';
      });
      check('slide scroll-snap-stop is normal', snapStop === 'normal', `got=${snapStop}`);

      const seq = [0, 1, 2, 0, 2, 1, 0];
      const runSeq = async (label, intervalMs) => {
        for (const idx of seq) {
          await thumbs.nth(idx).click();
          await page.waitForTimeout(intervalMs);
        }
        await page.waitForTimeout(600);
        const state = await page.evaluate(() => {
          const curThumb = document.querySelector('.product-gallery__thumb[aria-current="true"]');
          const allThumbs = [...document.querySelectorAll('.product-gallery__thumb')];
          const thumbIdx = curThumb ? allThumbs.indexOf(curThumb) : -1;
          const slides = [...document.querySelectorAll('.product-gallery__slide')];
          const activeSlideIdx = slides.findIndex((s) => s.classList.contains('is-active') || s.getAttribute('aria-hidden') === 'false');
          const vp = document.querySelector('.product-gallery__viewport');
          const vpRect = vp ? vp.getBoundingClientRect() : null;
          let visibleIdx = -1;
          if (vpRect) {
            let bestOverlap = 0;
            slides.forEach((s, i) => {
              const r = s.getBoundingClientRect();
              const overlap = Math.max(0, Math.min(r.right, vpRect.right) - Math.max(r.left, vpRect.left));
              if (overlap > bestOverlap) {
                bestOverlap = overlap;
                visibleIdx = i;
              }
            });
          }
          return { thumbIdx, activeSlideIdx, visibleIdx };
        });
        check(
          `${label}: ends on slide 0 matching thumb`,
          state.thumbIdx === 0 && state.visibleIdx === 0,
          JSON.stringify(state)
        );
      };

      await runSeq('slow (450ms)', 450);
      await runSeq('rapid (60ms)', 60);
    }

    // Also test variant selector buttons if they exist with distinct media
    const distinctVariants = [];
    const seenMedia = new Set();
    for (const v of candidate.variants || []) {
      const mid = v.featured_media?.id || v.featured_image?.id;
      if (mid && !seenMedia.has(String(mid))) {
        seenMedia.add(String(mid));
        distinctVariants.push(v);
      }
      if (distinctVariants.length >= 3) break;
    }
    if (distinctVariants.length >= 3) {
      const order = [0, 1, 2, 0, 2, 1, 0];
      for (const idx of order) {
        const v = distinctVariants[idx];
        await page.goto(`${base}/products/${encodeURIComponent(candidate.handle)}?variant=${v.id}`, {
          waitUntil: 'load'
        });
        await page.waitForTimeout(300);
        const mid = String(v.featured_media?.id || v.featured_image?.id);
        const match = await page.evaluate((expectedMid) => {
          const curThumb = document.querySelector('.product-gallery__thumb[aria-current="true"]');
          const thumbMid = curThumb?.dataset?.mediaId || curThumb?.getAttribute('data-media-id') || '';
          const slides = [...document.querySelectorAll('.product-gallery__slide')];
          const vp = document.querySelector('.product-gallery__viewport');
          const vpRect = vp ? vp.getBoundingClientRect() : null;
          let visibleMid = '';
          if (vpRect) {
            let best = 0;
            for (const s of slides) {
              const r = s.getBoundingClientRect();
              const overlap = Math.max(0, Math.min(r.right, vpRect.right) - Math.max(r.left, vpRect.left));
              if (overlap > best) {
                best = overlap;
                visibleMid = s.dataset.mediaId || '';
              }
            }
          }
          return { expectedMid, thumbMid, visibleMid };
        }, mid);
        check(
          `variant=${v.id} shows matching slide & thumb`,
          match.thumbMid === mid && (match.visibleMid === mid || !match.visibleMid),
          JSON.stringify(match)
        );
      }
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
