import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.resolve(__dirname, '..', '..', 'assets');

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@ironwood/')) {
      const file = specifier.slice('@ironwood/'.length) + '.js';
      return {
        shortCircuit: true,
        url: pathToFileURL(path.join(ASSETS, file)).href,
      };
    }
    return nextResolve(specifier, context);
  },
});

const realRequest = await import('../../assets/core--request.js');
const { createCart } = await import('../../assets/core--cart.js');
const { EVENTS } = await import('../../assets/core--events.js');

const ROUTES = {
  cart_url: '/en/cart',
  cart_add_url: '/en/cart/add',
  cart_change_url: '/en/cart/change',
  cart_update_url: '/en/cart/update',
};

const origFetch = globalThis.fetch;
const origWindow = globalThis.window;

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

beforeEach(() => {
  globalThis.window = {
    themeI18n: { accessibility: { error_generic: 'Something went wrong.' } },
    Shopify: { routes: { root: '/en/' } },
  };
});

afterEach(() => {
  globalThis.fetch = origFetch;
  globalThis.window = origWindow;
});

test('integration: 422 keeps data.description, runs 1 POST + 1 GET, emits updated then error', async () => {
  const calls = [];
  const events = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ method: init.method || 'GET', url });
    if (init.method === 'POST') {
      return jsonResponse(422, {
        status: 422,
        message: 'Cart Error',
        description: 'Only 2 items left in stock.',
      });
    }
    return jsonResponse(200, { items: [{ key: '1:a', variant_id: 1, quantity: 2 }], item_count: 2 });
  };

  const cart = createCart({
    request: { get: realRequest.get, post: realRequest.post },
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 5);
  assert.deepEqual(calls, [
    { method: 'POST', url: '/en/cart/change.js' },
    { method: 'GET', url: '/en/cart.js' },
  ]);
  assert.equal(res.ok, false);
  assert.equal(res.httpStatus, 422);
  assert.equal(res.errorType, 'rejected');
  assert.equal(res.error, 'Only 2 items left in stock.');
  assert.deepEqual(events.map((e) => e.name), [EVENTS.CART_UPDATED, EVENTS.CART_ERROR]);
  assert.equal(events[1].detail.status, 422);
  assert.equal(events[1].detail.message, 'Only 2 items left in stock.');
});

