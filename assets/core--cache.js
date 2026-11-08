/**
 * core--cache.js — Ironwood TTL cache factory.
 *
 * Creates small, bounded in-memory caches suitable for public GET responses
 * (predictive search, product data, recommendations, etc.).
 *
 * Requirements: API-027, API-028, API-032.
 *
 * Rules
 * -----
 * - Cart data and customer data must NEVER be cached (API-026).
 * - Each cache defines: key, TTL, maxEntries (oldest-first eviction),
 *   optional validator, locale-awareness.
 * - In-flight GET de-duplication: identical concurrent calls share one Promise;
 *   the second caller awaits the first without issuing a duplicate request.
 *
 * @module core--cache
 */

/**
 * @typedef {Object} CacheEntry
 * @property {*}      value     - Cached value.
 * @property {number} expiresAt - Epoch ms when this entry expires.
 */

/**
 * @typedef {Object} CacheOptions
 * @property {number}   ttl        - Time-to-live in milliseconds.
 * @property {number}   maxEntries - Maximum entries before oldest-first eviction.
 * @property {Function} [validator]- Optional fn(value) → boolean; rejects stale shapes.
 * @property {boolean}  [localeAware=true] - Prefix all keys with the current locale.
 */

/**
 * Creates a new TTL cache instance.
 *
 * @param {CacheOptions} options
 * @returns {Cache}
 */
export function createCache({
  ttl,
  maxEntries,
  validator = null,
  localeAware = true,
} = {}) {
  if (!ttl || ttl <= 0) throw new Error('[Ironwood/cache] ttl must be a positive number');
  if (!maxEntries || maxEntries <= 0) throw new Error('[Ironwood/cache] maxEntries must be a positive number');

  /** @type {Map<string, CacheEntry>} Ordered by insertion (oldest first). */
  const _store = new Map();

  /** @type {Map<string, Promise<*>>} In-flight de-duplication. */
  const _inflight = new Map();

  /**
   * Resolves the cache key, prepending locale when localeAware.
   * @param {string} key
   * @returns {string}
   */
  function _resolveKey(key) {
    if (!localeAware) return key;
    const locale = window.Shopify?.locale ?? 'en';
    return `${locale}:${key}`;
  }

  /**
   * Removes a single entry from the store.
   * @param {string} resolved - Already-resolved key.
   */
  function _evict(resolved) {
    _store.delete(resolved);
  }

  /** Evicts all expired entries. */
  function _pruneExpired() {
    const now = Date.now();
    for (const [k, entry] of _store) {
      if (entry.expiresAt <= now) _evict(k);
    }
  }

  /**
   * Retrieves a value from the cache.
   *
   * @param {string} key
   * @returns {*|undefined} The cached value, or undefined on miss/expiry.
   */
  function get(key) {
    const resolved = _resolveKey(key);
    const entry = _store.get(resolved);
    if (!entry) return undefined;
    if (entry.expiresAt <= Date.now()) {
      _evict(resolved);
      return undefined;
    }
    if (validator && !validator(entry.value)) {
      _evict(resolved);
      return undefined;
    }
    return entry.value;
  }

  /**
   * Stores a value in the cache.
   * Evicts expired entries first; if still at capacity, removes the oldest.
   *
   * @param {string} key
   * @param {*}      value
   */
  function set(key, value) {
    const resolved = _resolveKey(key);
    _pruneExpired();

    // Evict oldest entry if at capacity (and not replacing existing key).
    if (!_store.has(resolved) && _store.size >= maxEntries) {
      const oldest = _store.keys().next().value;
      if (oldest !== undefined) _evict(oldest);
    }

    // Re-insert at the end (newest) to maintain insertion order.
    _store.delete(resolved);
    _store.set(resolved, { value, expiresAt: Date.now() + ttl });
  }

  /**
   * Deletes a cache entry by key.
   * @param {string} key
   */
  function del(key) {
    _store.delete(_resolveKey(key));
    _inflight.delete(_resolveKey(key));
  }

  /** Clears all cache entries. */
  function clear() {
    _store.clear();
    _inflight.clear();
  }

  /**
   * De-duplicates in-flight GET requests.
   * If an identical key is already in-flight, returns the same Promise.
   * On resolution the result is written to the cache; on rejection the
   * in-flight entry is cleaned up without caching.
   *
   * @param {string}            key    - Cache key.
   * @param {Function}          loader - Async () => value.  Called at most once per key.
   * @returns {Promise<*>}
   */
  async function getOrFetch(key, loader) {
    const hit = get(key);
    if (hit !== undefined) return hit;

    const resolved = _resolveKey(key);
    if (_inflight.has(resolved)) return _inflight.get(resolved);

    const promise = Promise.resolve()
      .then(() => loader())
      .then((value) => {
        set(key, value);
        _inflight.delete(resolved);
        return value;
      })
      .catch((err) => {
        _inflight.delete(resolved);
        throw err;
      });

    _inflight.set(resolved, promise);
    return promise;
  }

  /**
   * Returns cache diagnostics (entry count, in-flight count).
   * Useful for console tests without exposing internals.
   *
   * @returns {{ size: number, inflight: number }}
   */
  function stats() {
    return { size: _store.size, inflight: _inflight.size };
  }

  return { get, set, del, clear, getOrFetch, stats };
}
