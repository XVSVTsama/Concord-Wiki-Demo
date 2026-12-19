# NORTH Editorial UI Redesign Plan (Prototype Execution Edition)

> **Execution note:** This is an engineering plan in the shared workspace. Work through tasks one by one; every template, style, script, and site-content change must have a verifiable result. Product alignment is complete; isolated prototyping begins under 1A / 2C / 3C / 4B / 5A. Full-site migration and production deployment wait for prototype review.

**Goal:** Redesign the Concord Wiki's trilingual site interface as an Editorial documentation system based on NORTH warm charcoal / warm off-white, antique brass, serif headings, and self-hosted fonts, completely removing the Material page DOM and existing site shell.

**Architecture proposal:** Keep MkDocs 1.6.1 as the Markdown/i18n/static-build engine, use `theme.name: null` and an independent template directory to build a new page shell, and remove the `mkdocs-material` dependency. The project owns navigation, the table of contents, search UI, the mobile drawer, Reader tools, component styles, and client scripts; retain `static-i18n`, replace Material-specific shortcodes and search/emoji integrations, and keep Chinese query support via MkDocs core search plus Jieba preprocessing.

**Tech stack:** MkDocs 1.6.1, MkDocs static-i18n, standalone Jinja theme, semantic HTML, CSS custom properties, native JavaScript, Jieba Chinese index preprocessing, and self-hosted OFL fonts.

**Scope:** Site-wide Simplified Chinese / English / Russian; 501 Markdown pages / 167 logical routes; homepage, configuration details, MITM, Mesh, handbook, tables, and code examples. The body of the reference HTML UI-design tutorial is not migrated into the Concord Wiki; only its design system, layout rules, components, and interaction mechanisms are migrated, with interaction data bound to real site/configuration content.

## Confirmed decisions

- Site-wide shell and component redesign; one shell and one interaction model for all three languages.
- Completely detach from Material DOM, CSS, templates, and Python dependency. Desktop uses a top primary navigation and a right-side page TOC; mobile uses a menu drawer.
- Default warm charcoal / antique brass theme with a warm off-white theme switch; use the self-hosted NORTH font set.
- Remove the existing site-wide `concord-new-*` special-difference marker classes, purple badges, and "New in Concord / Architecture" badge presentation; keep heading and body semantics, and do not introduce equivalent purple replacement badges.
- Top-bar entries in order: Introduction, Handbook, Configuration, MITM, Mesh; each expands its complete tree, preserving multiple paths for finding pages.
- Per 2C, put GRID, TRACE, Reader, and all experiments together in a site-wide tools drawer that can be opened on any page; relevant pages may also provide direct entry points.
- Per 3C, TRACE shows tokens/layout implementation for site components and behavior, version, and source evidence for fields; when version evidence is missing, say so explicitly.
- Per 5A, Reader font size, density, and motion preferences persist locally and are shared across pages and languages; system reduced-motion always takes precedence.
- Per 4B, code examples, tables, and explanatory body text are all hand-authored semantic HTML page by page; first complete the nine Chinese/English/Russian prototype pages for the homepage, global configuration, and Surge script, then migrate the remaining trilingual content. Preserve MkDocs build, existing routes, anchors, and real content semantics.
- Keep existing site features, including search, language switching, theme switching, edit links, GitHub stats, version downloads, and community links.
- First deliver prototypes for the homepage, one configuration-detail page, and one long-table page, then migrate the full site.
- Maintain current page paths, trilingual pairing, anchor links, and SEO canonical/hreflang.

## Current state and content that must not be lost

