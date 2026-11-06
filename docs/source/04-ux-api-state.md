# ADDITIONAL MASTER REQUIREMENT — AWARD-WINNING UI/UX, PREMIUM SHOPPING EXPERIENCES, SHOPIFY API ENGINEERING & STATE MANAGEMENT

This requirement applies globally to the entire theme.

Do not build a visually ordinary ecommerce theme with standard Shopify components.

Create a visually distinctive, premium shopping experience that combines modern design trends with classic ecommerce interaction patterns. Every important component must look deliberately designed, feel responsive and provide appropriate interaction feedback.

The theme must demonstrate the design quality of an award-winning digital commerce studio and the engineering discipline of a specialist Shopify theme development team.

---

# 1. DESIGN PHILOSOPHY — MODERN DESIGN, CLASSIC COMMERCE

The design must balance two concepts:

**Modern visual language**
- Sophisticated layouts.
- Strong editorial compositions.
- Beautiful typography.
- Distinctive colour combinations.
- Refined motion.
- Detailed product presentation.
- Elegant transitions.
- Subtle interactive details.
- Premium visual hierarchy.

**Classic ecommerce usability**
- Familiar navigation.
- Predictable search.
- Clear product information.
- Understandable filters.
- Convenient shopping cart.
- Fast quick shopping.
- Obvious purchasing actions.
- Accessible controls.
- Minimal cognitive load.

Do not make the storefront visually complicated at the expense of shopping usability.

The objective is to make familiar ecommerce experiences feel substantially more premium and delightful.

## A. Develop a distinctive colour identity

Create an original colour palette specifically suited to premium Home & Improvement commerce.

Explore combinations inspired by:

- Warm architectural ivory.
- Mineral and limestone.
- Deep forest green.
- Charcoal and graphite.
- Muted industrial blue.
- Sandstone.
- Brushed brass.
- Copper and warm metallic accents.
- Natural wood tones.

Do not use every colour simultaneously.

Build a sophisticated primary palette, supporting palette and carefully controlled accent palette.

Create multiple coordinated colour schemes for:

1. Light editorial sections.
2. Dark premium sections.
3. Product discovery sections.
4. Promotional sections.
5. Technical information sections.
6. Interactive shopping components.
7. Footer and navigation.

Define semantic design tokens for backgrounds, surfaces, text, borders, accents, interactive states, overlays and statuses.

The final palette must have sufficient contrast and work across different product photography.

Make the design system globally configurable through Shopify Theme Editor settings.

## B. Visual consistency

Every component must share a cohesive visual language.

Pay particular attention to:

- Buttons.
- Input fields.
- Product cards.
- Product gallery.
- Search dropdown.
- Quick view.
- Quick shop.
- Filter drawer.
- Cart drawer.
- Navigation.
- Mega menu.
- Modals.
- Toast notifications.
- Product badges.
- Recently viewed products.
- Recommendations.

Do not implement these as unrelated visual systems.

Use consistent spacing, radii, typography, borders, shadows, transitions, icons and interaction feedback.

## C. Design evaluation

Evaluate all major pages as a senior UI/UX designer.

For each component, consider:

- Visual hierarchy.
- Readability.
- Discoverability.
- Affordance.
- Interaction feedback.
- Accessibility.
- Responsive layout.
- Information density.
- Loading behaviour.
- Empty states.
- Error states.
- Conversion impact.

Improve weak visual compositions instead of accepting the first implementation.

---

# 2. PREMIUM CART DRAWER EXPERIENCE

Create a completely custom premium AJAX cart drawer.

The cart drawer should feel like a professionally designed shopping application, not a basic slide-out panel.

### Visual design

Implement:

- Elegant entrance and exit transitions.
- Smooth backdrop animation.
- Refined typography hierarchy.
- Distinctive product list layout.
- Carefully designed product thumbnails.
- Variant information.
- Quantity controls.
- Remove actions.
- Subtotal and savings presentation.
- Delivery messaging.
- Checkout action.
- Complementary product recommendations.
- Empty cart experience.
- Loading states.
- Inline errors.

Use a carefully controlled slide and opacity animation.

The drawer must support right-side or configurable placement where appropriate.

### Shopping functionality

Implement:

1. Add product through AJAX.
2. Update quantity.
3. Remove line item.
4. Display current cart subtotal.
5. Display current cart item count.
6. Handle discounts.
7. Handle cart attributes and notes.
8. Support selling plans.
9. Support line item properties.
10. Display appropriate cart errors.
11. Handle unavailable products and quantity restrictions.
12. Synchronise cart state across theme components.

