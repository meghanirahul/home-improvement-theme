/**
 * core-request.test.mjs — Node:test unit tests for core--request.js
 *
 * Stubs globalThis.fetch, window, AbortController, AbortSignal.
 * Tests: abort + sequence token, POST serial queue, timeout typed error,
 * HTTP error status ok:false, invalid JSON typed error, customer-safe message.
 *
 * IMPORTANT: core--request.js is a module with top-level Map state (_activeGets,
 * _postQueues, _seq). Node ESM caches modules, so all tests share one instance.
 * Tests use unique keys to avoid cross-contamination.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

// ── Browser-global stubs ──────────────────────────────────────────────────────
globalThis.window = {
  Shopify: {
    locale: 'en',
    shop:   'myshop.myshopify.com',
    routes: { root: '/' },
    designMode: false,
  },
  __IRONWOOD_DEV__: false,
  themeI18n: {
    accessibility: { error_generic: 'An error occurred. Please try again.' },
  },
};
// Let window props also be accessible as globals where the module reads them
globalThis.themeI18n = globalThis.window.themeI18n;

// ── Helpers to build fake Response objects ────────────────────────────────────

function makeJsonResponse(data, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    url: 'http://test/api',
    headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'application/json' : null },
    json: async () => data,
  };
}

function makeHtmlResponse(body = '<html><body>Not Found</body></html>', status = 404) {
  return {
    ok: status >= 200 && status < 300,
    status,
    url: 'http://test/api',
    headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'text/html' : null },
    json: async () => { throw new SyntaxError('Unexpected token <'); },
    text: async () => body,
  };
}

function makeErrorResponse(status = 404) {
  return {
    ok: false,
    status,
    url: 'http://test/api',
    headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'application/json' : null },
    json: async () => ({ description: 'Not found' }),
  };
}

// ── Import module under test ──────────────────────────────────────────────────
const { get, post, getRoot, buildUrl } = await import('../../assets/core--request.js');

// ── Helper: unique key per test ───────────────────────────────────────────────
let _keyIdx = 0;
const key = () => `test-key-${_keyIdx++}`;

// ── Tests: getRoot / buildUrl ─────────────────────────────────────────────────

describe('request — getRoot / buildUrl', () => {
  test('getRoot returns Shopify routes root', () => {
    assert.equal(getRoot(), '/');
  });

  test('buildUrl prepends root without double-slash', () => {
    assert.equal(buildUrl('products/my-handle.js'), '/products/my-handle.js');
  });
});

// ── Tests: abort + sequence token ────────────────────────────────────────────

describe('request — GET abort + sequence token', () => {
  test('first GET aborted when second for same key starts; second returns ok', async () => {
    // Track which call we are on
    let callCount = 0;
    let firstAborted = false;

    globalThis.fetch = async (url, opts) => {
      callCount++;
      const myCall = callCount;
      return new Promise((resolve, reject) => {
        // Listen for abort on this call's signal
        opts.signal?.addEventListener('abort', () => {
          if (myCall === 1) {
            firstAborted = true;
            reject(Object.assign(new DOMException('aborted', 'AbortError')));
          }
        });
        if (myCall === 2) {
          // Second call resolves immediately
          resolve(makeJsonResponse({ result: 'second' }));
        }
        // First call just waits to be aborted
      });
    };

    const k = key();
    const [r1, r2] = await Promise.all([
      get('http://test/a', k),
      // Small delay so get() registers first call before second starts
      new Promise(r => setTimeout(r, 5)).then(() => get('http://test/a', k)),
    ]);

    assert.equal(firstAborted, true, 'first call signal was aborted');
    assert.equal(r1.aborted, true,   'first result is aborted');
    assert.equal(r2.ok, true,        'second result ok');
    assert.deepEqual(r2.data, { result: 'second' });
  });
});

// ── Tests: HTTP error status ──────────────────────────────────────────────────

describe('request — HTTP 404 → ok:false typed error', () => {
  test('404 response returns ok:false with customer-safe message', async () => {
    globalThis.fetch = async () => makeErrorResponse(404);
    const result = await get('http://test/missing', key());
    assert.equal(result.ok, false);
    assert.equal(result.aborted, false);
    assert.equal(result.status, 404);
    assert.deepEqual(result.data, { description: 'Not found' });
    // Message must be customer-safe (no "404", no "status", no stack trace)
    assert.ok(result.error, 'error message should be set');
    assert.ok(!result.error.includes('404'),    'no status code in customer message');
    assert.ok(!result.error.includes('stack'),  'no stack trace');
    assert.ok(!result.error.toLowerCase().includes('http'), 'no "http" jargon');
  });
});

// ── Tests: HTML body where JSON expected ─────────────────────────────────────

describe('request — HTML body where JSON expected', () => {
  test('non-JSON content-type → ok:false with customer-safe message', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      url: 'http://test/api',
      headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'text/html; charset=utf-8' : null },
      json: async () => { throw new SyntaxError('Unexpected token'); },
    });
    const result = await get('http://test/api', key());
    assert.equal(result.ok, false);
    assert.ok(result.error, 'error message set');
    assert.ok(!result.error.includes('SyntaxError'), 'no internal error name');
    assert.ok(!result.error.toLowerCase().includes('token'), 'no parse jargon');
  });
});

// ── Tests: tiny timeout ───────────────────────────────────────────────────────

describe('request — tiny timeout → typed error', () => {
  test('timeout fires → aborted:true (or ok:false), no jargon in error', async () => {
    globalThis.fetch = async (url, opts) => {
      return new Promise((resolve, reject) => {
        opts.signal?.addEventListener('abort', () => {
          reject(Object.assign(new DOMException('timeout', 'TimeoutError')));
        });
        // Never resolves naturally
      });
    };
    const keepAlive = setInterval(() => {}, 10);
    let result;
    try {
      result = await get('http://test/slow', key(), { timeout: 1 });
    } finally {
      clearInterval(keepAlive);
    }
    // Timeout signals are treated as aborted — result.aborted may be true
    // OR ok:false with error; either is acceptable; must not expose jargon.
    assert.equal(result.ok, false, 'timed-out request not ok');
    if (result.error) {
      assert.ok(!result.error.includes('TimeoutError'), 'no internal DOMException name');
      assert.ok(!result.error.includes('stack'),        'no stack trace');
    }
  });
});

// ── Tests: POST serial queue ──────────────────────────────────────────────────

describe('request — POST serial queue', () => {
  test('two POSTs to same key are serialised (second waits for first)', async () => {
    const order = [];
    let firstResolve;

    globalThis.fetch = async (url, opts) => {
      const isFirst = order.length === 0;
      order.push(isFirst ? 'start-1' : 'start-2');
      if (isFirst) {
        // First POST hangs until firstResolve is called
        await new Promise(r => { firstResolve = r; });
        order.push('end-1');
      } else {
        order.push('end-2');
      }
      return makeJsonResponse({ ok: true });
    };

    const qk = key();
    const p1 = post('http://test/cart', { items: [] }, qk);
    const p2 = post('http://test/cart', { items: [] }, qk);

    // Let both register, then resolve first
    await new Promise(r => setTimeout(r, 10));
    firstResolve();

    await Promise.all([p1, p2]);

    // start-2 must come after end-1 (second POST waited for first to finish)
    const idx_end1   = order.indexOf('end-1');
    const idx_start2 = order.indexOf('start-2');
    assert.ok(idx_start2 > idx_end1, `serial: start-2(${idx_start2}) must follow end-1(${idx_end1})`);
  });

  test('POST result.aborted is always false even on network error', async () => {
    globalThis.fetch = async () => { throw new Error('network down'); };
    const result = await post('http://test/fail', {}, key());
    assert.equal(result.aborted, false, 'POST must never be marked aborted');
    assert.equal(result.ok, false);
  });
});

// ── Tests: customer-safe message ──────────────────────────────────────────────

describe('request — customer-safe message has no stack/status jargon', () => {
  test('error.message matches themeI18n error_generic', async () => {
    globalThis.fetch = async () => makeErrorResponse(500);
    const result = await get('http://test/err', key());
    // The customer message is from window.themeI18n.accessibility.error_generic
    assert.equal(result.error, 'An error occurred. Please try again.');
  });
});

// ── Tests: A1 Content-Type-agnostic JSON parsing + FormData headers ───────────

describe('request — A1 JSON body regardless of Content-Type', () => {
  test('200 text/javascript JSON → ok:true with parsed data', async () => {
    globalThis.fetch = async () => ({
      ok: true,
      status: 200,
      url: 'http://test/cart/add.js',
      headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'text/javascript; charset=utf-8' : null },
      json: async () => ({ id: 123, quantity: 1 }),
    });
    const result = await get('http://test/cart/add.js', key());
    assert.equal(result.ok, true);
    assert.deepEqual(result.data, { id: 123, quantity: 1 });
    assert.equal(result.error, null);
  });

  test('422 text/javascript JSON → ok:false with status 422 and server message body', async () => {
    const body = { status: 422, message: 'Cart Error', description: 'All 2 items are in your cart.' };
    globalThis.fetch = async () => ({
      ok: false,
      status: 422,
      url: 'http://test/cart/add.js',
      headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'text/javascript; charset=utf-8' : null },
      json: async () => body,
    });
    const result = await post('http://test/cart/add.js', { id: 123, quantity: 3 }, key());
    assert.equal(result.ok, false);
    assert.equal(result.status, 422);
    assert.equal(result.aborted, false);
    assert.deepEqual(result.data, body);
    assert.equal(result.data.description, 'All 2 items are in your cart.');
  });

  test('200 text/html non-JSON body → ok:false with customer-safe error', async () => {
    globalThis.fetch = async () => makeHtmlResponse('<html><body>Login</body></html>', 200);
    const result = await get('http://test/cart.js', key());
    assert.equal(result.ok, false);
    assert.ok(result.error);
    assert.ok(!result.error.includes('SyntaxError'));
  });

  test('POST FormData sends Accept: application/json and never Content-Type', async () => {
    let seenHeaders = null;
    globalThis.fetch = async (url, opts) => {
      seenHeaders = opts.headers;
      return {
        ok: true,
        status: 200,
        url,
        headers: { get: (h) => h.toLowerCase() === 'content-type' ? 'text/javascript' : null },
        json: async () => ({ id: 1 }),
      };
    };
    const fd = new FormData();
    fd.append('id', '1');
    const result = await post('http://test/cart/add.js', fd, key(), {
      fetchOptions: { headers: { 'Content-Type': 'multipart/form-data', 'X-Test': '1' } },
    });
    assert.equal(result.ok, true);
    assert.equal(seenHeaders.Accept, 'application/json');
    assert.equal(seenHeaders['X-Test'], '1');
    const headerKeys = Object.keys(seenHeaders).map((k) => k.toLowerCase());
    assert.equal(headerKeys.includes('content-type'), false);
  });
});
