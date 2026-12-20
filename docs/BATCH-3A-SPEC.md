# BATCH-3A Specification -- Phase 3 Global Storefront Shell & Navigation

**Date:** 2026-12-20
**Status:** Planning committed before Phase 3 source edits.
**Baseline tag:** `phase2` (`fd9d719`)
**Ladder rule:** Item levels stop at `CODE_WRITTEN` / `INTEGRATED` until the owner verifies visually and functionally.

---

## B1 Reconciliation Summary (Read-Only Facts)

- **Roadmap (`docs/specs/10-phased-roadmap.md`):** RDM-013, RDM-014; assigned PRD-008..010, ECM-012..014, DSN-022, SHP-033..035.
- **ADR-011:** OS 2.0 section-based architecture; header/footer section groups (`sections/header-group.json`, `sections/footer-group.json`) rendered in `layout/theme.liquid`.
- **Existing layout (`layout/theme.liquid`):**
  - Line 36-38: `critical.css` (preloaded), `tokens.css`, `base.css`.
  - Line 52: `{% sections 'header-group' %}`.
  - Line 59: `{% sections 'footer-group' %}`.
  - Line 62: `{% render 'theme-i18n' %}`.
  - Line 65: `<script src="{{ 'theme.js' | asset_url }}" type="module"></script>`.
- **Existing shell files:** `sections/header-group.json`, `sections/footer-group.json`, `sections/announcement-bar.liquid`, `sections/header.liquid`, `sections/footer.liquid`. Stubs currently use `.container`, which does not exist in `assets/base.css` (base provides `.page-width`).
- **Existing JS assets:** `assets/theme.js` (boots `core--editor.js` only); `core--{base-element,cache,editor,events,privacy,request,storage,ui-logic,utils}.js`; `component--{accordion,dialog,drawer,loading-indicator,quantity-selector,tabs,toast}.js`. Note: `component--drawer.js` is NOT yet imported by `theme.js` (needed for 3.3).
- **Existing global settings (`config/settings_schema.json`):** colors, typography, layout, spacing, buttons, inputs, cards, motion, `header` (`header_height_desktop`, `header_height_mobile`, `header_background`, `header_foreground`), cart, product, social, favicon. No dedicated global groups for announcement bar or footer (section-level settings + existing global tokens suffice; nothing is blocking C1 or C2).
- **Existing CSS tokens:** `snippets/css-variables.liquid` emits `--color-*`, `--font-*`, `--layout-*`, `--spacing-*`, `--btn-*`, `--input-*`, `--card-radius`, `--header-height`, `--header-height-mobile`, `--header-bg`, `--header-fg`, `--motion-*`. `assets/tokens.css` emits `--z-*`, `--shadow-*`, `--border-width-*`, `--radius-*`, `--space-*`, `--transition-*`.
- **Locales:** `locales/en.default.json` and `locales/en.default.schema.json` both present.
- **No missing global settings or tokens block 3.1 or 3.2.** (Optional global settings such as transparent-header or newsletter-default colours are NOT added because `config/settings_schema.json` is guarded; section-level settings cover them where needed.)

---

## Dependency Order

1. **3.1** Layout wiring + Announcement Bar (no JS dependency; establishes `.page-width` shell and section CSS pattern)
2. **3.2** Header (desktop primary nav, logo, search entry, account, cart with real `cart.item_count`; depends on 3.1)
3. **3.3** Mobile Navigation Drawer (uses `ironwood-drawer`; depends on 3.2 header trigger + loading `component--drawer.js` via `theme.js` or section script)
4. **3.4** Mega Menu (extends 3.2 desktop nav for multi-level `link.links`; depends on 3.2)
5. **3.5** Footer (multi-column nav, newsletter, social links, payment icons, localization selectors, copyright; independent of 3.3/3.4, builds on 3.1)

---

## Item 3.1 -- Layout Wiring + Announcement Bar

- **Spec IDs:** RDM-013, PRD-008, DSN-022.
- **Files:**
  - Verify (no edit needed unless pattern changes): `layout/theme.liquid` (already renders `header-group`, `footer-group`, `theme-i18n`, and `theme.js` module).
  - Edit: `sections/announcement-bar.liquid` (replace `.container` with `.page-width`, load scoped stylesheet, refine landmark/markup).
  - Create: `assets/section--announcement-bar.css` (scoped `.announcement-bar*`, logical properties, tokens, reduced motion).