Use Shopify's actual cart endpoints.

Do not calculate authoritative cart totals using stale client-side product prices.

### Conversion enhancement

Add optional features:

- Free-delivery progress indicator based on a merchant-configured threshold.
- Complementary product recommendations.
- Frequently bought together presentation where genuine data exists.
- Continue shopping action.
- Clear checkout call to action.

Do not invent delivery thresholds, discounts or shipping eligibility.

All thresholds must be configurable.

---

# 3. QUICK VIEW — PREMIUM PRODUCT EXPLORATION

Build a sophisticated Quick View experience.

It must allow buyers to inspect and select a product without navigating away from the collection or search page.

### Quick View presentation

Support:

- Product image gallery.
- Product title.
- Vendor.
- Price.
- Compare-at price.
- Product badges.
- Product description.
- Variant selectors.
- Colour swatches.
- Quantity selector.
- Availability.
- Add-to-cart.
- View full details link.
- Related or complementary product suggestions where appropriate.

Design it as a premium dialog or responsive side panel.

Desktop:
- Elegant modal or side-oriented product panel.
- Balanced image and information layouts.
- Clearly visible purchasing actions.

Mobile:
- Full-screen or bottom-sheet presentation.
- Proper scroll management.
- Fixed purchasing controls where appropriate.
- Touch-friendly image navigation.
- No clipped content.

### Quick View engineering

Use the appropriate Shopify product data or Section Rendering API approach.

Prefer server-rendered Liquid for complex product information, metafields, product forms and merchant-configured content where it provides a more reliable result.

Handle:

- Product data loading.
- Variant availability.
- Variant price changes.
- Media changes.
- Request cancellation.
- Invalid product responses.
- Sold-out variants.
- Close and reopen lifecycle.
- Browser back behaviour where appropriate.

Never add to cart using an outdated or unavailable variant ID.

Keep Quick View compatible with the normal product page architecture.

---

# 4. QUICK SHOP AND QUICK ADD

Build a distinct Quick Shop experience.

Quick Shop should be optimised for products where buyers can make a purchasing decision quickly.

Support:

- Direct add-to-cart for single-variant products.
- Variant selection for multi-variant products.
- Size and colour options.
- Quantity selection where relevant.
- Availability validation.
- Loading feedback.
- Successful add feedback.
- Error feedback.

For more complicated products, direct buyers to Quick View or the product page rather than forcing every product into a small quick-add interface.

Do not confuse Quick Shop with Quick View.

Both should be configurable through global theme settings and relevant product card settings.

---

# 5. ADVANCED PREDICTIVE SEARCH EXPERIENCE

Create an exceptionally polished predictive search interface.

Use Shopify's native Predictive Search API:

`GET /{locale}/search/suggest.json`

Use the locale-aware base:

`window.Shopify.routes.root`

Support:

- Product suggestions.
- Collection suggestions.
- Query suggestions.
- Page suggestions.
- Article suggestions.
- Product images.
- Prices.
- Variant information where appropriate.
- Search term highlighting.
- Popular search suggestions.
- Recently searched terms where enabled.
- No-results states.
- Loading indicators.
- Error states.

### Search interface design

Create a premium search overlay or dropdown experience.

Include:

- Smooth expansion.
- Refined backdrop.
- Search input animation.
- Clear search action.
- Structured result groups.
- Responsive layout.
- Keyboard navigation.
- Arrow key selection.
- Enter to select.
- Escape to close.
- Accessible result announcements.
- Mobile-friendly full-screen presentation.

Never block typing with excessive animations.

### Search request architecture

Implement:

- Debounced requests.
- AbortController.
- Request sequence identifiers.
- Stale-response protection.
- Minimum query length.
- Empty query handling.
- Query caching with a short TTL.
- Proper network error handling.
- HTTP status validation.
- JSON parsing validation.

Abort obsolete read-only requests when a newer query arrives.

Do not allow an older search response to overwrite newer search results.

Cache only appropriate public search results.

Do not expose customer information.

---

# 6. ADVANCED COLLECTION FILTER AND SORT EXPERIENCE

Create a visually sophisticated and usable filtering system.

Use Shopify's native storefront filtering and Search & Discovery functionality.

Support:

