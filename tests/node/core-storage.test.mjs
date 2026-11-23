/**
 * core-storage.test.mjs — Node:test unit tests for core--storage.js
 *
 * Stubs window.Shopify and localStorage/sessionStorage as needed.
 * No external dependencies.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

// ── Browser-global stubs ──────────────────────────────────────────────────────
// Minimal localStorage backed by a Map (reset per describe via fresh imports is
// not needed; we use createStore with unique feature names to isolate tests).
class FakeStorage {
  constructor() { this._data = new Map(); }
  getItem(k)    { return this._data.has(k) ? this._data.get(k) : null; }
  setItem(k, v) { this._data.set(k, String(v)); }
  removeItem(k) { this._data.delete(k); }
  key(i)        { return [...this._data.keys()][i] ?? null; }
  get length()  { return this._data.size; }
  clear()       { this._data.clear(); }
}

const fakeLocalStorage = new FakeStorage();

globalThis.window = {
  Shopify: { locale: 'en', shop: 'myshop.myshopify.com' },
  __IRONWOOD_DEV__: false,
  addEventListener: () => {},
};
globalThis.localStorage  = fakeLocalStorage;
globalThis.sessionStorage = new FakeStorage();

// ── Import module under test ──────────────────────────────────────────────────
const { buildKey, createStore } = await import('../../assets/core--storage.js');

// ── Helper: unique feature name per test to avoid cross-contamination ─────────
let _featureIdx = 0;
const feat = () => `test-feat-${_featureIdx++}`;

// ── Tests: buildKey format ────────────────────────────────────────────────────

describe('buildKey — key format', () => {
  test('produces theme:{shop}:{locale}:{feature}:v{version}', () => {
    const key = buildKey('recently-viewed', 1);
    assert.equal(key, 'theme:myshop.myshopify.com:en:recently-viewed:v1');
  });

  test('version defaults to 1', () => {
    const key = buildKey('prefs');
    assert.match(key, /:v1$/);
  });

  test('version 2 produces :v2 suffix', () => {
    const key = buildKey('prefs', 2);
    assert.match(key, /:v2$/);
  });
});

// ── Tests: basic get/set/remove ───────────────────────────────────────────────

describe('createStore — basic get/set/remove', () => {
  test('setItem then getItem returns value', () => {
    const s = createStore(feat());
    s.setItem('a', 42);
    assert.equal(s.getItem('a'), 42);
  });

  test('getItem returns null for missing key', () => {
    const s = createStore(feat());
    assert.equal(s.getItem('nope'), null);
  });

  test('removeItem deletes entry', () => {
    const s = createStore(feat());
    s.setItem('x', 'hello');
    s.removeItem('x');
    assert.equal(s.getItem('x'), null);
  });

  test('clear removes all entries', () => {
    const s = createStore(feat());
    s.setItem('a', 1);
    s.setItem('b', 2);
    s.clear();
    assert.equal(s.getItem('a'), null);
    assert.equal(s.getItem('b'), null);
    assert.equal(s.stats().count, 0);
  });
});

// ── Tests: version mismatch discards ─────────────────────────────────────────

describe('createStore — version mismatch discards old data', () => {
  test('v1 data is NOT visible to v2 store (different key)', () => {
    const f = feat();
    const s1 = createStore(f, { version: 1 });
    s1.setItem('color', 'red');

    const s2 = createStore(f, { version: 2 });
    // v2 uses a different namespaced key → v1 data invisible
    assert.equal(s2.getItem('color'), null);
  });
});

// ── Tests: corrupted JSON recovery ────────────────────────────────────────────

describe('createStore — corrupted-JSON recovery returns null', () => {
  test('corrupted blob in localStorage returns null, does not throw', () => {
    const f = feat();
    const s = createStore(f);
    // Manually inject a corrupted blob under the expected key
    const k = buildKey(f, 1);
    fakeLocalStorage.setItem(k, '!!!not json!!!');

    const result = s.getItem('anything');
    assert.equal(result, null, 'corrupted JSON → null, no throw');
    // After recovery the blob is reset to {}
    assert.equal(s.stats().count, 0);
  });

  test('non-object JSON blob (array) is treated as corrupted', () => {
    const f = feat();
    const s = createStore(f);
    const k = buildKey(f, 1);
    fakeLocalStorage.setItem(k, JSON.stringify([1, 2, 3]));

    assert.equal(s.getItem('x'), null);
  });
});

// ── Tests: maxEntries eviction ────────────────────────────────────────────────

describe('createStore — maxEntries eviction', () => {
  test('oldest entry evicted when maxEntries exceeded', () => {
    const s = createStore(feat(), { maxEntries: 2 });
    s.setItem('first', 1);
    s.setItem('second', 2);
    s.setItem('third', 3);   // should evict 'first'

    assert.equal(s.getItem('first'), null, 'oldest evicted');
    assert.equal(s.getItem('second'), 2);
    assert.equal(s.getItem('third'), 3);
  });
});

// ── Tests: memory fallback ────────────────────────────────────────────────────

describe('createStore — memory fallback when setItem throws', () => {
  test('usingFallback true and reads work when setItem throws', () => {
    // Temporarily break localStorage.setItem
    const realSetItem = fakeLocalStorage.setItem.bind(fakeLocalStorage);
    fakeLocalStorage.setItem = () => { throw new DOMException('disk full', 'QuotaExceededError'); };

    let s;
    try {
      // createStore calls _testStorage (setItem probe) → throws → MemoryStore
      s = createStore(feat());
    } finally {
      fakeLocalStorage.setItem = realSetItem;
    }

    // The store uses MemoryStore
    assert.equal(s.stats().usingFallback, true, 'should use memory fallback');

    // Writes and reads work via MemoryStore
    s.setItem('key', 'memval');
    assert.equal(s.getItem('key'), 'memval');
  });
});
