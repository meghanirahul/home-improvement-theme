import { assertNotPasswordPage } from '../lib/env.mjs';

const VIEWPORTS = [
  { width: 360, height: 800, label: '360' },
  { width: 768, height: 1024, label: '768' },
  { width: 1280, height: 800, label: '1280' }
];

async function discoverRoutes(base, products) {
  const routes = [
    { name: 'index', path: '/' },
    { name: 'list-collections', path: '/collections' },
    { name: 'collection', path: '/collections/all' },
    { name: 'cart', path: '/cart' },
    { name: 'search', path: '/search?q=a' },
    { name: '404', path: '/__ironwood_404_check__' }
  ];

  const pdpProduct = products.multiOption || products.all[0];
  if (pdpProduct) {
    routes.push({ name: 'product', path: `/products/${pdpProduct.handle}` });
  }

  // Discover real blog, article, and page routes from homepage links
  try {
    const res = await fetch(`${base}/`, { signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const html = await res.text();
      const blogMatch = html.match(/href="([^"]*\/blogs\/[^"?#]+)"/i);
      const blogPath = blogMatch ? new URL(blogMatch[1], base).pathname : '/blogs/news';
      routes.push({ name: 'blog', path: blogPath });

      try {
        const bRes = await fetch(`${base}${blogPath}`, { signal: AbortSignal.timeout(8000) });
        if (bRes.ok) {
          const bHtml = await bRes.text();
          const artMatch = bHtml.match(new RegExp(`href="([^"]*${blogPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[^"?#]+)"`, 'i'));
          if (artMatch) {
            routes.push({ name: 'article', path: new URL(artMatch[1], base).pathname });
          }
        }
      } catch {
        // Skip article discovery error
      }

      const pageLinks = [...html.matchAll(/href="([^"]*\/pages\/[^"?#]+)"/gi)].map((m) =>
        new URL(m[1], base).pathname
      );
      const uniquePages = [...new Set(pageLinks)];
      const contactPage = uniquePages.find((p) => /contact/i.test(p));
      const normalPage = uniquePages.find((p) => !/contact|harness/i.test(p));
      if (contactPage) routes.push({ name: 'page.contact', path: contactPage });
      if (normalPage) routes.push({ name: 'page', path: normalPage });
    }
  } catch {
    // Fallback routes remain
  }

  return routes;
}

export default async function runBaseline({ browser, base, products, helpers }) {
  const routes = await discoverRoutes(base, products);
  const findings = [];
  let passed = 0;
  let failed = 0;
  const failures = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    const errTracker = helpers.consoleErrors(page);

    for (const route of routes) {
      errTracker.clear();
      const url = `${base}${route.path}`;
      const label = `${route.name}@${vp.label}`;
      try {
        const resp = await page.goto(url, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, base);
        await page.waitForTimeout(400);

        const status = resp ? resp.status() : 0;
        if (route.name !== '404' && status >= 400) {
          findings.push(`${label}: HTTP ${status} (${route.path})`);
        }

        const checks = await page.evaluate(() => {
          const text = document.body ? document.body.innerText || '' : '';
          const html = document.documentElement ? document.documentElement.outerHTML || '' : '';
          const hasLiquidError = /Liquid error\b/i.test(html);
          const hasTranslationMissing = /translation missing:/i.test(text);
          const hasBom = html.includes('\uFEFF') || text.includes('\uFEFF');

          const idCounts = new Map();
          for (const el of document.querySelectorAll('[id]')) {
            const id = el.id;
            if (!id) continue;
            idCounts.set(id, (idCounts.get(id) || 0) + 1);
          }
          const dupIds = [...idCounts.entries()]
            .filter(([, count]) => count > 1)
            .map(([id, count]) => `${id}(${count})`);

          return { hasLiquidError, hasTranslationMissing, hasBom, dupIds };
        });

        const overflow = await helpers.noOverflowX(page);
        const isDevStoreAccountNoise = (e) => {
          const text = e.text || '';
          const loc = e.location || '';
          // <shopify-account> Storefront API menu fallback warning on dev store
          if (
            /\[shopify-account\] Menu "customer-account-main-menu" not found in Storefront API/i.test(text) &&
            /cdn\.shopify\.com\/storefront\/web-components\/account\.js/i.test(loc)
          ) return true;
          // Accompanying 400 from the same dev store Storefront API graphql query
          if (
            /responded with a status of 400/i.test(text) &&
            /\.myshopify\.com\/api\/[^/]+\/graphql\.json/i.test(loc)
          ) return true;
          // Shop.app account menu embed blocked by frame-ancestors CSP on localhost
          if (
            /Framing 'https:\/\/shop\.app\/' violates the following Content Security Policy directive: "frame-ancestors/i.test(text)
          ) return true;
          // Accompanying 403 frame error emitted by Chromium for the blocked shop.app iframe
          if (
            /responded with a status of 403/i.test(text) &&
            loc === 'chrome-error://chromewebdata/'
          ) return true;
          // Shopify storefront origin_trials script lacks CORS header on localhost dev proxy
          if (
            /cdn\.shopify\.com\/shopifycloud\/storefront\/assets\/storefront\/origin_trials-[^/']+\.js/i.test(text) ||
            /cdn\.shopify\.com\/shopifycloud\/storefront\/assets\/storefront\/origin_trials-[^/']+\.js/i.test(loc)
          ) return true;
          // Unconfigured dev-store favicon (no favicon setting in settings_data.json)
          if (
            /responded with a status of 404/i.test(text) &&
            /\/favicon\.ico(\?|$)/i.test(loc)
          ) return true;
          return false;
        };

        const errs = errTracker.list().filter((e) => {
          // Ignore expected 404 resource log on the 404 route itself
          if (route.name === '404' && /status of 404/i.test(e.text)) return false;
          if (isDevStoreAccountNoise(e)) return false;
          return true;
        });

        const issues = [];
        if (errs.length > 0) issues.push(`consoleErrors(${errs.length}): ${errs.map((e) => `${e.text}${e.location ? ` [${e.location}]` : ''}`).join(' | ')}`);
        if (!overflow.ok) issues.push(`overflowX +${overflow.overflow}px (${overflow.scrollWidth}>${overflow.innerWidth})`);
        if (checks.hasLiquidError) issues.push('Liquid error in HTML');
        if (checks.hasTranslationMissing) issues.push('translation missing in DOM');
        if (checks.hasBom) issues.push('U+FEFF BOM in DOM');
        if (checks.dupIds.length > 0) issues.push(`duplicate ids: ${checks.dupIds.slice(0, 10).join(', ')}`);

        if (issues.length > 0) {
          failed += 1;
          const msg = `${label} (${route.path}): ${issues.join('; ')}`;
          failures.push(msg);
          findings.push(msg);
          console.log(`  FAIL ${msg}`);
        } else {
          passed += 1;
          console.log(`  PASS ${label} (${route.path})`);
        }
      } catch (err) {
        failed += 1;
        const msg = `${label} (${route.path}): exception ${err.message}`;
        failures.push(msg);
        findings.push(msg);
        console.log(`  FAIL ${msg}`);
      }
    }

    errTracker.detach();
    await context.close();
  }

  return { passed, failed, failures, findings, routes };
}
