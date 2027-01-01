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
  const snip = read('snippets/responsive-image.liquid');
  assert.match(sec, /render 'responsive-image'/);
  assert.match(sec, /section_index:\s*section\.index/);
  assert.match(sec, /placeholder:\s*'lifestyle-1'/);
  assert.match(snip, /elsif section_index == 1[\s\S]*_loading = 'eager'/);
  assert.match(snip, /elsif section_index == 1[\s\S]*_fetchpriority = 'high'/);
  assert.match(snip, /placeholder_svg_tag/);
  assert.match(sec, /"id": "button_label"/);
  assert.match(sec, /"id": "secondary_label"/);
  assert.match(sec, /"presets"/);
});