- `mkdocs.yml`: existing YAML navigation, trilingual suffix mode, search, Git revision dates, Material feature configuration, and many navigation-label translations. Navigation currently has 154 leaf nodes; routes must not be generated from nav alone because 13 page files are currently absent from nav but may still be linked from body text.
- `docs/`: 501 Markdown files, 167 Chinese/English/Russian route sets; numerous fenced YAML/JS blocks, code line-number anchors, hand-written heading IDs, tables, admonitions, 18 files with tab markers, Mermaid DNS diagrams, raw HTML, and 1,155 relative links.
- `overrides/main.html`: about 1,610 lines of Material-DOM-coupled CSS/JS; includes current theme state, effect fallbacks, announcements, GitHub repository stats, version download hooks, loading hints, and language copy.
- `.github/workflows/deploy.yml`: runs `mkdocs build --strict`, updates project statistics fallbacks, and publishes `site/`; the stats refresh script currently writes to `overrides/main.html` and must be changed during the template migration.
- Material extension-coupled points: `material/search` search backend, `:material-*:` / `:octicons-*:` shortcodes, Twemoji generator, palette/font/features, theme DOM. To remove the package completely, replace each of these entry points.
- `static-i18n` suffix mode, nav translations, language URLs, alternate links, and sitemap are generic capabilities; keep them and set `reconfigure_material: false`, `reconfigure_search: false`, with a custom theme providing the language selector and trilingual UI labels.

## Proposed file structure

```text
theme/
  main.html                 # Independent page shell, SEO, language and theme context
  404.html                  # Independent error page
  search.html               # Optional no-JS search fallback page
  partials/                 # Top bar, mega-nav, TOC, breadcrumbs, footer, announcements
  assets/css/               # tokens, shell, content, tables, labs, responsive
  assets/js/                 # navigation, search, reader-tools, labs, progress
  assets/fonts/              # Self-hosted OFL font subsets and licenses
  assets/icons/              # Small inline SVG sprite / icon partials
  data/site-stats.json      # GitHub fallback data refreshed by the Pages build
plugins/                    # Custom build plugin only if core search cannot meet Chinese quality
NORTH-global-ui-redesign-plan.md
```

During the refactor, keeping `overrides/main.html` as a comparison for the old implementation is allowed; after prototype confirmation, remove it and the Material-specific DOM dependencies. Avoid merging CSS/JS back into one giant template.

## Phase plan

### Phase 0: Align boundaries

- [x] 1A: five top-bar entries and their complete navigation trees.
- [x] 2C: put all experiments in a site-wide tools drawer.
- [x] 3C: TRACE switches between site implementation and configuration evidence according to the target.
- [x] 4B: code, tables, and explanatory body text all hand-written HTML; prototypes first.
- [x] 5A: Reader preferences persist locally and are shared across languages; respect system reduced-motion.

### Phase 1: Standalone theme and prototype

- [x] Create a standalone theme and minimal Jinja page templates that do not inherit `base.html`; implement trilingual page title/description, canonical, hreflang, OG/Twitter, edit link, language switch, and theme state.
- [x] Verify `theme.name: null`, custom theme dir, and static-i18n combination in the isolated config `mkdocs.north.yml`; disable Material-only reconfigure and verify the default MkDocs search plugin generates trilingual search indexes.
- [x] Bind the site's trilingual `reader-search.json` to the command palette and keep MkDocs core search output: `/` and `Ctrl/Cmd+K` open it, arrow keys/Enter/Escape navigate, results are highlighted, and there is an accessible live region. Keep static pages readable when JS is unavailable.
- [x] Evaluate the core search index's behavior for Chinese; build Chinese terms with Jieba or adopt a custom tokenizer extension so page names, configuration fields, and Chinese keywords are searchable.
- [x] Self-host the required weights and Chinese subsets of DM Sans, DM Mono, Playfair Display, Noto Serif SC, and Noto Sans SC; ship OFL licenses with the assets and avoid runtime Google Fonts requests.
- [x] Change the homepage to the NORTH Editorial information architecture: Concord introduction, quick entry to Configuration / Handbook / MITM / Mesh, key feature entries, real repository stats, and version downloads; do not copy the tutorial's UI-design chapter content.
- [x] Use `docs/config/general.md` as the configuration-detail prototype and `docs/config/mitm/modules/surge/script.md` as the table prototype; complete the homepage and both detail types in Chinese, English, and Russian.
- [x] Prototype check: brand-new shell, navigation tree, current-path breadcrumbs, right TOC, code, tables, trilingual labels, light/dark themes, and mobile drawer. Build only locally or as a preview; do not deploy as the default site.

