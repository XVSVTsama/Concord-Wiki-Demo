#!/usr/bin/env python3
"""Static acceptance checks for generated NORTH reading pages."""
from __future__ import annotations
import argparse, html, json, posixpath, re, sys, unicodedata
import markdown
from collections import Counter
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit

PREEXISTING = {('docs/config/mitm/runtime-done.md', 'done-request-response'), ('docs/config/mitm/runtime-done.en.md', 'done-request-response'), ('docs/config/mitm/runtime-done.ru.md', 'done-request-response')}
TAG = re.compile(r'<[^>]+>', re.S)
H1 = re.compile(r'<h1\b[^>]*>(.*?)</h1\s*>', re.I | re.S)
BODY_HEAD = re.compile(r'<h[2-4]\b[^>]*>(.*?)</h[2-4]\s*>', re.I | re.S)
ID = re.compile(r'\bid\s*=\s*([\"\'])(.*?)\1', re.I | re.S)
ANCHOR = re.compile(r'<a\b([^>]*)>(.*?)</a\s*>', re.I | re.S)
ATTR = re.compile(r'([\"\'])(.*?)\1', re.S)

class Structure(HTMLParser):
    def __init__(self, content):
        super().__init__()
        self.ids = Counter(); self.references = []
        self.feed(content)

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if values.get("id"): self.ids[values["id"]] += 1
        for name in ("aria-labelledby", "aria-describedby", "aria-controls"):
            self.references.extend(values.get(name, "").split())

def plain(value):
    value = TAG.sub('', value or '')
    value = html.unescape(value).replace('¶', '')
    return re.sub(r'\s+', ' ', value).strip()

def semantic(value):
    return re.sub(r'\s+', '', unicodedata.normalize('NFKC', plain(value)).casefold())

def class_match(attrs, name):
    return bool(re.search(r'class\s*=\s*[\"\'][^\"\']*\b' + re.escape(name) + r'\b', attrs, re.I))

def source_info(relative):
    relative = relative.replace('\\', '/')
    language = 'zh'
    if relative.endswith('.en.md'):
        language, relative = 'en', relative[:-6] + '.md'
    elif relative.endswith('.ru.md'):
        language, relative = 'ru', relative[:-6] + '.md'
    is_index = relative == 'index.md' or relative.endswith('/index.md')
    route = '' if relative == 'index.md' else relative[:-9] if relative.endswith('/index.md') else relative[:-3]
    return language, route, is_index, relative

def html_key(relative):
    relative = relative.replace('\\', '/')
    if relative == '404.html': return None
    parts = relative.split('/')
    language = 'zh'
    if parts and parts[0] in {'en', 'ru'}: language, parts = parts[0], parts[1:]
    if not parts or parts == ['index.html']: route = ''
    elif parts[-1] == 'index.html': route = '/'.join(parts[:-1])
    elif parts[-1].endswith('.html'): route = '/'.join(parts)[:-5]
    else: route = '/'.join(parts).rstrip('/')
    return language, route

def key_text(key): return f'{key[0]}:{key[1] or "/"}'

def resolve(relative, href):
    if not href: return None
    parsed = urlsplit(html.unescape(href))
    if parsed.scheme or parsed.netloc: return None
    target = urljoin('/' + relative, parsed.path).lstrip('/')
    target = posixpath.normpath(target)
    if target in {'', '.'}: target = 'index.html'
    elif target.endswith('/'): target += 'index.html'
    elif not target.endswith('.html') and '.' not in target.rsplit('/', 1)[-1]: target += '/index.html'
    return html_key(target)

class NavNode:
    def __init__(self, file=None): self.file, self.children = file, []

def parse_nav(path):
    root = NavNode()
    active, stack = False, [(-1, None, root)]
    file_re = re.compile(r':\s*([A-Za-z0-9_./-]+\.md)\s*$')
    for raw in path.read_text(encoding='utf-8').splitlines():
        if raw.strip() == 'nav:': active = True; continue
        if not active: continue
        if raw.strip() and not raw.startswith((' ', '\t')): break
        if not raw.strip() or raw.lstrip().startswith('#') or not raw.strip().startswith('- '): continue
        indent, item = len(raw) - len(raw.lstrip(' ')), raw.strip()[2:].strip()
        while indent <= stack[-1][0]: stack.pop()
        match = file_re.search(item) or re.fullmatch(r"([A-Za-z0-9_./-]+.md)", item)
        node = NavNode(match.group(1) if match else None)
        stack[-1][2].children.append(node)
        stack.append((indent, item, node))
    return root

