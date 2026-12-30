import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const meta = fs.readFileSync(path.join(ROOT, 'snippets/meta-tags.liquid'), 'utf8');
const schema = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/settings_schema.json'), 'utf8'));

test('R14: meta-tags emits OG + Twitter tags with page_image and social settings have empty defaults', () => {
  assert.match(meta, /property="og:image"/);
  assert.match(meta, /property="og:image:secure_url"/);
  assert.match(meta, /name="twitter:card"/);
  assert.match(meta, /name="twitter:image"/);
  assert.match(meta, /page_image/);

  const socialGroup = schema.find((g) => Array.isArray(g.settings) && g.settings.some((s) => s.id === 'social_instagram_link'));
  assert.ok(socialGroup, 'social settings group must exist');
  for (const s of socialGroup.settings) {
    if (s.id && s.id.startsWith('social_')) {
      assert.equal(s.default || '', '', `${s.id} must have empty default`);
    }
  }
});
