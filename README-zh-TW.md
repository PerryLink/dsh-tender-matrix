# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本地唯讀外掛

## 簡介

`dsh-tender-matrix` 是面向評標因素評分矩陣的 DeepSeek Harness 純離線核對外掛，透過 `tender_matrix` 工具按版本化 YAML 規則庫檢查評分矩陣的專案表頭、單項得分上限、分值上限與得分合計、評分依據、評審因素序號唯一性與範本佔位符，並輸出可定位的結構化差異清單。

![dsh-tender-matrix 工具卡片](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **評標口徑與法律邊界聲明**：本外掛參考《中華人民共和國招標投標法》（2017 修正），全部出廠規則嚴重度封頂 `warn`/`info`。不同專案的分值體系由招標文件規定，因此外掛不內建任何總分目標，`TM-003` 與 `TM-004` 出廠 `target: 0`（預設 `skipped`）。`TM-002` 預設僅核對 `bidderA <= maxScore`。外掛僅做算術與完備性自檢，不判斷評分是否恰當或誰應中標。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### 裝完後第一句試試

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(內附範例路徑：`samples/quickstart/input/TM-001-unsafe.json`，零準備即可實測)*

2. 在倉庫根目錄執行內附最小範例腳本：

```bash
node samples/quickstart/run.mjs --check
```

3. 預設範例讀取 `samples/quickstart/input/TM-001-unsafe.json`，預期彙總為 `issueCount: 1`（`warn: 1`）、`skippedCount: 2`（`TM-003`、`TM-004`）。

![快速上手運行效果](docs/assets/quickstart.png)

## 核心能力

- **專案表頭與評分依據核對（`TM-001`、`TM-005`）**：核對矩陣表頭是否聲明專案名稱（`project`）與評標辦法（`method`），以及每條評審因素是否填寫評分依據（`basis`）。
- **單項上限與分值合計自洽（`TM-002`、`TM-003`、`TM-004`）**：檢查單項得分不超過分值上限（預設 `bidderA <= maxScore`）；配置目標總分 `target` 後自動核對分值上限合計與投標人得分合計（`TM-004` 刻意獨立累加，不直接信任表內合計欄）。
- **序號唯一性與佔位符攔截（`TM-006`、`TM-007`）**：檢查評審因素序號是否唯一，並攔截評分依據欄殘留的範本佔位符。

## 工作原理

![dsh-tender-matrix 工作流程圖](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. 接收 `file` 路徑或內嵌 `material` JSON 評分矩陣，並載入預設或自訂 YAML 規則檔案。
2. 逐條執行 7 項規則，記錄問題行號、欄位名、算術差值與規則依據。
3. 彙整 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 回傳呼叫方。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，無 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心參數 |
| :--- | :--- | :--- |
| `tender_matrix` | 按規則庫核對評標因素評分矩陣分值自洽與依據完備性 | `file` 或 `material`（二選一），可選 `rulesFile`、`only` |

## 配置

透過 `plugin.config` 可自訂規則檔案路徑、停用或限定規則子集及逾時時間。常用配置鍵：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000`）。

完整配置項與全部 7 條規則參數見 [配置與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零外聯與唯讀執行**：`network: false`、`writes: []`、`external: []`，全程在本地記憶體完成解析與算術覆核，不上傳評標資料，不修改原始檔案。
- **不內建總分體系**：`TM-003` 與 `TM-004` 出廠 `target: 0`（預設 `skipped`），需按具體招標文件滿分口徑配置後啟用。
- **單欄預設核對**：`TM-002` 出廠僅核對 `bidderA` 欄；多名投標人需在自訂規則中擴展 `bidderB`、`bidderC` 等欄。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴展與進階

- **按招標文件啟用滿分校驗**：複製 `rules/tender-matrix.yaml`，將 `TM-003`、`TM-004` 的 `target` 設為具體滿分（如 `100`），透過 `rulesFile` 指向該檔案。
- **擴展多投標人上限核對**：在自訂 YAML 中複製 `TM-002` 並將 `leftField` 分別設為 `bidderB`、`bidderC`。

## FAQ

**為什麼範例輸出裡有 2 條 `skipped`？**
因為 `TM-003`（分值上限合計）與 `TM-004`（投標人得分合計）出廠 `target` 均為 `0`，未配置專案滿分前會自動略過並顯式留痕。

**為什麼 `TM-004` 不直接校驗表格裡自填的投標人合計欄？**
為避免表內合計公式本身有誤導致「自證自洽」，`TM-004` 刻意獨立累加各分項得分並與外部配置的 `target` 比對。

## 生態與互操作

`dsh-tender-matrix` 屬於 PerryLink 維護的 DeepSeek Harness 行業核對外掛家族，可與 `dsh-tender-extract`、`dsh-bid-qual-check`、`dsh-protest-deadline` 協同用於招投標合規核對。完整列表見 [外掛家族目錄](docs/family.md)。

## 開發與授權

本地全量驗證（型別檢查、單元測試、引文校驗、README 校驗、自包含校驗與鎖檔校驗）：

```bash
pnpm run check
```

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
