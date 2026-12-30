import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/collage.liquid'), 'utf8');

test('H05: collage supports image, product, collection, video blocks, presets, placeholders, shopify_attributes', () => {
  for (const t of ['image', 'product', 'collection', 'video']) {
    assert.match(src, new RegExp(`"type":\\s*"${t}"`), `missing ${t} block`);
  }
  assert.match(src, /block\.shopify_attributes/);
  assert.match(src, /placeholder_svg_tag/);
  assert.match(src, /"presets"/);
});
