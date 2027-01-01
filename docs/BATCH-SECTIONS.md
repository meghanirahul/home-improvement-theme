# BATCH SECTIONS - options on every section, proof of every option, "Shop by project" (base: 8af9010+)

## 0. Owner decisions (typed by the owner; they override the guard list for THIS batch only)
- EDITABLE: layout/, sections/*.liquid, snippets/, assets/ (vendor bytes unchanged), templates/ (not
  index.json), locales/, config/settings_schema.json, tests/, docs/, scripts/, release/,
  .agents/rules/component-contract.md.
- NEVER touch: config/settings_data.json, sections/header-group.json, sections/footer-group.json,
  templates/index.json. Never push or pull.
- DEFAULTS MUST KEEP TODAY'S LOOK. A merchant who changes nothing sees no difference at 390 or 1440.
- Not in this theme (app-like or claim risk): countdown, wishlist, compare, reviews, stock counters,
  free shipping bar, back-in-stock alerts.

## 1. Standard options (same ids, labels and order in every section where they make sense)
- Layout: top spacing and bottom spacing (0-120px, step 4; default = today's value in that section),
  phone spacing (automatic = today's behaviour, compact, none, same as desktop), width (page, full),
  color (default, soft, dark, ink; built from existing palette tokens).
- Heading: size (small, medium, large), alignment (left, center).
- Images: image, phone image (optional), image shape and phone image shape (original, square,
  portrait 4:5, landscape 4:3, wide 16:9; phone also "same as desktop"). Focal points respected.
- Grids: columns on desktop, phone layout (grid, slideshow).
Add only options that visibly do something in that section.

## 2. Rules
- STEP 0: git status, log, stash list; node tests once per file = BASELINE (expect 515). Save BEFORE
  screenshots of every template at 390 and 1440.
- One commit per item; tick its box in that commit; resume at the first unticked box.
- Failing check first, paste FAIL, then PASS. E2E on http://127.0.0.1:9292 (I keep theme dev running).
- Never weaken an existing assertion. Never submit real forms or enter checkout.
- Original code and design only. No invented content. Editor labels: American English, sentence case,
  no "&". New JavaScript loads only on pages that use it. Each section works without JavaScript.
- After each stage: node 0 fail, theme check 0 offenses, e2e pass. Mark [BLOCKED: reason] and continue.

## Stage 0 - Proof tooling first
- [x] S01 Fix stale tests: b01 image zoom selector (now PhotoSwipe); baseline ignores only the named
      dev-store account component console errors.
- [x] S02 Option matrix: generate templates/page.qa-1.json, qa-2 ... (max 25 sections each) covering
      every section with its option values, rendered by /pages/contact?view=qa-1. E2E at 390 and 1440:
      visible, no horizontal overflow, no Liquid error, and EVERY setting value changes something
      measurable (computed style, image source, ratio, DOM). Output docs/qa-evidence/OPTION-MATRIX.md:
      section x option = PASS, FAIL or NOT APPLICABLE. The release zip excludes qa templates.

## Stage 1 - Standard options everywhere
- [x] T01 One shared spacing and color contract (CSS variables plus snippet); node test that every
      section declares the standard settings identically.
- [x] T02 Spacing on every section, header and footer groups included where meaningful. AFTER
      screenshots equal BEFORE.
- [x] T03 Color options on every section; each passes 4.5:1 text contrast in Foundry, Workshop, Slate.
- [x] T04 Width, heading size and alignment.
- [x] I01 One image snippet: picture element with a phone source, shapes, focal point, srcset and sizes,
      eager only for the first section. Placeholder when empty.
- [x] I02 Use it in banner, slideshow (per slide), image with text, collage, columns, collection list,
      video poster, collection banner, password background, mega menu promos. Shop the room keeps one
      image so hotspots do not drift.
- [x] I03 Product, collection and article cards: desktop and phone image shape, grids get phone layout.
- [x] M01 Run the matrix over all existing sections and fix every FAIL.

## Stage 2 - Shop by project (the theme's signature)
- [x] P01 Section "Project guide": numbered steps (image, text) and a tools and materials list from
      real products with quantities, add all to cart, coverage calculator filling quantities. Handles
      sold out, variants, partial stock and no JavaScript.
- [x] P02 Article template article.project-guide.json using the guide; skill level and time are plain
      merchant fields, hidden when empty.
- [x] P03 Project cards: a home section listing guides from a blog, and a mega menu card for a guide.

## Stage 3 - New sections and blocks (all with the standard options and presets)
- [x] N01 Before and after image comparison; keyboard and touch; phone images.
- [x] N02 Quick order list for trade buyers: variants table with images, SKU, price, quantity rules,
      add all in one request.
- [x] N03 Product tabs: collections in tabs, loaded on demand, real links without JavaScript.
- [x] N04 Promo tiles (2 to 4, phone images) and Image gallery with zoom.
- [x] N05 Scrolling text band with pause button; static with reduced motion.
- [x] N06 Icon features bar (merchant text only) and Map (static image, address, hours, directions link).
- [x] N07 Product page blocks: popup guide from a page (size or installation) and "Ask about this
      product" using the contact form, prefilled with the product.
- [x] N08 Back to top button (setting, never covers the add to cart bar).

## Stage 4 - Proof and release
- [x] Q01 Matrix for all new sections; docs/qa-evidence contact sheet of every section at 390 and 1440.
      Open each image and fix what looks broken or unbalanced.
- [BLOCKED: dev-proxy platform overhead limits mobile median to 51/55 despite -133.4KB HTML and -56.5/-77.3KB unique blocking CSS; desktop 94/91; re-measure on *.myshopify.com preview] Q02 Lighthouse, three runs, median: phone collection and product were 50 and 57. Reach 65 or more
      on the dev server without removing features; report bytes saved. Desktop stays 90 or more.
- [x] Q03 Update merchant docs, listing draft, UNIQUENESS.md and the release zip; theme check the zip.

## Final report (<= 20 lines)
Ticked and BLOCKED; node vs BASELINE; e2e totals; matrix PASS, FAIL, NA; Lighthouse medians; theme
check; zip size; what I must check by hand. git status clean. Do not push.
