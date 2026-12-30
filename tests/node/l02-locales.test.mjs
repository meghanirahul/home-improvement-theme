import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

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
