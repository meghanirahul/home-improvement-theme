/**
 * contract-attrs.test.mjs
 *
 * Verifies attribute contract between component JS, CSS, and docs/WEB-COMPONENTS.md.
 *
 * Rules (spec 10.3):
 *   1. Every data-* attribute name read via getAttribute/hasAttribute/dataset in
 *      assets/component--*.js must appear in docs/WEB-COMPONENTS.md.
 *   2. Every data-* attribute-selector name in assets/component--*.css must
 *      either appear in the matching component JS OR in docs/WEB-COMPONENTS.md.
 *
 * Allowlist (native / ARIA / infra, not component contract attributes):
 *   aria-*, role, open, hidden, disabled, type, id, class, data-state,
 *   data-*-upgraded, data-block-selected, data-shopify-editor-block,
 *   data-toast-id, data-toast-dismiss, data-toast-type (internal render attrs).
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

// ── File helpers ──────────────────────────────────────────────────────────────

function readFile(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function componentJsFiles() {
  return fs.readdirSync(path.join(ROOT, 'assets'))
    .filter((f) => f.startsWith('component--') && f.endsWith('.js'))
    .map((f) => `assets/${f}`);
}

function componentCssFiles() {
  return fs.readdirSync(path.join(ROOT, 'assets'))
    .filter((f) => f.startsWith('component--') && f.endsWith('.css'))
    .map((f) => `assets/${f}`);
}

// ── Attribute extraction ──────────────────────────────────────────────────────

/**
 * Extract data-* names read in JS via:
 *   getAttribute('data-foo'), hasAttribute('data-foo'),
 *   dataset.fooBar (→ data-foo-bar), this.dataset.fooBar, element.dataset.fooBar
 */
function extractJsAttrs(src) {
  const attrs = new Set();

  // getAttribute / hasAttribute patterns
  for (const m of src.matchAll(/(?:getAttribute|hasAttribute)\(\s*['"`](data-[^'"`]+)['"`]/g)) {
    attrs.add(m[1]);
  }

  // dataset.camelCase → data-camel-case
  for (const m of src.matchAll(/\bdataset\.([a-zA-Z][a-zA-Z0-9]*)\b/g)) {
    const camel = m[1];
    const kebab = 'data-' + camel.replace(/([A-Z])/g, (c) => '-' + c.toLowerCase());
    attrs.add(kebab);
  }

  return attrs;
}

/**
 * Extract data-* attribute selector names from CSS:
 *   [data-foo], [data-foo="val"], [data-foo~="val"]
 */
function extractCssAttrs(src) {
  const attrs = new Set();
  for (const m of src.matchAll(/\[(data-[a-z][a-z0-9-]*)(?:[~^$|*]?=|])/g)) {
    attrs.add(m[1]);
  }
  return attrs;
}

// ── Allowlist ─────────────────────────────────────────────────────────────────

/**
 * Attributes that are internal infrastructure, ARIA-managed, or native HTML —
 * not part of the documented component public contract.
 */
const ALLOWLIST = new Set([
  // Upgrade markers (internal, one per component, not public API)
  'data-accordion-upgraded',
  'data-tabs-upgraded',
  'data-dialog-upgraded',
  'data-drawer-upgraded',
  'data-quantity-selector-upgraded',
  'data-toast-upgraded',
  'data-loading-indicator-upgraded',
  // Editor bridge internal
  'data-block-selected',
  'data-shopify-editor-block',
  // Toast internal render attrs (set programmatically, not documented as user-facing)
  'data-toast-id',
  'data-toast-dismiss',
  'data-toast-type',
  // State (documented inline in WEB-COMPONENTS.md but also internal)
  'data-state',
  // Reduced-motion marker set by component (CSS tokens, not public API)
  'data-reduced-motion',
]);

function isAllowlisted(attr) {
  if (ALLOWLIST.has(attr)) return true;
  // Any -upgraded suffix
  if (attr.endsWith('-upgraded')) return true;
  return false;
}

// ── Docs text ─────────────────────────────────────────────────────────────────

const docsText = readFile('docs/WEB-COMPONENTS.md');

function appearsInDocs(attr) {
  return docsText.includes(attr);
}

// ── Per-file minimum-matches allowlist ────────────────────────────────────────
//
// Files explicitly permitted to have zero public (non-allowlisted) data-*
// reads.  Every other component file must read at least one public attribute
// to prevent a vacuous pass where extractJsAttrs silently returns an empty set.
//
// component--loading-indicator.js: controlled entirely via CSS class / upgraded
//   marker; no public data-* API by design.
// component--toast.js: entries driven by JS-only queue; no public data-* input;
//   toast internal attrs (data-toast-id/dismiss/type) are in ALLOWLIST.
//
const ZERO_READ_ALLOWLIST = new Set([
  'assets/component--loading-indicator.js',
  'assets/component--toast.js',
]);

// ── Tests ─────────────────────────────────────────────────────────────────────

test('JS component attrs appear in WEB-COMPONENTS.md or allowlist', () => {
  const jsFiles = componentJsFiles();
  const mismatches = [];

  for (const relPath of jsFiles) {
    const src = readFile(relPath);
    const attrs = extractJsAttrs(src);

    for (const attr of attrs) {
      if (isAllowlisted(attr)) continue;
      if (!appearsInDocs(attr)) {
        mismatches.push(`${relPath}: "${attr}" not in WEB-COMPONENTS.md`);
      }
    }
  }

  assert.deepEqual(
    mismatches,
    [],
    `JS attribute contract mismatches:\n${mismatches.join('\n')}`
  );
});

test('CSS component [data-*] selectors appear in matching JS or docs or allowlist', () => {
  const cssFiles = componentCssFiles();
  const mismatches = [];

  for (const cssPath of cssFiles) {
    const cssSrc = readFile(cssPath);
    const cssAttrs = extractCssAttrs(cssSrc);

    // Find the matching JS file (component--foo.css → component--foo.js)
    const jsPath = cssPath.replace(/\.css$/, '.js');
    const jsExists = fs.existsSync(path.join(ROOT, jsPath));
    const jsSrc = jsExists ? readFile(jsPath) : '';
    const jsAttrs = jsExists ? extractJsAttrs(jsSrc) : new Set();

    for (const attr of cssAttrs) {
      if (isAllowlisted(attr)) continue;
      // OK if it appears in the matching JS or in docs
      if (jsAttrs.has(attr) || appearsInDocs(attr)) continue;
      mismatches.push(`${cssPath}: "[${attr}]" not in ${jsPath} or WEB-COMPONENTS.md`);
    }
  }

  assert.deepEqual(
    mismatches,
    [],
    `CSS attribute contract mismatches:\n${mismatches.join('\n')}`
  );
});


test('each JS component file reads at least one public data-* attr (vacuous-pass guard)', () => {
  const jsFiles = componentJsFiles();
  const zeros = [];

  for (const relPath of jsFiles) {
    if (ZERO_READ_ALLOWLIST.has(relPath)) continue;
    const src = readFile(relPath);
    const attrs = extractJsAttrs(src);
    const publicAttrs = [...attrs].filter((a) => !isAllowlisted(a));
    if (publicAttrs.length === 0) {
      zeros.push(
        `${relPath}: 0 public data-* reads found; add to ZERO_READ_ALLOWLIST if intentional`
      );
    }
  }

  assert.deepEqual(
    zeros,
    [],
    `Component files with zero public attr reads (vacuous-pass risk):\n${zeros.join('\n')}`
  );
});
