# Tender Matrix Check (`dsh-tender-matrix`)

An offline, read-only DeepSeek Harness plugin for procurement teams, tendering agencies, and pre-meeting bid reviewers. Using the `tender_matrix` tool and a versioned YAML rule pack (`TM-001` through `TM-007`), it audits evaluation-factor scoring matrices for headers, per-item score ceilings, score totals, scoring rationale fields, unique sequence numbers, and template placeholders—surfacing arithmetic and completeness differences only, never the committee's verdict.

## Key Capabilities

- **Header & scoring basis completeness (`TM-001`, `TM-005`)**: Checks `project`, `method`, and row-level scoring `basis`.
- **Ceiling & total consistency (`TM-002`, `TM-003`, `TM-004`)**: Confirms individual scores do not exceed `maxScore` (default `bidderA <= maxScore`) and independently sums `maxScore` and bidder scores once `target` is configured.
- **Sequence uniqueness & placeholder guard (`TM-006`, `TM-007`)**: Checks criterion sequence uniqueness and flags leftover template placeholders in `basis`.

## Quick Start

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

Try this first in chat:

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

Bundled sample: `samples/quickstart/input/TM-001-unsafe.json` (expected: `issueCount: 1`, `warn: 1`, `skippedCount: 2`).

## Security & Scope

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. Zero network calls or file edits.
- **No built-in score scale**: `TM-003` and `TM-004` default to `target: 0` (`skipped`) until configured to match the tender's scale; all bundled rules cap at `warn`/`info`.
- **Compatibility**: DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1`.
