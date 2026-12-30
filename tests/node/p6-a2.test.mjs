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

test('A2: main-collection has image/description toggles, subcollections menu, and max 2 promo tiles on page 1 unfiltered', () => {
  const col = read('sections/main-collection.liquid');
  assert.match(col, /"id": "show_collection_image"/);
  assert.match(col, /"id": "show_collection_description"/);
  assert.match(col, /"id": "subcollections_menu"/);
  assert.match(col, /"type": "link_list"/);
  assert.match(col, /"type": "promo_tile"/);
  assert.match(col, /"limit": 2/);
  assert.match(col, /paginate\.current_page == 1 and has_active_filters == false/);
});
