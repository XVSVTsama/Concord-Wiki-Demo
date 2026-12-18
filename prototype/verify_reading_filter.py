"""Check reading filters preserve the complete Markdown corpus."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from types import SimpleNamespace
import json
import re
import subprocess
import markdown
from reading import reading_html, on_page_content
ROOT = Path(__file__).resolve().parents[1]
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"}
class Snapshot(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.stack = []; self.text = []; self.ids = []; self.links = []; self.codes = []; self.invalid_terms = 0
        self.feed(content)
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get("id"): self.ids.append(values["id"])
        if tag == "a": self.links.append(values.get("href", ""))
        if "reading-term" in values.get("class", "").split() and any(name in {"pre", "code"} for name in self.stack): self.invalid_terms += 1
        if tag == "code": self.codes.append([])
        if tag not in VOID: self.stack.append(tag)
    def handle_endtag(self, tag):
        for index in range(len(self.stack)-1, -1, -1):
            if self.stack[index] == tag: del self.stack[index:]; break
    def handle_data(self, text):
        self.text.append(text)
        if "code" in self.stack: self.codes[-1].append(text)
errors = []; examples = 0; links = 0; ids = 0; pages = 0
for source in sorted((ROOT / "docs").rglob("*.md")):
    engine = markdown.Markdown(extensions=["toc", "attr_list", "tables", "admonition", "md_in_html", "pymdownx.superfences", "pymdownx.details", "pymdownx.tabbed"])
    content = engine.convert(source.read_text(encoding="utf-8"))
    before = Snapshot(content); after = Snapshot(str(reading_html(content)))
    for name in ("text", "ids", "links", "codes"):
        original = getattr(before, name); rendered = getattr(after, name)
        if name == "text": original = "".join(original); rendered = "".join(rendered)
        if original != rendered: errors.append({"source":str(source.relative_to(ROOT)), "changed":name})
    if after.invalid_terms: errors.append({"source":str(source.relative_to(ROOT)), "wrapped_code":after.invalid_terms})
    pages += 1; examples += len(before.codes); links += len(before.links); ids += len(before.ids)
page = SimpleNamespace(title="DNS类型", toc=[{"title":"DNS 类型", "children":[]}, {"title":"UDP", "children":[]}])
sample = '<h2 id="dns-types">DNS 类型<a class="headerlink" href="#dns-types">&para;</a></h2><p>Keep system:// intact.</p><pre><code>proxy-server-nameserver: []</code></pre>'
result = on_page_content(sample, page, None, None)
assert result == sample[sample.index("<p>"):]
assert page.north_heading_id == "dns-types" and len(page.toc) == 1
assert str(reading_html("&lt;tag&gt; foo-bar &amp; baz")) == "&lt;tag&gt; <span class='reading-term'>foo-bar</span> &amp; baz"
def fences(text):
    blocks = []; current = None; marker = None
    for line in text.splitlines():
        match = re.match(r"^\s*(`{3,}|~{3,})", line)
        if match and current is None: current = []; marker = match.group(1)
        elif match and match.group(1)[0] == marker[0] and len(match.group(1)) >= len(marker): blocks.append(chr(10).join(current)); current = None
        elif current is not None: current.append(line)
    return blocks
changed = subprocess.check_output(["git", "diff", "--name-only", "--", "docs"], cwd=ROOT, text=True).splitlines()
baseline_examples = 0
for name in changed:
    original = subprocess.check_output(["git", "show", "HEAD:" + name], cwd=ROOT, text=True)
    current = (ROOT / name).read_text(encoding="utf-8")
    before = fences(original); after = fences(current); baseline_examples += len(before)
    if before != after: errors.append({"source":name, "changed":"original fenced code"})
    for label, pattern in (("explicit source anchors", r"\{#([^}\s]+)\}"), ("source link destinations", r"!?\[[^\]]*\]\(([^)]+)\)")):
        if Counter(re.findall(pattern, original)) != Counter(re.findall(pattern, current)): errors.append({"source":name, "changed":label})
report = {"status":"failed" if errors else "passed", "source_pages":pages, "inline_and_block_code_elements":examples, "anchors":ids, "links":links, "leading_title_anchor":"preserved", "text":"unchanged by typography", "edited_source_files":len(changed), "edited_source_original_fenced_examples":baseline_examples, "edited_source_code_anchors_links":"unchanged", "errors":errors}
(ROOT / ".preview/reading-filter-report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2)+chr(10), encoding="utf-8")
print(json.dumps(report, ensure_ascii=False, indent=2))
raise SystemExit(bool(errors))
