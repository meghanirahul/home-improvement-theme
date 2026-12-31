import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

const AR_FORMS = ['zero', 'one', 'two', 'few', 'many', 'other'];
const PLURAL_GROUPS = ['zero', 'one', 'two', 'few', 'many', 'other'];

function isPluralObject(val) {
  if (!val || typeof val !== 'object' || Array.isArray(val)) return false;
  const keys = Object.keys(val);
  return keys.length > 0 && keys.every((k) => PLURAL_GROUPS.includes(k) && typeof val[k] === 'string');
}

function flattenKeys(obj, prefix = '', out = new Map()) {
  for (const [k, v] of Object.entries(obj || {})) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      flattenKeys(v, key, out);
    } else {
      out.set(key, String(v));
    }
  }
  return out;
}

test('L02: hi.json and ar.json contain every key from en.default.json and preserve {{ placeholders }}', () => {
  const en = flattenKeys(JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/en.default.json'), 'utf8')));
  for (const loc of ['hi.json', 'ar.json']) {
    const dict = flattenKeys(JSON.parse(fs.readFileSync(path.join(ROOT, `locales/${loc}`), 'utf8')));
    for (const [key, enVal] of en.entries()) {
      assert.ok(dict.has(key), `${loc} missing key: ${key}`);
      const vars = (enVal.match(/\{\{\s*[^}]+\s*\}\}/g) || []).sort();
      const targetVars = (dict.get(key).match(/\{\{\s*[^}]+\s*\}\}/g) || []).sort();
      assert.deepEqual(targetVars, vars, `${loc} placeholder mismatch on ${key}`);
    }
  }
});

test('P04: plural objects exist across locales and Arabic includes all 6 CLDR forms', () => {
  const enObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/en.default.json'), 'utf8'));
  const arObj = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/ar.json'), 'utf8'));
  let pluralCount = 0;

  function check(a, b, prefix = '') {
    for (const [k, v] of Object.entries(a)) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (isPluralObject(v)) {
        pluralCount += 1;
        const bv = b?.[k];
        assert.ok(isPluralObject(bv), `ar.json ${key} must be a plural object`);
        for (const form of AR_FORMS) {
          assert.equal(typeof bv[form], 'string', `ar.json ${key}.${form} missing`);
          assert.ok(bv[form].length > 0, `ar.json ${key}.${form} empty`);
        }
      } else if (v && typeof v === 'object' && !Array.isArray(v)) {
        check(v, b?.[k], key);
      }
    }
  }

  check(enObj, arObj);
  assert.ok(pluralCount >= 5, `Expected at least 5 plural objects, got ${pluralCount}`);
});
