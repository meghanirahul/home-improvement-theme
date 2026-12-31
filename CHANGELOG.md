# Changelog

All notable changes to the Ironwood Shopify OS 2.0 theme are documented here.

## [1.0.0] - 2026-12-31

### Added
- Original Shopify OS 2.0 theme architecture ("Modern Industrial Editorial Commerce") with three color presets: `Foundry` (default), `Workshop`, and `Slate`.
- Complete template set: Home, Product (variants, swatches, gallery zoom, pickup availability, selling plans, sticky ATC, recommendations, recently viewed, volume pricing, coverage calculator, specifications), Collection (sticky sidebar, horizontal, and drawer filter layouts), Collections List, Cart (page and drawer), Search (predictive overlay and full search page), Blog, Article (comments and JSON-LD), Page, Contact, 404, Password, and Gift Card.
- Editorial home sections: Image Banner, Slideshow, Featured Collection, Collection List, Image with Text, Multicolumn, Collage, Deferred Video, Testimonials, Logo List, Collapsible Content (FAQ JSON-LD), Featured Blog, Rich Text, Newsletter, Project Kit, and Shop the Room.
- Progressive-enhancement Web Components with Theme Editor lifecycle cleanup and `prefers-reduced-motion` support.
- Storefront locales: English (`en.default.json`), Hindi (`hi.json`), and Arabic (`ar.json`, RTL-ready).
- Release packager (`scripts/package-theme.mjs`) building clean `dist/ironwood.zip`.
- Automated Node tests (`npm run test:node`) and Playwright + axe-core E2E suites (`npm run test:e2e`).

### Owner-Supplied URLs Required Before Submission (`config/settings_schema.json`)
`theme_info.theme_version` is set to `1.0.0`. Replace these two placeholder URLs with your own hosted pages before submitting to the Shopify Theme Store:
- `theme_documentation_url`: currently `https://help.shopify.com/manual/online-store/themes`
- `theme_support_url`: currently `https://support.shopify.com/`
