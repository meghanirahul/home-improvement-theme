import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-article.liquid'), 'utf8');

test('R01: main-article renders published_at, paginated comments, form with errors/success, moderated/unmoderated, and disabled state', () => {
  assert.match(src, /article\.published_at/);
  assert.match(src, /blog\.comments_enabled\?/);
  assert.match(src, /paginate\s+article\.comments\s+by/);
  assert.match(src, /render\s+'pagination'/);
  assert.match(src, /form\s+'new_comment',\s*article/);
  assert.match(src, /form\.posted_successfully\?/);
  assert.match(src, /form\.errors/);
  assert.match(src, /blog\.moderated\?/);
  assert.match(src, /comment\.status\s*==\s*'pending'/);
  assert.match(src, /blog\.comments_disabled/);
});
