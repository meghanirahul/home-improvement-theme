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
1. `4A.1` `core--commerce-logic.js`+`tests/node/commerce-logic.test.mjs`: `resolveVariant(vs,opts)`, `getOptionAvailability(vs,sel,i)`, `extractSectionHtml(secs,id)`, `clampCartQty(q,max)`, `buildCartError(r)`. Cases: OOS, 3-opt partial, null qty, DENY.
2. `4A.2` `price.liquid`,`product-card.liquid`,locales: alt fallback, sr labels, `show_vendor`.
3. `4A.3` `component--product-card.css`,`product-card.liquid`: hairline sale/OOS badges.
Checks: alt=title; sale sr; OOS badge; 12-var vs 1-var; RTL.

**4B Cart & Drawer**
1. `4B.1` `core--cart.js`+`tests/node/core-cart.test.mjs`: `reconcileCartSnapshot(s,srv)`+serial add/change/update+Section Rendering; uncertain POST->`/cart.js`.
2. `4B.2` `cart-drawer.liquid`,`section--cart-drawer.css`,`component--cart-drawer.js`,`theme.liquid`,locales. Settings: `cart_show_note` (Show note), `cart_show_free_shipping` (Free-delivery bar), `cart_free_shipping_threshold` (Threshold,0=off).
3. `4B.3` `main-cart.liquid`,`section--main-cart.css`: remove/disc/note/plans/`quantity-selector`/no-JS.
Checks: JS drawer; no-JS cart; DENY 422; count sync; `cart_type=page`.

**4C PDP & Media**
1. `4C.1` `variant-picker.liquid`,`component--variant-picker.js`: `picker_style`, `?variant=` `replaceState`, price/SKU/weight/ATC.
2. `4C.2` `product-gallery.liquid`,`component--product-gallery.js`,`section--main-product.css`: 3-img thumbs, variant jump, RTL keys, swipe, zoom.
3. `4C.3` `main-product.liquid`,locales: blocks `variant_picker`,`sku_weight`,`pickup_availability`,`sticky_atc`,`accordion` (metafields); wire `show_dynamic_checkout`+variant avail.
Checks: 3-opt matrix; colour->img; `?variant=`; OOS disabled; sale compare-at.

**4D Info & Recs**
1. `4D.1` `pickup-availability.liquid`,`component--pickup-availability.js`.
2. `4D.2` `product-recommendations.liquid` (hide empty).
3. `4D.3` `component--quick-add.js` (1-var direct add).
Checks: pickup; empty recs; quick add; 360/1440; theme-check 0.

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
1. Free-shipping bar shows only when `cart.currency.iso_code == shop.currency`; hidden otherwise.
2. PDP gallery: first media eager + `fetchpriority="high"`, explicit `aspect-ratio`, no CLS on variant switch.
3. Reuse the existing queue in `assets/core--request.js` (API-014); no second queue.
4. Quick add only for single-variant products; multi-variant links to PDP; quick view = Phase 5.
5. `cart_type` defaults to `drawer`; `page` remains selectable.
6. Recommendations never link a draft product; unlisted products are reachable by direct URL only.
7. Image alt falls back to the product title everywhere.
8. Owner accepted the five recommended defaults: drawer, quick add on single variants, buttons, sticky add-to-cart off, `?variant=` via `replaceState`.
