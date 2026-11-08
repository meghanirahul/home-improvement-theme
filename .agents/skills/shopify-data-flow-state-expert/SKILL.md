---
name: "shopify-data-flow-state-expert"
description: "Activate for data mapping, FormData serialisation, state management, storage (localStorage/sessionStorage), metafield-to-UI pipelines, or tracing a value end-to-end from Liquid object to JS to Ajax payload to response to UI."
---

# Shopify Data Flow & State Expert

## Purpose
Provide a systematic framework for tracing data through the Ironwood theme: from Shopify resource → Liquid object → HTML attribute → JavaScript → Ajax payload → validated response → in-memory state → UI update. Covers FormData construction, JSON serialisation edge cases, storage rules, and metafield/metaobject mapping. Project-specific decisions (storage key namespaces, cache TTLs, cart mutation rules) live in `docs/specs/06-api-state-management.md` — this skill holds platform facts and tracing methodology.

## Activation
Activate when: mapping Liquid data to JS; constructing FormData or JSON payloads; tracing where a value comes from or goes; debugging stale/missing/incorrect data; implementing storage (localStorage/sessionStorage); managing in-memory UI state; mapping metafields/metaobjects to rendered UI; or reviewing serialisation and null-handling behaviour.

## Expert Checklist (run for every data pipeline)

1. **Data source** — which Shopify resource owns this data? (product, variant, cart, metafield, section setting?)
2. **Exact object and property** — verify the precise Liquid object path and property name in `shopify-liquid-expert` references.
3. **Access context** — is this available on the template, in a snippet, via Ajax, or only on specific page types?
4. **Trace the value end-to-end** — Liquid → HTML attribute (string coercion!) → JS reading → type restoration → payload construction → response validation → state update → DOM update.
5. **Expected payload and response** — confirm against `shopify-ajax-api-expert` references; note required vs optional fields.
6. **Shopify as source of truth** — does the final rendered value match what Shopify says? Browser storage is supplementary, never authoritative for commerce state.
7. **Missing / invalid / stale data** — what happens when the value is nil, blank, zero, missing from response, or stale?
8. **Theme Store compliance** — no fake data, no fabricated availability, no localStorage cart authority.

## Workflow

1. **Start the trace** at the Shopify data source (Liquid object).
2. **Read `references/data-flow-chain.md`** for the 15-stage pipeline with known pitfalls at each stage.
3. **Read `references/serialization-null-handling.md`** for json filter behaviour, data-attribute string coercion, money/cents, nil→null, metafield type mapping, error recovery.
4. **Read `references/form-formdata.md`** for the comparison table: Liquid form → HTMLFormElement → FormData → Ajax payload → state.
5. **Cross-check with** `shopify-liquid-expert` (Liquid facts) and `shopify-ajax-api-expert` (endpoint facts).
6. **Check project rules**:
   - `docs/specs/06-api-state-management.md` for storage namespaces, cart mutation rules, cache policy (API-016–028)
   - `.agents/rules/api-state-storage.md` checklist
7. **Document** any UNVERIFIED stage clearly.

## Decision Guidelines

- **data-* attributes are always strings** — `data-price="1000"` reads as `"1000"` in JS. Always parse: `parseInt()`, `parseFloat()`, or `JSON.parse()`. Never assume a number.
- **json filter and nil** — `nil | json` → `"null"` (the string). `JSON.parse("null")` → `null`. Guard downstream consumers.
- **Money values** — Shopify stores prices in **cents** (integer). `product.price` = cents. `money` filter formats for display. Never divide/multiply manually in JS.
- **Metafield `.value` type** — depends on the metafield `type`. A `number_integer` metafield's `.value` is a Liquid integer; a `json` type's `.value` is already parsed. See `references/data-flow-chain.md`.
- **sessionStorage vs localStorage** — sessionStorage is tab-scoped and clears on close. Use for ephemeral UI state (recently open drawer, last viewed tab). Use localStorage for cross-session data with the namespace pattern from spec 06.
- **Cart state authority** — always reconcile UI cart state from `/cart.js`. localStorage cart data is display optimisation only, never trusted for purchase actions.
- **In-memory state** — transient UI state (open drawer, active modal, loading flags) lives in memory only. Do not persist to storage.

## Prohibited Approaches

- Do NOT store cart contents, pricing, or availability in localStorage as authoritative data.
- Do NOT use localStorage without the `theme:{shop}:{locale}:{feature}:v1` namespace pattern (see spec 06 API-024).
- Do NOT trust data-* attribute values as typed — always parse.
- Do NOT pass raw server error details to customer-facing UI.
- Do NOT fabricate any commerce data (prices, inventory, reviews).
- Do NOT restate project storage key patterns or cache TTLs — point to spec 06 instead.

## Common Mistakes

1. **Forgetting string-to-number conversion** — `dataset.variantId` is `"12345"` (string), not `12345` (number).
2. **nil metafield crash** — `product.metafields.ns.key.value` throws if the metafield is nil; check `if product.metafields.ns.key` first.
3. **json filter on arrays of metafields** — produces JSON array; consumer must `JSON.parse()` and validate array type.
4. **Using `line.index` for cart changes** — 1-based, unstable. Use `line.key` instead.
5. **Assuming sessionStorage survives tab restore** — it may not; always provide graceful re-fetch fallback.
6. **Stale section HTML after cart change** — always use the `sections` param on cart mutations to get fresh rendered HTML.

## Official Links

- Liquid objects: https://shopify.dev/docs/api/liquid/objects
- json filter: https://shopify.dev/docs/api/liquid/filters/json
- Cart Ajax API: https://shopify.dev/docs/api/ajax/reference/cart
- Section Rendering: https://shopify.dev/docs/api/ajax/section-rendering

## References in This Skill

| File | Contents |
|---|---|
| `references/data-flow-chain.md` | 15-stage pipeline: resource → Liquid → HTML → JS → Ajax → state → UI; storage; metafield mapping |
| `references/form-formdata.md` | Comparison table: Liquid form, HTMLFormElement, FormData, Ajax payload, in-memory, storage |
| `references/serialization-null-handling.md` | json filter, data-attr strings, money/cents, nil/null, metafield types to JS types, error recovery |
| `references/worked-examples.md` | Up to 6 short traced examples using Ironwood conventions |
