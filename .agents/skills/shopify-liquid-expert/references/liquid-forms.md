# Liquid Forms — form Tag, form Object, Errors

**Source:** https://shopify.dev/docs/api/liquid/tags/form | /objects/form  
**Date verified:** 2026-11-08 (web search + subagent retrieval; re-verify before Phase 7)

---

## `form` Tag — Syntax

```liquid
{% form 'type' %}...{% endform %}
{% form 'type', object %}...{% endform %}
{% form 'type', object, attribute: value, attr2: value2 %}...{% endform %}
```

Auto-generates:
```html
<form method="post" action="[endpoint]" accept-charset="UTF-8">
  <input type="hidden" name="form_type" value="[type]">
  <input type="hidden" name="utf8" value="✓">
  <!-- content -->
</form>
```

Custom attributes (any `key: value` pairs after the object argument) are rendered as HTML attributes on the `<form>` element.

---

## All Form Types

| Form Type | Required Object | Action Endpoint | Description |
|---|---|---|---|
| `'product'` | `product` | `/cart/add` | Add-to-cart form |
| `'cart'` | `cart` | `/cart` | Update cart quantities |
| `'contact'` | none | `/contact#contact_form` | Email inquiry to store |
| `'customer'` | none | `/account/login` | Customer login |
| `'create_customer'` | none | `/account` | New customer registration |
| `'recover_customer_password'` | none | `/account/recover` | Password reset email request |
| `'activate_customer_password'` | `customer` | `/account/activate` | Account activation / set password |
| `'reset_customer_password'` | `customer` | `/account/reset` | Reset existing password |
| `'customer_address'` | `address` or nil | `/account/addresses` | Create or update shipping address (nil = new address) |
| `'currency'` | none | `/localization` | Change active currency |
| `'localization'` | none | `/localization` | Update country/language |
| `'storefront_password'` | none | `/password` | Unlock password-protected storefront |
| `'new_comment'` | `article`, `comment` | `/blogs/...` | Submit blog comment |

---

## `form` Object Properties

Available inside `{% form %}...{% endform %}` blocks only.

| Property | Type | Notes |
|---|---|---|
| `form.posted_successfully?` | Boolean | `true` after successful submission; `false` on errors or first load |
| `form.errors` | `form_errors` or nil | Validation errors after failed submission; nil when no errors |
| `form.id` | String | HTML `id` of the rendered `<form>` |

**Note:** `form.action` and `form.method` are NOT exposed as Liquid properties — they are HTML attributes only.

---

## `form.errors` Sub-object

| Property / Usage | Notes |
|---|---|
| `form.errors.messages` | Hash: field name → error message string |
| `form.errors \| default_errors` | Filter rendering Shopify's standard error markup HTML |
| Truthiness | Evaluates as nil/falsy when no errors present |

---

## Standard Form Pattern

```liquid
{% form 'contact', id: 'contact-form', class: 'form--contact' %}
  {% if form.posted_successfully? %}
    <p class="form__success">{{ 'forms.contact.success' | t }}</p>
  {% else %}
    {% if form.errors %}
      {{ form.errors | default_errors }}
    {% endif %}
    <label for="contact-email">{{ 'forms.contact.email' | t }}</label>
    <input type="email" id="contact-email" name="contact[email]" value="{{ form.email }}" required>
    <button type="submit">{{ 'forms.contact.send' | t }}</button>
  {% endif %}
{% endform %}
```

---

## Product Form Pattern

```liquid
{% form 'product', product, id: 'product-form', novalidate: true %}
  <input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">
  {% if product.has_only_default_variant == false %}
    {% for option in product.options_with_values %}
      <fieldset>
        <legend>{{ option.name }}</legend>
        {% for value in option.values %}
          <input type="radio" id="{{ option.name }}-{{ value }}" name="options[{{ option.name }}]" value="{{ value }}">
          <label for="{{ option.name }}-{{ value }}">{{ value }}</label>
        {% endfor %}
      </fieldset>
    {% endfor %}
  {% endif %}
  <button type="submit" {% unless product.selected_or_first_available_variant.available %}disabled{% endunless %}>
    {{ 'products.product.add_to_cart' | t }}
  </button>
{% endform %}
```

---

## Customer Address Form Pattern

```liquid
{# New address #}
{% form 'customer_address', customer.new_address %}
  <input type="text" name="address[first_name]" value="{{ form.first_name }}">
  <button type="submit">{{ 'customers.addresses.add_new' | t }}</button>
{% endform %}

{# Edit existing address #}
{% for address in customer.addresses %}
  {% form 'customer_address', address %}
    <input type="text" name="address[first_name]" value="{{ address.first_name }}">
    <button type="submit">{{ 'customers.addresses.update' | t }}</button>
  {% endform %}
{% endfor %}
```

---

## Localization Form Pattern

```liquid
{% form 'localization', class: 'localization-form' %}
  <input type="hidden" name="locale_code" value="{{ request.locale.iso_code }}">
  <select name="locale_code">
    {% for locale in shop.published_locales %}
      <option value="{{ locale.iso_code }}" {% if locale.iso_code == request.locale.iso_code %}selected{% endif %}>
        {{ locale.endonym_name }}
      </option>
    {% endfor %}
  </select>
  <button type="submit">{{ 'general.language.selector_label' | t }}</button>
{% endform %}
```

---

## Gotchas

1. **`form.posted_successfully?` persists on page reload** — wrap success message display only when this is true; use Liquid `unless` to hide form inputs after success.
2. **`form.errors` is nil, not empty array** when no errors — use `{% if form.errors %}` not `{% if form.errors.size > 0 %}`.
3. **`'product'` form requires the product object** as second argument — omitting it causes a render error.
4. **`'customer_address'` with `nil`** creates a new address; with an `address` object, it edits that address.
5. **Hidden `id` input** must match the selected variant ID in product forms — update it dynamically via JS on variant change.
