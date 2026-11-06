# 01 — Product Requirements

**Purpose:** Core product scope and merchant/customer target. Read when establishing what the theme must be and who it serves.
**Sources:** S1 (Master Build Prompt), S5 (Final Addendum)
**ID prefix:** PRD

---

## Project Identity

- [PRD-001] [S1§2] Direction: "Modern Industrial Editorial Commerce" — premium Home & Improvement Shopify OS 2.0 theme.
- [PRD-002] [S1§2] Must have recognisable design identity, navigation behaviour, product-card architecture, layout compositions, motion language, interaction patterns. Not a generic theme.
- [PRD-003] [S1§1] Original code only. Do not derive from Dawn, Horizon, or any commercial theme.
- [PRD-004] [S1§3] Start from Shopify Skeleton Theme or fully original code per current Theme Store rules.

## Target Industry

- [PRD-005] [S1§2] Target: Hardware & tools, power tools, building/construction materials, plumbing/electrical, lighting, home improvement, garden tools/equipment, outdoor furniture/living, storage/organisation, flooring/tiles/wall, kitchen/bathroom, heating/cooling/ventilation, home appliances/commercial equipment.
- [PRD-006] [S1§2] Dual audience: consumers (homeowner buying a drill) and professional/trade buyers. Not exclusively B2B.

## Required Page Templates

- [PRD-007] [S1§6I] All required: homepage, product, collection, cart, search, list-collections, standard page, contact, blog, article, 404, password, gift-card.

## Store Architecture — Global

- [PRD-008] [S1§6A] Header: announcement bar, utility info bar, logo + responsive sizing, multi-level nav, mega menu, search + predictive search, account, cart with live count, country/region selector, language selector, sticky header, transparent header, scroll-state transitions, configurable desktop/mobile layouts.
- [PRD-009] [S1§6A] Mobile header: navigation drawer, expandable nested navigation, accessible controls.
- [PRD-010] [S1§6B] Footer: multi-column nav, newsletter form, social links, payment icons, country/language selectors, brand info, support info, legal nav, copyright.

## Homepage Sections

- [PRD-011] [S1§6C] Modular, reorderable sections: announcement bar, header, editorial hero (multiple layouts incl. image-led/split-editorial/video), featured category nav, featured collections, new arrivals, best sellers, product application/project discovery, brand/value prop, editorial image-text layouts, featured products, technical highlights, promotional campaign, trade/professional content, testimonials (merchant-provided), educational/inspiration content, blog articles, newsletter, footer.
- [PRD-012] [S1§6C] Do not force every section onto homepage. Multiple hero layouts required.

## Collection Pages

- [PRD-013] [S1§6D] Collection banner, title, description, featured category links, product grid, responsive column settings, product count, sorting, native faceted filtering, desktop filter sidebar/toolbar, mobile filter drawer, active filter chips, clear-all, price/availability/product-type/vendor/variant-option filtering, pagination or progressive loading, collection promotional blocks, product card customisation, empty collection states.
- [PRD-014] [S1§6D] Use Shopify native Search & Discovery filtering. No client-side filtering of incomplete catalogue.

## Product Card System

- [PRD-015] [S1§6E] Support: primary/secondary images, variant swatches, title, vendor, price, compare-at, discount, unit pricing, availability, real-data badges, quick-add, variant selection, responsive images, configurable ratios, hover animation, touch-friendly.
- [PRD-016] [S1§6E] Information-rich without clutter.

## Product Detail Page

- [PRD-017] [S1§6F] Gallery: responsive, thumbnail nav, full-screen viewer, image zoom, video, 3D models, variant-linked media, touch swipe, keyboard nav.
- [PRD-018] [S1§6F] Buying interface: title, vendor, price/discount, variant selector, swatches, quantity, availability, dynamic price changes, ATC, accelerated checkout, selling plans, pickup availability, Shop Pay Installments, delivery info, sticky ATC, description.
- [PRD-019] [S1§6F] Industry sections: technical specs, dimensions, materials/finishes, features, compatibility, installation instructions, warranty, care, downloadable manuals, safety docs, certifications, videos, FAQ, related products, complementary products.
- [PRD-020] [S1§6F] Support metafields/metaobjects/dynamic sources. Document recommended metafield structure. Support manual blocks as fallback.

## Cart

- [PRD-021] [S1§6G] Full cart page + optional AJAX cart drawer. Drawer: product image/details, variant info, quantity modification, item removal, subtotal, discount, cart notes, selling plans, complementary recommendations, empty state, checkout, accelerated checkout.
- [PRD-022] [S1§6G] Synchronise with Shopify cart endpoints and Section Rendering API. Handle errors, loading states, OOS transitions.

## Search

- [PRD-023] [S1§6H] Predictive search (products, blog, pages, suggestions), keyboard navigation, privacy-safe search history, search results page with filtering/sorting, no-results experience.

## Merchant Customisation

- [PRD-024] [S1§7] Configurable: global colour schemes, font selection, typography scale, content width, section spacing, button styles, border radius, product card appearance, image aspect ratios, navigation settings, header behaviour, cart behaviour, animation preferences, responsive layout settings, image/video settings, section backgrounds, visibility controls, alignment controls.
- [PRD-025] [S1§7] Every section: valid schema, merchant-facing labels, sensible defaults, presets, appropriate blocks. Support dynamic sources. Sections addable/removable/reorderable/configurable. Editor preview correct.

## Demo & Presentation

- [PRD-026] [S1§16] Fully populated default theme preset for Home & Improvement. Realistic example content: hardware, power tools, garden products, building supplies, lighting, home improvement, outdoor living. No Lorem Ipsum, no fabricated reviews/inventory/certifications/scarcity.
- [PRD-027] [S1§16] Provide documented demo-store setup plan: required collections, product examples, recommended metafields, content pages, navigation, image requirements, Theme Editor configuration.

## Quality Gates (S1§18)

- [PRD-028] [S1§18] Complete checklist: entire theme implemented, original distinctive design, complete responsive homepage, complete product template, complete collection template, functional cards/nav/mega menus/predictive search/filters/sorting/variants/ATC/cart-drawer/cart-page, technical specs system, merchant-configurable sections/global settings, advanced animation system, reduced-motion support, app block compatibility, SEO, accessibility, mobile responsiveness, browser compatibility, Theme Store mandatory features, Theme Check results, performance results, accessibility results, documentation, no unresolved critical bugs.
- [PRD-029] [S1§18] Anything untestable without a dev store, real browsers or external services → marked UNVERIFIED.

## Final Quality Reviews (S5§14)

- [PRD-030] [S5§14A] Design director review: art direction, visual originality, colour harmony, typography, layout composition, interaction design, animation quality, mobile design, product presentation, commercial appeal.
- [PRD-031] [S5§14B] Principal developer review: Liquid quality, CSS architecture, Web Component design, JS lifecycle, API correctness, state management, storage architecture, error handling, reusability, maintainability, extensibility.
- [PRD-032] [S5§14C] Shopify platform reviewer: Theme Store eligibility, mandatory features, section architecture, app block compat, Theme Editor behaviour, Markets, native commerce, accessibility, performance, SEO, privacy, documentation.
