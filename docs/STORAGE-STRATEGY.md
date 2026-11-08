# Storage Strategy — Ironwood Theme

**Module:** `assets/core--storage.js`
**Phase:** 2 / Batch 2b

---

## Namespace Pattern

All keys follow: `theme:{shop}:{locale}:{feature}:v{version}`

Example: `theme:myshop.myshopify.com:en:recently-viewed:v1`

This ensures:
- No collision between themes or stores sharing a browser
- Locale isolation (cached data is locale-specific)
- Clean version migration when schema changes

## Usage

```js
import { createStore } from './core--storage.js';

const store = createStore('recently-viewed', {
  type: 'local',       // 'local' | 'session'
  version: 1,
  maxEntries: 20,
  maxSizeChars: 10000,
  validator: (v) => v && typeof v.handle === 'string',
});

store.setItem('prod-abc', { handle: 'my-product', ts: Date.now() });
store.getItem('prod-abc');  // → { handle: 'my-product', ts: ... }
store.getAll();             // → { 'prod-abc': { ... } }
store.removeItem('prod-abc');
store.clear();
store.stats();              // → { key, count, usingFallback }
```

## Cross-Tab Sync

```js
const unsubscribe = store.onSync((newBlob) => {
  // Another tab updated recently-viewed — refresh UI.
});
// Call unsubscribe() on component disconnect.
```

## Versioned Migration

```js
const store = createStore('search-history', {
  version: 2,
  migrate: (oldVersion, oldData) => {
    // Transform oldData (v1 shape) to v2 shape.
    return transformedBlob;
  },
});
```

## Failure Modes

| Scenario                   | Behaviour |
|----------------------------|-----------|
| Corrupted JSON             | Reset namespace silently; log dev-only warning |
| Storage blocked (private)  | Falls back to in-memory `MemoryStore`; `stats().usingFallback === true` |
| Quota exceeded             | Evicts oldest half; retries write; falls back gracefully |
| Cross-tab update           | `onSync` listeners fire in other tabs |

## Rules

> [!CAUTION] **Never store cart data, customer data, or personal information.** `localStorage` and `sessionStorage` are for non-sensitive public identifiers and UX preferences only. See API-025, QA-021.

- Recently-viewed: gated behind `canPersistNonEssential()` from `core--privacy.js` (ADR-015).
- Storage is never authoritative for Shopify cart state (API-026).
