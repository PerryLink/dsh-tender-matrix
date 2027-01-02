# Screenshot Storyboard — `dsh-tender-matrix`

1. **Tool Card (`docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png`)**
   - Highlights the `tender_matrix` read-only tool registration, offline badges (`network: false`, `writes: []`), and 7-rule YAML pack (`TM-001`–`TM-007`).
2. **Quickstart Run (`docs/assets/quickstart.png`)**
   - Chat prompt using `samples/quickstart/input/TM-001-unsafe.json`: `"用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"`
   - Output card showing `issueCount: 1` (`warn: 1`) and `skippedCount: 2` (`TM-003`, `TM-004` with default `target: 0`).
3. **Workflow Diagram (`docs/assets/dsh-tender-matrix-flow-v5-light.svg`)**
   - Local read-only pipeline: JSON scoring matrix (`file` / `material`) + YAML rule pack -> 7-rule arithmetic & completeness evaluator -> structured `issueCount` / `summary` / `skippedCount` report.
