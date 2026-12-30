/**
 * core--ui-logic.js — Pure UI state logic with no DOM globals.
 *
 * Safe to import in Node.js (no top-level document/window access).
 * DOM wrappers (lockScroll / unlockScroll) live in core--utils.js.
 *
 * Requirements: JS-003 (predictable init/cleanup), JS-013 (no long-running
 *               main-thread work).
 *
 * Batch 2d additions: clampQuantity, stepQuantity, createToastQueue,
 * createOwnerCounter.
 * Batch 2i additions: firstSelectedIndex.
 *
 * @module core--ui-logic
 */

// ─── Scroll-lock counter ──────────────────────────────────────────────────────

/**
 * Set of owner tokens currently holding a scroll lock.
 * Each unique string token counts as one owner.
 * @type {Set<string>}
 */
const _scrollLockOwners = new Set();

/**
 * Acquire a scroll lock on behalf of `owner`.
 *
 * @param {string} owner - Unique token identifying the caller (e.g. element id).
 * @returns {boolean} true only on the FIRST acquisition (new lock engaged).
 */
export function acquireScrollLock(owner) {
  if (_scrollLockOwners.has(owner)) return false; // already held
  _scrollLockOwners.add(owner);
  return _scrollLockOwners.size === 1; // true = first lock
}

/**
 * Release a scroll lock held by `owner`.
 *
 * @param {string} owner - Token that previously called acquireScrollLock.
 * @returns {boolean} true only when the LAST lock is released (lock lifted).
 *                    Returns false for unknown owners (no-op) or when others remain.
 */
export function releaseScrollLock(owner) {
  if (!_scrollLockOwners.has(owner)) return false; // unknown owner — no-op
  _scrollLockOwners.delete(owner);
  return _scrollLockOwners.size === 0; // true = last lock released
}

/**
 * Returns the current count of active scroll-lock owners.
 * Useful for diagnostics; never use this to gate lock/unlock logic.
 *
 * @returns {number}
 */
export function scrollLockCount() {
  return _scrollLockOwners.size;
}

// ─── Quantity helpers ─────────────────────────────────────────────────────────

/**
 * Clamp a raw quantity value to a valid step-aligned value within [min, max].
 *
 * Rules:
 *  - NaN / '' / null / undefined → fallback ?? min
 *  - Non-integer inputs are floored before clamping.
 *  - Below min → min.
 *  - Above max → largest value on the (min + N*step) grid that is ≤ max.
 *
 * @param {any}    raw                     - Raw input (may be string, number, etc.)
 * @param {Object} [opts={}]
 * @param {number} [opts.min=1]
 * @param {number} [opts.max=Infinity]
 * @param {number} [opts.step=1]
 * @param {number} [opts.fallback]         - Returned for invalid inputs; defaults to min.
 * @returns {number}
 */
export function clampQuantity(raw, { min = 1, max = Infinity, step = 1, fallback } = {}) {
  const fb = fallback !== undefined ? fallback : min;
  let n = typeof raw === 'string' ? raw.trim() : raw;
  // Convert to number; treat empty string / null / undefined as NaN
  if (n === '' || n === null || n === undefined) return fb;
  n = Number(n);
  if (!Number.isFinite(n)) return fb;
  // Floor non-integer
  n = Math.floor(n);
  if (n < min) return min;
  if (n > max) {
    // Largest step-grid value <= max
    const steps = Math.floor((max - min) / step);
    return min + steps * step;
  }
  // Snap to step grid: round down to nearest step
  const steps = Math.floor((n - min) / step);
  return min + steps * step;
}

/**
 * Increment or decrement a quantity value by one step within [min, max].
 *
 * @param {number} current            - Current value (assumed valid).
 * @param {1|-1}   dir               - Direction: +1 = increase, -1 = decrease.
 * @param {Object} [opts={}]
 * @param {number} [opts.min=1]
 * @param {number} [opts.max=Infinity]
 * @param {number} [opts.step=1]
 * @returns {{ value: number, atMin: boolean, atMax: boolean }}
 */
export function stepQuantity(current, dir, { min = 1, max = Infinity, step = 1 } = {}) {
  const next = clampQuantity(current + dir * step, { min, max, step });
  return { value: next, atMin: next <= min, atMax: next >= max };
}

