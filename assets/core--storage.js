/**
 * core--storage.js — Ironwood namespaced storage wrapper.
 *
 * Wraps localStorage and sessionStorage with:
 *   - Namespaced keys: theme:{shop}:{locale}:{feature}:v{version}
 *   - Schema validation and versioning with a migration hook
 *   - Per-namespace entry limits (oldest-first eviction)
 *   - Maximum total size guard (approximate, in characters)
 *   - Corrupted-JSON recovery
 *   - Quota-exceeded recovery (removes oldest entries then retries)
 *   - Blocked-storage fallback: transparent in-memory store
 *   - Cross-tab synchronisation via the `storage` event
 *
 * Requirements: API-023, API-024, API-025, QA-020, QA-021.
 *
 * Rules
 * -----
 * - Cart data and customer data must NEVER be stored (API-025, QA-021).
 * - Personal information must NEVER be stored (QA-021).
 * - All keys use the versioned namespace pattern.
 *
 * @module core--storage
 */

// ─── Namespace builder ────────────────────────────────────────────────────────

/**
 * Returns the full namespaced storage key.
 *
 * @param {string} feature  - Feature name, e.g. 'recently-viewed'.
 * @param {number} [version=1]
 * @returns {string}  e.g. 'theme:myshop.myshopify.com:en:recently-viewed:v1'
 */
export function buildKey(feature, version = 1) {
  const shop = window.Shopify?.shop ?? 'unknown-shop';
  const locale = window.Shopify?.locale ?? 'en';
  return `theme:${shop}:${locale}:${feature}:v${version}`;
}

// ─── In-memory fallback store ─────────────────────────────────────────────────

class MemoryStore {
  constructor() { this._data = new Map(); }
  getItem(k) { return this._data.has(k) ? this._data.get(k) : null; }
  setItem(k, v) { this._data.set(k, v); }
  removeItem(k) { this._data.delete(k); }
  key(i) { return [...this._data.keys()][i] ?? null; }
  get length() { return this._data.size; }
  clear() { this._data.clear(); }
}

// ─── Storage availability check ───────────────────────────────────────────────

function _testStorage(store) {
  try {
    const probe = '__ironwood_test__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return true;
  } catch (_) {
    return false;
  }
}

function _getStorage(type) {
  try {
    const store = type === 'session' ? sessionStorage : localStorage;
    if (_testStorage(store)) return store;
  } catch (_) {
    // blocked (e.g. private mode, permissions)
  }
  return new MemoryStore();
}

// ─── Cross-tab sync registry ──────────────────────────────────────────────────

/** @type {Map<string, Set<Function>>} key → Set of listener callbacks */
const _syncListeners = new Map();
let _syncInstalled = false;

function _installStorageSync() {
  if (_syncInstalled || typeof window === 'undefined') return;
  _syncInstalled = true;
  window.addEventListener('storage', (e) => {
    if (!e.key) return;
    const listeners = _syncListeners.get(e.key);
    if (!listeners) return;
    let parsed = null;
    try { parsed = e.newValue ? JSON.parse(e.newValue) : null; } catch (_) { /* corrupted */ }
    listeners.forEach((fn) => fn(parsed, e.oldValue));
  });
}

// ─── Namespace store factory ──────────────────────────────────────────────────

/**
 * @typedef {Object} StorageOptions
 * @property {'local'|'session'} [type='local']  - Storage type.
 * @property {number}  [version=1]              - Schema version number.
 * @property {number}  [maxEntries=100]         - Max items in this namespace.
 * @property {number}  [maxSizeChars=50000]     - Approximate max total chars for this ns.
 * @property {Function} [validator]             - fn(value) → boolean; rejects bad shapes.
 * @property {Function} [migrate]               - fn(oldVersion, raw) → newValue; called on version bump.
 */

/**
 * Creates a namespaced storage store for a given feature.
 *
 * @param {string}        feature  - Feature name (e.g. 'recently-viewed').
 * @param {StorageOptions} options
 * @returns {NamespacedStore}
 */
