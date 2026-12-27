# SPEC-GAP-3 — Phase 3 Global Shell & Navigation

**Sources:** `docs/specs/SPEC-MAP.md`, `docs/specs/COVERAGE-MAP.md`, `docs/specs/10-phased-roadmap.md:74-78`
**Scope:** Announcement bar, header, mobile nav, mega menu, footer, localisation selectors (and predictive search IDs routed to Phase 3).
**Base:** `f549935` + `5402d19` (3C.2 drawer reset) + `6d9b859` (3C.4 footer defaults).

| ID | Requirement (<=10 words) | Status & Evidence |
|---|---|---|
| RDM-013 | Implement shell, nav, mega menu, search, localisation, footer | PARTIAL -- shell + utility bar built (`6751096`); predictive search moved to Phase 5, transparent header moved to Phase 7, header condense dropped (owner decision, Batch 3G) |
| RDM-014 | Gate: nav, search, mobile menu work across all viewports | PARTIAL -- F0 BLOCKED; 1024/1280/drawer/mega/newsletter live checks pending |
| PRD-008 | Header: announcement, utility, logo, nav, mega, search, selectors, sticky | PARTIAL -- utility bar + selectors done in 3G.3 (`sections/utility-bar.liquid`, `6751096`); sticky keeps one height; transparent header -> Phase 7; header condense DROPPED (layout shift); predictive search -> Phase 5 (owner decision, Batch 3G) |
| PRD-009 | Mobile header: nav drawer, nested nav, accessible controls | IMPLEMENTED -- `snippets/mobile-nav-drawer.liquid:14-117`, `sections/header.liquid:32-41`, `assets/component--drawer.css:33-46` (live re-shot pending after `5402d19`) |
| PRD-010 | Footer: columns, newsletter, social, payment, selectors, support, legal | PARTIAL -- built: `sections/footer.liquid:29-166`, `sections/footer-group.json:7-42`; missing: dedicated support-info block (`text` covers generically) |
| ECM-012 | Predictive search `search/suggest.json` and structured groups | DEFERRED TO PHASE 5 (owner decision, Batch 3G) -- static link `sections/header.liquid:111-113` |
| ECM-013 | Predictive search UI, keyboard nav, announcements, mobile view | DEFERRED TO PHASE 5 (owner decision, Batch 3G) |
| ECM-014 | Predictive search debounce, AbortController, seq IDs, cache | DEFERRED TO PHASE 5 (owner decision, Batch 3G) |
| DSN-022 | Cohesive visual consistency across shell components | PARTIAL -- tokens used in `assets/section--*.css` and `assets/component--*.css`; owner judged header/footer minimal (3B review); elevation planned in 3D |
| SHP-033 | Multi-language/currency, country/lang selectors, localized URLs/strings | PARTIAL -- selectors in footer (`snippets/localization-form.liquid:20-78`) and utility bar (`sections/utility-bar.liquid:60-66`, `6751096`); note duplicate hardcoded form/select IDs if both render on one page; multi-market live check pending |
| SHP-034 | Native `localization` object/form, no fake JS conversion | IMPLEMENTED — `snippets/localization-form.liquid:9-18,23-77` |
| SHP-035 | Do not assume merchant enabled all markets/languages | IMPLEMENTED — `snippets/localization-form.liquid:10-17` |

## Batch 3G Roadmap Note (Owner Decision)

Lines in `docs/specs/10-phased-roadmap.md` placing predictive search in Phase 3 (not edited here; outside Batch 3G EDITABLE list, pending owner approval):
- `:16`: `| 3 | Global Shell & Navigation | Header, mega menu, footer, predictive search entry points |`
- `:70`: `[RDM-013]` includes `predictive search integration`
- `:72`: `Requirements assigned: PRD-008-010, ECM-012-014 (search), DSN-022, SHP-033-035`
Transparent header appears in `docs/specs/01-product-requirements.md:27` (`PRD-008`), not in `10-phased-roadmap.md`. Owner decisions (Batch 3G): ECM-012..014 -> Phase 5; transparent header -> Phase 7; header condense -> DROPPED.

## 3C.1 Read-Only Audit Notes

- **3C.1b Drawer `data-side="start"`:**
  - Logical/transform rules: `assets/component--drawer.css:103-122` (LTR), `:169-177` (RTL); UA `<dialog>` reset added at `:33-49` (`5402d19`).
  - Focus trap: **no** `trapFocus()` call in `component--dialog.js` or `component--drawer.js`; relies on native `<dialog>.showModal()` (`assets/component--dialog.js:126`). (`trapFocus` helper exists unused in `assets/core--utils.js:112-154`.)
  - Escape handler: `assets/component--dialog.js:71-75` (`cancel` event intercepted with `e.preventDefault()`, calls `this.close()` when `this._isDismissable()`).
  - Focus return: `assets/component--dialog.js:164-167` (`focusTarget = (this._trigger?.isConnected ? this._trigger : null) || document.body; focusTarget.focus({ preventScroll: true });`).
- **3C.1c Footer newsletter:**
  - `form.errors`: `sections/footer.liquid:95-103` (`role="alert"`, `aria-invalid`, `aria-describedby`).
  - `form.posted_successfully?`: `sections/footer.liquid:105-109` (`role="status"`).
  - Locale keys (`locales/en.default.json:154-159`): `sections.footer.newsletter.email_label`, `email_placeholder`, `submit`, `success`.
- **3C.1d Header cart & `cart_type`:**
  - Cart element: `sections/header.liquid:121-126` (`<a href="{{ routes.cart_url }}" class="header__icon header__cart" aria-label="{{ 'general.accessibility.cart_count' | t: count: cart.item_count }}">`).
  - Badge source object: `cart.item_count` (`sections/header.liquid:123-125`).
  - Badge locale key: `general.accessibility.cart_count` (`locales/en.default.json:80`: `"Cart ({{ count }} items)"`).
  - Setting: `config/settings_schema.json:483-490` (`id: "cart_type"`, options `"page"` / `"drawer"`, default `"drawer"` in `config/settings_data.json:51`). **No Liquid/JS file reads `settings.cart_type` yet** — recorded as `TODO 4.x` (Phase 4 cart drawer).
- **3C.1e `shopify theme check`:**
  - Current run (`shopify` CLI `4.9.4`): `65 files inspected with no offenses found.`
  - Earlier 4 `UnusedDocParam` warnings (CLI `5.2.8`, 62 files, recorded in `docs/qa-evidence/VERIFICATION-LEDGER.md:171-175`):
    - `12  @param {string} [widths]` — `The parameter 'widths' is never passed to this snippet.`
    - `15  @param {string} [fit]` — `The parameter 'fit' is never passed to this snippet.`
    - `16  @param {string} [class]` — `The parameter 'class' is never passed to this snippet.`
    - `17  @param {string} [alt]` — `The parameter 'alt' is never passed to this snippet.`
- **3C.1f D2:** Pre-fix probe table printed in `docs/qa-evidence/VERIFICATION-LEDGER.md:155-165`. Classification: (1) cascade/source-order bug on `.header__menu-toggle` vs `.header__icon` (`assets/section--header.css:128-140`, same `(0,1,0)` specificity on `sections/header.liquid:34`), fixed by `.header__icon.header__menu-toggle` (`553761b`); (2) flex asymmetric centering (`logo=99.56px` vs `actionsGroup=140px`, `-20.22px` drift), fixed by `grid-template-columns: 1fr auto 1fr` (`553761b`, `0.00px` drift).
