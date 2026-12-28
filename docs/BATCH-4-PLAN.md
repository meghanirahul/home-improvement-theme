# BATCH-4-PLAN (Phase 4)
PLAN ONLY. Base: 3G. ASCII.

## a) Spec IDs (`SPEC-MAP.md`, `COVERAGE-MAP.md`, `10-phased-roadmap.md:76-83`)
RDM-015 | PDP/variants/media/cart/drawer/pickup/recs | `main-product.liquid:1`, `main-cart.liquid:1`
RDM-016 | Real Shopify APIs; no fake commerce | `core--request.js:252`
RDM-017 | Gate: product-to-cart-to-checkout | NONE
PRD-017 | Gallery/thumbs/zoom/video/3D/variant/swipe | `main-product.liquid:15-29`
PRD-018 | Price/variants/qty/ATC/plan/pickup | `main-product.liquid:32-91`
PRD-019 | Specs/dims/care/docs/FAQ/recs | `main-product.liquid:49-53`
PRD-020 | Metafields/metaobjects/dynamic sources | NONE
PRD-021 | Cart page+drawer/qty/remove/note/disc | `main-cart.liquid:1-66`
PRD-022 | Cart API+Section Rendering/errors/OOS | `core--request.js:252-290`
ECM-001 | AJAX cart drawer | NONE (`component--drawer.js:12`)
ECM-002 | Drawer UI/recs/empty/errors/side | NONE
ECM-003 | Add/update/remove/disc/note/plans | NONE
ECM-004 | Shopify endpoints; no stale totals | NONE
ECM-005 | Free-delivery bar + recs + CTA | NONE
API-012 | Do not abort POST cart mutations | `core--request.js:252,289`
API-013 | Reconcile `/cart.js`; no blind retry | caller pending (`:289`)
API-014 | Serialize conflicting mutations | `core--request.js` queue
API-015 | Handle HTTP/net/timeout/JSON/OOS | `core--request.js`
SHP-031 | ATC/checkout/plans/pickup/unit/media | `price.liquid:23-27`

## b) Inventory
- `main-product.liquid:1-165`: title/vendor/price/desc/qty/form/`payment_button`/`@app`. Stub: 1 img (`:16-28`), no picker/gallery, `show_dynamic_checkout` unused (`:137-143`), `product.available` gates ATC (`:77-84`).
- `main-cart.liquid:1-82`: items/`updates[]`/subtotal/empty/`@app`. Stub: no remove/disc/note/plans/Ajax.
- `product-card.liquid:1-36`: 600px img/vendor/title/price. Stub: no `responsive-image`/badges/quick-add.
- `price.liquid:1-28`: compare/current/unit/classes. Stub: no From/sr labels.
- `responsive-image.liquid:1-140`: ratios/`srcset`. Empty `alt`->`''` (`:57-65`); pre-assign `alt|default:title`.
- Cart JS: NONE. Reuse `core--request.js:252-290`+`component--drawer.js`.
- `config/settings_schema.json:531-539` (was `:483-490`): `cart_type` (`page`|`drawer`, def `drawer`), inert.

## c) Batches (1 commit/item; pure logic FIRST)
**4A Foundations**
1. `4A.1` `core--commerce-logic.js`+`tests/node/commerce-logic.test.mjs`: `buildSectionUrl(productUrl,sectionId,optionValueIds)`, `isSameProductUrl(current,next)`, `buildVariantUrl(currentUrl,variantId)`, `extractSectionHtml(sections,id)`, `clampCartQty(qty,{min,max,step})`, `buildCartError(status,body)`. Dropped `resolveVariant`/`getOptionAvailability` (option values + Section Rendering replaces client-side variant resolution).
2. `4A.2` `price.liquid`, `locales/en.default.json`: `is_card` + `price_varies` "From {price_min}" (no compare-at), guarded compare-at (`compare_at_price > price`), unit price line, visually hidden labels (`Regular price`, `Sale price`, `Unit price`).
3. `4A.3` `component--product-card.css`, `product-card.liquid`, `locales/en.default.json`: square `--color-mineral-1` contain plate via `responsive-image` (alt fallback to title), single badge (Sold out wins over Sale), `show_vendor` (default false), full-wrapping title with single stretched link, shelf-tag heading price, logical CSS only.
Checks: alt=title; sale sr; OOS badge; 12-var vs 1-var; RTL.

