# NORTH prototype build notes

The standalone prototype uses `mkdocs.north.yml`, `theme-north/`, and `prototype/`. It reads the existing `docs/` tree without changing its Markdown sources. Its output is `site-north/`; it does not use the production `site/` output path.

## Reproduce the build

```sh
python3 -m pip install -r requirements-north.txt
python3 -m mkdocs build --strict -f mkdocs.north.yml
python3 prototype/verify_build.py
```

The config retains the existing 154 navigation leaves, suffix based Chinese/English/Russian routes, page edit links, sitemap generation, and static files. Both i18n reconfiguration flags are false. MkDocs core search output is retained for English/Russian, while the visible search uses the standalone trilingual reader index with Jieba terms at `site-north/reader-search.json`. The error page is registered under `theme.static_templates` as `404.html`.

The hook replaces the nine authored HTML prototype fragments after Markdown rendering, rebuilds nested table of contents from h1–h4 IDs, removes Material icon shortcodes and `concord-new-*` markup from remaining Markdown pages, and translates local `.md` links to the active locale route. The reader index includes page and heading-section records for all built locales.

The verifier checks all original Markdown routes, the nine prototypes, canonical and hreflang metadata, heading TOC anchors, absence of Material assets and Concord marker classes, local Markdown links, Chinese Jieba tokens, section search records, and local font references.

Preview this build from a static server rooted at `site-north/`. The prototype config and preview are isolated from production; do not point the production deployment workflow at this output.
