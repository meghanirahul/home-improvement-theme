# Worked Examples

**Pattern labels:** All examples are "pattern, not run in this theme" unless marked VERIFIED.  
**Convention:** Uses Ironwood module names (`assets/core--request.js`, `assets/core--storage.js`, etc.)

---

## Example 1 — Liquid product data → JS → cart add

### Stage 1–4: Liquid template output
```liquid
{# In sections/main-product.liquid #}
<product-form
  data-product-id="{{ product.id }}"
  data-variant-id="{{ product.selected_or_first_available_variant.id }}"
  data-available="{{ product.selected_or_first_available_variant.available }}"
  data-product="{{ product | json | escape }}"
  data-section-id="{{ section.id }}"
>
  {% form 'product', product, id: 'product-form' %}
    <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
    <input type="hidden" name="quantity" value="1">
    <button type="submit">{{ 'products.product.add_to_cart' | t }}</button>
  {% endform %}
</product-form>
```

### Stage 5–6: JS type restoration
```js
// In assets/component--product-form.js (pattern)
class ProductForm extends BaseElement {
  get variantId() {
    return parseInt(this.dataset.variantId, 10);
  }
  get available() {
    return this.dataset.available === 'true';
  }
  get product() {
    return JSON.parse(this.dataset.product);
  }
}
```

### Stage 7–9: Ajax add + response validation
```js
// Uses assets/core--request.js (Ironwood wrapper)
async addToCart(variantId, qty = 1) {
  const payload = {
    items: [{ id: variantId, quantity: qty }],
    sections: 'cart-drawer,cart-icon-bubble',
    sections_url: '/cart'
  };
  // core--request.js handles: locale-aware URL, error handling, abort
  const data = await this.request.post('cart/add.js', payload);
  // data.sections['cart-drawer'] may be null — handle gracefully
  return data;
}
```

### Stage 10–15: State update + UI
```js
onCartAdd(data) {
  const cartHtml = data.sections?.['cart-drawer'];
  if (cartHtml) {
    document.querySelector('#cart-drawer').innerHTML = cartHtml;
  }
  // Count from actual response — not from localStorage
  const badge = document.querySelector('[data-cart-count]');
  if (badge) badge.textContent = data.item_count ?? '';
}
```

---

## Example 2 — Recently viewed: localStorage → product JSON → UI

```js
// In assets/component--recently-viewed.js (pattern)
// Uses assets/core--storage.js (Ironwood namespaced storage)

// Write handle on product page
// (storage.js handles namespace: theme:{shop}:{locale}:recently-viewed:v1)
storage.recentlyViewed.push(currentProductHandle, { maxEntries: 10 });

// Read and fetch on another page
async loadRecentlyViewed() {
  const handles = storage.recentlyViewed.get() ?? [];
  if (!handles.length) return;

  // Fetch product data for each handle (not stored locally — always fresh)
  const products = await Promise.all(
    handles.slice(0, 4).map(handle =>
      fetch(window.Shopify.routes.root + `products/${handle}.js`)
        .then(r => r.ok ? r.json() : null)
        .catch(() => null)
    )
  );

  // prices are cents integers from product JSON
  products.filter(Boolean).forEach(p => this.renderProductCard(p));
}

renderProductCard(product) {
  // product.price is an integer (cents) — do NOT display raw
  // Format using window.Shopify.formatMoney or render via Section Rendering API
  const priceFormatted = window.Shopify?.formatMoney?.(product.price) ?? '';
  // ...
}
```

---

## Example 3 — Metafield value → data attribute → JS

### Liquid (stage 3–4)
```liquid
{# In snippets/product-specs.liquid #}
{% if product.metafields.technical.wattage %}
  <div
    class="specs__row"
    data-wattage="{{ product.metafields.technical.wattage.value }}"
    data-wattage-unit="{{ product.metafields.technical.wattage.unit }}"
  >
    {{ product.metafields.technical.wattage.value }}
    {{ product.metafields.technical.wattage.unit }}
  </div>
{% endif %}
```

### JS (stage 5–6)
```js
// data-wattage is always a string
const wattage = parseFloat(el.dataset.wattage);
const unit = el.dataset.wattageUnit; // string — no parsing needed
if (!isNaN(wattage)) {
  // safe to use wattage as a number
}
```

---

## Example 4 — Predictive search: string price vs product JSON cents

```js
// Predictive search response — price is a formatted STRING
// { "price": "12.00", "price_min": "12.00" }
const searchProduct = results.resources.results.products[0];
const priceDisplay = searchProduct.price; // "12.00" — render directly

// Product JSON API response — price is CENTS integer
const productData = await fetch(root + 'products/handle.js').then(r => r.json());
const priceCents = productData.price; // 1200 — format before display
```

---

## Example 5 — Section rendering after cart mutation

```js
// After cart change, refresh both cart drawer and icon badge in one request
const payload = {
  id: variantId,
  quantity: newQty,
  sections: 'cart-drawer,cart-icon-bubble',
  sections_url: '/cart'
};

const data = await request.post('cart/change.js', payload);

// data is full cart + sections
const drawerHtml = data.sections?.['cart-drawer'];
const badgeHtml = data.sections?.['cart-icon-bubble'];

if (drawerHtml) {
  document.getElementById('shopify-section-cart-drawer').innerHTML = drawerHtml;
}
if (badgeHtml) {
  document.getElementById('shopify-section-cart-icon-bubble').innerHTML = badgeHtml;
}
```

---

## Example 6 — form.errors handling pattern

```liquid
{# In sections/main-contact.liquid #}
{% form 'contact', id: 'contact-form', class: 'contact-form' %}
  {% if form.posted_successfully? %}
    <div class="form__success" role="alert">
      {{ 'forms.contact.success' | t }}
    </div>
  {% else %}
    {% if form.errors %}
      <div class="form__errors" role="alert">
        {{ form.errors | default_errors }}
      </div>
    {% endif %}

    <div class="form__field">
      <label for="contact-email">{{ 'forms.contact.email_label' | t }}</label>
      <input
        type="email"
        id="contact-email"
        name="contact[email]"
        autocomplete="email"
        required
      >
    </div>

    <button type="submit" class="btn">
      {{ 'forms.contact.submit' | t }}
    </button>
  {% endif %}
{% endform %}
```
