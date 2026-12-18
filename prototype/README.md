# Concord NORTH review prototype

This isolated worktree contains the NORTH prototype. Production configuration and documentation sources remain unchanged. The three representative page types have authored HTML in Chinese, English and Russian; the other pages supply navigation and search context for the review.

## Run the preview

```sh
python3 -m venv /tmp/concord-north-venv
/tmp/concord-north-venv/bin/python -m pip install -r requirements-north.txt
/tmp/concord-north-venv/bin/python -m mkdocs build --strict -f mkdocs.north.yml
python3 -m http.server 8765 --bind 127.0.0.1 --directory site-north
```

Open [the local preview](http://127.0.0.1:8765/). Use the language picker to keep the same page while changing locale.

| Page | Chinese | English | Russian |
|---|---|---|---|
| Home | [Open](http://127.0.0.1:8765/) | [Open](http://127.0.0.1:8765/en/) | [Open](http://127.0.0.1:8765/ru/) |
| General settings | [Open](http://127.0.0.1:8765/config/general/) | [Open](http://127.0.0.1:8765/en/config/general/) | [Open](http://127.0.0.1:8765/ru/config/general/) |
| Surge script | [Open](http://127.0.0.1:8765/config/mitm/modules/surge/script/) | [Open](http://127.0.0.1:8765/en/config/mitm/modules/surge/script/) | [Open](http://127.0.0.1:8765/ru/config/mitm/modules/surge/script/) |

## Verify

```sh
/tmp/concord-north-venv/bin/python prototype/verify_content.py
/tmp/concord-north-venv/bin/python prototype/verify_build.py
/tmp/concord-north-venv/bin/python prototype/verify_links.py
node prototype/verify_browser.mjs
node prototype/verify_tools.mjs
node prototype/verify_motion.mjs
node prototype/verify_motion_lead.mjs
```

Browser checks require Playwright with a local Chromium installation. Set `CONCORD_PLAYWRIGHT` to the Playwright module path and `CONCORD_PREVIEW_URL` to a different preview address when needed. The test defaults match this workspace’s scratch installation and the local address above.

Static checks verify all 501 source routes, original representative-page anchors/examples/links, canonical and language metadata, local font references, and concrete local link/ARIA targets. Browser checks verify navigation, search in all three languages, theme and Reader persistence, dialog focus, 360px layouts and Reader interactions. The final console reports are the validation record; a successful build alone does not mean all interactions have passed.

## Review boundaries

The motion refinement uses the supplied NORTH Editorial easing and timings: 650ms/18px entry and scroll reveal, 360ms disclosure, and a 520ms subtle click ring. Centered dialogs settle in 420ms and exit in 280ms. Both right-side drawers (navigation and Reader tools) stay opaque and slide their full width from the right in 320ms and out in 240ms; their backdrop shares the same timing. Theme surfaces, button and switch feedback, GRID/TRACE, code collapse and the routing illustration share Reader timing. Reversing a transition starts from its current rendered state; duration zero and either reduced-motion preference settle active effects immediately. Native modal focus and plain document routes are retained.

`prototype/capture_motion.mjs` records a real Chromium screencast for motion review. The exported GIF shows the actual browser sequence rather than a static mockup.

The standalone theme owns its navigation, table of contents, search, themes and Reader controls. All experiments are reached from the global tools drawer and use documented Concord fields or actual page data. TRACE distinguishes layout details from field behavior and links to the source; unspecified source versions stay explicitly unspecified.

Fonts are local OFL WOFF2 assets with Russian fallback families. Refresh them whenever documentation or interface text adds characters:

```sh
python3 prototype/refresh_fonts.py --plan
# Install fontTools and Brotli in a scratch environment before generation.
python3 prototype/refresh_fonts.py --write
```

The refresh helper pins source revision and SHA-256 values and stages validated outputs before replacing the eight font assets. GitHub statistics and release assets enhance the static page when the API is available; static source and release links remain visible when the API is unavailable.

## Export a reviewed build

```sh
python3 prototype/package_preview.py
```

The exporter creates a new timestamped directory in the configured output folder and a portable ZIP containing the static site, its fonts/licenses, a local preview launcher and validation reports. Full site migration and production publication remain paused until prototype review.
