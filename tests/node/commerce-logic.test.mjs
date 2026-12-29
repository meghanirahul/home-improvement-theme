import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildSectionUrl,
  isSameProductUrl,
  buildVariantUrl,
  extractSectionHtml,
  clampCartQty,
  buildCartError,
  buyState,
  addOutcome,
} from '../../assets/core--commerce-logic.js';

// ─── buildSectionUrl ──────────────────────────────────────────────────────────

test('buildSectionUrl: builds relative URL with section_id and option_values in order', () => {
  assert.equal(
    buildSectionUrl('/products/brass-lamp', 'template--123__main', ['102', '99']),
    '/products/brass-lamp?section_id=template--123__main&option_values=102,99'
  );
});

test('buildSectionUrl: preserves existing query params and replaces section_id/option_values', () => {
  assert.equal(
    buildSectionUrl(
      '/products/brass-lamp?view=alt&section_id=old&option_values=1,2&ref=nav',
      'new-sec',
      ['a', 'b']
    ),
    '/products/brass-lamp?view=alt&ref=nav&section_id=new-sec&option_values=a,b'
  );
});

test('buildSectionUrl: omits option_values when array is empty or missing', () => {
  assert.equal(
    buildSectionUrl('/products/vase', 'main-product', []),
    '/products/vase?section_id=main-product'
  );
  assert.equal(
    buildSectionUrl('/products/vase', 'main-product'),
    '/products/vase?section_id=main-product'
  );
});

test('buildSectionUrl: filters blank, null, and undefined option value IDs', () => {
  assert.equal(
    buildSectionUrl('/products/vase', 'main-product', [null, '10', '', undefined, '20']),
    '/products/vase?section_id=main-product&option_values=10,20'
  );
});

test('buildSectionUrl: preserves hash fragment when present', () => {
  assert.equal(
    buildSectionUrl('/products/vase?a=1#specs', 'main', ['5']),
    '/products/vase?a=1&section_id=main&option_values=5#specs'
  );
});

test('buildSectionUrl: returns null for invalid productUrl or sectionId', () => {
  assert.equal(buildSectionUrl('', 'main', ['1']), null);
  assert.equal(buildSectionUrl('   ', 'main', ['1']), null);
  assert.equal(buildSectionUrl(null, 'main', ['1']), null);
  assert.equal(buildSectionUrl('/products/vase', '', ['1']), null);
  assert.equal(buildSectionUrl('/products/vase', null, ['1']), null);
  assert.equal(buildSectionUrl('https://evil.example/products/vase', 'main', ['1']), null);
  assert.equal(buildSectionUrl('//evil.example/products/vase', 'main', ['1']), null);
  assert.equal(buildSectionUrl('products/vase', 'main', ['1']), null);
});

// ─── isSameProductUrl ─────────────────────────────────────────────────────────

test('isSameProductUrl: returns true when pathnames match despite query/hash/origin', () => {
  assert.equal(
    isSameProductUrl(
      'https://shop.example/products/lamp?variant=111#details',
      '/products/lamp?variant=222#top'
    ),
    true
  );
});

test('isSameProductUrl: returns false when pathnames differ', () => {
  assert.equal(isSameProductUrl('/products/lamp', '/products/vase'), false);
});

test('isSameProductUrl: returns true for empty, null, or undefined next', () => {
  assert.equal(isSameProductUrl('/products/lamp', ''), true);
  assert.equal(isSameProductUrl('/products/lamp', '   '), true);
  assert.equal(isSameProductUrl('/products/lamp', null), true);
  assert.equal(isSameProductUrl('/products/lamp', undefined), true);
});

test('isSameProductUrl: returns false for empty current with non-empty next', () => {
  assert.equal(isSameProductUrl('', '/products/lamp'), false);
  assert.equal(isSameProductUrl(null, '/products/lamp'), false);
});

test('isSameProductUrl: never throws on non-string next', () => {
  assert.equal(isSameProductUrl('/products/lamp', 123), false);
});

// ─── buildVariantUrl ──────────────────────────────────────────────────────────

test('buildVariantUrl: sets variant and drops option_values and section_id while keeping query and hash', () => {
  assert.equal(
    buildVariantUrl(
      '/products/lamp?ref=grid&option_values=1,2&section_id=sec1#gallery',
      '987654'
    ),
    '/products/lamp?ref=grid&variant=987654#gallery'
  );
});

test('buildVariantUrl: replaces existing variant param', () => {
  assert.equal(
    buildVariantUrl('/products/lamp?variant=111&foo=bar', 222),
    '/products/lamp?variant=222&foo=bar'
  );
});

