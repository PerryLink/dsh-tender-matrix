# dsh-tender-matrix

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **7,364** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-matrix); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-tender-matrix` is an offline, read-only DeepSeek Harness plugin for checking bid-evaluation scoring matrices. Through the `tender_matrix` tool, it validates project headers, per-item score ceilings, score totals, scoring rationale fields, criterion sequence uniqueness, and template placeholders against a versioned YAML rule set.

![dsh-tender-matrix tool card](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Scoring Scope & Legal Boundary Notice**: This plugin references the Bidding Law of the People's Republic of China (2017 Amendment), with all bundled rules capped at `warn` or `info`. Because total score scales (100-point, 120-point, or weighted systems) are defined per tender document, this plugin ships no built-in target total; `TM-003` and `TM-004` default to `target: 0` (`skipped`). `TM-002` checks `bidderA <= maxScore` by default; checking additional bidder columns requires overriding `leftField` or adding custom rules. This plugin performs arithmetic and completeness checks only and never judges scoring fairness or who should win a bid.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/TM-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs --check
```

3. Using `samples/quickstart/input/TM-001-unsafe.json`, the expected output reports `issueCount: 1` (`warn: 1`) and `skippedCount: 2` (`TM-003`, `TM-004`).

**First-run chat prompt:** *"Check `samples/quickstart/input/TM-001-unsafe.json` with `dsh-tender-matrix` for score-ceiling violations, total consistency, and placeholder text."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Header & scoring basis validation (`TM-001`, `TM-005`)**: Verifies that the matrix header declares `project` and `method`, and that every evaluation criterion records a scoring `basis`.
- **Ceiling & total consistency (`TM-002`, `TM-003`, `TM-004`)**: Confirms individual scores do not exceed `maxScore` (default `bidderA <= maxScore`); once `target` is configured, verifies both the sum of `maxScore` and the sum of bidder scores (`TM-004` intentionally sums individual rows rather than trusting a self-reported total column).
- **Sequence uniqueness & placeholder guard (`TM-006`, `TM-007`)**: Checks that evaluation criterion sequence numbers are unique and flags template placeholders left in `basis`.

## How It Works

![dsh-tender-matrix workflow](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Accepts a JSON scoring matrix via `file` path or inline `material`, along with the default or custom YAML rule file.
2. Evaluates all 7 rules row by row, recording row locations, field names, arithmetic deltas, and rule references.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `tender_matrix` | Audits bid-evaluation scoring matrices for ceiling/total consistency and basis completeness | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 7 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All checks run locally in memory without network calls or file mutations.
- **No built-in score scale**: `TM-003` and `TM-004` ship with `target: 0` (`skipped`) until configured to match the specific tender document's total points.
- **Single-bidder default column**: `TM-002` checks `bidderA` out of the box; multi-bidder matrices need additional rules or `leftField` overrides for `bidderB`, `bidderC`, etc.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Configure project total points**: Copy `rules/tender-matrix.yaml`, set `target` on `TM-003` and `TM-004` (e.g., `100`), and pass the file via `rulesFile`.
- **Audit multiple bidder columns**: Duplicate `TM-002` in your custom YAML with `leftField` set to `bidderB`, `bidderC`, and so on.

## FAQ

**Why does the sample run report `skippedCount: 2`?**
Both `TM-003` (ceiling sum) and `TM-004` (bidder score sum) default to `target: 0`, so they are explicitly skipped until you specify the tender's total-point scale.

**Why does `TM-004` ignore a self-reported total column?**
Independently summing line-item scores prevents broken spreadsheet formulas in a total row from masking arithmetic discrepancies.

## Ecosystem & Interoperability

`dsh-tender-matrix` belongs to the PerryLink DeepSeek Harness plugin family and pairs with `dsh-tender-extract`, `dsh-bid-qual-check`, and `dsh-protest-deadline` for procurement audit workflows. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
