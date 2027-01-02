#!/usr/bin/env node
/**
 * V01 Design Review contact sheets across all 7 required viewports:
 * 360, 390, 430, 768, 1024, 1440, 1920.
 * Captures every core template and writes stitched PNG contact sheets to
 * docs/qa-evidence/v01-<phase>-<width>.png plus a JSON metrics summary.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { BASE, assertNotPasswordPage, ensureServer, launchBrowser } from '../tests/e2e/lib/env.mjs';
import { discoverProducts } from '../tests/e2e/lib/products.mjs';

const PHASE = process.argv[2] || 'before';
const OUT_DIR = path.resolve(import.meta.dirname, '..', 'docs', 'qa-evidence');

const VIEWPORTS = [
  { width: 360, height: 800, cols: 3, tileWidth: 360 },
  { width: 390, height: 844, cols: 3, tileWidth: 390 },
  { width: 430, height: 932, cols: 3, tileWidth: 430 },
  { width: 768, height: 1024, cols: 2, tileWidth: 520 },
  { width: 1024, height: 768, cols: 2, tileWidth: 600 },
  { width: 1440, height: 900, cols: 2, tileWidth: 700 },
  { width: 1920, height: 1080, cols: 2, tileWidth: 760 }
];

async function stitchSheet(browser, items, { cols, tileWidth, title }) {
  const gap = 16;
  const labelH = 28;
  const sheetW = gap * (cols + 1) + cols * tileWidth;
  const tiles = items.map((it) => `
    <div class="tile">
      <div class="label">${it.label}<span>${it.meta}</span></div>
      <img src="data:image/png;base64,${it.b64}" alt="${it.label}">
    </div>`).join('\n');
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #232627; color: #f4f1eb; font-family: system-ui, sans-serif; width: ${sheetW}px; padding: ${gap}px; }
    h1 { font-size: 18px; margin-bottom: ${gap}px; padding-bottom: 8px; border-bottom: 1px solid #4a4f50; }
    .grid { display: grid; grid-template-columns: repeat(${cols}, ${tileWidth}px); gap: ${gap}px; align-items: start; }
    .tile { background: #17191a; border: 1px solid #4a4f50; overflow: hidden; }
    .label { height: ${labelH}px; padding: 0 10px; font-size: 12px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; background: #1f3a33; color: #f4f1eb; }
    .label span { font-size: 10px; color: #e9e4da; font-weight: 500; }
    img { display: block; width: 100%; height: auto; }
  </style></head><body><h1>${title}</h1><div class="grid">${tiles}</div></body></html>`;

  const ctx = await browser.newContext({ viewport: { width: sheetW, height: 1000 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.setContent(html, { waitUntil: 'load' });
  await p.waitForTimeout(100);
  const buf = await p.screenshot({ fullPage: true, type: 'png' });
  await ctx.close();
  return buf;
}

async function main() {
  await ensureServer(BASE);
  const products = await discoverProducts(BASE);
  const pdpHandle = products.multiOption?.handle || products.all[0]?.handle || 'cabinet-handle-set-6-pieces';

  const pages = [
    { label: 'home', path: '/' },
    { label: 'collection', path: '/collections/all' },
    { label: 'product', path: `/products/${pdpHandle}` },
    { label: 'collections', path: '/collections' },
    { label: 'cart', path: '/cart' },
    { label: 'search', path: '/search?q=handle' },
    { label: 'contact', path: '/pages/contact' },
    { label: 'blog', path: '/blogs/news' },
    { label: '404', path: '/ironwood-missing-page-v01' }
  ];

  const { browser, channel } = await launchBrowser();
  console.log(`[v01-sheets] phase=${PHASE} browser=${channel} viewports=${VIEWPORTS.length} templates=${pages.length}`);
  await fs.mkdir(OUT_DIR, { recursive: true });
  const metrics = [];

  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      page.setDefaultTimeout(25000);
      const items = [];

      for (const t of pages) {
        let retries = 0;
        while (retries < 2) {
          await page.goto(`${BASE}${t.path}`, { waitUntil: 'domcontentloaded' });
          await assertNotPasswordPage(page, `${BASE}${t.path}`);
          await page.waitForTimeout(250);
          const is502 = await page.evaluate(() => document.body.innerText.includes('502 (Bad Gateway)'));
          if (!is502) break;
          retries += 1;
          await page.waitForTimeout(500);
        }
        const m = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
          const scrollH = document.documentElement.scrollHeight;
          const main = document.querySelector('main');
          const emptyMain = main ? main.getBoundingClientRect().height < 120 : false;
          const h1 = document.querySelector('h1');
          const h1Size = h1 ? Math.round(parseFloat(getComputedStyle(h1).fontSize)) : 0;
          const bodySize = Math.round(parseFloat(getComputedStyle(document.body).fontSize));
          return {
            overflow,
            scrollW: document.documentElement.scrollWidth,
            innerW: window.innerWidth,
            scrollH,
            emptyMain,
            h1Size,
            bodySize
          };
        });
        metrics.push({ vp: vp.width, page: t.label, ...m });
        const shot = await page.screenshot({ fullPage: false, type: 'png' });
        items.push({
          label: t.label,
          meta: `${m.overflow ? 'OVERFLOW' : 'OK'} h1=${m.h1Size}px H=${m.scrollH}`,
          b64: shot.toString('base64')
        });
      }

      const sheetBuf = await stitchSheet(browser, items, {
        cols: vp.cols,
        tileWidth: vp.tileWidth,
        title: `V01 (${PHASE}) -- ${vp.width}x${vp.height} -- 9 core templates`
      });
      const outFile = path.join(OUT_DIR, `v01-${PHASE}-${vp.width}.png`);
      await fs.writeFile(outFile, sheetBuf);
      console.log(`  wrote ${path.basename(outFile)} (${Math.round(sheetBuf.length / 1024)} KB)`);
      await ctx.close();
    }

    const metricsFile = path.join(OUT_DIR, `v01-${PHASE}-metrics.json`);
    await fs.writeFile(metricsFile, JSON.stringify(metrics, null, 2));
    const overflows = metrics.filter((m) => m.overflow);
    const emptyMains = metrics.filter((m) => m.emptyMain);
    console.log(`[v01-sheets] done: ${metrics.length} captures, overflows=${overflows.length}, emptyMain=${emptyMains.length}`);
    if (overflows.length) console.log('  OVERFLOWS:', overflows.map((o) => `${o.page}@${o.vp} (${o.scrollW}>${o.innerW})`).join(', '));
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error('[v01-sheets] ERROR:', err);
  process.exit(1);
});
