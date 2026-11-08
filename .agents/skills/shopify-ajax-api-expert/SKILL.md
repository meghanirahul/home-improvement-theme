---
name: "shopify-ajax-api-expert"
description: "Activate for fetch/Ajax API work: cart mutations, product JSON, predictive search, recommendations, section rendering. Covers endpoints, payload shapes, response validation, AbortController, race conditions, and locale-aware routing."
---

# Shopify Ajax API Expert

## Purpose
Provide verified Shopify Ajax API facts for Ironwood theme JS development. Covers all storefront Ajax endpoints, payload and response shapes, section rendering, and request engineering patterns. Project-specific rules (storage keys, cart mutation serialisation logic, cache policy, `core--request.js` interface) live in `docs/specs/06-api-state-management.md` and `assets/core--request.js` — this skill holds platform facts only.

## Activation
Activate when writing or reviewing: `fetch()` calls to Shopify endpoints, cart operations, product JSON loading, predictive search, product recommendations, section rendering requests, or any JS that talks to the Shopify storefront Ajax API.

## Workflow

1. **Identify the endpoint** — cart mutation? product read? search? recommendations? section render?
2. **Consult reference files**:
   - `references/ajax-index.md` — every endpoint: method, path, key facts
   - `references/cart-api.md` — cart endpoint payloads and response fields
   - `references/product-recommendations-search.md` — product, recommendations, predictive search
   - `references/section-rendering.md` — section rendering query params and response
   - `references/request-patterns.md` — variant vs product vs line key vs line index; locale routing; validation; cancellation; races; reconciliation; limits
3. **Check project rules** for design decisions:
   - `docs/specs/06-api-state-management.md` — API-001 through API-028
   - `.agents/rules/api-state-storage.md` — per-request checklist
   - `assets/core--request.js` — project's fetch wrapper (use it, do not bypass it)
4. **Apply** the fact. If an endpoint parameter or response field is not in references and not on shopify.dev, mark it UNVERIFIED.
5. **Cross-check with skill C** (`shopify-data-flow-state-expert`) for data mapping, FormData serialisation, and state management concerns.

## Decision Guidelines

- **Locale-aware base URL**: Always `window.Shopify.routes.root` as the URL base. Never hardcode `/`.
- **variant ID vs product ID vs line key vs line index**: These are distinct identifiers used by different endpoints. See `references/request-patterns.md`.
- **Cart mutations (POST)**: NEVER abort a sent cart mutation. Once dispatched, server state is uncertain. Reconcile via `GET /cart.js`. See API-012–014 in spec 06.
- **AbortController**: Use ONLY for read (GET) requests. Cancel stale reads when a newer request supersedes. See `references/request-patterns.md`.
- **JSON vs FormData**: `/cart/add.js` accepts both; prefer JSON (`Content-Type: application/json`). Some endpoints require FormData. See `references/request-patterns.md`.
- **Section rendering**: Append `?sections=section-id` or `sections[]=id1&sections[]=id2` to any storefront URL. Response is `{ "section-id": "<html>" }`. See `references/section-rendering.md`.
- **Rate limiting**: The Ajax API has undocumented rate limits. Do not fire requests in tight loops. Use debounce/throttle from `assets/core--utils.js`.
- **Error handling**: Every request must handle HTTP errors, network errors, AbortError, invalid JSON, missing properties, rate-limiting. See API-015.

## Prohibited Approaches

- Do NOT use the Admin API or Storefront GraphQL in theme JS (unless a dedicated ADR approves it).
- Do NOT hardcode `/cart/add.js` — always prepend `window.Shopify.routes.root`.
- Do NOT abort in-flight POST cart mutations.
- Do NOT blindly retry `POST /cart/add.js` — it may have already succeeded.
- Do NOT bypass `assets/core--request.js` without a documented reason.
- Do NOT persist authoritative cart state in localStorage. Shopify is the source of truth.
- Do NOT invent API parameters — verify on shopify.dev before using.

## Common Mistakes

1. **Hardcoded locale path** — `/cart/add.js` works on the default locale only; `${routes.root}cart/add.js` works always.
2. **Aborting a cart POST** — if the network delivered the request, server already processed it.
3. **Using line `index` for `change.js`** — line index is 1-based and unstable after merges; prefer `id` (variant ID) or `key` (line item key).
4. **Missing `sections` on cart endpoints** — `/cart/add.js` supports `sections` param to get section HTML back in one round trip; use it.
5. **Not checking `status` in cart error responses** — 422 errors return JSON with `status` and `message`/`description` fields, not a thrown network error.

## Official Links

- Ajax API overview: https://shopify.dev/docs/api/ajax
- Ajax API reference: https://shopify.dev/docs/api/ajax/reference
- Cart endpoints: https://shopify.dev/docs/api/ajax/reference/cart
- Section Rendering: https://shopify.dev/docs/api/ajax/section-rendering
- Product endpoint: https://shopify.dev/docs/api/ajax/reference/product
- Predictive search: https://shopify.dev/docs/api/ajax/reference/predictive-search
- Product recommendations: https://shopify.dev/docs/api/ajax/reference/product-recommendations

## References in This Skill

| File | Contents |
|---|---|
| `references/ajax-index.md` | All endpoints: method, path, key payload/response facts |
| `references/cart-api.md` | Cart endpoint payloads, response shapes, error format |
| `references/product-recommendations-search.md` | Product JSON, recommendations, predictive search endpoints |
| `references/section-rendering.md` | Section rendering: query syntax, bundled rendering, response format |
| `references/request-patterns.md` | ID types, locale routing, JSON vs FormData, AbortController, races, reconciliation, limits |
