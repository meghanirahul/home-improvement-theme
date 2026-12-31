import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('V02: product_cards schema defines swatch style and max shown settings', () => {
  const schema = JSON.parse(read('config/settings_schema.json'));
  const group = schema.find((g) => g.name === 't:settings_schema.product_cards.name');
  assert.ok(group);
  const style = group.settings.find((s) => s.id === 'product_card_swatch_style');
  assert.ok(style);
  assert.deepEqual(style.options.map((o) => o.value), ['circle', 'square', 'none']);
  const max = group.settings.find((s) => s.id === 'product_card_swatches_max');
  assert.ok(max);
  assert.equal(max.default, 4);
});

test('V02: product card renders interactive swatch buttons and +N product link', () => {
  const card = read('snippets/product-card.liquid');
  assert.match(card, /data-card-swatch/);
  assert.match(card, /data-swatch-img-src=/);
  assert.match(card, /data-swatch-variant-url=/);
  assert.match(card, /<a href="\{\{ product\.url \}\}" class="product-card__swatch-more-link">/);
  assert.match(card, /product_card_swatch_style/);
  assert.match(card, /product_card_swatches_max/);

  const js = read('assets/component--card-swatches.js');
  assert.match(js, /data-card-swatch/);
  assert.match(js, /data-swatch-img-src/);
  assert.match(js, /data-swatch-variant-url/);
});
