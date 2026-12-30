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

function getTag(source, tagName) {
  const m = source.match(new RegExp(`<${tagName}\\b[^>]*>`, 's'));
  return m ? m[0] : '';
}

test('A3: product-recommendations host is not hidden on server render and has no padding before load', () => {
  const liquid = read('sections/product-recommendations.liquid');
  const openTag = getTag(liquid, 'ironwood-product-recommendations');
  assert.ok(openTag, 'expected <ironwood-product-recommendations> tag');
  assert.equal(/\bhidden\b/.test(openTag), false, 'observed element must not be hidden on server render');
  assert.equal(/\bsection-padding\b/.test(openTag), false, 'must not render empty section padding while loading');
});

test('A3: complementary-products host is not hidden on server render', () => {
  const liquid = read('snippets/product-block.liquid');
  const idx = liquid.indexOf("when 'complementary'");
  assert.ok(idx > -1);
  const block = liquid.slice(idx, liquid.indexOf("when 'sticky_atc'"));
  const openTag = getTag(block, 'ironwood-product-recommendations');
  assert.ok(openTag, 'expected <ironwood-product-recommendations> tag in complementary block');
  assert.equal(/\bhidden\b/.test(openTag), false, 'observed complementary element must not be hidden on server render');
});

test('A3: CSS suppresses empty box, border, and heading until data-loaded="true"', () => {
  const css = read('assets/section--product-recommendations.css');
  assert.match(css, /\.product-recommendations\[data-loaded="true"\]/);
  assert.match(css, /\.complementary-products\[data-loaded="true"\]/);
  assert.match(css, /\.complementary-products:not\(\[data-loaded="true"\]\)\s*\.complementary-products__heading\s*\{[^}]*display:\s*none/);
  assert.doesNotMatch(css, /^\.complementary-products\s*\{[^}]*border-block-start/m);
  assert.doesNotMatch(css, /^\.complementary-products\s*\{[^}]*padding-block-start/m);
});

test('A3: component sets data-loaded="true" on success and hides only on empty/error', () => {
  const js = read('assets/component--product-recommendations.js');
  assert.match(js, /setAttribute\('data-loaded',\s*'true'\)/);
  assert.match(js, /removeAttribute\('data-loaded'\)/);
  assert.match(js, /this\.hidden = true;/);
});
