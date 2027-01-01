import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

const LIQUID_DIRS = ['layout', 'sections', 'snippets'];
const ASSET_URL_RE = /(?:href|src)\s*=\s*["']https?:\/\/[^"']*(?:cdn\.shopify\.com|shopifycloud|\.(?:css|js|woff2?|png|jpe?g|webp|svg|gif)(?:\?[^"']*)?)["']/gi;

test('L04: no hard-coded http(s) asset URLs in Liquid templates', () => {
  const offenders = [];
  for (const dir of LIQUID_DIRS) {
    const abs = path.join(ROOT, dir);
    if (!fs.existsSync(abs)) continue;
    for (const file of fs.readdirSync(abs)) {
      if (!file.endsWith('.liquid')) continue;
      const src = fs.readFileSync(path.join(abs, file), 'utf8');
      const lines = src.split(/\r?\n/);
      lines.forEach((line, idx) => {
        if (ASSET_URL_RE.test(line)) {
          offenders.push(`${dir}/${file}:${idx + 1}: ${line.trim()}`);
        }
        ASSET_URL_RE.lastIndex = 0;
      });
    }
  }
  assert.deepEqual(offenders, [], `Found hard-coded http(s) asset URLs:\n${offenders.join('\n')}`);
});
