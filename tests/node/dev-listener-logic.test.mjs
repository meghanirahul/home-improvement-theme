/**
 * dev-listener-logic.test.mjs
 *
 * Tests for OWNED_RE, parseFrame(), and classifyStack() in assets/dev--listener-logic.js.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OWNED_RE, parseFrame, classifyStack, diffByOrigin } from '../../assets/dev--listener-logic.js';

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
    fn: 'IronwoodDialog.init',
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
    fn: 'registerVis',
  });
});

test('foreign frame on top with theme frame below classifies as theme', () => {
  // Rule 5 (fail-closed): 1st remaining frame is foreign, 2nd remaining frame is owned -> theme.
  const stack = [
    'Error',
    '    at document.addEventListener (https://shop.example/assets/dev--instrument.js:10:5)',
    '    at wrapAdd (https://cdn.shopify.com/shopifycloud/wrapper.js:20:3)',
    '    at initMenu (https://shop.example/assets/component--drawer.js:88:12)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.strictEqual(res.top.file, 'wrapper.js');
  assert.strictEqual(res.viaTheme, false);
  assert.strictEqual(res.caller, null);
});

test('only dev--instrument.js frames classifies as unknown with top null', () => {
  const stack = [
    'Error',
    '    at _capture (https://shop.example/assets/dev--instrument.js?v=5:70:11)',
    '    at document.addEventListener (https://shop.example/assets/dev--instrument.js?v=5:140:9)',
  ].join('\n');
  assert.deepStrictEqual(classifyStack(stack), {
    origin: 'unknown',
    top: null,
    viaTheme: false,
    caller: null,
  });
});

test('empty string classifies as unknown with top null', () => {
  assert.deepStrictEqual(classifyStack(''), {
    origin: 'unknown',
    top: null,
    viaTheme: false,
    caller: null,
  });
  assert.deepStrictEqual(classifyStack('   \n  '), {
    origin: 'unknown',
    top: null,
    viaTheme: false,
    caller: null,
  });
});

test('non-string input classifies as unknown with top null', () => {
  const expected = { origin: 'unknown', top: null, viaTheme: false, caller: null };
  assert.deepStrictEqual(classifyStack(null), expected);
  assert.deepStrictEqual(classifyStack(undefined), expected);
  assert.deepStrictEqual(classifyStack(42), expected);
  assert.deepStrictEqual(classifyStack({}), expected);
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
    fn: 'handler',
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
    fn: 'setup',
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
    fn: null,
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
  assert.strictEqual(parseFrame('    at new Promise (<anonymous>)'), null);
});

test('observed real wpm stack via IronwoodDialog.open -> foreign, viaTheme true', () => {
  const stack = [
    'Error',
    '    at document.addEventListener (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/dev--instrument.js?v=1:170:15)',
    '    at https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763',
    '    at new Promise (<anonymous>)',
    '    at Br (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116700)',
    '    at i (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116500)',
    '    at a (https://example.invalid/event-observer-collector.js:2:551)',
    '    at IronwoodDialog.open (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js?v=2:112:9)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.strictEqual(res.viaTheme, true);
  assert.strictEqual(res.top.file, 'b1213a1c2wc659c192pbb476f8cmde3b20dcm.js');
  assert.deepStrictEqual(res.caller, {
    file: 'component--dialog.js',
    line: 112,
    col: 9,
    fn: 'IronwoodDialog.open',
  });
});

test('observed real wpm stack via _h2_nestedScrollLock (dev--harness.js) -> foreign, viaTheme true', () => {
  const stack = [
    'Error',
    '    at https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763',
    '    at new Promise (<anonymous>)',
    '    at Br (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116700)',
    '    at _h2_nestedScrollLock (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/dev--harness.js:220:7)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.strictEqual(res.viaTheme, true);
  assert.deepStrictEqual(res.caller, {
    file: 'dev--harness.js',
    line: 220,
    col: 7,
    fn: '_h2_nestedScrollLock',
  });
});

test('theme top frame classifies as theme with viaTheme false and caller null', () => {
  const stack = [
    'Error',
    '    at IronwoodTabs.init (https://shop.example/assets/component--tabs.js?v=1:30:5)',
    '    at run (https://shop.example/assets/dev--harness.js:400:3)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.strictEqual(res.viaTheme, false);
  assert.strictEqual(res.caller, null);
});

test('foreign frame directly above owned frame classifies as theme (rule 5)', () => {
  const stack = [
    'Error',
    '    at shim (https://cdn.example/foreign-shim.js:10:2)',
    '    at IronwoodDrawer.open (https://shop.example/assets/component--drawer.js:75:11)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.strictEqual(res.viaTheme, false);
  assert.strictEqual(res.caller, null);
});

test('leading HTMLDocument.addEventListener foreign wrapper then owned frame -> theme', () => {
  const stack = [
    'Error',
    '    at HTMLDocument.addEventListener (https://cdn.example/foreign.js:5:12)',
    '    at IronwoodAccordion.init (https://shop.example/assets/component--accordion.js:42:9)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'theme');
  assert.strictEqual(res.top.file, 'component--accordion.js');
  assert.strictEqual(res.viaTheme, false);
  assert.strictEqual(res.caller, null);
});

test('leading addEventListener wrapper then only foreign frames -> foreign, viaTheme false', () => {
  const stack = [
    'Error',
    '    at addEventListener (https://cdn.example/wrapper.js:3:9)',
    '    at tracker (https://cdn.example/analytics.js:99:4)',
    '    at boot (https://cdn.example/analytics.js:10:1)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.strictEqual(res.top.file, 'analytics.js');
  assert.strictEqual(res.viaTheme, false);
  assert.strictEqual(res.caller, null);
});

test('foreign top, two foreign frames, then owned frame deeper -> foreign, viaTheme true', () => {
  const stack = [
    'Error',
    '    at reg (https://cdn.example/f1.js:1:10)',
    '    at mid1 (https://cdn.example/f2.js:2:20)',
    '    at mid2 (https://cdn.example/f3.js:3:30)',
    '    at handleClick (https://shop.example/assets/component--dialog.js:90:4)',
  ].join('\n');
  const res = classifyStack(stack);
  assert.strictEqual(res.origin, 'foreign');
  assert.strictEqual(res.viaTheme, true);
  assert.strictEqual(res.top.file, 'f1.js');
  assert.deepStrictEqual(res.caller, {
    file: 'component--dialog.js',
    line: 90,
    col: 4,
    fn: 'handleClick',
  });
});

test('parseFrame extracts fn for Chrome, Firefox, and no-fn forms', () => {
  assert.strictEqual(
    parseFrame('    at IronwoodDialog.open (https://shop.example/assets/component--dialog.js:12:3)').fn,
    'IronwoodDialog.open'
  );
  assert.strictEqual(
    parseFrame('    at https://shop.example/assets/component--dialog.js:12:3').fn,
    null
  );
  assert.strictEqual(
    parseFrame('myHandler@https://shop.example/assets/component--dialog.js:12:3').fn,
    'myHandler'
  );
  assert.strictEqual(
    parseFrame('@https://shop.example/assets/component--dialog.js:12:3').fn,
    null
  );
});

// ─── diffByOrigin() tests (Batch 2m.2) ───────────────────────────────────────

const STACK_THEME_LOAD = [
  'Error',
  '    at IronwoodDialog.on (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/core--base-element.js:1:575)',
  '    at IronwoodDialog._bindDelegatedTrigger (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js:1:1262)',
  '    at IronwoodDialog.init (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js:1:1061)',
  '    at IronwoodDialog.connectedCallback (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/core--base-element.js:1:166)',
].join('\n');

const STACK_THEME_L1 = [
  'Error',
  '    at IronwoodDialog.on (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/core--base-element.js:1:575)',
  '    at IronwoodDialog._bindDelegatedTrigger (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js:1:1262)',
  '    at IronwoodDialog.init (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js:1:1061)',
  '    at IronwoodDialog.connectedCallback (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/core--base-element.js:1:166)',
  '    at _l1_leakSimulation (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/dev--harness.js:7:1646)',
].join('\n');

const STACK_WPM = [
  'Error',
  '    at registerVis (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763)',
  '    at Br (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116700)',
].join('\n');

const STACK_FOREIGN_VIA_THEME = [
  'Error',
  '    at registerVis (https://demo-zzhohmdk.myshopify.com/cdn/wpm/b1213a1c2wc659c192pbb476f8cmde3b20dcm.js:1:116763)',
  '    at mid (https://example.invalid/observer.js:2:10)',
  '    at IronwoodDialog.open (https://demo-zzhohmdk.myshopify.com/cdn/shop/t/1/assets/component--dialog.js:112:9)',
].join('\n');

test('diffByOrigin (a): replaced theme stack for same key -> net 0, live 7->7', () => {
  const before = [{ key: 'document|click', stack: STACK_THEME_LOAD, count: 7 }];
  const after = [{ key: 'document|click', stack: STACK_THEME_L1, count: 7 }];
  const d = diffByOrigin(before, after);
  assert.strictEqual(d.theme.net, 0);
  assert.strictEqual(d.theme.liveBefore, 7);
  assert.strictEqual(d.theme.liveAfter, 7);
  assert.strictEqual(d.unknown.net, 0);
  assert.strictEqual(d.foreignViaTheme.net, 0);
  assert.strictEqual(d.foreignOther.net, 0);
});

test('diffByOrigin (b): real leak on same key 7->10 -> theme.net 3', () => {
  const before = [{ key: 'document|click', stack: STACK_THEME_LOAD, count: 7 }];
  const after = [{ key: 'document|click', stack: STACK_THEME_L1, count: 10 }];
  const d = diffByOrigin(before, after);
  assert.strictEqual(d.theme.net, 3);
  assert.strictEqual(d.theme.liveBefore, 7);
  assert.strictEqual(d.theme.liveAfter, 10);
  assert.deepStrictEqual(d.theme.keys[0], {
    key: 'document|click',
    before: 7,
    after: 10,
    net: 3,
  });
});

test('diffByOrigin (c): decrease on key X does not offset growth on key Y', () => {
  const before = [
    { key: 'document|x', stack: STACK_THEME_LOAD, count: 7 },
    { key: 'document|y', stack: STACK_THEME_LOAD, count: 2 },
  ];
  const after = [
    { key: 'document|x', stack: STACK_THEME_L1, count: 4 },
    { key: 'document|y', stack: STACK_THEME_L1, count: 4 },
  ];
  const d = diffByOrigin(before, after);
  assert.strictEqual(d.theme.net, 2);
  assert.strictEqual(d.theme.liveBefore, 9);
  assert.strictEqual(d.theme.liveAfter, 8);
  assert.strictEqual(d.theme.keys[0].key, 'document|y');
  assert.strictEqual(d.theme.keys[0].net, 2);
  assert.strictEqual(d.theme.keys[1].key, 'document|x');
  assert.strictEqual(d.theme.keys[1].net, -3);
});

test('diffByOrigin (d): foreign wpm groups land in foreignOther, never affect theme.net', () => {
  const before = [{ key: 'document|click', stack: STACK_THEME_LOAD, count: 7 }];
  const after = [
    { key: 'document|click', stack: STACK_THEME_L1, count: 7 },
    { key: 'document|visibilitychange', stack: STACK_WPM, count: 97 },
  ];
  const d = diffByOrigin(before, after);
  assert.strictEqual(d.theme.net, 0);
  assert.strictEqual(d.foreignOther.net, 97);
  assert.strictEqual(d.foreignOther.liveAfter, 97);
  assert.strictEqual(d.foreignViaTheme.net, 0);
  assert.strictEqual(d.unknown.net, 0);
});

test('diffByOrigin (e): foreign top with owned frame deeper lands in foreignViaTheme', () => {
  const d = diffByOrigin([], [
    { key: 'document|visibilitychange', stack: STACK_FOREIGN_VIA_THEME, count: 4 },
  ]);
  assert.strictEqual(d.foreignViaTheme.net, 4);
  assert.strictEqual(d.foreignViaTheme.liveAfter, 4);
  assert.strictEqual(d.foreignOther.net, 0);
  assert.strictEqual(d.theme.net, 0);
  assert.strictEqual(d.unknown.net, 0);
});

test('diffByOrigin (f): overflow key routes to unknown bucket', () => {
  const d = diffByOrigin([], [
    { key: 'overflow', stack: STACK_THEME_LOAD, count: 5 },
  ]);
  assert.strictEqual(d.unknown.net, 5);
  assert.strictEqual(d.unknown.liveAfter, 5);
  assert.strictEqual(d.theme.net, 0);
  assert.strictEqual(d.foreignViaTheme.net, 0);
  assert.strictEqual(d.foreignOther.net, 0);
});

test('diffByOrigin (g): empty and non-array inputs return zeroed buckets without throwing', () => {
  const zero = { liveBefore: 0, liveAfter: 0, net: 0, keys: [] };
  const expected = { theme: zero, unknown: zero, foreignViaTheme: zero, foreignOther: zero };
  assert.deepStrictEqual(diffByOrigin([], []), expected);
  assert.deepStrictEqual(diffByOrigin(null, undefined), expected);
  assert.deepStrictEqual(diffByOrigin('bad', 123), expected);
  assert.deepStrictEqual(diffByOrigin({}, []), expected);
});

test('diffByOrigin (h): missing, negative, and NaN counts coerce to 0', () => {
  const d = diffByOrigin(
    [{ key: 'document|a', stack: STACK_THEME_LOAD }],
    [
      { key: 'document|a', stack: STACK_THEME_LOAD, count: -3 },
      { key: 'document|b', stack: STACK_THEME_LOAD, count: Number.NaN },
      { key: 'document|c', stack: STACK_THEME_LOAD },
    ]
  );
  assert.strictEqual(d.theme.liveBefore, 0);
  assert.strictEqual(d.theme.liveAfter, 0);
  assert.strictEqual(d.theme.net, 0);
});
