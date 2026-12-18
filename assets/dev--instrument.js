/* REMOVE-BEFORE-RELEASE */
/**
 * dev--instrument.js -- Ironwood listener-leak proxy.
 *
 * CLASSIC (non-module) script. Must load synchronously BEFORE all module scripts
 * so that document.addEventListener is already wrapped when components connect.
 *
 * REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 *
 * Exposes window.__ironwoodInstrument:
 *   .trackedCount       -- running count of tracked document listeners
 *   .unmatchedRemovals  -- count of manual removeEventListener calls with no matching registration
 *   .snapshot()         -- record baseline { trackedListeners, _byKey, openDialogs, scrollLocked }
 *   .getSnapshot()      -- return recorded baseline (or null)
 *   .getByKey()         -- return current per-key count map
 *   .getSourcesByKey()  -- return per-key caller source ("file:line" -> count) map
 *   .getGroups()        -- return [{ key, stack, count }] live registrations per stack group
 *
 * Key format: "targetDesc|type" where targetDesc is one of:
 *   document, window, body, tag#id, tag.firstClass
 *
 * Signal-abort tracking: when addEventListener is called with options.signal,
 * an abort handler is registered on the signal (via NATIVE addEventListener,
 * uncounted) that decrements the tracked entry when the signal fires.
 *
 * H18 self-test (call from console):
 *   const instr = window.__ironwoodInstrument;
 *   const before = instr.trackedCount;
 *   const ac = new AbortController();
 *   document.addEventListener('click', ()=>{}, {signal: ac.signal}); // signal path
 *   document.addEventListener('click', ()=>{}); // counted
 *   const f = ()=>{};
 *   document.addEventListener('click', f); // counted
 *   document.removeEventListener('click', f); // decremented
 *   ac.abort(); // signal path decremented
 *   console.assert(instr.trackedCount === before + 1, 'H18: 1 non-removed listener remains');
 */
