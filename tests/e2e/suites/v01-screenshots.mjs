import fs from 'node:fs/promises';
import path from 'node:path';
import { assertNotPasswordPage, SHOTS_DIR } from '../lib/env.mjs';

const VIEWPORTS = [
  { width: 390, height: 844, label: '390' },
  { width: 1440, height: 900, label: '1440' }
];

async function discoverRoutes(base, products) {
  const routes = [
    { name: 'index', path: '/', fullPage: true },
    { name: 'list-collections', path: '/collections', fullPage: true },
    { name: 'collection', path: '/collections/all', fullPage: true },
    { name: 'cart-empty', path: '/cart', fullPage: true },
    { name: 'search', path: '/search?q=handle', fullPage: true },
    { name: 'no-results', path: '/search?q=zzzxqqq999nonexistent', fullPage: true },
    { name: '404', path: '/__ironwood_404_check__', fullPage: true }
  ];

  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `/products/${pdp.handle}`, fullPage: true });

  try {
    const res = await fetch(`${base}/`, { signal: AbortSignal.timeout(8000) });
    if (res.ok) {
      const html = await res.text();
      const blogMatch = html.match(/href="([^"]*\/blogs\/[^"?#]+)"/i);
      const blogPath = blogMatch ? new URL(blogMatch[1], base).pathname : '/blogs/news';
      routes.push({ name: 'blog', path: blogPath, fullPage: true });

      try {
        const bRes = await fetch(`${base}${blogPath}`, { signal: AbortSignal.timeout(8000) });
        if (bRes.ok) {
          const bHtml = await bRes.text();
          const artRe = new RegExp(
            `href="([^"]*${blogPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/[^"?#]+)"`,
            'i'
          );
          const artMatch = bHtml.match(artRe);
          if (artMatch) {
            routes.push({ name: 'article', path: new URL(artMatch[1], base).pathname, fullPage: true });
          }
        }
      } catch {
        // leave article skipped if unreachable
      }

      const pageLinks = [...new Set(
        [...html.matchAll(/href="([^"]*\/pages\/[^"?#]+)"/gi)].map((m) => new URL(m[1], base).pathname)
      )];
      const contactPage = pageLinks.find((p) => /contact/i.test(p));
      const normalPage = pageLinks.find((p) => !/contact|harness/i.test(p));
      if (contactPage) routes.push({ name: 'page-contact', path: contactPage, fullPage: true });
      if (normalPage) routes.push({ name: 'page', path: normalPage, fullPage: true });
    }
  } catch {
    // fallback to base routes
  }

  return routes;
}

async function waitForImages(page) {
  await page.evaluate(async () => {
    const step = Math.max(400, window.innerHeight * 0.8);
    for (let y = 0; y <= document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
    const imgs = [...document.querySelectorAll('img')];
    imgs.forEach((img) => {
      if (img.loading === 'lazy') img.loading = 'eager';
    });
    await Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((resolve) => {
              img.addEventListener('load', resolve, { once: true });
              img.addEventListener('error', resolve, { once: true });
              setTimeout(resolve, 2500);
            })
      )
    );
  });
  await page.waitForTimeout(350);
}

async function saveShot(page, filename, { fullPage = false } = {}) {
  const fullPath = path.join(SHOTS_DIR, filename);
  await page.screenshot({ path: fullPath, fullPage, animations: 'disabled' });
  const stat = await fs.stat(fullPath);
  if (!stat.size) throw new Error(`Screenshot ${filename} is empty`);
  return { filename, size: stat.size };
}

