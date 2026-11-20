---
trigger: model_decision
description: "Apply when writing or reviewing any code that makes API requests, manages cart mutations, uses localStorage/sessionStorage, implements caching, or handles storage namespaces."
---

# API, State & Storage Checklist

**Full spec:** `docs/specs/06-api-state-management.md`

## Core Endpoints (locale-aware, use `window.Shopify.routes.root`)
- `GET /cart.js` · `POST /cart/add.js` · `POST /cart/change.js` · `POST /cart/update.js`
- `GET /products/{handle}.js` · `GET /search/suggest.json`
- `GET /recommendations/products.json` (params: `product_id`, `limit`, `intent`)
- Section Rendering: `?sections=section-id` [API-001–003]

## AbortController — Read Requests
- Use for: predictive search, product JSON, quick view, recommendations, collection section refreshes [API-011]
- Cancel stale GET requests when a newer request supersedes [API-011]
- Use request sequence tokens for stale-response protection [API-011]

## Cart Mutation Rules (CRITICAL)
- Never abort a POST cart mutation assuming server didn't process it [API-012]
- Reconcile uncertain mutation outcomes via `GET /cart.js` [API-013]
- Never blindly retry `POST /cart/add.js` that may already have succeeded [API-013]
- Serialize conflicting cart mutations [API-014]

## Error Handling (every request)
- Handle: invalid HTTP, HTTP errors, network errors, timeouts, AbortError, invalid JSON, missing properties, empty results, stale responses, rate limiting [API-015]
- Never expose raw server errors to customers [API-015]

## localStorage Namespace
- Pattern: `theme:{shop}:{locale}:{feature}:v1` [API-024]
- Implement: versioning, schema validation, size limits, deduplication, expiry, graceful corrupted-JSON handling, quota error handling [API-024]
- Never persist customer personal info or authoritative cart state [API-025]

## Shopify = Source of Truth
- Cart contents, totals, availability, pricing, validity [API-026]
- Browser storage improves UX but never replaces Shopify ecommerce state [API-026]

## Cache Requirements
- Each cache must define: key, TTL, max entries, invalidation, data validation, locale-dependence [API-028]
- Revalidate critical product/variant info before purchasing actions [API-028]

## Product-ID Search: UNVERIFIED EXPERIMENTAL
- Default: stored handles + `/products/{handle}.js` [API-008, ADR-006]
- Do not use `/search?type=product&q=id:...` in production until tested against real dev store

## Skill Reference
For Ajax API platform facts (endpoints, payloads, responses): activate `shopify-ajax-api-expert`.
For data mapping, FormData, storage, and serialisation: activate `shopify-data-flow-state-expert`.
