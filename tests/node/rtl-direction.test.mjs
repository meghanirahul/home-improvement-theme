/**
 * rtl-direction.test.mjs - verifies snippets/text-direction.liquid RTL
 * language list and layout/theme.liquid <html dir="..."> wiring.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SNIPPET_PATH = path.join(ROOT, 'snippets/text-direction.liquid');
const THEME_PATH = path.join(ROOT, 'layout/theme.liquid');

test('text-direction snippet RTL list is valid and wired onto <html dir>', () => {
  const snippet = fs.readFileSync(SNIPPET_PATH, 'utf8');
  const theme = fs.readFileSync(THEME_PATH, 'utf8');

  const listMatch = snippet.match(/assign\s+rtl_languages\s*=\s*'([^']+)'\s*\|\s*split:\s*','/);
  assert.ok(listMatch, 'Expected rtl_languages CSV split in snippets/text-direction.liquid');

  const langs = listMatch[1].split(',').map((s) => s.trim()).filter(Boolean);
  const unique = new Set(langs);
  assert.equal(unique.size, langs.length, `Duplicate entries in rtl_languages: ${langs.join(',')}`);

  for (const required of ['ar', 'he', 'fa', 'ur']) {
    assert.ok(unique.has(required), `Expected RTL list to include "${required}"`);
  }
  for (const excluded of ['en', 'hi', 'gu', 'fr', 'de']) {
    assert.ok(!unique.has(excluded), `Expected RTL list to exclude "${excluded}"`);
  }

  assert.match(snippet, /split:\s*'-'\s*\|\s*first/, 'Expected primary subtag extraction via split on "-"');
  assert.match(snippet, /echo\s+'rtl'/, 'Expected rtl output branch');
  assert.match(snippet, /echo\s+'ltr'/, 'Expected ltr output branch');

  assert.match(theme, /render\s+'text-direction'/, 'layout/theme.liquid must render text-direction');
  assert.match(theme, /<html[^>]*\bdir="\{\{\s*text_dir\s*\|\s*strip\s*\}\}"/, 'layout/theme.liquid <html> must carry dir="{{ text_dir | strip }}"');
});
