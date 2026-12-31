# Third-Party Licenses

Ironwood vendors exactly two MIT-licensed JavaScript/CSS libraries directly into
`assets/` with no CDN dependencies and no modifications to upstream library code.
`lightGallery` is explicitly disallowed (GPL / commercial license).

File integrity (SHA-256) is pinned in `tests/node/gallery-g01-vendor.test.mjs`.

## embla-carousel 8.6.0 (MIT)

- Vendored file: `assets/vendor--embla-carousel.js` (copied verbatim from `embla-carousel@8.6.0/esm/embla-carousel.esm.js`)
- Author: David Jerleke
- License: MIT
- Upstream tarball shasum: `abcedff2bff36992ea8ac27cd30080ca5b6a3f58`

```text
The MIT License (MIT)

Copyright (c) David Jerleke

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## photoswipe 5.4.4 (MIT)

- Vendored files:
  - `assets/vendor--photoswipe-lightbox.js` (copied verbatim from `photoswipe@5.4.4/dist/photoswipe-lightbox.esm.min.js`)
  - `assets/vendor--photoswipe.js` (copied verbatim from `photoswipe@5.4.4/dist/photoswipe.esm.min.js`)
  - `assets/vendor--photoswipe.css` (copied verbatim from `photoswipe@5.4.4/dist/photoswipe.css`)
- Author: Dmitry Semenov (https://dimsemenov.com)
- License: MIT
- Upstream tarball shasum: `e045dc036453493188d5c8665b0e8f1000ac4d6e`

```text
The MIT License (MIT)

Copyright (c) 2014-2022 Dmitry Semenov, https://dimsemenov.com

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```
