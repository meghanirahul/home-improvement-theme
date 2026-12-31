/**
 * core--commerce-logic.js -- Pure commerce state and URL logic with no DOM or fetch.
 *
 * Safe to import in Node.js (no top-level document/window/fetch access).
 * All exported functions are pure and never throw on invalid inputs.
 *
 * Batch 4A.1 additions:
 *   buildSectionUrl, isSameProductUrl, buildVariantUrl,
 *   extractSectionHtml, clampCartQty, buildCartError.
 *
 * @module core--commerce-logic
 */

const _BASE_ORIGIN = 'http://local.invalid';
const _HTML_TAG_RE = /<[^>]+>|<!--|-->/;

/**
 * Coerce a value to a finite number, rejecting booleans, null, undefined,
 * and empty/whitespace-only strings.
 *
 * @param {unknown} value
 * @returns {number | null}
 */
function toFiniteNumber(value) {
  if (
    value === null ||
    value === undefined ||
    typeof value === 'boolean' ||
    typeof value === 'symbol' ||
    typeof value === 'object'
  ) {
    return null;
  }
  if (typeof value === 'string' && value.trim() === '') return null;
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

/**
 * Safely parse a URL string relative to a sentinel origin.
 *
 * @param {string} raw
 * @returns {URL | null}
 */
function parseUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    return new URL(trimmed, _BASE_ORIGIN);
  } catch {
    return null;
  }
}

/**
 * Build a relative Section Rendering URL for a product option selection.
 * Preserves existing query parameters, sets `section_id`, and sets
 * `option_values=a,b` (unencoded commas, in the given order) when IDs exist.
 *
 * @param {string} productUrl - Root-relative product URL (e.g. "/products/lamp").
 * @param {string} sectionId - Shopify section ID.
 * @param {Array<string | number>} [optionValueIds] - Selected option value IDs in order.
 * @returns {string | null} Relative URL, or null if productUrl/sectionId is invalid.
 */