def nav_expectations(root):
    expected, nav_keys = {}, set()
    counts, terminal, indexes, paired = (Counter() for _ in range(4))
    def visit(parent, language):
        leaves = []
        for child in parent.children:
            if not child.file: continue
            lang, route, is_index, _ = source_info(child.file)
            key = (language, route)
            nav_keys.add(key); counts[language] += 1
            if child.children: continue
            if is_index: expected[key] = None; indexes[language] += 1
            else: leaves.append(key); terminal[language] += 1
        for i, key in enumerate(leaves):
            if i > 0 and i + 1 < len(leaves): expected[key] = {'previous': leaves[i - 1], 'next': leaves[i + 1]}; paired[language] += 1
            else: expected[key] = None
        for child in parent.children:
            if child.children: visit(child, language)
    for language in ('zh', 'en', 'ru'): visit(root, language)
    return expected, nav_keys, counts, terminal, indexes, paired

def markers(path, relative):
    result, fence = [], None
    for number, line in enumerate(path.read_text(encoding='utf-8').splitlines(), 1):
        fence_match = re.match(r'^\s*(`{3,}|~{3,})', line)
        if fence:
            if fence_match and fence_match.group(1)[0] == fence[0] and len(fence_match.group(1)) >= fence[1]: fence = None
            continue
        if fence_match: fence = (fence_match.group(1)[0], len(fence_match.group(1))); continue
        match = re.search(r'\{#([^}\s]+)\}\s*$', line)
        if match: result.append({'source': relative, 'line': number, 'id': match.group(1), 'context': line.strip()})
    return result

def pager(raw, relative):
    navs = re.findall(r'<nav\b([^>]*)>(.*?)</nav\s*>', raw, re.I | re.S)
    links, found = [], 0
    for attrs, body in navs:
        if not class_match(attrs, 'page-pagination'): continue
        found += 1
        for a_attrs, a_body in ANCHOR.findall(body):
            href_match = re.search(r'href\s*=\s*([\"\'])(.*?)\1', a_attrs, re.I | re.S)
            href = href_match.group(2) if href_match else ''
            role = 'previous' if class_match(a_attrs, 'pagination-prev') else 'next' if class_match(a_attrs, 'pagination-next') else 'other'
            links.append({'role': role, 'href': href, 'target': resolve(relative, href), 'title': plain(a_body)})
    return found, links