// ─── Toast queue ──────────────────────────────────────────────────────────────

/**
 * Create a toast queue with a maximum number of simultaneously visible toasts.
 *
 * @param {Object} [opts={}]
 * @param {number} [opts.max=3]  - Max simultaneously visible toasts.
 * @returns {{
 *   add: (item: { key?: string, [k: string]: any }) => { id: string, visible: boolean, queued: boolean, deduped: boolean },
 *   remove: (id: string) => void,
 *   clear: () => void,
 *   getVisible: () => Array,
 *   getQueued:  () => Array,
 * }}
 */
export function createToastQueue({ max = 3 } = {}) {
  /** @type {Array<{ id: string, key?: string, [k: string]: any }>} */
  let visible = [];
  /** @type {Array<{ id: string, key?: string, [k: string]: any }>} */
  let queued = [];
  let _seq = 0;

  function _genId() {
    return `toast-${++_seq}`;
  }

  /**
   * Add a toast item to the queue.
   * - If the same key is already visible or queued → deduped (no duplicate added).
   * - If visible count < max → visible immediately.
   * - Otherwise → queued.
   *
   * @param {{ key?: string, [k: string]: any }} item
   * @returns {{ id: string, visible: boolean, queued: boolean, deduped: boolean }}
   */
  function add(item) {
    const { key } = item;
    // Dedupe by key
    if (key !== undefined && key !== null) {
      const inVisible = visible.find((t) => t.key === key);
      const inQueued = queued.find((t) => t.key === key);
      if (inVisible || inQueued) {
        const existing = inVisible || inQueued;
        return { id: existing.id, visible: !!inVisible, queued: !!inQueued, deduped: true };
      }
    }
    const id = _genId();
    const entry = { ...item, id };
    if (visible.length < max) {
      visible.push(entry);
      return { id, visible: true, queued: false, deduped: false };
    }
    queued.push(entry);
    return { id, visible: false, queued: true, deduped: false };
  }

  /**
   * Remove a toast by id. If a queued toast exists, promotes the first one to visible.
   * @param {string} id
   */
  function remove(id) {
    const vi = visible.findIndex((t) => t.id === id);
    if (vi !== -1) {
      visible.splice(vi, 1);
      // Promote first queued
      if (queued.length > 0) {
        visible.push(queued.shift());
      }
      return;
    }
    const qi = queued.findIndex((t) => t.id === id);
    if (qi !== -1) queued.splice(qi, 1);
  }

  /** Remove all visible and queued toasts. */
  function clear() {
    visible = [];
    queued = [];
  }

  return {
    add,
    remove,
    clear,
    getVisible: () => [...visible],
    getQueued: () => [...queued],
  };
}

// ─── Generic owner counter ────────────────────────────────────────────────────

/**
 * Creates a standalone owner-counter (a Set-based ref-count) independent of
 * the scroll-lock counter. Used by core--utils.js setBusy/clearBusy.
 *
 * @returns {{
 *   acquire: (owner: string) => boolean,
 *   release: (owner: string) => boolean,
 *   count:   () => number,
 * }}
 */
export function createOwnerCounter() {
  const owners = new Set();
  return {
    /**
     * Acquire on behalf of `owner`.
     * @returns {boolean} true if this is the FIRST owner (count went from 0→1).
     */
    acquire(owner) {
      if (owners.has(owner)) return false;
      owners.add(owner);
      return owners.size === 1;
    },
    /**
     * Release on behalf of `owner`.
     * @returns {boolean} true if this was the LAST owner (count reached 0).
     */
    release(owner) {
      if (!owners.has(owner)) return false;
      owners.delete(owner);
      return owners.size === 0;
    },
    /** Current number of active owners. */
    count() {
      return owners.size;
    },
  };
}

// ─── Block-select helpers ─────────────────────────────────────────────────────

/**
 * Returns the index of the first truthy value in `flags`.
 *
 * Used to locate which tab panel carries data-block-selected on component init.
 *
 * @param {boolean[]} flags - Array of boolean-ish values, one per item.
 * @returns {number} Index of the first truthy entry, or -1 if none / empty / not an array.
 */
