import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function extractSchema(liquid) {
  const m = liquid.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  assert.ok(m);
  return JSON.parse(m[1]);
}

test('V01: variant-picker supports all 5 styles, circle/square shapes, sizes, fallbacks, and unavailable state', () => {
  const picker = read('snippets/variant-picker.liquid');
  assert.match(picker, /data-option-selected-value/);
  assert.match(picker, /picker_style == 'dropdown'/);
  assert.match(picker, /data-option-value-select/);
  assert.match(picker, /option_value\.variant\.featured_image/);
  assert.match(picker, /swatch\.image/);
  assert.match(picker, /swatch\.color/);
  assert.match(picker, /option_value\.name/);
  assert.match(picker, /product\.variant\.unavailable/);

  const css = read('assets/section--main-product.css');
  for (const cls of [
    '.variant-picker--style-pills',
    '.variant-picker__select',
    '.variant-picker--style-color_swatches',
    '.variant-picker--style-image_tiles',
    '.variant-picker--shape-circle',
    '.variant-picker--size-small',
    '.variant-picker--size-medium',
    '.variant-picker--size-large'
  ]) {
    assert.ok(css.includes(cls), `missing CSS rule ${cls}`);
  }
});

test('V01: main-product, featured-product, and quick-view expose identical picker settings', () => {
  for (const rel of ['sections/main-product.liquid', 'sections/featured-product.liquid']) {
    const schema = extractSchema(read(rel));
    const blk = schema.blocks.find((b) => b.type === 'variant_picker');
    assert.ok(blk, `${rel} missing variant_picker block`);
    const style = blk.settings.find((s) => s.id === 'picker_style');
    assert.deepEqual(
      style.options.map((o) => o.value),
      ['buttons', 'pills', 'dropdown', 'color_swatches', 'image_tiles']
    );
    const shape = blk.settings.find((s) => s.id === 'swatch_shape');
    assert.deepEqual(shape.options.map((o) => o.value), ['circle', 'square']);
    const size = blk.settings.find((s) => s.id === 'swatch_size');
    assert.deepEqual(size.options.map((o) => o.value), ['small', 'medium', 'large']);
  }

  const qv = read('sections/quick-view.liquid');
  assert.match(qv, /picker_style:\s*settings\.variant_picker_style/);
  assert.match(qv, /swatch_shape:\s*settings\.variant_swatch_shape/);
  assert.match(qv, /swatch_size:\s*settings\.variant_swatch_size/);
});
