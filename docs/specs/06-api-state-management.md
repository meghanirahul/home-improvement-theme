# 06 — API & State Management

**Purpose:** Shopify Ajax API endpoints, request layer engineering, AbortController, cart mutation rules, caching, sessionStorage/localStorage strategy, state management patterns, race condition protection. Read before any async JS or storage code.
**Sources:** S4§7–13, S4§16
**ID prefix:** API

---

## Core API Endpoints

- [API-001] [S4§10] Locale-aware endpoints (always `window.Shopify.routes.root` as base):
  - Cart read: `GET /cart.js`
  - Add to cart: `POST /cart/add.js`
  - Change line item: `POST /cart/change.js`
  - Update cart: `POST /cart/update.js`
  - Clear cart: `POST /cart/clear.js`
  - Product JSON: `GET /products/{handle}.js`
  - Predictive search: `GET /search/suggest.json`
  - Product recommendations: `GET /recommendations/products.json` (`product_id`, `limit`, `intent`)
  - Section rendering: Shopify Section Rendering API (`?sections=section-id`)
- [API-002] [S4§10] Do not confuse product IDs with variant IDs. Use correct identifier for each operation. No Admin API keys in theme JS. Ajax API for normal storefront ops; Storefront GraphQL only if documented capability genuinely requires it.

## Section Rendering API

- [API-003] [S4§10] Use Section Rendering API for: cart drawer refresh, cart icon count, product quick view markup, collection filtering updates, product-related section rendering, dynamic storefront sections. Do not re-render entire document for small component update. Handle missing section responses and invalid section identifiers.

## Predictive Search API

- [API-004] [S4§5] `GET /{locale}/search/suggest.json`. Use `window.Shopify.routes.root` for locale-aware base. Support: product/collection/query/page/article suggestions, product images, prices, variant info, search term highlighting, popular suggestions, recent search terms where enabled, no-results states, loading indicators, error states.

## Product Recommendations API

- [API-005] [S4§8] `GET /{locale}/recommendations/products.json` using `product_id`, `limit`, `intent` (`related`, `complementary`). Follow current official API requirements for response formats and supported parameters.
- [API-006] [S4§8] Multi-product recently viewed: request recommendations from individual source products, merge, deduplicate, exclude current product, exclude already-viewed where appropriate, respect ordering and diversity, apply request limits.
- [API-007] [S4§8] Provide graceful fallback recommendations using collection or merchant-configured content if no API results. Never invent personalised recommendation intelligence.

## Product-ID Search (Experimental — ADR-006)

- [API-008] [S4§9] `/search?type=product&q=id:123+OR+id:456` — treat as UNVERIFIED experimental technique. Default architecture: stored product handles + `/products/{handle}.js`. See ADR-006. Must be tested against real dev store before production use.
- [API-008a] [S4§9 Required investigation] **All 11 steps must be completed against a real dev store before any production use:**
  1. Test the exact URL format against a genuine development store.
  2. Use known published product IDs.
  3. Include an unrelated product ID as a negative control.
  4. Verify whether results exactly match the requested IDs.
  5. Verify product ordering.
  6. Test URL encoding of `OR`.
  7. Test queries with one ID and multiple IDs.
  8. Test large and small catalogues.
  9. Verify pagination and result limits.
  10. Verify behaviour for deleted and unpublished products.
  11. Confirm the query cannot silently become an unrestricted product search.
- [API-008b] [S4§9 Preferred fallback] Use `GET /{locale}/products/{handle}.js`. For larger recently-viewed lists: limit requests, use controlled concurrency, deduplicate, cache public product data temporarily, validate availability, preserve display order. Favour data correctness over unsupported query techniques. Document actual test results and chosen approach in ADR-006 update.

## Request Layer Engineering

- [API-009] [S4§11] Every async request must have predictable lifecycle management. Create reusable request service / focused API services (not a large generic framework).
- [API-010] [S4§11] Separate: request execution, response validation, data normalisation, caching, component state updates, user feedback.

## AbortController

- [API-011] [S4§11] Use AbortController for read-only requests: predictive search, product JSON, quick view data, product recommendations, collection section refreshes, optional background data loading. Cancel obsolete requests when newer supersedes them. Use request sequence tokens or stale-response protection.

## Cart Mutation Rules (Critical)

