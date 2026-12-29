import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('C2: featured-product schema has product picker, required blocks, preset, and disabled_on header/footer', () => {
  const liquid = read('sections/featured-product.liquid');
  const match = liquid.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  assert.ok(match, 'Missing schema');
  const schema = JSON.parse(match[1]);
  assert.deepEqual(schema.disabled_on, { groups: ['header', 'footer'] });
  assert.ok(schema.settings.some((s) => s.type === 'product' && s.id === 'product'));
  const blockTypes = schema.blocks.map((b) => b.type);
  for (const required of [
    'vendor',
    'title',
    'price',
    'variant_picker',
    'quantity_selector',
    'buy_buttons',
    'description',
    'collapsible_row',
    '@app',
  ]) {
    assert.ok(blockTypes.includes(required), `Missing block type: ${required}`);
  }
  assert.ok(Array.isArray(schema.presets) && schema.presets.length > 0);
});

test('C2: featured-product renders h2 linked title, lazy gallery, update_url=false, unique section IDs, and SVG placeholder with no fake price', () => {
  const liquid = read('sections/featured-product.liquid');
  assert.match(liquid, /id="\{\{\s*section\.id\s*\}\}-root"/);
  assert.match(liquid, /product_form_id = 'product-form-' \| append: section\.id/);
  assert.match(liquid, /lazy:\s*true/);
  assert.match(liquid, /title_tag:\s*'h2'/);
  assert.match(liquid, /link_title:\s*true/);
  assert.match(liquid, /update_url:\s*false/);
  assert.match(liquid, /placeholder_svg_tag/);
  assert.doesNotMatch(liquid, /\$\d+/);
  assert.match(liquid, /block\.type == '@app'[\s\S]*?render block/);
  const gallery = read('snippets/product-gallery.liquid');
  assert.match(gallery, /if is_first and gallery_lazy == false/);
});
