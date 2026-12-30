import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('H01: header supports transparent_on_home with safe contrast and solid stuck state', () => {
  const header = read('sections/header.liquid');
  const css = read('assets/section--header.css');
  assert.match(header, /"id":\s*"transparent_on_home",\s*"default":\s*false/);
  assert.match(header, /header--transparent/);
  assert.match(header, /data-header-transparent/);
  assert.match(css, /\.header--transparent:not\(\.header--scrolled\)/);
  assert.match(css, /linear-gradient/);
});
