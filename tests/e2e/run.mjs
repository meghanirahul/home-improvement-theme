import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { BASE, ensureServer, launchBrowser } from './lib/env.mjs';
import { helpers } from './lib/helpers.mjs';
import { discoverProducts } from './lib/products.mjs';

const SUITES_DIR = path.resolve(import.meta.dirname, 'suites');

async function listSuites(requested) {
  let files = [];
  try {
    files = (await fs.readdir(SUITES_DIR)).filter((f) => f.endsWith('.mjs')).sort();
  } catch {
    return [];
  }
  if (!requested) {
    const skip = new Set(
      (process.env.SKIP_SUITES || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    );
    return files
      .map((f) => ({ name: f.replace(/\.mjs$/, ''), file: path.join(SUITES_DIR, f) }))
      .filter((s) => !skip.has(s.name));
  }
  const target = requested.endsWith('.mjs') ? requested : `${requested}.mjs`;
  if (!files.includes(target)) {
    throw new Error(
      `Unknown e2e suite "${requested}". Available: ${files.map((f) => f.replace(/\.mjs$/, '')).join(', ') || '(none)'}`
    );
  }
  return [{ name: target.replace(/\.mjs$/, ''), file: path.join(SUITES_DIR, target) }];
}

async function main() {
  const suiteArg = process.argv[2] || null;
  const suites = await listSuites(suiteArg);

  await ensureServer(BASE);
  const products = await discoverProducts(BASE);
  console.log(
    `[e2e] base=${BASE} products=${products.all.length} ` +
      `multi=${products.multiOption?.handle || 'none'} ` +
      `single=${products.singleVariant?.handle || 'none'} ` +
      `soldOut=${products.soldOut?.handle || 'none'} ` +
      `sale=${products.sale?.handle || 'none'} ` +
      `noImage=${products.noImage?.handle || 'none'} ` +
      `giftCard=${products.giftCard?.handle || 'none'}`
  );

  if (suites.length === 0) {
    console.log('[e2e] No suites found in tests/e2e/suites/.');
    return;
  }

  const { browser, channel } = await launchBrowser();
  console.log(`[e2e] browser channel=${channel}`);

  let totalPassed = 0;
  let totalFailed = 0;
  const failures = [];

  try {
    for (const suite of suites) {
      const mod = await import(pathToFileURL(suite.file).href);
      const fn = mod.default;
      if (typeof fn !== 'function') {
        throw new Error(`Suite ${suite.name} must export a default async function.`);
      }
      console.log(`\n=== suite: ${suite.name} ===`);
      const res = await fn({ browser, base: BASE, products, helpers });
      const passed = res?.passed ?? 0;
      const failed = res?.failed ?? 0;
      totalPassed += passed;
      totalFailed += failed;
      if (Array.isArray(res?.failures)) {
        for (const f of res.failures) failures.push(`[${suite.name}] ${f}`);
      }
      console.log(`--- ${suite.name}: ${passed} pass, ${failed} fail ---`);
    }
  } finally {
    await browser.close();
  }

  console.log(`\n[e2e] TOTAL: ${totalPassed} pass, ${totalFailed} fail`);
  if (failures.length > 0) {
    console.log('[e2e] FAILURES:');
    for (const f of failures) console.log(`  - ${f}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`[e2e] ERROR: ${err.message}`);
  process.exit(1);
});
