/**
 * module-graph.test.mjs - static ES module graph verifier for assets/*.js (excluding dev--*).
 * Checks that every relative import (static or dynamic) resolves to an existing file
 * (ignoring ?query) and that every imported named/default binding is exported by the target.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const ASSETS_DIR = path.join(ROOT, 'assets');
const THEME_LIQUID_PATH = path.join(ROOT, 'layout/theme.liquid');

// Known pre-existing module-identity offenders (file:line -> specifier).
// dev--harness.js is guarded; update these when dev--harness.js is next edited.
const KNOWN_DEBT = new Map([
  ['dev--harness.js:36', './core--storage.js'],
  ['dev--harness.js:37', './core--privacy.js'],
]);

function parseImportMap(liquidSrc) {
  const m = liquidSrc.match(/<script\s+type=["']importmap["']>([\s\S]*?)<\/script>/i);
  assert.ok(m, 'layout/theme.liquid must define a <script type="importmap">');
  const map = new Map();
  const rawEntries = [...m[1].matchAll(/"([^"]+)"\s*:\s*"([^"]+)"/g)].filter(
    (entry) => entry[1] !== 'imports',
  );
  assert.ok(rawEntries.length > 0, 'importmap must contain at least one entry');
  const assetUrlRe = /^\{\{\s*'([^']+)'\s*\|\s*asset_url\s*\}\}$/;
  const badValues = [];
  for (const [, key, value] of rawEntries) {
    const valMatch = value.match(assetUrlRe);
    if (!valMatch) {
      badValues.push(`importmap: "${key}" value does not use asset_url: "${value}"`);
      continue;
    }
    map.set(key, valMatch[1]);
  }
  assert.deepEqual(badValues, [], `Invalid importmap entries: ${badValues.join('; ')}`);
  assert.ok(map.size > 0, 'importmap must contain at least one @ironwood/* mapping');
  return map;
}

function stripCommentsPreserveLines(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ''))
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function lineAt(src, index) {
  let line = 1;
  for (let i = 0; i < index; i += 1) {
    if (src.charCodeAt(i) === 10) line += 1;
  }
  return line;
}

function parseImports(src) {
  const clean = stripCommentsPreserveLines(src);
  const imports = [];

  // Static imports: import ... from 'spec'; or import 'spec';
  const staticRe = /\bimport\s+(?:([\s\S]*?)\s+from\s+)?['"]([^'"]+)['"]/g;
  for (const m of clean.matchAll(staticRe)) {
    const clause = (m[1] || '').trim();
    const spec = m[2];
    const names = [];
    let needsDefault = false;

    if (clause) {
      // Namespace import: * as ns (does not require named list check)
      const braceMatch = clause.match(/\{([\s\S]*?)\}/);
      if (braceMatch) {
        const inner = braceMatch[1];
        for (const part of inner.split(',')) {
          const item = part.trim();
          if (!item) continue;
          const orig = item.split(/\s+as\s+/)[0].trim();
          if (orig) names.push(orig);
        }
      }
      const beforeBrace = clause.replace(/\{[\s\S]*?\}/, '').replace(/,\s*$/, '').trim();
      if (beforeBrace && !beforeBrace.startsWith('*')) {
        needsDefault = true;
      }
    }

    imports.push({ kind: 'static', spec, names, needsDefault, line: lineAt(clean, m.index) });
  }

  // Dynamic imports: import('spec')
  const dynRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const m of clean.matchAll(dynRe)) {
    imports.push({ kind: 'dynamic', spec: m[1], names: [], needsDefault: false, line: lineAt(clean, m.index) });
  }

  // Re-exports: export ... from 'spec';
  const exportFromRe = /\bexport\s+(?:\*(?:\s+as\s+[A-Za-z_$][\w$]*)?|\{[\s\S]*?\})\s+from\s+['"]([^'"]+)['"]/g;
  for (const m of clean.matchAll(exportFromRe)) {
    imports.push({ kind: 'export-from', spec: m[1], names: [], needsDefault: false, line: lineAt(clean, m.index) });
  }

  return imports.sort((a, b) => a.line - b.line);
}

function parseExports(src) {
  const clean = stripCommentsPreserveLines(src);
  const names = new Set();
  let hasDefault = false;

  if (/\bexport\s+default\b/.test(clean)) hasDefault = true;

  for (const m of clean.matchAll(/\bexport\s+(?:async\s+)?(?:function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }

  for (const m of clean.matchAll(/\bexport\s*\{([\s\S]*?)\}/g)) {
    for (const part of m[1].split(',')) {
      const item = part.trim();
      if (!item) continue;
      const pieces = item.split(/\s+as\s+/);
      const exported = (pieces[1] || pieces[0]).trim();
      if (exported === 'default') hasDefault = true;
      else if (exported) names.add(exported);
    }
  }

  return { names, hasDefault };
}

test('assets/*.js (excluding dev--*) module graph and importmap are valid', () => {
  const importMap = parseImportMap(fs.readFileSync(THEME_LIQUID_PATH, 'utf8'));
  const mappedFiles = new Map();
  const findings = [];

  for (const [spec, fileName] of importMap.entries()) {
    mappedFiles.set(fileName, spec);
    const target = path.join(ASSETS_DIR, fileName);
    if (!fs.existsSync(target)) {
      findings.push(`importmap: "${spec}" maps to missing asset "${fileName}"`);
    }
  }

  const allFiles = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith('.js'))
    .sort();
  const prodFiles = allFiles.filter((f) => !f.startsWith('dev--'));

  const exportCache = new Map();
  const edges = [];
  const seenDebt = new Set();
  let checkedEdges = 0;

  function getExports(filePath) {
    if (!exportCache.has(filePath)) {
      exportCache.set(filePath, parseExports(fs.readFileSync(filePath, 'utf8')));
    }
    return exportCache.get(filePath);
  }

  // Module identity check across ALL assets/*.js (including dev--*)
  for (const file of allFiles) {
    const abs = path.join(ASSETS_DIR, file);
    const imports = parseImports(fs.readFileSync(abs, 'utf8'));

    for (const imp of imports) {
      if (imp.spec.startsWith('./') || imp.spec.startsWith('../')) {
        const noQuery = imp.spec.split('?')[0].split('#')[0];
        const targetBase = path.basename(path.resolve(path.dirname(abs), noQuery));
        if (mappedFiles.has(targetBase)) {
          const debtKey = `${file}:${imp.line}`;
          if (KNOWN_DEBT.get(debtKey) === imp.spec) {
            seenDebt.add(debtKey);
          } else {
            findings.push(
              `${debtKey}: relative import "${imp.spec}" duplicates mapped module "${mappedFiles.get(targetBase)}"`,
            );
          }
        }
      }
      if (!file.startsWith('dev--')) {
        edges.push(`${file} -> ${imp.spec}`);
      }
    }
  }

  for (const [debtKey, spec] of KNOWN_DEBT.entries()) {
    if (!seenDebt.has(debtKey)) {
      findings.push(`stale KNOWN_DEBT: ${debtKey} -> "${spec}" no longer occurs`);
    }
  }

  const isBareRequired = (file) =>
    file === 'theme.js' || file.startsWith('core--') || file.startsWith('component--');

  for (const file of prodFiles) {
    const abs = path.join(ASSETS_DIR, file);
    const imports = parseImports(fs.readFileSync(abs, 'utf8'));

    for (const imp of imports) {
      let resolved = null;

      if (imp.spec.startsWith('./') || imp.spec.startsWith('../')) {
        if (isBareRequired(file)) {
          findings.push(
            `${file}:${imp.line}: relative ${imp.kind} import "${imp.spec}" is forbidden in core--*/component--*/theme.js`,
          );
        }
        const noQuery = imp.spec.split('?')[0].split('#')[0];
        resolved = path.resolve(path.dirname(abs), noQuery);
      } else if (imp.spec.startsWith('@ironwood/')) {
        const mapped = importMap.get(imp.spec);
        if (!mapped) {
          findings.push(`${file}: unmapped bare import "${imp.spec}"`);
          continue;
        }
        resolved = path.join(ASSETS_DIR, mapped);
      } else {
        continue;
      }

      checkedEdges += 1;

      if (!fs.existsSync(resolved)) {
        findings.push(`${file}: missing target for ${imp.kind} import "${imp.spec}"`);
        continue;
      }

      const ex = getExports(resolved);
      if (imp.needsDefault && !ex.hasDefault) {
        findings.push(`${file}: "${imp.spec}" does not export default`);
      }
      for (const name of imp.names) {
        if (!ex.names.has(name)) {
          findings.push(`${file}: "${imp.spec}" does not export "${name}"`);
        }
      }
    }
  }

  console.log(
    `module-graph: ${prodFiles.length} prod files (${allFiles.length} total incl. dev--*), ${importMap.size} importmap entries, ${checkedEdges} prod edges checked, ${seenDebt.size} KNOWN_DEBT, ${findings.length} finding(s)`,
  );
  for (const edge of edges) console.log(`  EDGE: ${edge}`);
  for (const f of findings) console.log(`  FINDING: ${f}`);

  assert.ok(checkedEdges > 0, 'Expected at least one import edge (vacuous-pass guard)');
  assert.deepEqual(findings, []);
});