**4B Cart & Drawer** (split into 4B-1 and 4B-2; free-delivery bar dropped, no discount-code input)
1. `4B-1` (cart logic + cart page):
   - `4B1.1` `core--commerce-logic.js`+`tests/node/cart-logic.test.mjs`: `lineQuantity(cart,{key,variantId})`, `reconcileCartSnapshot({before,expected},actual)`, `coalesceQtyOps(queue,op)`.
   - `4B1.2` `core--cart.js`+`tests/node/core-cart.test.mjs`: `createCart({request,routes,emit})` using Liquid routes + `.js`, existing `core--request` queue, reconcile on uncertain failure with 1 GET (never re-POST), `adjusted` status when server qty < requested, `core--events` emission.
   - `4B1.3` `snippets/cart-line.liquid`, `snippets/cart-summary.liquid`, `sections/main-cart.liquid`, `assets/section--main-cart.css`, `assets/component--cart-items.js`, `layout/theme.liquid` (importmap), `config/settings_schema.json` (`cart_show_note`, default true), locales. Order-slip layout, `quantity-selector` with `variant.quantity_rule`, Remove link, `taxes_included` note, applied-discount display only (NO code input), selling plan names, unit price, accelerated checkout outside form and re-rendered region (hidden when empty, unstyled), no-JS fallback (`updates[]`, Update button, Remove, Checkout).
2. `4B-2` (drawer + header count, next batch): `cart-drawer.liquid`, `section--cart-drawer.css`, `component--cart-drawer.js`, header cart count badge, locales. Reuses `cart-line.liquid` and `cart-summary.liquid`. No free-delivery bar, no discount-code input.
Checks: JS cart page; no-JS cart; DENY 422; stock-limit adjustment; accelerated buttons; RTL; 360px. (Drawer + count sync checked in 4B-2.)

**4C PDP & Media**
1. `4C.1` `variant-picker.liquid`,`component--variant-picker.js`: `options_with_values` + `product_option_value` + `section_id`/`option_values` fetch (no variant loop or variant JSON; null variant = unavailable state; no no-JS picker); `picker_style` incl. swatches (`swatch.color`/`swatch.image`); `?variant=` via `replaceState`; price/SKU/weight/ATC sync.
2. `4C.2` `product-gallery.liquid`,`component--product-gallery.js`,`section--main-product.css`: 3-img thumbs, video/external video/3D media support, variant jump, RTL keys, swipe, zoom.
3. `4C.3` `main-product.liquid`,locales: blocks `variant_picker`,`sku_weight`,`pickup_availability`,`sticky_atc`,`accordion` (metafields); `payment_terms`; gift card recipient form; `structured_data`; `taxes_included`; wire `show_dynamic_checkout`+variant avail.
Checks: 3-opt matrix; colour->img; `?variant=`; null variant unavailable; OOS disabled; sale compare-at; swatches; video/3D; recipient form; `payment_terms`.

**4D Info & Recs**
1. `4D.1` `pickup-availability.liquid`,`component--pickup-availability.js`.
2. `4D.2` `product-recommendations.liquid` (hide empty; add complementary products).
3. `4D.3` `component--quick-add.js` (1-var direct add).
Checks: pickup; empty recs; complementary products; quick add; 360/1440; theme-check 0.

