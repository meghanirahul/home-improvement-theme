---
trigger: model_decision
description: "Apply when implementing cart drawer, quick view, quick shop/quick add, predictive search UI, collection filter drawer, recently viewed, or product recommendations."
---

# Commerce Interactions Checklist

**Full spec:** `docs/specs/07-ecommerce-interactions.md`

## Cart Drawer [ECM-001–005]
- AJAX operations: add, update quantity, remove, display subtotal (from Shopify, not stale client data)
- Handle: selling plans, line item properties, cart notes, discount display, inline errors, loading states
- Section Rendering API for cart markup updates [API-003]
- Free-delivery threshold: merchant-configured only, never invented [ECM-005]

## Quick View [ECM-006–009]
- Server-rendered Liquid preferred for complex product info/metafields/forms [ECM-009]
- Handle: variant availability, price changes, media changes, request cancellation, sold-out variants, close/reopen lifecycle
- Never ATC with outdated or unavailable variant ID [ECM-009]
- Desktop: modal or side panel. Mobile: full-screen or bottom-sheet [ECM-008]

## Quick Shop [ECM-010–011]
- Direct ATC for single-variant; variant selector for multi-variant
- Direct buyers to Quick View or product page for complex products [ECM-011]
- Quick Shop ≠ Quick View — both must be configurable independently [ECM-011]

## Predictive Search [ECM-012–014]
- API: `GET /{locale}/search/suggest.json`
- Debounced requests + AbortController + stale-response protection [ECM-014]
- Cache with short TTL; minimum query length; empty query handling [ECM-014]
- Keyboard: arrow keys, Enter, Escape. Accessible result announcements [ECM-013]
- Never block typing with excessive animations [ECM-013]

## Collection Filtering [ECM-015–017]
- Native Shopify Search & Discovery only — no client-side filtering [ECM-015]
- URL synchronised with filter state via URLSearchParams [ECM-017]
- Browser back/forward supported [ECM-017]
- Section Rendering API for AJAX filtering [ECM-017]

## Recently Viewed [ECM-018–020]
- localStorage namespace: `theme:recently-viewed:{shop}:{locale}:v1` [API-029]
- Revalidate product info before showing purchasing controls [ECM-019]
- Handle deleted/unpublished products gracefully [ECM-019]

## Interaction Delight [ECM-023–024]
- Consistent timing/easing from global motion tokens
- Animations must never delay purchase actions or reduce keyboard/screen-reader usability
