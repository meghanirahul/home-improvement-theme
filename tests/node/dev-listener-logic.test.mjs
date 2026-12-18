/**
 * dev-listener-logic.test.mjs
 *
 * Tests for OWNED_RE, parseFrame(), and classifyStack() in assets/dev--listener-logic.js.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OWNED_RE, parseFrame, classifyStack } from '../../assets/dev--listener-logic.js';

test('Chrome theme-only stack classifies as theme', () => {
  const stack = [
    'Error',
    '    at document.addEventListener (https://example.myshopify.com/cdn/shop/t/1/assets/dev--instrument.js?v=1:132:17)',
    '    at IronwoodDialog.init (https://example.myshopify.com/cdn/shop/t/1/assets/component--dialog.js?v=2:44:14)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.deepStrictEqual(res.top, {
    url: 'https://example.myshopify.com/cdn/shop/t/1/assets/component--dialog.js',
    file: 'component--dialog.js',
    line: 44,
    col: 14,
  });
});

test('foreign-only stack classifies as foreign', () => {
  const stack = [
    'Error',
    '    at document.addEventListener (https://cdn.shopify.com/s/files/assets/dev--instrument.js:132:17)',
    '    at registerVis (https://cdn.shopify.com/shopifycloud/storefront/assets/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js?v=9:1:116763)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.deepStrictEqual(res.top, {
    url: 'https://cdn.shopify.com/shopifycloud/storefront/assets/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js',
    file: 'b1213a1c2wc659c192pbb476f8cmde3b20dcm.js',
    line: 1,
    col: 116763,
  });
});

test('foreign frame on top with theme frame below classifies as theme', () => {
  const stack = [
    'Error',
    '    at document.addEventListener (https://shop.example/assets/dev--instrument.js:10:5)',
    '    at wrapAdd (https://cdn.shopify.com/shopifycloud/wrapper.js:20:3)',
    '    at initMenu (https://shop.example/assets/component--drawer.js:88:12)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.strictEqual(res.top.file, 'wrapper.js');
});

test('only dev--instrument.js frames classifies as unknown with top null', () => {
  const stack = [
    'Error',
    '    at _capture (https://shop.example/assets/dev--instrument.js?v=5:70:11)',
    '    at document.addEventListener (https://shop.example/assets/dev--instrument.js?v=5:140:9)',
  ].join('\n');
  assert.deepStrictEqual(classifyStack(stack), { origin: 'unknown', top: null });
});

test('empty string classifies as unknown with top null', () => {
  assert.deepStrictEqual(classifyStack(''), { origin: 'unknown', top: null });
  assert.deepStrictEqual(classifyStack('   \n  '), { origin: 'unknown', top: null });
});

test('non-string input classifies as unknown with top null', () => {
  assert.deepStrictEqual(classifyStack(null), { origin: 'unknown', top: null });
  assert.deepStrictEqual(classifyStack(undefined), { origin: 'unknown', top: null });
  assert.deepStrictEqual(classifyStack(42), { origin: 'unknown', top: null });
  assert.deepStrictEqual(classifyStack({}), { origin: 'unknown', top: null });
});

test('query string and hash are stripped from url and file', () => {
  const frame = parseFrame(
    '    at handler (https://shop.example/assets/core--events.js?v=12345&enable=1#frag:19:7)'
  );
  assert.deepStrictEqual(frame, {
    url: 'https://shop.example/assets/core--events.js',
    file: 'core--events.js',
    line: 19,
    col: 7,
  });
});

test('Firefox stack format fn@URL:L:C is parsed and classified', () => {
  const stack = [
    '_cap@https://shop.example/assets/dev--instrument.js:12:3',
    'setup@https://shop.example/assets/component--tabs.js?v=2:55:9',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.deepStrictEqual(res.top, {
    url: 'https://shop.example/assets/component--tabs.js',
    file: 'component--tabs.js',
    line: 55,
    col: 9,
  });
});

test('anonymous Chrome frame without parens (at URL:L:C) is parsed', () => {
  const stack = [
    'Error',
    '    at https://cdn.shopify.com/shopifycloud/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.deepStrictEqual(res.top, {
    url: 'https://cdn.shopify.com/shopifycloud/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js',
    file: 'b1213a1c2wc659c192pbb476f8cmde3b20dcm.js',
    line: 1,
    col: 116763,
  });
});

test('OWNED_RE matches theme.js and theme-i18n.js, rejects mytheme.js and theme.js.map', () => {
  assert.strictEqual(OWNED_RE.test('theme.js'), true);
  assert.strictEqual(OWNED_RE.test('theme-i18n.js'), true);
  assert.strictEqual(OWNED_RE.test('mytheme.js'), false);
  assert.strictEqual(OWNED_RE.test('theme.js.map'), false);
});

test('OWNED_RE matches core--ui-logic.js', () => {
  assert.strictEqual(OWNED_RE.test('core--ui-logic.js'), true);
  const res = classifyStack('at x (https://shop.example/assets/core--ui-logic.js:5:2)');
  assert.strictEqual(res.origin, 'theme');
});

test('OWNED_RE matches dev--harness.js', () => {
  assert.strictEqual(OWNED_RE.test('dev--harness.js'), true);
  const res = classifyStack('at _h18e (https://shop.example/assets/dev--harness.js:990:11)');
  assert.strictEqual(res.origin, 'theme');
});

test('parseFrame returns null for invalid lines and non-strings', () => {
  assert.strictEqual(parseFrame('Error'), null);
  assert.strictEqual(parseFrame(''), null);
  assert.strictEqual(parseFrame(null), null);
  assert.strictEqual(parseFrame('    at native ([native code])'), null);
});
