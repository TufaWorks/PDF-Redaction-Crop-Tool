# PDF Redaction Crop Tool

A local command-line utility for retaining selected page regions and pages, originally developed on December 8, 2026 for macOS. It renders the retained regions into a new image-only PDF instead of merely changing the PDF CropBox. The Java version is the preferred standalone implementation.

## Run the standalone Java edition

Requires Java 11 or newer. No Python, Homebrew or separate PDFBox installation is needed when using the bundled JAR.

```sh
java -Djava.awt.headless=true -jar pdfredact.jar --help
java -Djava.awt.headless=true -jar pdfredact.jar input.pdf output.pdf --top 1in --bottom 70% --omit even
```

Crop amounts support `in`, `cm`, `mm`, `pt`, and `%` on any side. Page selection uses original page numbers: `--keep all`, `--keep 1,3-5`, and repeatable `--omit even` (or other selectors). Output defaults to 300 DPI; use `--dpi` to change it. Existing outputs require `--force`; input and output must differ.

The original source launcher and its instructions remain in `pdfredact` and `README.txt`; that launcher expects a separately supplied `pdfbox-app.jar`. The standalone JAR is the easiest option.

## Source and version history

| Tag | Historical artifact | Reconstructed time (MST) |
| --- | --- | --- |
| v1 | Python CLI using PyMuPDF | 2026-12-08 16:26:57 |
| v2 | Java source, launcher and original instructions | 2026-12-08 16:42:32 |
| v3 | Self-contained PDFBox 3.0.8 JAR | 2026-12-08 16:48:19 |

Tags were assigned during preservation; the original files did not advertise these version numbers. The timestamps are derived from saved artifact creation metadata, not independently verified historical Git timestamps. The duplicate Python delivery was byte-identical and is not a separate source version. The Java package has been extracted rather than committed as a ZIP. The original binary JAR is preserved byte-for-byte, with its bundled third-party license and notice files intact.

The three recovered milestones and this documentation commit use ccheng's GitHub no-reply author and committer identity.

## Verification and limitations

Both recovered implementations were exercised on a synthetic four-page PDF: omitting even pages while cropping the top 1 inch and bottom 70% at 144 DPI produced two image-only pages of 612 by 165.5 points, with no selectable text. The Java source-file launcher and original standalone JAR both returned their help text successfully. The JAR was recovered with its exact original SHA-256. These Linux tests are not macOS testing or a comprehensive security audit. Independently inspect the output visually before sharing; rasterization removes selectable text and may change quality, file size, accessibility and searchability. Do not rely on cropping alone as a certified redaction process.

The Java JAR includes Apache PDFBox 3.0.8 and its dependencies; see its META-INF license and notice entries. No additional project licence is assigned by this preservation.

See [HISTORY.md](HISTORY.md) for artifact checksums and preservation details.
