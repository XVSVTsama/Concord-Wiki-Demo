# Concord 内核基线

本站文档的 Concord 源码基线固定为以下提交：

- Concord commit：[`08d5aa526c2826c1912b568f7b355cf3b318fb0e`](https://github.com/concord-net/concord/commit/08d5aa526c2826c1912b568f7b355cf3b318fb0e)
- 提交时间：2026-12-17 20:05:14 +08:00
- 相对正式版：`v0.1.0+3` 之后第 57 个提交（无对应正式 tag）
- 来源：FlClash GitHub Actions `build` [#501](https://github.com/concord-net/FlClash/actions/runs/50056988388)（`release v0.9.7-pre.1+1`，run `50056988388`，成功，2026-12-17 20:51 +08:00 触发）
- 来源 FlClash commit：`a0b528c79d475d3ce19d8c61f203da5412928ee9`
- 固定日期：2026-12-20
- 文档内容核对：已逐页核对全部三语文档至基线提交 `08d5aa526c2826c1912b568f7b355cf3b318fb0e`（2026-12-20）

## 更新规则

基线只在维护者明确决定后更换，不自动跟随 Concord main 或 FlClash 的新提交。

1. 查 FlClash `build` workflow 最新一次成功 run 的提交，
   读取该提交记录的 `concord` submodule commit。
2. 对比当前基线与新 commit，列出变化，交由维护者决定。
3. 确认后更新本文件与 README 的对应行，再按新基线同步 `docs/`。
