import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runA03({ browser, base, products }) {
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

  const routes = [
    { name: 'index', path: '/' },
    { name: 'collection', path: '/collections/all' },
    { name: 'search', path: '/search?q=handle' },
    { name: 'cart', path: '/cart' }
  ];
  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `/products/${pdp.handle}` });

  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  try {
    for (const route of routes) {
      await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      await page.waitForTimeout(300);

      const audit = await page.evaluate(() => {
        // Unique IDs
        const idMap = new Map();
        for (const el of document.querySelectorAll('[id]')) {
          if (!el.id) continue;
          idMap.set(el.id, (idMap.get(el.id) || 0) + 1);
        }
        const dupIds = [...idMap.entries()].filter(([, c]) => c > 1).map(([id]) => id);

        // Heading order (no jumps > 1 level)
        const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')]
          .filter((h) => h.offsetParent !== null)
          .map((h) => Number(h.tagName[1]));
        const headingJumps = [];
        for (let i = 1; i < headings.length; i += 1) {
          if (headings[i] - headings[i - 1] > 1) {
            headingJumps.push(`h${headings[i - 1]}->h${headings[i]}`);
          }
        }

        // Touch targets >= 24px for visible interactive buttons/inputs
        const smallTargets = [];
        for (const el of document.querySelectorAll('button, input:not([type="hidden"]):not([type="checkbox"]):not([type="radio"]), select')) {
          const cs = getComputedStyle(el);
          if (cs.display === 'none' || cs.visibility === 'hidden' || el.closest('[hidden]')) continue;
          if (el.classList.contains('visually-hidden')) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          if (r.width < 24 || r.height < 24) {
            smallTargets.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}(${Math.round(r.width)}x${Math.round(r.height)})`);
          }
        }

        // Live region exists
        const hasLive = Boolean(document.querySelector('[aria-live]'));

        return { dupIds, headingJumps, smallTargets, hasLive };
      });

      check(`${route.name}: unique IDs`, audit.dupIds.length === 0, audit.dupIds.join(', '));
      check(`${route.name}: heading order`, audit.headingJumps.length === 0, audit.headingJumps.join(', '));
      check(`${route.name}: touch targets >= 24px`, audit.smallTargets.length === 0, audit.smallTargets.slice(0, 6).join(', '));
      check(`${route.name}: live region present`, audit.hasLive, 'no [aria-live] element');
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
