# Prototype content notes

These nine fragments are fully hand-authored semantic HTML. Each locale is keyed by the original `docs/` Markdown path; source text, code fences, links, heading IDs, and original generated code-line anchors were checked against the source documents. The home page uses the `page-home` shell path and keeps its own hero `<h1>`; the other pages rely on the shell title and begin with `<h2>`.

## Source and preservation counts

| Locale | Home source | General source | Surge Script source | Source code blocks preserved |
| --- | --- | --- | --- | ---: |
| zh | `docs/index.md` — 1 heading ID, 0 code blocks | `docs/config/general.md` — 16 heading IDs, 14 code blocks, 25 generated code-line IDs | `docs/config/mitm/modules/surge/script.md` — 5 heading IDs, 1 code block | 15 |
| en | `docs/index.en.md` — 1 heading ID, 0 code blocks | `docs/config/general.en.md` — 16 heading IDs, 14 code blocks, 25 generated code-line IDs | `docs/config/mitm/modules/surge/script.en.md` — 12 heading IDs, 12 code blocks | 26 |
| ru | `docs/index.ru.md` — 1 heading ID, 0 code blocks | `docs/config/general.ru.md` — 16 heading IDs, 14 code blocks, 25 generated code-line IDs | `docs/config/mitm/modules/surge/script.ru.md` — 12 heading IDs, 12 code blocks | 26 |

Across the three locales, all 80 original heading IDs and all 67 source code blocks are represented. All source Markdown links remain present. The generated code-line anchors use the original `__codelineno-{block}-{line}` form; the 25 IDs per general-settings locale were verified from the repository’s Markdown highlighting configuration and copied onto the matching HTML code lines.

## Original heading IDs

| Page | zh | en | ru |
| --- | --- | --- | --- |
| Home | `concord` | `concord-unofficial-documentation` | `concord` |
| General settings | `_1`, `_2`, `allow-lan`, `bind-address`, `lan-allowed-ips`, `lan-disallowed-ips`, `authentication`, `skip-auth-prefixes`, `mode`, `log-level`, `ipv6`, `tcp-keep-alive`, `keep-alive-idle`, `keep-alive-interval`, `disable-keep-alive`, `find-process-mode` | `general-settings`, `inbound-ports`, `allow-lan`, `bind-address`, `lan-allowed-ips`, `lan-disallowed-ips`, `authentication`, `skip-auth-prefixes`, `mode`, `log-level`, `ipv6`, `tcp-keep-alive-settings`, `keep-alive-idle`, `keep-alive-interval`, `disable-keep-alive`, `find-process-mode` | `_1`, `_2`, `allow-lan`, `bind-address`, `lan-allowed-ips`, `lan-disallowed-ips`, `authentication`, `skip-auth-prefixes`, `mode`, `log-level`, `ipv6`, `tcp-keep-alive`, `keep-alive-idle`, `keep-alive-interval`, `disable-keep-alive`, `find-process-mode` |
| Surge Script | `script`, `_1`, `types`, `_2`, `parameters` | `script`, `http-request`, `http-response`, `cron`, `event`, `generic`, `rule`, `dns`, `event-name`, `enable`, `enabled`, `script-path` | `script`, `http-request`, `http-response`, `cron`, `event`, `generic`, `rule`, `dns`, `event-name`, `enable`, `enabled`, `script-path` |

Heading IDs were obtained by rendering each source with the installed Markdown `attr_list` and `toc` extensions. The non-Latin automatic IDs `_1` and `_2`, as well as explicit IDs, are retained with anchor aliases where the NORTH shell owns the visible page title.

## Script reference tables

Each Surge Script fragment contains two accessible tables (`th` elements use `scope`): a seven-row type table and an eight-row documented-parameter table. The Chinese source already has a seven-row type table in Markdown; its eight listed parameters are presented as a table. English and Russian source pages contain expanded per-type/per-parameter sections rather than tables; the two tables are supplementary summaries of those source sections, and the expanded explanations and examples remain in the HTML. No additional script types or parameter rows were introduced.

## Homepage factual hooks

Each localized home fragment keeps the source introduction and unofficial disclaimer, links to configuration, complete example, MITM, Mesh, Concord releases, the official project, Wiki repository, and the community. GitHub statistics are placeholders (`data-github-stars`, `data-github-forks`); no counts were fabricated. The release section has `id="concord-downloads"` and `data-release-assets`, with a static official releases link and a localized `data-release-version` fallback so it remains useful without JavaScript. Original home heading IDs are aliased: `concord` for zh/ru and `concord-unofficial-documentation` for en.

## Validation

- Parsed all nine fragments with Python’s HTML parser; no malformed nesting, duplicate attributes, duplicate IDs, or unclosed elements were found.
- Compared rendered source heading IDs, fenced code text, internal fragment links, and Markdown source links to each fragment.
- Confirmed no `concord-new-*` markers remain in the prototype fragments.
- No CSS, JavaScript, `docs/`, or other agent-owned files were edited.