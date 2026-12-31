import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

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

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function readAllCode(dirs, exts) {
  return walkFiles(dirs, exts)
    .map((f) => fs.readFileSync(f, 'utf8'))
    .join('\n');
}

function stripSchema(src) {
  return src.replace(/\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/g, '');
}

test('C05: every theme setting id in config/settings_schema.json is read in Liquid', () => {
  const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/settings_schema.json'), 'utf8'));
  const code = walkFiles(['layout', 'sections', 'snippets'], ['.liquid'])
    .map((f) => stripSchema(fs.readFileSync(f, 'utf8')))
    .join('\n');

  const unused = [];
  for (const group of schema) {
    if (!Array.isArray(group.settings)) continue;
    for (const s of group.settings) {
      if (!s || !s.id) continue;
      const re = new RegExp(`settings\\.${escapeRegExp(s.id)}\\b|settings\\[['"]${escapeRegExp(s.id)}['"]\\]`);
      if (!re.test(code)) unused.push(s.id);
    }
  }

  assert.deepEqual(unused, [], `Unused theme settings: ${unused.join(', ')}`);
});

function readWithSnippets(filePath, seen = new Set()) {
  if (seen.has(filePath) || !fs.existsSync(filePath)) return '';
  seen.add(filePath);
  const body = stripSchema(fs.readFileSync(filePath, 'utf8'));
  let combined = body;
  for (const m of body.matchAll(/\{%-?\s*(?:render|include)\s+['"]([a-zA-Z0-9_-]+)['"]/g)) {
    const snip = path.join(ROOT, 'snippets', `${m[1]}.liquid`);
    combined += '\n' + readWithSnippets(snip, seen);
  }
  return combined;
}

test('C05: every section and block setting id is read inside its section Liquid or rendered snippets', () => {
  const sectionsDir = path.join(ROOT, 'sections');
  const files = fs.readdirSync(sectionsDir).filter((f) => f.endsWith('.liquid')).sort();
  const unused = [];

  for (const file of files) {
    const full = path.join(sectionsDir, file);
    const raw = fs.readFileSync(full, 'utf8');
    const m = raw.match(/\{%-?\s*schema\s*-?%\}([\s\S]*?)\{%-?\s*endschema\s*-?%\}/);
    if (!m) continue;
    const body = readWithSnippets(full);
    const schema = JSON.parse(m[1]);

    for (const s of schema.settings || []) {
      if (!s || !s.id) continue;
      const re = new RegExp(`settings\\.${escapeRegExp(s.id)}\\b|settings\\[['"]${escapeRegExp(s.id)}['"]\\]`);
      if (!re.test(body)) unused.push(`${file}: section.${s.id}`);
    }

    for (const b of schema.blocks || []) {
      for (const s of b.settings || []) {
        if (!s || !s.id) continue;
        const re = new RegExp(`\\.settings\\.${escapeRegExp(s.id)}\\b|\\.settings\\[['"]${escapeRegExp(s.id)}['"]\\]`);
        if (!re.test(body)) unused.push(`${file}: block(${b.type}).${s.id}`);
      }
    }
  }

  assert.deepEqual(unused, [], `Unused section/block settings:\n${unused.join('\n')}`);
});
