# Ironwood Theme Store Listing Draft (R04)

## Short Description
An architectural Shopify OS 2.0 theme built for hardware, lighting, tools, and home improvement catalogs. High-contrast typography, tabular pricing, and clean technical layouts help shoppers compare dimensions, finishes, and specifications across desktop and mobile.

## Built Features (Verified in Code)

### Layout and Navigation
- Single launch preset (**Ironwood**) with customizable color, typography, button, input, and spacing settings.
- Sticky header with optional transparent home page mode, 3-level mega menu with promotional image tiles, predictive search dialog, Shopify customer account control, and cart count badge.
- Mobile navigation drawer with nested menu support, search shortcut, and account link.
- Multi-column footer with responsive accordions (syncs cleanly on viewport resize/rotation), newsletter signup, social media icons, payment icons, language and country selectors, and Follow on Shop support.

### Merchandising and Home Page Sections
- Image banner with optional mobile image picker, focal point support, height cap, and contrast scrim.
- Slideshow with CSS scroll-snap, keyboard-accessible track, arrows, dots, and pause/play control (autoplay off by default).
- Featured collection and collection list grids with optional mobile scroll-snap slideshow layout.
- Featured product section with product gallery, variant picker, selling plans, and Custom Liquid block.
- Editorial text, multicolumn, collage, deferred video (YouTube/Vimeo privacy embeds), testimonials, logo list, collapsible FAQ (with optional FAQPage JSON-LD), featured blog, newsletter, and Custom Liquid section.
- Industry-specific sections: Project Kit (multi-item add), Shop the Room (hotspots with equivalent keyboard list), and optional metafield-driven Coverage Calculator block.

### Product Discovery and Pages
- Collection and search templates with native Shopify storefront filtering (sidebar, horizontal, or drawer layout), sorting, active filter chips, sticky mobile toolbar, and pagination.
- Product cards with full (untruncated) titles, subgrid-aligned price and button rows, corner sale/sold-out badges, secondary hover image, swatch switching, and configurable mobile quick add (icon, button, or hidden).
- Quick view dialog with fallback navigation to the product page.
- Product page with PhotoSwipe zoom gallery, 3D model support (protocol-relative stylesheet), variant picker, unit pricing, volume pricing table, selling plans, pickup availability, gift card recipient form, and sticky add-to-cart bar.
- Full OS 2.0 templates: cart (with order note, discounts, unit prices, selling plans, dynamic checkout), cart drawer (progressive enhancement), blog (tag filtering, pagination, excerpt_or_content), article (comments, tags, back link, Article JSON-LD), list collections, search (product/page/article), contact page, 404 (with search), password page (with store-owner login link), gift card (QR code, copy button, Apple Wallet pass, print), and customer account templates.

### Accessibility, Performance, and Localization
- Progressive enhancement: browsing, variant selection, add to cart, and checkout work with JavaScript disabled.
- `prefers-reduced-motion` support and keyboard-accessible dialogs, drawers, mega menu, and slideshow.
- Native English (`en.default.json`), Hindi (`hi.json`), and Arabic (`ar.json`) translations with automatic RTL (`dir="rtl"`) layout support.
- SEO tags, Open Graph, Twitter Cards, and structured data (Product, Article, BreadcrumbList, FAQPage).

## Release Notes — v1.0.0
- Initial public release of Ironwood for Shopify OS 2.0.
- Includes one launch preset (`Ironwood`), full core commerce templates, mega menu, predictive search, storefront filtering, quick view, cart drawer, RTL support, and merchant setup documentation.
