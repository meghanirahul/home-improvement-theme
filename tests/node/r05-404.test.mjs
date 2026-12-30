import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-404.liquid'), 'utf8');

test('R05: main-404 has clear message, search form, and home link', () => {
  assert.match(src, /404\.not_found/);
  assert.match(src, /action="\{\{\s*routes\.search_url\s*\}\}"/);
  assert.match(src, /role="search"/);
  assert.match(src, /name="q"/);
  assert.match(src, /href="\{\{\s*routes\.root_url\s*\}\}"/);
});
