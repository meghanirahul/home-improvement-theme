# ARCHITECTURE DECISIONS

**Format:** ID | Date | Decision | Reason | Status

---

## ADR-001 — Environment Findings

**Date:** 2026-11-06
**Decision:** Git initialised. Shopify CLI, theme-check, Node.js, npm — not verified due to PowerShell `&&` separator issue in the shell environment. Will re-run environment checks individually at the start of Phase 0 using separate commands.
**Reason:** The `&&` operator is not a valid statement separator in older PowerShell versions (Windows PowerShell 5.x); individual commands work fine.
**Status:** PARTIAL — environment check commands run as individual statements verified git init. Node/Shopify CLI/theme-check status = UNVERIFIED pending Phase 0.
**Action:** Phase 0 must re-run: `node --version`, `npm --version`, `shopify version`, `theme-check --version` as separate commands and record actual results.

**Shopify Dev MCP:** S4 end includes MCP config: `{"mcpServers": {"shopify-dev-mcp": {"command": "npx", "args": ["-y", "@shopify/dev-mcp@latest"]}}}`. Not connected in current session. To add: place that config in your MCP client configuration file (e.g. VS Code MCP extension settings, Claude Desktop config.json, or `.mcp.json` in the workspace root). Do not edit global config via agent.

**Agent directory:** `.agents/` — this directory does not yet exist; will be created in Steps 5–7. Antigravity uses `.agents/` (newer convention) based on available skills structure.

---

## ADR-002 — Flat Assets/ Naming Scheme

**Date:** 2026-11-06
**Decision:** Use prefix-based naming for all files in the flat `assets/` directory. Prefixes:
- CSS: no prefix for globals (`base.css`, `tokens.css`, `layout.css`, `typography.css`, `utilities.css`, `animations.css`, `responsive.css`); section-specific CSS uses `section--{name}.css`
- JS: `component--{name}.js`, `feature--{name}.js`, `util--{name}.js`, `core--{name}.js`
- Icons/SVG: `icon--{name}.svg`
- Vendor JS (if approved): `vendor--{library-name}.js`

**Reason:** Shopify's `assets/` directory does not support subfolders. The prefix scheme provides logical grouping within a flat namespace and avoids collisions.
**Status:** ACCEPTED.

---

## ADR-003 — Codebase Origin

**Date:** 2026-11-06
**Decision:** Build from original code (not Shopify Skeleton Theme). All source files will be hand-authored to maintain full originality. If Skeleton Theme is adopted in Phase 0, it must be the current official version from `shopify/skeleton` GitHub repository.
**Reason:** S1§3 and S3§P0 both state: use Skeleton Theme or fully original code. Dawn, Horizon, and any commercial theme are explicitly prohibited. For maximum Theme Store eligibility and original design, original code is preferred.
**Status:** ACCEPTED — verify current Skeleton Theme rules from https://shopify.dev/docs/storefronts/themes/store/requirements at Phase 0. Record result.

---

## ADR-004 — GSAP / Third-Party Animation Library Policy

**Date:** 2026-11-06
**Decision:** Default = native CSS, WAAPI (Web Animations API), and SVG animations only. GSAP is NOT included until: (1) Theme Store current policy is verified from official docs (https://shopify.dev/docs/storefronts/themes/store/requirements) during Phase 0; (2) the GreenSock licence is verified as permitting Theme Store distribution (GSAP has a "No Charge" licence for most uses; verify it covers commercial theme distribution).
**Reason:** S1§5C explicitly states: "Before adding GSAP, verify its compatibility with current Shopify Theme Store third-party library policies." S5§10 requires licence and Theme Store verification before adding any library. Memory-based assumptions about GSAP approval are not reliable.
**Status:** UNVERIFIED — resolve in Phase 0. Until verified: implement all animations with native APIs.

---

## ADR-005 — Canonical Phase Count

**Date:** 2026-11-06
**Decision:** S3's 13-phase sequence (Phases 0–12) is canonical for this project. S1's 7-phase workflow (§14) is superseded by S3.
**Reason:** S3 is explicitly the phased implementation roadmap. The user's SESSION-0 instructions also state: "S1 describes a 7-phase workflow; S3 describes 13 phases. S3 is canonical." Phase mapping is recorded in `docs/specs/10-phased-roadmap.md` (RDM-050).
**Status:** ACCEPTED.

---

## ADR-006 — Product-ID Search Technique

**Date:** 2026-11-06
**Decision:** Default architecture for resolving recently viewed product IDs = stored product handles + `GET /{locale}/products/{handle}.js`. The `/search?type=product&q=id:123+OR+id:456` technique is classified UNVERIFIED EXPERIMENTAL and must not be used in production.
**Reason:** S4§9 explicitly states this technique is not officially documented, product `id` is not listed as a searchable property, and it must be tested against a real dev store before production use. Without a dev store available, it cannot be verified this session.
**Status:** UNVERIFIED — test against a real dev store in Phase 6. Document results in ADR-006 update. Default to handle-based product API until verified.

---

## ADR-007 — Performance and Accessibility Thresholds

**Date:** 2026-11-06
**Decision:** Internal targets: Lighthouse Performance 80+, Lighthouse Accessibility 95+. Shopify mandatory minimum average Theme Store benchmarks = UNVERIFIED until accessed from official docs.
**Reason:** S1§10 states these targets "where practical." The session-0 instructions require verifying current Theme Store numeric thresholds from official docs. Memory-based values may be outdated.
**Status:** UNVERIFIED — at Phase 0, check current benchmark requirements from https://shopify.dev/docs/storefronts/themes/store/requirements and from the Theme Store testing toolkit. Update this ADR with exact current numbers.

---

## ADR-008 — S5 Reference URL Correction

**Date:** 2026-11-06
**Decision:** S5 lines 556–557 contain two URLs that both point to `https://shopify.dev/docs/storefronts/themes/architecture/settings`:
- Line 556: labelled "App block architecture" → `https://shopify.dev/docs/storefronts/themes/architecture/settings`
- Line 557: labelled "Theme settings" → `https://shopify.dev/docs/storefronts/themes/architecture/settings`

The correct URL for **App block architecture** is: `https://shopify.dev/docs/storefronts/themes/architecture/app-blocks` (or the current equivalent page for app blocks under themes/architecture).
**Reason:** Both labels cannot correctly point to the same architecture/settings page. The settings page covers settings_schema.json; app blocks have their own documentation page.
**Status:** UNVERIFIED — the corrected URL is based on known Shopify docs URL structure. Verify the correct current app-block URL at Phase 0 and update all spec references. In `03-shopify-architecture.md` and `09-theme-store-compliance.md`, app block references should be confirmed against the actual current Shopify docs URL.

---

## Open Questions (≤5, for User Decision)

| # | Question | Proposed Default |
|---|---|---|
| Q1 | Theme name? | "Ironwood" (or choose at Phase 7 demo preset) |
| Q2 | Theme Store vs private distribution? | Theme Store submission (S3 Phase 12 scope) |
| Q3 | Dev store available now for GSAP/search API testing? | No → UNVERIFIED items marked; tests deferred to Phase 0/6 |
| Q4 | GSAP approved for Theme Store or use native APIs only? | Native CSS/WAAPI default; GSAP pending Phase 0 research |
| Q5 | Shopify MCP (@shopify/dev-mcp) to be connected? | Yes — user to add MCP config per ADR-001 instructions |
