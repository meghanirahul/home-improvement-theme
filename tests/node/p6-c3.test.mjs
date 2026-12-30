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

test('C3: collection-list has collection blocks, responsive grid, placeholder state, and preset', () => {
  const sec = read('sections/collection-list.liquid');
  assert.match(sec, /"type": "collection"/);
  assert.match(sec, /"id": "columns_desktop"/);
  assert.match(sec, /placeholder_svg_tag/);
  assert.match(sec, /"presets"/);
});
