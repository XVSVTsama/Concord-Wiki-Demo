#!/usr/bin/env python3
"""Rebuild the NORTH WOFF2 font subsets from the pinned Google Fonts sources."""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import sys
import tempfile
import urllib.request
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[1]
FONT_DIR = ROOT / "theme-north/assets/fonts"
REVISION = "ff5f6bca9517e1875f133deba6cc680c1212a936"
RAW_BASE = f"https://raw.githubusercontent.com/google/fonts/{REVISION}/ofl"
MAX_TOTAL_SOURCE_BYTES = 60_000_000
CJK_RANGES = (
    (0x3400, 0x4DBF), (0x4E00, 0x9FFF), (0xF900, 0xFAFF),
    (0x20000, 0x2FA1F), (0x2E80, 0x2EFF), (0x3000, 0x303F),
    (0xFF00, 0xFFEF), (0x3040, 0x30FF), (0x31C0, 0x31EF),
)
RUSSIAN_REQUIRED = set(range(0x0410, 0x0450)) | {0x0401, 0x0451}

SOURCES = (
    {"key": "dm-sans", "family": "dmsans", "upstream": "DMSans[opsz,wght].ttf", "cache": "dm-sans.ttf", "output": "dm-sans.woff2", "sha256": "8cd08d97e89c24d0aa92edd2f0f4c8ee6195eee9b7c9f154865a58b02f0c1c0d", "max_bytes": 2_000_000},
    {"key": "dm-mono-regular", "family": "dmmono", "upstream": "DMMono-Regular.ttf", "cache": "dm-mono-regular.ttf", "output": "dm-mono-regular.woff2", "sha256": "55b4c98f123daebb3ed27947ba47b2af00554fc6284d639a540bcef5e6258ad2", "max_bytes": 1_000_000},
    {"key": "dm-mono-medium", "family": "dmmono", "upstream": "DMMono-Medium.ttf", "cache": "dm-mono-medium.ttf", "output": "dm-mono-medium.woff2", "sha256": "fd327daf461db87b44a87def475d251bf03b997f7c07d9680592d75dbbfaad0b", "max_bytes": 1_000_000},
    {"key": "playfair-display", "family": "playfairdisplay", "upstream": "PlayfairDisplay[wght].ttf", "cache": "playfair-display.ttf", "output": "playfair-display.woff2", "sha256": "c40f2293766a503bc70cce9e512ef844a4ccb7cbcde792fe2ea31d191917d8d6", "max_bytes": 2_000_000},
    {"key": "noto-sans-sc", "family": "notosanssc", "upstream": "NotoSansSC[wght].ttf", "cache": "noto-sans-sc.ttf", "output": "noto-sans-sc.woff2", "sha256": "a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da", "max_bytes": 20_000_000},
    {"key": "noto-serif-sc", "family": "notoserifsc", "upstream": "NotoSerifSC[wght].ttf", "cache": "noto-serif-sc.ttf", "output": "noto-serif-sc.woff2", "sha256": "050080d9255a86808f2945bffac582b31ef32bc36411ce29563b4961670c66f9", "max_bytes": 28_000_000},
    {"key": "noto-sans", "family": "notosans", "upstream": "NotoSans[wdth,wght].ttf", "cache": "noto-sans.ttf", "output": "noto-sans.woff2", "sha256": "bfb7bb691513f12e734dc346c03a03f784912432d7e3fa8e56efcf906fe86b3d", "max_bytes": 3_000_000},
    {"key": "noto-serif", "family": "notoserif", "upstream": "NotoSerif[wdth,wght].ttf", "cache": "noto-serif.ttf", "output": "noto-serif.woff2", "sha256": "4d8e6761424656867019081a1a01336f3cb086982682698714054fc33f782713", "max_bytes": 3_000_000},
)

CORPUS_GLOBS = (
    ("docs_markdown", ROOT / "docs", "**/*.md"),
    ("prototype_pages_html", ROOT / "prototype/pages", "**/*.html"),
    ("theme_html", ROOT / "theme-north", "**/*.html"),
    ("theme_javascript", ROOT / "theme-north/assets/js", "*.js"),
)