export function firstSelectedIndex(flags) {
  if (!Array.isArray(flags) || flags.length === 0) return -1;
  const idx = flags.findIndex(Boolean);
  return idx; // findIndex returns -1 if not found
}

// ─── Disclosure menu state helper (Phase 3A mega menu) ───────────────────────

/**
 * Pure state transition for mutually-exclusive disclosure menus (e.g. mega menu).
 *
 * @param {number} currentOpen - Currently open item index, or -1 if all closed.
 * @param {'toggle'|'open'|'close'|'escape'|'outside'} action
 * @param {number} [targetIndex=-1] - Target menu index for toggle/open.
 * @returns {number} Next open index, or -1 if all closed.
 */
export function nextMenuState(currentOpen, action, targetIndex = -1) {
  const cur = Number.isInteger(currentOpen) && currentOpen >= 0 ? currentOpen : -1;
  if (action === 'close' || action === 'escape' || action === 'outside') return -1;
  if (!Number.isInteger(targetIndex) || targetIndex < 0) return cur;
  if (action === 'open') return targetIndex;
  if (action === 'toggle') return cur === targetIndex ? -1 : targetIndex;
  return cur;
}

// ─── Sidebar mega-menu panel state helper (Batch 3D2) ────────────────────────

/**
 * Pure state transition for the sidebar mega-menu rail/pane controller.
 *
 * @param {{ count: number, active: number, zone: 'rail'|'pane' }} state
 * @param {{ type: 'hover'|'focus', index: number } | { type: 'key', key: string } | { type: 'open' }} event
 * @returns {{ active: number, zone: 'rail'|'pane', focus: null|'rail'|'pane', tabbable: number }}
 */
export function nextMegaPanel(state, event) {
  const count = state?.count;
  const active = state?.active;
  const zone = state?.zone === 'pane' ? 'pane' : 'rail';
  const unchanged = () => ({ active, zone, focus: null, tabbable: active });

  if (!Number.isInteger(count) || count <= 0 || !event || typeof event !== 'object') {
    return unchanged();
  }

  const clamp = (idx) => Math.max(0, Math.min(count - 1, idx));

  if (event.type === 'open') {
    return { active: 0, zone: 'rail', focus: null, tabbable: 0 };
  }

  if (event.type === 'hover') {
    if (!Number.isInteger(event.index)) return unchanged();
    const next = clamp(event.index);
    return { active: next, zone, focus: null, tabbable: next };
  }

  if (event.type === 'focus') {
    if (!Number.isInteger(event.index)) return unchanged();
    const next = clamp(event.index);
    return { active: next, zone: 'rail', focus: null, tabbable: next };
  }

  if (event.type === 'key') {
    const key = event.key;
    if (zone === 'rail') {
      const cur = Number.isInteger(active) ? clamp(active) : 0;
      if (key === 'ArrowDown') {
        const next = clamp(cur + 1);
        return { active: next, zone: 'rail', focus: 'rail', tabbable: next };
      }
      if (key === 'ArrowUp') {
        const next = clamp(cur - 1);
        return { active: next, zone: 'rail', focus: 'rail', tabbable: next };
      }
      if (key === 'Home') {
        return { active: 0, zone: 'rail', focus: 'rail', tabbable: 0 };
      }
      if (key === 'End') {
        const next = count - 1;
        return { active: next, zone: 'rail', focus: 'rail', tabbable: next };
      }
      if (key === 'ArrowRight') {
        return { active: cur, zone: 'pane', focus: 'pane', tabbable: cur };
      }
      return unchanged();
    }

    if (zone === 'pane' && key === 'ArrowLeft') {
      return { active, zone: 'rail', focus: 'rail', tabbable: active };
    }

    return unchanged();
  }

  return unchanged();
}

// ─── Direction-aware arrow key helper (Batch 3H) ────────────────────────────

/**
 * Normalizes ArrowLeft/ArrowRight for RTL layouts so consumers can keep
 * logical horizontal transitions (ArrowRight = forward, ArrowLeft = back).
 *
 * @param {string} key
 * @param {string} dir
 * @returns {string}
 */
export function normalizeArrowKey(key, dir) {
  if (typeof key !== 'string') return key;
  if (dir === 'rtl') {
    if (key === 'ArrowLeft') return 'ArrowRight';
    if (key === 'ArrowRight') return 'ArrowLeft';
  }
  return key;
}

