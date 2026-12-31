import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function extractRuleBody(css, selectorPattern) {
  const re = new RegExp(`${selectorPattern}\\s*\\{([^}]*)\\}`, 'm');
  const m = css.match(re);
  return m ? m[1] : null;
}

test('B01: .product-card__badge sits above .media and stretched card link', () => {
  const css = read('assets/component--product-card.css');
  const body = extractRuleBody(css, '\\.product-card__badge');
  assert.ok(body, '.product-card__badge rule should exist');
  assert.match(
    body,
    /z-index:\s*calc\(var\(--z-raised\)\s*\+\s*1\)\s*;/,
    `expected z-index: calc(var(--z-raised) + 1); in .product-card__badge, got:\n${body}`
  );
});

test('B02: .product-gallery__slide uses scroll-snap-stop: normal', () => {
  const css = read('assets/section--main-product.css');
  const body = extractRuleBody(css, '\\.product-gallery__slide');
  assert.ok(body, '.product-gallery__slide rule should exist');
  assert.match(
    body,
    /scroll-snap-stop:\s*normal\s*;/,
    `expected scroll-snap-stop: normal; in .product-gallery__slide, got:\n${body}`
  );
});

test('B03: .facets__sidebar has inline-start padding so checkboxes and focus rings are not clipped', () => {
  const css = read('assets/section--facets.css');
  const m = css.match(/\.facets__sidebar\s*\{([^}]*overflow-y:\s*auto;[^}]*)\}/m);
  assert.ok(m, 'scrollable desktop .facets__sidebar rule should exist');
  const body = m[1];
  assert.match(
    body,
    /padding-inline-start:\s*(?!0\b)[^;]+;/,
    `expected non-zero padding-inline-start on desktop .facets__sidebar, got:\n${body}`
  );
});
