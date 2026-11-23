/* REMOVE-BEFORE-RELEASE */
/**
 * dev--instrument.js — Ironwood listener-leak proxy.
 *
 * CLASSIC (non-module) script. Must load synchronously BEFORE all module scripts
 * so that document.addEventListener is already wrapped when components connect.
 *
 * REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 *
 * Exposes window.__ironwoodInstrument:
 *   .trackedCount     — running count of non-signal document listeners
 *   .snapshot()       — record baseline
 *   .getSnapshot()    — return recorded baseline (or null)
 */
(function () {
  'use strict';

  // Guard double-install (e.g. section reload injects the script tag again)
  if (window.__ironwoodInstrument && window.__ironwoodInstrument._installed) return;

  var _trackedCount = 0;
  var _snapshot = null;

  var _origAdd    = document.addEventListener.bind(document);
  var _origRemove = document.removeEventListener.bind(document);

  document.addEventListener = function (type, fn, opts) {
    // Don't count signal-aborted listeners; they self-remove and do not leak.
    if (!opts || !opts.signal) _trackedCount++;
    return _origAdd(type, fn, opts);
  };

  document.removeEventListener = function (type, fn, opts) {
    _trackedCount = Math.max(0, _trackedCount - 1);
    return _origRemove(type, fn, opts);
  };

  window.__ironwoodInstrument = {
    _installed: true,
    get trackedCount() { return _trackedCount; },
    snapshot: function () {
      _snapshot = {
        trackedListeners: _trackedCount,
        openDialogs: document.querySelectorAll('dialog[open]').length,
        scrollLocked: document.documentElement.hasAttribute('data-scroll-locked'),
      };
      return _snapshot;
    },
    getSnapshot: function () { return _snapshot; },
  };

  console.info('[IronwoodInstrument] Listener-leak proxy installed (approximate).');
}());
