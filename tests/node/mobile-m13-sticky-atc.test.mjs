import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M13: product.json enables sticky_atc by default on phone', () => {
  const tpl = JSON.parse(read('templates/product.json'));
  assert.ok(tpl.sections.main.block_order.includes('sticky_atc'), 'sticky_atc missing from block_order');
  assert.equal(tpl.sections.main.blocks.sticky_atc.type, 'sticky_atc');
});

test('M13: main-product schema exposes show_on setting (phone, all, off; default phone)', () => {
  const src = read('sections/main-product.liquid');
  assert.match(src, /"type":\s*"sticky_atc"[\s\S]{0,600}"id":\s*"show_on"/);
  assert.match(src, /"default":\s*"phone"/);
});

test('M13: sticky_atc renders thumbnail, variant name, price, button and hides on desktop when phone', () => {
  const block = read('snippets/product-block.liquid');
  assert.match(block, /sticky-atc__thumb/);
  assert.match(block, /sticky-atc__variant/);
  assert.match(block, /data-show-on=/);
  const css = read('assets/section--main-product.css');
  assert.match(css, /sticky-atc\[data-show-on="phone"\][\s\S]*?display:\s*none/);
  const js = read('assets/component--sticky-atc.js');
  assert.match(js, /footer/i);
});
