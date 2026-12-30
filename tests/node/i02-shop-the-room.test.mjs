import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/shop-the-room.liquid'), 'utf8');

test('I02: shop-the-room has hotspots, equivalent keyboard list, placeholder, preset, shopify_attributes', () => {
  assert.match(src, /shop-the-room__pin/);
  assert.match(src, /shop-the-room__list/);
  assert.match(src, /aria-label=/);
  assert.match(src, /placeholder_svg_tag/);
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /"presets"/);
});
