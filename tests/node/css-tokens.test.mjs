/**
 * css-tokens.test.mjs -- verifies every var(--color-*) without fallback in
 * non-dev assets/*.css is declared in assets/*.css or a *.liquid file.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const ASSETS_DIR = path.join(ROOT, 'assets');
const LIQUID_DIRS = ['layout', 'sections', 'snippets', 'templates'];

function stripCssComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ''));
}

function collectDefinedColorTokens() {
  const defined = new Set();

  for (const f of fs.readdirSync(ASSETS_DIR)) {
    if (!f.endsWith('.css')) continue;
    const clean = stripCssComments(fs.readFileSync(path.join(ASSETS_DIR, f), 'utf8'));
    for (const m of clean.matchAll(/(--color-[a-zA-Z0-9_-]+)\s*:/g)) {
      defined.add(m[1]);
    }
  }

  function scanLiquidDir(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        scanLiquidDir(full);
      } else if (entry.name.endsWith('.liquid')) {
        const src = fs.readFileSync(full, 'utf8');
        for (const m of src.matchAll(/(--color-[a-zA-Z0-9_-]+)\s*:/g)) {
          defined.add(m[1]);
        }
      }
    }
  }

  for (const d of LIQUID_DIRS) {
    scanLiquidDir(path.join(ROOT, d));
  }

  return defined;
}

test('non-dev assets/*.css var(--color-*) without fallback are all defined', () => {
  const defined = collectDefinedColorTokens();
  assert.ok(defined.size > 0, 'Expected defined --color-* tokens (vacuous-pass guard)');

  const cssFiles = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith('.css') && !f.startsWith('dev--'))
    .sort();

  let checkedRefs = 0;
  const missing = [];

  for (const file of cssFiles) {
    const clean = stripCssComments(fs.readFileSync(path.join(ASSETS_DIR, file), 'utf8'));
    const lines = clean.split(/\r?\n/);
    lines.forEach((line, idx) => {
      for (const m of line.matchAll(/var\(\s*(--color-[a-zA-Z0-9_-]+)\s*\)/g)) {
        checkedRefs += 1;
        const token = m[1];
        if (!defined.has(token)) {
          missing.push(`${file}:${idx + 1}: undefined token ${token}`);
        }
      }
    });
  }

  console.log(
    `css-tokens: ${cssFiles.length} CSS files scanned, ${defined.size} defined tokens, ${checkedRefs} bare var(--color-*) refs, ${missing.length} missing`
  );
  assert.ok(checkedRefs > 0, 'Expected bare var(--color-*) references (vacuous-pass guard)');
  assert.deepEqual(missing, []);
});
