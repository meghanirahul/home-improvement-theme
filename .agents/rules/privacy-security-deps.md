---
trigger: model_decision
description: "Apply when implementing consent management, analytics tracking, localStorage/sessionStorage usage, dependency decisions, secrets handling, or third-party library evaluation."
---

# Privacy, Security & Dependencies Checklist

**Full spec:** `docs/specs/08-performance-accessibility-seo-privacy.md` (QA-017–026)

## Privacy & Consent [QA-017–020]
- Use Shopify Customer Privacy API wherever relevant to theme-controlled processing
- Never read or manipulate Shopify's private cookies directly
- Never record consent automatically on behalf of customers
- Verify permissions before: analytics, marketing tracking, preference persistence, non-essential data processing
- Evaluate recently viewed tracking, localStorage, and sessionStorage for applicable privacy requirements
- Do not expose personal info in URLs, logs, or browser storage
- Do not implement a separate consent system conflicting with Shopify native privacy

## Storage Safety [API-025, QA-021]
- Never persist customer personal information in localStorage or sessionStorage
- Never create custom authentication systems imitating Shopify Customer Accounts
- Never persist authoritative cart state in browser storage
- Storage namespace pattern: `theme:{shop}:{locale}:{feature}:v1` [API-024]

## Security [QA-025–026]
- No secrets or Admin API credentials in theme JS or Liquid
- Avoid unsafe HTML insertion (`innerHTML` with untrusted content)
- Sanitise merchant-provided HTML/dynamic content
- Avoid unsafe URL handling
- No unnecessary third-party network requests from theme assets

## Dependency Governance [QA-025, TS-005–006]
Before adding ANY package or library:
1. Explain why it is required
2. Evaluate native browser capability first
3. Verify licence
4. Verify Shopify Theme Store compatibility
5. Check maintenance and security status
6. Evaluate payload size
7. Evaluate browser compatibility
8. Document its usage
9. Ask user before proceeding

- No external CDNs; all assets from Shopify CDN [TS-006]
- Ask before global installs or config changes [AGENTS.md]
