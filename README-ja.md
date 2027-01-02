# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · 完全オフライン・読み取り専用プラグイン

## 概要

`dsh-tender-matrix` は、入札評価スコアリングマトリクスを検査するオフライン読み取り専用の DeepSeek Harness プラグインです。`tender_matrix` ツールとバージョン管理された YAML ルールセット（`TM-001`〜`TM-007`）により、プロジェクトヘッダー、項目別配点上限、合計点の整合性、採点根拠、評価項目番号の一意性、テンプレートプレースホルダーを点検し、構造化された差分リストを返します。

![dsh-tender-matrix ツールカード](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **検査範囲と法的境界**：すべての標準ルールの重大度は `warn`/`info` が上限です。満点体系は入札書ごとに異なるため、`TM-003` と `TM-004` の初期値は `target: 0`（`skipped`）です。`TM-002` は初期状態で `bidderA <= maxScore` のみ検査します。算術と網羅性の点検のみを行い、採点の妥当性や落札判定は行いません。

## クイックスタート

1. プラグインをインストールします：

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### インストール直後の初回プロンプト

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(同梱サンプル：`samples/quickstart/input/TM-001-unsafe.json`)*

2. リポジトリルートで同梱の最小サンプルスクリプトを実行します：

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/TM-001-unsafe.json` に対する期待結果は `issueCount: 1`（`warn: 1`）、`skippedCount: 2`（`TM-003`、`TM-004`）です。

![クイックスタート実行例](docs/assets/quickstart.png)

## 主な機能

- **ヘッダー・採点根拠の検証（`TM-001`、`TM-005`）**：`project`・`method` の記載および各評価項目の採点根拠（`basis`）を確認します。
- **配点上限・合計点の整合性（`TM-002`、`TM-003`、`TM-004`）**：各項目得点が `maxScore` を超えないこと（初期値 `bidderA <= maxScore`）を確認し、`target` 設定時は配点上限合計と各行の独立合算得点を検証します。
- **連番重複・プレースホルダー検知（`TM-006`、`TM-007`）**：評価項目番号の一意性と `basis` 内の未置換プレースホルダーを検出します。

## 動作の仕組み

![dsh-tender-matrix ワークフロー](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. `file` パスまたはインライン `material` の JSON スコアリングマトリクスと YAML ルールファイルを読み込みます。
2. 7 つのルールを行単位で評価し、行番号・フィールド名・差分値・ルール根拠を記録します。
3. `issueCount`、`summary`（`error`/`warn`/`info`）、`skippedCount` と明細を返却します。

## コマンド・ツール・UI

DeepSeek Harness に読み取り専用ツールを 1 つ登録します（CLI サブコマンドや Web UI はありません）：

| ツール名 | 用途 | 主なパラメータ |
| :--- | :--- | :--- |
| `tender_matrix` | 入札評価スコアリングマトリクスの配点整合性と根拠網羅性を検査 | `file` または `material`（いずれか必須）、任意で `rulesFile`、`only` |

## 設定

`plugin.config` で `rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（デフォルト `120000`）を設定できます。詳細は [設定・ルールリファレンス](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全オフライン・読み取り専用**：`network: false`、`writes: []`、`external: []`。ネットワーク通信や元ファイルの変更は行いません。
- **満点体系は未組み込み**：`TM-003`・`TM-004` は `target` 設定まで明示的に `skipped` となります。
- **単一入札者列が既定**：`TM-002` は既定で `bidderA` 列のみ対象とし、複数入札者はカスタムルールで拡張します。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **パッケージマネージャ**：`pnpm@11.28.5`

## 拡張と応用

- **満点合計チェックの有効化**：`rules/tender-matrix.yaml` を複製し、`TM-003`・`TM-004` の `target`（例：`100`）を設定して `rulesFile` で指定します。
- **複数入札者の上限検査**：カスタム YAML で `TM-002` を複製し、`leftField` を `bidderB`、`bidderC` 等に設定します。

## FAQ

**なぜサンプル実行で `skippedCount: 2` になるのですか？**
`TM-003` と `TM-004` の初期 `target` が `0` のため、案件固有の満点を設定するまで明示的にスキップされます。

**なぜ `TM-004` は表内の合計欄をそのまま検証しないのですか？**
表計算の合計式自体の誤りを見逃さないよう、各行の得点を独立して合算し `target` と照合します。

## エコシステムと連携

`dsh-tender-matrix` は PerryLink の DeepSeek Harness プラグイン群の一員で、`dsh-tender-extract`、`dsh-bid-qual-check`、`dsh-protest-deadline` と連携できます。全一覧は [プラグインカタログ](docs/family.md) を参照してください。

## 開発とライセンス

ローカル検証スイート：

```bash
pnpm run check
```

[Apache-2.0](LICENSE) ライセンスの下で公開されています。
