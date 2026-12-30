import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

// Checks that new Stage 3/4 sections and core templates avoid raw hard-coded English text inside UI tags.
test('L01: no hard-coded customer-facing English text inside UI tags of sections and snippets', () => {
  const dirs = ['sections', 'snippets'];
  const findings = [];
  const skipFiles = new Set(['dev-harness.liquid']);

  for (const dir of dirs) {
    const full = path.join(ROOT, dir);
    for (const file of fs.readdirSync(full)) {
      if (!file.endsWith('.liquid') || skipFiles.has(file)) continue;
      const raw = fs.readFileSync(path.join(full, file), 'utf8');
      // Strip schema, comments, liquid tags, doc blocks, scripts, styles
      const stripped = raw
        .replace(/\{%-?\s*schema\s*-?%\}[\s\S]*?\{%-?\s*endschema\s*-?%\}/g, '')
        .replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, '')
        .replace(/\{%-?\s*doc\s*-?%\}[\s\S]*?\{%-?\s*enddoc\s*-?%\}/g, '')
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '');

      const tagRe = /<(button|h[1-6]|p|label)\b[^>]*>([^<]+)<\/\1>/gi;
      let m;
      while ((m = tagRe.exec(stripped)) !== null) {
        const inner = m[2]
          .replace(/\{\{[\s\S]*?\}\}/g, '')
          .replace(/\{%[\s\S]*?%\}/g, '')
          .replace(/&[a-z]+;|&#\d+;/gi, '')
          .replace(/[():.,!?•·+\-×/|\s]+/g, ' ')
          .trim();
        // Flag plain English words of length >= 3 outside Liquid output
        if (/[A-Za-z]{3,}/.test(inner)) {
          findings.push(`${dir}/${file}: <${m[1]}> "${inner}"`);
        }
      }
    }
  }

  console.log(`L01 scan findings: ${findings.length}`);
  for (const f of findings.slice(0, 20)) console.log(`  - ${f}`);
  assert.deepEqual(findings, []);
});
