/**
 * component--card-swatches.js -- Interactive product card swatches (V02).
 *
 * Delegated click handler so swatches work across collection, search,
 * recommendations, featured collection, and theme editor section reloads.
 * Swaps the card's primary image and updates the card link href to the
 * selected variant URL.
 */

if (typeof document !== 'undefined' && !window.__ironwoodCardSwatchesBound) {
  window.__ironwoodCardSwatchesBound = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-card-swatch]');
    if (!btn) return;
    const card = btn.closest('.product-card');
    if (!card) return;

    e.preventDefault();
    e.stopPropagation();

    const group = btn.closest('.product-card__swatches');
    if (group) {
      for (const s of group.querySelectorAll('button[data-card-swatch]')) {
        s.setAttribute('aria-pressed', s === btn ? 'true' : 'false');
      }
    }

    const imgSrc = btn.getAttribute('data-swatch-img-src');
    if (imgSrc) {
      const img = card.querySelector('.product-card__media-primary img, .product-card__media .media__img');
      if (img) {
        img.src = imgSrc;
        const srcset = btn.getAttribute('data-swatch-img-srcset');
        if (srcset) img.srcset = srcset;
        const alt = btn.getAttribute('data-swatch-img-alt');
        if (alt != null) img.alt = alt;
      }
    }

    const variantUrl = btn.getAttribute('data-swatch-variant-url');
    if (variantUrl) {
      const link = card.querySelector('a.product-card__link');
      if (link) link.href = variantUrl;
      const qv = card.querySelector('a[data-quick-view-trigger]');
      if (qv) {
        qv.href = variantUrl;
        qv.setAttribute('data-quick-view-url', variantUrl);
      }
    }
  });
}
