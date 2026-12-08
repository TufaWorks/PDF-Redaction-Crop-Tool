Requires Java 11+ (source-file launcher) and Apache PDFBox 3.x app JAR.
Download the official pdfbox-app JAR from https://pdfbox.apache.org/download.html
Save it beside PdfRedact.java as pdfbox-app.jar.
Run chmod +x pdfredact and ./pdfredact --help.
Example: ./pdfredact input.pdf output.pdf --top 1in --bottom 70% --omit even
No network is used by the program. Output is image-only. Inspect output before sharing.
This source was not compiled or tested against PDFBox 3 in the authoring environment.