(function () {
  'use strict';

  // Guard double-install (e.g. section reload injects the script tag again)
  if (window.__ironwoodInstrument && window.__ironwoodInstrument._installed) return;

  var MAX_STACK_CHARS = 4000;
  var MAX_GROUPS = 200;

  var _trackedCount = 0;
  var _unmatchedRemovals = 0;
  var _byKey = {};         // key -> count
  var _sourcesByKey = {};  // key -> { "file:line": count }
  var _groupMap = Object.create(null); // (k + "\0" + stack) -> group
  var _groupList = [];     // distinct groups (max MAX_GROUPS)
  var _overflowGroup = { key: 'overflow', stack: '', count: 0 };
  var _overflowUsed = false;
  var _entries = [];       // active registration entries
  var _snapshot = null;

  var _origDocAdd    = document.addEventListener.bind(document);
  var _origDocRemove = document.removeEventListener.bind(document);

  function _normCapture(opts) {
    return typeof opts === 'boolean' ? opts : Boolean(opts && opts.capture);
  }

  /** Capture raw Error.stack with stackTraceLimit temporarily raised to 30. */
  function _captureRawStack() {
    var hadOwn = Object.prototype.hasOwnProperty.call(Error, 'stackTraceLimit');
    var prev = Error.stackTraceLimit;
    var stack = '';
    try {
      Error.stackTraceLimit = 30;
      stack = String((new Error()).stack || '');
    } catch (_) {
      stack = '';
    } finally {
      try {
        if (hadOwn) {
          Error.stackTraceLimit = prev;
        } else {
          delete Error.stackTraceLimit;
        }
      } catch (_) {}
    }
    if (stack.length > MAX_STACK_CHARS) {
      stack = stack.slice(0, MAX_STACK_CHARS);
    }
    return stack;
  }

  /** Compute a stable descriptor for a target element. */
  function _desc(target) {
    if (target === document) return 'document';
    if (target === window)   return 'window';
    if (target === document.body) return 'body';
    if (target && target.tagName) {
      var tag = target.tagName.toLowerCase();
      if (target.id) return tag + '#' + target.id;
      var cls = target.className && typeof target.className === 'string'
        ? target.className.trim().split(/\s+/)[0]
        : '';
      return cls ? tag + '.' + cls : tag;
    }
    return 'unknown';
  }

  function _key(target, type) {
    return _desc(target) + '|' + type;
  }

  /** Parse first non-instrument stack frame from a raw stack string as "file:line". */
  function _callerSourceFromStack(stack) {
    if (!stack) return 'unknown';
    var lines = stack.split('\n');
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line || line === 'Error') continue;
      if (line.indexOf('dev--instrument.js') !== -1) continue;
      var m = line.match(/(?:\(|@|^at\s+)(https?:\/\/[^\s)]+|[^\s()@]+):(\d+)(?::\d+)?\)?$/);
      if (!m) m = line.match(/([a-zA-Z0-9._-]+:\/\/[^\s)]+|[^\s()@]+):(\d+)(?::\d+)?/);
      if (m) {
        var raw = m[1].split('?')[0].split('#')[0];
        var parts = raw.split('/');
        var file;
        if (raw.indexOf('/assets/') !== -1) {
          file = 'assets/' + raw.split('/assets/').pop();
        } else if (raw.indexOf('extension://') !== -1) {
          file = 'ext:' + (parts[parts.length - 1] || raw);
        } else {
          file = parts[parts.length - 1] || raw;
        }
        return file + ':' + m[2];
      }
      return line.slice(0, 80);
    }
    return 'unknown';
  }

  function _getOrCreateGroup(k, stack) {
    var lookup = k + '\0' + stack;
    var grp = _groupMap[lookup];
    if (grp) return grp;
    if (_groupList.length < MAX_GROUPS) {
      grp = { key: k, stack: stack, count: 0 };
      _groupMap[lookup] = grp;
      _groupList.push(grp);
      return grp;
    }
    _overflowUsed = true;
    return _overflowGroup;
  }

  function _inc(k, src, group) {
    _byKey[k] = (_byKey[k] || 0) + 1;
    if (src) {
      if (!_sourcesByKey[k]) _sourcesByKey[k] = {};
      _sourcesByKey[k][src] = (_sourcesByKey[k][src] || 0) + 1;
    }
    if (group) {
      group.count++;
    }
    _trackedCount++;
  }

  function _dec(k, src, group) {
    if (_byKey[k] > 0) {
      _byKey[k]--;
      if (_byKey[k] === 0) delete _byKey[k];
    }
    if (src && _sourcesByKey[k] && _sourcesByKey[k][src] > 0) {
      _sourcesByKey[k][src]--;
      if (_sourcesByKey[k][src] === 0) delete _sourcesByKey[k][src];
      if (Object.keys(_sourcesByKey[k]).length === 0) delete _sourcesByKey[k];
    }
    if (group && group.count > 0) {
      group.count--;
    }
    _trackedCount = Math.max(0, _trackedCount - 1);
  }

  function _removeEntryFromList(entry) {
    for (var i = 0; i < _entries.length; i++) {
      if (_entries[i] === entry) {
        _entries.splice(i, 1);
        return;
      }
    }
  }

  document.addEventListener = function (type, fn, opts) {
    var k = _key(document, type);
    var rawStack = _captureRawStack();
    var src = _callerSourceFromStack(rawStack);
    var group = _getOrCreateGroup(k, rawStack);
    var capture = _normCapture(opts);
    var entry = {
      target: document,
      type: type,
      fn: fn,
      capture: capture,
      k: k,
      src: src,
      group: group,
      removed: false,
    };
    _entries.push(entry);
    _inc(k, src, group);

    var signal = opts && opts.signal;
    if (signal) {
      // Signal-aborted listeners self-remove; track them and decrement via abort handler.
      // Register abort handler via NATIVE addEventListener on the signal (uncounted).
      _origDocAdd.call ? void 0 : void 0;  // noop, just reference check
      signal.addEventListener('abort', function () {
        if (entry.removed) return;
        entry.removed = true;
        _removeEntryFromList(entry);
        _dec(entry.k, entry.src, entry.group);
      }, { once: true });
    }
    return _origDocAdd(type, fn, opts);
  };

  document.removeEventListener = function (type, fn, opts) {
    var capture = _normCapture(opts);
    var matched = null;
    for (var i = 0; i < _entries.length; i++) {
      var e = _entries[i];
      if (!e.removed && e.target === document && e.type === type && e.fn === fn && e.capture === capture) {
        matched = e;
        e.removed = true;
        _entries.splice(i, 1);
        break;
      }
    }
    if (matched) {
      _dec(matched.k, matched.src, matched.group);
    } else {
      _unmatchedRemovals++;
    }
    return _origDocRemove(type, fn, opts);
  };

  /** Return a shallow copy of current per-key counts. */
  function _getByKey() {
    var copy = {};
    for (var k in _byKey) {
      if (Object.prototype.hasOwnProperty.call(_byKey, k)) copy[k] = _byKey[k];
    }
    return copy;
  }

  /** Return a deep copy of current per-key caller source counts. */
  function _getSourcesByKey() {
    var copy = {};
    for (var k in _sourcesByKey) {
      if (!Object.prototype.hasOwnProperty.call(_sourcesByKey, k)) continue;
      copy[k] = {};
      for (var s in _sourcesByKey[k]) {
        if (Object.prototype.hasOwnProperty.call(_sourcesByKey[k], s)) {
          copy[k][s] = _sourcesByKey[k][s];
        }
      }
    }
    return copy;
  }

  function _getGroups() {
    var out = [];
    for (var i = 0; i < _groupList.length; i++) {
      var g = _groupList[i];
      out.push({ key: g.key, stack: g.stack, count: g.count });
    }
    if (_overflowUsed || _overflowGroup.count > 0) {
      out.push({ key: _overflowGroup.key, stack: _overflowGroup.stack, count: _overflowGroup.count });
    }
    return out;
  }

  window.__ironwoodInstrument = {
    _installed: true,
    get trackedCount() { return _trackedCount; },
    get unmatchedRemovals() { return _unmatchedRemovals; },

    snapshot: function () {
      _snapshot = {
        trackedListeners: _trackedCount,
        _byKey: _getByKey(),
        openDialogs: document.querySelectorAll('dialog[open]').length,
        scrollLocked: document.documentElement.hasAttribute('data-scroll-locked'),
      };
      return _snapshot;
    },

    getSnapshot:     function () { return _snapshot; },
    getByKey:        function () { return _getByKey(); },
    getSourcesByKey: function () { return _getSourcesByKey(); },
    getGroups:       function () { return _getGroups(); },
  };

  console.info('[IronwoodInstrument] Listener-leak proxy installed (per-key tracking, signal-abort decrement).');
}());

