# Security Policy

## Supported project

This policy applies only to the SF PDF Tools website in this repository. The separate SF Editor Android app is outside this repository.

## Reporting a vulnerability

Please do not publish exploitable security details, personal data, passwords, private documents or proof-of-concept files in a public issue.

Use GitHub's private vulnerability reporting feature for this repository if it is enabled. If private reporting is unavailable, contact the repository maintainer through a private channel before disclosing technical details publicly.

Include:
- The affected page or tool.
- Browser and operating system versions.
- A concise description and reproducible steps that do not expose real user data.
- The potential impact.

## Handling documents

Do not submit real identity documents, financial records, medical files, passwords or other sensitive documents as bug reports. Use synthetic test files with non-sensitive sample content.

## Scope and limitations

The website uses third-party JavaScript libraries loaded from CDNs. Report a suspected vulnerability in an upstream dependency with the affected package and version where possible. Static CI checks do not constitute a security audit or guarantee that every tool is safe for every file or browser.
