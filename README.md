# dsh-tender-matrix

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**7,364**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-matrix)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-tender-matrix` 是面向评标因素评分矩阵的 DeepSeek Harness 纯离线核对插件，通过 `tender_matrix` 工具按版本化 YAML 规则库检查评分矩阵的项目表头、单项得分上限、分值上限与得分合计、评分依据、评审因素序号唯一性与模板占位符，并输出可定位的结构化差异清单。

![dsh-tender-matrix 工具卡片](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **评标口径与法律边界声明**：本插件参考《中华人民共和国招标投标法》（2017 修正），全部出厂规则严重度封顶 `warn`/`info`。不同项目的分值体系（100 分制、120 分制或加权制）均由招标文件规定，因此插件不内置任何总分目标，`TM-003` 与 `TM-004` 出厂 `target: 0`（默认 `skipped`）。`TM-002` 默认仅核对 `bidderA <= maxScore`，核对 B/C 等其他投标人列需覆盖 `leftField` 或追加规则。插件仅做算术与完备性自检，不判断评分是否恰当、评标是否公平或谁应中标。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/TM-001-unsafe.json`，零准备直接可测)*


2. 在仓库根目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs --check
```

3. 默认样例读取 `samples/quickstart/input/TM-001-unsafe.json`，预期汇总为 `issueCount: 1`（`warn: 1`）、`skippedCount: 2`（`TM-003`、`TM-004`）。

**首跑对话示例**：*「用 `dsh-tender-matrix` 核验 `samples/quickstart/input/TM-001-unsafe.json`，检查评标分值上限、得分合计自洽与评审依据占位符。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **项目表头与评分依据核对（`TM-001`、`TM-005`）**：核对矩阵表头是否声明项目名称（`project`）与评标办法（`method`），以及每条评审因素是否填写评分依据（`basis`）。
- **单项上限与分值合计自洽（`TM-002`、`TM-003`、`TM-004`）**：检查单项得分不超过分值上限（默认 `bidderA <= maxScore`）；配置目标总分 `target` 后自动核对分值上限合计与投标人得分合计（`TM-004` 刻意不直接引用表内投标人合计栏）。
- **序号唯一性与占位符拦截（`TM-006`、`TM-007`）**：检查评审因素序号在矩阵内是否唯一，并拦截评分依据栏残留的模板占位符。

## 工作原理

![dsh-tender-matrix 工作流程图](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 评分矩阵，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 7 项规则，记录问题行号、字段名、算术差值与规则依据。
3. 汇总 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 返回调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `tender_matrix` | 按规则库核对评标因素评分矩阵分值自洽与依据完备性 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

通过 `plugin.config` 可自定义规则文件路径、停用或限定规则子集及超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置项与全部 7 条规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全程在本地内存完成解析与算术复核，不上传评标数据，不修改源文件。
- **不内置总分体系**：`TM-003` 与 `TM-004` 出厂 `target: 0`（默认 `skipped`），需按具体招标文件满分口径配置后启用。
- **单列默认核对**：`TM-002` 出厂仅核对 `bidderA` 列；存在多名投标人时需在自定义规则中扩展 `bidderB`、`bidderC` 等列。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **按招标文件启用满分校验**：复制 `rules/tender-matrix.yaml`，将 `TM-003`、`TM-004` 的 `target` 设为具体满分（如 `100`），通过 `rulesFile` 指向该文件。
- **扩展多投标人上限核对**：在自定义 YAML 中复制 `TM-002` 并将 `leftField` 分别设为 `bidderB`、`bidderC`。

## FAQ

**为什么样例输出里有 2 条 `skipped`？**
因为 `TM-003`（分值上限合计）与 `TM-004`（投标人得分合计）的出厂 `target` 均为 `0`，在未按具体项目配置满分口径前会自动跳过并显式留痕。

**为什么 `TM-004` 不直接校验表格里自填的投标人合计栏？**
为避免表内合计公式本身被误改导致“自证自洽”，`TM-004` 刻意独立累加各分项得分并与外部配置的 `target` 比对。

## 生态与互操作

`dsh-tender-matrix` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，可与 `dsh-tender-extract`、`dsh-bid-qual-check`、`dsh-protest-deadline` 协同用于招投标合规核对。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地全量验证（类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
