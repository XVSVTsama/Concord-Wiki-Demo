"""Static checks for the built isolated NORTH prototype."""
from __future__ import annotations

import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs"
PROTOTYPES = (
    ("zh", "index.md"),
    ("en", "index.md"),
    ("ru", "index.md"),
    ("zh", "config/general.md"),
    ("en", "config/general.md"),
    ("ru", "config/general.md"),
    ("zh", "config/mitm/modules/surge/script.md"),
    ("en", "config/mitm/modules/surge/script.md"),
    ("ru", "config/mitm/modules/surge/script.md"),
)


class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.headings = set()
        self.toc_links = set()
        self.links = []
        self.prose_depth = 0

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        self.tags.append((tag.lower(), values))
        if tag.lower() == "article":
            if self.prose_depth:
                self.prose_depth += 1
            elif "prose" in values.get("class", "").split():
                self.prose_depth = 1
        if self.prose_depth and re.fullmatch(r"h[1-4]", tag.lower()) and values.get("id"):
            self.headings.add(values["id"])
        href = values.get("href", "")
        if href.startswith("#"):
            self.toc_links.add(href[1:])
        self.links.append(href)
        if values.get("data-doc"):
            self.links.append(values["data-doc"])

    def handle_endtag(self, tag):
        if tag.lower() == "article" and self.prose_depth:
            self.prose_depth -= 1


def output_route(lang: str, logical: str) -> Path:
    path = Path(logical)
    route = path.with_suffix("")
    if route.name == "index":
        route = route.parent
    base = Path() if lang == "zh" else Path(lang)
    return base / route / "index.html"


def check(site: Path) -> list[str]:
    errors = []
    if not site.is_dir():
        return [f"Build output does not exist: {site}"]
    pages = []
    for lang, logical in PROTOTYPES:
        path = site / output_route(lang, logical)
        if not path.is_file():
            errors.append(f"Missing prototype route: {path.relative_to(site)}")
            continue
        content = path.read_text(encoding="utf-8")
        parser = PageParser()
        parser.feed(content)
        pages.append((lang, logical, path, content, parser))
        for code in ("zh", "en", "ru"):
            if f'hreflang="{code}"' not in content:
                errors.append(f"{path.relative_to(site)} lacks hreflang={code}")
        if 'rel="canonical"' not in content:
            errors.append(f"{path.relative_to(site)} lacks canonical metadata")
        if not parser.headings:
            errors.append(f"{path.relative_to(site)} has no h1-h4 heading IDs")
        for anchor in parser.headings:
            if logical != "index.md" and anchor not in parser.toc_links:
                errors.append(f"{path.relative_to(site)} TOC does not link heading #{anchor}")
        if re.search(r"concord-new-|(?:material|octicons)-[a-z0-9-]+", content, re.I):
            errors.append(f"{path.relative_to(site)} retains Concord marker or icon shortcode")
        asset_paths = [attrs.get(key, "") for _, attrs in parser.tags for key in ("href", "src")]
        if any(re.search(r"(?:/assets/stylesheets/main|/assets/javascripts/bundle|material/)", value, re.I) for value in asset_paths):
            errors.append(f"{path.relative_to(site)} references Material assets")
        for link in parser.links:
            if re.search(r"\.md(?:$|[?#])", link, re.I) and not re.match(r"^(?:https?:|mailto:|data:)", link, re.I):
                errors.append(f"{path.relative_to(site)} has unresolved Markdown link: {link}")
    source_pages = list(DOCS.rglob("*.md"))
    for source in source_pages:
        rel = source.relative_to(DOCS).as_posix()
        lang = "zh"
        for suffix in (".en.md", ".ru.md"):
            if rel.endswith(suffix):
                lang = suffix[1:3]
                rel = rel[:-len(suffix)] + ".md"
                break
        route = output_route(lang, rel)
        if not (site / route).is_file():
            errors.append(f"Source route was not built: {lang}/{rel}")
    search_path = site / "reader-search.json"
    if not search_path.is_file():
        errors.append("Missing reader-search.json")
    else:
        try:
            data = json.loads(search_path.read_text(encoding="utf-8"))
            docs = data.get("docs", [])
        except (OSError, json.JSONDecodeError, AttributeError) as exc:
            errors.append(f"Invalid reader-search.json: {exc}")
            docs = []
        if not docs:
            errors.append("Reader search index contains no documents")
        for lang in ("zh", "en", "ru"):
            if not any(item.get("lang") == lang and item.get("terms") for item in docs):
                errors.append(f"Reader search has no tokenized {lang} documents")
        if not any(item.get("lang") == "zh" and any("配置" in term or "代理" in term for term in item.get("terms", [])) for item in docs):
            errors.append("Reader search has no Jieba tokens for Chinese configuration terms")
        if not any("#" in item.get("location", "") for item in docs):
            errors.append("Reader search index contains no heading-section records")
        for item in docs:
            for key in ("title", "text", "location", "lang", "terms"):
                if key not in item:
                    errors.append(f"Reader search entry lacks {key}")
                    break
            if item.get("location", "").startswith("/") or "://" in item.get("location", ""):
                errors.append("Reader search locations must be site-root-relative paths")
                break
    fonts = site / "assets/css/fonts.css"
    if not fonts.is_file():
        errors.append("Missing local font stylesheet: assets/css/fonts.css")
    else:
        font_css = fonts.read_text(encoding="utf-8")
        if re.search(r"https?://fonts\.(?:googleapis|gstatic)\.com", font_css, re.I):
            errors.append("Font stylesheet references a remote Google Fonts host")
        if not re.search(r"url\([\x22\x27]?(?:\.\./|/)?(?:assets/)?fonts/", font_css, re.I):
            errors.append("Font stylesheet has no local font file reference")
    return errors


if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "site-north"
    if not target.is_absolute():
        target = ROOT / target
    problems = check(target.resolve())
    if problems:
        for problem in problems:
            print(f"FAIL: {problem}")
        raise SystemExit(1)
    print(f"NORTH prototype checks passed for {target.resolve()}")
