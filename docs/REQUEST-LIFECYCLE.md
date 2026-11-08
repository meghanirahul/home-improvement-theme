# Request Lifecycle — Ironwood Theme

**Module:** `assets/core--request.js`
**Phase:** 2 / Batch 2b

---

## Overview

All async data fetching in the theme flows through `core--request.js`. It provides a uniform result shape, AbortController lifecycle management, and POST serialisation. No cart business logic lives here (Phase 4).

## Result Shape

Every call returns `{ ok, data, error, aborted }` — never throws.

| Field     | Type           | Meaning |
|-----------|---------------|---------|
| `ok`      | boolean        | `true` on success |
| `data`    | any \| null    | Parsed JSON response |
| `error`   | string \| null | Customer-safe locale-keyed message |
| `aborted` | boolean        | `true` when intentionally cancelled (not a failure) |

## GET Requests

```js
import { get, buildUrl } from './core--request.js';

const result = await get(buildUrl('products/my-handle.js'), 'product:my-handle');
if (result.ok) { /* use result.data */ }
if (result.aborted) { /* silently discard — newer request superseded */ }
```

- Keyed by `key` (second arg, defaults to URL).
- A new GET for the same key **cancels** the previous one.
- Stale responses (arrived after a newer request started) are discarded and returned as `{ aborted: true }`.
- Timeout: 8 s default, configurable.

## POST Requests

```js
import { post, buildUrl } from './core--request.js';

const result = await post(buildUrl('cart/add.js'), { id: variantId, quantity: 1 }, 'cart');
if (!result.ok) {
  // Reconcile via GET /cart.js — do NOT retry blindly.
}
```

- **Never auto-aborted, never auto-retried** (API-012, API-013).
- POSTs to the same `queueKey` are serialised (second waits for first to settle).
- On uncertain outcome (e.g. timeout), caller must reconcile via `GET /cart.js`.

## URL Construction

```js
import { buildUrl, getRoot } from './core--request.js';

buildUrl('products/my-handle.js');
// → '/en-gb/products/my-handle.js'  (locale-aware via window.Shopify.routes.root)
```

## Error Handling

| Error type         | `ok`    | `aborted` | `error`               |
|--------------------|---------|-----------|-----------------------|
| Intentional abort  | `false` | `true`    | `null`                |
| Timeout            | `false` | `true`    | `null`                |
| HTTP 4xx/5xx       | `false` | `false`   | locale-keyed string   |
| Invalid JSON       | `false` | `false`   | locale-keyed string   |
| Network failure    | `false` | `false`   | locale-keyed string   |

Dev-only diagnostics (HTTP status, URL, raw message) are logged via `console.error` only when `window.__IRONWOOD_DEV__` or `window.Shopify.designMode` is truthy.

## Abort a GET manually

```js
import { abort } from './core--request.js';
abort('product:my-handle');
```

---

> [!IMPORTANT] Cart mutations (`POST /cart/add.js`, `POST /cart/change.js`, etc.) must NEVER be auto-retried. An uncertain POST outcome is reconciled by the caller fetching `GET /cart.js`. See API-012, API-013.
