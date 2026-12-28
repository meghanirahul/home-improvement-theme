/**
 * core--request.js — Ironwood fetch wrapper.
 *
 * Provides locale-aware, AbortController-managed, timeout-guarded HTTP
 * requests with one normalised result shape.  No cart business logic lives
 * here (Phase 4).
 *
 * Requirements: API-009–015, RDM-012a, QA-022–024, JS-017.
 *
 * Key design points
 * -----------------
 * - GET requests: keyed AbortController + sequence token so a newer call for
 *   the same key cancels the previous one; stale responses are discarded
 *   before the caller sees them.
 * - POST/state-changing requests: never auto-aborted, never auto-retried.
 *   Uncertain outcomes are reconciled by the caller via /cart.js (API-012,
 *   API-013).
 * - Serial queue for POSTs: a second POST to the same resource waits for the
 *   first to settle.
 * - Customer-safe error messages come from locale keys (window.themeI18n).
 *   Dev-only diagnostics go to console.error guarded by __DEV__.
 * - Result shape: { ok, data, error, aborted } — never throws.
 *
 * @module core--request
 */

// ─── Locale helpers ───────────────────────────────────────────────────────────

/** @returns {string} Customer-safe generic error message from locale. */
function _genericError() {
  return (
    window.themeI18n?.accessibility?.error_generic ??
    'An error occurred. Please try again.'
  );
}

/** Dev-only console.error — strips output in production. */
function _devError(...args) {
  if (
    typeof window !== 'undefined' &&
    (window.__IRONWOOD_DEV__ || window.Shopify?.designMode)
  ) {
    // eslint-disable-next-line no-console
    console.error('[Ironwood/request]', ...args);
  }
}

// ─── Locale-aware base URL ────────────────────────────────────────────────────

/**
 * Returns the locale-aware root used as prefix for all Shopify Ajax API calls.
 * Falls back to '/' when window.Shopify is not yet initialised.
 *
 * @returns {string}
 */
export function getRoot() {
  return window.Shopify?.routes?.root ?? '/';
}

/**
 * Builds a full URL from a path, prepending the locale-aware root.
 * Avoids double-slash when root already ends with '/'.
 *
 * @param {string} path - e.g. 'products/my-handle.js'
 * @returns {string}
 */