- **Liquid objects:** `section.id`, `section.settings.{text,link,show_divider}`, `section.shopify_attributes`.
- **Schema settings (reuse existing `header-group.json` contract):** `text`, `link`, `show_divider` (all labels via `t:sections.announcement_bar.*`).
- **Missing global settings (BLOCKED-BY-GUARD):** None required. (Announcement bar colours reuse `--color-primary` / `--color-primary-contrast` or `--color-dark-background` / `--color-dark-foreground`.)
- **Acceptance criteria:**
  - Keyboard + ARIA: `role="region"` with localized `aria-label`; link focusable with visible `:focus-visible` outline.
  - RTL: logical properties only (`padding-inline`, `padding-block`, `border-block-end`, `text-align: center`).
  - Reduced motion: transitions respect `--motion-duration-short` (which collapses to `0.01ms` under `prefers-reduced-motion: reduce`).
  - Strings: all visible text and schema labels via locale keys (`{{ '...' | t }}` / `t:`). No fake data; empty `text` renders nothing.
  - CSS: custom properties from global tokens only, no `!important`, scoped to `.announcement-bar`.
  - Progressive enhancement / LCP: pure HTML+CSS, zero JS, no render-blocking script, does not shift/delay LCP.
- **Verification:** `shopify theme check` (note pre-existing 4 `UnusedDocParam` warnings in `snippets/responsive-image.liquid`); no pure JS logic to unit-test in 3.1; owner visual check at 360x800, 768x1024, 1440x900 (LTR + RTL, empty text, with/without link & divider).

---

## Item 3.2 -- Header (Logo, Primary Nav Desktop, Actions)

- **Spec IDs:** RDM-013, RDM-014, PRD-008, DSN-022.
- **Files:**
  - Edit: `sections/header.liquid` (replace `.container` with `.page-width`, load scoped stylesheet, add search entry link to `routes.search_url`, real `cart.item_count` badge, sticky header class, `aria-current="page"`, header height/color tokens, keep mobile-ready nav layout hook for 3.3).
  - Create: `assets/section--header.css` (scoped `.header*`, logical properties, CSS tokens `--header-height`, `--header-height-mobile`, `--header-bg`, `--header-fg`, `--z-sticky`, reduced motion, responsive hiding of desktop nav below `1024px` without breaking no-JS access).
  - Edit (if new schema/UI strings needed): `locales/en.default.json` and/or `locales/en.default.schema.json`.
- **Liquid objects:** `shop.name`, `shop.customer_accounts_enabled`, `routes.{root_url,search_url,account_url,cart_url}`, `cart.item_count`, `linklists[section.settings.menu].links`, `section.id`, `section.settings.{logo,logo_width,logo_height,menu,sticky_header}`, `section.shopify_attributes`.
- **Schema settings (reuse existing `header-group.json` contract):** `logo`, `logo_width`, `logo_height`, `menu`, `sticky_header`. Global settings reused via CSS tokens: `header_height_desktop`, `header_height_mobile`, `header_background`, `header_foreground`.
- **Missing global settings (BLOCKED-BY-GUARD):** None required for 3.2. (Transparent header / scroll-state header options deferred to later Phase 3 batch or Phase 8.)
- **Acceptance criteria:**
  - Keyboard + ARIA: `<header>` landmark, `<nav aria-label="...">`, `aria-current="page"` on active link, accessible labels on search, account, and cart links (cart label includes live `cart.item_count`), visible `:focus-visible` outlines, touch targets >=44x44px on mobile.
  - RTL: logical properties only (`margin-inline-start`, `padding-inline`, `inset-inline-start`, `inset-inline-end`, `gap`).
  - Reduced motion: hover/color transitions use `--motion-duration-short` / `--motion-easing-default`.
  - Strings: all visible and ARIA strings + schema labels via locale keys. No fake nav items or fake cart counts.
  - CSS: custom properties from global settings/tokens, no `!important`, scoped to `.header`, sticky uses `position: sticky; inset-block-start: 0; z-index: var(--z-sticky)`.
  - Progressive enhancement / LCP: logo uses `loading: 'eager'`, `fetchpriority: 'high'`, explicit `width`/`height` to prevent CLS; search/account/cart are standard `<a>` links requiring zero JS.
- **Verification:** `shopify theme check`; no new JS required in 3.2; owner visual check at 360x800, 768x1024, 1440x900 (LTR + RTL, with/without logo, `cart.item_count` 0 vs >0, sticky scroll, focus ring tab-through).

---

## Item 3.3 -- Mobile Navigation Drawer

- **Spec IDs:** RDM-013, RDM-014, PRD-009, DSN-022.
- **Files:**
  - Edit: `assets/theme.js` (import `component--drawer.js` safely -- NOT in C1/C2; scoped to 3.3 batch).
  - Create: `snippets/mobile-nav-drawer.liquid` (uses `<ironwood-drawer id="mobile-nav-drawer" data-side="start">` and `data-dialog-open` / `data-dialog-close`).
  - Edit: `sections/header.liquid` (add mobile menu button `[data-dialog-open="mobile-nav-drawer"]` and render snippet).
  - Create: `assets/component--mobile-nav.css` (scoped, logical properties, expandable nested `<details>`/`<summary>` menus for progressive enhancement).
  - Edit: `locales/en.default.json` (any new close/back/expand labels).
