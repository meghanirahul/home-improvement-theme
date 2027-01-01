import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('I01: responsive-image snippet supports picture/source phone image, shapes, focal points, and section_index eager guard', () => {
  const src = fs.readFileSync(path.join(ROOT, 'snippets', 'responsive-image.liquid'), 'utf8');
  assert.match(src, /@param\s+\{image\}\s+\[image_mobile\]/, 'missing image_mobile doc param');
  assert.match(src, /@param\s+\{string\}\s+\[ratio_mobile\]/, 'missing ratio_mobile doc param');
  assert.match(src, /@param\s+\{number\}\s+\[section_index\]/, 'missing section_index doc param');
  assert.match(src, /<picture\b/, 'missing <picture> element');
  assert.match(src, /<source\b[^>]*media="\(max-width:\s*749px\)"/, 'missing mobile <source> media query');
  assert.match(src, /srcset="/, 'missing srcset on mobile <source>');
  assert.match(src, /sizes="/, 'missing sizes on mobile <source>');
  assert.match(src, /--media-focal-point-mobile/, 'missing mobile focal point var');
  assert.match(src, /when 'square'|'square'/, 'missing square shape alias');
  assert.match(src, /when 'portrait'|'portrait'/, 'missing portrait shape alias');
  assert.match(src, /when 'landscape'|'landscape'/, 'missing landscape shape alias');
  assert.match(src, /when 'wide'|'wide'/, 'missing wide shape alias');
  assert.match(src, /section_index\s*==\s*1/, 'missing eager only for section_index == 1 guard');
  assert.match(src, /placeholder_svg_tag/, 'missing placeholder fallback');

  const css = fs.readFileSync(path.join(ROOT, 'assets', 'component--media.css'), 'utf8');
  assert.match(css, /\.media\s*>\s*picture/, 'component--media.css must position > picture');
  assert.match(css, /\.media__picture\s*>\s*img/, 'component--media.css must size picture > img');
  assert.match(css, /--media-focal-point-mobile/, 'component--media.css must apply mobile focal point');
  for (const cls of [
    '.media--ratio-mobile-1-1',
    '.media--ratio-mobile-4-5',
    '.media--ratio-mobile-4-3',
    '.media--ratio-mobile-16-9',
    '.media--ratio-mobile-adaptive'
  ]) {
    assert.ok(css.includes(cls), `component--media.css missing ${cls}`);
  }
});