### Phase 2: Complete the shared Reader system

- [x] Implement NORTH tokens: warm charcoal, warm off-white, antique brass, status colors, borders/spacing, 12-column grid, small square corners, clear typographic hierarchy, and a paper feel without liquid glass.
- [x] Implement desktop top mega-nav, active state, breadcrumbs, and right TOC; the mobile drawer supports multi-level navigation, focus management, Esc close, current-page positioning, and touch targets.
- [x] Implement light/dark theme switching, language selector, zoom/reading density preferences, GRID overlay, TRACE overlay, and reading-progress indicator. Reader preferences persist across pages and languages; system reduced-motion takes priority.
- [x] Implement site-level search, link/language switching, page edit link, previous/next pages, GitHub repo stats, release downloads, community links, and the unofficial notice.
- [x] Keep and translate all shell copy, aria labels, error/empty states, and shortcut hints; output correct language metadata for the current HTML lang.

### Phase 3: Migrate content components and representative pages

- [x] Define a small set of reusable Editorial HTML components for configuration snippets, comparisons, notes, source/behavior Trace, and copyable parameter lists. Keep code blocks copyable, line numbers, and heading IDs.
- [ ] Restyle admonitions, Markdown tables, tabs, details, Mermaid, and raw HTML rendering; preserve existing 1,155 relative links and hand-written heading anchors.
- [x] Provide optional filtering/sorting/compactness for long tables; provide selection, copy, or batch actions only where data semantics allow, and do not disguise static documentation tables as an interactive database.
- [x] Map NORTH experiment interactions to real reader tasks before adding them to relevant pages; do not add UI design tutorial chapters or invent example configuration behavior.
- [x] Per the user-approved hand-written HTML boundary, migrate Chinese/English/Russian representative pages page by page; remaining pages continue to be rendered by Markdown components.

### Phase 4: Full-site migration and cleanup

- [ ] Migrate the trilingual shell of 167 logical routes, preserving all URLs, nav pages, non-nav pages, heading anchors, relative links, CNAME, robots.txt, sitemap, and verification files.
- [ ] Remove all DOM selectors, Material palette/features, and dedicated shortcodes from the old Material override; replace the Material/Octicons icons actually used in Markdown.
- [ ] Update `requirements.txt`: explicitly declare MkDocs core and plugin versions and remove the `mkdocs-material` dependency.
- [ ] Update the Deploy workflow's repository-stats fallback target from `overrides/main.html` to the new data file; preserve automatic refresh, caching, and failure fallback behavior.
- [ ] Scan the repository to ensure no leftover `.md-header*` / `.md-sidebar*` DOM dependencies, Material search assets, or `concord-new-*` marker classes/badge copy remain.

### Phase 5: Release verification

- [ ] Run `mkdocs build --strict`; confirm `site/` generates Chinese, `/en/`, `/ru/`, 404, sitemap, search index, and static assets.
- [ ] Check trilingual URLs for the homepage, configuration pages, MITM, Mesh, complete example, and long-table page; verify canonical, hreflang, language switch, edit links, TOC anchors, cross-page links, and pages not listed in nav.
- [ ] Verify search: Chinese single-character/multi-word configuration search, English, Russian, fuzzy fields, shortcut keys, keyboard selection, empty state; compare representatively with old Material search results.
- [ ] Check breakpoints on desktop and 360px narrow screens, long Russian labels, horizontal code scroll, horizontal table scroll, drawer focus and close behavior, and the mobile alternative for the right TOC.
- [ ] Check keyboard and screen reader behavior: semantic navigation, visible focus, dialog focus trap/restore, aria-current/aria-expanded, aria-sort for sorting, result live region, color not the only state encoding, reduced-motion.
- [ ] Check that the main documentation body and links remain readable offline or with JS errors; do not rely on external Google Fonts/GitHub API to show primary content.
- [ ] After the build passes and the user approves, follow the formal release process to commit, push, wait for GitHub Pages success, and verify the live trilingual pages and sitemap.

