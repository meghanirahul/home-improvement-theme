/**
 * core--privacy.js — Ironwood Customer Privacy API bridge.
 *
 * Provides a thin wrapper over Shopify's window.Shopify.customerPrivacy API.
 * Safe defaults are returned when the API is absent (e.g. during development
 * or on stores that have not configured consent).
 *
 * Requirements: QA-017–020, API-025.
 *
 * Rules
 * -----
 * - Never read private cookies directly.
 * - Never record consent on behalf of customers.
 * - Do not implement a separate consent system — use Shopify's native API only.
 * - Safe default: when the API is absent, non-essential persistence is DENIED.
 *   This is conservative and correct: we do not assume consent.
 *
 * Recently-viewed consent decision: see ADR-015.
 *
 * @module core--privacy
 */

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Returns the Shopify Customer Privacy API object if available.
 * @returns {Object|null}
 */
function _api() {
  return window.Shopify?.customerPrivacy ?? null;
}

// ─── Consent checks ───────────────────────────────────────────────────────────

/**
 * Returns true when the visitor has granted analytics consent.
 * Falls back to false (safe/denied) when the API is unavailable.
 *
 * @returns {boolean}
 */
export function analyticsConsented() {
  try {
    return _api()?.analyticsProcessingAllowed() ?? false;
  } catch (_) {
    return false;
  }
}

/**
 * Returns true when the visitor has granted marketing consent.
 * Falls back to false when the API is unavailable.
 *
 * @returns {boolean}
 */
export function marketingConsented() {
  try {
    return _api()?.marketingAllowed() ?? false;
  } catch (_) {
    return false;
  }
}

/**
 * Returns true when the visitor has granted preferences / functional consent.
 * Falls back to false when the API is unavailable.
 *
 * @returns {boolean}
 */
export function preferencesConsented() {
  try {
    return _api()?.preferencesProcessingAllowed() ?? false;
  } catch (_) {
    return false;
  }
}

// ─── Non-essential persistence gate ──────────────────────────────────────────

/**
 * Gates non-essential client-side persistence (e.g. recently-viewed products,
 * dismissed notices, non-essential preferences) according to spec 08 / ADR-015.
 *
 * Returns true only when:
 *   1. The Customer Privacy API is available AND
 *   2. The visitor has granted preferences consent.
 *
 * When the API is absent the function returns false (conservative safe default).
 *
 * Usage:
 *   if (canPersistNonEssential()) { storage.setItem(...); }
 *
 * @returns {boolean}
 */
export function canPersistNonEssential() {
  if (!_api()) return false;
  return preferencesConsented();
}

/**
 * Returns true when the Customer Privacy API is present and initialised.
 * Useful for conditional feature activation.
 *
 * @returns {boolean}
 */
export function privacyApiAvailable() {
  return _api() !== null;
}

/**
 * Returns a snapshot of all consent states.
 * Useful for debugging in the console.
 *
 * @returns {{ apiAvailable: boolean, analytics: boolean, marketing: boolean, preferences: boolean, canPersist: boolean }}
 */
export function consentSnapshot() {
  return {
    apiAvailable: privacyApiAvailable(),
    analytics: analyticsConsented(),
    marketing: marketingConsented(),
    preferences: preferencesConsented(),
    canPersist: canPersistNonEssential(),
  };
}
