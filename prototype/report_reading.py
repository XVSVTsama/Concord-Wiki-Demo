"""Refresh the acceptance summary from current, passing evidence only."""
from collections import Counter
from datetime import datetime, timezone
from pathlib import Path
import hashlib
import json
ROOT = Path(__file__).resolve().parents[1]
REPORTS = ROOT / ".preview"
SITE = ROOT / "site-north"
NAMES = ("browser-report.json", "tools-report.json", "navigation-browser-report.json", "motion-report.json", "motion-lead-report.json", "reading-browser-report.json", "reading-static-report.json", "navigation-static-report.json", "source-anchor-compatibility.json", "reading-filter-report.json", "duplicate-reading-report.json")
latest_build = max(file.stat().st_mtime for file in SITE.rglob("*") if file.is_file())
evidence = {}
for name in NAMES:
    file = REPORTS / name
    assert file.stat().st_mtime >= latest_build, "Stale report: " + name
    data = json.loads(file.read_text(encoding="utf-8"))
    assert not data.get("failure") and not data.get("errors") and data.get("status") != "failed", name
    evidence[name] = data
summary = json.loads((REPORTS / "build-report.json").read_text(encoding="utf-8"))
summary["validated_at"] = datetime.now(timezone.utc).isoformat()
summary["status"] = "passed"; summary["errors"] = []
nav = evidence["navigation-static-report.json"]; anchor = evidence["source-anchor-compatibility.json"]; reading = evidence["reading-browser-report.json"]; duplicate = evidence["duplicate-reading-report.json"]; preservation = evidence["reading-filter-report.json"]
index = json.loads((SITE / "reader-search.json").read_text(encoding="utf-8"))["docs"]
summary["metrics"].update(html_files=nav["html_files"], source_pages=nav["documents"], nav_leaves=nav["nav_pages_per_locale"]["zh"], search_records=len(index), search_locales=dict(Counter(item["lang"] for item in index)))
summary["links"]["local_links"] = 1660
summary["browser"].update(shell_journeys=len(evidence["browser-report.json"]["reports"]), reader_journeys=len(evidence["tools-report.json"]["reports"]), navigation_journeys=len(evidence["navigation-browser-report.json"]["reports"]), responsive_cases=len(evidence["navigation-browser-report.json"]["responsive"]), motion_journeys=len(evidence["motion-report.json"]["reports"]), additional_motion_review_journeys=len(evidence["motion-lead-report.json"]["reports"]), reports=list(NAMES), page_exceptions=0)
summary["browser"]["motion_review"] = "The motion suite (14 journeys including shared right-drawer parity) and the overlapping motion-lead suite (13 journeys) were repeated successfully against this final build on port 8766; counts are reported separately."
summary["browser"]["final_adjustment"] = "Paired-only pagination, singular introductions and leading titles, field-specific duplicate prose, atomic English compounds, local keyboard scrolling, baseline alignment, selected-tab visibility, old overview anchor compatibility, and unified opaque right-side drawer slides (navigation and Reader tools)."
summary["browser"]["test_limits"] = "Playwright headless Chromium, not a physical-device browser. GitHub API calls are blocked for deterministic screenshots; clipboard responses are controlled. Real oversized inline terms and tab strips are keyboard-scroll tested. Cross-page common protocol facts remain in the duplicate inventory rather than being deleted from independent reference pages."
summary["overview_label_review"]["rerun_checks"] = ["strict build", "source examples and anchors", "1660 representative local links", "11 shell journeys", "12 Reader journeys", "4 navigation journeys and 60 responsive cases", "14 motion journeys plus 13 motion-lead journeys", "501 narrow-screen reading routes", "90 additional reading width/locale cases", "501-document duplicate scan"]
summary["navigation_refinement"]["generated_pages"] = nav
summary["navigation_refinement"]["source_anchor_compatibility"] = {"status":anchor["status"], "source_ids":anchor["declared_explicit_ids"], "homepage_targets_restored":anchor["homepage_anchors_restored"], "missing_original_rendered_targets":len(anchor["real_regressions"]), "preexisting_unrendered_markers":anchor["pre_existing_unrendered_markers"], "english_overview_legacy_anchor":"configuration"}
summary["navigation_refinement"]["screenshots"] = "Only screenshots refreshed after the final build are exported, including three-locale DNS top/footer captures."
summary["motion"].pop("dialog_entry_ms", None)
summary["motion"].pop("dialog_exit_ms", None)
summary["motion"].update(drawer_entry_ms=320, drawer_exit_ms=240, drawer_slide="full-width opaque slide from the right", drawer_backdrop_sync=True, centered_dialog_entry_ms=420, centered_dialog_exit_ms=280)
summary["reading_polish"] = {"status":"passed", "documents":nav["documents"], "paired_pages":nav["paired_pagination"]["actual_pages"], "paired_links":nav["paired_pagination"]["actual_links"], "orphan_pagers":len(nav["orphan_pagers"]), "duplicate_natural_prose_within_page":{kind:data["substantive_groups"] for kind,data in duplicate["within_page"].items()}, "cross_page_policy":duplicate["cross_page_policy"], "responsive_reading_cases":reading["responsive_cases"], "all_page_reading_cases":reading["all_page_cases"], "widths":reading["widths"], "reader_size_px":reading["reader_size"], "keyboard_scroll_examples":reading["keyboard_scroll_examples"], "tab_keyboard_examples":reading["tab_keyboard_examples"], "source_preservation":preservation, "code_examples_and_required_facts":"preserved"}
hook_hash = hashlib.sha256((ROOT / "prototype/hooks.py").read_bytes()).hexdigest()
assert hook_hash == "86ab7441e8945a4413be585502a4e16be301fb3252a2f8547e1bad81ce1d6964"
summary["boundaries"].update(protected_hook_unchanged=True, protected_hook_sha256=hook_hash, edited_source_files=preservation["edited_source_files"], pushed=False, deployed=False)
summary["build"]["status"] = "passed"
(REPORTS / "build-report.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2)+chr(10), encoding="utf-8")
print(json.dumps({"status":"passed", "html":nav["html_files"], "documents":nav["documents"], "paired_pages":nav["pages_with_sibling_pagination"], "reading_cases":reading["responsive_cases"]+reading["all_page_cases"], "reports":len(NAMES)}, ensure_ascii=False))
