/**
 * core--ui-logic.js — Pure UI state logic with no DOM globals.
 *
 * Safe to import in Node.js (no top-level document/window access).
 * DOM wrappers (lockScroll / unlockScroll) live in core--utils.js.
 *
 * Requirements: JS-003 (predictable init/cleanup), JS-013 (no long-running
 *               main-thread work).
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
