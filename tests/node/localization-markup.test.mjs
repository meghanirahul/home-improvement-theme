/**
 * localization-markup.test.mjs - static checks on snippets/localization-form.liquid
 * and assets/component--localization-form.js (Batch 3J.4e).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SNIPPET_PATH = path.join(ROOT, 'snippets/localization-form.liquid');
const JS_PATH = path.join(ROOT, 'assets/component--localization-form.js');

test('localization-form snippet uses one-step details disclosure with submit buttons', () => {
  const raw = fs.readFileSync(SNIPPET_PATH, 'utf8');
  const snippet = raw
    .replace(/\{%-?\s*doc\s*-?%\}[\s\S]*?\{%-?\s*enddoc\s*-?%\}/g, '')
    .replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, '');

  assert.doesNotMatch(snippet, /<select\b/i, 'Snippet must not contain a <select> element');
  assert.match(snippet, /<details\b/i, 'Snippet must use <details> disclosures');

  assert.match(
    snippet,
    /<button[^>]*type="submit"[^>]*name="country_code"/s,
    'Country options must be <button type="submit" name="country_code">'
  );
  assert.match(
    snippet,
    /<button[^>]*type="submit"[^>]*name="language_code"/s,
    'Language options must be <button type="submit" name="language_code">'
  );

  // No literal Footer-prefixed IDs or aria references
  const literalFooterIdRe = /\b(?:id|for|aria-labelledby|aria-controls|aria-describedby)\s*[:=]\s*['"]Footer[A-Za-z0-9_-]*['"]/gi;
  assert.deepEqual(snippet.match(literalFooterIdRe) || [], [], 'Found literal Footer-prefixed ID');

  // id_prefix used to derive all IDs
  assert.match(snippet, /assign\s+\w+_id\s*=\s*id_prefix\s*\|\s*append:/, 'Expected id_prefix-derived IDs');

  // No Update button text or update_* locale keys
  assert.doesNotMatch(snippet, /\bupdate_country\b|\bupdate_language\b/i, 'Snippet must not reference update button locale keys');
  assert.doesNotMatch(snippet, /<button[^>]*>[^<]*\bupdate\b[^<]*<\/button>/is, 'Snippet must not render an Update button');
});

test('component--localization-form.js registers ironwood-localization once', () => {
  const js = fs.readFileSync(JS_PATH, 'utf8');
  const matches = js.match(/registerElement\(\s*['"]ironwood-localization['"]/g) || [];
  assert.equal(matches.length, 1, `Expected 1 registerElement('ironwood-localization') call, found ${matches.length}`);
  assert.doesNotMatch(js, /customElements\.define\(/, 'Must use registerElement guard, not customElements.define');
});
