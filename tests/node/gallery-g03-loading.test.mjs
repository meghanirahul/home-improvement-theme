import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('G03: settings_schema defines gallery_script_loading with visible default and 3 options', () => {
  const schema = JSON.parse(read('config/settings_schema.json'));
  const group = schema.find((g) => g.name === 't:settings_schema.product_gallery.name');
  assert.ok(group, 'product_gallery settings group should exist');
  const setting = group.settings.find((s) => s.id === 'gallery_script_loading');
  assert.ok(setting, 'gallery_script_loading setting should exist');
  assert.equal(setting.default, 'visible');
  assert.deepEqual(
    setting.options.map((o) => o.value),
    ['visible', 'load', 'interaction']
  );
});

test('G03: first gallery image keeps eager + fetchpriority high and box reserves aspect-ratio', () => {
  const liquid = read('snippets/product-gallery.liquid');
  assert.match(liquid, /loading:\s*'eager'/);
  assert.match(liquid, /fetchpriority:\s*'high'/);
  assert.match(liquid, /data-load-mode="\{\{\s*load_mode\s*\}\}"/);
  const css = read('assets/section--main-product.css');
  assert.match(css, /\.product-gallery__media-box\s*\{[^}]*aspect-ratio:/);
});

test('G03: gallery JS uses dynamic import() and IntersectionObserver for visible mode', () => {
  const js = read('assets/component--product-gallery.js');
  assert.match(js, /import\(['"]embla-carousel['"]\)/);
  assert.match(js, /shouldLoadGalleryNow/);
  assert.match(js, /new IntersectionObserver\(/);
});
