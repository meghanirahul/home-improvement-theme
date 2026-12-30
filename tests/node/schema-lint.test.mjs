/**
 * schema-lint.test.mjs - validates {% schema %} JSON across sections/*.liquid.
 * Enforces: valid JSON, unique setting ids per scope, t: keys present in
 * locales/en.default.schema.json for label/info/content/name, select option labels,
 * defaults on range/select/checkbox, label <= 40 chars, info <= 120 chars,
 * and no technical words (px, rem, css, flex, grid, json, liquid, id) in label/info.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SECTIONS_DIR = path.join(ROOT, 'sections');
const LOCALE_PATH = path.join(ROOT, 'locales/en.default.schema.json');

const TECH_RE = /\b(px|rem|css|flex|grid|json|liquid|id)\b/i;
const UK_RE = /\b(colour|colours|centre|centres|favour|favourite|behaviour|optimise|customise|organisation|grey)\b/i;
const HOMEPAGE_RE = /\bhomepage\b/i;

// Pre-existing violations outside sections/header.liquid (file -> count).
// Counts may only go DOWN (burn-down); header.liquid must stay at 0.
const KNOWN_DEBT = {
  'custom-liquid.liquid': 2,
  'dev-harness.liquid': 10,
};

function resolveLocale(dict, key) {
  if (typeof key !== 'string' || !key.startsWith('t:')) return null;
  const parts = key.slice(2).split('.');
  let cur = dict;
  for (const p of parts) {
    if (cur && typeof cur === 'object' && Object.prototype.hasOwnProperty.call(cur, p)) {
      cur = cur[p];
    } else {
      return null;
    }
  }
  return typeof cur === 'string' ? cur : String(cur);
}

function lintSection(file, localeDict) {
  const src = fs.readFileSync(path.join(SECTIONS_DIR, file), 'utf8');
  const m = src.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
  if (!m) return [];

  let schema;
  try {
    schema = JSON.parse(m[1]);
  } catch (err) {
    return [`invalid JSON: ${err.message}`];
  }

  const violations = [];

  function checkKey(val, kind, where) {
    if (typeof val !== 'string') {
      violations.push(`${where}: non-string ${kind}`);
      return;
    }
    if (!val.startsWith('t:')) {
      violations.push(`${where}: not a t: key ("${val}")`);
      return;
    }
    const resolved = resolveLocale(localeDict, val);
    if (resolved === null) {
      violations.push(`${where}: missing locale key "${val}"`);
      return;
    }
    if (kind === 'label' && resolved.length > 40) {
      violations.push(`${where}: label > 40 chars (${resolved.length}): "${resolved}"`);
    }
    if (kind === 'info' && resolved.length > 120) {
      violations.push(`${where}: info > 120 chars (${resolved.length}): "${resolved}"`);
    }
    if ((kind === 'label' || kind === 'info') && TECH_RE.test(resolved)) {
      violations.push(`${where}: technical word in ${kind}: "${resolved}"`);
    }
    if (['label', 'info', 'name', 'content', 'option'].includes(kind)) {
      if (resolved.includes('&')) {
        violations.push(`${where}: contains "&" in ${kind}: "${resolved}"`);
      }
      if (UK_RE.test(resolved)) {
        violations.push(`${where}: British spelling in ${kind}: "${resolved}"`);
      }
      if (HOMEPAGE_RE.test(resolved)) {
        violations.push(`${where}: use "home page" instead of "homepage" in ${kind}: "${resolved}"`);
      }
    }
  }

  function checkSettings(settings, scope) {
    if (!Array.isArray(settings)) return;
    const seenIds = new Set();
    for (const s of settings) {
      if (!s || typeof s !== 'object') {
        violations.push(`${scope}: invalid setting entry`);
        continue;
      }
      if (s.type === 'header' || s.type === 'paragraph') {
        checkKey(s.content, 'content', `${scope}.${s.type}`);
        continue;
      }
      if (!s.id || typeof s.id !== 'string') {
        violations.push(`${scope}: setting missing id (type=${s.type})`);
      } else if (seenIds.has(s.id)) {
        violations.push(`${scope}: duplicate setting id "${s.id}"`);
      } else {
        seenIds.add(s.id);
      }

      const where = `${scope}.${s.id || s.type}`;
      if ('label' in s) checkKey(s.label, 'label', `${where}.label`);
      if ('info' in s) checkKey(s.info, 'info', `${where}.info`);

      if (s.type === 'select') {
        const opts = Array.isArray(s.options) ? s.options : [];
        for (const opt of opts) {
          if (!opt || typeof opt.label !== 'string' || !opt.label) {
            violations.push(`${where}: select option "${opt?.value}" missing label`);
          } else {
            checkKey(opt.label, 'option', `${where}.option(${opt.value})`);
          }
        }
      }

      if (['range', 'select', 'checkbox'].includes(s.type) && !Object.prototype.hasOwnProperty.call(s, 'default')) {
        violations.push(`${where}: ${s.type} setting missing default`);
      }
    }
  }

  if ('name' in schema) checkKey(schema.name, 'name', 'section.name');
  checkSettings(schema.settings, 'section');

  for (const b of Array.isArray(schema.blocks) ? schema.blocks : []) {
    const scope = `block(${b.type})`;
    if ('name' in b) checkKey(b.name, 'name', `${scope}.name`);
    checkSettings(b.settings, scope);
  }

  for (const p of Array.isArray(schema.presets) ? schema.presets : []) {
    if ('name' in p) checkKey(p.name, 'name', 'preset.name');
  }

  return violations;
}

test('sections/*.liquid schemas pass lint without exceeding KNOWN_DEBT (header.liquid = 0)', () => {
  const localeDict = JSON.parse(fs.readFileSync(LOCALE_PATH, 'utf8'));
  const files = fs
    .readdirSync(SECTIONS_DIR)
    .filter((f) => f.endsWith('.liquid'))
    .sort();

  let totalViolations = 0;
  let totalKnownDebt = 0;
  const regressions = [];

  for (const file of files) {
    const violations = lintSection(file, localeDict);
    const allowed = file === 'header.liquid' ? 0 : (KNOWN_DEBT[file] || 0);
    totalViolations += violations.length;
    totalKnownDebt += allowed;

    if (violations.length > 0) {
      console.log(`schema-lint: ${file}: ${violations.length} violation(s) (allowed ${allowed})`);
      for (const v of violations) console.log(`  - ${v}`);
    }

    if (violations.length > allowed) {
      regressions.push(`${file}: ${violations.length} > allowed ${allowed}`);
    }
  }

  console.log(`schema-lint: ${files.length} sections scanned, ${totalViolations} total violation(s), KNOWN_DEBT total = ${totalKnownDebt}`);
  assert.ok(files.length > 0, 'Expected section files (vacuous-pass guard)');
  assert.deepEqual(regressions, []);
});

test('R19: global settings_schema has theme_info, favicon, clean copy, and header/footer link_list defaults', () => {
  const globalSchema = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/settings_schema.json'), 'utf8'));
  const localeDict = JSON.parse(fs.readFileSync(LOCALE_PATH, 'utf8'));
  assert.ok(globalSchema.some((g) => g.name === 'theme_info'), 'missing theme_info');
  const hasFavicon = globalSchema.some(
    (g) => Array.isArray(g.settings) && g.settings.some((s) => s.id === 'favicon')
  );
  assert.ok(hasFavicon, 'missing favicon setting');

  const copyIssues = [];
  function walkDict(obj, prefix = '') {
    for (const [k, v] of Object.entries(obj || {})) {
      const key = prefix ? `${prefix}.${k}` : k;
      if (typeof v === 'string') {
        if (v.includes('&')) copyIssues.push(`${key}: contains "&" ("${v}")`);
        if (UK_RE.test(v)) copyIssues.push(`${key}: British spelling ("${v}")`);
        if (HOMEPAGE_RE.test(v)) copyIssues.push(`${key}: use "home page" ("${v}")`);
      } else if (v && typeof v === 'object') {
        walkDict(v, key);
      }
    }
  }
  walkDict(localeDict);
  assert.deepEqual(copyIssues, []);

  const headerSrc = fs.readFileSync(path.join(SECTIONS_DIR, 'header.liquid'), 'utf8');
  const footerSrc = fs.readFileSync(path.join(SECTIONS_DIR, 'footer.liquid'), 'utf8');
  assert.match(headerSrc, /"id":\s*"menu",\s*"default":\s*"main-menu"/);
  assert.match(footerSrc, /"id":\s*"menu",\s*"default":\s*"footer"/);
});
