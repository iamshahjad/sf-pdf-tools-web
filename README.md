# SF PDF Tools — Website

A static, browser-based collection of PDF and image utilities.

## Included tools

- PDF merge, split, rotate, reorder, delete pages, compress, watermark, page numbering, headers/footers and metadata.
- PDF reader/viewer, basic annotation editor, form utilities, visual comparison, Bates numbering and booklet layout.
- Image resizing, batch image compression/resizing (ZIP export), passport photo sheets and image-to-PDF conversion.\n- Exam response-sheet analyzer with answer-key comparison, configurable marking and CSV/print scorecards (manual review required).
- Document scanner, OCR, QR and barcode reading.
- PDF-to-image and PDF-to-text conversion, plus security and repair utilities.

The website is a separate project from the SF Editor Android app. This repository does not contain or modify the Android app. The website includes an experimental Exam Response Sheet Analyzer. It supports manual answer lists and selectable-text PDF extraction; it does not guarantee automatic parsing of scanned or portal-specific response sheets.

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern desktop or mobile browser.
3. For camera/scanner features, use HTTPS or localhost; browsers commonly block camera access on ordinary local files.

Some tools load libraries from third-party CDNs. An internet connection is therefore required for those tools to initialize. Supported file processing is intended to happen in the browser, but behavior depends on the specific tool, browser, device and input file.

## Publish with GitHub Pages

GitHub Pages is deployed from the `main` branch using GitHub Actions. To verify or manage publishing:

1. Open the repository on GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select branch **main** and folder **/(root)**, then save.
5. Wait for GitHub Pages to publish. GitHub will display the actual site URL in the Pages settings.

The root-level `index.html` is the homepage. Do not add a canonical URL or sitemap URL until the final published domain is known. The scanner camera feature requires the published HTTPS site.

## Quality checks

A GitHub Actions workflow runs on pushes and pull requests to `main`. It checks local file targets, in-page and cross-page HTML anchors, and inline JavaScript syntax.

These are static checks, not end-to-end tests. Before public launch, test the tools in current Android Chrome and desktop browsers with representative PDFs and images. In particular, test camera permissions, Hindi and English OCR, QR/barcode recognition, large files, password-protected files, output downloads and malformed inputs. Keep an untouched backup of important originals.

## Known limitations

- CDN-backed libraries require an internet connection on first load and whenever the browser cache is unavailable.
- PDF compression uses image-based reconstruction; selectable text, links, forms and accessibility structure may not be preserved.
- The PDF editor provides basic annotations; it is not a full existing-text PDF editor.
- OCR and scanning quality varies with image clarity, lighting, language data and device performance.
- Password-protected, damaged, unusually large or complex PDFs may fail or be unsupported.
- The website has not yet had a complete real-device end-to-end test pass. Tool cards marked for testing should be treated accordingly.

## Privacy and support

Read [Privacy Policy](privacy-policy.html) and [Terms of Use](terms.html) before relying on the service. Do not upload confidential documents, passwords, personal data or sensitive files in public GitHub issues. For website-specific bugs, report only a minimal reproduction without private files.