test('buildVariantUrl: drops variant when variantId is missing or empty', () => {
  assert.equal(
    buildVariantUrl('/products/lamp?variant=111&option_values=3&section_id=s', null),
    '/products/lamp'
  );
  assert.equal(
    buildVariantUrl('/products/lamp?variant=111&keep=1#top', ''),
    '/products/lamp?keep=1#top'
  );
  assert.equal(
    buildVariantUrl('/products/lamp?variant=111', undefined),
    '/products/lamp'
  );
});

test('buildVariantUrl: handles full origin URL and returns relative path+query+hash', () => {
  assert.equal(
    buildVariantUrl('https://shop.example/products/lamp?a=1#h', '42'),
    '/products/lamp?a=1&variant=42#h'
  );
});

test('buildVariantUrl: returns null for invalid currentUrl', () => {
  assert.equal(buildVariantUrl('', '1'), null);
  assert.equal(buildVariantUrl(null, '1'), null);
});

// ─── extractSectionHtml ───────────────────────────────────────────────────────

test('extractSectionHtml: returns HTML string for own matching key', () => {
  assert.equal(
    extractSectionHtml({ 'main-product': '<div>ok</div>' }, 'main-product'),
    '<div>ok</div>'
  );
});

test('extractSectionHtml: returns empty string when section HTML is empty string', () => {
  assert.equal(extractSectionHtml({ sec: '' }, 'sec'), '');
});

test('extractSectionHtml: returns null for missing, non-string, or prototype keys', () => {
  assert.equal(extractSectionHtml({ a: '<b>x</b>' }, 'b'), null);
  assert.equal(extractSectionHtml({ a: 123 }, 'a'), null);
  assert.equal(extractSectionHtml({ a: null }, 'a'), null);
  assert.equal(extractSectionHtml({}, 'toString'), null);
  assert.equal(extractSectionHtml(null, 'a'), null);
  assert.equal(extractSectionHtml(['x'], '0'), null);
  assert.equal(extractSectionHtml({ a: 'x' }, ''), null);
});

// ─── clampCartQty ─────────────────────────────────────────────────────────────

test('clampCartQty: uses defaults min=1, max=null, step=1', () => {
  assert.equal(clampCartQty(5), 5);
  assert.equal(clampCartQty(0), 1);
  assert.equal(clampCartQty(-3), 1);
  assert.equal(clampCartQty(3.9), 3);
});

test('clampCartQty: snaps down to step grid starting from min', () => {
  assert.equal(clampCartQty(1, { min: 1, step: 3 }), 1);
  assert.equal(clampCartQty(3, { min: 1, step: 3 }), 1);
  assert.equal(clampCartQty(4, { min: 1, step: 3 }), 4);
  assert.equal(clampCartQty(6, { min: 1, step: 3 }), 4);
  assert.equal(clampCartQty(8, { min: 2, step: 4 }), 6);
});

test('clampCartQty: clamps to max staying on the step grid from min', () => {
  assert.equal(clampCartQty(10, { min: 1, max: 8, step: 3 }), 7);
  assert.equal(clampCartQty(5, { min: 1, max: 5, step: 1 }), 5);
  assert.equal(clampCartQty(9, { min: 1, max: 5, step: 1 }), 5);
});

test('clampCartQty: returns min for non-numeric qty', () => {
  assert.equal(clampCartQty('abc', { min: 2, max: 10 }), 2);
  assert.equal(clampCartQty(NaN, { min: 3 }), 3);
  assert.equal(clampCartQty(null, { min: 4 }), 4);
  assert.equal(clampCartQty(undefined, { min: 1 }), 1);
  assert.equal(clampCartQty('', { min: 2 }), 2);
  assert.equal(clampCartQty(true, { min: 2 }), 2);
});

test('clampCartQty: returns 0 when max < min', () => {
  assert.equal(clampCartQty(5, { min: 2, max: 1 }), 0);
  assert.equal(clampCartQty(5, { min: 1, max: 0 }), 0);
  assert.equal(clampCartQty('abc', { min: 2, max: 1 }), 0);
});

test('clampCartQty: allows numeric string qty and ignores invalid step', () => {
  assert.equal(clampCartQty('6', { min: 2, max: 10, step: 2 }), 6);
  assert.equal(clampCartQty(4, { min: 1, step: 0 }), 4);
  assert.equal(clampCartQty(4, { min: 1, step: -2 }), 4);
});

// ─── buildCartError ───────────────────────────────────────────────────────────

test('buildCartError: maps status 422 to rejected with description', () => {
  assert.deepEqual(
    buildCartError(422, { description: 'Only 2 left in stock.', message: 'Cart Error' }),
    { type: 'rejected', message: 'Only 2 left in stock.' }
  );
});

