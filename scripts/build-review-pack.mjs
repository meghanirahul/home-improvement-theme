#!/usr/bin/env node
/**
 * Build the 12-image JPG review pack (<=1440px wide, <1500px) in
 * tests/e2e/shots/review-pack/ from the S01 PNG captures using Playwright.
 * Usage: node scripts/build-review-pack.mjs
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { launchBrowser, SHOTS_DIR } from '../tests/e2e/lib/env.mjs';

const SRC_DIR = path.join(SHOTS_DIR, 's01');
const OUT_DIR = path.join(SHOTS_DIR, 'review-pack');

// 12 highest-signal shopper views (phone & desktop); project-guide omitted while qa-24 falls back on theme dev.
const ITEMS = [
  ['j1-home-390.png', '01-home-390.jpg'],
  ['j1-home-1440.png', '02-home-1440.jpg'],
  ['j1-menu-390.png', '03-menu-390.jpg'],
  ['j1-collection-390.png', '04-collection-390.jpg'],
  ['j1-collection-1440.png', '05-collection-1440.jpg'],
  ['j1-filter-390.png', '06-filters-390.jpg'],
  ['j1-quick-view-1440.png', '07-quick-view-1440.jpg'],
  ['j2-search-1440.png', '08-search-1440.jpg'],
  ['j2-product-variant-390.png', '09-product-390.jpg'],
  ['j2-product-variant-1440.png', '10-product-1440.jpg'],
  ['j1-cart-page-390.png', '11-cart-390.jpg'],
  ['j1-cart-page-1440.png', '12-cart-1440.jpg']
];

async function main() {
  await fs.rm(OUT_DIR, { recursive: true, force: true });
  await fs.mkdir(OUT_DIR, { recursive: true });

  const { browser } = await launchBrowser();
  try {
    const page = await browser.newPage();
    for (const [srcName, outName] of ITEMS) {
      const srcPath = path.join(SRC_DIR, srcName);
      const outPath = path.join(OUT_DIR, outName);
      const dataUrl = `data:image/png;base64,${(await fs.readFile(srcPath)).toString('base64')}`;
      const info = await page.evaluate(async (url) => {
        const img = new Image();
        img.src = url;
        await img.decode();
        const maxW = 1440;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const w = Math.round(img.naturalWidth * scale);
        const h = Math.round(img.naturalHeight * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        return { w, h, b64: canvas.toDataURL('image/jpeg', 0.82).split(',')[1] };
      }, dataUrl);
      const buf = Buffer.from(info.b64, 'base64');
      await fs.writeFile(outPath, buf);
      console.log(`${outName}: ${info.w}x${info.h}, ${Math.round(buf.length / 1024)}KB`);
    }
  } finally {
    await browser.close();
  }
}

const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