- Availability.
- Price.
- Vendor.
- Product type.
- Product options.
- Relevant metafield filters.
- Multiple active filters.
- Filter counts.
- Sorting.
- Active filter chips.
- Clear all.
- Result count.
- Empty states.

### Desktop

Implement an elegant filter sidebar or toolbar based on the collection design.

Support expandable filter groups and clear selected states.

### Mobile

Implement a premium filter drawer or full-screen filter panel.

Include:

- Expandable filter groups.
- Selected filter counts.
- Selected filter chips.
- Apply filters.
- Clear all.
- Close.
- Clear result feedback.

Avoid reloading the entire page unnecessarily.

Use URLSearchParams for maintaining filter query state.

Support browser back and forward navigation.

Where AJAX filtering is implemented, use the Section Rendering API to obtain the appropriate collection markup.

Keep the URL synchronised with actual filter state.

Do not create fake filters or implement client-side filtering against only the currently rendered products.

---

# 7. RECENTLY VIEWED PRODUCTS SYSTEM

Develop a complete Recently Viewed Products feature.

This is particularly useful for Home & Improvement stores because customers often compare several products before making decisions.

### Data capture

Track relevant product views when a product page is opened.

Capture only the minimum useful public product information:

- Shopify product ID.
- Product handle.
- Product URL.
- Product title.
- Product thumbnail or image reference.
- Product timestamp.
- Optional collection context.

Store a bounded list of recently viewed products.

Use a versioned, store-specific and locale-aware storage namespace.

Example conceptual key:

`theme:recently-viewed:{shop}:{locale}:v1`

Use localStorage for persistent recently viewed product identifiers and timestamps.

Allow the merchant to configure:

- Feature enable/disable.
- Maximum number of recently viewed products.
- Display layout.
- Product image ratio.
- Section heading.
- Desktop and mobile columns.

Deduplicate products and update their last-viewed timestamp.

Do not repeatedly insert the same product.

### Product data hydration

Treat browser storage as a list of product references, not as the authoritative source of live product information.

Revalidate product information before displaying purchasing controls.

Preserve the original view ordering.

Handle deleted, unpublished and unavailable products gracefully.

Avoid unnecessarily fetching the same product multiple times.

Use a bounded concurrency strategy for multiple product lookups.

Do not exceed sensible request and storage limits.

### Presentation

Create premium layouts for:

- Recently viewed carousel.
- Recently viewed product grid.
- Compact recently viewed drawer or sidebar, where appropriate.

The component should work on product pages, collection pages and homepage.

---

# 8. PRODUCT RECOMMENDATIONS AND DISCOVERY API

Implement Shopify's native Product Recommendations API where appropriate.

Relevant endpoint:

`GET /{locale}/recommendations/products.json`

Use:

- `product_id`
- `limit`
- `intent`

Support appropriate recommendation intents, including:

- `related`
- `complementary`

Follow current official Shopify API requirements for response formats and supported parameters.

### Recommendation use cases

Implement:

1. Related products.
2. Complementary products.
3. Products on the product page.
4. Suggestions in the cart drawer.
5. Recommendations after add-to-cart.
6. Suggestions based on recently viewed products where appropriate.

Use Shopify Search & Discovery merchant configurations.

For a multi-product recently viewed list, do not assume that the recommendations endpoint accepts an arbitrary array of product IDs.

Use a well-defined approach:

- Request recommendations from one or more recently viewed source products individually where useful.
- Merge the results.
- Deduplicate.
- Exclude the current product.
- Exclude already viewed products when appropriate.
- Respect recommendation ordering and useful product diversity.
- Apply reasonable request limits.

Provide graceful fallback recommendations using available collection or merchant-configured content if no API results are available.

Never invent personalised recommendation intelligence that the platform does not actually provide.

---

# 9. EXPERIMENTAL PRODUCT-ID SEARCH TECHNIQUE — STRICT VALIDATION REQUIRED

Investigate the Shopify storefront search technique:

`/search?type=product&q=id:123456789+OR+id:987654321+OR+id:112233445`

This is a known search-query-style approach that developers may investigate when resolving multiple recently viewed product IDs into product results.

However, do not assume it is officially supported by Shopify's storefront search.

Shopify's documented searchable product properties do not list the product `id` field.

### Required investigation

1. Test the exact URL format against a genuine development store.
2. Use known published product IDs.
3. Include an unrelated product ID as a negative control.
4. Verify whether results exactly match the requested IDs.
5. Verify product ordering.
6. Test URL encoding of `OR`.
7. Test queries with one ID and multiple IDs.
8. Test large and small catalogues.
9. Verify pagination and result limits.
10. Verify behaviour for deleted and unpublished products.
11. Confirm that the query cannot silently become an unrestricted product search.

