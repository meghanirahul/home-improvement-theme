import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { assertNotPasswordPage } from '../lib/env.mjs';

const require = createRequire(import.meta.url);
const axeSourcePromise = fs.readFile(require.resolve('axe-core/axe.min.js'), 'utf8');

const VIEWPORTS = [
  { width: 390, height: 844, label: '390' },
  { width: 1280, height: 800, label: '1280' }
];

export default async function runA01({ browser, base, products }) {
  const axeSource = await axeSourcePromise;
  const routes = [
    { name: 'index', path: '/' },
    { name: 'list-collections', path: '/collections' },
    { name: 'collection', path: '/collections/all' },
    { name: 'cart', path: '/cart' },
    { name: 'search', path: '/search?q=handle' },
    { name: '404', path: '/__ironwood_404_check__' }
  ];
  const pdp = products.multiOption || products.all[0];
  if (pdp) routes.push({ name: 'product', path: `/products/${pdp.handle}` });

  let passed = 0;
  let failed = 0;
  const failures = [];

  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
    const page = await context.newPage();
    page.setDefaultTimeout(15000);

    try {
      for (const route of routes) {
        const label = `${route.name}@${vp.label}`;
        await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
        await assertNotPasswordPage(page, base);
        await page.waitForTimeout(400);
        await page.addScriptTag({ content: axeSource });
        const results = await page.evaluate(async () => {
          return window.axe.run(document, {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }
          });
        });

        const severe = results.violations.filter(
          (v) => v.impact === 'serious' || v.impact === 'critical'
        );
        if (severe.length === 0) {
          passed += 1;
          console.log(`  PASS axe ${label} (0 serious/critical, ${results.violations.length} minor/moderate)`);
        } else {
          failed += 1;
          const summary = severe
            .map((v) => `${v.id}[${v.impact}](${v.nodes.length}): ${v.nodes[0]?.target?.join(' ')}`)
            .join(' | ');
          failures.push(`${label}: ${summary}`);
          console.log(`  FAIL axe ${label}: ${summary}`);
        }
      }
    } finally {
      await context.close();
    }
  }

  return { passed, failed, failures };
}
