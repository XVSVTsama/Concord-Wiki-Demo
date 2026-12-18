#!/usr/bin/env python3
'''Read-only audit for repeated semantic prose in generated NORTH pages.'''
from __future__ import annotations
import argparse
from datetime import datetime, timezone
import html
import json
import re
import unicodedata
from collections import defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_OUTPUT = ROOT / '.preview' / 'duplicate-reading-report.json'
LANGUAGES = ('zh', 'en', 'ru')
VOID_TAGS = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
BLOCKED_ANCESTORS = {'aside', 'code', 'footer', 'nav', 'pre', 'script', 'style', 'table'}
BLOCKED_CLASSES = {'admonition-title', 'article-description', 'eyebrow', 'tabbed-labels', 'toc-body', 'toc-item', 'toc-link'}
SPLIT_RE = re.compile(r'(?<=[。！？])\s*|(?<=[.!?])\s+(?=[A-ZА-ЯЁ])')
WORD_RE = re.compile(r'[A-Za-zА-Яа-яЁё0-9_]+')
CJK_RE = re.compile(r'[\u3400-\u9fff]')
LINK_RE = re.compile(r'!?\[([^\]]+)\]\([^)]*\)')
TAG_RE = re.compile(r'<[^>]+>')
PUNCT_RE = re.compile(r'\s*([,.;:!?，。！？；：、（）()\[\]{}])\s*')

class Node:
    def __init__(self, tag, attrs, line, parent=None):
        self.tag = tag
        self.attrs = attrs
        self.line = line
        self.parent = parent
        self.children = []

    def walk(self):
        for child in self.children:
            if isinstance(child, Node):
                yield child
                yield from child.walk()

    def text(self):
        return ''.join(child.text() if isinstance(child, Node) else child for child in self.children)

class Parser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node('__root__', {}, 1)
        self.stack = [self.root]

    def handle_starttag(self, tag, attrs):
        node = Node(tag.lower(), dict(attrs), self.getpos()[0], self.stack[-1])
        self.stack[-1].children.append(node)
        if node.tag not in VOID_TAGS:
            self.stack.append(node)

    def handle_startendtag(self, tag, attrs):
        node = Node(tag.lower(), dict(attrs), self.getpos()[0], self.stack[-1])
        self.stack[-1].children.append(node)

    def handle_endtag(self, tag):
        wanted = tag.lower()
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == wanted:
                del self.stack[index:]
                return

    def handle_data(self, data):
        self.stack[-1].children.append(data)

def clean_text(value):
    value = html.unescape(value).replace('¶', '')
    return re.sub(r'\s+', ' ', value).strip()

def text_key(value):
    value = unicodedata.normalize('NFKC', clean_text(value)).casefold()
    value = PUNCT_RE.sub(r'\1', value)
    return value.strip(' .!?！？。；;')

def sentence_parts(value):
    text = clean_text(value)
    text = re.sub(r"\b(см|т\.д|e\.g|i\.e)\.", lambda match: match.group().replace(".", "\u2024"), text, flags=re.I)
    return [part.strip().replace("\u2024", ".") for part in SPLIT_RE.split(text) if part.strip()]

def is_substantive(value):
    compact = re.sub(r'\s+', '', value)
    cjk = len(CJK_RE.findall(value))
    words = WORD_RE.findall(value)
    return len(compact) >= 14 or cjk >= 4 or len(words) >= 3

def only_code(node):
    has_text = False

    def visit(current, inside_code=False):
        nonlocal has_text
        inside_code = inside_code or current.tag == 'code'
        for child in current.children:
            if isinstance(child, Node):
                if not visit(child, inside_code):
                    return False
            elif child.strip():
                has_text = True
                if not inside_code:
                    return False
        return True

    all_code = visit(node)
    return has_text and all_code

def classify(node, value):
    if only_code(node) or re.fullmatch(r'[A-Za-z0-9_.:/+@#-]{1,100}\s*[:：]?', value):
        return 'api_field_label'
    if re.fullmatch(r"(?:Allowed values:|Допустимые значения:|A boolean,|Логическое значение,|布尔值，|可选值[:：]?).*?(?:true|false).*", value, re.I):
        return "field_value_metadata"
    if re.fullmatch(r"(?:Disabled by default|Enabled by default|Default.*|The default is .*|A list, empty by default|A string, empty by default|Type:.*|Available values:|Required|Обязательно|Обязательное поле|По умолчанию.*|Список, по умолчанию пуст|Строка, по умолчанию пуста|Тип:.*|Доступные значения:|列表，默认为空|字符串，默认为空|类型：.*|可选值：|CIDR 列表|A CIDR list|Список CIDR)[。.!]?", value, re.I):
        return "field_value_metadata"
    if any(child.tag == "a" and clean_text(child.text()).rstrip(".") == clean_text(value).rstrip(".") for child in node.walk()):
        return "reference_link_label"
    if not is_substantive(value):
        return 'short_technical_value'
    return 'substantive'