If the technique fails or returns broader results, do not use it in production.

Do not treat an undocumented search query as a reliable product-by-ID API.

### Preferred fallback strategy

Use stored product handles and the Shopify Ajax Product API:

`GET /{locale}/products/{product-handle}.js`

Alternatively, evaluate a server-rendered Liquid and Section Rendering API solution.

For a larger number of recently viewed products:

- Limit requests.
- Use controlled concurrency.
- Deduplicate.
- Cache resolved public product data temporarily.
- Validate product availability.
- Preserve display order.

The final architecture must favour data correctness and reliable performance over clever but unsupported query techniques.

Document the actual test results and chosen approach.

---

# 10. SHOPIFY AJAX AND STOREFRONT API INTEGRATION LAYER

Create a reusable API request layer.

Use native Shopify theme APIs appropriately.

### Core API endpoints

| Function | Endpoint |
|---|---|
| Cart read | `/cart.js` |
| Add to cart | `/cart/add.js` |
| Change line item | `/cart/change.js` |
| Update cart | `/cart/update.js` |
| Clear cart | `/cart/clear.js` |
| Product JSON | `/products/{handle}.js` |
| Predictive search | `/search/suggest.json` |
| Product recommendations | `/recommendations/products.json` |
| Section rendering | Shopify Section Rendering API |

Always use locale-aware routes.

Use the current official API documentation to verify endpoint parameters, payloads, response formats and limitations.

Do not confuse product IDs with variant IDs.

Use the correct identifier for each operation.

Do not use an Admin API key or private application secret inside theme JavaScript.

Use the Ajax API for normal theme storefront operations. Only introduce Storefront GraphQL API when a documented capability genuinely requires it and its authentication/configuration model is appropriate.

### Section Rendering API

Use the Section Rendering API when appropriate for:

- Cart drawer refresh.
- Cart icon count.
- Product quick view markup.
- Collection filtering updates.
- Product-related section rendering.
- Dynamic storefront sections.

Do not re-render the entire document for a small component update.

Handle missing section responses and invalid section identifiers.

Use current Shopify API response contracts.

---

# 11. PROFESSIONAL API REQUEST ENGINEERING

Every asynchronous data request must have predictable lifecycle management.

Create a reusable request service or a small set of focused API services.

### AbortController

Use AbortController for read-only requests where appropriate.

Examples:

- Predictive search.
- Product JSON.
- Quick View data.
- Product recommendations.
- Collection section refreshes.
- Optional background data loading.

Implement proper request cancellation.

When a new request supersedes an older read request, cancel the obsolete request.

Use request sequence tokens or equivalent stale-response protection where necessary.

### Important cart mutation rule

Do not assume that aborting a POST request cancels the operation on Shopify's server.

Once a cart mutation has been sent, aborting the browser request does not guarantee that the cart was not changed.

Serialize conflicting cart mutations where needed.

After uncertain mutation outcomes, reconcile with the authoritative `/cart.js` response.

Never blindly retry an add-to-cart operation that may already have succeeded.

### Error handling

Every API request must handle:

- Invalid HTTP response.
- HTTP errors.
- Network errors.
- Timeouts.
- AbortError.
- Invalid JSON.
- Missing expected properties.
- Empty results.
- Outdated responses.
- Rate limiting or abuse-prevention responses.
- Server errors.
- Unavailable products.

Distinguish between an intentional abort and a genuine failure.

Provide user-friendly messages.

Never expose raw server errors to customers.

Use development-only diagnostics for useful debugging.

Avoid logging sensitive data.

### API response normalisation

Define predictable response shapes for theme components.

Do not let every component implement its own inconsistent response parsing.

Separate:

- Request execution.
- Response validation.
- Data normalisation.
- Caching.
- Component state updates.
- User feedback.

Avoid unnecessarily large generic API frameworks.

---

# 12. STATE, SESSION AND LOCAL STORAGE ARCHITECTURE

Create a clearly documented client-side data management strategy.

Do not store everything in localStorage or sessionStorage.

Choose the appropriate storage based on the purpose and lifetime of each piece of data.

### A. In-memory state

Use in-memory component or shared state for:

