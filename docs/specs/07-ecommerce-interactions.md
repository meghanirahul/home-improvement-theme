# 07 — Ecommerce Interactions

**Purpose:** Premium cart drawer, quick view, quick shop/quick add, predictive search UI, collection filtering/sorting, recently viewed, product recommendations, animation/interaction delight, responsive interaction patterns. Read before implementing any storefront interaction component.
**Sources:** S1§6D-G, S4§2–6, S4§14–15
**ID prefix:** ECM

---

## Cart Drawer

- [ECM-001] [S4§2] Premium AJAX cart drawer — feels like a professionally designed shopping application, not a basic slide-out panel.
- [ECM-002] [S4§2] Visual: elegant entrance/exit transitions, smooth backdrop animation, refined typography hierarchy, distinctive product list layout, carefully designed product thumbnails, variant info, quantity controls, remove actions, subtotal/savings presentation, delivery messaging, checkout action, complementary product recommendations, empty cart experience, loading states, inline errors. Careful slide + opacity animation. Configurable placement (default right).
- [ECM-003] [S4§2] Functionality: AJAX add product, update quantity, remove line item, display current subtotal/count, handle discounts, cart attributes/notes, selling plans, line item properties, display cart errors, handle unavailable products/quantity restrictions, synchronise cart state across theme components.
- [ECM-004] [S4§2] Use Shopify's actual cart endpoints. Do not calculate totals using stale client-side prices.
- [ECM-005] [S4§2] Optional conversion features: free-delivery progress indicator (merchant-configured threshold), complementary recommendations, frequently bought together where genuine data exists, continue shopping, clear checkout CTA. Do not invent thresholds/discounts/shipping eligibility.

## Quick View

- [ECM-006] [S4§3] Sophisticated Quick View — allows buyers to inspect/select product without navigating away from collection/search.
- [ECM-007] [S4§3] Present: gallery, title, vendor, price, compare-at, badges, description, variant selectors, colour swatches, quantity, availability, ATC, view-full-details link, optional related/complementary suggestions.
- [ECM-008] [S4§3] Desktop: elegant modal or side-oriented product panel. Balanced image/info layouts. Clearly visible purchasing actions. Mobile: full-screen or bottom-sheet, proper scroll management, fixed purchasing controls where appropriate, touch-friendly image navigation, no clipped content.
- [ECM-009] [S4§3] Engineering: use Shopify product data / Section Rendering API. Prefer server-rendered Liquid for complex product info/metafields/forms/merchant-configured content. Handle: product data loading, variant availability, variant price changes, media changes, request cancellation, invalid product responses, sold-out variants, close/reopen lifecycle, browser back where appropriate. Never ATC with outdated/unavailable variant ID. Compatible with normal product page architecture.

## Quick Shop / Quick Add

- [ECM-010] [S4§4] Quick Shop: optimised for fast purchasing decisions. Direct ATC for single-variant; variant selection for multi-variant; size/colour options; quantity where relevant; availability validation; loading/success/error feedback.
- [ECM-011] [S4§4] Direct buyers to Quick View or product page for complicated products, not forced into small interface. Quick Shop ≠ Quick View. Both configurable through global settings and product card settings.

## Predictive Search

- [ECM-012] [S4§5] Use `GET /{locale}/search/suggest.json`. Support: product/collection/query/page/article suggestions, images, prices, variant info, search term highlighting, popular suggestions, recent search terms where enabled, no-results states, loading, error states.
- [ECM-013] [S4§5] Interface: smooth expansion, refined backdrop, search input animation, clear action, structured result groups, responsive layout, keyboard navigation (arrows, Enter, Escape), accessible result announcements, mobile-friendly full-screen. Never block typing with excessive animations.
- [ECM-014] [S4§5] Request architecture: debounced requests, AbortController, request sequence identifiers, stale-response protection, minimum query length, empty query handling, query caching with short TTL, proper network error handling, HTTP status validation, JSON parsing validation. Cache only appropriate public search results. Do not expose customer info.

## Collection Filtering & Sorting

- [ECM-015] [S4§6] Use Shopify native storefront filtering and Search & Discovery. Support: availability, price, vendor, product type, product options, relevant metafield filters, multiple active filters, filter counts, sorting, active filter chips, clear-all, result count, empty states.
- [ECM-016] [S4§6] Desktop: elegant filter sidebar or toolbar. Expandable filter groups. Clear selected states. Mobile: premium filter drawer or full-screen panel. Expandable groups, selected counts, selected chips, apply filters, clear-all, close, clear result feedback.
- [ECM-017] [S4§6] Use URLSearchParams for filter query state. Support browser back/forward. Where AJAX filtering: use Section Rendering API for collection markup. Keep URL synchronised with actual filter state. Do not create fake filters or client-side filtering of only rendered products.

## Recently Viewed

- [ECM-018] [S4§7] Track on product page open: product ID, handle, URL, title, thumbnail/image reference, timestamp, optional collection context. localStorage with versioned/locale-aware namespace (see API-029). Bounded list. Deduplicate.
- [ECM-019] [S4§7] Browser storage = references only, not authoritative source. Revalidate before showing purchasing controls. Preserve view ordering. Handle deleted/unpublished products gracefully. Bounded concurrency for lookups.
- [ECM-020] [S4§7] Merchant configures: feature enable/disable, max count, display layout, image ratio, section heading, desktop/mobile columns. Layouts: recently viewed carousel, product grid, compact drawer/sidebar where appropriate. Available on product pages, collection pages, homepage.

## Product Recommendations

- [ECM-021] [S4§8] Use `GET /{locale}/recommendations/products.json` with `product_id`, `limit`, `intent`. Implement: related products, complementary products, product page recommendations, cart drawer suggestions, post-ATC recommendations, recently-viewed-based suggestions where appropriate.
- [ECM-022] [S4§8] Use Shopify Search & Discovery merchant configurations. Graceful fallback via collection or merchant-configured content.

## Animation & Interaction Delight

- [ECM-023] [S4§14] Every major shopping interaction carefully designed feedback: smooth cart opening, product image transition, ATC confirmation, quantity updates, cart count transitions, search result appearance, search highlighting, product card image transitions, quick view entrance, modal close, filter expansion, active filter transitions, recommendation carousel transitions, recently viewed transitions, button border animation, refined hover/focus states.
- [ECM-024] [S4§14] Consistent timing/easing from global motion tokens. Interactions feel immediate. Never allow animation to delay purchase action or reduce keyboard/screen-reader usability.

## Responsive Interaction Patterns

- [ECM-025] [S4§15] Design each component independently for: small mobile, large mobile, tablet portrait/landscape, laptop, desktop, large desktop. Do not simply shrink desktop layouts.
- [ECM-026] [S4§15] Mobile-specific: search = usable full-screen interface; filters = mobile drawer; cart = operable one-handed; quick view = mobile sheet/full-screen; product galleries = touch support; hover-only features = touch equivalents; recommendation carousels = proper touch behaviour.
