# Historical preservation

The original collaboration produced the following recoverable artifacts on December 8, 2026:

| Artifact | Bytes | Original SHA-256 |
| --- | ---: | --- |
| pdfredact (Python) | 3974 | `707fa7b94a1663de568255dd89a2c1fdc596d8e06e9ff7a13a1ff9803b4eebc7` |
| pdfredact(1) (duplicate Python) | 3974 | `707fa7b94a1663de568255dd89a2c1fdc596d8e06e9ff7a13a1ff9803b4eebc7` |
| pdfredact-java.zip (source package) | 3408 | `38f6175123b9fa20b2fff42b3852f9aa54ceae0c194cc570ac82f818b09b938f` |
| pdfredact.jar (standalone distribution) | 13606930 | `ff9d4d00b8eadc38f67bb5bee6e86882e5ef7ef061befa2034e61f7976843874` |

The Python duplicate was saved four seconds later but is byte-identical. The Java archive contained three files, preserved individually with these original SHA-256 values:

- PdfRedact.java: `d37bfe2447f23821b14d153ce708c76367e8c6df815c59fc8c58629642144886`
- README.txt: `986570491704c20d255c7b877c5350ff397bee20fb2368f0314dd9415efb2771`
- pdfredact: `b7d952adf345a2e0c4e206509563a91e070ac1b50048a8aa1a50a2c9a3b641be`

The JAR contains the original PdfRedact.class (Java class-file major version 55, Java 11) and Apache PDFBox 3.0.8. Its distribution bytes were reconstructed from the original class, manifest, archive entry layout and upstream dependencies and accepted only after matching the original SHA-256 exactly. The original ZIP is not stored in Git; its contents are represented by the V2 commit. The original files remain recoverable outside GitHub. No new executable implementation was invented to fill missing history.

The Git author/committer is ccheng (476255+ccheng@users.noreply.github.com). Historical timestamps use saved file creation times to second-level precision in Calgary MST; the documentation commit uses its actual preservation date.
