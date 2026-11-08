# API Error Handling — Ironwood Theme

**Modules:** `assets/core--request.js`, locale key `js.errors.*`
**Phase:** 2 / Batch 2b

---

## Principles

1. **Customer-safe messages only** — raw HTTP status codes, URLs, and stack traces are never shown to customers.
2. **Dev-only diagnostics** — `console.error('[Ironwood/request]', ...)` fires only when `window.__IRONWOOD_DEV__` or `window.Shopify.designMode` is truthy.
3. **Locale-keyed strings** — all error messages come from `window.themeI18n.errors.*` or `window.themeI18n.accessibility.error_generic`.
4. **Uniform result shape** — `{ ok, data, error, aborted }`. Never throws.
5. **Distinguish abort from failure** — `aborted: true` means intentional cancellation; components silently discard these (no user message).

## Error Categories

| Category               | HTTP / JS name            | Customer sees                       | Dev sees |
|------------------------|---------------------------|-------------------------------------|----------|
| Intentional abort      | `AbortError`              | Nothing (silent discard)            | Nothing  |
| Timeout                | `TimeoutError`            | Nothing (treated as abort)          | Nothing  |
| Network failure        | `TypeError` (fetch)       | `js.errors.network` locale key      | URL + message |
| HTTP 4xx               | 404, 422, etc.            | `js.errors.not_found` or generic    | Status + URL + body |
| HTTP 5xx               | 500, 503, etc.            | `js.errors.server` locale key       | Status + URL + body |
| Invalid JSON           | `SyntaxError`             | `js.accessibility.error_generic`    | URL + message |
| Missing properties     | (caller validates data)   | Caller decides; generic fallback    | Caller logs |

## Locale Keys

```json
"js": {
  "accessibility": {
    "error_generic": "An error occurred. Please try again."
  },
  "errors": {
    "network": "A network error occurred. Please check your connection and try again.",
    "timeout": "The request timed out. Please try again.",
    "server": "A server error occurred. Please try again later.",
    "not_found": "The requested resource was not found.",
    "unavailable": "This item is currently unavailable."
  }
}
```

## Component Responsibility

`core--request.js` delivers a normalised result. **Components** are responsible for:
- Deciding which error message to surface (using `result.error` or a more specific locale key).
- Rendering error states in the UI.
- Not re-surfacing raw messages from `result.error` without review.

## Cart Mutation Special Case

After a failed or uncertain POST cart mutation:
1. Do **not** display a generic "request failed" message immediately.
2. Reconcile actual cart state via `GET /cart.js`.
3. Only after reconciliation: update the UI and optionally show a user message.

See `docs/REQUEST-LIFECYCLE.md` and API-012, API-013.