## d) CATALOGUE FACTS (Dec 2026, 27 items, HD-001..HD-027)
- **12-var (Color x Size x Weight):** `round-tie-on-dining-seat-pad`, `quilted-reversible-bed-runner` (OOS), `channel-stitch-floor-cushion` (OOS), `textured-cube-pouf-ottoman`, `velvet-cylindrical-bolster-cushion` (all sale), `linen-look-dining-tablecloth`, `tufted-border-cotton-bath-mat` (all sale), `herringbone-fabric-doorstop` (DRAFT), `padded-geometric-textile-wall-panel` (UNLISTED).
- **3-var (Color):** `metal-decorative-lantern`, `cotton-macrame-wall-hanging` (OOS), `round-minimalist-wall-clock` (OOS), `geometric-ceramic-planter` (sale), `woven-fabric-storage-basket`, `oval-accent-wall-mirror` (sale), `textured-tassel-cotton-throw`, `diamond-weave-cotton-floor-rug` (UNLISTED), `cotton-stripe-curtain-panel` (DRAFT).
- **1-var:** `ivory-ribbed-ceramic-vase` (sale), `sage-woven-cotton-cushion-cover` (sale), `walnut-finish-floating-wall-shelf` (OOS), `amber-glass-tealight-holder-set` (OOS), `terracotta-arch-table-accent`, `round-jute-table-placemat-set`, `sandstone-look-resin-bookend-pair`, `indigo-block-pattern-table-runner` (DRAFT), `brass-tone-leaf-decorative-tray` (UNLISTED).
- 3 images/item; alt EMPTY (fallback to title); colour->own img; SKU+weight all; inventory policy DENY everywhere.

## e) Risks & Owner Decisions (5)
1. `cart_type`: drawer(rec) vs page. 2. Quick add/view: 1-var add+link(rec) vs modal. 3. Picker: `buttons`(rec)/swatches/dropdown. 4. Sticky ATC: optional block off(rec). 5. URL: `replaceState ?variant=`(rec).
Risks: dup `localization-form` IDs; empty alt; DENY 422; DRAFT/UNLISTED leaks.

## f) Rules
Shopify=truth (cart/price/avail); never blind-retry `POST /cart/add.js`, reconcile `/cart.js`; Section Rendering updates; no cart/customer browser storage; form posts `/cart/add` without JS; locale keys; Web Component contract; reduced motion; RTL-safe logical CSS.

## g) PLANNER CORRECTIONS (Batch 3J)
1. Free-delivery bar: DROPPED by owner decision (4B-1). No discount-code input.
2. PDP gallery: first media eager + `fetchpriority="high"`, explicit `aspect-ratio`, no CLS on variant switch.
3. Reuse the existing queue in `assets/core--request.js` (API-014); no second queue.
4. Quick add only for single-variant products; multi-variant links to PDP; quick view = Phase 5.
5. `cart_type` defaults to `drawer`; `page` remains selectable.
6. Recommendations never link a draft product; unlisted products are reachable by direct URL only.
7. Image alt falls back to the product title everywhere.
8. Owner accepted the five recommended defaults: drawer, quick add on single variants, buttons, sticky add-to-cart off, `?variant=` via `replaceState`.
9. Free-delivery bar (`cart_show_free_shipping` / `cart_free_shipping_threshold`): DROPPED by owner decision (4B-1).

## h) Open TODOs (tracked from 4A / L1)
- `shopify-account`: CODE_WRITTEN in Batch L1 (B3).
- Follow on Shop: CODE_WRITTEN in Batch L1 (B4).
- Cart drawer + product form + PDP blocks/picker/gallery/gift-card recipient: CODE_WRITTEN in Batch L1 (B1-B2, C1-C5).
- Featured product section (`@app` block required per ADR-011).
- Pickup availability (`4D.1`), product recommendations (`4D.2`), quick add (`4D.3`).
- `templates/password.liquid:3` resolved in Batch 4A-R (deleted in favor of OS 2.0 `password.json`).