test('integration: 422 falls back to data.message when description is absent', async () => {
  const events = [];
  globalThis.fetch = async (_url, init = {}) => {
    if (init.method === 'POST') {
      return jsonResponse(422, { status: 422, message: 'Variant not available.' });
    }
    return jsonResponse(200, { items: [], item_count: 0 });
  };

  const cart = createCart({
    request: { get: realRequest.get, post: realRequest.post },
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.add({ id: 42, quantity: 1 });
  assert.equal(res.ok, false);
  assert.equal(res.error, 'Variant not available.');
  assert.deepEqual(events.map((e) => e.name), [EVENTS.CART_UPDATED, EVENTS.CART_ERROR]);
});

test('integration: failed mutation with failed cart GET emits cart:error only', async () => {
  const events = [];
  globalThis.fetch = async (_url, init = {}) => {
    if (init.method === 'POST') {
      return jsonResponse(422, { description: 'Cannot add item.' });
    }
    return jsonResponse(500, { message: 'Server error' });
  };

  const cart = createCart({
    request: { get: realRequest.get, post: realRequest.post },
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 3);
  assert.equal(res.ok, false);
  assert.equal(res.cart, null);
  assert.deepEqual(events.map((e) => e.name), [EVENTS.CART_ERROR]);
  assert.equal(events[0].detail.message, 'Cannot add item.');
});

test('integration: network error performs exactly 1 POST + 1 GET and status 0', async () => {
  const calls = [];
  const events = [];
  globalThis.fetch = async (url, init = {}) => {
    calls.push({ method: init.method || 'GET', url });
    if (init.method === 'POST') {
      throw new TypeError('Failed to fetch');
    }
    return jsonResponse(200, { items: [{ key: '1:a', variant_id: 1, quantity: 1 }], item_count: 1 });
  };

  const cart = createCart({
    request: { get: realRequest.get, post: realRequest.post },
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 4);
  assert.deepEqual(calls, [
    { method: 'POST', url: '/en/cart/change.js' },
    { method: 'GET', url: '/en/cart.js' },
  ]);
  assert.equal(res.ok, false);
  assert.equal(res.httpStatus, 0);
  assert.equal(res.errorType, 'network');
  assert.deepEqual(events.map((e) => e.name), [EVENTS.CART_UPDATED, EVENTS.CART_ERROR]);
});

test('integration: add and change share one serial queue', async () => {
  const log = [];
  let releaseFirst;
  const firstGate = new Promise((r) => {
    releaseFirst = r;
  });

  globalThis.fetch = async (url, init = {}) => {
    log.push(`start:${url}`);
    if (url.endsWith('/add.js')) {
      await firstGate;
      log.push(`end:${url}`);
      return jsonResponse(200, { id: 10, quantity: 1 });
    }
    log.push(`end:${url}`);
    return jsonResponse(200, { items: [{ key: '10:a', variant_id: 10, quantity: 2 }], item_count: 2 });
  };

  const cart = createCart({
    request: { get: realRequest.get, post: realRequest.post },
    routes: ROUTES,
    emit: () => {},
  });

  const pAdd = cart.add({ id: 10, quantity: 1 });
  const pChange = cart.change('10:a', 2);

  await new Promise((r) => setTimeout(r, 20));
  assert.deepEqual(log, ['start:/en/cart/add.js']);

  releaseFirst();
  await Promise.all([pAdd, pChange]);
  assert.deepEqual(log, [
    'start:/en/cart/add.js',
    'end:/en/cart/add.js',
    'start:/en/cart/change.js',
    'end:/en/cart/change.js',
  ]);
});

test('integration: request.post sends FormData unchanged with no Content-Type header', async () => {
  let seenBody = null;
  let seenHeaders = null;
  globalThis.fetch = async (_url, init = {}) => {
    seenBody = init.body;
    seenHeaders = init.headers;
    return jsonResponse(200, { id: 7, quantity: 1 });
  };

  const fd = new FormData();
  fd.append('id', '7');
  fd.append('quantity', '2');
  fd.append('properties[Note]', 'Gift wrap');

  const res = await realRequest.post('/en/cart/add.js', fd, 'cart', {
    fetchOptions: { headers: { 'Content-Type': 'application/json', 'X-Test': '1' } },
  });

  assert.equal(res.ok, true);
  assert.equal(seenBody, fd);
  assert.equal(seenBody instanceof FormData, true);
  assert.equal(seenBody.get('properties[Note]'), 'Gift wrap');
  const headerKeys = Object.keys(seenHeaders || {}).map((k) => k.toLowerCase());
  assert.equal(headerKeys.includes('content-type'), false);
  assert.equal(seenHeaders['X-Test'], '1');
});

test('integration: request.post failed HTTP result carries status, data, and existing fields', async () => {
  globalThis.fetch = async () => jsonResponse(422, { description: 'Bad qty', status: 422 });
  const res = await realRequest.post('/en/cart/add.js', { id: 1, quantity: 99 }, 'cart');
  assert.equal(res.ok, false);
  assert.equal(res.aborted, false);
  assert.equal(res.status, 422);
  assert.deepEqual(res.data, { description: 'Bad qty', status: 422 });
  assert.equal(typeof res.error, 'string');
});

test('integration: request.get failed network result carries status 0 and data null', async () => {
  globalThis.fetch = async () => {
    throw new TypeError('Offline');
  };
  const res = await realRequest.get('/en/cart.js', 'test-net');
  assert.equal(res.ok, false);
  assert.equal(res.aborted, false);
  assert.equal(res.status, 0);
  assert.equal(res.data, null);
  assert.equal(typeof res.error, 'string');
});
