import { assertNotPasswordPage } from '../lib/env.mjs';

async function checkCardsOnPage(page, label, { scopeSel = 'body', requireCards = true } = {}) {
  const result = await page.evaluate(
    ({ scopeSel, requireCards }) => {
      const html = document.documentElement.outerHTML;
      const hasBom = html.includes('\uFEFF');
      const scope = document.querySelector(scopeSel);
      if (!scope) {
        return { ok: !requireCards, skip: !requireCards, reason: `scope not found: ${scopeSel}`, hasBom };
      }
      const cards = [...scope.querySelectorAll('.product-card')];
      if (cards.length === 0) {
        return { ok: !requireCards, skip: !requireCards, reason: `no .product-card inside ${scopeSel}`, hasBom };
      }

      const problems = [];
      if (hasBom) problems.push('U+FEFF BOM present in DOM');

      let checkedImages = 0;
      let checkedBadges = 0;
      for (const [idx, card] of cards.entries()) {
        const mediaWrap = card.querySelector('.product-card__media');
        if (!mediaWrap) continue;
        const innerMedia = mediaWrap.querySelector('.media');
        const img = mediaWrap.querySelector('.media__img') || mediaWrap.querySelector('.media__placeholder');
        const wrapRect = mediaWrap.getBoundingClientRect();

        if (innerMedia) {
          const innerRect = innerMedia.getBoundingClientRect();
          const delta = Math.abs(innerRect.top - wrapRect.top);
          checkedImages += 1;
          if (delta > 1.5) {
            problems.push(`card[${idx}] .media top offset ${delta.toFixed(1)}px (media=${innerRect.top.toFixed(1)}, wrap=${wrapRect.top.toFixed(1)})`);
          }
        }
        if (img && innerMedia) {
          const imgRect = img.getBoundingClientRect();
          const innerRect = innerMedia.getBoundingClientRect();
          const deltaImg = Math.abs(imgRect.top - innerRect.top);
          if (deltaImg > 1.5) {
            problems.push(`card[${idx}] img top offset ${deltaImg.toFixed(1)}px vs .media`);
          }
        }

        const badge = card.querySelector('.product-card__badge');
        if (badge) {
          checkedBadges += 1;
          const bRect = badge.getBoundingClientRect();
          const imgBox = (img || innerMedia || mediaWrap).getBoundingClientRect();
          if (
            bRect.top < imgBox.top - 1 ||
            bRect.left < imgBox.left - 1 ||
            bRect.bottom > imgBox.bottom + 1 ||
            bRect.right > imgBox.right + 1
          ) {
            problems.push(
              `card[${idx}] badge outside image box (badge top=${bRect.top.toFixed(1)} vs img top=${imgBox.top.toFixed(1)})`
            );
          }
        }
      }

      return {
        ok: problems.length === 0,
        skip: false,
        problems,
        checkedCards: cards.length,
        checkedImages,
        checkedBadges
      };
    },
    { scopeSel, requireCards }
  );

  return result;
}

export default async function runB02({ browser, base, products, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const runCheck = async (name, url, opts) => {
    await page.goto(`${base}${url}`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    await page.waitForTimeout(800);
    // Scroll slightly to trigger IO-based sections (recommendations / recently viewed)
    if (opts.scroll) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(1200);
    }
    const res = await checkCardsOnPage(page, name, opts);
    if (res.skip) {
      console.log(`  SKIP ${name}: ${res.reason}`);
      return;
    }
    if (res.ok) {
      passed += 1;
      console.log(`  PASS ${name} (cards=${res.checkedCards}, imgs=${res.checkedImages}, badges=${res.checkedBadges})`);
    } else {
      failed += 1;
      const msg = `${name}: ${res.problems.slice(0, 5).join('; ')}`;
      failures.push(msg);
      console.log(`  FAIL ${msg}`);
    }
  };

  try {
    await runCheck('featured-collection (/)', '/', { scopeSel: '.featured-collection', requireCards: false });
    await runCheck('collection (/collections/all)', '/collections/all', { scopeSel: '.product-grid', requireCards: true });
    await runCheck('search (/search?q=handle)', '/search?q=handle', { scopeSel: '.main-search', requireCards: true });

    // Visit a second product first so recently-viewed has an item when visiting the main product
    const first = products.sale || products.singleVariant || products.all[0];
    const second = products.multiOption || products.all[1] || first;
    if (first && second && first.handle !== second.handle) {
      await page.goto(`${base}/products/${first.handle}`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(500);
    }
    if (second) {
      await runCheck('recommendations (PDP)', `/products/${second.handle}`, {
        scopeSel: 'ironwood-product-recommendations, .product-recommendations',
        requireCards: false,
        scroll: true
      });
      await runCheck('recently-viewed (PDP)', `/products/${second.handle}`, {
        scopeSel: 'ironwood-recently-viewed, .recently-viewed',
        requireCards: false,
        scroll: true
      });
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
