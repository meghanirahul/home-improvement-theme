# BATCH GALLERY - bugs, media gallery, variant selectors, design fixes (base: be018ce or later)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- You MAY vendor exactly two MIT libraries into assets/: embla-carousel 8.6.0 and photoswipe 5.4.4.
  Copy their published ES module files from npm (vendor--*.js / .css). No CDN, no edits to library
  code, no other library. lightGallery is NOT allowed (GPL or paid license). Record this in an ADR and
  docs/THIRD-PARTY-LICENSES.md with the license texts.
- EDITABLE: layout/, sections/*.liquid, snippets/, assets/, templates/ (not index.json),
  locales/, config/settings_schema.json, tests/, docs/, scripts/, .agents/rules/component-contract.md,
  package.json.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. New settings must work from schema defaults. Never push or pull.

## 1. Rules
- STEP 0: git status, log, stash list; node tests once per file = BASELINE (expect 451).
- One commit per item; tick its box in that commit; resume at the first unticked box.
- Bug or behaviour change: failing test first, paste FAIL, then PASS. Pure logic gets a node test.
- E2E runs against http://127.0.0.1:9292 (I keep shopify theme dev running). Never submit real forms,
  never go into checkout.
- "Visible" = opacity chain > 0.99, box > 0, inside the viewport AND document.elementFromPoint at its
  center returns it or a child. Existing in the DOM or having the right position is NOT enough.
- After each stage: node 0 fail, theme check 0 offenses, all e2e suites pass, screenshots retaken.
- Do not stop to ask; mark [BLOCKED: reason] and continue. Never claim success without pasted output.
- Editor labels: American English, sentence case, say "slideshow" (not "slider"), no "&".
- Every item: 320px, RTL, keyboard, reduced motion, no-JS, missing image, very long text.

## Stage 0 - Bugs (all reproduced by the owner's reviewer)
- [BLOCKED: live E2E server 127.0.0.1:9292 returned HTTP 401; code fix + node test + E2E suite committed] B01 Sold out and sale badges are invisible on every product card: .product-card__media .media is
      positioned after the badge and paints over it (--z-base). Put the badge on --z-raised. E2E uses
      the "Visible" rule on collection, search, recommendations, featured collection, recently viewed.
- [BLOCKED: live E2E server 127.0.0.1:9292 returned HTTP 401; code fix + node test + E2E suite committed] B02 Selecting variants shows the wrong image: .product-gallery__slide has scroll-snap-stop:always,
      so a jump over two slides stops one early. Set normal. E2E: 1>2>3>1>3>2>1 slowly and at 60ms
      intervals; visible slide and current thumbnail must both match the selected variant.
- [BLOCKED: live E2E server 127.0.0.1:9292 returned HTTP 401; code fix + node test + E2E suite committed] B03 Desktop filter sidebar cuts the left edge of checkboxes and focus rings (overflow:auto with no
      inline-start padding). E2E: checkbox box and its focus ring fully inside the scroll box.

## Stage 1 - Media gallery (Embla + PhotoSwipe)
- [x] G01 Vendor the two libraries; import map entries; LICENSE notes; package-theme includes them;
      static test pins versions by checksum.
- [BLOCKED: live E2E server 127.0.0.1:9292 returned HTTP 401; Embla + node tests committed] G02 ironwood-product-gallery on Embla: main slideshow plus thumbnail slideshow, synced both ways;
      previous/next buttons, pagination dots, "n / total" counter, swipe, drag, arrow keys, live region.
      Variant change scrolls both to the variant's media. Pause video and model when leaving a slide.
      No native scrollbar. Without JS the CSS scroll gallery still works.
- [BLOCKED: live E2E CLS check pending 127.0.0.1:9292 HTTP 401; setting + dynamic import + box reservation committed] G03 Loading: setting "Load gallery script": when visible (default), on page load, on first
      interaction. Use dynamic import(). Reserve the media box so CLS < 0.1 (product page is 0.12 now).
      First image keeps eager + fetchpriority high and never waits for the script.
- [BLOCKED: live E2E zoom check pending 127.0.0.1:9292 HTTP 401; PhotoSwipe lazy zoom + tests committed] G04 Zoom with PhotoSwipe, core loaded on first open only: arrows, swipe, pinch and wheel zoom,
      counter, caption from alt, Escape closes, focus returns, images carry real width and height.
      Settings: zoom on/off, open on click or button only. Remove the old single-image dialog.
- [x] G05 Product and featured product settings: layout (slideshow, 2-column grid, single column),
      thumbnails (left, bottom, none), mobile indicator (dots, counter, none), arrows on/off, media
      width (small, medium, large), media ratio (natural, square, portrait), sticky media on desktop.
      Every combination renders; grid and column layouts scroll to the variant image.
- [BLOCKED: live E2E quick view check pending 127.0.0.1:9292 HTTP 401; compact gallery + sticky CSS committed] G06 Quick view uses the same gallery in compact mode. Desktop: media and information are two
      columns, only one scroll area, information stays sticky. Mobile: slideshow with arrows and dots
      on top, information below, Add to cart always reachable (sticky bottom bar).
- [ ] G07 Gallery edge suite: 0, 1, 2, 12 media; video first; 3D model; variant without image; rapid
      switching 20 times; first to last jumps; resize and rotate; variant change while zoom is open;
      quick view opened twice; theme editor section reload (destroy and re-create instances).

## Stage 2 - Variant selector styles
- [ ] V01 Variant picker block setting "Style": buttons (default), pills, dropdown, color swatches, image
      tiles (variant image). Swatch shape (circle, square) and size. swatch.image, swatch.color and a
      text fallback. Sold out and unavailable shown in every style. Selected value name stays in the
      label. Same setting applies in featured product and quick view.
- [ ] V02 Card swatches (Product cards settings): style (circle, square, none), maximum shown; choosing a
      swatch changes the card image and links to that variant; keyboard and touch work; "+N" links to
      the product.

## Stage 3 - Design fixes seen in screenshots
- [ ] D01 Product buy area: gap between Add to cart and Buy it now; compact quantity beside Add to cart
      on wide screens; do not repeat vendor in the details table when the vendor block shows.
- [ ] D02 Collection toolbar: sort sits top right above the grid on desktop; "Apply" shows only without
      JS; sidebar starts at the first filter after updates.
- [ ] D03 Image banner settings: overlay strength (0-90, default 30), content position. Current overlay
      washes out the photo.
- [ ] D04 Section spacing top and bottom settings on home sections; rich text alignment (left, center).
- [ ] D05 assets/component--media.css is loaded by no page. Either load it where its classes are used or
      delete it and move the focal point test to the CSS that is loaded.

## Stage 4 - Proof
- [ ] Z01 E2E screenshot sheet at 390 and 1440 for every gallery layout, every picker style, quick view,
      collection with badges and filters. Open each image and list any defect you fixed.
- [ ] Z02 Cross-browser run (Chromium, Firefox, WebKit), package zip, theme check on the zip, sizes of
      vendor files loaded before and after interaction.

## Final report (<= 20 lines)
Ticked and BLOCKED items; node total vs BASELINE; e2e totals per browser; CLS per page; JS bytes on the
product page before interaction; theme check; what I must check on a real phone. Do not push.
