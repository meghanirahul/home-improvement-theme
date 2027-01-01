# Design Uniqueness and Review Risk Assessment (R05)

Date: 2027-01-01
Theme: Ironwood v1.0.0 (`Ironwood` launch preset)

## Distinct Design Characteristics

### 1. Header and Navigation
- Symmetric 3-track desktop grid (`1fr auto 1fr`) anchors the primary menu strictly centered relative to `.page-width` regardless of logo or utility icon widths.
- Copper underline hover/active indicator (`scaleX` transform from logical `--start` origin) works identically in LTR and RTL.
- Optional transparent home page header fades cleanly to solid paper on scroll, hover, or focus-within using a top scrim gradient for contrast safety.
- Phone header (`<750px`) fits menu left, centered logo, and all three utility actions (search, `<shopify-account>`, cart) down to `320px` with 44x44px hit targets and zero overflow (`auto minmax(0, 1fr) auto` below `480px`).
- Multi-layout mega menu (`Columns`, `Cards`, `Sidebar`) supports keyboard arrow navigation with RTL key reversal and promotional image tiles.

Screenshots:
- `docs/qa-evidence/uniqueness/header-home-1440.png`
- `docs/qa-evidence/uniqueness/header-home-390.png`

### 2. Product Cards
- Editorial **shelf-tag** pricing: condensed bold heading-family current price (`tabular-nums`), muted strikethrough compare-at price, and unit price row designed for hardware and trade SKUs.
- Sharp rectangular geometry (zero card shadows, zero lift/hover zoom) with single top-start corner badge where `Sold out` always overrides `Sale` percentage.
- Full, untruncated product titles across collection, search, homepage grids, and recommendations.
- CSS `subgrid` row alignment locks media, vendor, title, price, swatch, and quick-add button tracks horizontally across sibling cards even when one card wraps to 4+ lines.
- Product image `object-fit: contain` on warm mineral plate (`--color-mineral-1`) preserves full silhouette of hardware, brackets, and tools without cropping.

Screenshot:
- `docs/qa-evidence/uniqueness/collection-cards-1440.png`

### 3. Media and Product Presentation
- Architectural gallery pairing sticky thumbnails/stage on desktop with CSS scroll-snap swipe and PhotoSwipe lightbox zoom (no custom modal image viewer).
- Deferred 3D model viewer stylesheet loaded via protocol-relative URL only when `has_model` is true.
- Specification-first merchandising: native rich-text HTML tables styled with hairline rules, volume pricing breaks inside the live price update slot, pickup availability, and optional `shop-the-room` hotspots with an equivalent keyboard list.

Screenshot:
- `docs/qa-evidence/uniqueness/product-media-1440.png`

### 4. Page Structure and Color System
- High-contrast **Modern Industrial Editorial** palette: warm paper (`#F4F1EB`, 15.65:1 ink contrast), deep forest structural surfaces (`#1F3A33`, 10.89:1 contrast), and restrained copper functional accent (`#B87333`, 4.65:1 contrast with dark ink).
- Barlow Condensed headings paired with IBM Plex Sans body copy across a clear `h1`-`h6` scale (`44px` down to `14px` desktop) with bold, italic, and bold-italic `@font-face` variants.
- Hairline structural borders, `tabular-nums` alignment across every commerce figure, and full RTL mirroring via logical CSS properties.

### 5. Shop by Project and Trade Utility System
- **Project guide** section and `templates/article.project-guide.json` template turn how-to blog articles into shoppable installation workflows: numbered steps (desktop + phone images) paired with a real-product tools and materials list, variant pickers, partial-stock quantity limits, optional coverage calculation, and a single-request `/cart/add.js` action (with native `POST /cart/add` fallback without JavaScript).
- **Project cards** home section and optional mega menu **Guide article** promo card connect navigation and homepage editorial flow directly into project guides.
- **Quick order list** gives trade buyers a clean variant table with thumbnail, SKU, price, quantity rules, and one-request add all (responsive mobile layout placing SKU neatly under the variant title so Price and Quantity fit inside 390px without clipping).
- **Before and after** accessible image comparison uses a native `<input type="range">` for keyboard, touch, and pointer control with optional phone images and logical CSS only.

### 6. Unified Section Control System
- Shared `section-attrs` contract across sections provides uniform top/bottom spacing (`0-120px`), phone spacing (`auto`, `compact`, `none`, `desktop`), section width (`page`, `full`), palette-safe color schemes (`default`, `soft`, `dark`, `ink` verified >= 4.5:1 across Foundry, Workshop, and Slate), heading size/alignment, and a single `responsive-image` snippet handling `<picture>` phone sources, aspect shapes, focal points, and `section_index == 1` LCP eagerness.

## Honest Assessment: Areas That Look Generic

To keep expectations realistic for Theme Store review, these areas currently follow conventional OS 2.0 patterns rather than introducing a strong signature layout:
- **Standard page templates**: `main-cart`, `main-blog`, `main-article` (default template), `main-404`, `main-contact`, and customer account templates use familiar single-column or 2-column stacked utility layouts.
- **Secondary homepage sections**: `multicolumn`, `logo-list`, `testimonials`, `newsletter`, `icon-features`, `scrolling-text`, and `collapsible-content` follow established grid/band compositions common across modern Shopify themes.
- **Facets sidebar and drawer**: Collection filtering uses standard stacked `<details>` groups with checkboxes and price-range inputs. Distinctness comes mostly from palette/hairline styling rather than novel filter interaction.
- **Icon-only chrome**: Utility header icons (menu, search, cart) and chevrons use familiar minimal line SVGs.
- **Placeholder photography dependence**: Without cohesive, high-contrast architectural hardware photography in the demo store, the flat card plates can read plain compared to photography-heavy editorial themes.

## Review Risk: Coverage Calculator Block and Option

> **HIGH REVIEW RISK:** Shopify Theme Store guidelines prohibit "app-like" functionality inside themes (features better served by dedicated apps that perform calculations or store-specific logic).

- Both the optional `coverage_calculator` block in `sections/main-product.liquid` and the optional `enable_calculator` toggle in `sections/project-guide.liquid` compute required units from area, coverage per unit, and waste percentage to fill quantity inputs.
- Both stay hidden cleanly whenever blank/disabled, so merchants without coverage data never see them.
- **Mitigation before/during review:** Reviewers may still flag any interactive calculator as app-like. Keep a clean removal decision ready: if requested during QA, remove the `coverage_calculator` block from `sections/main-product.liquid` and the `enable_calculator` toggle/UI from `sections/project-guide.liquid` without impacting any core template or Shop by Project cart flow.
