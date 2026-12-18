#!/usr/bin/env python3
"""Package the validated preview without altering production files."""
from datetime import datetime
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import argparse
import json

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--output", type=Path, default=Path("/sdcard/Download/DSH-Go"))
args = parser.parse_args()
site = ROOT / "site-north"
if not (site / "index.html").is_file():
    raise SystemExit("Run the standalone MkDocs build first")
REQUIRED_REPORTS = (
    "browser-report.json",
    "build-report.json",
    "tools-report.json",
    "navigation-browser-report.json",
    "navigation-static-report.json",
    "source-anchor-compatibility.json",
    "motion-report.json",
    "motion-lead-report.json",
    "reading-browser-report.json",
    "reading-static-report.json",
    "duplicate-reading-report.json",
    "reading-filter-report.json",
)
latest_build = max(file.stat().st_mtime for file in site.rglob("*") if file.is_file())
for name in REQUIRED_REPORTS:
    report = ROOT / ".preview" / name
    if not report.is_file():
        raise SystemExit(f"Missing acceptance report: {name}")
    result = json.loads(report.read_text(encoding="utf-8"))
    if result.get("failure") or result.get("errors") or result.get("status") == "failed":
        raise SystemExit(f"Acceptance report failed: {name}")
    if report.stat().st_mtime < latest_build:
        raise SystemExit(f"Acceptance report predates the current build: {name}")
stamp = datetime.now().strftime("%Y%m%d-%H%M%S")
output = args.output.resolve() / f"Concord-NORTH-{stamp}"
output.mkdir(parents=True, exist_ok=False)
archive = output / "Concord-NORTH-prototype.zip"
readme = chr(10).join(["Concord NORTH 原型预览", "", "这是隔离原型，未替换生产站点。", "", "打开方式：解压后，在此目录执行 python3 preview.py，再打开 http://127.0.0.1:8765/ 。", "不要直接通过 file:// 打开；浏览器会限制静态搜索索引的读取。", "", "重点审阅：", "1. 首页 / · /en/ · /ru/", "2. 全局配置 /config/general/ 及对应英文、俄文版本", "3. Surge 脚本 /config/mitm/modules/surge/script/ 及对应英文、俄文版本", "4. 配置架构总览 /config/：短目录标签、当前章节细线与移动目录", "5. /config/dns/hosts/：唯一标题、标题层级、成对的同级分页；边界页不显示单侧入口", "6. /config/mitm/modules/surge/：目录页无分页，保留原 #directory 锚点", "7. 静态表格：无筛选、排序、选择或复制按钮；宽表格可键盘横向滚动，代码复制保留", "8. 阅读工具抽屉、GRID、表格外 TRACE 与持久化偏好", "9. /config/dns/type/ 及英俄版本：完整首段只出现一次，英文复合词不拆行，超长词可局部横向滚动", "", "三类代表页为逐页手写 HTML。其余已有文档只用于导航、搜索和主题兼容性背景，尚未逐页迁移。", "字体均随包本地提供；GitHub 统计/版本更新为联网增强功能，离线仍可阅读正文与静态下载入口。", "", "源码与验证脚本保存在 north-reader-prototype 独立工作区。", ""])
with ZipFile(archive, "x", ZIP_DEFLATED) as bundle:
    for file in sorted(site.rglob("*")):
        if file.is_file():
            bundle.write(file, "Concord-NORTH/site/" + file.relative_to(site).as_posix())
    bundle.write(ROOT / "prototype/preview.py", "Concord-NORTH/preview.py")
    bundle.writestr("Concord-NORTH/README.txt", readme)
    bundle.write(ROOT / "prototype/READING-ACCEPTANCE.md", "Concord-NORTH/validation/READING-ACCEPTANCE.md")
    for name in REQUIRED_REPORTS:
        report = ROOT / ".preview" / name
        bundle.write(report, "Concord-NORTH/validation/" + name)
screenshots = ROOT / ".preview/screenshots"
current_screenshots = {
    "home-dark-desktop.png", "home-dark-mobile.png", "general-dark-desktop.png",
    "script-light-desktop.png", "script-light-mobile-ru.png", "script-table-static-en.png",
    "config-mode-tabs-en.png", "config-mode-tabs-en-direct.png", "config-code-viewer-en.png",
    "grid-overlay-desktop.png", "trace-field-desktop.png",
    "reader-tools-desktop.png", "reader-tools-mobile-ru.png",
} | {
    f"{name}-{locale}.png"
    for name in ("hosts-mobile", "config-overview-toc", "navigation-desktop", "navigation-mobile", "page-contents-mobile", "dns-type-mobile", "dns-type-footer")
    for locale in ("zh", "en", "ru")
}
if screenshots.is_dir():
    for file in screenshots.iterdir():
        if file.is_file() and file.name in current_screenshots and file.stat().st_mtime >= latest_build:
            (output / file.name).write_bytes(file.read_bytes())
(output / "README.txt").write_text(readme, encoding="utf-8")
print(json.dumps({"directory": str(output), "archive": str(archive), "size": archive.stat().st_size}, ensure_ascii=False, indent=2))
