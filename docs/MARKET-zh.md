# 评分矩阵核对（`dsh-tender-matrix`）

面向评标辅助、招标代理与招投标内审团队的纯离线 DeepSeek Harness 插件，通过 `tender_matrix` 工具按版本化 YAML 规则库（`TM-001` 至 `TM-007`）逐行核对评标因素评分矩阵的单项分值上限、分值合计、评分依据、序号唯一性与模板占位符，只提示算术与完备性差异，不替代评标委员会作定性裁决。

## 核心能力

- **表头与评分依据完备性（`TM-001`、`TM-005`）**：检查项目名称（`project`）、评标办法（`method`）及每项评审因素的评分依据（`basis`）。
- **单项上限与分值合计自洽（`TM-002`、`TM-003`、`TM-004`）**：核对单项得分不超过 `maxScore`（默认 `bidderA <= maxScore`）；配置项目满分 `target` 后独立累加核对分值上限合计与投标人得分合计。
- **序号唯一性与占位符拦截（`TM-006`、`TM-007`）**：检查评审因素序号去重，并拦截评分依据栏残留模板占位符。

## 一分钟上手

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

装完后在对话中输入：

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

自带样例：`samples/quickstart/input/TM-001-unsafe.json`（预期：`issueCount: 1`，`warn: 1`，`skippedCount: 2`）。

## 安全与边界

- **纯本地只读**：`network: false`、`writes: []`、`external: []`，不上传评标数据，不修改源文件。
- **不预设满分口径**：`TM-003` 与 `TM-004` 出厂 `target: 0`（显式 `skipped`），需按招标文件满分体系配置后启用；全部出厂规则严重度封顶 `warn`/`info`。
- **兼容性**：DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1`。
