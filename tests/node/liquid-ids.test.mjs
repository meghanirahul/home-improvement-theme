/**
 * liquid-ids.test.mjs - verifies snippets/localization-form.liquid derives
 * every id/for/aria-* ID reference from id_prefix (no literal Footer* IDs),
 * and that sections/utility-bar.liquid passes a distinct id_prefix.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SNIPPET_PATH = path.join(ROOT, 'snippets/localization-form.liquid');
const UTILITY_BAR_PATH = path.join(ROOT, 'sections/utility-bar.liquid');

test('localization-form derives all IDs from id_prefix and utility-bar uses a distinct prefix', () => {
  const snippet = fs.readFileSync(SNIPPET_PATH, 'utf8');
  const utilityBar = fs.readFileSync(UTILITY_BAR_PATH, 'utf8');

  // LiquidDoc declares id_prefix and defaults blank -> 'Footer'.
  assert.match(snippet, /@param\s+\{string\}\s+\[id_prefix\]/, 'Expected @param {string} [id_prefix] in LiquidDoc');
  assert.match(snippet, /assign\s+id_prefix\s*=\s*id_prefix\s*\|\s*strip\s*\|\s*default:\s*'Footer'/, 'Expected blank id_prefix to default to Footer');

  // No literal Footer-prefixed id, for, or aria-* reference may remain.
  const literalFooterIdRe = /\b(?:id|for|aria-labelledby|aria-controls|aria-describedby)\s*[:=]\s*['"]Footer[A-Za-z0-9_-]*['"]/gi;
  const badHits = snippet.match(literalFooterIdRe) || [];
  assert.deepEqual(badHits, [], `Found literal Footer-prefixed ID(s): ${badHits.join(', ')}`);

  // Vacuous-pass guard: verify all derived ID vars come from id_prefix and are wired into forms/summaries/panels.
  const derivedVars = [...snippet.matchAll(/assign\s+(\w+_id)\s*=\s*id_prefix\s*\|\s*append:/g)].map((m) => m[1]);
  assert.equal(derivedVars.length, 6, `Expected 6 id_prefix-derived ID vars, found ${derivedVars.length}: ${derivedVars.join(', ')}`);

  const formIds = [...snippet.matchAll(/form\s+'localization'\s*,\s*id:\s*(\w+_id)/g)].map((m) => m[1]);
  const labelledByIds = [...snippet.matchAll(/\baria-labelledby="\{\{\s*(\w+_id)\s*\}\}"/g)].map((m) => m[1]);
  const elIds = [...snippet.matchAll(/\bid="\{\{\s*(\w+_id)\s*\}\}"/g)].map((m) => m[1]);

  assert.equal(formIds.length, 2, 'Expected 2 localization forms using derived ID vars');
  assert.equal(labelledByIds.length, 2, 'Expected 2 panel aria-labelledby attrs using derived ID vars');
  assert.equal(elIds.length, 4, 'Expected 4 element id attrs (2 summaries + 2 panels) using derived ID vars');

  for (const idVar of [...formIds, ...labelledByIds, ...elIds]) {
    assert.ok(derivedVars.includes(idVar), `ID var "${idVar}" is not derived from id_prefix`);
  }

  // Utility bar must pass a non-blank id_prefix different from Footer.
  const utilityRender = utilityBar.match(/render\s+'localization-form'([\s\S]*?)-?%\}/);
  assert.ok(utilityRender, 'sections/utility-bar.liquid must render localization-form');
  const prefixMatch = utilityRender[1].match(/\bid_prefix\s*:\s*['"]([^'"]+)['"]/);
  assert.ok(prefixMatch, 'sections/utility-bar.liquid must pass id_prefix to localization-form');
  assert.notEqual(prefixMatch[1], 'Footer', 'sections/utility-bar.liquid id_prefix must differ from Footer');

  console.log(`liquid-ids: snippet derived=${derivedVars.length}, forms=${formIds.length}, labelledBy=${labelledByIds.length}, ids=${elIds.length}, utility id_prefix='${prefixMatch[1]}'`);
});

test('no section or snippet outputs a reserved shopify-section- id', () => {
  const dirs = ['sections', 'snippets'];
  const reservedIdRe = /\bid\s*=\s*["']shopify-section-/gi;
  const hits = [];

  for (const dir of dirs) {
    const fullDir = path.join(ROOT, dir);
    for (const entry of fs.readdirSync(fullDir)) {
      if (!entry.endsWith('.liquid')) continue;
      const content = fs.readFileSync(path.join(fullDir, entry), 'utf8');
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (reservedIdRe.test(line)) {
          hits.push(`${dir}/${entry}:${idx + 1}: ${line.trim()}`);
        }
        reservedIdRe.lastIndex = 0;
      });
    }
  }

  assert.deepEqual(hits, [], `Found reserved shopify-section- id(s):\n${hits.join('\n')}`);
});
