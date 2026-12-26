/**
 * css-logical.test.mjs - checks assets/*.css (excluding dev--*) for
 * physical-direction CSS properties/values that break RTL layouts.
 * Lines carrying `/* rtl-ok: <reason> *\/` are explicitly skipped.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const ASSETS_DIR = path.join(ROOT, 'assets');

const SHELL_FILES = new Set([
  'section--announcement-bar.css',
  'section--header.css',
  'section--footer.css',
  'component--mega-menu.css',
  'component--mobile-nav.css',
]);

// Pre-existing violations (file -> count). Counts may only go DOWN.
// Five shell files must be 0 after 3H.2a.
const KNOWN_DEBT = {
  'base.css': 1,
  'component--drawer.css': 8,
  // Temporary pre-3H.2a entries (removed in 3H.2a):
  'component--mega-menu.css': 4,
  'section--footer.css': 1,
};

const PATTERNS = [
  ['inset-prop', /(?:^|[{;\s])(?<!-)(left|right)\s*:/i],
  ['margin-lr', /(?:^|[{;\s])(?<!-)margin-(left|right)\s*:/i],
  ['padding-lr', /(?:^|[{;\s])(?<!-)padding-(left|right)\s*:/i],
  ['border-lr', /(?:^|[{;\s])(?<!-)border-(left|right)(?:-(?:color|width|style))?\s*:/i],
  ['border-radius-lr', /(?:^|[{;\s])(?<!-)border-(?:top|bottom)-(left|right)-radius\s*:/i],
  ['text-align-lr', /\btext-align\s*:\s*(left|right)\b/i],
  ['float', /(?:^|[{;\s])(?<!-)float\s*:/i],
  ['clear-lr', /\bclear\s*:\s*(left|right)\b/i],
  ['bg-pos-lr', /\bbackground-position(?:-[xy])?\s*:[^;]*\b(left|right)\b/i],
  ['transform-origin-lr', /\btransform-origin\s*:[^;]*\b(left|right)\b/i],
  ['gradient-lr', /gradient\([^;]*\bto\s+(left|right)\b/i],
];

function hasPhysicalTranslate(line) {
  for (const m of line.matchAll(/\btranslateX\(\s*([^)]+)\)/gi)) {
    const xArg = m[1].trim();
    if (/^[-+]?0(?:[a-z%]+)?$/i.test(xArg)) continue;
    if (/--dir\b/.test(xArg)) continue;
    return `translateX(${xArg})`;
  }
  for (const m of line.matchAll(/\btranslate\(\s*([^,)]+)(?:,[^)]*)?\)/gi)) {
    const xArg = m[1].trim();
    if (/^[-+]?0(?:[a-z%]+)?$/i.test(xArg)) continue;
    if (/--dir\b/.test(xArg)) continue;
    return `translate(${xArg}, ...)`;
  }
  return null;
}

function scanCss(file) {
  const lines = fs.readFileSync(path.join(ASSETS_DIR, file), 'utf8').split(/\r?\n/);
  const hits = [];
  let inComment = false;

  lines.forEach((raw, idx) => {
    if (/\/\*\s*rtl-ok:\s*\S+[^*]*\*\//i.test(raw)) return;

    let line = raw;
    if (inComment) {
      const end = line.indexOf('*/');
      if (end === -1) return;
      line = line.slice(end + 2);
      inComment = false;
    }
    line = line.replace(/\/\*[\s\S]*?\*\//g, '');
    const open = line.indexOf('/*');
    if (open !== -1) {
      line = line.slice(0, open);
      inComment = true;
    }

    for (const [rule, re] of PATTERNS) {
      if (re.test(line)) {
        hits.push(`L${idx + 1} [${rule}]: ${raw.trim()}`);
      }
    }
    const tx = hasPhysicalTranslate(line);
    if (tx) {
      hits.push(`L${idx + 1} [translate-x]: ${tx} in "${raw.trim()}"`);
    }
  });

  return hits;
}

test('assets/*.css (excluding dev--*) avoid physical-direction CSS beyond KNOWN_DEBT', () => {
  const files = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith('.css') && !f.startsWith('dev--'))
    .sort();

  let totalHits = 0;
  let totalKnownDebt = 0;
  let shellHits = 0;
  const regressions = [];

  for (const file of files) {
    const hits = scanCss(file);
    const allowed = KNOWN_DEBT[file] || 0;
    totalHits += hits.length;
    totalKnownDebt += allowed;
    if (SHELL_FILES.has(file)) shellHits += hits.length;

    if (hits.length > 0) {
      console.log(`css-logical: ${file}: ${hits.length} hit(s) (allowed ${allowed})`);
      for (const h of hits) console.log(`  - ${h}`);
    }

    if (hits.length > allowed) {
      regressions.push(`${file}: ${hits.length} > allowed ${allowed}`);
    }
  }

  console.log(`css-logical: ${files.length} CSS files scanned, ${totalHits} total hit(s), shell=${shellHits}, KNOWN_DEBT total = ${totalKnownDebt}`);
  assert.ok(files.length > 0, 'Expected CSS files (vacuous-pass guard)');
  assert.deepEqual(regressions, []);
});
