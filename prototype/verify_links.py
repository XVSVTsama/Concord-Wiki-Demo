#!/usr/bin/env python3
"""Check review routes, local targets, fragment IDs, and ARIA references."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote
import json

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT / "site-north"
class Page(HTMLParser):
    def __init__(self, source):
        super().__init__(convert_charrefs=True)
        self.ids = Counter(); self.hrefs = []; self.references = []
        self.feed(source)
    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"): self.ids[attrs["id"]] += 1
        if tag == "a" and attrs.get("href"): self.hrefs.append(attrs["href"])
        for key in ("aria-labelledby", "aria-describedby", "aria-controls"):
            if attrs.get(key): self.references.extend(attrs[key].split())

cache = {}
def parse(file):
    if file not in cache: cache[file] = Page(file.read_text(encoding="utf-8"))
    return cache[file]

failures = []; checked = 0
for locale in ("", "en/", "ru/"):
    for route in ("", "config/general/", "config/mitm/modules/surge/script/"):
        relative = locale + route
        file = SITE / relative / "index.html"
        page = parse(file)
        for key, count in page.ids.items():
            if count > 1: failures.append(f"{relative}: duplicate id {key}")
        for key in page.references:
            if key not in page.ids: failures.append(f"{relative}: ARIA references missing #{key}")
        for href in page.hrefs:
            target = urlsplit(urljoin("http://preview.local/" + relative, href))
            if target.scheme not in ("http", "https") or target.netloc != "preview.local": continue
            path = unquote(target.path).lstrip("/")
            destination = SITE / path
            if target.path.endswith("/"): destination = destination / "index.html"
            if not destination.is_file():
                failures.append(f"{relative}: missing target {href}"); continue
            checked += 1
            if target.fragment and destination.suffix == ".html":
                fragment = unquote(target.fragment)
                if fragment not in parse(destination).ids: failures.append(f"{relative}: missing fragment {href}")
result = {"pages": 9, "local_links": checked, "failures": sorted(set(failures))}
print(json.dumps(result, ensure_ascii=False, indent=2))
if failures: raise SystemExit(1)
