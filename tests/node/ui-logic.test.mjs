/**
 * tests/node/ui-logic.test.mjs
 *
 * Node.js built-in test runner for core--ui-logic.js scroll-lock counter.
 * Run: node --test tests/node/ui-logic.test.mjs
 *
 * This module has no DOM globals — safe to import in Node.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// ── Reset module state between test groups ─────────────────────────────────
// Because ESM modules are singletons, we need to clear the _scrollLockOwners
// Set between logical groups. We do this via a helper re-import trick using
// a query-string cache-buster so each describe block gets a fresh module.
// In Node 20+ dynamic import with same specifier is cached; we work around
// it by running all tests sequentially with explicit resets exposed via
// a thin wrapper.

// Instead of module re-import, we import once and test the pure API
// sequentially — each test cleans up after itself.
const { acquireScrollLock, releaseScrollLock, scrollLockCount } =
  await import('../../assets/core--ui-logic.js');

// Helper: fully release an owner if still held (cleanup helper)
function forceRelease(owner) {
  while (scrollLockCount() > 0) {
    const r = releaseScrollLock(owner);
    if (!r && scrollLockCount() === 0) break;
    if (!r) break; // unknown owner — stop
  }
}

describe('scrollLockCount initial', () => {
  test('starts at 0', () => {
    assert.equal(scrollLockCount(), 0);
  });
});

describe('single owner', () => {
  test('acquire returns true (first lock)', () => {
    assert.equal(acquireScrollLock('a'), true);
  });
  test('count is 1', () => {
    assert.equal(scrollLockCount(), 1);
  });
  test('acquire same owner again returns false (already held)', () => {
    assert.equal(acquireScrollLock('a'), false);
  });
  test('count still 1 after double-acquire', () => {
    assert.equal(scrollLockCount(), 1);
  });
  test('release returns true (last lock)', () => {
    assert.equal(releaseScrollLock('a'), true);
  });
  test('count back to 0', () => {
    assert.equal(scrollLockCount(), 0);
  });
  test('double release is no-op, returns false', () => {
    assert.equal(releaseScrollLock('a'), false);
    assert.equal(scrollLockCount(), 0);
  });
});

describe('nested 2 owners', () => {
  test('owner b acquires (first lock)', () => {
    assert.equal(acquireScrollLock('b'), true);
  });
  test('owner c acquires (not first, returns false)', () => {
    assert.equal(acquireScrollLock('c'), false);
  });
  test('count is 2', () => {
    assert.equal(scrollLockCount(), 2);
  });
  test('release b — not last, returns false', () => {
    assert.equal(releaseScrollLock('b'), false);
    assert.equal(scrollLockCount(), 1);
  });
  test('release c — last lock, returns true', () => {
    assert.equal(releaseScrollLock('c'), true);
    assert.equal(scrollLockCount(), 0);
  });
});

describe('nested 3 owners', () => {
  test('acquire d, e, f', () => {
    assert.equal(acquireScrollLock('d'), true);
    assert.equal(acquireScrollLock('e'), false);
    assert.equal(acquireScrollLock('f'), false);
    assert.equal(scrollLockCount(), 3);
  });
  test('release d — others remain', () => {
    assert.equal(releaseScrollLock('d'), false);
    assert.equal(scrollLockCount(), 2);
  });
  test('release e — one remains', () => {
    assert.equal(releaseScrollLock('e'), false);
    assert.equal(scrollLockCount(), 1);
  });
  test('release f — last', () => {
    assert.equal(releaseScrollLock('f'), true);
    assert.equal(scrollLockCount(), 0);
  });
});

describe('unknown owner release', () => {
  test('release unknown is no-op, returns false, count unchanged', () => {
    acquireScrollLock('g');
    assert.equal(releaseScrollLock('unknown-xyz'), false);
    assert.equal(scrollLockCount(), 1);
    releaseScrollLock('g'); // cleanup
  });
});

describe('release-after-disconnect (simulated)', () => {
  // Simulate: component acquires lock, is removed from DOM (disconnectedCallback),
  // then its cleanup calls release. Should succeed.
  test('release after simulated disconnect is clean', () => {
    acquireScrollLock('h');
    assert.equal(scrollLockCount(), 1);
    // simulate disconnect: release called
    assert.equal(releaseScrollLock('h'), true);
    assert.equal(scrollLockCount(), 0);
    // second release (double-disconnect guard) is no-op
    assert.equal(releaseScrollLock('h'), false);
    assert.equal(scrollLockCount(), 0);
  });
});

describe('re-acquire after full release', () => {
  test('acquire i, release i, re-acquire i — returns true again', () => {
    assert.equal(acquireScrollLock('i'), true);
    assert.equal(releaseScrollLock('i'), true);
    assert.equal(scrollLockCount(), 0);
    // Re-open (e.g. modal opened again)
    assert.equal(acquireScrollLock('i'), true);
    assert.equal(scrollLockCount(), 1);
    releaseScrollLock('i'); // cleanup
  });
});

describe('count never below 0', () => {
  test('repeated release on empty set keeps count at 0', () => {
    assert.equal(scrollLockCount(), 0);
    releaseScrollLock('nobody');
    releaseScrollLock('nobody');
    releaseScrollLock('nobody');
    assert.equal(scrollLockCount(), 0);
  });
});