- Open drawers.
- Active modal.
- Current Quick View product.
- Selected search suggestion.
- Pending request.
- Loading state.
- Temporary component interaction.
- Current product gallery state.
- Temporary notifications.

Do not persist temporary UI state unnecessarily.

### B. SessionStorage

Use sessionStorage where session-only persistence makes sense.

Examples:

- Temporary search history.
- Session-specific navigation context.
- Temporary quick-shopping state where beneficial.
- Session-level interaction data.
- Short-lived temporary state that should disappear when the browsing session ends.

Do not use sessionStorage as the source of truth for the Shopify cart.

### C. LocalStorage

Use localStorage only for appropriate persistent, non-sensitive information.

Examples:

- Recently viewed product identifiers.
- Optional recent search queries.
- Non-sensitive shopping preferences.
- Dismissed non-critical UI notices where appropriate.

Use storage namespaces.

Example:

`theme:{shop}:{locale}:{feature}:v1`

Implement:

- Versioning.
- Schema validation.
- Data migration where necessary.
- Storage size limits.
- Deduplication.
- Expiry where appropriate.
- Graceful handling of corrupted JSON.
- Graceful handling when storage is blocked.
- Graceful handling of quota errors.
- Cross-tab synchronisation when useful.

Never persist unnecessary personal or customer-sensitive information.

Do not persist cart quantities or totals as an authoritative cart state.

### D. Shopify as source of truth

Use Shopify as the authority for:

- Cart contents.
- Cart totals.
- Product availability.
- Current variant pricing.
- Product inventory information exposed through the storefront.
- Product recommendations.
- Product purchase validity.

Browser storage can improve experience but must never replace Shopify's actual ecommerce state.

### E. Cache architecture

Implement appropriate cache policies.

Create controlled caches for:

- Predictive search.
- Product data.
- Product recommendations.
- Recently viewed product resolution.
- Other repeated public GET requests where justified.

Each cache must define:

- Cache key.
- TTL.
- Maximum entries.
- Invalidation strategy.
- Data validation.
- Whether data is locale-dependent.
- Whether data is safe to reuse.

Avoid serving outdated purchasing data.

Revalidate critical product and variant information before executing purchasing actions.

---

# 13. INTERACTION STATE MANAGEMENT AND RACE CONDITION PROTECTION

Define a reliable approach for shared storefront state.

Important examples:

**Cart state**
- Read authoritative cart state.
- Queue conflicting mutations.
- Prevent double submission.
- Handle loading states.
- Update cart drawer and cart badge.
- Reconcile after errors.
- Synchronise across components.

**Search state**
- Maintain current query.
- Cancel stale GET requests.
- Prevent outdated responses.
- Manage active keyboard suggestion.
- Maintain correct focus.
- Close on appropriate user interactions.

**Quick View state**
- Track active product.
- Prevent old product data appearing in a newly opened view.
- Cancel obsolete read requests.
- Clean up observers and listeners on close.

**Collection filter state**
- Keep URL and selected filters synchronised.
- Handle browser history.
- Prevent stale section updates.
- Restore filter state correctly.

**Recently viewed state**
- Deduplicate product identifiers.
- Maintain timestamps.
- Enforce maximum records.
- Resolve actual product information.
- Remove invalid product references.

Use a central state manager only where it materially improves consistency. Keep simpler component state local.

Avoid creating an oversized global state framework for a native Shopify theme.

---

# 14. ANIMATION AND INTERACTION DELIGHT

Every major shopping interaction should provide carefully designed feedback.

Implement:

- Smooth cart opening.
- Product image transition.
- Add-to-cart confirmation.
- Quantity updates.
- Cart count transitions.
- Search result appearance.
- Search highlighting.
- Product card image transitions.
- Quick View entrance.
- Modal close interactions.
- Filter expansion.
- Active filter transitions.
- Product recommendation carousel transitions.
- Recently viewed transitions.
- Button border animation.
- Refined hover and focus states.

Use a consistent timing and easing system derived from the global motion tokens.

Interactions should feel immediate.

Never allow an animation to delay a purchase action or reduce keyboard and screen-reader usability.

---

# 15. RESPONSIVE EXPERIENCE FOR EVERY INTERACTION

Design each component independently for:

- Small mobile.
- Large mobile.
- Tablet portrait.
- Tablet landscape.
- Laptop.
- Desktop.
- Large desktop.

Do not simply shrink desktop layouts.

Reconsider interaction patterns for mobile.

For example:

