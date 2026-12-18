# NORTH Reading Acceptance Notes

## Scope

This isolated preview refines reading behavior in all 501 Chinese, English and Russian document routes. Production publication, pushing, and full migration remain paused. The protected prototype hook was not edited.

## What changed

- Previous/next navigation appears only when both sibling destinations exist. Boundary pages and index pages never show a solitary link.
- Generated standfirst paragraphs and the second footer disclaimer are removed; authored full introductions and copyright attribution remain.
- Whitespace-equivalent leading page titles are promoted to the header while keeping their source anchor.
- Repeated source explanations identify their own field or protocol. Shared rule-provider error handling is stated once before all three behavior sections.
- English hyphenated/underscored identifiers and established multiword terms remain atomic. Oversized inline terms scroll locally; focus access is recalculated after fonts, resizing, Reader changes and prose layout changes.
- Selected tabs are brought into their horizontal tab strip for both pointer and keyboard activation.
- The old English configuration overview anchor and the newer title anchor both remain available.

## Reproducible checks

Run from this worktree with its existing Python environment and Playwright installation:

```sh
/tmp/concord-north-venv/bin/python -m mkdocs build --strict -f mkdocs.north.yml
/tmp/concord-north-venv/bin/python prototype/verify_reading_filter.py
/tmp/concord-north-venv/bin/python prototype/verify_reading_static.py
/tmp/concord-north-venv/bin/python prototype/verify_duplicate_copy.py
/tmp/concord-north-venv/bin/python prototype/test_duplicate_copy.py
CONCORD_PREVIEW_URL=http://127.0.0.1:8766/ node prototype/verify_reading.mjs
```

The reading browser suite visits every route at 320 px with Reader size 21, plus 90 cases spanning 320, 360, 390, 768 and 1440 px. It checks text-line geometry, viewport overflow, clipping, complete DNS conditions, paired pagination, real keyboard scrolling, tab visibility and preference resizing. It refreshes three-locale DNS top/footer screenshots.

The existing shell, Reader, navigation and two overlapping motion suites must also pass against the same final output. Evidence is collected into the build summary by `prototype/report_reading.py`. Packaging rejects missing, failing or pre-build reports and exports only fresh allowlisted screenshots.

## Duplicate-copy audit boundaries

The duplicate gate covers accidental repetition within every article, not the removal of independent reference facts from separate protocol pages. Paragraphs and leaf list/definition items are scanned. Code examples, tables, headings, exact API labels, boolean/default metadata and reference-link labels are classified separately. Common cross-page protocol explanations are retained in a full inventory so reviewers can inspect them without losing necessary documentation.

## Preservation and limits

- Every source passes through a text/link/ID/code-transparent typography test. Edited documents are compared with HEAD for fenced-code examples, explicit anchors and link destinations.
- All generated pages are checked for unique IDs, ARIA targets, routes, paired sibling destinations and duplicate leading titles.
- The three `done-request-response` source markers were not rendered by the original Markdown parser either; they are identified as pre-existing, not regressions.
- Tests use headless Chromium, not a physical-device browser. GitHub API requests are blocked for deterministic screenshots. Offline reading remains supported.
- The portable archive is CRC-tested, compared byte-for-byte with the exact final site manifest and served for localized DNS smoke routes before delivery.

