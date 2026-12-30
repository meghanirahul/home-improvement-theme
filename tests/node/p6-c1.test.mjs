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

test('C1: image-banner uses eager + fetchpriority high only when section.index == 1 and has SVG placeholder', () => {
  const sec = read('sections/image-banner.liquid');
  assert.match(sec, /if section\.index == 1/);
  assert.match(sec, /banner_loading = 'eager'/);
  assert.match(sec, /banner_fetchpriority = 'high'/);
  assert.match(sec, /banner_loading = 'lazy'/);
  assert.match(sec, /placeholder_svg_tag/);
  assert.match(sec, /"id": "button_label"/);
  assert.match(sec, /"id": "secondary_label"/);
  assert.match(sec, /"presets"/);
});