- Search should become a usable full-screen interface.
- Filters should become a mobile drawer.
- Cart should remain easy to operate with one hand.
- Quick View should become a mobile sheet or full-screen layout.
- Product galleries should support touch.
- Hover-only features must have touch equivalents.
- Product recommendation carousels must have proper touch behaviour.

Test actual browser behaviour rather than relying only on responsive emulation.

---

# 16. PERFORMANCE AND REQUEST EFFICIENCY

API functionality must not turn the theme into a slow, JavaScript-heavy storefront.

Apply:

- Lazy initialisation of drawers and dialogs.
- On-demand module imports.
- Debounced search.
- AbortController.
- Controlled concurrency.
- Short-lived request caches.
- Request deduplication.
- Efficient DOM updates.
- Minimal layout shifts.
- Proper observer cleanup.
- Lazy loading of non-critical content.

Avoid fetching every possible recommendation, product and section when the page loads.

Do not fetch content simply because a component exists somewhere in the DOM.

Fetch data when the user interaction or page context requires it.

Use Liquid for initial critical storefront content.

Use JavaScript for progressive enhancement and asynchronous shopping functionality.

Maintain performance across large catalogues and products with complex variants.

---

# 17. REQUIRED DOCUMENTATION AND VALIDATION

Create:

`docs/DESIGN-EXPERIENCE.md`

`docs/SHOPIFY-API-ARCHITECTURE.md`

`docs/REQUEST-LIFECYCLE.md`

`docs/STATE-MANAGEMENT.md`

`docs/STORAGE-STRATEGY.md`

`docs/PRODUCT-DISCOVERY.md`

`docs/INTERACTION-SYSTEM.md`

`docs/API-ERROR-HANDLING.md`

Document:

- Implemented endpoints.
- Request payloads.
- Response structures.
- Request cancellation behaviour.
- Retry policy.
- Cache policy.
- Storage schemas.
- State ownership.
- API fallback behaviour.
- Unsupported techniques.
- Performance trade-offs.

### Final quality gate

Verify:

- [ ] Distinctive premium colour system.
- [ ] Cohesive visual identity.
- [ ] Premium cart drawer.
- [ ] Functional Quick View.
- [ ] Functional Quick Shop.
- [ ] Advanced predictive search.
- [ ] Native collection filters.
- [ ] Product recommendations.
- [ ] Recently viewed products.
- [ ] Product ID query technique experimentally tested.
- [ ] Reliable product data resolution.
- [ ] Locale-aware API requests.
- [ ] Proper AbortController handling.
- [ ] Correct cart mutation handling.
- [ ] Stale response protection.
- [ ] Network and HTTP error handling.
- [ ] JSON response validation.
- [ ] Correct storage separation.
- [ ] Versioned localStorage keys.
- [ ] Cross-tab state handling where needed.
- [ ] No duplicate cart operations.
- [ ] No outdated prices used for purchasing.
- [ ] No unnecessary API requests.
- [ ] No console errors.
- [ ] Accessible interactions.
- [ ] Mobile-specific UI behaviour.
- [ ] Reduced-motion compatibility.
- [ ] Shopify Theme Check and performance validation.

## FINAL DESIGN AND ENGINEERING DIRECTIVE

Do not treat this requirement as an optional enhancement.

The finished theme should make familiar ecommerce components feel exceptionally refined while preserving the speed and predictability of classic online shopping.

Build the complete experience as a coherent design and engineering system.

Design every detail intentionally. Use Shopify APIs correctly. Manage every asynchronous request safely. Keep Shopify as the source of truth. Store only what needs to persist. Handle every realistic failure state.

The final result should be a premium commercial Shopify theme that demonstrates exceptional UI/UX, sophisticated motion, accurate storefront functionality and production-grade engineering.

Shopify documentation
Ajax API : https://shopify.dev/docs/api/ajax
Cart API : https://shopify.dev/docs/api/ajax/reference/cart
Predictive Search API : https://shopify.dev/docs/api/ajax/reference/predictive-search
Section Rendering API : https://shopify.dev/docs/api/ajax/section-rendering
Storefront search : https://shopify.dev/docs/storefronts/themes/navigation-search/search
Theme performance : https://shopify.dev/docs/storefronts/themes/best-practices/performance
For More Info : Connect Shopify MCP

{
  "mcpServers": {
    "shopify-dev-mcp": {
      "command": "npx",
      "args": ["-y", "@shopify/dev-mcp@latest"]
    }
  }
}