export function buildSectionUrl(productUrl, sectionId, optionValueIds) {
  if (typeof productUrl !== 'string' || typeof sectionId !== 'string') return null;
  const trimmedUrl = productUrl.trim();
  const trimmedSection = sectionId.trim();
  if (!trimmedUrl || !trimmedSection) return null;
  if (!trimmedUrl.startsWith('/') || trimmedUrl.startsWith('//')) return null;

  const parsed = parseUrl(trimmedUrl);
  if (!parsed || parsed.origin !== _BASE_ORIGIN) return null;

  const parts = [];
  for (const [key, val] of parsed.searchParams.entries()) {
    if (key === 'section_id' || key === 'option_values') continue;
    parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(val)}`);
  }

  parts.push(`section_id=${encodeURIComponent(trimmedSection)}`);

  if (Array.isArray(optionValueIds)) {
    const cleanIds = [];
    for (const id of optionValueIds) {
      if (id === null || id === undefined || typeof id === 'object' || typeof id === 'boolean') continue;
      const s = String(id).trim();
      if (s) cleanIds.push(encodeURIComponent(s));
    }
    if (cleanIds.length > 0) {
      parts.push(`option_values=${cleanIds.join(',')}`);
    }
  }

  return `${parsed.pathname}?${parts.join('&')}${parsed.hash}`;
}

/**
 * Check whether two URLs refer to the same product by comparing pathnames only.
 * Empty/missing `next` returns true (stay on current product).
 *
 * @param {string} current
 * @param {string | null | undefined} next
 * @returns {boolean}
 */
export function isSameProductUrl(current, next) {
  if (next === null || next === undefined) return true;
  if (typeof next !== 'string') return false;
  if (next.trim() === '') return true;
  if (typeof current !== 'string' || current.trim() === '') return false;

  const currentUrl = parseUrl(current);
  const nextUrl = parseUrl(next);
  if (!currentUrl || !nextUrl) return false;

  return currentUrl.pathname === nextUrl.pathname;
}

/**
 * Build a relative URL for a selected variant: keeps path, remaining query
 * parameters, and hash; drops `option_values` and `section_id`; sets
 * `variant=id` when provided, or drops `variant` when empty/missing.
 *
 * @param {string} currentUrl
 * @param {string | number | null | undefined} variantId
 * @returns {string | null}
 */
export function buildVariantUrl(currentUrl, variantId) {
  const parsed = parseUrl(currentUrl);
  if (!parsed) return null;

  const params = parsed.searchParams;
  params.delete('option_values');
  params.delete('section_id');

  const hasVariant =
    variantId !== null &&
    variantId !== undefined &&
    typeof variantId !== 'boolean' &&
    typeof variantId !== 'object' &&
    String(variantId).trim() !== '';

  if (hasVariant) {
    params.set('variant', String(variantId).trim());
  } else {
    params.delete('variant');
  }

  const query = params.toString();
  return `${parsed.pathname}${query ? `?${query}` : ''}${parsed.hash}`;
}

/**
 * Extract rendered HTML string for a given section ID from a Section Rendering map.
 *
 * @param {Record<string, unknown> | null | undefined} sections
 * @param {string} id
 * @returns {string | null}
 */
export function extractSectionHtml(sections, id) {
  if (!sections || typeof sections !== 'object' || Array.isArray(sections)) return null;
  if (typeof id !== 'string' || !id) return null;
  if (!Object.prototype.hasOwnProperty.call(sections, id)) return null;
  const html = sections[id];
  return typeof html === 'string' ? html : null;
}

/**
 * Clamp a cart quantity to an integer on the step grid starting at `min`,
 * rounded down, and bounded by `max`.
 * - Non-numeric `qty` returns `min` (or 0 if `max < min`).
 * - `max < min` returns 0.
 *
 * @param {unknown} qty
 * @param {{ min?: number, max?: number | null, step?: number }} [rules]
 * @returns {number}
 */
export function clampCartQty(qty, rules) {
  const opts = rules && typeof rules === 'object' ? rules : {};
  const rawMin = toFiniteNumber(opts.min);
  const rawStep = toFiniteNumber(opts.step);
  const rawMax = toFiniteNumber(opts.max);

  const minVal = rawMin !== null ? Math.floor(rawMin) : 1;
  const stepVal = rawStep !== null && rawStep >= 1 ? Math.floor(rawStep) : 1;
  const maxVal = rawMax !== null ? Math.floor(rawMax) : null;

  if (maxVal !== null && maxVal < minVal) return 0;

  const rawQty = toFiniteNumber(qty);
  if (rawQty === null) return minVal;
  if (rawQty < minVal) return minVal;

  let snapped = minVal + Math.floor((rawQty - minVal) / stepVal) * stepVal;
  if (maxVal !== null && snapped > maxVal) {
    snapped = minVal + Math.floor((maxVal - minVal) / stepVal) * stepVal;
  }
  return snapped;
}

/**
 * Normalize a Shopify cart API error into a typed, safe shape.
 * - status 422 -> type 'rejected'
 * - status 0   -> type 'network'
 * - other      -> type 'http'
 * - message uses body.description || body.message || null
 * - strings containing HTML tags/comments become null
 *
 * @param {unknown} status
 * @param {unknown} body
 * @returns {{ type: 'rejected' | 'http' | 'network', message: string | null }}
 */
export function buildCartError(status, body) {
  const code = toFiniteNumber(status);
  let type = 'http';
  if (code === 422) {
    type = 'rejected';
  } else if (code === 0) {
    type = 'network';
  }

  let message = null;
  if (body && typeof body === 'object') {
    const candidate = body.description || body.message || null;
    if (typeof candidate === 'string') {
      const trimmed = candidate.trim();
      if (trimmed && !_HTML_TAG_RE.test(trimmed)) {
        message = trimmed;
      }
    }
  }

  return { type, message };
}

/**
 * Batch 4B1.1 additions:
 *   lineQuantity, reconcileCartSnapshot, coalesceQtyOps.
 */

/**
 * Sum the quantity of all cart lines matching the given key and/or variantId.
 * Returns 0 if no lines match or if inputs are missing/invalid.
 *
 * @param {{ items?: Array<Record<string, unknown>> } | null | undefined} cart
 * @param {{ key?: string | null, variantId?: string | number | null } | null | undefined} matcher
 * @returns {number}
 */
export function lineQuantity(cart, matcher) {
  if (!cart || typeof cart !== 'object' || !Array.isArray(cart.items)) return 0;
  if (!matcher || typeof matcher !== 'object') return 0;

  const hasKey = typeof matcher.key === 'string' && matcher.key.length > 0;
  const rawVariant = matcher.variantId;
  const hasVariant =
    rawVariant !== null &&
    rawVariant !== undefined &&
    typeof rawVariant !== 'boolean' &&
    typeof rawVariant !== 'object' &&
    String(rawVariant).trim() !== '';

  if (!hasKey && !hasVariant) return 0;

  const targetVariant = hasVariant ? String(rawVariant).trim() : null;
  let total = 0;

  for (const item of cart.items) {
    if (!item || typeof item !== 'object') continue;
    if (hasKey && item.key !== matcher.key) continue;
    if (hasVariant) {
      const itemVariant = item.variant_id ?? item.id;
      if (itemVariant === null || itemVariant === undefined) continue;
      if (String(itemVariant).trim() !== targetVariant) continue;
    }
    const qty = toFiniteNumber(item.quantity);
    if (qty !== null && qty > 0) {
      total += qty;
    }
  }

  return total;
}

/**
 * Compare an actual server cart quantity against a before/expected snapshot.
 * - actual === expected -> 'applied'
 * - actual === before   -> 'not_applied'
 * - otherwise           -> 'adjusted'
 *
 * @param {{ before?: unknown, expected?: unknown } | null | undefined} snapshot
 * @param {unknown} actual
 * @returns {'applied' | 'not_applied' | 'adjusted'}
 */
export function reconcileCartSnapshot(snapshot, actual) {
  const before = snapshot && typeof snapshot === 'object' ? toFiniteNumber(snapshot.before) : null;
  const expected = snapshot && typeof snapshot === 'object' ? toFiniteNumber(snapshot.expected) : null;
  const actualNum = toFiniteNumber(actual);

  if (actualNum !== null && expected !== null && actualNum === expected) {
    return 'applied';
  }
  if (actualNum !== null && before !== null && actualNum === before) {
    return 'not_applied';
  }
  return 'adjusted';
}

/**
 * Coalesce a pending quantity operation into a queue so at most one op exists
 * per line key. The latest op wins and preserves the original queue position.
 * Always returns a new array without mutating inputs.
 *
 * @param {Array<Record<string, unknown>> | null | undefined} queue
 * @param {Record<string, unknown> | null | undefined} op
 * @returns {Array<Record<string, unknown>>}
 */
export function coalesceQtyOps(queue, op) {
  const list = Array.isArray(queue) ? queue.map((entry) => (entry && typeof entry === 'object' ? { ...entry } : entry)) : [];
  if (!op || typeof op !== 'object' || typeof op.key !== 'string' || !op.key.trim()) {
    return list;
  }

  const idx = list.findIndex((entry) => entry && typeof entry === 'object' && entry.key === op.key);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...op };
    return list;
  }

  list.push({ ...op });
  return list;
}

/**
 * Batch L1 / C1 additions:
 *   galleryKeyIndex, mediaIndexForId, createSequence.
 */

/**
 * Compute the next gallery thumbnail index for a keyboard navigation key.
 * RTL swaps ArrowLeft and ArrowRight. Clamps to [0, count - 1].
 * Returns -1 for invalid/empty count; returns current index for unknown keys.
 *
 * @param {unknown} key
 * @param {unknown} index
 * @param {unknown} count
 * @param {'ltr' | 'rtl' | string} [dir='ltr']
 * @returns {number}
 */
export function galleryKeyIndex(key, index, count, dir = 'ltr') {
  const n = toFiniteNumber(count);
  if (n === null || !Number.isInteger(n) || n <= 0) return -1;

  const cur = toFiniteNumber(index);
  if (cur === null || !Number.isInteger(cur)) return -1;
  const clampedCur = Math.min(Math.max(cur, 0), n - 1);

  if (typeof key !== 'string') return clampedCur;

  const isRtl = dir === 'rtl';
  let step = 0;
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  if (key === 'ArrowDown') step = 1;
  else if (key === 'ArrowUp') step = -1;
  else if (key === 'ArrowRight') step = isRtl ? -1 : 1;
  else if (key === 'ArrowLeft') step = isRtl ? 1 : -1;
  else return clampedCur;

  return Math.min(Math.max(clampedCur + step, 0), n - 1);
}

/**
 * Find the 0-based index of a media ID within an ordered list of media IDs.
 * Matches after string coercion and trimming. Returns -1 when absent or invalid.
 *
 * @param {Array<string | number> | null | undefined} ids
 * @param {string | number | null | undefined} id
 * @returns {number}
 */
export function mediaIndexForId(ids, id) {
  if (!Array.isArray(ids) || ids.length === 0) return -1;
  if (
    id === null ||
    id === undefined ||
    typeof id === 'boolean' ||
    typeof id === 'object'
  ) {
    return -1;
  }
  const target = String(id).trim();
  if (!target) return -1;

  for (let i = 0; i < ids.length; i += 1) {
    const entry = ids[i];
    if (entry === null || entry === undefined || typeof entry === 'boolean' || typeof entry === 'object') {
      continue;
    }
    if (String(entry).trim() === target) return i;
  }
  return -1;
}

/**
 * Create a monotonic sequence guard so only the latest async response renders.
 *
 * @returns {{ next: () => number, isCurrent: (token: unknown) => boolean }}
 */
export function createSequence() {
  let latest = 0;
  return {
    next() {
      latest += 1;
      return latest;
    },
    isCurrent(token) {
      return typeof token === 'number' && token === latest && latest > 0;
    },
  };
}

/**
 * Batch L1-F1 additions:
 *   buyState.
 */

/**
 * Compute the buy-button state from pending flag, variant ID, and availability.
 *
 * @param {{ pending?: unknown, variantId?: unknown, available?: unknown } | null | undefined} input
 * @returns {'pending' | 'unavailable' | 'sold_out' | 'ready'}
 */
export function buyState(input) {
  const opts = input && typeof input === 'object' ? input : {};
  if (opts.pending) return 'pending';
  const rawId = opts.variantId;
  const hasId =
    rawId !== null &&
    rawId !== undefined &&
    typeof rawId !== 'boolean' &&
    typeof rawId !== 'object' &&
    String(rawId).trim() !== '';
  if (!hasId) return 'unavailable';
  if (!opts.available) return 'sold_out';
  return 'ready';
}

/**
 * Determine the add-to-cart failure outcome without relying on a stale
 * client-side cart baseline.
 * - rejected -> 'error'
 * - !serverOk -> 'unknown'
 * - serverQty === 0 -> 'not_applied'
 * - else -> 'unknown'
 *
 * @param {{ rejected?: unknown, serverOk?: unknown, serverQty?: unknown } | null | undefined} input
 * @returns {'error' | 'not_applied' | 'unknown'}
 */
export function addOutcome(input) {
  const opts = input && typeof input === 'object' ? input : {};
  if (opts.rejected) return 'error';
  if (!opts.serverOk) return 'unknown';
  const qty = toFiniteNumber(opts.serverQty);
  if (qty === 0) return 'not_applied';
  return 'unknown';
}

/**
 * Batch L1-F2 additions:
 *   activeSlideIndex.
 */

/**
 * Determine the active gallery slide index from IntersectionObserver-like entries.
 * Picks the intersecting entry with the highest intersectionRatio >= 0.6.
 * Falls back to `current` when valid, otherwise -1.
 *
 * @param {Array<{ index?: unknown, intersectionRatio?: unknown, isIntersecting?: unknown }> | null | undefined} entries
 * @param {unknown} current
 * @returns {number}
 */
export function activeSlideIndex(entries, current) {
  const cur = toFiniteNumber(current);
  const fallback = cur !== null && Number.isInteger(cur) && cur >= 0 ? cur : -1;
  if (!Array.isArray(entries) || entries.length === 0) return fallback;

  let bestIndex = -1;
  let bestRatio = -1;
  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    if (entry.isIntersecting === false) continue;
    const idx = toFiniteNumber(entry.index);
    const ratio = toFiniteNumber(entry.intersectionRatio);
    if (idx === null || !Number.isInteger(idx) || idx < 0) continue;
    if (ratio === null || ratio < 0.6) continue;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      bestIndex = idx;
    }
  }

  return bestIndex >= 0 ? bestIndex : fallback;
}

/**
 * Batch P4-FINAL / A1 additions:
 *   shouldUpdateUrl, isMatchingSection.
 */

/**
 * Decide whether a component should update the browser URL via replaceState.
 * Only an explicit "false" (case-insensitive, trimmed) disables URL updates.
 *
 * @param {unknown} attr
 * @returns {boolean}
 */
export function shouldUpdateUrl(attr) {
  if (typeof attr === 'string' && attr.trim().toLowerCase() === 'false') {
    return false;
  }
  return true;
}

/**
 * Check whether an event's sectionId matches a listener's owning sectionId.
 * When the listener has no sectionId, returns true (legacy fallback).
 * When the listener has a sectionId, the event must carry the exact same ID.
 *
 * @param {unknown} listenerSectionId
 * @param {unknown} eventSectionId
 * @returns {boolean}
 */
export function isMatchingSection(listenerSectionId, eventSectionId) {
  const own = typeof listenerSectionId === 'string' ? listenerSectionId.trim() : '';
  if (!own) return true;
  const evt = typeof eventSectionId === 'string' ? eventSectionId.trim() : '';
  if (!evt) return false;
  return own === evt;
}

/**
 * Batch P4-FINAL / B1 additions:
 *   buildPickupUrl, pickupButtonLabel.
 */

/**
 * Build a locale-aware Section Rendering URL for pickup availability.
 *
 * @param {unknown} rootUrl - Locale root URL (e.g. "/" or "/en-gb/").
 * @param {unknown} variantId - Shopify variant ID.
 * @returns {string | null}
 */
export function buildPickupUrl(rootUrl, variantId) {
  if (
    variantId === null ||
    variantId === undefined ||
    typeof variantId === 'boolean' ||
    typeof variantId === 'object'
  ) {
    return null;
  }
  const id = String(variantId).trim();
  if (!id) return null;

  let base = '/';
  if (typeof rootUrl === 'string' && rootUrl.trim()) {
    const trimmed = rootUrl.trim();
    if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
    const parsed = parseUrl(trimmed);
    if (!parsed || parsed.origin !== _BASE_ORIGIN) return null;
    base = parsed.pathname.endsWith('/') ? parsed.pathname : `${parsed.pathname}/`;
  }

  return `${base}variants/${encodeURIComponent(id)}/?section_id=pickup-availability`;
}

/**
 * Choose the pickup availability button label based on enabled store count.
 *
 * @param {unknown} count
 * @param {string} singleLabel
 * @param {string} multipleLabel
 * @returns {string}
 */
export function pickupButtonLabel(count, singleLabel, multipleLabel) {
  const n = toFiniteNumber(count);
  if (n === null || n <= 0) return '';
  if (n === 1) return typeof singleLabel === 'string' ? singleLabel : '';
  return typeof multipleLabel === 'string' ? multipleLabel : '';
}

/**
 * Batch P4-FINAL / B2 additions:
 *   shouldFetchRecommendations.
 */

/**
 * Guard recommendation fetches so each element fetches once from a valid
 * same-origin relative URL.
 *
 * @param {{ loaded?: unknown, inFlight?: unknown, url?: unknown } | null | undefined} input
 * @returns {boolean}
 */
export function shouldFetchRecommendations(input) {
  const opts = input && typeof input === 'object' ? input : {};
  if (opts.loaded || opts.inFlight) return false;
  if (typeof opts.url !== 'string') return false;
  const trimmed = opts.url.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return false;
  return true;
}

/**
 * Batch P4-FINAL / B3 additions:
 *   quickAddMode.
 */

/**
 * Determine the quick-add UI mode for a product card.
 * - Sold out / unavailable -> 'none'
 * - Available, single variant, not gift card, not requires_selling_plan -> 'add'
 * - Otherwise -> 'choose'
 *
 * @param {{ available?: unknown, variantsCount?: unknown, giftCard?: unknown, requiresSellingPlan?: unknown } | null | undefined} input
 * @returns {'add' | 'choose' | 'none'}
 */
export function quickAddMode(input) {
  const opts = input && typeof input === 'object' ? input : {};
  if (!opts.available) return 'none';
  const count = toFiniteNumber(opts.variantsCount);
  if (count === 1 && !opts.giftCard && !opts.requiresSellingPlan) {
    return 'add';
  }
  return 'choose';
}

/**
 * Batch P5 / B1 additions:
 *   resolveSellingPlanState, sellingPlanDisplayPrice.
 */

/**
 * Resolve which selling plan (or one-time purchase) should be active for a
 * variant's selling_plan_allocations.
 *
 * @param {{ requiresSellingPlan?: unknown, allocations?: Array<Record<string, unknown>>, selectedPlanId?: unknown } | null | undefined} input
 * @returns {{ show: boolean, selectedId: string, activeAllocation: Record<string, unknown> | null }}
 */
export function resolveSellingPlanState(input) {
  const opts = input && typeof input === 'object' ? input : {};
  const list = Array.isArray(opts.allocations)
    ? opts.allocations.filter((a) => a && typeof a === 'object' && a.id !== null && a.id !== undefined && String(a.id).trim() !== '')
    : [];

  if (list.length === 0) {
    return { show: false, selectedId: '', activeAllocation: null };
  }

  const wanted = opts.selectedPlanId !== null && opts.selectedPlanId !== undefined
    ? String(opts.selectedPlanId).trim()
    : '';
  if (wanted) {
    const match = list.find((a) => String(a.id).trim() === wanted);
    if (match) {
      return { show: true, selectedId: String(match.id).trim(), activeAllocation: match };
    }
  }

  if (opts.requiresSellingPlan) {
    const first = list[0];
    return { show: true, selectedId: String(first.id).trim(), activeAllocation: first };
  }

  return { show: true, selectedId: '', activeAllocation: null };
}

/**
 * Return the price and optional compare-at price for either the chosen
 * selling plan allocation or the variant's base one-time price.
 *
 * @param {{ basePrice?: unknown, baseCompareAt?: unknown, allocation?: Record<string, unknown> | null } | null | undefined} input
 * @returns {{ price: number | null, compareAtPrice: number | null, isSellingPlan: boolean }}
 */
export function sellingPlanDisplayPrice(input) {
  const opts = input && typeof input === 'object' ? input : {};
  const alloc = opts.allocation && typeof opts.allocation === 'object' ? opts.allocation : null;
  if (alloc) {
    const allocPrice = toFiniteNumber(alloc.price);
    if (allocPrice !== null) {
      const allocCompare = toFiniteNumber(alloc.compareAtPrice);
      return {
        price: allocPrice,
        compareAtPrice: allocCompare !== null && allocCompare > allocPrice ? allocCompare : null,
        isSellingPlan: true,
      };
    }
  }

  const basePrice = toFiniteNumber(opts.basePrice);
  const baseCompare = toFiniteNumber(opts.baseCompareAt);
  return {
    price: basePrice,
    compareAtPrice: basePrice !== null && baseCompare !== null && baseCompare > basePrice ? baseCompare : null,
    isSellingPlan: false,
  };
}

/**
 * Batch P5 / C2 additions:
 *   buildFacetUrls, buildFacetFetchUrl.
 */

const _FACET_DUMMY_ORIGIN = 'https://ironwood.local';

/**
 * Build both the clean browser URL (without section_id/page/empty params) and
 * the Section Rendering fetch URL (with section_id) from a facet GET form.
 *
 * @param {string} baseUrl - Relative form action or current pathname.
 * @param {Iterable<[string, unknown]>} entries - FormData or [name, value] pairs.
 * @param {string} sectionId - Shopify section ID.
 * @returns {{ browserUrl: string, fetchUrl: string } | null}
 */
export function buildFacetUrls(baseUrl, entries, sectionId) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) return null;
  if (typeof sectionId !== 'string' || !sectionId.trim()) return null;
  const trimmed = baseUrl.trim();
  if (trimmed.startsWith('//')) return null;

  let parsed;
  try {
    parsed = new URL(trimmed, _FACET_DUMMY_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.origin !== _FACET_DUMMY_ORIGIN && /^https?:\/\//i.test(trimmed)) {
    return null;
  }

  const params = new URLSearchParams();
  if (entries && typeof entries[Symbol.iterator] === 'function') {
    for (const pair of entries) {
      if (!Array.isArray(pair) || pair.length < 2) continue;
      const key = String(pair[0] ?? '').trim();
      const val = String(pair[1] ?? '').trim();
      if (!key || key === 'section_id' || key === 'page') continue;
      if (val === '') continue;
      params.append(key, val);
    }
  }

  const qs = params.toString();
  const browserUrl = qs ? `${parsed.pathname}?${qs}` : parsed.pathname;
  const fetchParams = new URLSearchParams(params);
  fetchParams.set('section_id', sectionId.trim());
  const fetchUrl = `${parsed.pathname}?${fetchParams.toString()}`;
  return { browserUrl, fetchUrl };
}

/**
 * Normalize a relative link URL (chip remove, clear all, pagination, popstate)
 * into clean browserUrl and Section Rendering fetchUrl.
 *
 * @param {string} targetUrl
 * @param {string} sectionId
 * @returns {{ browserUrl: string, fetchUrl: string } | null}
 */
export function buildFacetFetchUrl(targetUrl, sectionId) {
  if (typeof targetUrl !== 'string' || !targetUrl.trim()) return null;
  if (typeof sectionId !== 'string' || !sectionId.trim()) return null;
  const trimmed = targetUrl.trim();
  if (trimmed.startsWith('//')) return null;

  let parsed;
  try {
    parsed = new URL(trimmed, _FACET_DUMMY_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.origin !== _FACET_DUMMY_ORIGIN) return null;

  const params = new URLSearchParams(parsed.search);
  params.delete('section_id');
  const qs = params.toString();
  const browserUrl = (qs ? `${parsed.pathname}?${qs}` : parsed.pathname) + parsed.hash;

  const fetchParams = new URLSearchParams(params);
  fetchParams.set('section_id', sectionId.trim());
  const fetchUrl = `${parsed.pathname}?${fetchParams.toString()}`;
  return { browserUrl, fetchUrl };
}

/**
 * Batch P5 / D2 additions:
 *   buildPredictiveSearchUrl.
 */

const PREDICTIVE_DEFAULT_TYPES = 'product,collection,page,article,query';

/**
 * Build a locale-aware relative predictive search Section Rendering URL.
 * Returns null for empty queries or invalid/cross-origin base URLs.
 *
 * @param {string} baseUrl - `routes.predictive_search_url`.
 * @param {string} query - Raw search query.
 * @param {{ sectionId?: string, types?: string, limit?: number }} [options]
 * @returns {string | null}
 */
export function buildPredictiveSearchUrl(baseUrl, query, options = {}) {
  if (typeof baseUrl !== 'string' || !baseUrl.trim()) return null;
  if (typeof query !== 'string') return null;
  const q = query.trim();
  if (!q) return null;
  const trimmed = baseUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;

  let parsed;
  try {
    parsed = new URL(trimmed, _FACET_DUMMY_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.origin !== _FACET_DUMMY_ORIGIN) return null;

  const opts = options && typeof options === 'object' ? options : {};
  const sectionId = typeof opts.sectionId === 'string' && opts.sectionId.trim()
    ? opts.sectionId.trim()
    : 'predictive-search';
  const types = typeof opts.types === 'string' && opts.types.trim()
    ? opts.types.trim()
    : PREDICTIVE_DEFAULT_TYPES;

  const params = new URLSearchParams(parsed.search);
  params.set('q', q);
  params.set('section_id', sectionId);
  params.set('resources[type]', types);
  const limit = toFiniteNumber(opts.limit);
  if (limit !== null && limit > 0) {
    params.set('resources[limit]', String(Math.floor(limit)));
  }
  return `${parsed.pathname}?${params.toString()}`;
}

/**
 * Batch P5 / E1 additions:
 *   buildQuickViewUrl.
 */

/**
 * Build a same-origin relative URL to fetch `sections/quick-view.liquid`.
 * Strips any existing `section_id` and sets `section_id=quick-view`.
 *
 * @param {string} productUrl
 * @returns {string | null}
 */
export function buildQuickViewUrl(productUrl) {
  if (typeof productUrl !== 'string' || !productUrl.trim()) return null;
  const trimmed = productUrl.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;

  let parsed;
  try {
    parsed = new URL(trimmed, _FACET_DUMMY_ORIGIN);
  } catch {
    return null;
  }
  if (parsed.origin !== _FACET_DUMMY_ORIGIN) return null;

  const params = new URLSearchParams(parsed.search);
  params.set('section_id', 'quick-view');
  return `${parsed.pathname}?${params.toString()}`;
}

/**
 * Batch P6 / A1 additions:
 *   calcDiscountPercent, sliceSwatches.
 */

/**
 * Calculate integer discount percentage when compareAt > price > 0.
 * Returns 0 when not on sale or inputs are invalid.
 *
 * @param {unknown} price
 * @param {unknown} compareAt
 * @returns {number}
 */
export function calcDiscountPercent(price, compareAt) {
  const p = toFiniteNumber(price);
  const c = toFiniteNumber(compareAt);
  if (p === null || c === null || c <= 0 || p < 0 || c <= p) return 0;
  const pct = Math.round(((c - p) * 100) / c);
  return pct > 0 ? Math.min(99, pct) : 0;
}

/**
 * Slice swatch entries to at most `max` visible items and return overflow count.
 *
 * @param {Array<unknown>} swatches
 * @param {number} [max=4]
 * @returns {{ visible: Array<unknown>, overflow: number }}
 */
export function sliceSwatches(swatches, max = 4) {
  const list = Array.isArray(swatches) ? swatches : [];
  const cap = Number.isInteger(max) && max > 0 ? max : 4;
  if (list.length <= cap) {
    return { visible: list.slice(), overflow: 0 };
  }
  return { visible: list.slice(0, cap), overflow: list.length - cap };
}

/**
 * Batch P6 / B3 additions:
 *   pushRecentHandle, selectRecentHandles, buildRecentCardUrl.
 */

const _HANDLE_RE = /^[a-z0-9][a-z0-9-]*$/i;

/**
 * Push a product handle to the front of a deduplicated list capped at `max`.
 *
 * @param {Array<unknown>} list
 * @param {unknown} handle
 * @param {number} [max=8]
 * @returns {string[]}
 */
export function pushRecentHandle(list, handle, max = 8) {
  const cap = Number.isInteger(max) && max > 0 ? max : 8;
  const clean = typeof handle === 'string' ? handle.trim() : '';
  const base = Array.isArray(list)
    ? list.filter((h) => typeof h === 'string' && _HANDLE_RE.test(h.trim())).map((h) => h.trim())
    : [];
  if (!clean || !_HANDLE_RE.test(clean)) return base.slice(0, cap);

  return [clean, ...base.filter((h) => h !== clean)].slice(0, cap);
}

/**
 * Return up to `max` valid recent handles excluding `exclude`.
 *
 * @param {Array<unknown>} list
 * @param {{ exclude?: string, max?: number }} [options]
 * @returns {string[]}
 */
export function selectRecentHandles(list, options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const exclude = typeof opts.exclude === 'string' ? opts.exclude.trim() : '';
  const cap = Number.isInteger(opts.max) && opts.max > 0 ? opts.max : 8;
  const base = Array.isArray(list) ? list : [];
  const seen = new Set();
  const out = [];
  for (const h of base) {
    if (typeof h !== 'string') continue;
    const clean = h.trim();
    if (!clean || !_HANDLE_RE.test(clean) || clean === exclude || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= cap) break;
  }
  return out;
}

/**
 * Build `{root}products/{handle}?section_id=recently-viewed-card`.
 *
 * @param {string} rootUrl
 * @param {string} handle
 * @returns {string | null}
 */
export function buildRecentCardUrl(rootUrl, handle) {
  if (typeof handle !== 'string') return null;
  const cleanHandle = handle.trim();
  if (!cleanHandle || !_HANDLE_RE.test(cleanHandle)) return null;
  const rawRoot = typeof rootUrl === 'string' && rootUrl.trim() ? rootUrl.trim() : '/';
  if (!rawRoot.startsWith('/') || rawRoot.startsWith('//')) return null;
  const prefix = rawRoot.endsWith('/') ? rawRoot : `${rawRoot}/`;
  return `${prefix}products/${encodeURIComponent(cleanHandle)}?section_id=recently-viewed-card`;
}

/**
 * Build a batched /cart/add.js payload and live total (in cents) for Project Kit.
 * Excludes unchecked, sold-out, missing-id, or non-positive quantity rows.
 *
 * @param {Array<{ checked?: boolean, available?: boolean, id?: string|number, quantity?: string|number, priceCents?: number }>} rows
 * @returns {{ items: Array<{ id: number, quantity: number }>, totalCents: number }}
 */
export function buildProjectKitPayload(rows) {
  if (!Array.isArray(rows)) return { items: [], totalCents: 0 };
  const items = [];
  let totalCents = 0;
  for (const row of rows) {
    if (!row || !row.checked || !row.available) continue;
    const id = Number(row.id);
    const qty = Math.floor(Number(row.quantity));
    if (!Number.isFinite(id) || id <= 0) continue;
    if (!Number.isFinite(qty) || qty <= 0) continue;
    const price = Number(row.priceCents);
    items.push({ id, quantity: qty });
    if (Number.isFinite(price) && price > 0) {
      totalCents += Math.round(price) * qty;
    }
  }
  return { items, totalCents };
}

/**
 * Calculate units required for a target area given per-unit coverage and waste.
 * Always rounds up to a whole unit. Returns 0 when inputs are invalid or non-positive.
 *
 * @param {{ area: number, areaUnit?: 'm2'|'ft2', coveragePerUnit: number, coverageUnit?: 'm2'|'ft2', wastePercent?: number }} input
 * @returns {number}
 */
export function calculateCoverageUnits(input) {
  if (!input || typeof input !== 'object') return 0;
  const area = Number(input.area);
  const perUnit = Number(input.coveragePerUnit);
  const waste = Math.max(0, Number(input.wastePercent) || 0);
  if (!Number.isFinite(area) || area <= 0 || !Number.isFinite(perUnit) || perUnit <= 0) {
    return 0;
  }
  const M2_TO_FT2 = 10.7639104;
  const fromUnit = input.areaUnit === 'ft2' ? 'ft2' : 'm2';
  const toUnit = input.coverageUnit === 'ft2' ? 'ft2' : 'm2';
  let normalizedArea = area;
  if (fromUnit !== toUnit) {
    normalizedArea = fromUnit === 'm2' ? area * M2_TO_FT2 : area / M2_TO_FT2;
  }
  const needed = normalizedArea * (1 + waste / 100);
  return Math.max(1, Math.ceil(needed / perUnit - 1e-9));
}

/**
 * Formats a 1-based gallery slide counter as "n / total".
 * Returns empty string when total <= 0.
 *
 * @param {number} index - 0-based active slide index.
 * @param {number} total - Total slide count.
 * @returns {string}
 */
export function galleryCounterText(index, total) {
  const count = Math.floor(Number(total));
  if (!Number.isFinite(count) || count <= 0) return '';
  const raw = Math.floor(Number(index));
  const safeIdx = Number.isFinite(raw) ? Math.max(0, Math.min(raw, count - 1)) : 0;
  return `${safeIdx + 1} / ${count}`;
}

/**
 * Resolves a CSS aspect-ratio string for a product gallery media frame.
 *
 * @param {'natural'|'square'|'portrait'|string} setting
 * @param {number|null|undefined} naturalRatio
 * @returns {string}
 */
export function galleryRatioCss(setting, naturalRatio) {
  if (setting === 'square') return '1 / 1';
  if (setting === 'portrait') return '4 / 5';
  const ratio = Number(naturalRatio);
  if (Number.isFinite(ratio) && ratio > 0) return String(ratio);
  return '4 / 5';
}

/**
 * Decides whether the gallery JS library should be loaded now given the
 * merchant loading setting and current page state.
 *
 * @param {'visible'|'load'|'interaction'|string} mode
 * @param {{ inView?: boolean, interacted?: boolean }} [state]
 * @returns {boolean}
 */
export function shouldLoadGalleryNow(mode, state = {}) {
  const inView = Boolean(state && state.inView);
  const interacted = Boolean(state && state.interacted);
  if (mode === 'load') return true;
  if (mode === 'interaction') return interacted;
  if (mode === 'visible') return inView || interacted;
  return inView || interacted;
}

/**
 * Maps a media slide index (across image/video/model slides) to its
 * 0-based index among image-only PhotoSwipe slides, or -1 if not an image.
 *
 * @param {string[]} mediaTypes
 * @param {number} mediaIndex
 * @returns {number}
 */
export function imageSlideIndexForMedia(mediaTypes, mediaIndex) {
  if (!Array.isArray(mediaTypes)) return -1;
  const idx = Math.floor(Number(mediaIndex));
  if (!Number.isInteger(idx) || idx < 0 || idx >= mediaTypes.length) return -1;
  if (mediaTypes[idx] !== 'image') return -1;
  let imageIdx = 0;
  for (let i = 0; i < idx; i++) {
    if (mediaTypes[i] === 'image') imageIdx++;
  }
  return imageIdx;
}

/**
 * Maps a 0-based PhotoSwipe image slide index back to the corresponding
 * media slide index across all product media, or -1 if out of range.
 *
 * @param {string[]} mediaTypes
 * @param {number} imageIndex
 * @returns {number}
 */
export function mediaIndexForImageSlide(mediaTypes, imageIndex) {
  if (!Array.isArray(mediaTypes)) return -1;
  const target = Math.floor(Number(imageIndex));
  if (!Number.isInteger(target) || target < 0) return -1;
  let seen = 0;
  for (let i = 0; i < mediaTypes.length; i++) {
    if (mediaTypes[i] === 'image') {
      if (seen === target) return i;
      seen++;
    }
  }
  return -1;
}
