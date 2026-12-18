#!/usr/bin/env python3
"""Verify hand-authored prototypes preserve source examples and anchors."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import json
import markdown

ROOT = Path(__file__).resolve().parents[1]
class Fragment(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set(); self.heading_ids = set(); self.hrefs = set(); self.codes = []; self.pre = 0; self.buffer = []
    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if attrs.get("id"): self.ids.add(attrs["id"])
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6") and attrs.get("id"): self.heading_ids.add(attrs["id"])
        if tag == "a" and attrs.get("href"): self.hrefs.add(attrs["href"])
        if tag == "pre":
            self.pre += 1
            if self.pre == 1: self.buffer = []
    def handle_endtag(self, tag):
        if tag == "pre":
            self.pre -= 1
            if self.pre == 0: self.codes.append("".join(self.buffer).rstrip(chr(10)))
    def handle_data(self, text):
        if self.pre: self.buffer.append(text)

def source_body(text):
    lines = text.splitlines()
    if lines and lines[0] == "---":
        end = lines.index("---", 1)
        lines = lines[end + 1:]
    return chr(10).join(line.replace(' linenums="1"', "") for line in lines)

def fenced_examples(text):
    result = []; current = None
    for line in text.splitlines():
        if line.lstrip().startswith("```"):
            if current is None: current = []
            else: result.append(chr(10).join(current)); current = None
        elif current is not None: current.append(line)
    return result

results = []
for lang in ("zh", "en", "ru"):
    suffix = "" if lang == "zh" else "." + lang
    for logical in ("index", "config/general", "config/mitm/modules/surge/script"):
        source = ROOT / "docs" / (logical + suffix + ".md")
        target = ROOT / "prototype/pages" / lang / (logical + ".html")
        text = source.read_text(encoding="utf-8")
        engine = markdown.Markdown(extensions=["toc", "attr_list", "tables", "admonition", "md_in_html", "pymdownx.superfences", "pymdownx.details", "pymdownx.tabbed"])
        original = Fragment(); original.feed(engine.convert(source_body(text)))
        authored = Fragment(); authored.feed(target.read_text(encoding="utf-8"))
        missing_anchors = original.heading_ids - authored.ids
        missing_links = original.hrefs - authored.hrefs
        expected_codes = Counter(fenced_examples(text))
        actual_codes = Counter(authored.codes)
        missing_codes = list((expected_codes - actual_codes).elements())
        assert not missing_anchors, f"{target}: missing anchors {missing_anchors}"
        assert not missing_links, f"{target}: missing links {missing_links}"
        assert not missing_codes, f"{target}: {len(missing_codes)} source examples changed or omitted"
        results.append({"page": str(target.relative_to(ROOT)), "anchors": len(original.heading_ids), "links": len(original.hrefs), "examples": sum(expected_codes.values())})
print(json.dumps({"pages": len(results), "checks": results}, ensure_ascii=False, indent=2))
