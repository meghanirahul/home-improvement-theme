import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  buildFacetUrls,
  buildFacetFetchUrl,
} from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('C2: buildFacetUrls strips blank, page, and section_id params and builds both URLs', () => {
  const res = buildFacetUrls(
    '/collections/drills',
    [
      ['filter.v.availability', '1'],
      ['filter.v.price.gte', ''],
      ['filter.v.price.lte', '250'],
      ['sort_by', 'price-ascending'],
      ['page', '3'],
      ['section_id', 'old'],
    ],
    'template--123__main'
  );
  assert.deepEqual(res, {
    browserUrl: '/collections/drills?filter.v.availability=1&filter.v.price.lte=250&sort_by=price-ascending',
    fetchUrl: '/collections/drills?filter.v.availability=1&filter.v.price.lte=250&sort_by=price-ascending&section_id=template--123__main',
  });
});

test('C2: buildFacetUrls rejects cross-origin, protocol-relative, and invalid inputs', () => {
  assert.equal(buildFacetUrls('//evil.example/x', [], 'sec'), null);
  assert.equal(buildFacetUrls('https://evil.example/x', [], 'sec'), null);
  assert.equal(buildFacetUrls('', [], 'sec'), null);
  assert.equal(buildFacetUrls('/collections/all', [], ''), null);
});

test('C2: buildFacetFetchUrl preserves pagination/filters and attaches section_id', () => {
  const res = buildFacetFetchUrl('/collections/drills?page=2&sort_by=best-selling#top', 'sec-1');
  assert.deepEqual(res, {
    browserUrl: '/collections/drills?page=2&sort_by=best-selling#top',
    fetchUrl: '/collections/drills?page=2&sort_by=best-selling&section_id=sec-1',
  });
  assert.equal(buildFacetFetchUrl('https://evil.example/x', 'sec-1'), null);
  assert.equal(buildFacetFetchUrl('//evil.example/x', 'sec-1'), null);
});

test('C2: component--facets satisfies contract (pushState, popstate, aria-live, aria-busy, abort, fallback, focus)', () => {
  const js = read('assets/component--facets.js');
  const col = read('sections/main-collection.liquid');
  assert.match(js, /from '@ironwood\/core--base-element'/);
  assert.match(js, /from '@ironwood\/core--commerce-logic'/);
  assert.match(js, /history\.pushState/);
  assert.match(js, /popstate/);
  assert.match(js, /aria-busy/);
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /createSequence\(\)/);
  assert.match(js, /window\.location\.assign/);
  assert.match(js, /_captureOpenGroups/);
  assert.match(js, /_restoreOpenGroups/);
  assert.match(js, /focus\(/);
  assert.match(col, /<ironwood-facets data-section-id="\{\{ section\.id \}\}">/);
  assert.match(col, /aria-live="polite"[^>]*data-facets-live/);
  assert.match(col, /component--facets\.js/);
  assert.match(col, /component--product-form\.js/);
});
