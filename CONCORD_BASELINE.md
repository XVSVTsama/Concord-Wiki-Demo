# Concord Core Baseline

The Concord source baseline for this site's documentation is pinned to the following commit:

- Concord commit: [`08d5aa526c2826c1912b568f7b355cf3b318fb0e`](https://github.com/concord-net/concord/commit/08d5aa526c2826c1912b568f7b355cf3b318fb0e)
- Commit time: 2026-12-17 20:05:14 +08:00
- Relative to stable release: the 57th commit after `v0.1.0+3` (no matching release tag)
- Source: FlClash GitHub Actions `build` [#501](https://github.com/concord-net/FlClash/actions/runs/50056988388) (`release v0.9.7-pre.1+1`, run `50056988388`, succeeded, triggered 2026-12-17 20:51 +08:00)
- Source FlClash commit: `a0b528c79d475d3ce19d8c61f203da5412928ee9`
- Pinned on: 2026-12-20
- Documentation verification: all three language editions have been checked page by page against baseline commit `08d5aa526c2826c1912b568f7b355cf3b318fb0e` (2026-12-20)

## Update rules

The baseline changes only after an explicit maintainer decision. It does not automatically follow new commits on Concord main or in FlClash.

1. Find the commit of the FlClash `build` workflow's latest successful run and read the `concord` submodule commit recorded by that commit.
2. Compare the current baseline with the new commit, list the changes, and let the maintainer decide.
3. After confirmation, update this file and the corresponding line in README, then sync `docs/` to the new baseline.
