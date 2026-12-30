import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('H02: breadcrumbs snippet emits accessible nav and BreadcrumbList JSON-LD; wired on collection and product', () => {
  const bc = read('snippets/breadcrumbs.liquid');
  assert.match(bc, /aria-label=/);
  assert.match(bc, /aria-current="page"/);
  assert.match(bc, /"@type":\s*"BreadcrumbList"/);
  assert.match(read('sections/main-collection.liquid'), /"id":\s*"show_breadcrumbs",\s*"default":\s*true/);
  assert.match(read('sections/main-product.liquid'), /"id":\s*"show_breadcrumbs",\s*"default":\s*true/);
});
