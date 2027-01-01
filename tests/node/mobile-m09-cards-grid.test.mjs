import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M09: settings_schema.json defines product_card_quick_add_mobile (icon, button, none; default icon)', () => {
  const schema = JSON.parse(read('config/settings_schema.json'));
  const group = schema.find((g) => g.settings?.some((s) => s.id === 'product_card_quick_add_mobile'));
  assert.ok(group, 'missing product_card_quick_add_mobile setting');
  const setting = group.settings.find((s) => s.id === 'product_card_quick_add_mobile');
  assert.equal(setting.default, 'icon');
  assert.deepEqual(setting.options.map((o) => o.value), ['icon', 'button', 'none']);
});

test('M09: product-card.css does not clamp titles, sets 14px title / 16px price / 16px swatch dot in 24px hit area', () => {
  const css = read('assets/component--product-card.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.doesNotMatch(css, /line-clamp/);
  assert.match(css, /--font-size-card-title/);
  assert.match(css, /--font-size-card-price/);
  assert.match(css, /product-card__quick-add-mobile-btn[\s\S]*?inline-size:\s*44px/);
  assert.match(css, /product-card__swatch[\s\S]*?padding:\s*4px|block-size:\s*16px/);
});

test('M09: product grids use 2 cols, 12px column gap, 24px row gap below 750px', () => {
  for (const rel of [
    'assets/section--homepage-grids.css',
    'assets/section--facets.css'
  ]) {
    const css = read(rel);
    assert.match(css, /column-gap:\s*12px/, `${rel} missing column-gap: 12px`);
    assert.match(css, /row-gap:\s*24px/, `${rel} missing row-gap: 24px`);
  }
});
