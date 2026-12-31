import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const PLURAL_KEYS = new Set(['zero', 'one', 'two', 'few', 'many', 'other']);
const ALLOWLIST_EN = new Set([]);
const ALLOWLIST_SCHEMA = new Set([]);

function isPluralObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const keys = Object.keys(val);
  return keys.length > 0 && keys.every((k) => PLURAL_KEYS.has(k) && typeof val[k] === 'string');
}

function walkFiles(dirs, exts) {
  const out = [];
  for (const d of dirs) {
    const full = path.join(ROOT, d);
    if (!fs.existsSync(full)) continue;
    for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
      const p = path.join(full, entry.name);
      if (entry.isDirectory()) out.push(...walkFiles([path.relative(ROOT, p)], exts));
      else if (exts.some((e) => entry.name.endsWith(e))) out.push(p);
    }
  }
  return out;
}

function flattenLogical(obj, prefix = '') {
  const keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (isPluralObject(v)) keys.push(key);
    else if (v && typeof v === 'object' && !Array.isArray(v)) keys.push(...flattenLogical(v, key));
    else keys.push(key);
  }
  return keys;
}

test('C04: no unused storefront locale keys and en/hi/ar key parity holds', () => {
  const srcFiles = walkFiles(['layout', 'sections', 'snippets', 'assets', 'templates', 'config'], ['.liquid', '.js', '.json']);
  const corpus = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/en.default.json'), 'utf8'));
  const hi = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/hi.json'), 'utf8'));
  const ar = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/ar.json'), 'utf8'));

  const enKeys = flattenLogical(en);
  const hiKeys = new Set(flattenLogical(hi));
  const arKeys = new Set(flattenLogical(ar));

  const unused = enKeys.filter((k) => !ALLOWLIST_EN.has(k) && !corpus.includes(k));
  const extraHi = [...hiKeys].filter((k) => !enKeys.includes(k));
  const extraAr = [...arKeys].filter((k) => !enKeys.includes(k));
  const missingHi = enKeys.filter((k) => !hiKeys.has(k));
  const missingAr = enKeys.filter((k) => !arKeys.has(k));

  assert.deepEqual(unused, [], `Unused en.default.json keys: ${unused.join(', ')}`);
  assert.deepEqual(missingHi, [], `Missing hi.json keys: ${missingHi.join(', ')}`);
  assert.deepEqual(missingAr, [], `Missing ar.json keys: ${missingAr.join(', ')}`);
  assert.deepEqual(extraHi, [], `Extra hi.json keys: ${extraHi.join(', ')}`);
  assert.deepEqual(extraAr, [], `Extra ar.json keys: ${extraAr.join(', ')}`);
});

test('C04: no unused schema locale keys in locales/en.default.schema.json', () => {
  const srcFiles = walkFiles(['layout', 'sections', 'snippets', 'config'], ['.liquid', '.json']);
  const corpus = srcFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n');

  const sch = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/en.default.schema.json'), 'utf8'));
  const schKeys = flattenLogical(sch);
  const unused = schKeys.filter((k) => !ALLOWLIST_SCHEMA.has(k) && !corpus.includes(`t:${k}`));

  assert.deepEqual(unused, [], `Unused en.default.schema.json keys: ${unused.join(', ')}`);
});
