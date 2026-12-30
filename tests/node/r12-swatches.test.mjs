import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('R12: swatches support color and image with text fallback in picker, filters, and cards; variant image updates', () => {
  const picker = read('snippets/variant-picker.liquid');
  const facets = read('snippets/facets.liquid');
  const card = read('snippets/product-card.liquid');
  const galleryJs = read('assets/component--product-gallery.js');

  for (const src of [picker, facets, card]) {
    assert.match(src, /swatch\.image/);
    assert.match(src, /swatch\.color/);
  }
  assert.match(picker, /option_value\.name/);
  assert.match(facets, /value\.label/);
  assert.match(card, /value\.name/);
  assert.match(galleryJs, /VARIANT_CHANGED/);
  assert.match(galleryJs, /mediaIndexForId/);
});
