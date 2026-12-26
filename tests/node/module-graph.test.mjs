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

function parseImportMap(liquidSrc) {
  const m = liquidSrc.match(/<script\s+type=["']importmap["']>([\s\S]*?)<\/script>/i);
  assert.ok(m, 'layout/theme.liquid must define a <script type="importmap">');
  const map = new Map();
  for (const entry of m[1].matchAll(/"(@ironwood\/[^"]+)"\s*:\s*"\{\{\s*'([^']+)'\s*\|\s*asset_url\s*\}\}"/g)) {
    map.set(entry[1], entry[2]);
  }
  assert.ok(map.size > 0, 'importmap must contain at least one @ironwood/* mapping');
  return map;
}

function stripComments(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/.*$/gm, '$1');
}

function parseImports(src) {
  const clean = stripComments(src);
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

    imports.push({ kind: 'static', spec, names, needsDefault });
  }

  // Dynamic imports: import('spec')
  const dynRe = /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g;
  for (const m of clean.matchAll(dynRe)) {
    imports.push({ kind: 'dynamic', spec: m[1], names: [], needsDefault: false });
  }

  return imports;
}

function parseExports(src) {
  const clean = stripComments(src);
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
  const findings = [];

  for (const [spec, fileName] of importMap.entries()) {
    const target = path.join(ASSETS_DIR, fileName);
    if (!fs.existsSync(target)) {
      findings.push(`importmap: "${spec}" maps to missing asset "${fileName}"`);
    }
  }

  const files = fs
    .readdirSync(ASSETS_DIR)
    .filter((f) => f.endsWith('.js') && !f.startsWith('dev--'))
    .sort();

  const exportCache = new Map();
  let checkedEdges = 0;

  function getExports(filePath) {
    if (!exportCache.has(filePath)) {
      exportCache.set(filePath, parseExports(fs.readFileSync(filePath, 'utf8')));
    }
    return exportCache.get(filePath);
  }

  for (const file of files) {
    const abs = path.join(ASSETS_DIR, file);
    const imports = parseImports(fs.readFileSync(abs, 'utf8'));

    for (const imp of imports) {
      let resolved = null;

      if (imp.spec.startsWith('./') || imp.spec.startsWith('../')) {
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

  console.log(`module-graph: ${files.length} files scanned, ${importMap.size} importmap entries, ${checkedEdges} edges checked, ${findings.length} finding(s)`);
  for (const f of findings) console.log(`  FINDING: ${f}`);

  assert.ok(checkedEdges > 0, 'Expected at least one import edge (vacuous-pass guard)');
  assert.deepEqual(findings, []);
});