def blocked(node):
    current = node.parent
    while current is not None:
        if current.tag in BLOCKED_ANCESTORS:
            return True
        if set(current.attrs.get('class', '').split()) & BLOCKED_CLASSES:
            return True
        current = current.parent
    return False

def source_blocks(path):
    if not path.exists():
        return []
    lines = path.read_text(encoding='utf-8').splitlines()
    result = []
    in_front = bool(lines and lines[0].strip() == '---')
    in_fence = False
    start = None
    current = []

    def flush():
        nonlocal start, current
        if start is None:
            return
        value = ' '.join(current)
        value = LINK_RE.sub(r'\1', value).replace('`', '')
        value = TAG_RE.sub('', value)
        value = re.sub(r'^[>+*-]\s+', '', value)
        value = clean_text(value)
        if value and not value.startswith('#'):
            result.append((start, value))
        start = None
        current = []

    for number, line in enumerate(lines, 1):
        stripped = line.strip()
        if in_front:
            if number > 1 and stripped == '---':
                in_front = False
            continue
        if stripped.startswith(('```', '~~~')):
            flush()
            in_fence = not in_fence
            continue
        if in_fence or not stripped or stripped.startswith('#'):
            flush()
            continue
        if start is None:
            start = number
        current.append(stripped)
    flush()
    return result

def source_location(source, value, cache):
    if not source:
        return None
    if source not in cache:
        cache[source] = source_blocks(ROOT / source)
    wanted = text_key(value)
    for line, paragraph in cache[source]:
        candidate = text_key(paragraph)
        if wanted == candidate or wanted in candidate:
            return line
    return None

def source_from_edit(root):
    for node in root.walk():
        if node.tag != 'a':
            continue
        href = node.attrs.get('href', '')
        if '/blob/main/docs/' in href:
            path = unquote(href.split('/blob/main/', 1)[1])
            return path.split('?', 1)[0].split('#', 1)[0]
    return ''

def language_for(path):
    parts = path.relative_to(ROOT).parts
    return parts[1] if len(parts) > 1 and parts[1] in LANGUAGES[1:] else 'zh'

def occurrence(item, cache):
    page = item['page']
    return {
        'text': item['text'],
        'generated_file': page['generated_file'],
        'generated_line': item['node'].line,
        'source_file': page['source'] or None,
        'source_line': source_location(page['source'], item['text'], cache),
        'parent_paragraph': item.get('parent_text'),
    }

def collect(path):
    parser = Parser()
    parser.feed(path.read_text(encoding='utf-8'))
    nodes = list(parser.root.walk())
    articles = [node for node in nodes if node.tag == 'article' and 'prose' in node.attrs.get('class', '').split()]
    page = {
        'generated_file': str(path.relative_to(ROOT)),
        'language': language_for(path),
        'source': source_from_edit(parser.root),
        'has_prose': bool(articles),
        'paragraphs': [],
        'header_summary_blocks': sum('article-description' in node.attrs.get('class', '').split() for node in nodes),
        'footer_disclaimer_blocks': sum('footer-disclaimer' in node.attrs.get('class', '').split() for node in nodes),
    }
    for article in articles:
        for node in article.walk():
            if node.tag not in {"p", "li", "dd"} or blocked(node):
                continue
            if node.tag != "p" and any(child.tag in {"p", "li", "dd"} for child in node.walk()):
                continue
            value = clean_text(node.text())
            if not value or not re.search(r'[A-Za-zА-Яа-яЁё\u3400-\u9fff]', value):
                continue
            if set(node.attrs.get('class', '').split()) & BLOCKED_CLASSES:
                continue
            page['paragraphs'].append({'node': node, 'text': value, 'key': text_key(value), 'classification': classify(node, value)})
    return page

def make_groups(items, cache, cross=False):
    by_key = defaultdict(list)
    for item in items:
        page = item['page']
        group_key = (page['language'], item['key']) if cross else (page['language'], item['key'], page['generated_file'])
        by_key[group_key].append(item)
    groups = []
    for matches in by_key.values():
        pages = {item['page']['generated_file'] for item in matches}
        if len(matches) < 2 or (cross and len(pages) < 2):
            continue
        classification = 'substantive' if any(item['classification'] == 'substantive' for item in matches) else matches[0]['classification']
        groups.append({
            'normalized': matches[0]['key'],
            'text': matches[0]['text'],
            'classification': classification,
            'occurrence_count': len(matches),
            'page_count': len(pages),
            'occurrences': [occurrence(item, cache) for item in matches],
        })
    groups.sort(key=lambda group: (-group['occurrence_count'], -len(group['text']), group['text']))
    return groups

