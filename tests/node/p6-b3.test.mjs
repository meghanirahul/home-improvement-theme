import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  pushRecentHandle,
  selectRecentHandles,
  buildRecentCardUrl,
} from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B3: pushRecentHandle deduplicates, keeps newest first, ignores bad handles, caps at 8', () => {
  assert.deepEqual(pushRecentHandle(['b', 'a'], 'a', 8), ['a', 'b']);
  assert.deepEqual(
    pushRecentHandle(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7', 'h8'], 'h9', 8),
    ['h9', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'h7']
  );
  assert.deepEqual(pushRecentHandle(['a'], '../bad', 8), ['a']);
});

test('B3: selectRecentHandles excludes current handle and caps at max', () => {
  assert.deepEqual(selectRecentHandles(['cur', 'a', 'b', 'a', 'c'], { exclude: 'cur', max: 2 }), [
    'a',
    'b',
  ]);
  assert.deepEqual(selectRecentHandles(null, { exclude: 'x', max: 8 }), []);
});

test('B3: buildRecentCardUrl builds locale-aware relative section URL and rejects invalid input', () => {
  assert.equal(
    buildRecentCardUrl('/', 'hammer-drill'),
    '/products/hammer-drill?section_id=recently-viewed-card'
  );
  assert.equal(
    buildRecentCardUrl('/en-in/', 'socket-set'),
    '/en-in/products/socket-set?section_id=recently-viewed-card'
  );
  assert.equal(buildRecentCardUrl('/', '../evil'), null);
  assert.equal(buildRecentCardUrl('https://evil.example/', 'drill'), null);
});

test('B3: recently-viewed uses storage, privacy consent, Clear button, and no-script card section', () => {
  const sec = read('sections/recently-viewed.liquid');
  const card = read('sections/recently-viewed-card.liquid');
  const js = read('assets/component--recently-viewed.js');
  assert.match(sec, /data-recent-clear/);
  assert.match(sec, /\bhidden\b/);
  assert.equal(card.includes('<script'), false);
  assert.match(card, /render 'product-card'/);
  assert.match(js, /from '@ironwood\/core--storage'/);
  assert.match(js, /from '@ironwood\/core--privacy'/);
  assert.match(js, /canPersistNonEssential\(\)/);
  assert.match(js, /new AbortController\(\)/);
});
