import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium, webkit } from 'playwright-core';
import { BASE, SHOTS_DIR, ensureServer, assertNotPasswordPage } from './lib/env.mjs';
import { discoverProducts } from './lib/products.mjs';

const BEFORE_DIR = path.join(SHOTS_DIR, 'mobile-before');
const AFTER_DIR = path.join(SHOTS_DIR, 'mobile-after');
const EVIDENCE_DIR = path.resolve(import.meta.dirname, '..', '..', 'docs', 'qa-evidence');

async function launch(name) {
  if (name === 'webkit') {
    return { browser: await webkit.launch({ headless: true }), channel: 'webkit' };
  }
  for (const channel of ['msedge', 'chrome']) {
    try {
      return { browser: await chromium.launch({ channel, headless: true }), channel };
    } catch {
      // next
    }
  }
  throw new Error('Could not launch msedge or chrome');
}

async function buildCompareHtml() {
  const beforeFiles = (await fs.readdir(BEFORE_DIR).catch(() => [])).filter((f) => f.endsWith('.png'));
  const afterFiles = (await fs.readdir(AFTER_DIR).catch(() => [])).filter((f) => f.endsWith('.png'));
  const all = [...new Set([...beforeFiles, ...afterFiles])].sort();

  const sizeDiffs = [];
  const rows = [];
  for (const f of all) {
    const hasB = beforeFiles.includes(f);
    const hasA = afterFiles.includes(f);
    let note = '';
    if (hasB && hasA) {
      const [bb, ab] = await Promise.all([
        fs.readFile(path.join(BEFORE_DIR, f)),
        fs.readFile(path.join(AFTER_DIR, f))
      ]);
      const same = bb.equals(ab);
      note = same ? 'identical bytes' : `diff (${Math.round(bb.length / 1024)}KB -> ${Math.round(ab.length / 1024)}KB)`;
      if (f.includes('-1440.png')) sizeDiffs.push({ file: f, same, beforeKB: Math.round(bb.length / 1024), afterKB: Math.round(ab.length / 1024) });
    }
    rows.push(`
      <section class="row">
        <h2>${f} <span class="note">${note}</span></h2>
        <div class="pair">
          <figure><figcaption>BEFORE</figcaption>${hasB ? `<img src="mobile-before/${f}" loading="lazy" alt="Before ${f}">` : '<p>missing</p>'}</figure>
          <figure><figcaption>AFTER</figcaption>${hasA ? `<img src="mobile-after/${f}" loading="lazy" alt="After ${f}">` : '<p>missing</p>'}</figure>
        </div>
      </section>`);
  }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Ironwood Mobile BEFORE vs AFTER</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 24px; background: #f4f1eb; color: #17191a; }
    h1 { margin: 0 0 8px; }
    h2 { font-size: 15px; margin: 0 0 8px; }
    .note { font-weight: 400; color: #4a4f50; font-size: 13px; margin-inline-start: 8px; }
    .row { border-top: 1px solid #6b7071; padding-top: 16px; margin-bottom: 28px; }
    .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
    figure { margin: 0; background: #fff; padding: 8px; border: 1px solid #d8d1c3; }
    figcaption { font-size: 12px; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; color: #4a4f50; }
    img { max-width: 100%; height: auto; display: block; }
  </style>
</head>
<body>
  <h1>Ironwood Mobile BEFORE vs AFTER</h1>
  <p>Total pairs: ${all.length} | Generated: ${new Date().toISOString()}</p>
  ${rows.join('\n')}
</body>
</html>`;

  const outPath = path.join(SHOTS_DIR, 'mobile-compare.html');
  await fs.writeFile(outPath, html, 'utf8');
  return { outPath, pairs: all.length, desktopDiffs: sizeDiffs };
}

async function runEdgeChecks(pdpPath) {
  const { browser, channel } = await launch('chromium');
  const checks = [];
  const routes = [
    ['home', '/'],
    ['collection', '/collections/all'],
    ['product', pdpPath]
  ];
  try {
    // 320px width
    const ctx320 = await browser.newContext({ viewport: { width: 320, height: 740 }, isMobile: true, hasTouch: true });
    const p320 = await ctx320.newPage();
    for (const [name, urlPath] of routes) {
      await p320.goto(`${BASE}${urlPath}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(p320, BASE);
      await p320.waitForTimeout(300);
      const ov = await p320.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
      checks.push({ kind: '320px', route: name, overflowX: ov, pass: ov <= 0 });
    }
    await ctx320.close();

    // RTL at 390x844
    const ctxRtl = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const pRtl = await ctxRtl.newPage();
    for (const [name, urlPath] of routes) {
      await pRtl.goto(`${BASE}${urlPath}`, { waitUntil: 'domcontentloaded' });
      await pRtl.evaluate(() => { document.documentElement.setAttribute('dir', 'rtl'); });
      await pRtl.waitForTimeout(250);
      const ov = await pRtl.evaluate(() => Math.max(0, document.documentElement.scrollWidth - window.innerWidth));
      checks.push({ kind: 'rtl-390', route: name, overflowX: ov, pass: ov <= 0 });
    }
    await ctxRtl.close();

    // 200% text size clipping check at 390x844
    const ctx200 = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p200 = await ctx200.newPage();
    for (const [name, urlPath] of routes) {
      await p200.goto(`${BASE}${urlPath}`, { waitUntil: 'domcontentloaded' });
      await p200.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      await p200.waitForTimeout(250);
      const metrics = await p200.evaluate(() => {
        const ov = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        const clippedBtns = [...document.querySelectorAll('header a, header button, .btn')].filter((el) => {
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflowX !== 'visible';
        }).length;
        return { overflowX: ov, clippedBtns };
      });
      checks.push({ kind: 'text-200pct', route: name, ...metrics, pass: metrics.overflowX <= 0 && metrics.clippedBtns === 0 });
    }
    await ctx200.close();
  } finally {
    await browser.close();
  }
  return { channel, checks };
}

async function runPerf(pdpPath) {
  const { browser, channel } = await launch('chromium');
  const pages = [];
  const routes = [
    ['home', '/'],
    ['collection', '/collections/all'],
    ['product', pdpPath]
  ];
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    await page.addInitScript(() => {
      window.__cls = 0;
      window.__lcp = null;
      try {
        new PerformanceObserver((list) => {
          for (const e of list.getEntries()) {
            if (!e.hadRecentInput) window.__cls += e.value;
          }
        }).observe({ type: 'layout-shift', buffered: true });
      } catch {}
      try {
        new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last) {
            const el = last.element;
            window.__lcp = {
              tag: el ? el.tagName.toLowerCase() : null,
              loading: el ? el.getAttribute('loading') : null,
              fetchpriority: el ? el.getAttribute('fetchpriority') : null,
              startTime: Math.round(last.startTime)
            };
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {}
    });

    for (const [name, urlPath] of routes) {
      const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const ppage = await pctx.newPage();
      await ppage.addInitScript(() => {
        window.__cls = 0;
        window.__lcp = null;
        try {
          new PerformanceObserver((list) => {
            for (const e of list.getEntries()) {
              if (!e.hadRecentInput) window.__cls += e.value;
            }
          }).observe({ type: 'layout-shift', buffered: true });
        } catch {}
        try {
          new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const last = entries[entries.length - 1];
            if (last) {
              const el = last.element;
              window.__lcp = {
                tag: el ? el.tagName.toLowerCase() : null,
                loading: el ? el.getAttribute('loading') : null,
                fetchpriority: el ? el.getAttribute('fetchpriority') : null,
                startTime: Math.round(last.startTime)
              };
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true });
        } catch {}
      });
      await ppage.goto(`${BASE}${urlPath}`, { waitUntil: 'load' });
      await ppage.waitForTimeout(1000);
      const perf = await ppage.evaluate(() => {
        const res = performance.getEntriesByType('resource');
        let jsBytes = 0; let cssBytes = 0; let jsCount = 0; let cssCount = 0;
        let themeJsBytes = 0; let themeCssBytes = 0;
        for (const r of res) {
          const bytes = r.encodedBodySize || r.transferSize || 0;
          const isTheme = r.name.includes('/cdn/shop/t/') || r.name.includes('127.0.0.1:9292/assets/');
          if (r.initiatorType === 'script' || /\.js(\?|$)/i.test(r.name)) {
            jsBytes += bytes; jsCount += 1;
            if (isTheme) themeJsBytes += bytes;
          } else if (r.initiatorType === 'link' || /\.css(\?|$)/i.test(r.name)) {
            cssBytes += bytes; cssCount += 1;
            if (isTheme) themeCssBytes += bytes;
          }
        }
        return {
          cls: Math.round((window.__cls || 0) * 10000) / 10000,
          lcp: window.__lcp,
          jsKB: Math.round((jsBytes / 1024) * 10) / 10,
          cssKB: Math.round((cssBytes / 1024) * 10) / 10,
          themeJsKB: Math.round((themeJsBytes / 1024) * 10) / 10,
          themeCssKB: Math.round((themeCssBytes / 1024) * 10) / 10,
          jsCount,
          cssCount
        };
      });
      await pctx.close();
      pages.push({ route: name, ...perf });
    }
    await ctx.close();
  } finally {
    await browser.close();
  }
  return { channel, pages };
}

async function main() {
  await ensureServer(BASE);
  const products = await discoverProducts(BASE);
  const pdpProduct = products.multiOption || products.all[0];
  const pdpPath = pdpProduct ? `/products/${pdpProduct.handle}` : '/collections/all';

  const compare = await buildCompareHtml();
  const edge = await runEdgeChecks(pdpPath);
  const perf = await runPerf(pdpPath);

  await fs.mkdir(EVIDENCE_DIR, { recursive: true });
  const out = { generatedAt: new Date().toISOString(), compare, edge, perf };
  await fs.writeFile(path.join(EVIDENCE_DIR, 'mobile-proof.json'), JSON.stringify(out, null, 2), 'utf8');

  console.log(`=== COMPARE === ${compare.outPath} (${compare.pairs} pairs)`);
  for (const d of compare.desktopDiffs) console.log(`  1440 ${d.file}: ${d.same ? 'IDENTICAL' : `${d.beforeKB}KB -> ${d.afterKB}KB`}`);
  console.log('=== EDGE (320px / RTL / 200% text) ===');
  for (const c of edge.checks) console.log(`  ${c.pass ? 'PASS' : 'FAIL'} ${c.kind} ${c.route}: ovX=${c.overflowX}${c.clippedBtns != null ? ` clipped=${c.clippedBtns}` : ''}`);
  console.log('=== PERF (M20, 390x844) ===');
  for (const p of perf.pages) console.log(`  ${p.route}: CLS=${p.cls} LCP=${p.lcp?.tag || 'none'}(loading=${p.lcp?.loading || 'n/a'},fp=${p.lcp?.fetchpriority || 'n/a'},${p.lcp?.startTime || 0}ms) ThemeJS=${p.themeJsKB}KB ThemeCSS=${p.themeCssKB}KB TotalJS=${p.jsKB}KB(${p.jsCount}) TotalCSS=${p.cssKB}KB(${p.cssCount})`);
}

main().catch((err) => {
  console.error(`[mobile-proof] ERROR: ${err.message}`);
  process.exit(1);
});