def collect_corpus() -> tuple[str, dict[str, list[str]]]:
    text_parts = []
    inventory: dict[str, list[str]] = {}
    for label, directory, pattern in CORPUS_GLOBS:
        files = sorted(path for path in directory.glob(pattern) if path.is_file())
        inventory[label] = [path.relative_to(ROOT).as_posix() for path in files]
        if label == "docs_markdown" and not files:
            raise RuntimeError(f"No Markdown files matched {directory / pattern}")
        for path in files:
            try:
                text_parts.append(path.read_text(encoding="utf-8"))
            except UnicodeDecodeError as exc:
                raise RuntimeError(f"Corpus file is not UTF-8: {path.relative_to(ROOT)}") from exc
    return "\n".join(text_parts), inventory

def cjk_codepoints(codepoints: set[int]) -> set[int]:
    return {cp for cp in codepoints if any(start <= cp <= end for start, end in CJK_RANGES)}

def source_url(source: dict[str, object]) -> str:
    return f"{RAW_BASE}/{source['family']}/{quote(str(source['upstream']))}"

def show_plan(text: str, inventory: dict[str, list[str]]) -> None:
    codepoints = {ord(char) for char in text}
    print(json.dumps({
        "revision": REVISION,
        "corpus_files": {name: len(paths) for name, paths in inventory.items()},
        "corpus_unique_codepoints": len(codepoints),
        "cjk_range_codepoints": len(cjk_codepoints(codepoints)),
        "font_sources": [{"key": item["key"], "output": item["output"], "source_url": source_url(item), "source_sha256": item["sha256"]} for item in SOURCES],
    }, ensure_ascii=False, indent=2))

def load_source(source: dict[str, object], cache_dir: Path, offline: bool) -> tuple[Path, int, bool]:
    cache_path = cache_dir / str(source["cache"])
    max_bytes = int(source["max_bytes"])
    downloaded = False
    if cache_path.is_file():
        data = cache_path.read_bytes()
    else:
        if offline:
            raise RuntimeError(f"Missing cached source {cache_path}; omit --offline to fetch pinned source")
        request = urllib.request.Request(source_url(source), headers={"User-Agent": "north-font-refresh/1"})
        with urllib.request.urlopen(request, timeout=90) as response:
            advertised = int(response.headers.get("Content-Length", "0") or 0)
            if advertised > max_bytes:
                raise RuntimeError(f"Source exceeds size cap: {source_url(source)}")
            data = response.read(max_bytes + 1)
        if len(data) > max_bytes:
            raise RuntimeError(f"Download exceeds size cap: {source_url(source)}")
        cache_dir.mkdir(parents=True, exist_ok=True)
        temporary = cache_path.with_suffix(cache_path.suffix + ".tmp")
        temporary.write_bytes(data)
        temporary.replace(cache_path)
        downloaded = True
    if len(data) > max_bytes:
        raise RuntimeError(f"Cached source exceeds size cap: {cache_path}")
    actual_hash = hashlib.sha256(data).hexdigest()
    if actual_hash != source["sha256"]:
        raise RuntimeError(f"SHA-256 mismatch for {cache_path}: {actual_hash}")
    return cache_path, len(data), downloaded

