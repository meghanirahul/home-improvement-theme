import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-blog.liquid'), 'utf8');

test('R02: main-blog has pagination, image, linked title, excerpt_or_content, tag filter, and empty state', () => {
  assert.match(src, /paginate\s+blog\.articles\s+by/);
  assert.match(src, /render\s+'pagination'/);
  assert.match(src, /article\.image/);
  assert.match(src, /href="\{\{\s*article\.url\s*\}\}"/);
  assert.match(src, /article\.excerpt_or_content/);
  assert.match(src, /blog\.all_tags/);
  assert.match(src, /\/tagged\//);
  assert.match(src, /blog\.general\.no_articles/);
});
