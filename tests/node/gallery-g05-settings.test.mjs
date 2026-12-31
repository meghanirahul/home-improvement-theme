import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

function extractSchema(liquid) {
  const m = liquid.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
  assert.ok(m, 'schema block must exist');
  return JSON.parse(m[1]);
}

const REQUIRED_SETTINGS = [
  ['gallery_layout', ['slideshow', 'grid', 'stacked']],
  ['gallery_thumbnails', ['left', 'bottom', 'none']],
  ['gallery_mobile_indicator', ['dots', 'counter', 'none']],
  ['gallery_show_arrows', null],
  ['gallery_media_width', ['small', 'medium', 'large']],
  ['gallery_media_ratio', ['natural', 'square', 'portrait']],
  ['gallery_sticky_media', null],
  ['enable_zoom', null],
  ['zoom_trigger', ['click', 'button']]
];

test('G05: main-product and featured-product expose all 9 gallery settings', () => {
  for (const rel of ['sections/main-product.liquid', 'sections/featured-product.liquid']) {
    const schema = extractSchema(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    for (const [id, options] of REQUIRED_SETTINGS) {
      const s = schema.settings.find((item) => item.id === id);
      assert.ok(s, `${rel} missing setting ${id}`);
      if (options) {
        assert.deepEqual(
          s.options.map((o) => o.value),
          options,
          `${rel} ${id} options mismatch`
        );
      }
    }
  }
});