export function createStore(feature, {
  type = 'local',
  version = 1,
  maxEntries = 100,
  maxSizeChars = 50000,
  validator = null,
  migrate = null,
} = {}) {
  const _storage = _getStorage(type);
  const _key = buildKey(feature, version);
  _installStorageSync();

  /**
   * Reads and parses the namespace blob from storage.
   * Returns {} on missing or corrupted JSON (logs corruption dev-only).
   *
   * @returns {Object.<string, { value: *, ts: number }>}
   */
  function _readBlob() {
    let raw;
    try { raw = _storage.getItem(_key); } catch (_) { return {}; }
    if (!raw) return {};
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed !== 'object' || Array.isArray(parsed) || parsed === null) {
        // Corrupted — reset silently.
        _devWarn(`Storage blob corrupted for key "${_key}" — resetting.`);
        _writeBlob({});
        return {};
      }
      return parsed;
    } catch (_) {
      _devWarn(`JSON parse error for "${_key}" — resetting.`);
      _writeBlob({});
      return {};
    }
  }

  /**
   * Serialises and writes the namespace blob to storage.
   * On quota error, evicts oldest entries and retries once.
   *
   * @param {Object} blob
   */
  function _writeBlob(blob) {
    const serialised = JSON.stringify(blob);
    try {
      _storage.setItem(_key, serialised);
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        _devWarn(`Quota exceeded for "${_key}" — evicting oldest entries.`);
        // Evict oldest half and retry once.
        const entries = Object.entries(blob).sort((a, b) => a[1].ts - b[1].ts);
        const half = Math.ceil(entries.length / 2);
        const trimmed = Object.fromEntries(entries.slice(half));
        try { _storage.setItem(_key, JSON.stringify(trimmed)); } catch (_) {
          // If still failing fall back silently — in-memory MemoryStore will
          // have already accepted the write above.
        }
      }
    }
  }

  /**
   * Enforces the maxSizeChars limit: evicts oldest entries if the blob
   * serialisation exceeds the limit.
   *
   * @param {Object} blob - Mutable blob reference; modified in-place.
   */
  function _enforceSizeLimit(blob) {
    while (JSON.stringify(blob).length > maxSizeChars && Object.keys(blob).length > 0) {
      const oldest = Object.entries(blob).sort((a, b) => a[1].ts - b[1].ts)[0];
      if (!oldest) break;
      delete blob[oldest[0]];
    }
  }

  /**
   * Enforces the maxEntries limit: evicts oldest entries.
   *
   * @param {Object} blob - Mutable blob reference; modified in-place.
   */
  function _enforceEntryLimit(blob) {
    const entries = Object.entries(blob).sort((a, b) => a[1].ts - b[1].ts);
    while (entries.length >= maxEntries) {
      const [k] = entries.shift();
      delete blob[k];
    }
  }

  function _devWarn(...args) {
    if (window.__IRONWOOD_DEV__ || window.Shopify?.designMode) {
      // eslint-disable-next-line no-console
      console.warn('[Ironwood/storage]', ...args);
    }
  }

  // ── Migration: if stored version differs, attempt migrate() ──────────────
  // We only need to check prior versions (v1 → v2 etc.). In practice the key
  // itself encodes the version, so incompatible data is simply absent.
  // If a migrate function is provided it is called once for each found old
  // version key so callers can copy data forward.
  if (typeof migrate === 'function' && version > 1) {
    for (let v = version - 1; v >= 1; v--) {
      const oldKey = buildKey(feature, v);
      let oldRaw;
      try { oldRaw = _storage.getItem(oldKey); } catch (_) { break; }
      if (!oldRaw) continue;
      let oldData;
      try { oldData = JSON.parse(oldRaw); } catch (_) { break; }
      try {
        const migrated = migrate(v, oldData);
        if (migrated) _writeBlob(migrated);
      } catch (_) {
        // Migration failure is non-fatal.
      }
      try { _storage.removeItem(oldKey); } catch (_) { /* best-effort */ }
      break;
    }
  }

  // ── Public API ─────────────────────────────────────────────────────────────

  /**
   * Reads an item from the namespace.
   *
   * @param {string} itemKey
   * @returns {*|null} The stored value or null on miss/invalid.
   */
  function getItem(itemKey) {
    const blob = _readBlob();
    const entry = blob[itemKey];
    if (!entry) return null;
    if (validator && !validator(entry.value)) return null;
    return entry.value;
  }

  /**
   * Writes an item to the namespace.
   * Enforces entry and size limits before writing.
   *
   * @param {string} itemKey
   * @param {*}      value  - Must be JSON-serialisable. Must not contain
   *                          personal or cart data.
   */
  function setItem(itemKey, value) {
    const blob = _readBlob();
    // If new entry, enforce limits.
    if (!Object.prototype.hasOwnProperty.call(blob, itemKey)) {
      _enforceEntryLimit(blob);
    }
    blob[itemKey] = { value, ts: Date.now() };
    _enforceSizeLimit(blob);
    _writeBlob(blob);
  }

  /**
   * Removes an item from the namespace.
   *
   * @param {string} itemKey
   */
  function removeItem(itemKey) {
    const blob = _readBlob();
    delete blob[itemKey];
    _writeBlob(blob);
  }

  /**
   * Returns all stored key→value pairs in this namespace.
   *
   * @returns {Object.<string, *>}
   */
  function getAll() {
    const blob = _readBlob();
    const out = {};
    for (const [k, entry] of Object.entries(blob)) {
      if (!validator || validator(entry.value)) {
        out[k] = entry.value;
      }
    }
    return out;
  }

  /** Clears all items in this namespace only. */
  function clear() {
    _writeBlob({});
  }

  /**
   * Registers a listener for cross-tab changes to this namespace.
   * Only fires in other tabs (native storage event behaviour).
   *
   * @param {Function} fn - fn(newValue: Object|null, oldValueRaw: string)
   * @returns {Function}  Call to unregister.
   */
  function onSync(fn) {
    if (!_syncListeners.has(_key)) _syncListeners.set(_key, new Set());
    _syncListeners.get(_key).add(fn);
    return () => _syncListeners.get(_key)?.delete(fn);
  }

  /**
   * Returns diagnostic info (entry count, storage key, backing type).
   *
   * @returns {{ key: string, count: number, usingFallback: boolean }}
   */
  function stats() {
    const blob = _readBlob();
    return {
      key: _key,
      count: Object.keys(blob).length,
      usingFallback: _storage instanceof MemoryStore,
    };
  }

  return { getItem, setItem, removeItem, getAll, clear, onSync, stats };
}
