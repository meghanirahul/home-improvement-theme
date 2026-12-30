import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function listLiquidFiles(dir) {
  const full = path.join(ROOT, dir);
  if (!fs.existsSync(full)) return [];
  return fs
    .readdirSync(full)
    .filter((name) => name.endsWith('.liquid'))
    .map((name) => path.join(dir, name));
}

test('A2: no Liquid file pipes | t into | escape (use | escape_once to prevent double escaping)', () => {
  const files = [
    ...listLiquidFiles('sections'),
    ...listLiquidFiles('snippets'),
    ...listLiquidFiles('layout'),
  ];
  const bad = [];
  const pattern = /\|\s*t\b[^}]*\|\s*escape\b(?!_once)/;

  for (const rel of files) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    const lines = content.split(/\r?\n/);
    lines.forEach((line, idx) => {
      if (pattern.test(line)) {
        bad.push(`${rel}:${idx + 1}: ${line.trim()}`);
      }
    });
  }

  assert.deepEqual(bad, [], `Found | t ... | escape (use | escape_once):\n${bad.join('\n')}`);
});

test('A2: the 6 patched files use | t ... | escape_once', () => {
  const expected = [
    'sections/cart-drawer.liquid',
    'sections/header.liquid',
    'sections/main-cart.liquid',
    'snippets/cart-line.liquid',
    'snippets/product-block.liquid',
    'snippets/product-card.liquid',
  ];
  for (const rel of expected) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.match(content, /\|\s*t\b[^}]*\|\s*escape_once\b/, `${rel} should use | escape_once`);
  }
});
