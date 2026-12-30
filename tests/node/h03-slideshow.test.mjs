import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/slideshow.liquid'), 'utf8');

test('H03: slideshow has arrows, dots, swipe, pause button, autoplay off by default, max 8 slides, preset, shopify_attributes', () => {
  assert.match(src, /data-slideshow-prev/);
  assert.match(src, /data-slideshow-next/);
  assert.match(src, /data-slideshow-dot/);
  assert.match(src, /data-slideshow-pause/);
  assert.match(src, /"id":\s*"autoplay",\s*"default":\s*false/);
  assert.match(src, /"max_blocks":\s*8/);
  assert.match(src, /"presets"/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /placeholder_svg_tag/);
});
