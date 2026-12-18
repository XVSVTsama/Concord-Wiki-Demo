# NORTH Reading Polish Implementation Plan

**Goal:** Remove orphan pagination and duplicated reading prose across all locales while keeping English compound terms intact in the isolated preview.

**Architecture:** Keep sibling computation unchanged and render pagination only as a pair in the theme. Use a separate reading filter for atomic terms, CSS for local overflow, and focus access for long inline terms. Correct authored repeated prose with context rather than deleting technical facts.

**Tech stack:** MkDocs, Jinja, Python standard-library HTMLParser, CSS, browser JavaScript, Playwright Chromium.

**Constraints:** Do not edit prototype/hooks.py. Preserve routes, anchors, code, static tables and code copy. Production publication, pushing, and full migration remain paused.

**Plan:** Timeline tree tree-79d943b0806d30f7, reading-polish branch.

1. `paired-pagination`: verify the theme produces zero or two sibling links on every document; confirm boundary and interior DNS pages in all three locales.
2. `unique-copy`: remove generated description/footer repetition and audit all 501 article bodies. Contextualize confirmed repeated sentences in authored prose; preserve protocol facts and examples.
3. `atomic-terms`: protect hyphenated and underscored identifiers plus established English multiword terms. Keep code intact; oversized terms scroll locally and receive keyboard focus after fonts, resizing, and Reader changes.
4. `reading-acceptance`: run strict build, source/code/link/anchor audits, existing shell/reader/navigation/motion suites, and a new full-site narrow-screen reading check. Capture fresh DNS mobile top/footer screenshots, package current reports, and validate archive equality and the portable launcher.

**Review focus:** Russian long words and headings at 320 px; maximum Reader size 21; table-cell terms in scrollable tables; hidden tab panels; terms longer than a viewport; full English DNS bootstrap condition; untouched protected-hook hash.
