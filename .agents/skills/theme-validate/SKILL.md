---
name: theme-validate
description: "Run theme validation checks: theme-check, Liquid/JSON/JS syntax, console errors, schema validity."
---

# Theme Validate Skill

Run these validation steps in order after every batch.

## Steps

### 1. Shopify Theme Check
```
theme-check
```
- Zero errors required before INTEGRATED status
- Document all warnings with a plan to resolve or accept

### 2. JSON Validity
For any modified JSON files (templates, sections, config):
```
# Check with any JSON validator or Node:
node -e "JSON.parse(require('fs').readFileSync('path/to/file.json','utf8'))"
```

### 3. Liquid Syntax
- Review all modified `.liquid` files for balanced `{% %}` tags
- Verify no `include` tags (use `render`) [SHP-003]
- Verify no deprecated filters

### 4. JS Syntax
```
node --check assets/component--*.js
```
Or use the Shopify CLI dev server and check the browser console.

### 5. Console Errors (if dev server running)
- Open browser dev tools → Console tab
- Navigate through: homepage, product page, collection page, cart
- Zero errors acceptable for CODE_WRITTEN → INTEGRATED step

### 6. Record Results
Update `docs/IMPLEMENTATION-STATUS.md` with:
```
theme-check: [PASS/FAIL - N warnings]
JSON validity: [PASS/FAIL]
JS syntax: [PASS/FAIL]
Console errors: [PASS/FAIL/UNVERIFIED]
```
