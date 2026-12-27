/**
 * css-layout.test.mjs - checks assets/*.css (excluding dev--*) for
 * `repeat(auto-fit, minmax(<length>, 1fr))` grids where a lone item stretches
 * across the full row. Lines carrying `/* fit-ok: <reason> *\/` are skipped.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const ASSETS_DIR = path.join(ROOT, 'assets');

// Pre-existing violations (file -> count). Counts may only go DOWN.
// component--mega-menu.css must stay at 0.
const KNOWN_DEBT = {
  'section--footer.css': 1,
};

const AUTO_FIT_STRETCH_RE = /repeat\(\s*auto-fit\s*,\s*minmax\(\s*(?:0|\d+(?:\.\d+)?[a-z%]+)\s*,\s*1fr\s*\)\s*\)/i;
const FIT_OK_RE = /\/\*\s*fit-ok:\s*\S+[^*]*\*\//i;

function scanCss(file) {
  const lines = fs.readFileSync(path.join(ASSETS_DIR, file), 'utf8').split(/\r?\n/);
  const hits = [];
  let inComment = false;

  lines.forEach((raw, idx) => {
    if (FIT_OK_RE.test(raw)) return;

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

    if (AUTO_FIT_STRETCH_RE.test(line)) {
      hits.push(`L${idx + 1}: ${raw.trim()}`);
    }
  });

  return hits;
}

test('assets/*.css (excluding dev--*) avoid unguarded auto-fit minmax(<len>, 1fr) beyond KNOWN_DEBT', () => {
  const files = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith('.css') && !f.startsWith('dev--'))
    .sort();

  let totalHits = 0;
  let totalKnownDebt = 0;
  let megaMenuHits = 0;
  const regressions = [];

  for (const file of files) {
    const hits = scanCss(file);
    const allowed = KNOWN_DEBT[file] || 0;
    totalHits += hits.length;
    totalKnownDebt += allowed;
    if (file === 'component--mega-menu.css') megaMenuHits = hits.length;

    if (hits.length > 0) {
      console.log(`css-layout: ${file}: ${hits.length} hit(s) (allowed ${allowed})`);
      for (const h of hits) console.log(`  - ${h}`);
    }

    if (hits.length > allowed) {
      regressions.push(`${file}: ${hits.length} > allowed ${allowed}`);
    }
  }

  console.log(`css-layout: ${files.length} CSS files scanned, ${totalHits} total hit(s), mega-menu=${megaMenuHits}, KNOWN_DEBT total = ${totalKnownDebt}`);
  assert.ok(files.length > 0, 'Expected CSS files (vacuous-pass guard)');
  assert.equal(megaMenuHits, 0, 'Expected 0 auto-fit stretch hits in component--mega-menu.css');
  assert.deepEqual(regressions, []);
});
