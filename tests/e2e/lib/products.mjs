function extractHandlesFromHtml(html) {
  const set = new Set();
  const re = /href="[^"]*\/products\/([a-z0-9-]+)(?:[?#"][^"]*)?"/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const h = m[1];
    if (h && h !== 'all') set.add(h);
  }
  return [...set];
}

export async function discoverProducts(base) {
  const handles = new Set();

  // First try the collection JSON endpoint for broader handle coverage
  try {
    const res = await fetch(`${base}/collections/all/products.json?limit=250`, {
      signal: AbortSignal.timeout(10000)
    });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.products)) {
        for (const p of data.products) {
          if (p?.handle) handles.add(p.handle);
        }
      }
    }
  } catch {
    // Fallback to HTML scraping below
  }

  // Also scrape /collections/all HTML to ensure handles match rendered cards
  try {
    const res = await fetch(`${base}/collections/all`, { signal: AbortSignal.timeout(10000) });
    if (res.ok) {
      const html = await res.text();
      for (const h of extractHandlesFromHtml(html)) handles.add(h);
    }
  } catch {
    // Ignore if unavailable
  }

  const all = [];
  const handleList = [...handles].slice(0, 60);
  const CONCURRENCY = 8;
  for (let i = 0; i < handleList.length; i += CONCURRENCY) {
    const batch = handleList.slice(i, i + CONCURRENCY);
    const results = await Promise.all(
      batch.map(async (handle) => {
        try {
          const res = await fetch(`${base}/products/${encodeURIComponent(handle)}.js`, {
            signal: AbortSignal.timeout(8000)
          });
          if (!res.ok) return null;
          const p = await res.json();
          return p && p.handle ? p : null;
        } catch {
          return null;
        }
      })
    );
    for (const p of results) {
      if (p) all.push(p);
    }
  }

  const isMultiOption = (p) =>
    (Array.isArray(p.options) && p.options.length >= 2) ||
    (Array.isArray(p.variants) && p.variants.length > 1 &&
      Array.isArray(p.options) && p.options.some((o) => Array.isArray(o.values) && o.values.length > 1));

  const isSingleVariant = (p) => Array.isArray(p.variants) && p.variants.length === 1;

  const isFullySoldOut = (p) =>
    p.available === false ||
    (Array.isArray(p.variants) && p.variants.length > 0 && p.variants.every((v) => v.available === false));

  const hasSoldOutVariant = (p) =>
    Array.isArray(p.variants) && p.variants.some((v) => v.available === false);

  const isOnSale = (p) =>
    Array.isArray(p.variants) &&
    p.variants.some((v) => typeof v.compare_at_price === 'number' && v.compare_at_price > v.price);

  const isNoImage = (p) =>
    (!Array.isArray(p.images) || p.images.length === 0) && !p.featured_image;

  const isGiftCard = (p) => {
    const t = `${p.type || ''} ${p.title || ''} ${p.handle || ''} ${(p.tags || []).join(' ')}`.toLowerCase();
    return t.includes('gift card') || t.includes('gift-card') || t.includes('gift_card');
  };

  const pickPreferred = (pred) => all.find((p) => !isGiftCard(p) && pred(p)) || all.find(pred) || null;

  return {
    all,
    handles: all.map((p) => p.handle),
    multiOption: pickPreferred(isMultiOption),
    singleVariant: pickPreferred(isSingleVariant),
    soldOut: pickPreferred(isFullySoldOut) || pickPreferred(hasSoldOutVariant),
    sale: pickPreferred(isOnSale),
    noImage: pickPreferred(isNoImage),
    giftCard: all.find(isGiftCard) || null
  };
}
