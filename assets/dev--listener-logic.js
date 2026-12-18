/* REMOVE-BEFORE-RELEASE */
/**
 * dev--listener-logic.js -- Pure stack-frame parser and listener-origin classifier.
 *
 * ES module, no DOM, no imports. Used by assets/dev--harness.js (L1 / H18e)
 * and tested under Node in tests/node/dev-listener-logic.test.mjs.
 *
 * REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 */

export const OWNED_RE = /^(core--|component--|dev--)[\w.-]*\.js$|^theme(-i18n)?\.js$/;

const INSTRUMENT_FILE = 'dev--instrument.js';

/**
 * Parse a single stack-trace line into { url, file, line, col } or null.
 * Supports Chrome ("at fn (URL:L:C)", "at URL:L:C") and Firefox ("fn@URL:L:C").
 * Strips ?query and #hash from url and file basename.
 */
export function parseFrame(line) {
  if (typeof line !== 'string') return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed === 'Error') return null;

  let loc = null;
  const chromeParens = trimmed.match(/^at\s+.*\(([^()]+)\)$/);
  if (chromeParens) {
    loc = chromeParens[1];
  } else {
    const chromeBare = trimmed.match(/^at\s+(?:async\s+)?(\S+)$/);
    if (chromeBare) {
      loc = chromeBare[1];
    } else {
      const firefox = trimmed.match(/^[^@]*@(.+)$/);
      if (firefox) {
        loc = firefox[1].trim();
      }
    }
  }

  if (!loc) return null;

  const pos = loc.match(/^(.+?):(\d+):(\d+)$/);
  if (!pos) return null;

  const url = pos[1].split(/[?#]/)[0];
  const parts = url.split(/[\\/]/);
  const file = parts[parts.length - 1] || url;

  return {
    url,
    file,
    line: Number(pos[2]),
    col: Number(pos[3]),
  };
}

/**
 * Classify a raw Error.stack string into { origin, top }.
 * Drops dev--instrument.js frames. Checks ALL remaining frames against OWNED_RE.
 */
export function classifyStack(stackString) {
  if (typeof stackString !== 'string' || !stackString.trim()) {
    return { origin: 'unknown', top: null };
  }

  const lines = stackString.split(/\r?\n/);
  const remaining = [];
  for (let i = 0; i < lines.length; i++) {
    const frame = parseFrame(lines[i]);
    if (!frame) continue;
    if (frame.file === INSTRUMENT_FILE) continue;
    remaining.push(frame);
  }

  if (remaining.length === 0) {
    return { origin: 'unknown', top: null };
  }

  const hasOwned = remaining.some((frame) => OWNED_RE.test(frame.file));
  return {
    origin: hasOwned ? 'theme' : 'foreign',
    top: remaining[0],
  };
}