/* ── Design-mode probe (A3: 11.1) ──────────────────────────────────────────── */
/* REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 *
 * Capture-phase listeners via NATIVE addEventListener (uncounted, so L1 is unaffected).
 * Log lives in window.IronwoodProbeLog (array — survives section reloads).
 * The renderer re-binds <pre id="design-mode-probe"> and rewrites it from the log on
 * shopify:section:load, so a section reload does not wipe it.
 * Guard: double-install safe (guarded by _probeInstalled flag on window).
 */
(function () {
  'use strict';

  if (window._ironwoodProbeInstalled) return;
  window._ironwoodProbeInstalled = true;

  // Log array — shared across reloads.
  window.IronwoodProbeLog = window.IronwoodProbeLog || [];

  var _nativeAdd = EventTarget.prototype.addEventListener.bind(document);

  function _ts() {
    return new Date().toISOString().slice(11, 23);
  }

  function _tagCountsLine() {
    var mode = window.Shopify && window.Shopify.designMode ? 'designMode' : 'storefront';
    var els = document.querySelectorAll('[data-shopify-editor-block]');
    var counts = {};
    for (var i = 0; i < els.length; i++) {
      var tag = els[i].tagName ? els[i].tagName.toLowerCase() : '?';
      counts[tag] = (counts[tag] || 0) + 1;
    }
    var summary = Object.keys(counts).sort().map(function (t) {
      return t + ':' + counts[t];
    }).join(', ');
    return 'mode:' + mode + ' | [data-shopify-editor-block] total:' + els.length +
      (summary ? ' (' + summary + ')' : '');
  }

  function _postRafSnapshot(triggerType) {
    var accGroups = document.querySelectorAll('ironwood-accordion');
    var accParts = [];
    for (var i = 0; i < accGroups.length; i++) {
      var g = accGroups[i];
      var gid = g.id || ('acc-' + i);
      var openEls = g.querySelectorAll('details[open]');
      var openIds = [];
      for (var j = 0; j < openEls.length; j++) {
        var d = openEls[j];
        var bid = d.id;
        if (!bid) {
          var eb = d.getAttribute('data-shopify-editor-block');
          if (eb) {
            try { bid = JSON.parse(eb).id || eb; } catch (_) { bid = eb; }
          }
        }
        if (!bid) {
          var sum = d.querySelector('summary');
          bid = sum ? sum.textContent.trim().slice(0, 24) : ('idx-' + j);
        }
        openIds.push(bid);
      }
      accParts.push(gid + ':[' + openIds.join(',') + ']');
    }

    var tabGroups = document.querySelectorAll('ironwood-tabs');
    var tabParts = [];
    for (var k = 0; k < tabGroups.length; k++) {
      var tg = tabGroups[k];
      var tid = tg.id || ('tabs-' + k);
      var tabs = tg.querySelectorAll('[role="tab"]');
      var selIdx = -1;
      for (var t = 0; t < tabs.length; t++) {
        if (tabs[t].getAttribute('aria-selected') === 'true') { selIdx = t; break; }
      }
      tabParts.push(tid + ':aria-selected=' + selIdx);
    }

    return '[' + _ts() + '] post-RAF (2 RAF, after ' + triggerType + ') | open-accordion=' +
      (accParts.join('; ') || 'none') + ' | tabs=' + (tabParts.join('; ') || 'none');
  }

  function _buildProbeText() {
    var header = _tagCountsLine();
    var lines = window.IronwoodProbeLog.slice(-80).map(function (e) { return e.line; });
    if (!lines.length) {
      return header + '\n(no probe events yet)\n' + _postRafSnapshot('init');
    }
    return header + '\n' + lines.join('\n');
  }

  function _renderProbe() {
    var pre = document.getElementById('design-mode-probe');
    if (!pre) return;
    pre.textContent = _buildProbeText();
  }

  function _record(line) {
    window.IronwoodProbeLog.push({ ts: _ts(), line: line });
    _renderProbe();
  }

  function _schedulePostRaf(triggerType) {
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        _record(_postRafSnapshot(triggerType));
      });
    });
  }

  function _blockTag(target) {
    if (!target) return 'null';
    var tag = target.tagName ? target.tagName.toLowerCase() : '?';
    var cls = target.className && typeof target.className === 'string' ? '.' + target.className.trim().split(/\s+/).join('.') : '';
    var id = target.id ? '#' + target.id : '';
    var attr = target.getAttribute ? (target.getAttribute('data-shopify-editor-block') || '') : '';
    return tag + id + cls + (attr ? ' [data-shopify-editor-block=' + attr + ']' : '');
  }

  // Capture shopify:block:select/deselect from document
  _nativeAdd.call(document, 'shopify:block:select', function (e) {
    var mode = window.Shopify && window.Shopify.designMode ? 'designMode' : 'storefront';
    var detail = e.detail ? JSON.stringify(e.detail) : 'null';
    var target = _blockTag(e.target);
    _record('[' + _ts() + '] ' + e.type + ' | mode:' + mode + ' | target:' + target + ' | detail:' + detail);
    _schedulePostRaf(e.type);
  }, { capture: true });

  _nativeAdd.call(document, 'shopify:block:deselect', function (e) {
    var mode = window.Shopify && window.Shopify.designMode ? 'designMode' : 'storefront';
    var detail = e.detail ? JSON.stringify(e.detail) : 'null';
    var target = _blockTag(e.target);
    _record('[' + _ts() + '] ' + e.type + ' | mode:' + mode + ' | target:' + target + ' | detail:' + detail);
    _schedulePostRaf(e.type);
  }, { capture: true });

  _nativeAdd.call(document, 'shopify:section:load', function (e) {
    var sectionId = e.detail && e.detail.sectionId ? e.detail.sectionId : '?';
    _record('[' + _ts() + '] ' + e.type + ' | sectionId:' + sectionId);
    // Re-render probe pre after section load re-renders the DOM, and log 2-RAF state
    requestAnimationFrame(function () { _renderProbe(); });
    _schedulePostRaf(e.type);
  }, { capture: true });

  _nativeAdd.call(document, 'shopify:section:unload', function (e) {
    var sectionId = e.detail && e.detail.sectionId ? e.detail.sectionId : '?';
    _record('[' + _ts() + '] ' + e.type + ' | sectionId:' + sectionId);
  }, { capture: true });

  _nativeAdd.call(document, 'shopify:section:reorder', function (e) {
    _record('[' + _ts() + '] ' + e.type);
  }, { capture: true });

  window.IronwoodProbeText = function () {
    _renderProbe();
    var pre = document.getElementById('design-mode-probe');
    return pre ? pre.textContent : _buildProbeText();
  };

  // Also do an initial render if page already has the pre
  document.addEventListener('DOMContentLoaded', _renderProbe, { once: true });
  // If DOM already loaded (classic script may run after)
  if (document.readyState !== 'loading') _renderProbe();

  console.info('[IronwoodInstrument] Design-mode probe installed (IronwoodProbeLog, uncounted).');
}());
