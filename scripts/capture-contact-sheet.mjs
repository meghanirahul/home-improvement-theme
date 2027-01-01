import fs from 'node:fs/promises';
import path from 'node:path';
import { BASE, assertNotPasswordPage, ensureServer, launchBrowser } from '../tests/e2e/lib/env.mjs';
import { discoverProducts } from '../tests/e2e/lib/products.mjs';

const MANIFEST_PATH = path.resolve(import.meta.dirname, '..', 'tests', 'e2e', 'lib', 'qa-matrix-manifest.json');
const OUT_DIR = path.resolve(import.meta.dirname, '..', 'docs', 'qa-evidence');

const NEW_SECTIONS = new Set([
  'before-after',
  'icon-features',
  'image-gallery',
  'map',
  'product-tabs',
  'project-cards',
  'project-guide',
  'promo-tiles',
  'quick-order-list',
  'scrolling-text'
]);

const VIEWPORTS = [
  { width: 1440, height: 900, label: '1440', cols: 2, tileWidth: 700 },
  { width: 390, height: 844, label: '390', cols: 3, tileWidth: 390 }
];

function chunk(arr, size) {
  const out = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

async function stitchSheet(browser, items, { cols, tileWidth, title }) {
  const gap = 20;
  const headerH = 44;
  const labelH = 30;
  const htmlItems = items
    .map(
      (it) => `
      <div class="tile">
        <div class="label">${it.sectionType}${it.tag ? ` <span>${it.tag}</span>` : ''}</div>
        <img src="data:image/png;base64,${it.b64}" alt="${it.sectionType}">
      </div>`
    )
    .join('\n');

  const sheetW = gap * (cols + 1) + cols * tileWidth;
  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #26292a; color: #f4f1eb; font-family: system-ui, -apple-system, sans-serif; width: ${sheetW}px; padding: ${gap}px; }
  h1 { height: ${headerH}px; font-size: 20px; font-weight: 700; display: flex; align-items: center; border-bottom: 1px solid #4a4f50; margin-bottom: ${gap}px; }
  .grid { display: grid; grid-template-columns: repeat(${cols}, ${tileWidth}px); gap: ${gap}px; align-items: start; }
  .tile { background: #17191a; border: 1px solid #4a4f50; overflow: hidden; }
  .label { height: ${labelH}px; padding: 0 10px; font-size: 13px; font-weight: 600; display: flex; align-items: center; justify-content: space-between; background: #1f3a33; color: #f4f1eb; border-bottom: 1px solid #4a4f50; }
  .label span { font-size: 11px; color: #e9e4da; font-weight: 500; text-transform: uppercase; letter-spacing: 0.04em; }
  img { display: block; width: 100%; height: auto; }
</style>
</head>
<body>
  <h1>${title}</h1>
  <div class="grid">${htmlItems}</div>
</body>
</html>`;

  const ctx = await browser.newContext({ viewport: { width: sheetW, height: 1200 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(150);
  const buf = await page.screenshot({ fullPage: true, type: 'png' });
  await ctx.close();
  return buf;
}

async function main() {
  await ensureServer(BASE);
  const products = await discoverProducts(BASE);
  const manifest = JSON.parse(await fs.readFile(MANIFEST_PATH, 'utf8'));

  // Pick first default entry per unique sectionType
  const seen = new Set();
  const byTemplate = new Map();
  for (const tpl of manifest.templates) {
    for (const e of tpl.entries) {
      if (e.kind !== 'default' || seen.has(e.sectionType)) continue;
      seen.add(e.sectionType);
      if (!byTemplate.has(tpl.url)) byTemplate.set(tpl.url, []);
      byTemplate.get(tpl.url).push({ sectionType: e.sectionType, sectionKey: e.sectionKey });
    }
  }

  const { browser, channel } = await launchBrowser();
  console.log(`[contact-sheet] browser=${channel} unique_sections=${seen.size} templates=${byTemplate.size}`);
  await fs.mkdir(OUT_DIR, { recursive: true });

  const sheetFiles = [];

  try {
    for (const vp of VIEWPORTS) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      page.setDefaultTimeout(20000);

      // Seed recently-viewed consent strictly in test context
      await page.addInitScript(() => {
        const cp = {
          preferencesProcessingAllowed: () => true,
          analyticsProcessingAllowed: () => true,
          marketingAllowed: () => false,
          saleOfDataAllowed: () => false,
          userCanBeTracked: () => true
        };
        if (window.Shopify && typeof window.Shopify === 'object') window.Shopify.customerPrivacy = cp;
        else window.Shopify = { customerPrivacy: cp };
      });

      for (const sp of (products?.all || []).slice(0, 2)) {
        if (!sp?.handle) continue;
        await page.goto(`${BASE}/products/${sp.handle}`, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(400);
      }

      const captures = [];
      for (const [url, list] of byTemplate.entries()) {
        await page.goto(`${BASE}${url}`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, BASE);
        if (list.some((x) => x.sectionType === 'recently-viewed')) {
          await page
            .waitForFunction(
              () => {
                const els = [...document.querySelectorAll('ironwood-recently-viewed')];
                return els.length > 0 && els.every((el) => !el.hidden && el.querySelector('[data-recent-list] li'));
              },
              null,
              { timeout: 12000 }
            )
            .catch(() => {});
        } else {
          await page.waitForTimeout(350);
        }

        for (const item of list) {
          const loc = page.locator(`[id^="shopify-section-"][id$="__${item.sectionKey}"]`).first();
          const count = await loc.count();
          if (!count) {
            console.log(`  WARN missing ${item.sectionType} @ ${vp.label}`);
            continue;
          }
          await loc.evaluate((el) => {
            const top = el.getBoundingClientRect().top + window.scrollY - 140;
            window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
          });
          await page.waitForTimeout(300);
          const box = await loc.boundingBox();
          if (!box || box.height < 4 || box.width < 4) {
            console.log(`  WARN zero-box ${item.sectionType} @ ${vp.label}`);
            continue;
          }
          const buf = await loc.screenshot({ type: 'png', animations: 'disabled' });
          captures.push({
            sectionType: item.sectionType,
            tag: NEW_SECTIONS.has(item.sectionType) ? 'NEW' : '',
            b64: buf.toString('base64'),
            isNew: NEW_SECTIONS.has(item.sectionType)
          });
        }
      }
      await ctx.close();

      // Partition: existing sections (sheets 1-2) and new/signature sections (sheet 3)
      const existing = captures.filter((c) => !c.isNew).sort((a, b) => a.sectionType.localeCompare(b.sectionType));
      const added = captures.filter((c) => c.isNew).sort((a, b) => a.sectionType.localeCompare(b.sectionType));
      const groups = [...chunk(existing, 10), added].filter((g) => g.length > 0);

      for (let i = 0; i < groups.length; i++) {
        const label = i === groups.length - 1 ? `New & Signature Sections` : `Existing Sections (Part ${i + 1})`;
        const outName = `contact-sheet-${vp.label}-${i + 1}.png`;
        const buf = await stitchSheet(browser, groups[i], {
          cols: vp.cols,
          tileWidth: vp.tileWidth,
          title: `Ironwood Contact Sheet - ${vp.label}px - ${label}`
        });
        await fs.writeFile(path.join(OUT_DIR, outName), buf);
        sheetFiles.push({ outName, vp: vp.label, label, count: groups[i].length, kb: Math.round(buf.length / 1024), sections: groups[i].map((x) => x.sectionType) });
        console.log(`  Wrote docs/qa-evidence/${outName} (${groups[i].length} sections, ${Math.round(buf.length / 1024)} KB)`);
      }
    }
  } finally {
    await browser.close();
  }

  const md = [
    '# Section Contact Sheets (Q01)',
    '',
    `Generated: ${new Date().toISOString()}`,
    `Total unique testable sections captured: ${seen.size}`,
    '',
    '| Sheet | Viewport | Group | Count | Size | Sections |',
    '| --- | --- | --- | --- | --- | --- |',
    ...sheetFiles.map((f) => `| \`${f.outName}\` | ${f.vp}px | ${f.label} | ${f.count} | ${f.kb} KB | ${f.sections.join(', ')} |`),
    ''
  ].join('\n');
  await fs.writeFile(path.join(OUT_DIR, 'CONTACT-SHEET.md'), md, 'utf8');
  console.log('[contact-sheet] Done. Wrote docs/qa-evidence/CONTACT-SHEET.md');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