- **Liquid objects:** `linklists[section.settings.menu].links` (levels 1-3), `shop.customer_accounts_enabled`, `routes.{account_url,search_url}`, `localization` (optional).
- **Schema settings:** Reuses `menu` from header. No new global settings required.
- **Missing global settings (BLOCKED-BY-GUARD):** None.
- **Acceptance criteria:** Focus trap, Escape close, scroll-lock (inherited from `ironwood-drawer`), `aria-expanded` / native `<details>`, RTL drawer side (`data-side="start"` opens from left in LTR, right in RTL), reduced motion respected (drawer CSS), zero JS fallback links accessible, all strings via locale keys.
- **Verification:** `shopify theme check`; pure-logic node tests only if nested nav helper JS is added; owner check on 360x800, 390x844, 768x1024 (open, tab trap, Esc, RTL side, nested expand).

---

## Item 3.4 -- Mega Menu

- **Spec IDs:** RDM-013, RDM-014, PRD-008, DSN-022.
- **Files:**
  - Create: `assets/component--mega-menu.js` + `assets/component--mega-menu.css` (Web Component extending `BaseElement`, `registerElement()`, editor event support).
  - Create: `snippets/mega-menu.liquid` (renders 2nd/3rd level `link.links` columns + optional block promo).
  - Edit: `sections/header.liquid` (attach mega menu triggers for links with `link.links.size > 0`; optional `mega_menu_promo` block).
  - Edit: `locales/en.default.json`, `locales/en.default.schema.json`.
- **Liquid objects:** `link.links`, `child_link.links`, `section.blocks` (optional promo image/heading/link), `routes`.
- **Schema settings:** Section block type for optional promo (reusing `responsive-image` snippet). No global settings required.
- **Missing global settings (BLOCKED-BY-GUARD):** None.
- **Acceptance criteria:** Disclosure pattern (`<button aria-expanded aria-controls>`), Escape closes and returns focus, Arrow navigation where appropriate, hover never traps keyboard users, RTL logical properties, reduced motion respected, graceful fallback to parent link `<a href>` without JS, all strings via locale keys, no fake promotions.
- **Verification:** `shopify theme check`; pure-logic node tests for open/close/keyboard state helper if extracted; owner desktop check (1024x768, 1440x900, 1920x1080, LTR + RTL, keyboard-only).

---

## Item 3.5 -- Footer

- **Spec IDs:** RDM-013, RDM-014, PRD-010, SHP-033, SHP-034, SHP-035, DSN-022.
- **Files:**
  - Edit: `sections/footer.liquid` (multi-column block layout: menu, brand/text, newsletter form via `{% form 'customer' %}`, support info; social links reading `settings.social_*_link`; `shop.enabled_payment_types`; native `{% form 'localization' %}` country/language selectors gated on `localization.available_countries.size > 1` / `localization.available_languages.size > 1`; legal nav + copyright).
  - Create: `assets/section--footer.css` (scoped `.footer*`, logical properties, tokens, reduced motion).
  - Create (optional helper): `snippets/localization-form.liquid` (native `{% form 'localization' %}`, progressive enhancement submit button).
  - Edit: `sections/footer-group.json`, `locales/en.default.json`, `locales/en.default.schema.json`.
- **Liquid objects:** `section.blocks`, `linklists`, `shop.{name,enabled_payment_types}`, `routes.root_url`, `localization.{available_countries,available_languages,country,language}`, `settings.social_{instagram,facebook,pinterest,youtube,tiktok}_link`, `powered_by_link`.
- **Schema settings:** Reuse existing `menu`, `show_payment_icons`, plus section blocks (`link_list`, `text`, `newsletter`) and checkboxes (`show_social`, `enable_country_selector`, `enable_language_selector`).
- **Missing global settings (BLOCKED-BY-GUARD):** None required (social links already exist in `config/settings_schema.json`).
- **Acceptance criteria:** Native Shopify `localization` form (never fake JS currency conversion); do not assume multiple markets/languages (SHP-035); real `customer` newsletter form with validation & accessible labels/status; `<nav aria-label>` landmarks; RTL logical properties; reduced motion; all strings via locale keys; no fake links/data; CSS tokens, no `!important`.
- **Verification:** `shopify theme check`; owner check with 0/1/multi countries & languages, newsletter submit, social links populated vs blank, responsive grid at 360x800, 768x1024, 1440x900 (LTR + RTL).
