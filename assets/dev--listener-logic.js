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
const WRAPPER_FN_RE = /(^|\.)addEventListener$/;

/**
 * Parse a single stack-trace line into { url, file, line, col, fn } or null.
 * Supports Chrome ("at fn (URL:L:C)", "at URL:L:C") and Firefox ("fn@URL:L:C").
 * Strips ?query and #hash from url and file basename.
 */
export function parseFrame(line) {
  if (typeof line !== 'string') return null;
  const trimmed = line.trim();
  if (!trimmed || trimmed === 'Error') return null;

  let loc = null;
  let fn = null;
  const chromeParens = trimmed.match(/^at\s+(.*?)\s*\(([^()]+)\)$/);
  if (chromeParens) {
    fn = chromeParens[1].trim() || null;
    loc = chromeParens[2];
  } else {
    const chromeBare = trimmed.match(/^at\s+(?:async\s+)?(\S+)$/);
    if (chromeBare) {
      loc = chromeBare[1];
      fn = null;
    } else {
      const firefox = trimmed.match(/^([^@]*)@(.+)$/);
      if (firefox) {
        fn = firefox[1].trim() || null;
        loc = firefox[2].trim();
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
    fn,
  };
}

/**
 * Classify a raw Error.stack string into { origin, top, viaTheme, caller }.
 * 1. Drops dev--instrument.js frames.
 * 2. Empty/non-string/none-left -> unknown.
 * 3. Drops leading foreign addEventListener wrapper frames.
 * 4. Registrar (first remaining) owned -> theme.
 * 5. Second remaining owned -> theme (fail-closed wrapper guard).
 * 6. Otherwise -> foreign (with viaTheme and first owned caller if any).
 */
export function classifyStack(stackString) {
  if (typeof stackString !== 'string' || !stackString.trim()) {
    return { origin: 'unknown', top: null, viaTheme: false, caller: null };
  }

  const lines = stackString.split(/\r?\n/);
  const frames = [];
  for (let i = 0; i < lines.length; i++) {
    const frame = parseFrame(lines[i]);
    if (!frame) continue;
    if (frame.file === INSTRUMENT_FILE) continue;
    frames.push(frame);
  }

  if (frames.length === 0) {
    return { origin: 'unknown', top: null, viaTheme: false, caller: null };
  }

  let idx = 0;
  while (
    idx < frames.length &&
    !OWNED_RE.test(frames[idx].file) &&
    typeof frames[idx].fn === 'string' &&
    WRAPPER_FN_RE.test(frames[idx].fn)
  ) {
    idx++;
  }

  const remaining = frames.slice(idx);
  if (remaining.length === 0) {
    return { origin: 'unknown', top: null, viaTheme: false, caller: null };
  }

  const registrar = remaining[0];
  let origin;
  if (OWNED_RE.test(registrar.file)) {
    origin = 'theme';
  } else if (remaining.length > 1 && OWNED_RE.test(remaining[1].file)) {
    origin = 'theme';
  } else {
    origin = 'foreign';
  }

  const firstOwned = remaining.find((frame) => OWNED_RE.test(frame.file)) || null;
  const viaTheme = origin === 'foreign' && firstOwned !== null;
  const caller = viaTheme
    ? {
        file: firstOwned.file,
        line: firstOwned.line,
        col: firstOwned.col,
        fn: firstOwned.fn,
      }
    : null;

  return {
    origin,
    top: registrar,
    viaTheme,
    caller,
  };
}

function _safeCount(val) {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

function _bucketForGroup(group) {
  if (group.key === 'overflow') return 'unknown';
  const r = classifyStack(group.stack);
  if (r.origin === 'theme') return 'theme';
  if (r.origin === 'foreign') return r.viaTheme ? 'foreignViaTheme' : 'foreignOther';
  return 'unknown';
}

/**
 * Aggregate listener stack groups by origin bucket and event key, computing
 * net growth per key (clamped at 0 so decreases on one key never offset growth on another).
 *
 * Returns { theme, unknown, foreignViaTheme, foreignOther }, each:
 *   { liveBefore, liveAfter, net, keys: [{ key, before, after, net }] }
 */
export function diffByOrigin(beforeGroups, afterGroups) {
  const before = Array.isArray(beforeGroups) ? beforeGroups : [];
  const after = Array.isArray(afterGroups) ? afterGroups : [];

  const maps = {
    theme: new Map(),
    unknown: new Map(),
    foreignViaTheme: new Map(),
    foreignOther: new Map(),
  };

  const add = (groups, side) => {
    for (let i = 0; i < groups.length; i++) {
      const g = groups[i];
      if (!g || typeof g !== 'object') continue;
      const bucket = _bucketForGroup(g);
      const key = typeof g.key === 'string' ? g.key : String(g.key ?? '');
      const count = _safeCount(g.count);
      const m = maps[bucket];
      let entry = m.get(key);
      if (!entry) {
        entry = { key, before: 0, after: 0 };
        m.set(key, entry);
      }
      entry[side] += count;
    }
  };

  add(before, 'before');
  add(after, 'after');

  const finalize = (m) => {
    let liveBefore = 0;
    let liveAfter = 0;
    let net = 0;
    const keys = [];
    for (const entry of m.values()) {
      const keyNet = entry.after - entry.before;
      liveBefore += entry.before;
      liveAfter += entry.after;
      if (keyNet > 0) net += keyNet;
      keys.push({
        key: entry.key,
        before: entry.before,
        after: entry.after,
        net: keyNet,
      });
    }
    keys.sort((a, b) => {
      if (b.net !== a.net) return b.net - a.net;
      return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    });
    return { liveBefore, liveAfter, net, keys };
  };

  return {
    theme: finalize(maps.theme),
    unknown: finalize(maps.unknown),
    foreignViaTheme: finalize(maps.foreignViaTheme),
    foreignOther: finalize(maps.foreignOther),
  };
}
