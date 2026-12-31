/**
 * BATCH-GALLERY B01: Sold out and sale badges must pass strict visibility
 * (opacity > 0.99, box > 0, in viewport, elementFromPoint hits badge or child)
 * on collection, search, featured collection (home), product recommendations,
 * and recently viewed.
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

  const verifyBadgesInScope = async (label, scopeSelector) => {
    const scope = page.locator(scopeSelector);
    const scopeCount = await scope.count();
    if (scopeCount === 0) {
      console.log(`  INFO: ${label} — scope ${scopeSelector} not present`);
      return 0;
    }
    const badges = scope.locator('.product-card__badge');
    const total = await badges.count();
    if (total === 0) {
      console.log(`  INFO: ${label} — 0 badges rendered`);
      return 0;
    }
    const tested = Math.min(total, 6);
    for (let i = 0; i < tested; i++) {
      const b = badges.nth(i);
      await b.scrollIntoViewIfNeeded();
      await page.waitForTimeout(100);
      const res = await helpers.visible(page, b);
      const text = (await b.innerText()).trim().replace(/\s+/g, ' ');
      check(
        `${label} badge #${i + 1} "${text}" visible`,
        res.ok,
        res.ok ? `hit=${res.details?.hit}` : res.reasons.join('; ')
      );
    }
    return tested;
  };

  try {
    // 1. Collection
    await page.goto(`${base}/collections/all`, { waitUntil: 'networkidle' });
    const colCount = await verifyBadgesInScope('collection', 'main');
    check('collection has at least one badge to verify', colCount > 0, `found=${colCount}`);

    // 2. Search
    const searchQuery = products.sale?.title?.split(/\s+/)[0] || products.soldOut?.title?.split(/\s+/)[0] || 'a';
    await page.goto(`${base}/search?q=${encodeURIComponent(searchQuery)}`, { waitUntil: 'networkidle' });
    let searchCount = await verifyBadgesInScope('search', 'main');
    if (searchCount === 0 && products.soldOut?.title) {
      const q2 = products.soldOut.title.split(/\s+/)[0];
      await page.goto(`${base}/search?q=${encodeURIComponent(q2)}`, { waitUntil: 'networkidle' });
      searchCount = await verifyBadgesInScope('search', 'main');
    }
    if (searchCount === 0) {
      await page.goto(`${base}/search?q=e`, { waitUntil: 'networkidle' });
      searchCount = await verifyBadgesInScope('search', 'main');
    }

    // 3. Featured collection on home page
    await page.goto(`${base}/`, { waitUntil: 'networkidle' });
    await verifyBadgesInScope('featured-collection (home)', 'main');

    // 4. Prime recently viewed with sale/soldOut product, then visit another product
    const seedHandle = products.sale?.handle || products.soldOut?.handle || products.all[0]?.handle;
    const otherHandle =
      products.all.find((p) => p.handle !== seedHandle && p.available)?.handle ||
      products.multiOption?.handle ||
      seedHandle;

    if (seedHandle) {
      await page.goto(`${base}/products/${encodeURIComponent(seedHandle)}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
    }
    if (otherHandle) {
      await page.goto(`${base}/products/${encodeURIComponent(otherHandle)}`, { waitUntil: 'networkidle' });
      // Scroll down to trigger lazy-loaded recommendations / recently viewed sections
      await page.evaluate(async () => {
        window.scrollTo(0, document.body.scrollHeight * 0.65);
        await new Promise((r) => setTimeout(r, 800));
        window.scrollTo(0, document.body.scrollHeight);
        await new Promise((r) => setTimeout(r, 800));
      });
      await page.waitForLoadState('networkidle').catch(() => {});
      await verifyBadgesInScope('recommendations', '[id*="recommendations"], .product-recommendations, product-recommendations');
      await verifyBadgesInScope('recently-viewed', '[id*="recently"], .recently-viewed, ironwood-recently-viewed');
    }

    // Extra sanity: verify badge computed z-index >= media computed z-index on collection
    await page.goto(`${base}/collections/all`, { waitUntil: 'networkidle' });
    const stackInfo = await page.evaluate(() => {
      const badge = document.querySelector('.product-card__badge');
      if (!badge) return null;
      const media = badge.parentElement?.querySelector('.media');
      const bcs = getComputedStyle(badge);
      const mcs = media ? getComputedStyle(media) : null;
      return {
        badgeZ: bcs.zIndex,
        mediaZ: mcs?.zIndex ?? 'none',
        badgePos: bcs.position,
        mediaPos: mcs?.position ?? 'none'
      };
    });
    if (stackInfo) {
      const bz = stackInfo.badgeZ === 'auto' ? 0 : parseInt(stackInfo.badgeZ, 10);
      const mz = stackInfo.mediaZ === 'auto' || stackInfo.mediaZ === 'none' ? 0 : parseInt(stackInfo.mediaZ, 10);
      check('badge z-index strictly above media z-index', bz > mz, JSON.stringify(stackInfo));
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