def summary(groups):
    substantive = [group for group in groups if group['classification'] == 'substantive']
    excluded = [group for group in groups if group['classification'] != 'substantive']
    return {
        'groups': len(groups),
        'substantive_groups': len(substantive),
        'excluded_groups': len(excluded),
        'substantive_extra_occurrences': sum(group['occurrence_count'] - 1 for group in substantive),
        'excluded_extra_occurrences': sum(group['occurrence_count'] - 1 for group in excluded),
        'affected_pages': len({occ['generated_file'] for group in substantive for occ in group['occurrences']}),
        'top_substantive': substantive[:20],
        'top_excluded': excluded[:20],
        'all_groups': groups,
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=DEFAULT_OUTPUT)
    args = parser.parse_args()
    source_cache = {}
    html_files = sorted((ROOT / 'site-north').rglob('*.html'))
    pages = [collect(path) for path in html_files]
    prose_pages = [page for page in pages if page['has_prose']]
    paragraph_items = []
    sentence_items = []
    for page in prose_pages:
        for paragraph in page['paragraphs']:
            paragraph_item = {'page': page, 'node': paragraph['node'], 'text': paragraph['text'], 'key': paragraph['key'], 'classification': paragraph['classification']}
            paragraph_items.append(paragraph_item)
            for sentence in sentence_parts(paragraph['text']):
                sentence_items.append({'page': page, 'node': paragraph['node'], 'text': sentence, 'key': text_key(sentence), 'classification': classify(paragraph['node'], sentence), 'parent_text': paragraph['text']})
    within = {}
    cross = {}
    for language in LANGUAGES:
        for kind, items in (('paragraphs', paragraph_items), ('sentences', sentence_items)):
            selected = [item for item in items if item['page']['language'] == language]
            within_groups = make_groups(selected, source_cache)
            cross_groups = make_groups(selected, source_cache, cross=True)
            within[f'{language}_{kind}'] = summary(within_groups)
            cross[f'{language}_{kind}'] = summary(cross_groups)
    report = {
        'schema': 'concord-north-duplicate-copy/v1',
        "validated_at": datetime.now(timezone.utc).isoformat(),
        'read_only': True,
        'scope': {'generated_root': 'site-north', 'generated_html_files': len(html_files), 'prose_pages': len(prose_pages), 'languages': {language: sum(page['language'] == language for page in prose_pages) for language in LANGUAGES}, 'source_root': 'docs'},
        'filters': {'included': 'p elements inside article.prose', 'excluded_ancestors': sorted(BLOCKED_ANCESTORS), 'excluded_classes': sorted(BLOCKED_CLASSES), 'substantive_rule': 'compact length >= 14, CJK characters >= 4, or Latin/Cyrillic word count >= 3; explicit field metadata is classified separately', 'short_repeated_values': 'retained under short_technical_value', 'api_labels': 'retained under api_field_label', 'normalization': 'NFKC, casefold, whitespace and punctuation spacing; internal hyphens and compounds preserved'},
        'template_checks': {'article_description_blocks': sum(page['header_summary_blocks'] for page in pages), 'footer_disclaimer_blocks': sum(page['footer_disclaimer_blocks'] for page in pages), 'note': 'Header summaries and footer legal clauses are separate from source-body prose.'},
        'within_page': within,
        'cross_page_inventory': cross,
    }
    report["filters"]["included"] = "paragraphs and leaf list/definition items inside article.prose"
    report["filters"]["metadata"] = "Booleans/default labels, exact API identifiers, and reference-link labels are classified separately from natural prose."
    failures = [{"type":"repeated-natural-prose", "kind":kind, "text":group["text"]} for kind, data in within.items() for group in data["all_groups"] if group["classification"] == "substantive"]
    if len(prose_pages) != 501: failures.append({"type":"coverage", "actual":len(prose_pages), "expected":501})
    if report["template_checks"]["article_description_blocks"] or report["template_checks"]["footer_disclaimer_blocks"]: failures.append({"type":"repeated-template-copy"})
    report["errors"] = failures
    report["status"] = "failed" if failures else "passed"
    report["cross_page_policy"] = "Cross-page shared protocol facts and reference descriptions are inventoried without removing facts required by independent pages; the zero-duplication gate covers accidental repeated reading prose within every document."
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    compact = lambda data: {key: {field: value for field, value in summary_data.items() if field not in {'all_groups', 'top_substantive', 'top_excluded'}} for key, summary_data in data.items()}
    print(json.dumps({'output': str(args.output), 'scope': report['scope'], 'template_checks': report['template_checks'], 'within_page': compact(within), 'cross_page': compact(cross)}, ensure_ascii=False, indent=2))
    return bool(failures)

if __name__ == '__main__':
    raise SystemExit(main())
