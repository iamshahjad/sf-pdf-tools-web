#!/usr/bin/env python3
"""Dependency-free static checks for the SF PDF Tools website."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import subprocess
import json
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[1]
SKIP_DIRS = {".git", ".github", "node_modules"}
errors = []
checked_pages = 0
checked_scripts = 0

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.ids = set()
        self.scripts = []
        self.in_script = False
        self.script_type = ""
        self.script_parts = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag in {"script", "img", "source", "iframe", "link"}:
            attr = "src" if tag in {"script", "img", "source", "iframe"} else "href"
            value = attrs.get(attr)
            if value:
                self.links.append(value)
        if tag == "script":
            self.in_script = True
            self.script_type = attrs.get("type", "").lower()
            self.script_parts = []

    def handle_data(self, data):
        if self.in_script:
            self.script_parts.append(data)

    def handle_endtag(self, tag):
        if tag == "script" and self.in_script:
            self.scripts.append((self.script_type, "".join(self.script_parts)))
            self.in_script = False
            self.script_type = ""
            self.script_parts = []

def is_external(url):
    parts = urlsplit(url)
    return bool(parts.scheme or parts.netloc) or url.startswith(("data:", "blob:"))

pages = sorted(p for p in ROOT.rglob("*.html")
               if not any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts))
if not pages:
    errors.append("No HTML pages found.")

for page in pages:
    checked_pages += 1
    parser = PageParser()
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
    except Exception as exc:
        errors.append(f"{page.relative_to(ROOT)}: HTML parsing failed: {exc}")
        continue

    for raw in parser.links:
        if is_external(raw) or raw.startswith("#"):
            target_fragment = unquote(urlsplit(raw).fragment)
            if raw.startswith("#") and target_fragment and target_fragment not in parser.ids:
                errors.append(f"{page.relative_to(ROOT)}: missing in-page anchor #{target_fragment}")
            continue
        parts = urlsplit(raw)
        path = unquote(parts.path)
        if not path:
            continue
        target = (page.parent / path).resolve()
        try:
            target.relative_to(ROOT.resolve())
        except ValueError:
            errors.append(f"{page.relative_to(ROOT)}: local path escapes repository: {raw}")
            continue
        if not target.exists():
            errors.append(f"{page.relative_to(ROOT)}: missing local target: {raw}")
        elif parts.fragment and target.suffix.lower() == ".html":
            target_parser = PageParser()
            try:
                target_parser.feed(target.read_text(encoding="utf-8"))
                target_parser.close()
                fragment = unquote(parts.fragment)
                if fragment and fragment not in target_parser.ids:
                    errors.append(f"{page.relative_to(ROOT)}: missing target anchor {raw}")
            except Exception as exc:
                errors.append(f"{page.relative_to(ROOT)}: could not inspect {raw}: {exc}")

    for index, (script_type, source) in enumerate(parser.scripts, start=1):
        if not source.strip():
            continue
        if script_type == "application/ld+json":
            try:
                json.loads(source)
            except json.JSONDecodeError as exc:
                errors.append(f"{page.relative_to(ROOT)} inline JSON-LD #{index}: invalid JSON: {exc}")
            continue
        checked_scripts += 1
        suffix = ".mjs" if script_type == "module" else ".js"
        with tempfile.NamedTemporaryFile("w", suffix=suffix, encoding="utf-8", delete=False) as handle:
            handle.write(source)
            temp_path = Path(handle.name)
        result = subprocess.run(["node", "--check", str(temp_path)], capture_output=True, text=True)
        temp_path.unlink(missing_ok=True)
        if result.returncode:
            detail = (result.stderr or result.stdout).strip().splitlines()
            errors.append(f"{page.relative_to(ROOT)} inline script #{index}: " + (detail[0] if detail else "syntax error"))

print(f"Checked {checked_pages} HTML pages and {checked_scripts} inline scripts.")
if errors:
    print(f"Found {len(errors)} issue(s):")
    for error in errors:
        print(" - " + error)
    sys.exit(1)
print("Static website quality checks passed.")