export function buildUrl(path) {
  const root = getRoot().replace(/\/$/, '');
  const clean = path.replace(/^\//, '');
  return `${root}/${clean}`;
}

// ─── Request tracking ─────────────────────────────────────────────────────────

/**
 * Active GET controllers keyed by request key.
 * @type {Map<string, { controller: AbortController, seq: number }>}
 */
const _activeGets = new Map();

/**
 * Serial POST queues keyed by queue key.
 * Each entry is a Promise chain so POSTs to the same resource are serialised.
 * @type {Map<string, Promise<void>>}
 */
const _postQueues = new Map();

/** Monotonically increasing sequence counter for stale-response detection. */
let _seq = 0;

// ─── Core result shape ────────────────────────────────────────────────────────

/**
 * @typedef {Object} RequestResult
 * @property {boolean}      ok      - true when the request succeeded.
 * @property {*}            data    - Parsed JSON response (null on failure).
 * @property {string|null}  error   - Customer-safe error message (null on success).
 * @property {boolean}      aborted - true when the request was intentionally aborted.
 */

/** @returns {RequestResult} */
function _ok(data) {
  return { ok: true, data, error: null, aborted: false };
}

/** @returns {RequestResult} */
function _fail(message, aborted = false, status = 0, data = null) {
  return { ok: false, data, error: message, aborted, status };
}

// ─── Timeout helper ───────────────────────────────────────────────────────────

/** Default request timeout in ms (8 s). Override via requestOptions.timeout. */
const DEFAULT_TIMEOUT_MS = 8000;

/**
 * Returns a combined AbortSignal that fires on the first of:
 *   - the provided signal
 *   - a timeout
 *
 * Uses AbortSignal.any() where available, falls back to manual linking.
 *
 * @param {AbortSignal} signal
 * @param {number}      ms
 * @returns {{ combined: AbortSignal, clearTimeout: Function }}
 */
function _withTimeout(signal, ms) {
  if (typeof AbortSignal.timeout === 'function') {
    const timeoutSignal = AbortSignal.timeout(ms);
    if (typeof AbortSignal.any === 'function') {
      return {
        combined: AbortSignal.any([signal, timeoutSignal]),
        clearTimeout: () => {},
      };
    }
  }
  // Fallback: manual timeout that aborts the same controller
  const tc = new AbortController();
  const id = setTimeout(() => tc.abort(new DOMException('Timeout', 'TimeoutError')), ms);
  // Link incoming signal → tc
  signal.addEventListener('abort', () => tc.abort(signal.reason), { once: true });
  return {
    combined: tc.signal,
    clearTimeout: () => clearTimeout(id),
  };
}

// ─── Response validation ──────────────────────────────────────────────────────

/**
 * Validates HTTP status and parses JSON.
 * Returns { data } on success or throws an Error with a customer-safe message.
 *
 * @param {Response} response
 * @returns {Promise<*>}
 */
async function _parseResponse(response) {
  if (!response.ok) {
    // Parse Shopify-formatted error body so callers can surface description/message.
    let body = null;
    let detail = '';
    try {
      body = await response.json();
      detail = body?.description ?? body?.message ?? JSON.stringify(body);
    } catch (_) {
      body = null;
    }
    _devError(`HTTP ${response.status} ${response.url}`, detail);
    throw Object.assign(new Error(_genericError()), { httpStatus: response.status, body });
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    _devError('Non-JSON response', response.url, contentType);
    throw new Error(_genericError());
  }

  let json;
  try {
    json = await response.json();
  } catch (e) {
    _devError('Invalid JSON from', response.url, e.message);
    throw new Error(_genericError());
  }

  return json;
}

// ─── GET — abortable, stale-response protected ───────────────────────────────

/**
 * Sends a GET request.  Cancels any previous in-flight GET for the same key.
 * If the response arrives after a newer request has started (stale), it is
 * silently discarded and the result is treated as aborted.
 *
 * @param {string} url         - Full URL to fetch.
 * @param {string} [key=url]   - Deduplication key (defaults to the URL).
 * @param {Object} [options]
 * @param {number} [options.timeout=8000] - Timeout in ms.
 * @param {Object} [options.fetchOptions] - Extra fetch() options (headers, etc.).
 * @returns {Promise<RequestResult>}
 */
export async function get(url, key = url, { timeout = DEFAULT_TIMEOUT_MS, fetchOptions = {} } = {}) {
  // Cancel any existing GET for this key.
  const existing = _activeGets.get(key);
  if (existing) {
    existing.controller.abort();
  }

  const controller = new AbortController();
  const mySeq = ++_seq;
  _activeGets.set(key, { controller, seq: mySeq });

  const { combined, clearTimeout: clear } = _withTimeout(controller.signal, timeout);

  try {
    const response = await fetch(url, {
      method: 'GET',
      ...fetchOptions,
      signal: combined,
    });
    clear();

    // Stale check: if a newer GET for this key has started, discard.
    const current = _activeGets.get(key);
    if (!current || current.seq !== mySeq) {
      return _fail(null, true);
    }

    _activeGets.delete(key);
    const data = await _parseResponse(response);
    return _ok(data);
  } catch (err) {
    clear();
    // Only remove our own entry — a newer GET may have already replaced it.
    const current = _activeGets.get(key);
    if (current && current.seq === mySeq) {
      _activeGets.delete(key);
    }

    if (err.name === 'AbortError' || err.name === 'TimeoutError') {
      return _fail(null, true, 0, null);
    }
    return _fail(err.message || _genericError(), false, err.httpStatus ?? 0, err.body ?? null);
  }
}

// ─── POST — serial queue, never aborted, never retried ───────────────────────

/**
 * Sends a POST request.  POSTs to the same queueKey are serialised to avoid
 * conflicting mutations.  A POST is never automatically aborted or retried —
 * uncertain outcomes are reconciled by the caller via /cart.js (API-012).
 *
 * @param {string} url              - Full URL to fetch.
 * @param {Object|FormData} body    - Request body.
 * @param {string} [queueKey=url]  - Serialisation key (defaults to the URL).
 * @param {Object} [options]
 * @param {number} [options.timeout=8000]    - Timeout in ms.
 * @param {Object} [options.fetchOptions]    - Extra fetch() options (headers, etc.).
 * @returns {Promise<RequestResult>}
 */
export function post(url, body, queueKey = url, { timeout = DEFAULT_TIMEOUT_MS, fetchOptions = {} } = {}) {
  // Chain this POST onto the queue for this key.
  const prev = _postQueues.get(queueKey) ?? Promise.resolve();

  const next = prev.then(async () => {
    const controller = new AbortController();
    const { combined, clearTimeout: clear } = _withTimeout(controller.signal, timeout);

    const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
    const { headers: extraHeaders, ...restFetchOptions } = fetchOptions;
    let headers;
    if (isFormData) {
      headers = {};
      if (extraHeaders && typeof extraHeaders === 'object') {
        for (const [k, v] of Object.entries(extraHeaders)) {
          if (k.toLowerCase() !== 'content-type') headers[k] = v;
        }
      }
    } else {
      headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(extraHeaders || {}),
      };
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: isFormData ? body : JSON.stringify(body),
        ...restFetchOptions,
        signal: combined,
      });
      clear();
      const data = await _parseResponse(response);
      return _ok(data);
    } catch (err) {
      clear();
      // POSTs return failure but are NEVER marked aborted — the outcome is uncertain.
      // Caller must reconcile via GET /cart.js.
      _devError('POST failed', url, err.message);
      return _fail(err.message || _genericError(), false, err.httpStatus ?? 0, err.body ?? null);
    }
  });

  // Store the new tail so the next POST queues behind it.
  _postQueues.set(queueKey, next.then(() => {}, () => {}));

  return next;
}

// ─── Abort helper ─────────────────────────────────────────────────────────────

/**
 * Explicitly cancels an in-flight GET for the given key.
 * No-op if no request is active for that key.
 *
 * @param {string} key
 */
export function abort(key) {
  const entry = _activeGets.get(key);
  if (entry) {
    // Abort the controller only. The map entry is deleted by the catch block
    // in get(), which owns the guard (seq check). Deleting here would race
    // against a newer GET that may have already replaced this entry.
    entry.controller.abort();
  }
}
