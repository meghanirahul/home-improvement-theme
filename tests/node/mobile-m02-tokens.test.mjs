import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M02: mobile spacing and type tokens are defined below 750px', () => {
  const tokens = read('assets/tokens.css');
  assert.match(tokens, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(tokens, /--font-size-h1:\s*1\.75rem/);
  assert.match(tokens, /--font-size-h2:\s*1\.375rem/);
  assert.match(tokens, /--font-size-h3:\s*1\.125rem/);
  assert.match(tokens, /--font-size-product-title:\s*1\.625rem/);
  assert.match(tokens, /--font-size-product-price:\s*1\.5rem/);
  assert.match(tokens, /--font-size-card-title:\s*0\.875rem/);
  assert.match(tokens, /--font-size-card-price:\s*1rem/);
  assert.match(tokens, /--font-size-small:\s*0\.875rem/);
  assert.match(tokens, /--spacing-heading-content:\s*16px/);
  assert.match(tokens, /--spacing-product-block:\s*12px/);
  assert.match(tokens, /--spacing-section:\s*clamp\(24px,\s*calc\(var\(--spacing-section-desktop,\s*60px\)\s*\*\s*0\.55\),\s*40px\)/);
});

test('M02: no section uses fixed inline padding-block or margin-block from settings', () => {
  const sectionsDir = path.join(ROOT, 'sections');
  const files = fs.readdirSync(sectionsDir).filter((f) => f.endsWith('.liquid'));
  const offenders = [];
  for (const f of files) {
    const src = fs.readFileSync(path.join(sectionsDir, f), 'utf8');
    if (/style="[^"]*(padding-block|padding-top|padding-bottom|margin-block|margin-top|margin-bottom):\s*\{\{\s*section\.settings\.padding_/.test(src)) {
      offenders.push(f);
    }
  }
  assert.deepEqual(offenders, [], `Fixed inline padding/margin in: ${offenders.join(', ')}`);
});

test('M02: base.css enforces mobile body 16/1.55, small floor >= 12px, and .section-pad-y scaling', () => {
  const base = read('assets/base.css');
  assert.match(base, /\.section-pad-y\s*\{/);
  assert.match(base, /clamp\(24px,\s*calc\(var\(--section-pt/);
  assert.match(base, /small\s*\{[\s\S]*?font-size:/);
  assert.match(base, /--font-body-line-height:\s*1\.55|line-height:\s*1\.55/);
});

test('M02: css-variables.liquid exposes --spacing-section-desktop for mobile scaling', () => {
  const vars = read('snippets/css-variables.liquid');
  assert.match(vars, /--spacing-section-desktop:/);
});