def make_subset(source: dict[str, object], source_path: Path, text: str, stage: Path, subset, TTFont) -> dict[str, object]:
    font = TTFont(str(source_path), recalcTimestamp=False)
    try:
        source_cmap = font.getBestCmap() or {}
        requested = {ord(char) for char in text if ord(char) > 0x1F and ord(char) in source_cmap}
        if source["key"] in ("noto-sans", "noto-serif"):
            requested.update(cp for cp in range(0x0400, 0x0530) if cp in source_cmap)
        options = subset.Options()
        options.flavor = "woff2"
        options.layout_features = ["*"]
        options.name_IDs = ["*"]
        options.name_languages = ["*"]
        options.glyph_names = True
        subsetter = subset.Subsetter(options=options)
        subsetter.populate(text="".join(chr(cp) for cp in sorted(requested)))
        subsetter.subset(font)
        font.flavor = "woff2"
        staged = stage / str(source["output"])
        font.save(staged)
    finally:
        font.close()
    data = staged.read_bytes()
    if data[:4] != b"wOF2":
        raise RuntimeError(f"Invalid WOFF2 signature generated for {source['key']}")
    check = TTFont(str(staged), recalcTimestamp=False)
    try:
        output_cmap = set((check.getBestCmap() or {}).keys())
        missing_cjk = cjk_codepoints({ord(char) for char in text}) - output_cmap
        if source["key"] in ("noto-sans-sc", "noto-serif-sc") and missing_cjk:
            sample = ",".join(f"U+{cp:04X}" for cp in sorted(missing_cjk)[:12])
            raise RuntimeError(f"{source['key']} misses corpus CJK codepoints: {sample}")
        if source["key"] in ("noto-sans", "noto-serif"):
            missing_ru = RUSSIAN_REQUIRED - output_cmap
            if missing_ru:
                raise RuntimeError(f"{source['key']} misses required Russian letters: {sorted(missing_ru)}")
        axes = [] if "fvar" not in check else [
            {"tag": axis.axisTag, "min": axis.minValue, "default": axis.defaultValue, "max": axis.maxValue}
            for axis in check["fvar"].axes
        ]
    finally:
        check.close()
    return {
        "key": source["key"], "output": source["output"], "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(), "signature": "wOF2", "axes": axes,
        "corpus_cjk_present": len(cjk_codepoints({ord(char) for char in text})) - len(missing_cjk),
        "corpus_cjk_total": len(cjk_codepoints({ord(char) for char in text})),
        "source_url": source_url(source), "source_sha256": source["sha256"],
    }

def refresh(text: str, inventory: dict[str, list[str]], cache_dir: Path, offline: bool) -> None:
    try:
        import brotli
        import fontTools
        from fontTools import subset
        from fontTools.ttLib import TTFont
    except ImportError as exc:
        raise RuntimeError("Generation requires FontTools and Brotli; install them in a scratch environment and set PYTHONPATH") from exc
    FONT_DIR.mkdir(parents=True, exist_ok=True)
    FONT_TOTAL_LIMIT = MAX_TOTAL_SOURCE_BYTES
    source_paths = {}
    source_total = 0
    downloaded_total = 0
    for source in SOURCES:
        path, size, downloaded = load_source(source, cache_dir, offline)
        source_paths[source["key"]] = path
        source_total += size
        if downloaded:
            downloaded_total += size
        if source_total > FONT_TOTAL_LIMIT:
            raise RuntimeError(f"Aggregate upstream font sources exceed {FONT_TOTAL_LIMIT} bytes")
    results = []
    with tempfile.TemporaryDirectory(prefix=".refresh-fonts-", dir=FONT_DIR) as temporary_dir:
        stage = Path(temporary_dir)
        for source in SOURCES:
            results.append(make_subset(source, source_paths[source["key"]], text, stage, subset, TTFont))
        for result in results:
            (stage / str(result["output"])).replace(FONT_DIR / str(result["output"]))
    codepoints = {ord(char) for char in text}
    print(json.dumps({
        "revision": REVISION, "fonttools": fontTools.__version__, "brotli": getattr(brotli, "__version__", "unknown"),
        "corpus_files": {name: len(paths) for name, paths in inventory.items()},
        "corpus_unique_codepoints": len(codepoints), "cjk_range_codepoints": len(cjk_codepoints(codepoints)),
        "source_bytes": source_total, "downloaded_this_run": downloaded_total,
        "assets": results, "woff2_total_bytes": sum(int(item["bytes"]) for item in results),
    }, ensure_ascii=False, indent=2))

def main() -> int:
    default_cache_root = Path(os.environ.get("XDG_CACHE_HOME", str(Path.home() / ".cache")))
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--plan", action="store_true", help="list corpus coverage and pinned sources without writing")
    mode.add_argument("--write", action="store_true", help="regenerate all eight local WOFF2 assets")
    parser.add_argument("--offline", action="store_true", help="require all pinned TTFs in the cache")
    parser.add_argument("--cache-dir", type=Path, default=default_cache_root / "concord-north-fonts" / REVISION, help="pinned TTF cache directory")
    args = parser.parse_args()
    try:
        text, inventory = collect_corpus()
        if args.plan:
            show_plan(text, inventory)
        else:
            refresh(text, inventory, args.cache_dir.expanduser().resolve(), args.offline)
    except Exception as exc:
        print(f"refresh_fonts: {exc}", file=sys.stderr)
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
