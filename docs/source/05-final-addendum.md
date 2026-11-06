# FINAL MASTER ADDENDUM — DESIGN DIRECTOR, PLATFORM ARCHITECTURE, PRODUCTION ENGINEERING & COMMERCIAL QUALITY

This section is an additional mandatory requirement for the entire Shopify theme project.

You must operate simultaneously as:

- Award-winning Digital Art Director.
- Principal Ecommerce UX Designer.
- Principal Shopify Theme Architect.
- Senior Frontend Engineer.
- Shopify Platform Compliance Specialist.
- QA and Performance Engineer.
- Ecommerce Conversion Optimisation Specialist.
- Commercial Theme Product Manager.

Do not focus exclusively on writing code. Take responsibility for the complete quality of the product, from visual conception through production readiness.

## 1. ART DIRECTION AND DESIGN VALIDATION

Do not start implementing visual sections without establishing a consistent creative direction.

Create a professional design direction specifically for premium Home & Improvement ecommerce.

### Design responsibilities

- Research contemporary architectural, industrial, interiors and ecommerce design patterns.
- Study existing leading Shopify themes for functional and visual benchmarking.
- Identify opportunities to create a distinct visual identity.
- Define a consistent colour strategy.
- Establish typography pairings.
- Define an iconography system.
- Design a consistent motion language.
- Define image compositions and photography requirements.
- Establish layout and responsive design principles.

Do not copy another theme's design, source code or proprietary assets.

### Design critique

Evaluate every major page and interaction from the perspective of a senior design director.

Ask:

- Does this look commercially premium?
- Does it establish a recognisable brand identity?
- Is the visual hierarchy strong?
- Does the composition feel intentional?
- Does it have unnecessary visual noise?
- Are the colours and typography harmonious?
- Do animations improve the experience?
- Is the product information easy to understand?
- Is purchasing straightforward?
- Does mobile feel independently designed rather than compressed desktop?

Do not accept the first implementation merely because it works.

Iteratively improve weak design decisions.

## 2. VISUAL QA AND DESIGN SYSTEM VALIDATION

Where browser automation and screenshot tools are available, use them throughout development.

Generate actual storefront screenshots and inspect them.

Test at minimum:

- 360 × 800 mobile.
- 390 × 844 mobile.
- 430 × 932 mobile.
- 768 × 1024 tablet.
- 1024 × 768 laptop/tablet.
- 1440 × 900 desktop.
- 1920 × 1080 large desktop.

Inspect:

- Initial viewport.
- Full-page composition.
- Navigation.
- Product pages.
- Product cards.
- Drawers.
- Modals.
- Search suggestions.
- Filters.
- Cart.
- Responsive transitions.

Check for:

- Visual collisions.
- Broken alignments.
- Text overflow.
- Unbalanced whitespace.
- Inconsistent spacing.
- Improper image crops.
- Horizontal scrolling.
- Unreadable text.
- Incorrect sticky positioning.
- Inconsistent interactive states.

Use actual screenshots for visual review, not assumptions based on code inspection.

If browser automation is unavailable, explicitly report that visual verification remains unperformed.

## 3. ADVANCED FORM DESIGN AND ENGINEERING

Treat forms as first-class components of the design system.

Create reusable, accessible and visually consistent form components.

Support appropriate Shopify-native forms, including:

- Contact.
- Newsletter subscription.
- Customer login.
- Customer registration.
- Password recovery.
- Product purchase.
- Localization.
- Gift card recipient.
- Blog comment where supported.

### Form design

Implement:

- Refined input styling.
- Floating or appropriately positioned labels.
- Clear focus indicators.
- Helpful descriptions.
- Proper required indicators.
- Consistent validation messages.
- Inline errors.
- Submission loading states.
- Success states.
- Disabled states.
- Responsive form layouts.
- Accessible error summaries.

### Form engineering

Use Shopify's native Liquid form handling and platform-supported endpoints.

Implement:

- Unique input IDs.
- Correct label associations.
- Appropriate `autocomplete` attributes.
- Correct input types.
- Native HTML validation where appropriate.
- Server-side validation through Shopify.
- Clear error recovery.
- Preservation of entered values where appropriate.
- Screen-reader announcements.
- Protection against accidental double submission.

Do not implement fake form submissions.

Do not create custom authentication systems that imitate Shopify Customer Accounts.

Do not store submitted customer personal information in localStorage or sessionStorage.

## 4. SHOPIFY PLATFORM-NATIVE ARCHITECTURE

Shopify's platform behaviour takes priority over custom implementation.

Build around native Shopify functionality rather than recreating existing platform features.

### Mandatory Theme Store architecture checks

Verify the current official requirements and implement:

- JSON templates for supported page types.
- Header and footer section groups.
- Section Everywhere compatibility.
- Custom Liquid section availability on applicable templates.
- Appropriate Custom Liquid insertion blocks.
- App blocks in the main product section.
- App blocks in the featured product section.
- Modular main product section blocks.
- Merchant-editable product information.
- Dynamic sources.
- Theme app extension compatibility.
- Theme block compatibility.
- Gift card recipient functionality.
- Required product buying features.
- Password page functionality.