// ─── Option list keyboard navigation helper (Batch 3J) ───────────────────────

/**
 * Pure clamped keyboard navigation for option button lists (e.g. localization
 * disclosure panels). Never wraps, never throws, no DOM access.
 *
 * @param {number} count - Total number of option buttons.
 * @param {number} index - Currently focused option index.
 * @param {string} key   - Keyboard event key.
 * @returns {number} Next option index, -1 when count <= 0/invalid, or index unchanged.
 */
export function nextOptionIndex(count, index, key) {
  if (!Number.isInteger(count) || count <= 0) return -1;
  if (!Number.isInteger(index) || typeof key !== 'string') return index;
  const max = count - 1;
  const cur = Math.max(0, Math.min(max, index));
  if (key === 'ArrowDown') return Math.min(max, cur + 1);
  if (key === 'ArrowUp') return Math.max(0, cur - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return max;
  return index;
}

// ─── Disclosure panel placement & clamping helpers (Batch 3K) ────────────────

/**
 * Computes the horizontal physical-px shift needed to keep a floating panel
 * inside [margin, viewportWidth - margin]. Positive shifts right.
 * Never throws; no DOM access.
 *
 * @param {{ left: number, width: number }} rect
 * @param {number} viewportWidth
 * @param {number} margin
 * @param {string} [dir='ltr']
 * @returns {number} Physical px offset (positive = right).
 */
export function clampPanelOffset(rect, viewportWidth, margin, dir = 'ltr') {
  if (!rect || typeof rect !== 'object') return 0;
  const { left, width } = rect;
  if (
    !Number.isFinite(left) ||
    !Number.isFinite(width) ||
    !Number.isFinite(viewportWidth) ||
    !Number.isFinite(margin)
  ) {
    return 0;
  }
  if (width <= 0 || viewportWidth <= 0 || margin < 0) return 0;

  const right = left + width;
  const minLeft = margin;
  const maxRight = viewportWidth - margin;

  let shift = 0;
  if (width > viewportWidth - 2 * margin) {
    shift = dir === 'rtl' ? maxRight - right : minLeft - left;
  } else if (left < minLeft) {
    shift = minLeft - left;
  } else if (right > maxRight) {
    shift = maxRight - right;
  }

  return shift === 0 ? 0 : shift;
}

/**
 * Chooses 'top' or 'bottom' placement for a floating panel. Flips only when
 * the preferred side does not fit and the opposite side does.
 * Never throws; no DOM access.
 *
 * @param {number} spaceAbove
 * @param {number} spaceBelow
 * @param {number} panelHeight
 * @param {string} preferred - 'top' or 'bottom'.
 * @returns {'top'|'bottom'}
 */
export function choosePlacement(spaceAbove, spaceBelow, panelHeight, preferred) {
  const pref = preferred === 'top' ? 'top' : 'bottom';
  if (
    !Number.isFinite(spaceAbove) ||
    !Number.isFinite(spaceBelow) ||
    !Number.isFinite(panelHeight)
  ) {
    return pref;
  }

  const aboveFits = spaceAbove >= panelHeight;
  const belowFits = spaceBelow >= panelHeight;

  if (pref === 'bottom') {
    return !belowFits && aboveFits ? 'top' : 'bottom';
  }
  return !aboveFits && belowFits ? 'bottom' : 'top';
}

/**
 * Return synthetic native DOM events to dispatch for a quantity-selector update.
 * Native change events already bubble, so emitting synthetic input/change causes
 * duplicate downstream handlers.
 *
 * @param {'native'|'button'|string} source
 * @returns {string[]}
 */
export function quantityEvents(source) {
  if (source === 'button') return ['input', 'change'];
  return [];
}

/**
 * Determine whether the sticky add-to-cart bar should be visible.
 * Shown only when the main add button has scrolled above the viewport
 * (targetBottom <= 0) and no drawer or dialog overlay is open.
 *
 * @param {{ targetBottom?: unknown, isIntersecting?: unknown, overlayOpen?: unknown } | null | undefined} input
 * @returns {boolean}
 */
export function shouldShowStickyAtc(input) {
  const opts = input && typeof input === 'object' ? input : {};
  if (opts.overlayOpen) return false;
  if (opts.isIntersecting) return false;
  const bottom = opts.targetBottom;
  if (typeof bottom !== 'number' || !Number.isFinite(bottom)) return false;
  return bottom <= 0;
}

/**
 * Batch P6 / A3 additions:
 *   pushRecentTerm, highlightMatchSegments, parsePopularSearches.
 */

/**
 * Add a search term to the front of a deduplicated recent-search list, capped
 * at `max` entries. Case-insensitive deduplication preserves the newest casing.
 *
 * @param {Array<unknown>} list
 * @param {unknown} term
 * @param {number} [max=5]
 * @returns {string[]}
 */
export function pushRecentTerm(list, term, max = 5) {
  const cap = Number.isInteger(max) && max > 0 ? max : 5;
  const clean = typeof term === 'string' ? term.trim() : '';
  const base = Array.isArray(list)
    ? list.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean)
    : [];
  if (!clean) return base.slice(0, cap);

  const lower = clean.toLowerCase();
  const next = [clean, ...base.filter((x) => x.toLowerCase() !== lower)];
  return next.slice(0, cap);
}

