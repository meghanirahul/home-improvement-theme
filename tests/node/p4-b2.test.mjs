import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { shouldFetchRecommendations } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B2: shouldFetchRecommendations fetches once from a valid relative URL', () => {
  assert.equal(shouldFetchRecommendations({ loaded: false, inFlight: false, url: '/recommendations/products?intent=related' }), true);
  assert.equal(shouldFetchRecommendations({ loaded: true, inFlight: false, url: '/recommendations/products' }), false);
  assert.equal(shouldFetchRecommendations({ loaded: false, inFlight: true, url: '/recommendations/products' }), false);
  assert.equal(shouldFetchRecommendations({ loaded: false, inFlight: false, url: '' }), false);
  assert.equal(shouldFetchRecommendations({ loaded: false, inFlight: false, url: '//evil.example/rec' }), false);
  assert.equal(shouldFetchRecommendations({ loaded: false, inFlight: false, url: 'https://evil.example/rec' }), false);
  assert.equal(shouldFetchRecommendations(null), false);
});

test('B2: product-recommendations section has enabled_on product, data-url, performed guard, and no injected scripts', () => {
  const liquid = read('sections/product-recommendations.liquid');
  assert.match(liquid, /"enabled_on"\s*:\s*\{\s*"templates"\s*:\s*\["product"\]\s*\}/);
  assert.match(liquid, /routes\.product_recommendations_url/);
  assert.match(liquid, /intent=related/);
  assert.match(liquid, /recommendations\.performed\? and recommendations\.products_count > 0/);
  assert.match(liquid, /render 'product-card'/);
  const contentIdx = liquid.indexOf('<div class="page-width" data-recommendations-content>');
  const scriptIdx = liquid.indexOf('<script');
  assert.ok(scriptIdx > -1 && contentIdx > scriptIdx, 'Host scripts must live outside data-recommendations-content');
});

test('B2: complementary-products section uses performed guard and has no script tags', () => {
  const liquid = read('sections/complementary-products.liquid');
  assert.match(liquid, /recommendations\.performed\? and recommendations\.products_count > 0/);
  assert.match(liquid, /render 'product-card'/);
  assert.equal(liquid.includes('<script'), false, 'Injected complementary HTML must not contain script tags');
});

test('B2: main-product complementary block uses intent=complementary and section_id=complementary-products', () => {
  const liquid = read('sections/main-product.liquid');
  const productBlock = read('snippets/product-block.liquid');
  assert.match(productBlock, /when 'complementary'/);
  assert.match(productBlock, /section_id=complementary-products/);
  assert.match(productBlock, /intent=complementary/);
  assert.match(liquid, /component--product-recommendations\.js/);
});

test('B2: component--product-recommendations uses bare imports, IntersectionObserver, AbortController, and fetches once', () => {
  const js = read('assets/component--product-recommendations.js');
  assert.match(js, /from '@ironwood\/core--base-element'/);
  assert.match(js, /from '@ironwood\/core--commerce-logic'/);
  assert.match(js, /shouldFetchRecommendations\(/);
  assert.match(js, /new IntersectionObserver\(/);
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /disconnectedCallback\(\)/);
});

test('B2: product.json includes product-recommendations after main', () => {
  const productJson = JSON.parse(read('templates/product.json'));
  const order = productJson.order;
  const mainIdx = order.indexOf('main');
  const recIdx = order.indexOf('recommendations');
  assert.ok(mainIdx > -1 && recIdx === mainIdx + 1);
  assert.equal(productJson.sections.recommendations.type, 'product-recommendations');
});
