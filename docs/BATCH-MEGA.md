# BATCH MEGA - Ironwood (base: 575403f or later)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- LEAN batch size is waived. This is a long queue. Work top to bottom.
- You MAY add package.json with devDependencies playwright-core and axe-core, and RUN headless
  browser scripts from the terminal. The IDE browser tool stays off.
- EDITABLE: layout/, sections/*.liquid, snippets/, assets/ (incl. dev--harness.js only for D03),
  templates/, locales/, config/settings_schema.json, tests/, docs/, .agents/rules/component-contract.md,
  .gitignore, .shopifyignore, .theme-check.yml, package.json.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json.
  New settings must work from schema defaults.
- Palette, fonts and design direction stay. Original code only (copy no theme). Never push or pull.

## 1. How to work
1. STEP 0: git status, log, stash list. Node tests once, per-file counts = BASELINE (expect 425).
   A BOM-only edit in assets/component--dialog.js is expected; it belongs to B02.
2. Take the first unchecked item. One commit per item. Tick its box [x] in this file in that commit.
3. On resume, never redo a ticked item.
4. Pure decision logic goes in core--commerce-logic.js or core--ui-logic.js with a node test first.
5. Bug fix or behaviour change: write the failing test first, paste FAIL output, then PASS output.
6. Do not stop to ask. If an item cannot be done, mark it [BLOCKED: reason] and continue.
   Stop only for a guard conflict or a gate you cannot fix.
7. GATE at the end of each stage: all node tests 0 fail/0 cancelled; shopify theme check 0 offenses;
   all e2e suites pass; then append a stage report (max 10 lines) to docs/qa-evidence/MEGA-REPORT.md.
8. Keep IMPLEMENTATION-STATUS <= 4 KB and the ledger <= 9.5 KB (one ledger row per stage).
9. Never claim something works without pasted command output. Levels stay CODE_WRITTEN.
10. Never submit contact, newsletter, comment or password forms against the store, and never go past
    the cart into checkout. Mock those POSTs in tests.

## 2. Definition of done for every UI item
- Works at 320, 360, 768, 1280 px with no horizontal page scroll.
- RTL safe (logical properties). Keyboard operable with visible focus. Reduced motion respected.
- Works or hides cleanly without JS and with missing data (no image, no value, long text).
- All text through locale keys. Setting labels: sentence case, American English, no "&".
- No invented offers, reviews, stock counts or urgency.
- Zero-config default is sensible.

## 3. "Visible" means ALL of these (an element existing or dialog.open is NOT enough)
- product of opacity up the whole ancestor chain > 0.99, visibility not hidden
- box width and height > 0 and inside the viewport
- document.elementFromPoint(center) is the element or a descendant

---

## Stage 0 - Verification tooling
- [x] T01 E2E harness in tests/e2e/: playwright-core with channel "msedge" (fall back to "chrome"),
      BASE from env, default http://127.0.0.1:9292 (the owner keeps "shopify theme dev" running; never
      start it yourself). Fail with a clear message if unreachable or redirected to /password.
      Helpers: visible(), noOverflowX(), consoleErrors(), shot(name). Screenshots go to tests/e2e/shots/
      (gitignored). Runner: node tests/e2e/run.mjs [suite]. Exclude node_modules from theme check and
      node tests. Discover product handles from /collections/all plus /products/HANDLE.js: pick a
      multi-option, a single-variant, a sold-out, a sale, a no-image and a gift card product.
- [x] T02 Baseline sweep: every template at 360, 768, 1280. Assert no console errors, no horizontal
      overflow, no "Liquid error", no "translation missing", no U+FEFF in the DOM, no duplicate ids.
      Record every finding in MEGA-REPORT.md and fix each under the matching item below.
      If the server is unreachable, mark e2e steps BLOCKED and continue with node tests.

## Stage 1 - Owner-observed bugs
- [x] B01 "Choose options" and the search icon show only a dark overlay. Cause (verified):
      component--dialog.css sets opacity:0 on "ironwood-dialog dialog" and never restores it. Add the
      [open] state. E2E for quick view, predictive search, image zoom and pickup dialog: panel Visible,
      Escape closes, backdrop click closes, focus returns, body does not scroll behind.
- [x] B02 Product card image starts 26px below its box, leaving the badge above the image. Cause
      (verified): a UTF-8 BOM at the start of snippets/responsive-image.liquid prints into the page.
      Remove BOMs from every theme file (also component--dialog.js, component--toast.js). Encoding test
      must fail on any BOM. E2E: image top equals card media top (+-1px); badge inside the image box on
      collection, search, recommendations, recently viewed, featured collection.
- [x] B03 Filter groups: closed by default, active groups open. Section setting "Open filter groups":
      none (default), first, all. Visible chevron that rotates; selected count in the group heading.
      State survives AJAX updates.
- [x] B04 Long value lists: show 8, then "Show N more" / "Show less". Selected values always visible.
      Without JS all values show. Cases: 0, 1, 8, 9, 60 values; very long value names.
- [x] B05 Desktop sidebar scrolls on its own below the sticky header; last filter reachable without
      scrolling the whole page.
- [x] B06 Mobile filter drawer: fixed header, fixed footer with "Clear all" and "Show N results", safe
      area, body scroll lock. E2E at 360x640: both footer buttons Visible with every group open.
- [x] B07 Section setting "Filter layout": sidebar (default), top bar with dropdowns, drawer only. Same
      for search. Dropdowns close on outside click and Escape.
- [x] B08 Mobile toolbar: "Filter (N)" and "Sort" side by side, sticky under the header, count below.
- [x] B09 Quick view and predictive search QA at 360, 768, 1280: close button reachable, panel scrolls,
      long title, no image, sold-out variant, gift card fields, no results, slow and failed fetch.

## Stage 2 - Theme Store requirements
Audit each first; if already met, paste file:line, add an e2e or static test, tick.
- [x] R01 Article: published_at, comments paginated, comment form with success and error messages,
      moderated and unmoderated states, comments disabled.
- [x] R02 Blog: pagination, image, linked title, excerpt_or_content, tag filter, empty blog.
- [x] R03 Collection list: pagination, collection.featured_image, title, sort setting, empty state.
- [x] R04 Search: products, articles and pages by object_type, no-results message, pagination.
- [x] R05 404: clear message, search form, home link.
- [x] R06 Password page: logo or shop name, password_message, storefront password form with errors.
- [x] R07 Gift card page: code with copy button, QR at least 120px, Apple Wallet pass, logo or shop
      name, print styles, expired and disabled states.
- [x] R08 Line and order discounts (manual and automatic) on cart page and drawer.
- [x] R09 Unit price on cards, product, cart page, drawer, quick view, search results.
- [x] R10 Price range when price_varies; compare-at price; sale and sold-out badges consistent.
- [x] R11 Rich media (video, external video, 3D model) in product, featured product and quick view (all
      media, not only the first). Pause on slide change and dialog close.
- [x] R12 Swatches from swatch.color and swatch.image in picker, filters and cards, with text fallback;
      variant image follows the selection.
- [x] R13 Image focal points respected on every cropped image.
- [x] R14 Open Graph and Twitter tags with page_image; social media icon settings with empty defaults.
- [x] R15 SEO title, description, canonical; product and article structured data that JSON.parse
      accepts, including sold-out and multi-variant.
- [x] R16 Follow on Shop via login_button; shopify-account visible in desktop and mobile header. Remove
      any CSS that changes branded Shop or accelerated checkout button colors.
- [x] R17 Custom Liquid section usable on every JSON template; custom_liquid and @app blocks on main
      product and featured product.
- [x] R18 Accelerated checkout on product and cart, enabled by default.
- [x] R19 Settings copy audit: sentence case, American English, no "&", "home page", "heading" not
      "title", action labels start with a verb, header/footer link_list defaults main-menu/footer,
      favicon and theme_info present. Add a schema-lint rule for each.
- [x] R20 REPORT ONLY: list files and blocks still derived from Skeleton v2 (compare first commit).
      Shopify approves only Skeleton v1.0.0 or fully original code. No rewrite.

## Stage 3 - Header, navigation, sections (each section: preset, placeholders, block shopify_attributes)
- [x] H01 Transparent header option over the first home page banner; contrast safe; solid when stuck.
- [x] H02 Breadcrumbs on product and collection with structured data; setting to hide.
- [x] H03 Slideshow: arrows, dots, swipe, pause button, autoplay off by default, 0/1/8 slides.
- [x] H04 Columns (icon or image, heading, text, link), 1 to 6 per row.
- [x] H05 Collage (image, product, collection, video blocks).
- [x] H06 Video: deferred player, poster, no autoplay with sound.
- [x] H07 Testimonials: merchant content only; placeholders explain the setting; no star ratings.
- [x] H08 Logo list.
- [x] H09 Collapsible content (FAQ), with optional FAQ structured data.
- [x] H10 Blog posts section.
- [x] H11 Newsletter section with accessible errors and success.

## Stage 4 - Home improvement features (no app, no API key)
- [x] I01 Project kit section: up to 8 products with checkboxes, quantities and a live total; add the
      selection in one cart/add.js items request. Cases: sold out, multi-variant, 422 partial stock,
      nothing selected, lost response (never re-POST).
- [x] I02 Shop the room: image with product hotspots plus an equivalent keyboard-friendly list.
- [x] I03 Coverage calculator block: coverage per unit from a dynamic source; area in m2 or ft2; waste
      percent; units rounded up; fills the quantity. Hidden without data. Note in the report that
      Shopify may judge this app-like.
- [x] I04 Volume pricing table from quantity_price_breaks and quantity_rule; hidden when none; updates
      on variant change.

## Stage 5 - Motion (native CSS and WAAPI only)
- [ ] M01 Scroll reveal: theme setting, off for reduced motion, content never hidden without JS or if
      the observer fails.
- [ ] M02 Consistent drawer, dialog, hover and add-to-cart feedback; no layout shift.

## Stage 6 - Accessibility
- [ ] A01 axe-core in e2e on every template at 390 and 1280; zero serious or critical violations.
- [ ] A02 Keyboard-only e2e: menu, search, filters, quick view, variant pick, add, cart edit.
- [ ] A03 Touch targets >= 24px, heading order, unique ids and labels, live region announcements.

## Stage 7 - Performance
- [ ] P01 Stylesheets and scripts load once per page: snippets rendered in loops (product-card) must not
      emit asset tags. Static test.
- [ ] P02 Images lazy except the LCP image; correct sizes attribute; no oversized downloads.
- [ ] P03 E2E budget per template: request count, JS and CSS bytes, CLS < 0.1. Report numbers only.

## Stage 8 - Languages and RTL
- [ ] L01 Static test: no hard-coded customer-facing text in Liquid or JS.
- [ ] L02 locales/hi.json and locales/ar.json with every key and correct plurals. Report them as
      machine-written and needing native review.
- [ ] L03 RTL e2e sweep on the Arabic locale: menus, drawers, sliders, swatches, breadcrumbs.

## Stage 9 - Known debt to zero
- [ ] D01 css-logical debt 9 -> 0.
- [ ] D02 css-layout 1 -> 0; schema-lint debt 12 -> 0 outside dev files.
- [ ] D03 assets/dev--harness.js uses bare @ironwood imports; remove the module-graph debt entry.

## Stage 10 - Edge-case suites (e2e; mock POST failures with route interception; fix what fails)
- [ ] E01 Cart: double-click add; fast +/-; typed 0, -1, 1e9, letters, empty; over stock 422; remove
      last line; two tabs; offline; 5s delay; 500; HTML instead of JSON; back button after add.
- [ ] E02 Variants: every combination; unavailable; sold out; ?variant= valid and invalid; add while a
      change is still loading; back and forward.
- [ ] E03 Search and filters: ' " < > & % # emoji, 200-character query, only spaces, bad sort_by, page
      999, price min > max, negative price, rapid toggling, back and forward.
- [ ] E04 JavaScript disabled: add to cart, cart update and remove, search, filters, sort, variant
      choice, navigation, gift card recipient.
- [ ] E05 Content extremes: longest title, no image, price 0, very large price, 1 product, 0 products,
      empty menu, missing collection, very long announcement.
- [ ] E06 Widths 320, 390, 768, 1024, 1440, 1920, phone landscape, 200% zoom: no overflow or overlap.

## Final report (<= 25 lines)
Items ticked and BLOCKED with reasons; node total vs BASELINE; e2e totals; theme check; debt totals;
screenshots folder; what only the owner can verify. git status clean. Do not push.
