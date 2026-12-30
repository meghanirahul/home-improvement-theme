import { assertNotPasswordPage } from '../lib/env.mjs';

export default async function runR15({ browser, base, products }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const checkJsonLd = async (label, url) => {
    await page.goto(`${base}${url}`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    const res = await page.evaluate(() => {
      const title = document.title.trim();
      const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
      const scripts = [...document.querySelectorAll('script[type="application/ld+json"]')];
      const parsed = [];
      const errors = [];
      for (const s of scripts) {
        try {
          parsed.push(JSON.parse(s.textContent || ''));
        } catch (e) {
          errors.push(e.message);
        }
      }
      return { title, canonical, count: scripts.length, errors, types: parsed.map((p) => p?.['@type'] || 'unknown') };
    });
    const ok = res.title.length > 0 && res.canonical.length > 0 && res.count > 0 && res.errors.length === 0;
    if (ok) {
      passed += 1;
      console.log(`  PASS ${label} (types=${res.types.join(',')})`);
    } else {
      failed += 1;
      const msg = `${label}: ${JSON.stringify(res)}`;
      failures.push(msg);
      console.log(`  FAIL ${msg}`);
    }
  };

  try {
    if (products.multiOption) {
      await checkJsonLd('multi-option product JSON-LD', `/products/${products.multiOption.handle}`);
    }
    if (products.soldOut && products.soldOut.handle !== products.multiOption?.handle) {
      await checkJsonLd('sold-out product JSON-LD', `/products/${products.soldOut.handle}`);
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