## Confirmed options and verifiable results

| Option | Decision | Prototype check |
|---|---|---|
| 1A | Five top-bar entries, each with a complete tree | Desktop mega-nav, mobile drawer, and complete navigation |
| 2C | All experiments in a site-wide drawer | Any page opens Reader, GRID, TRACE, and the tools corresponding to reference experiments |
| 3C | Contextual TRACE | Site layout/tokens; configuration behavior, version, and source |
| 4B | Code, tables, and explanatory body all hand-written HTML | Nine versions across three page types × three languages, preserving all fields, anchors, and sources |
| 5A | Preferences persist locally | Font size, density, and motion remain after page and language switches |

The prototype uses an isolated worktree, `mkdocs.north.yml`, and the `theme-north/` and `prototype/` overlay, preserving production configuration, original content, and dependencies. Build hooks provide HTML TOC and Jieba search terms; nine hand-written HTML pages are for user review, while other pages serve only as navigation/search compatibility background. Focus checks: long Russian labels, long tables at 360px, Chinese search, keyboard drawer, and cross-language preferences.

## Review boundaries and release gate

- This phase implements prototypes in an isolated worktree without changing production files in the main workspace.
- Prototype deliverables are an isolated worktree/preview build, not pushed or deployed as the default site until user review and confirmation.
- All trilingual shell/UI copy is provided in the same batch; page body language and existing URLs remain unchanged.
- Full-site UI migration and production release must happen after prototype confirmation.

## Prototype acceptance record

- Completed nine hand-written HTML pages (zh/en/ru) for the homepage, global configuration, and Surge script, preserving 80 original heading anchors, 67 code examples, and all original links.
- Final isolated strict build and content/route/link checks passed: 501 documentation sources, 502 HTML outputs, 154 navigation leaf nodes, 6,716 trilingual search records; all 1,705 local link targets on representative pages are valid.
- Chromium's 9 shell and 12 Reader interaction checks all passed with no captured page script errors; covers 360px Russian, keyboard focus, search, theme/preference persistence, GRID, TRACE, copy, table filtering/sorting/partial selection/export, reset, and reduced motion.
- Eight self-hosted WOFF2 files total 1,102,348 bytes, with seven OFL licenses; current coverage of 807 CJK characters and Cyrillic letters has been reviewed. The build environment has no Material installed.
- Independent review of tools, content, and fonts is complete. Production files, the deployment workflow, and the live site remain unchanged; full-site page-by-page migration, remaining component cleanup, and formal release continue to wait for prototype review.

## Motion and smooth-treatment supplementary acceptance

- Against both NORTH reference HTML files, added 650ms/18px entrance and scroll reveal, 70ms stagger, 360ms collapse, 420ms dialog enter and 280ms exit, using the original Editorial easing.
- Navigation, language menu, Reader, search, confirmation dialogs, code folding, configuration comparison, GRID/TRACE, theme colors, buttons/switches, table row feedback, and homepage network illustration share motion and reading preferences.
- Fixed first-motion initialization order; search index processing avoids dialog entrance; background decorative animation pauses while a dialog is open. Closed state completes after the native close event and focus cleanup; the desktop breakpoint restores visible navigation entry points.
- Final strict build and content/route/1,705 local link checks passed; the original 9 shell and 12 Reader regressions, 13 independent motion checks, and 13 additional interruption reviews all passed with no page script errors. The two motion test sets overlap in coverage and their reports are kept separately.
- Exported a 7.51-second live-browser animated capture and updated ZIP for the current build; archive CRC, per-file matching, portable preview startup, and 9 asset/route requests all passed.
- Update package: /sdcard/Download/DSH-Go/Concord-NORTH-20261218-142947/Concord-NORTH-prototype.zip
- SHA-256: 9e7e3bf18c4a55b9dc246b01f78a130affb457eb66ebf4a5c13cdab17233c806
- Full-site migration and production release remain paused pending prototype review.
