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

test('B2: product-downloads has label, url, optional note blocks and hides when empty', () => {
  const sec = read('sections/product-downloads.liquid');
  assert.match(sec, /"type": "download"/);
  assert.match(sec, /"type": "url"/);
  assert.match(sec, /block\.settings\.note/);
  assert.match(sec, /valid_links > 0 or request\.design_mode/);
  assert.match(sec, /product\.downloads\.editor_hint/);

  const productJson = JSON.parse(read('templates/product.json'));
  assert.equal(productJson.sections.downloads.type, 'product-downloads');
  assert.ok(productJson.order.includes('downloads'));
});
