/**
 * css-stacking.test.mjs - static checks for localization panel stacking
 * elevation and viewport-bounded width (Batch 3K.5).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');

function readAsset(name) {
  return fs.readFileSync(path.join(ROOT, 'assets', name), 'utf8');
}

function readTokenZ(tokensCss, name) {
  const m = tokensCss.match(new RegExp(`${name}\\s*:\\s*(\\d+)`));
  assert.ok(m, `Missing token ${name} in assets/tokens.css`);
  return Number(m[1]);
}

const HOST_SECTIONS = [
  ['section--announcement-bar.css', '.section-announcement-bar'],
  ['section--utility-bar.css', '.section-utility-bar'],
  ['section--footer.css', '.section-footer'],
];

for (const [file, wrapperClass] of HOST_SECTIONS) {
  test(`${file}: elevates ${wrapperClass} while localization disclosure is open`, () => {
    const tokens = readAsset('tokens.css');
    const stickyZ = readTokenZ(tokens, '--z-sticky');
    const drawerZ = readTokenZ(tokens, '--z-drawer');
    const modalZ = readTokenZ(tokens, '--z-modal');
    const toastZ = readTokenZ(tokens, '--z-toast');

    const css = readAsset(file);
    const escaped = wrapperClass.replace('.', '\\.');
    const ruleRe = new RegExp(
      `${escaped}:has\\(\\s*ironwood-localization\\s+details\\[open\\]\\s*\\)\\s*\\{([^}]*)\\}`
    );
    const match = css.match(ruleRe);
    assert.ok(match, `${file} must contain ${wrapperClass}:has(ironwood-localization details[open])`);

    const body = match[1];
    assert.doesNotMatch(body, /!important/i, `${file} elevated rule must not use !important`);
    assert.match(body, /\bposition\s*:\s*relative\s*;/, `${file} elevated rule must set position: relative`);

    const zMatch = body.match(/\bz-index\s*:\s*var\(\s*(--z-[a-z-]+)\s*,\s*(\d+)\s*\)/);
    assert.ok(zMatch, `${file} elevated rule must use a --z-* token`);
    const resolvedZ = readTokenZ(tokens, zMatch[1]);
    assert.ok(
      resolvedZ > stickyZ,
      `${file} z-index (${resolvedZ}) must exceed --z-sticky (${stickyZ})`
    );
    assert.ok(
      resolvedZ < Math.min(drawerZ, modalZ, toastZ),
      `${file} z-index (${resolvedZ}) must stay below drawer/modal/toast`
    );
  });
}

test('component--localization-form.css: panel has viewport-bounded max-inline-size', () => {
  const css = readAsset('component--localization-form.css');
  const panelMatch = css.match(/\.localization__panel\s*\{([^}]*)\}/);
  assert.ok(panelMatch, 'Missing .localization__panel rule');

  const body = panelMatch[1];
  const maxInlineMatch = body.match(/\bmax-inline-size\s*:\s*([^;]+);/);
  assert.ok(maxInlineMatch, '.localization__panel must declare max-inline-size');
  assert.match(
    maxInlineMatch[1],
    /100d?vw/,
    `max-inline-size must be viewport-bounded, got: ${maxInlineMatch[1]}`
  );
  assert.doesNotMatch(body, /!important/i, '.localization__panel must not use !important');
});
