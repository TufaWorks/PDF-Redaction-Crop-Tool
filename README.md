# PDFRedact — PDF Redaction Crop Tool V4.0

An installable, entirely browser-based successor to the historical Python and Java CLI editions. Select or drop a PDF, adjust all four margins (in, cm, mm, pt or percent), preview any page, keep or omit original page numbers/ranges/odd/even, choose 72–600 DPI, then generate and save a new image-only PDF. No Java, Python, or installation required for users.

[Open PDFRedact](https://tufaworks.github.io/PDF-Redaction-Crop-Tool/)

The browser processes only local files. PDF.js renders each selected region into a fresh canvas; pdf-lib embeds only those pixels into a completely new PDF. Source text, attachments, PDF metadata, links, forms and annotations are not copied. Source files remain unchanged; no document is uploaded, cached by the service worker or persistently stored by the application. The service worker precaches only release assets from one binary download, including the bundled, version-pinned libraries and ancillary font/CMap files. First-time offline setup downloads a roughly 6.5 MiB archive of public application resources; PDF processing can begin while the cache installs. Wait for Offline ready before disconnecting. Offline availability depends on browser cache retention.

Rasterization removes text selection and accessibility structure; form-field and annotation appearances are intentionally excluded. Always inspect the generated PDF visually. Cropping only removes content outside the chosen rectangle; sensitive visible information within it remains. This is not a certified redaction product. Original files and browser/OS temporary memory are not securely erased.

## Development
Node 22+; `npm ci --ignore-scripts`; `npm run build`. Serve `dist` over HTTPS or localhost. GitHub Pages serves the repository root on main (classic branch deployment). The build workflow prepares the pinned libraries and commits the generated vendor directory, service worker, manifest and offline asset bundle. These assets must accompany the HTML and JavaScript for the app to load. If a GitHub Actions-generated commit does not trigger the classic Pages deployment, a subsequent normal push is required. The application reports library-loading and offline-cache failures instead of leaving the loading indicators indefinitely. A reproducible local dist build remains available. The generated service worker uses a content-derived cache name.

## Qualification
The synthetic fixture contains hidden text, metadata, embedded file, annotations, mixed page sizes and a rotated page. Run `python tests/fixture.py` (PyMuPDF), serve repository via `python -m http.server 8765`, install a Playwright Chromium browser (`npx playwright install chromium`), run `node tests/browser.mjs`, then `python tests/verify.py` (PyMuPDF and Pillow). Browser tests verify preview, even-page omission, download, invalid crop/page selection, clear and offline reload/export. Output checks verify pixel boundaries and absence of copied source objects. These tests are not a complete security audit. Native Safari/iOS compatibility requires device testing; canvas and output memory limits depend on the browser.

## History
Historical tags [v1](https://github.com/TufaWorks/PDF-Redaction-Crop-Tool/tree/v1), [v2](https://github.com/TufaWorks/PDF-Redaction-Crop-Tool/tree/v2) and [v3](https://github.com/TufaWorks/PDF-Redaction-Crop-Tool/tree/v3) preserve the Python CLI, Java source and standalone Java JAR. The historical preservation notes are retained in the preceding documentation commit. No separate active legacy editions or new project license.