/**
 * Split `text` into plain/matched segments for case-insensitive substring
 * highlighting without HTML injection.
 *
 * @param {unknown} text
 * @param {unknown} query
 * @returns {Array<{ text: string, match: boolean }>}
 */
export function highlightMatchSegments(text, query) {
  const source = typeof text === 'string' ? text : '';
  const needle = typeof query === 'string' ? query.trim() : '';
  if (!source) return [];
  if (!needle) return [{ text: source, match: false }];

  const lowerSource = source.toLowerCase();
  const lowerNeedle = needle.toLowerCase();
  const segments = [];
  let cursor = 0;

  while (cursor < source.length) {
    const idx = lowerSource.indexOf(lowerNeedle, cursor);
    if (idx === -1) {
      segments.push({ text: source.slice(cursor), match: false });
      break;
    }
    if (idx > cursor) {
      segments.push({ text: source.slice(cursor, idx), match: false });
    }
    segments.push({ text: source.slice(idx, idx + needle.length), match: true });
    cursor = idx + needle.length;
  }

  return segments;
}

/**
 * Parse a comma-separated merchant list of popular search terms.
 *
 * @param {unknown} raw
 * @param {number} [max=8]
 * @returns {string[]}
 */
export function parsePopularSearches(raw, max = 8) {
  const cap = Number.isInteger(max) && max > 0 ? max : 8;
  if (typeof raw !== 'string' || !raw.trim()) return [];
  const seen = new Set();
  const out = [];
  for (const part of raw.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(clean);
    if (out.length >= cap) break;
  }
  return out;
}

/**
 * Decide whether a facet `<details>` group should start open.
 * Active groups always start open regardless of mode.
 *
 * @param {'none'|'first'|'all'|string|undefined} mode
 * @param {number} index - Zero-based group index.
 * @param {boolean} isActive - Whether the group has active selections/bounds.
 * @returns {boolean}
 */
export function shouldFacetGroupOpen(mode, index, isActive) {
  if (isActive) return true;
  if (mode === 'all') return true;
  if (mode === 'first') return index === 0;
  return false;
}

/**
 * Determine which facet list items should be collapsed behind "Show N more".
 * Active items are never hidden. When expanded is true, hiddenIndices is empty
 * while hiddenCount still reports how many collapsible items exist so "Show less"
 * can remain visible.
 *
 * @param {Array<{ active?: boolean }>} items
 * @param {{ limit?: number, expanded?: boolean }} [opts]
 * @returns {{ hiddenIndices: number[], hiddenCount: number, showToggle: boolean }}
 */
export function partitionFacetValues(items, { limit = 8, expanded = false } = {}) {
  const list = Array.isArray(items) ? items : [];
  const cap = Number.isInteger(limit) && limit > 0 ? limit : 8;
  const collapsible = [];

  for (let i = 0; i < list.length; i += 1) {
    const active = Boolean(list[i] && list[i].active);
    if (i >= cap && !active) {
      collapsible.push(i);
    }
  }

  return {
    hiddenIndices: expanded ? [] : collapsible,
    hiddenCount: collapsible.length,
    showToggle: collapsible.length > 0,
  };
}
