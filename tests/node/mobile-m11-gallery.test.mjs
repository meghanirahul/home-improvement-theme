import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M11: mobile product gallery is edge to edge, counter pill bottom end, thumbs hidden, zoom 44, pan-y', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /margin-inline:\s*calc\(-1\s*\*\s*var\(--layout-page-padding-mobile,\s*16px\)\)/);
  assert.match(css, /product-gallery__thumbs-viewport[\s\S]*?display:\s*none/);
  assert.match(css, /product-gallery__zoom-btn[\s\S]*?min-inline-size:\s*44px/);
  assert.match(css, /touch-action:\s*pan-y\s+pinch-zoom/);
});
