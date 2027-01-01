# BATCH MOBILE - classic modern phone UI (base: 85521c4 or later main)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: layout/, sections/*.liquid, snippets/, assets/ (vendor files: bytes unchanged),
  templates/ (not index.json), locales/, config/settings_schema.json, tests/, docs/, .gitattributes,
  .agents/rules/component-contract.md.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. New settings work from schema defaults. Never push or pull.
- Keep palette, fonts and the design direction in docs/DESIGN-BRIEF.md.
- DESKTOP (990px and up) MUST NOT CHANGE unless an item says so.

## 1. Design decisions (phones = below 750px)
- Rhythm: 4/8/12/16/24/32 only. Page gutter 16. Section top and bottom padding = the editor value x 0.55,
  minimum 24, maximum 40. Heading to content 16. Between product info blocks 12.
- Type: body 16/1.55; small 14; label 12 uppercase; h1 28; product title 26; h2 22; h3 18; product page
  price 24; card title 14, two lines max; card price 16. Nothing below 12.
- Touch: targets at least 44x44 (inline text links 24). Primary button 52 high, full width. Inputs 48
  high with 16px text. Swatches 36 visual, 44 hit area (cards: 16 dot, 24 hit area, max 4).
- Overlays: quick view, filters, sort and search are sheets: radius 16 on top, visible handle, close
  button, max height 92dvh, sticky footer. Cart stays a side drawer, full width.
- Safe areas on header, drawers, sheets and bottom bars. Use dvh/svh, never bare 100vh.
- Motion 200-250ms, none when reduced motion is set.
- NO bottom tab bar: it would stack on the add-to-cart bar and the browser toolbar.

## 2. Rules
- STEP 0: git status, log, stash list; node tests once per file = BASELINE. One test is expected to FAIL
  on a clean checkout (M00).
- One commit per item; tick its box in that commit; resume at the first unticked box.
- Write the failing check first, paste FAIL, then PASS.
- E2E runs on http://127.0.0.1:9292 (I keep shopify theme dev running) with phone emulation (touch,
  isMobile) at 360x740 and 390x844, Chromium and WebKit. Never submit real forms or enter checkout.
- "Visible" = opacity chain > 0.99, box > 0, in the viewport, and elementFromPoint returns it.
- After each stage: node 0 fail, theme check 0 offenses, e2e pass. Mark [BLOCKED: reason] and continue.

## Stage 0 - Baseline
- [x] M00 gallery-g01-vendor fails on an LF checkout: npm's photoswipe.css uses CRLF, Git stored LF, the
      test pins the CRLF hash. Add ".gitattributes: assets/vendor--* -text", commit the published bytes,
      verify with a fresh clone into a temp folder.
- [x] M01 E2E mobile audit for home, collection, product, cart (empty and filled), search, menu, filters,
      quick view, footer. Measure and report: horizontal overflow, targets under 44, text under 12,
      inputs under 16px, section padding over 40, header height, first product visible without scroll on
      collection. Save BEFORE screenshots at 390 and 1440 (do not overwrite later).

## Stage 1 - Foundations
- [x] M02 Mobile spacing and type tokens from section 1; every section uses them (inline padding settings
      must scale through CSS variables, not fixed inline padding).
- [x] M03 Touch targets and forms: sizes above, input type, inputmode, autocomplete, enterkeyhint; no
      hover-only actions; visible pressed state.
- [x] M04 viewport-fit=cover, safe-area padding, dvh/svh; no content hidden under the home indicator.
- [x] M05 Header 56 high: menu left, logo centered, search and cart right, account inside the menu.
      Announcement bar one line, 12px, 32 high, long text wraps to two lines without clipping.

## Stage 2 - Navigation and overlays
- [x] M06 Menu drawer: search field on top, 48px rows, drill-down or accordion for levels 2 and 3 with
      back control, account, country and language at the bottom, scroll lock.
- [x] M07 One shared sheet style for quick view, filters and sort. Handle, sticky footer, focus trap,
      Escape, backdrop tap. Swipe down on the header closes; never steal scroll from the content.
- [x] M08 Search as a full-height sheet: input focused, results with 56px thumbnails, clear button,
      keyboard does not cover "View all results".

## Stage 3 - Shopping pages
- [x] M09 Cards and grid: 2 columns, 12 column gap, 24 row gap, equal image boxes, clamped titles. Quick
      add on phones is a 44px icon button on the image (setting: icon, button, none; default icon).
      Badges stay Visible and never collide with the button.
- [x] M10 Collection: compact header, one-line breadcrumbs, banner max 180, sticky Filter and Sort bar,
      first product row visible at 390x844 without scrolling.
- [x] M11 Product gallery: edge to edge, no side gutter, counter pill bottom right, thumbnails hidden by
      default, zoom button 44, swipe does not block page scroll.
- [x] M12 Product information order: vendor, title, price, tax note, options, quantity with Add to cart,
      Buy it now, pickup, short description; description, specifications, downloads and shipping in
      accordions (first open).
- [ ] M13 Sticky add-to-cart bar on by default on phones (add to product.json; show on setting: phone,
      all, off): thumbnail, price, variant name, button. Hidden while a sheet or drawer is open, never
      covers the focused element or the footer's last link.
- [ ] M14 Cart drawer and cart page: 80px thumbnails, 44px quantity controls, remove as a clear button,
      sticky subtotal and checkout footer, notes collapsed, long titles and 5+ lines tested.
- [ ] M15 Footer: menu columns as accordions, full-width newsletter, selectors side by side, payment icons
      wrapped and centered, no duplicate spacing.

## Stage 4 - Home page and other sections
- [ ] M16 Image banner: optional phone image picker, height 70svh max, content bottom aligned, buttons
      stacked full width, overlay keeps text contrast 4.5:1.
- [ ] M17 Featured collection and collection list: setting "Phone layout": grid or slideshow (peek of the
      next card, no script needed, CSS scroll snap).
- [ ] M18 Sweep every other section (image with text, rich text, columns, collage, video, testimonials,
      logo list, FAQ, blog, newsletter, project kit, hotspots, calculator) against section 1.

## Stage 5 - Proof
- [ ] M19 AFTER screenshots; tests/e2e/shots/mobile-compare.html pairing BEFORE and AFTER. Compare 1440
      shots and explain every desktop difference. RTL and 320px pass. Text at 200% does not clip.
- [ ] M20 Phone performance: CLS < 0.1 on home, collection, product; LCP image eager; report JS and CSS
      bytes per page.

## Final report (<= 20 lines)
Ticked and BLOCKED; node vs BASELINE; e2e per browser; audit numbers before -> after; CLS; theme check;
what I must check on a real iPhone and Android. Do not push.