- [API-012] [S4§11] Do not abort POST cart mutations assuming they are cancelled server-side. Once sent, server state is uncertain.
- [API-013] [S4§11] After uncertain mutation outcome, reconcile via authoritative `/cart.js`. Never blindly retry `POST /cart/add.js` that may already have succeeded.
- [API-014] [S4§11] Serialize conflicting cart mutations where needed.

## Error Handling

- [API-015] [S4§11] Every API request must handle: invalid HTTP response, HTTP errors, network errors, timeouts, AbortError, invalid JSON, missing expected properties, empty results, outdated responses, rate limiting, server errors, unavailable products. Distinguish intentional abort vs genuine failure. User-friendly messages. Never expose raw server errors. Dev-only diagnostics. Avoid logging sensitive data.

## State Management

- [API-016] [S4§13] In-memory state for: open drawers, active modal, current quick view product, selected search suggestion, pending request, loading state, temporary component interaction, current gallery state, temporary notifications. Do not persist temporary UI state unnecessarily.
- [API-017] [S4§13] Cart state: read authoritative cart state, queue conflicting mutations, prevent double submission, handle loading states, update cart drawer + badge, reconcile after errors, synchronise across components.
- [API-018] [S4§13] Search state: maintain current query, cancel stale GET requests, prevent outdated responses, manage active keyboard suggestion, maintain correct focus, close on appropriate user interactions.
- [API-019] [S4§13] Quick View state: track active product, prevent old product data appearing in newly opened view, cancel obsolete read requests, clean up observers/listeners on close.
- [API-020] [S4§13] Collection filter state: keep URL and selected filters synchronised, handle browser history, prevent stale section updates, restore filter state correctly.
- [API-021] [S4§13] Use central state manager only where it materially improves consistency. Keep simpler state local. Avoid oversized global state framework.

## SessionStorage

- [API-022] [S4§12B] Use for: temporary search history, session-specific navigation context, temporary quick-shopping state, session-level interaction data, short-lived state disappearing when session ends. Do not use as source of truth for Shopify cart.

## localStorage

- [API-023] [S4§12C] Use only for appropriate persistent, non-sensitive information: recently viewed product identifiers, optional recent search queries, non-sensitive shopping preferences, dismissed non-critical UI notices.
- [API-024] [S4§12C] Storage namespace pattern: `theme:{shop}:{locale}:{feature}:v1`. Implement: versioning, schema validation, data migration if needed, storage size limits, deduplication, expiry where appropriate, graceful handling of corrupted JSON, graceful handling when storage blocked, graceful handling of quota errors, cross-tab sync where useful.
- [API-025] [S4§12C] Never persist unnecessary personal/customer-sensitive info. Do not persist cart quantities/totals as authoritative cart state.

## Shopify as Source of Truth

- [API-026] [S4§12D] Shopify is authority for: cart contents, cart totals, product availability, current variant pricing, storefront-exposed product inventory, product recommendations, product purchase validity. Browser storage improves experience but never replaces Shopify ecommerce state.

## Cache Architecture

- [API-027] [S4§12E] Controlled caches for: predictive search, product data, product recommendations, recently viewed product resolution, other repeated public GET requests where justified.
- [API-028] [S4§12E] Each cache must define: cache key, TTL, maximum entries, invalidation strategy, data validation, locale-dependence, reuse safety. Avoid serving outdated purchasing data. Revalidate critical product/variant info before executing purchasing actions.

## Recently Viewed Products

- [API-029] [S4§7] Track on product page open: product ID, handle, URL, title, thumbnail/image reference, timestamp, optional collection context. Bounded list. Versioned/store-specific/locale-aware namespace: `theme:recently-viewed:{shop}:{locale}:v1`.
- [API-030] [S4§7] localStorage for persistent identifiers/timestamps. Deduplicate; update last-viewed timestamp. Browser storage = list of references only, not authoritative live product info. Revalidate before showing purchasing controls.
- [API-031] [S4§7] Bounded concurrency for multiple product lookups. Graceful handling of deleted/unpublished/unavailable products. Preserve original view ordering.

## Performance — Request Efficiency

- [API-032] [S4§16] Apply: lazy init of drawers/dialogs, on-demand module imports, debounced search, AbortController, controlled concurrency, short-lived request caches, request deduplication, efficient DOM updates, minimal layout shifts, proper observer cleanup, lazy loading non-critical content.
- [API-033] [S4§16] Do not fetch data simply because a component exists in DOM. Fetch when user interaction or page context requires it. Use Liquid for initial critical content; JS for progressive enhancement and async shopping functionality.