async function buildContactSheet(shots) {
  const groups = new Map();
  for (const s of shots) {
    const key = s.name;
    if (!groups.has(key)) groups.set(key, {});
    groups.get(key)[s.vp] = s.filename;
  }

  const rows = [...groups.entries()]
    .map(([name, files]) => {
      const cell = (vp) =>
        files[vp]
          ? `<figure><figcaption>${name} @ ${vp}</figcaption><a href="${files[vp]}"><img src="${files[vp]}" loading="lazy" alt="${name} ${vp}"></a></figure>`
          : `<figure class="missing"><figcaption>${name} @ ${vp} (n/a)</figcaption></figure>`;
      return `<section class="row"><h2>${name}</h2><div class="pair">${cell('390')}${cell('1440')}</div></section>`;
    })
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Ironwood Visual Contact Sheet</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; background: #f4f1eb; color: #17191a; }
    h1 { margin: 0 0 8px; }
    h2 { margin: 0 0 8px; font-size: 16px; text-transform: uppercase; letter-spacing: 0.06em; }
    .meta { margin: 0 0 24px; color: #4a4f50; font-size: 14px; }
    .row { margin-bottom: 32px; padding-top: 16px; border-top: 1px solid #6b7071; }
    .pair { display: grid; grid-template-columns: 320px 1fr; gap: 16px; align-items: start; }
    figure { margin: 0; background: #fff; border: 1px solid #d8d1c3; padding: 8px; }
    figcaption { font-size: 12px; margin-bottom: 6px; color: #4a4f50; }
    img { max-width: 100%; height: auto; display: block; }
    .missing { opacity: 0.45; }
  </style>
</head>
<body>
  <h1>Ironwood Visual Contact Sheet</h1>
  <p class="meta">Total screenshots: ${shots.length} | Generated: ${new Date().toISOString()}</p>
  ${rows}
</body>
</html>`;

  const outPath = path.join(SHOTS_DIR, 'index.html');
  await fs.writeFile(outPath, html, 'utf8');
  return outPath;
}

export default async function runV01Screenshots({ browser, base, products }) {
  await fs.mkdir(SHOTS_DIR, { recursive: true });
  const prefix = process.env.SHOTS_PREFIX ? `${process.env.SHOTS_PREFIX}-` : '';
  const routes = await discoverRoutes(base, products);
  const shots = [];
  let passed = 0;
  let failed = 0;
  const failures = [];

  const capture = async (page, name, vp, opts = {}) => {
    const filename = `${prefix}${name}-${vp}.png`;
    try {
      const info = await saveShot(page, filename, opts);
      shots.push({ name, vp, filename: info.filename, size: info.size });
      passed += 1;
      console.log(`  PASS shot ${filename} (${Math.round(info.size / 1024)}KB)`);
    } catch (err) {
      failed += 1;
      const msg = `${filename}: ${err.message}`;
      failures.push(msg);
      console.log(`  FAIL shot ${msg}`);
    }
  };

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    try {
      // Static template routes
      for (const route of routes) {
        await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, base);
        await page.waitForTimeout(350);
        await waitForImages(page);
        await capture(page, route.name, vp.label, { fullPage: route.fullPage });
      }

      // Search overlay
      await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(300);
      const searchBtn = page.locator('[data-predictive-search-open]').first();
      if (await searchBtn.isVisible()) {
        await searchBtn.click();
        await page.waitForTimeout(350);
        await capture(page, 'search-overlay', vp.label);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(200);
      } else {
        failed += 1;
        failures.push(`search-overlay@${vp.label}: trigger not visible`);
      }

      // Cart drawer (empty cart drawer trigger)
      const cartBtn = page.locator('.header__cart').first();
      if (await cartBtn.isVisible()) {
        await cartBtn.click();
        await page.waitForTimeout(450);
        const drawerOpen = await page.locator('#cart-drawer dialog[open]').count();
        if (drawerOpen > 0) {
          await capture(page, 'cart-drawer', vp.label);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(200);
        } else {
          failed += 1;
          failures.push(`cart-drawer@${vp.label}: dialog did not open`);
        }
      }

      // Desktop-only: mega menu
      if (vp.label === '1440') {
        const megaBtn = page.locator('[data-mega-menu-trigger]').first();
        if (await megaBtn.count()) {
          await megaBtn.click();
          await page.waitForTimeout(350);
          await capture(page, 'mega-menu', vp.label);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(200);
        } else {
          failed += 1;
          failures.push('mega-menu@1440: trigger not found');
        }
      }

      // Mobile-only: mobile menu drawer + filter drawer
      if (vp.label === '390') {
        const menuBtn = page.locator('[data-dialog-open="mobile-nav-drawer"]').first();
        if (await menuBtn.isVisible()) {
          await menuBtn.click();
          await page.waitForTimeout(400);
          await capture(page, 'mobile-menu', vp.label);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(200);
        } else {
          failed += 1;
          failures.push('mobile-menu@390: trigger not visible');
        }

        await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(400);
        const filterBtn = page.locator('[data-dialog-open^="facets-drawer-"]').first();
        if (await filterBtn.isVisible()) {
          await filterBtn.click();
          await page.waitForTimeout(400);
          await capture(page, 'filter-drawer', vp.label);
          await page.keyboard.press('Escape');
          await page.waitForTimeout(200);
        } else {
          failed += 1;
          failures.push('filter-drawer@390: trigger not visible');
        }
      }

      // Quick view (both viewports)
      await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(400);
      await waitForImages(page);
      const qvBtn = page.locator('[data-quick-view-trigger]:visible').first();
      if (await qvBtn.count()) {
        await qvBtn.scrollIntoViewIfNeeded();
        await qvBtn.click();
        await page.waitForTimeout(800);
        await waitForImages(page);
        await capture(page, 'quick-view', vp.label);
      } else {
        failed += 1;
        failures.push(`quick-view@${vp.label}: trigger not found`);
      }
    } finally {
      await context.close();
    }
  }

  const sheetPath = await buildContactSheet(shots);
  console.log(`  PASS contact sheet written: ${sheetPath} (${shots.length} images)`);
  passed += 1;

  return { passed, failed, failures, shots };
}
