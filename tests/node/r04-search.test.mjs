import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-search.liquid'), 'utf8');

test('R04: main-search renders products, pages, articles by object_type with no-results and pagination', () => {
  assert.match(src, /case\s+item\.object_type/);
  assert.match(src, /when\s+'product'/);
  assert.match(src, /when\s+'page'/);
  assert.match(src, /when\s+'article'/);
  assert.match(src, /search\.no_results_html/);
  assert.match(src, /search\.no_results_filtered/);
  assert.match(src, /paginate\s+search\.results\s+by/);
  assert.match(src, /render\s+'pagination'/);
});