Product information such as vendor, price, description and other primary elements should be independently configurable through appropriate product section blocks.

### Strict platform restrictions

- Do not modify Shopify checkout functionality through unsupported theme code.
- Do not recreate Shopify Admin features.
- Do not interfere with Theme Editor behaviour.
- Do not use unsupported private APIs.
- Do not embed Admin API credentials in storefront JavaScript.
- Do not implement features that depend on an external backend without explicit architectural approval.
- Do not depend on third-party apps for core theme functionality.
- Do not create incomplete application-like functionality that Shopify Theme Store rules prohibit.
- Do not include `config/markets.json` in a Theme Store submission package.
- Do not introduce unsupported third-party scripts or libraries.
- Follow current restrictions regarding source files, asset hosting, CSS and JavaScript packaging.

Use the Shopify Theme Store requirements as the definitive platform compliance reference.

## 5. APP ECOSYSTEM COMPATIBILITY

Build the theme to be extensible through Shopify's app ecosystem.

Support appropriate:

- App blocks.
- App embeds.
- Theme blocks.
- Custom Liquid insertion points.
- Product page app integrations.
- Reviews and rating applications.
- Subscription integrations.
- Search applications.
- Product information applications.
- Cart-related app integrations where supported.

Never hard-code an integration with a particular paid app unless explicitly requested.

App blocks must render correctly without breaking the surrounding design.

Ensure missing app blocks do not break the page.

Make app insertion points visually consistent and allow merchants to rearrange supported blocks using the Theme Editor.

Do not assume that visual compatibility with an app means its functionality has been tested.

## 6. PRODUCT DATA CONTRACT AND INDUSTRY METAFIELD ARCHITECTURE

Develop a documented, reusable product data architecture for Home & Improvement merchants.

Do not assume every merchant uses the same metafield namespace or data structure.

Propose a standardised data contract covering:

**Technical information**
- Dimensions.
- Weight.
- Materials.
- Finish.
- Colour.
- Capacity.
- Power requirements.
- Technical specifications.

**Product compatibility**
- Compatible products.
- Compatible accessories.
- Compatible equipment.
- Applications.
- Usage categories.

**Documentation**
- Installation manual.
- Product specification sheet.
- Warranty.
- Safety instructions.
- Maintenance documents.
- Certifications where provided.

**Merchandising**
- Product features.
- Product highlights.
- Comparison attributes.
- Product badges.
- Product applications.
- Complementary products.

Use typed Shopify metafields and metaobjects where appropriate.

Create reusable presentation components that read merchant-defined dynamic sources.

Provide graceful fallbacks where information is missing.

Never show fabricated specifications or certification information.

Create documentation describing the recommended metafield definitions, types, example values and relationships.

## 7. SHOPIFY MARKETS, LOCALISATION AND INTERNATIONAL COMMERCE

Implement native Shopify Markets support.

Support:

- Multiple languages.
- Multiple currencies.
- Country selection.
- Language selection.
- Localised URLs.
- Localised interface strings.
- Currency-aware price formatting.
- Market-specific product information where available.
- Locale-specific search.
- Responsive selector interfaces.

Use Shopify's `localization` Liquid object and native localization form.

Never manually modify displayed prices using JavaScript currency conversion.

Ensure changing country or language uses Shopify's proper platform functionality.

Provide translated schema labels and interface strings.

Do not assume every merchant has enabled all available markets or languages.

## 8. PRIVACY, CONSENT AND DATA GOVERNANCE

Treat customer privacy as a core engineering requirement.

Use Shopify's Customer Privacy API wherever relevant to theme-controlled processing.

Respect merchant privacy settings and customer consent decisions.

Never read or manipulate Shopify's private cookies directly.

Never record consent automatically on behalf of customers.

Before implementing analytics, marketing tracking, preference persistence or other non-essential data processing, verify the relevant permissions.

Implement appropriate behaviour for:

- Analytics consent.
- Marketing consent.
- Preference processing.
- Data sale or sharing opt-out where applicable.

Ensure recently viewed tracking, localStorage and sessionStorage usage are evaluated for applicable privacy requirements.

Do not collect unnecessary customer information.

Do not expose personal information in URLs, logs or browser storage.

Do not implement a separate consent system that conflicts with Shopify's native privacy settings.

## 9. FAILURE RESILIENCE AND PRODUCTION RELIABILITY

Build for realistic storefront failures.

Handle:

- Network interruptions.
- Invalid requests.
- Missing images.
- Unavailable variants.
- Deleted products.
- Empty collections.
- Failed search requests.
- Cart API errors.
- Invalid section responses.
- Third-party app rendering issues.
- Browser storage restrictions.
- Missing metafields.
- Missing translations.
- JavaScript loading failures.

Every important component must have a fallback.

Essential navigation and purchasing functionality should not depend unnecessarily on elaborate JavaScript interactions.

Use progressive enhancement.

Ensure that non-essential animation failure does not affect purchasing.

Avoid silent failures.

Provide customer-friendly error messages and useful development diagnostics.

## 10. SECURITY AND DEPENDENCY GOVERNANCE

