import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

test('P01: loop-rendered snippets do not emit stylesheet_tag or script tags', () => {
  const loopSnippets = [
    'snippets/product-card.liquid',
    'snippets/cart-line.liquid',
    'snippets/price.liquid',
    'snippets/responsive-image.liquid',
    'snippets/icon.liquid',
  ];
  for (const rel of loopSnippets) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.doesNotMatch(src, /stylesheet_tag/, `${rel} must not emit stylesheet_tag`);
    assert.doesNotMatch(src, /<script\b/i, `${rel} must not emit <script> tag`);
  }
});

test('P02: responsive-image defaults to lazy loading and supports eager+high for LCP', () => {
  const img = fs.readFileSync(path.join(ROOT, 'snippets/responsive-image.liquid'), 'utf8');
  assert.match(img, /_loading = 'lazy'/);
  assert.match(img, /section_index == 1[\s\S]*_loading = 'eager'/);
  assert.match(img, /fetchpriority:\s*_fetchpriority/);
  assert.match(img, /sizes:\s*_sizes/);
  assert.match(img, /widths:\s*_filtered_widths/);
  const banner = fs.readFileSync(path.join(ROOT, 'sections/image-banner.liquid'), 'utf8');
  assert.match(banner, /section_index:\s*section\.index/);
  assert.match(banner, /render 'responsive-image'/);
});
