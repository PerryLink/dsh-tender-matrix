# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인

## 개요

`dsh-tender-matrix`는 입찰 평가 점수 매트릭스를 점검하는 오프라인 읽기 전용 DeepSeek Harness 플러그인입니다. `tender_matrix` 도구와 버전 관리되는 YAML 규칙(`TM-001`–`TM-007`)을 통해 프로젝트 헤더, 항목별 점수 상한, 배점 및 득점 합계, 평가 근거, 항목 번호 유일성, 템플릿 자리표시자를 검사하고 구조화된 차이 목록을 반환합니다.

![dsh-tender-matrix 도구 카드](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **점검 범위 및 법적 경계**: 모든 기본 규칙의 심각도는 `warn`/`info`로 제한됩니다. 만점 체계는 입찰 공고마다 다르므로 `TM-003`과 `TM-004`는 기본 `target: 0`(`skipped`)입니다. `TM-002`는 기본으로 `bidderA <= maxScore`만 점검합니다. 산술·완전성 점검만 수행하며 평가 공정성이나 낙찰 여부를 판단하지 않습니다.

## 빠른 시작

1. 플러그인 설치:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### 설치 후 첫 테스트 문장

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/TM-001-unsafe.json`)*

2. 저장소 루트에서 내장 샘플 스크립트 실행:

```bash
node samples/quickstart/run.mjs --check
```

3. `samples/quickstart/input/TM-001-unsafe.json` 기준 예상 결과는 `issueCount: 1`(`warn: 1`), `skippedCount: 2`(`TM-003`, `TM-004`)입니다.

![빠른 시작 실행 결과](docs/assets/quickstart.png)

## 핵심 기능

- **헤더 및 평가 근거 점검 (`TM-001`, `TM-005`)**: `project`, `method` 선언과 각 평가 항목의 `basis` 기재 여부를 확인합니다.
- **항목 상한 및 합계 일관성 (`TM-002`, `TM-003`, `TM-004`)**: 항목별 점수가 `maxScore`를 초과하지 않는지 확인하고(기본 `bidderA <= maxScore`), `target` 설정 시 상한 합계와 입찰자 득점을 행 단위로 독립 합산해 검증합니다.
- **일련번호 유일성 및 자리표시자 차단 (`TM-006`, `TM-007`)**: 항목 번호 중복과 `basis` 내 템플릿 자리표시자 잔류를 검출합니다.

## 동작 원리

![dsh-tender-matrix 워크플로](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material` JSON 점수 매트릭스와 YAML 규칙 파일을 로드합니다.
2. 7개 규칙을 행 단위로 실행해 행 번호, 필드명, 산술 차이, 규칙 근거를 기록합니다.
3. `issueCount`, `summary`(`error`/`warn`/`info`), `skippedCount` 및 세부 항목을 반환합니다.

## 명령어, 도구 및 UI

DeepSeek Harness에 읽기 전용 도구 1개를 등록하며 별도 CLI 하위 명령이나 웹 UI는 없습니다:

| 도구명 | 용도 | 주요 매개변수 |
| :--- | :--- | :--- |
| `tender_matrix` | 입찰 평가 점수 매트릭스의 상한·합계 일관성 및 근거 완전성 점검 | `file` 또는 `material`(택1 필수), 선택 `rulesFile`, `only` |

## 설정

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본 `120000`)를 설정할 수 있습니다. 자세한 내용은 [설정 및 규칙 안내](docs/configuration.md)를 참고하세요.

## 보안 경계, 권한 및 알려진 제한사항

- **오프라인·읽기 전용**: `network: false`, `writes: []`, `external: []`. 네트워크 전송이나 원본 파일 수정이 없습니다.
- **만점 기준 미내장**: `TM-003`, `TM-004`는 `target` 설정 전까지 `skipped`로 보고됩니다.
- **단일 입찰자 열 기본 점검**: `TM-002`는 기본 `bidderA` 열만 검사하며 다수 입찰자는 사용자 규칙으로 확장합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용

- **만점 합계 검증 활성화**: `rules/tender-matrix.yaml`을 복사해 `TM-003`, `TM-004`의 `target`(예: `100`)을 설정하고 `rulesFile`로 지정하세요.
- **복수 입찰자 열 점검**: 사용자 YAML에서 `TM-002`를 복제해 `leftField`를 `bidderB`, `bidderC` 등으로 지정할 수 있습니다.

## FAQ

**왜 샘플 실행에서 `skippedCount: 2`가 표시되나요?**
`TM-003`과 `TM-004`의 기본 `target`이 `0`이므로 프로젝트 만점 기준을 설정하기 전까지 명시적으로 건너뜁니다.

**왜 `TM-004`는 표 안의 합계 열을 그대로 신뢰하지 않나요?**
스프레드시트 합계 수식 오류로 인한 누락을 막기 위해 각 항목 점수를 독립 합산해 `target`과 비교합니다.

## 생태계 및 상호운용성

`dsh-tender-matrix`는 PerryLink의 DeepSeek Harness 플러그인 패밀리 소속으로, `dsh-tender-extract`, `dsh-bid-qual-check`, `dsh-protest-deadline`과 함께 활용할 수 있습니다. 전체 목록은 [플러그인 카탈로그](docs/family.md)를 참조하세요.

## 개발 및 라이선스

로컬 전체 검증:

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
