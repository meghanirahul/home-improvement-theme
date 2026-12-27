import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BLOCK_OR_PARTIAL_RE = /\{%-?\s*(block|partial)\b/;

function listFiles(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  const results = [];
  for (const entry of fs.readdirSync(full, { withFileTypes: true })) {
    const entryPath = path.join(full, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFiles(path.relative(ROOT, entryPath)));
    } else if (entry.isFile()) {
      results.push(entryPath);
    }
  }
  return results;
}

test('no Skeleton v2 {% block %} or {% partial %} tags in layout/sections/snippets/templates', () => {
  const dirs = ['layout', 'sections', 'snippets', 'templates'];
  const violations = [];
  for (const dir of dirs) {
    for (const file of listFiles(dir)) {
      if (!file.endsWith('.liquid')) continue;
      const content = fs.readFileSync(file, 'utf8');
      const lines = content.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (BLOCK_OR_PARTIAL_RE.test(line)) {
          violations.push(`${path.relative(ROOT, file)}:${idx + 1}: ${line.trim()}`);
        }
      });
    }
  }
  assert.deepEqual(violations, [], `Found forbidden block/partial tags:\n${violations.join('\n')}`);
});

test('templates/password.json uses layout "password" and templates/password.liquid is absent', () => {
  const jsonPath = path.join(ROOT, 'templates', 'password.json');
  const liquidPath = path.join(ROOT, 'templates', 'password.liquid');
  assert.equal(fs.existsSync(liquidPath), false, 'templates/password.liquid must be deleted');
  assert.equal(fs.existsSync(jsonPath), true, 'templates/password.json must exist');
  const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  assert.equal(data.layout, 'password');
});

test('templates/gift_card.liquid contains pass_url, qr_identifier, and format_code', () => {
  const gcPath = path.join(ROOT, 'templates', 'gift_card.liquid');
  assert.equal(fs.existsSync(gcPath), true, 'templates/gift_card.liquid must exist');
  const content = fs.readFileSync(gcPath, 'utf8');
  assert.match(content, /\bpass_url\b/);
  assert.match(content, /\bqr_identifier\b/);
  assert.match(content, /\bformat_code\b/);
});

test('mandatory JSON templates and gift_card.liquid exist', () => {
  const requiredJson = [
    '404',
    'article',
    'blog',
    'cart',
    'collection',
    'index',
    'list-collections',
    'page',
    'password',
    'product',
    'search',
  ];
  const missing = [];
  for (const name of requiredJson) {
    const p = path.join(ROOT, 'templates', `${name}.json`);
    if (!fs.existsSync(p)) missing.push(`templates/${name}.json`);
  }
  if (!fs.existsSync(path.join(ROOT, 'templates', 'gift_card.liquid'))) {
    missing.push('templates/gift_card.liquid');
  }
  assert.deepEqual(missing, [], `Missing required templates: ${missing.join(', ')}`);

  const contactPath = path.join(ROOT, 'templates', 'page.contact.json');
  if (!fs.existsSync(contactPath)) {
    console.log('template-contract: KNOWN_MISSING templates/page.contact.json (P7-contact)');
  } else {
    console.log('template-contract: templates/page.contact.json present');
  }
});
