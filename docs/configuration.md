# dsh-tender-matrix 配置与规则参考

本文件收录 `dsh-tender-matrix` 的完整配置项、工具输入参数与出厂规则清单（`rules/tender-matrix.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/tender-matrix.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于配置分值总分目标（`target`）或扩展多投标人得分列核对。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如 `["TM-007"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`tender_matrix`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的评标因素评分矩阵 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的评分矩阵 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/tender-matrix.yaml`）

参考《中华人民共和国招标投标法》（2017 修正）；全部 7 条出厂规则严重度封顶 `warn` 或 `info`。

| 规则 ID | 级别 | 规则类型 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `TM-001` | `warn` | `derived-from-principle` | 核对表头是否声明项目名称（`project`）与评标办法（`method`）。 |
| `TM-002` | `warn` | `derived-from-principle` | 核对单项得分不超过分值上限；默认核对 `bidderA <= maxScore`，核对其他投标人列时可覆盖 `leftField` 或追加自定义规则。 |
| `TM-003` | `info` | `local` | 核对各项分值上限之和是否等于配置的 `target`；出厂 `target: 0`，默认进入 `skipped`。 |
| `TM-004` | `warn` | `derived-from-principle` | 核对投标人得分合计是否等于配置的 `target`；出厂 `target: 0`，默认进入 `skipped`（刻意不直接引用表内投标人合计栏）。 |
| `TM-005` | `warn` | `derived-from-principle` | 核对每条评审因素是否填写评分依据（`basis`）。 |
| `TM-006` | `warn` | `derived-from-principle` | 核对评审因素序号在矩阵内是否唯一。 |
| `TM-007` | `warn` | `derived-from-principle` | 核对评分依据栏（`basis`）是否残留模板占位符。 |