test('buildCartError: maps status 0 to network', () => {
  assert.deepEqual(buildCartError(0, null), { type: 'network', message: null });
});

test('buildCartError: maps other statuses to http and falls back to message', () => {
  assert.deepEqual(buildCartError(500, { message: 'Server unavailable.' }), {
    type: 'http',
    message: 'Server unavailable.',
  });
  assert.deepEqual(buildCartError(404, {}), { type: 'http', message: null });
});

test('buildCartError: strips HTML-containing strings to null', () => {
  assert.deepEqual(
    buildCartError(422, { description: '<script>alert(1)</script>' }),
    { type: 'rejected', message: null }
  );
  assert.deepEqual(
    buildCartError(422, { description: 'See <a href="/x">here</a>' }),
    { type: 'rejected', message: null }
  );
  assert.deepEqual(
    buildCartError(500, { message: '<!-- comment --> error' }),
    { type: 'http', message: null }
  );
});

test('buildCartError: never throws on null, undefined, or primitive body', () => {
  assert.deepEqual(buildCartError(undefined, undefined), { type: 'http', message: null });
  assert.deepEqual(buildCartError(503, 'raw text'), { type: 'http', message: null });
  assert.deepEqual(buildCartError(422, { description: 42 }), { type: 'rejected', message: null });
});

// ─── buyState ─────────────────────────────────────────────────────────────────

test('buyState: returns pending when pending is truthy regardless of variant/availability', () => {
  assert.equal(buyState({ pending: true, variantId: '123', available: true }), 'pending');
  assert.equal(buyState({ pending: true, variantId: '', available: false }), 'pending');
  assert.equal(buyState({ pending: true }), 'pending');
});

test('buyState: returns unavailable when variantId is missing, blank, boolean, or object', () => {
  assert.equal(buyState({ pending: false, variantId: '', available: true }), 'unavailable');
  assert.equal(buyState({ pending: false, variantId: '   ', available: true }), 'unavailable');
  assert.equal(buyState({ pending: false, variantId: null, available: true }), 'unavailable');
  assert.equal(buyState({ pending: false, variantId: undefined, available: true }), 'unavailable');
  assert.equal(buyState({ pending: false, variantId: false, available: true }), 'unavailable');
  assert.equal(buyState({ pending: false, variantId: {}, available: true }), 'unavailable');
  assert.equal(buyState(null), 'unavailable');
  assert.equal(buyState(undefined), 'unavailable');
});

test('buyState: returns sold_out when variantId exists and available is falsy', () => {
  assert.equal(buyState({ pending: false, variantId: '42', available: false }), 'sold_out');
  assert.equal(buyState({ pending: false, variantId: 42, available: false }), 'sold_out');
  assert.equal(buyState({ pending: false, variantId: '42' }), 'sold_out');
});

test('buyState: returns ready when not pending, variantId exists, and available is truthy', () => {
  assert.equal(buyState({ pending: false, variantId: '42', available: true }), 'ready');
  assert.equal(buyState({ variantId: 42, available: true }), 'ready');
});

// ─── addOutcome ───────────────────────────────────────────────────────────────

test('addOutcome: rejected always returns error', () => {
  assert.equal(addOutcome({ rejected: true, serverOk: true, serverQty: 0 }), 'error');
  assert.equal(addOutcome({ rejected: true, serverOk: false, serverQty: null }), 'error');
  assert.equal(addOutcome({ rejected: true, serverOk: true, serverQty: 2 }), 'error');
});

test('addOutcome: failed server GET returns unknown', () => {
  assert.equal(addOutcome({ rejected: false, serverOk: false, serverQty: 0 }), 'unknown');
  assert.equal(addOutcome({ rejected: false, serverOk: false, serverQty: null }), 'unknown');
  assert.equal(addOutcome(null), 'unknown');
  assert.equal(addOutcome(undefined), 'unknown');
});

test('addOutcome: serverOk with serverQty === 0 returns not_applied', () => {
  assert.equal(addOutcome({ rejected: false, serverOk: true, serverQty: 0 }), 'not_applied');
});

test('addOutcome: serverOk with non-zero or missing serverQty returns unknown', () => {
  assert.equal(addOutcome({ rejected: false, serverOk: true, serverQty: 1 }), 'unknown');
  assert.equal(addOutcome({ rejected: false, serverOk: true, serverQty: 5 }), 'unknown');
  assert.equal(addOutcome({ rejected: false, serverOk: true, serverQty: null }), 'unknown');
  assert.equal(addOutcome({ rejected: false, serverOk: true }), 'unknown');
});
