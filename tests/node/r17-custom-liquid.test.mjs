import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('R17: custom-liquid has preset, and main-product + featured-product support custom_liquid and @app blocks', () => {
  assert.match(read('sections/custom-liquid.liquid'), /"presets"/);
  for (const file of ['sections/main-product.liquid', 'sections/featured-product.liquid']) {
    const src = read(file);
    assert.match(src, /"type":\s*"custom_liquid"/, `${file} missing custom_liquid block`);
    assert.match(src, /"type":\s*"@app"/, `${file} missing @app block`);
  }
});
