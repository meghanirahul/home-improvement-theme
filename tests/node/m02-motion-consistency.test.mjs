import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M02: dialog, drawer, toast, and product card use consistent motion tokens and respect reduced motion', () => {
  for (const f of [
    'assets/component--dialog.css',
    'assets/component--drawer.css',
    'assets/component--toast.css',
    'assets/component--product-card.css',
  ]) {
    const css = read(f);
    assert.match(css, /--motion-duration-(short|medium)/, `${f} missing motion duration token`);
    assert.match(css, /prefers-reduced-motion/, `${f} missing reduced-motion guard`);
  }
});
