import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isMatchingSection, shouldUpdateUrl } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('A1: shouldUpdateUrl returns false only for explicit "false"', () => {
  assert.equal(shouldUpdateUrl('false'), false);
  assert.equal(shouldUpdateUrl(' FALSE '), false);
  assert.equal(shouldUpdateUrl('true'), true);
  assert.equal(shouldUpdateUrl(''), true);
  assert.equal(shouldUpdateUrl(null), true);
  assert.equal(shouldUpdateUrl(undefined), true);
});

test('A1: isMatchingSection matches exact trimmed section IDs', () => {
  assert.equal(isMatchingSection('sec-1', 'sec-1'), true);
  assert.equal(isMatchingSection(' sec-1 ', 'sec-1'), true);
  assert.equal(isMatchingSection('sec-1', 'sec-2'), false);
  assert.equal(isMatchingSection('sec-1', ''), false);
  assert.equal(isMatchingSection('sec-1', null), false);
  assert.equal(isMatchingSection('sec-1', undefined), false);
  assert.equal(isMatchingSection('', 'sec-2'), true);
  assert.equal(isMatchingSection(null, 'sec-2'), true);
});

test('A1: variant-picker restores committed state when OK response lacks [data-variant-state]', () => {
  const src = read('assets/component--variant-picker.js');
  const nextStateIdx = src.indexOf("const nextState = doc.querySelector('[data-variant-state]')");
  const swapIdx = src.indexOf("const nextPickerInner = doc.querySelector('[data-variant-picker]')");
  assert.ok(nextStateIdx > -1 && swapIdx > -1 && nextStateIdx < swapIdx);
  assert.match(src, /if \(!nextState\)\s*\{\s*this\._restoreCommitted\(\);\s*return;\s*\}/);
});

test('A1: variant-picker emits sectionId and guards replaceState with data-update-url', () => {
  const src = read('assets/component--variant-picker.js');
  assert.match(src, /shouldUpdateUrl\(this\.getAttribute\('data-update-url'\)\)/);
  assert.match(src, /sectionId:\s*this\._sectionId \|\| null/);
  const replaceCalls = src.match(/window\.history\.replaceState/g) || [];
  assert.equal(replaceCalls.length, 2);
  assert.match(src, /if \(this\._updateUrl\)\s*\{\s*const nextUrl = buildVariantUrl\(targetUrl/);
  assert.match(src, /if \(this\._updateUrl\)\s*\{\s*const nextBrowserUrl = buildVariantUrl/);
});

test('A1: product-gallery reads data-section-id and ignores other sections on VARIANT_CHANGED', () => {
  const js = read('assets/component--product-gallery.js');
  assert.match(js, /this\.getAttribute\('data-section-id'\)/);
  assert.match(js, /isMatchingSection\(this\._sectionId,\s*detail\.sectionId\)/);
  const liquid = read('snippets/product-gallery.liquid');
  assert.match(liquid, /data-section-id="\{\{\s*section_id\s*\}\}"/);
});
