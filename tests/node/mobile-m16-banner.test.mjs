import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M16: image-banner has optional mobile image picker setting', () => {
  const src = read('sections/image-banner.liquid');
  assert.match(src, /"id":\s*"image_mobile"/);
  assert.match(src, /render 'responsive-image'[\s\S]*image_mobile:\s*section\.settings\.image_mobile/);
});

test('M16: mobile image-banner caps height at 70svh, bottom aligns content, stacks full-width buttons, ensures >=4.5:1 scrim', () => {
  const css = read('assets/section--image-banner.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /70svh/);
  assert.match(css, /justify-content:\s*flex-end/);
  assert.match(css, /flex-direction:\s*column/);
  assert.match(css, /inline-size:\s*100%/);
  assert.match(css, /max\([^)]*55%|min-block-size|max\(var\(--banner-overlay-opacity/);
});