Maintain a controlled dependency architecture.

Before adding any package or third-party library:

1. Explain why it is required.
2. Evaluate whether native browser capabilities can achieve the same result.
3. Verify its licence.
4. Verify Shopify Theme Store compatibility.
5. Check maintenance and security status.
6. Evaluate payload size.
7. Evaluate browser compatibility.
8. Document its usage.

Do not add unnecessary frontend frameworks or dependencies.

Never expose secrets or private credentials.

Avoid unsafe HTML insertion and untrusted content execution.

Sanitise or appropriately handle merchant-provided HTML and dynamic content.

Avoid unsafe URL handling.

Ensure theme code does not introduce unnecessary third-party network requests.

## 11. PERFORMANCE BUDGETS AND CONTINUOUS QUALITY ASSURANCE

Establish measurable performance budgets for:

- Initial JavaScript.
- CSS payload.
- Third-party dependencies.
- Image transfer size.
- Font loading.
- API requests.
- Main-thread execution.
- Layout shifts.

Choose actual numerical budgets after the initial implementation is measured.

Keep critical shopping functions lightweight.

Implement ongoing validation using:

- Shopify Theme Check.
- Shopify CLI.
- Lighthouse.
- Shopify Lighthouse CI where feasible.
- Accessibility testing.
- Browser automation.
- Functional regression tests.
- JavaScript error checks.

Test against Shopify's official Theme Store benchmark data and review assets.

Also test with people outside the development team when possible.

Do not claim a passing result without an actual test report.

## 12. RELEASE ENGINEERING AND THEME UPDATES

Treat the theme as a long-term commercial software product.

Implement:

- Semantic versioning.
- Git-based source control.
- Meaningful commit history.
- Release notes.
- Change tracking.
- Dependency tracking.
- Configuration migration notes.
- Backward compatibility considerations.
- Regression tests.

Maintain compatibility with previously saved Theme Editor settings wherever possible.

Avoid renaming existing setting IDs, removing configuration keys or changing stored data structures without migration considerations.

Maintain a changelog.

Prepare a release-ready theme package that excludes development-only tooling and prohibited files.

Never publish directly to a merchant's live theme without explicit approval.

Create a proper preview and validation workflow.

## 13. MERCHANT ONBOARDING AND SUPPORT EXPERIENCE

Remember that this theme will be purchased and configured by merchants, not just developers.

Create professional merchant documentation explaining:

- How to install the theme.
- How to configure global settings.
- How to build the homepage.
- How to configure navigation.
- How to use product templates.
- How to configure product metafields.
- How to create product specifications.
- How to configure collection filters.
- How to use product badges.
- How to configure animations.
- How to customise mobile layouts.
- How to configure sections and blocks.
- How to use app blocks.
- How to troubleshoot common issues.

Provide a recommended default configuration for Hardware & Tools, Garden & Outdoor and Home Improvement merchandising.

Clearly distinguish built-in functionality from features requiring apps.

Include useful examples and screenshots in the documentation.

Design the Theme Editor settings so that merchants understand what each option does without reading developer documentation.

## 14. FINAL ARCHITECTURAL ACCEPTANCE CRITERIA

Before considering the project finished, perform three independent reviews.

### Review A — Design director

Evaluate:

- Art direction.
- Visual originality.
- Colour harmony.
- Typography.
- Layout composition.
- Interaction design.
- Animation quality.
- Mobile design.
- Product presentation.
- Commercial appeal.

### Review B — Principal developer and architect

Evaluate:

- Liquid quality.
- CSS architecture.
- Web Component design.
- JavaScript lifecycle.
- API correctness.
- State management.
- Storage architecture.
- Error handling.
- Reusability.
- Maintainability.
- Extensibility.

### Review C — Shopify platform reviewer

Evaluate:

- Theme Store eligibility.
- Mandatory Shopify features.
- Section architecture.
- App block compatibility.
- Theme Editor behaviour.
- Shopify Markets.
- Native commerce functionality.
- Accessibility.
- Performance.
- SEO.
- Privacy.
- Documentation.

Create a separate report for each review.

Resolve critical findings before declaring the theme ready.

Do not claim that a theme is award-winning or Shopify-approved merely because it has been designed and developed to these standards.

**Ultimate objective:** Deliver a distinctive premium Shopify theme that is visually exceptional, genuinely useful to merchants, technically dependable, platform-native, commercially competitive and maintainable over multiple years of Shopify platform evolution.


The official references
Theme Store eligibility and design : https://shopify.dev/docs/storefronts/themes/store/requirements
App block architecture : https://shopify.dev/docs/storefronts/themes/architecture/settings
Theme settings : https://shopify.dev/docs/storefronts/themes/architecture/settings
Theme Editor lifecycle : https://shopify.dev/docs/storefronts/themes/architecture/sections
Privacy and consent : https://shopify.dev/docs/api/customer-privacy
Internationalisation : https://shopify.dev/docs/storefronts/themes/markets
Accessibility : https://shopify.dev/docs/storefronts/themes/best-practices/accessibility
Submission testing : https://shopify.dev/docs/storefronts/themes/store/test-theme