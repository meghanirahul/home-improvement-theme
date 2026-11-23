/**
 * core-privacy.test.mjs — Node:test unit tests for core--privacy.js
 *
 * Tests the five exported functions: analyticsConsented, marketingConsented,
 * preferencesConsented, canPersistNonEssential, privacyApiAvailable,
 * consentSnapshot. Mocks window.Shopify.customerPrivacy.
 *
 * NOTE: core--privacy.js calls _api() = window.Shopify?.customerPrivacy
 * on every invocation (no module-level caching), so we can safely swap
 * the mock between tests.
 */

import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

// ── Browser-global stub ───────────────────────────────────────────────────────
globalThis.window = {
  Shopify: { locale: 'en', shop: 'myshop.myshopify.com' },
};

// ── Import module under test ──────────────────────────────────────────────────
const {
  analyticsConsented,
  marketingConsented,
  preferencesConsented,
  canPersistNonEssential,
  privacyApiAvailable,
  consentSnapshot,
} = await import('../../assets/core--privacy.js');

// ── Helper ─────────────────────────────────────────────────────────────────────
function installMockApi({ analytics = false, marketing = false, preferences = false } = {}) {
  globalThis.window.Shopify.customerPrivacy = {
    analyticsProcessingAllowed:   () => analytics,
    marketingAllowed:             () => marketing,
    preferencesProcessingAllowed: () => preferences,
  };
}

function removeApi() {
  delete globalThis.window.Shopify.customerPrivacy;
}

// ── Tests: API unavailable ────────────────────────────────────────────────────

describe('privacy — API unavailable', () => {
  beforeEach(() => removeApi());

  test('privacyApiAvailable returns false', () => {
    assert.equal(privacyApiAvailable(), false);
  });

  test('canPersistNonEssential returns false', () => {
    assert.equal(canPersistNonEssential(), false);
  });

  test('analyticsConsented returns false', () => {
    assert.equal(analyticsConsented(), false);
  });

  test('marketingConsented returns false', () => {
    assert.equal(marketingConsented(), false);
  });

  test('preferencesConsented returns false', () => {
    assert.equal(preferencesConsented(), false);
  });

  test('consentSnapshot has correct shape with all false', () => {
    const snap = consentSnapshot();
    assert.deepEqual(snap, {
      apiAvailable: false,
      analytics: false,
      marketing: false,
      preferences: false,
      canPersist: false,
    });
  });
});

// ── Tests: API available, all consented ───────────────────────────────────────

describe('privacy — API available, all consented', () => {
  beforeEach(() => installMockApi({ analytics: true, marketing: true, preferences: true }));

  test('privacyApiAvailable returns true', () => {
    assert.equal(privacyApiAvailable(), true);
  });

  test('analyticsConsented returns true', () => {
    assert.equal(analyticsConsented(), true);
  });

  test('marketingConsented returns true', () => {
    assert.equal(marketingConsented(), true);
  });

  test('preferencesConsented returns true', () => {
    assert.equal(preferencesConsented(), true);
  });

  test('canPersistNonEssential returns true when preferences granted', () => {
    assert.equal(canPersistNonEssential(), true);
  });

  test('consentSnapshot reflects all true', () => {
    const snap = consentSnapshot();
    assert.deepEqual(snap, {
      apiAvailable: true,
      analytics: true,
      marketing: true,
      preferences: true,
      canPersist: true,
    });
  });
});

// ── Tests: API available, partial consent ─────────────────────────────────────

describe('privacy — API available, partial consent', () => {
  test('analytics true only: canPersist false (preferences not granted)', () => {
    installMockApi({ analytics: true, marketing: false, preferences: false });
    assert.equal(analyticsConsented(), true);
    assert.equal(canPersistNonEssential(), false);
  });

  test('marketing true only: canPersist false', () => {
    installMockApi({ analytics: false, marketing: true, preferences: false });
    assert.equal(marketingConsented(), true);
    assert.equal(canPersistNonEssential(), false);
  });

  test('preferences true only: canPersist true (preferences = gate for persistence)', () => {
    installMockApi({ analytics: false, marketing: false, preferences: true });
    assert.equal(preferencesConsented(), true);
    assert.equal(canPersistNonEssential(), true);
  });
});
