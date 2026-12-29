import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('A3: locales/en.default.schema.json contains no invented shipping or dollar offers', () => {
  const src = read('locales/en.default.schema.json');
  assert.doesNotMatch(src, /free shipping|orders over|\$\d+|\d+%\s*off/i);
  const schema = JSON.parse(src);
  assert.equal(schema.sections.announcement_bar.settings.text.default, 'Welcome to our store');
});

test('A3: section schemas contain no invented shipping or dollar offers', () => {
  const sectionsDir = path.join(ROOT, 'sections');
  for (const name of fs.readdirSync(sectionsDir)) {
    if (!name.endsWith('.liquid')) continue;
    const src = read(`sections/${name}`);
    const match = src.match(/\{%\s*schema\s*%\}([\s\S]*?)\{%\s*endschema\s*%\}/);
    if (!match) continue;
    assert.doesNotMatch(
      match[1],
      /free shipping|orders over|\$\d+|\d+%\s*off/i,
      `Invented offer found in sections/${name}`
    );
  }
});
