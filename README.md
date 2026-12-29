# PDF Redaction Crop Tool — V4.0

Browser PWA successor to the historical Python (v1) and Java (v2/v3) utilities. Open a local PDF, choose crop margins and original page selectors, preview, generate and save. No document upload. Only newly rendered retained pixels enter the output PDF; annotations are intentionally excluded. Output is image-only. Inspect before sharing; not a certified redaction tool.

Build: Node 22, npm install --ignore-scripts, npm run build. Serve dist over HTTPS or localhost. GitHub Actions builds and deploys the locally bundled assets. Offline caching requires successful initial service-worker installation. Direct dependencies pinned; transitive lockfile not yet generated. Browser and security qualification pending. Historical files remain available through the existing tags and commits; see HISTORY.md in the preceding documentation commit.
