import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-list-collections.liquid'), 'utf8');

test('R03: main-list-collections has pagination, featured_image, title, sort setting, and empty state', () => {
  assert.match(src, /paginate\s+collections\s+by/);
  assert.match(src, /render\s+'pagination'/);
  assert.match(src, /collection\.featured_image/);
  assert.match(src, /collection\.title/);
  assert.match(src, /"id":\s*"sort"/);
  assert.match(src, /collections\.empty/);
});
