import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROLE_TO_SETTING_ID = {
  paper: 'color_background',
  mineral1: 'color_surface',
  mineral2: 'color_surface_alt',
  ink: 'color_foreground',
  'ink-muted': 'color_ink_muted',
  'line-strong': 'color_line_strong',
  structure: 'color_dark_background',
  'structure-text': 'color_dark_foreground',
  'structure-muted': 'color_structure_muted',
  'structure-line': 'color_structure_line',
  copper: 'color_accent',
  'copper-hover': 'color_copper_hover',
  'accent-on-dark': 'color_accent_on_dark',
  'header-bg': 'header_background',
  'header-text': 'header_foreground',
  'header-accent': 'header_accent',
  'header-focus': 'header_focus',
};

const HEX_RE = /^#[0-9A-Fa-f]{6}$/;

function relativeLuminance(hex) {
  const value = parseInt(hex.slice(1), 16);
  const channels = [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(hexA, hexB) {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const settingsDataPath = path.resolve(process.cwd(), 'config/settings_data.json');
const settingsData = JSON.parse(fs.readFileSync(settingsDataPath, 'utf8'));
const presetNames = Object.keys(settingsData.presets ?? {});

const TEXT_PAIRS = [
  ['ink', 'paper'],
  ['ink', 'mineral1'],
  ['ink', 'mineral2'],
  ['ink-muted', 'paper'],
  ['ink-muted', 'mineral1'],
  ['ink-muted', 'mineral2'],
  ['structure-text', 'structure'],
  ['structure-muted', 'structure'],
  ['accent-on-dark', 'structure'],
  ['header-text', 'header-bg'],
  ['ink', 'copper'],
  ['ink', 'copper-hover'],
];

const UI_PAIRS = [
  ['copper', 'paper'],
  ['line-strong', 'paper'],
  ['line-strong', 'mineral1'],
  ['structure-line', 'structure'],
  ['accent-on-dark', 'structure'],
  ['header-accent', 'header-bg'],
  ['header-focus', 'header-bg'],
  ['ink', 'paper'],
];

describe('palette presets and WCAG contrast', () => {
  it('defines presets Foundry, Workshop, and Slate with Foundry current', () => {
    assert.equal(settingsData.current, 'Foundry');
    assert.deepEqual(presetNames, ['Foundry', 'Workshop', 'Slate']);
  });

  for (const name of presetNames) {
    const preset = settingsData.presets[name];

    describe(`preset: ${name}`, () => {
      it('contains every mapped role setting id with a valid #RRGGBB hex value', () => {
        for (const [role, id] of Object.entries(ROLE_TO_SETTING_ID)) {
          assert.ok(Object.hasOwn(preset, id), `missing setting ${id} for role ${role}`);
          assert.match(preset[id], HEX_RE, `${id} (${role}) = ${preset[id]} is not valid #RRGGBB`);
        }
      });

      it('passes TEXT contrast pairs (>= 4.5:1)', () => {
        for (const [fgRole, bgRole] of TEXT_PAIRS) {
          const fg = preset[ROLE_TO_SETTING_ID[fgRole]];
          const bg = preset[ROLE_TO_SETTING_ID[bgRole]];
          const ratio = contrastRatio(fg, bg);
          assert.ok(
            ratio >= 4.5,
            `${name} TEXT ${fgRole}(${fg})/${bgRole}(${bg}) = ${ratio.toFixed(2)}:1 (< 4.5)`
          );
        }

        const headerBg = preset[ROLE_TO_SETTING_ID['header-bg']];
        const paper = preset[ROLE_TO_SETTING_ID.paper];
        if (headerBg.toLowerCase() !== paper.toLowerCase()) {
          const fg = preset[ROLE_TO_SETTING_ID['accent-on-dark']];
          const ratio = contrastRatio(fg, headerBg);
          assert.ok(
            ratio >= 4.5,
            `${name} TEXT accent-on-dark(${fg})/header-bg(${headerBg}) = ${ratio.toFixed(2)}:1 (< 4.5)`
          );
        }
      });

      it('passes UI contrast pairs (>= 3.0:1)', () => {
        for (const [fgRole, bgRole] of UI_PAIRS) {
          const fg = preset[ROLE_TO_SETTING_ID[fgRole]];
          const bg = preset[ROLE_TO_SETTING_ID[bgRole]];
          const ratio = contrastRatio(fg, bg);
          assert.ok(
            ratio >= 3.0,
            `${name} UI ${fgRole}(${fg})/${bgRole}(${bg}) = ${ratio.toFixed(2)}:1 (< 3.0)`
          );
        }
      });
    });
  }
});