def run(root):
    site, docs, report_dir = root / 'site-north', root / 'docs', root / '.preview'
    report_dir.mkdir(parents=True, exist_ok=True)
    source = {}; all_markers = []
    for path in sorted(docs.rglob('*.md')):
        relative = path.relative_to(docs).as_posix(); language, route, is_index, normalized = source_info(relative)
        source[(language, route)] = {'path': path, 'relative': relative, 'language': language, 'route': route, 'is_index': is_index, 'normalized': normalized}
        all_markers.extend(markers(path, relative))
    html_records, html_pages = [], {}
    for path in sorted(site.rglob('*.html')):
        relative = path.relative_to(site).as_posix(); raw = path.read_text(encoding='utf-8'); key = html_key(relative)
        record = {'path': path, 'relative': relative, 'raw': raw, 'key': key, 'ids': {match.group(2) for match in ID.finditer(raw)}}
        html_records.append(record)
        if key is not None: html_pages[key] = record
    document_records = [record for record in html_records if record['key'] in source]
    html_doc_keys = {record['key'] for record in document_records}; source_keys = set(source)
    missing_routes = sorted((key_text(key) for key in source_keys - html_doc_keys))
    extra_routes = sorted((key_text(key) for key in html_doc_keys - source_keys))
    expected, nav_keys, nav_counts, terminal_counts, index_counts, paired_counts = nav_expectations(parse_nav(root / 'mkdocs.north.yml'))
    unlisted = source_keys - nav_keys
    distribution, pager_errors, mismatches, orphan, directory_pagers, actual_pairs = Counter(), [], [], [], [], []
    actual_links = 0
    for record in html_records:
        found, links = pager(record['raw'], record['relative']); count = len(links); distribution[str(count)] += 1
        if count not in (0, 2): pager_errors.append({'page': record['relative'], 'anchors': count})
        key, actual = record['key'], {link['role']: link['target'] for link in links if link['role'] in {'previous', 'next'}}
        if key in source and source[key]['is_index'] and found: directory_pagers.append(record['relative'])
        if key in unlisted and found: orphan.append({'page': record['relative'], 'reason': 'unlisted document'})
        pair = expected.get(key) if key else None
        if pair:
            if found and count == 2: actual_pairs.append(record['relative']); actual_links += count
            if actual != pair or count != 2: mismatches.append({'page': record['relative'], 'expected': pair, 'actual': actual, 'anchors': count})
        elif found: orphan.append({'page': record['relative'], 'reason': 'no paired terminal siblings', 'actual': actual})
    descriptions = []; disclaimers = []; h1_failures = []; toc_para = []; toc_targets = []; duplicate_titles = []; structure_errors = []
    for record in html_records:
        parsed = Structure(record["raw"])
        structure_errors.extend({"type":"duplicate-id", "page":record["relative"], "id":key} for key, count in parsed.ids.items() if count > 1)
        structure_errors.extend({"type":"missing-aria-target", "page":record["relative"], "id":key} for key in parsed.references if key not in parsed.ids)
    english_overview = html_pages[("en", "config")]["ids"]
    if not {"configuration", "configuration-architecture-overview"} <= english_overview:
        structure_errors.append({"type":"overview-anchor-compatibility"})
    for record in document_records:
        raw, nodes = record['raw'], record['raw']
        if re.search(r'class\s*=\s*[\"\'][^\"\']*\barticle-description\b', raw, re.I): descriptions.append(record['relative'])
        if re.search(r'class\s*=\s*[\"\'][^\"\']*\bfooter-disclaimer\b', raw, re.I): disclaimers.append(record['relative'])
        h1s = H1.findall(raw)
        if len(h1s) != 1: h1_failures.append({'page': record['relative'], 'count': len(h1s)})
        for label in re.findall(r'<[^>]*class\s*=\s*[\"\'][^\"\']*\btoc-label\b[^\"\']*[\"\'][^>]*>(.*?)</[^>]+>', raw, re.I | re.S):
            label_text = html.unescape(TAG.sub("", label))
            if '¶' in label_text: toc_para.append({'page': record['relative'], 'label': label_text})
        for link_attrs, _ in ANCHOR.findall(raw):
            if not class_match(link_attrs, 'toc-link'): continue
            href_match = re.search(r'href\s*=\s*([\"\'])(.*?)\1', link_attrs, re.I | re.S)
            fragment = unquote(urlsplit(html.unescape(href_match.group(2))).fragment) if href_match else ''
            if fragment and fragment not in record['ids']: toc_targets.append({'page': record['relative'], 'href': href_match.group(2)})
        article = re.search(r'<article\b[^>]*class\s*=\s*[\"\'][^\"\']*\bprose\b[^\"\']*[\"\'][^>]*>(.*?)</article\s*>', raw, re.I | re.S)
        body_heading = re.match(r"\s*<h[2-4]\b[^>]*>(.*?)</h[2-4]\s*>", article.group(1), re.I | re.S) if article else None
        if h1s and body_heading and semantic(h1s[0]) == semantic(body_heading.group(1)):
            heading_id = re.search(r'\bid\s*=\s*[\"\'](.*?)[\"\']', body_heading.group(0), re.I | re.S)
            duplicate_titles.append({'page': record['relative'], 'h1': plain(h1s[0]), 'first_body_heading': plain(body_heading.group(1)), 'heading_id': heading_id.group(1) if heading_id else ''})
    marker_differences, regressions, preserved = [], [], 0
    for marker in all_markers:
        language, route, _is_index, _normalized = source_info(marker['source']); output = html_pages.get((language, route))
        if output and marker['id'] in output['ids']: preserved += 1; continue
        original = markdown.markdown((docs / marker["source"]).read_text(encoding="utf-8"), extensions=["toc", "attr_list", "tables", "admonition", "md_in_html", "pymdownx.superfences", "pymdownx.details", "pymdownx.tabbed"])
        original_ids = {match.group(2) for match in ID.finditer(original)}
        original_has_id = marker["id"] in original_ids
        known = not original_has_id
        item = {'source': marker['source'], 'line': marker['line'], 'output': output['relative'] if output else None, 'id': marker['id'], 'original_renderer_has_id': original_has_id, 'context': [marker['context']], 'classification': 'pre-existing-unrendered-marker' if known else 'regression'}
        marker_differences.append(item)
        if not known: regressions.append(item)
    homepage_ids = {lang: "proj-hero-slot" for lang in ("zh", "en", "ru")}
    homepage = {lang: bool(html_pages.get((lang, '')) and homepage_ids[lang] in html_pages[(lang, '')]['ids']) for lang in homepage_ids}
    nav_errors = []
    if len(html_records) != 502: nav_errors.append({'type': 'html-count', 'actual': len(html_records), 'expected': 502})
    if len(source) != 501: nav_errors.append({'type': 'source-count', 'actual': len(source), 'expected': 501})
    nav_errors += [{'type': 'missing-route', 'route': route} for route in missing_routes] + [{'type': 'extra-route', 'route': route} for route in extra_routes]
    nav_errors += [{'type': 'pager-anchor-count', **item} for item in pager_errors] + [{'type': 'directory-pager', 'page': page} for page in directory_pagers] + [{'type': 'orphan-pager', **item} for item in orphan] + [{'type': 'pagination-mismatch', **item} for item in mismatches]
    navigation = {'status': 'passed' if not nav_errors else 'failed', 'html_files': len(html_records), 'documents': len(source), 'nav_pages_per_locale': dict(nav_counts), 'index_pages_without_pagination': sum(index_counts.values()), 'index_pages_by_locale': dict(index_counts), 'terminal_nav_pages_per_locale': dict(terminal_counts), 'unlisted_documents_per_locale': {lang: sum(1 for key in unlisted if key[0] == lang) for lang in ('zh', 'en', 'ru')}, 'unlisted_documents': sorted(map(key_text, unlisted)), 'paired_pagination': {'expected_pages': sum(paired_counts.values()), 'actual_pages': len(actual_pairs), 'expected_links': sum(paired_counts.values()) * 2, 'actual_links': actual_links, 'pages_by_locale': dict(paired_counts)}, 'pages_with_sibling_pagination': len(actual_pairs), 'sibling_links': actual_links, 'page_pagination_anchor_count_distribution': dict(sorted(distribution.items(), key=lambda item: int(item[0]))), 'directory_pagers': directory_pagers, 'orphan_pagers': orphan, 'pagination_mismatches': mismatches, 'route_coverage': {'source_routes': len(source), 'html_document_routes': len(html_doc_keys), 'missing': missing_routes, 'extra': extra_routes}, 'errors': nav_errors}
    anchor = {'status': 'passed' if not regressions else 'failed', 'declared_explicit_ids': len(all_markers), 'preserved_explicit_ids': preserved, 'marker_differences': marker_differences, 'pre_existing_unrendered_markers': sum(item['classification'] == 'pre-existing-unrendered-marker' for item in marker_differences), 'real_regressions': regressions, 'homepage_anchors_restored': sum(homepage.values()), 'homepage_anchor_results': homepage, 'route_coverage': {'source_routes': len(source), 'html_document_routes': len(html_doc_keys), 'missing': missing_routes, 'extra': extra_routes}, 'note': 'The three done-request-response markers were also absent from the original Markdown renderer and remain pre-existing.'}
    reading_errors = [{'type': 'article-description-present', 'page': page} for page in descriptions] + [{'type': 'footer-disclaimer-present', 'page': page} for page in disclaimers] + [{'type': 'unique-h1', **item} for item in h1_failures] + [{'type': 'toc-label-permalink-glyph', **item} for item in toc_para] + [{'type': 'toc-target-missing', **item} for item in toc_targets] + [{'type': 'duplicate-leading-title', **item} for item in duplicate_titles] + [{'type': 'missing-route', 'route': route} for route in missing_routes] + [{'type': 'extra-route', 'route': route} for route in extra_routes]
    reading = {'status': 'passed' if not reading_errors else 'failed', 'html_files': len(html_records), 'documents': len(document_records), 'article_description': {'class': 'article-description', 'pages': len(descriptions), 'absent': not descriptions, 'matches': descriptions}, 'footer_disclaimer': {'class': 'footer-disclaimer', 'pages': len(disclaimers), 'absent': not disclaimers, 'matches': disclaimers}, 'unique_h1': {'documents_checked': len(document_records), 'failures': h1_failures}, 'toc_labels': {'pages_checked': len(document_records), 'labels_with_permalink_glyph': toc_para, 'missing_targets': toc_targets}, 'duplicate_leading_titles': {'count': len(duplicate_titles), 'items': duplicate_titles, 'comparison': 'H1 versus first article.prose heading after removing whitespace and permalink glyphs'}, 'route_coverage': {'source_routes': len(source), 'html_document_routes': len(html_doc_keys), 'missing': missing_routes, 'extra': extra_routes}, 'errors': reading_errors}
    for filename, report in (('navigation-static-report.json', navigation), ('source-anchor-compatibility.json', anchor), ('reading-static-report.json', reading)):
        if report is reading:
            report["errors"].extend(structure_errors)
            report["structure"] = {"html_pages":len(html_records), "duplicate_ids":sum(item["type"] == "duplicate-id" for item in structure_errors), "missing_aria_targets":sum(item["type"] == "missing-aria-target" for item in structure_errors), "overview_old_and_new_anchors":not any(item["type"] == "overview-anchor-compatibility" for item in structure_errors)}
            report["status"] = "failed" if report["errors"] else "passed"
        (report_dir / filename).write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    return navigation, anchor, reading

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1])
    reports = run(parser.parse_args().root.resolve())
    print(json.dumps({name: report['status'] for name, report in zip(('navigation', 'anchors', 'reading'), reports)}, ensure_ascii=False, sort_keys=True))
    return 0 if all(report['status'] == 'passed' for report in reports) else 1

if __name__ == '__main__': sys.exit(main())
