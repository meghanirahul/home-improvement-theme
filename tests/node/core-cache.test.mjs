/**
 * core-cache.test.mjs — Node:test unit tests for core--cache.js
 *
 * Stubs window.Shopify so the module resolves locale-aware keys without a browser.
 * No external dependencies — only Node built-ins + the production module.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// ── Browser-global stubs ──────────────────────────────────────────────────────
globalThis.window = {
  Shopify: { locale: 'en', shop: 'test.myshopify.com' },
};

// ── Import module under test ──────────────────────────────────────────────────
const { createCache } = await import('../../assets/core--cache.js');

// ── Helpers ───────────────────────────────────────────────────────────────────
/** Advance Date.now() by ms within the callback, then restore. */
function withFutureTime(ms, fn) {
  const real = Date.now.bind(Date);
  let offset = 0;
  Date.now = () => real() + offset;
  offset = ms;
  try { return fn(); } finally { Date.now = real; }
}

// ── Tests ─────────────────────────────────────────────────────────────────────

describe('createCache — TTL expiry', () => {
  test('get returns value before TTL', () => {
    const c = createCache({ ttl: 60_000, maxEntries: 10 });
    c.set('k', 'hello');
    assert.equal(c.get('k'), 'hello');
  });

  test('get returns undefined after TTL', () => {
    const c = createCache({ ttl: 100, maxEntries: 10 });
    c.set('k', 'stale');
    withFutureTime(200, () => {
      assert.equal(c.get('k'), undefined);
    });
  });

  test('stats.size decrements after TTL eviction', () => {
    const c = createCache({ ttl: 100, maxEntries: 10 });
    c.set('k', 1);
    assert.equal(c.stats().size, 1);
    withFutureTime(200, () => {
      c.get('k');                   // triggers _evict
      assert.equal(c.stats().size, 0);
    });
  });
});

describe('createCache — maxEntries oldest eviction', () => {
  test('oldest entry is evicted when capacity is exceeded', () => {
    const c = createCache({ ttl: 60_000, maxEntries: 2, localeAware: false });
    c.set('a', 1);
    c.set('b', 2);
    c.set('c', 3);                  // should evict 'a'
    assert.equal(c.get('a'), undefined, 'oldest evicted');
    assert.equal(c.get('b'), 2, 'middle still present');
    assert.equal(c.get('c'), 3, 'newest present');
  });

  test('replacing existing key does not evict (same resolved key)', () => {
    const c = createCache({ ttl: 60_000, maxEntries: 2, localeAware: false });
    c.set('a', 1);
    c.set('b', 2);
    c.set('a', 99);                 // update — no new slot needed
    assert.equal(c.get('a'), 99);
    assert.equal(c.get('b'), 2);
    assert.equal(c.stats().size, 2);
  });
});

describe('createCache — validator rejection', () => {
  test('validator returning false evicts the entry on get', () => {
    let accept = true;
    const c = createCache({
      ttl: 60_000,
      maxEntries: 10,
      validator: (v) => accept && typeof v === 'number',
      localeAware: false,
    });
    c.set('x', 42);
    assert.equal(c.get('x'), 42);   // validator passes

    accept = false;
    assert.equal(c.get('x'), undefined, 'validator failed → evicted');
    assert.equal(c.stats().size, 0);
  });
});

describe('createCache — in-flight dedupe', () => {
  test('concurrent getOrFetch calls share one loader invocation', async () => {
    const c = createCache({ ttl: 60_000, maxEntries: 10, localeAware: false });
    let calls = 0;
    const loader = () => new Promise((r) => setTimeout(() => { calls++; r('val'); }, 10));

    const [r1, r2] = await Promise.all([
      c.getOrFetch('key', loader),
      c.getOrFetch('key', loader),   // should reuse in-flight
    ]);

    assert.equal(calls, 1, 'loader called only once');
    assert.equal(r1, 'val');
    assert.equal(r2, 'val');
    assert.equal(c.stats().inflight, 0);
  });

  test('after in-flight resolves, next call hits cache (loader not called again)', async () => {
    const c = createCache({ ttl: 60_000, maxEntries: 10, localeAware: false });
    let calls = 0;
    const loader = () => Promise.resolve(++calls);

    await c.getOrFetch('k2', loader);
    await c.getOrFetch('k2', loader);
    assert.equal(calls, 1);
  });
});

describe('createCache — get miss', () => {
  test('get returns undefined for unknown key', () => {
    const c = createCache({ ttl: 60_000, maxEntries: 10 });
    assert.equal(c.get('missing'), undefined);
  });
});

describe('createCache — clear', () => {
  test('clear empties store and inflight', async () => {
    const c = createCache({ ttl: 60_000, maxEntries: 10, localeAware: false });
    c.set('a', 1);
    c.clear();
    assert.equal(c.stats().size, 0);
    assert.equal(c.stats().inflight, 0);
    assert.equal(c.get('a'), undefined);
  });
});

describe('createCache — constructor guards', () => {
  test('throws when ttl is 0', () => {
    assert.throws(() => createCache({ ttl: 0, maxEntries: 5 }), /ttl/);
  });

  test('throws when maxEntries is 0', () => {
    assert.throws(() => createCache({ ttl: 1000, maxEntries: 0 }), /maxEntries/);
  });
});
