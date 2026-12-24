# dsh-tender-matrix

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **7,364** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-matrix); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-tender-matrix` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de matrizes de pontuação de licitações. Por meio da ferramenta `tender_matrix`, valida cabeçalhos de projeto, tetos por item, totais de pontuação, campos de justificativa, unicidade de sequência de critérios e marcadores de modelo contra um conjunto YAML versionado.

![dsh-tender-matrix tool card](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Aviso de escopo de pontuação e limite legal**: Este plugin referencia a Lei de Licitações da República Popular da China (Emenda de 2017), com todas as regras limitadas a `warn` ou `info`. Como as escalas totais (100, 120 ou ponderadas) variam por edital, não há total alvo embutido: `TM-003` e `TM-004` usam `target: 0` (`skipped`) por padrão. `TM-002` verifica `bidderA <= maxScore` por padrão. Este plugin realiza apenas verificações aritméticas e de completude.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Com `samples/quickstart/input/TM-001-unsafe.json`, a saída esperada reporta `issueCount: 1` (`warn: 1`) e `skippedCount: 2` (`TM-003`, `TM-004`).

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **Validação de cabeçalho e base de pontuação (`TM-001`, `TM-005`)**: Confirma que o cabeçalho declara `project` e `method`, e que cada critério registra um `basis`.
- **Consistência de tetos e totais (`TM-002`, `TM-003`, `TM-004`)**: Verifica que pontuações individuais não ultrapassem `maxScore` (padrão `bidderA <= maxScore`); com `target` configurado, valida a soma de `maxScore` e a soma das notas dos licitantes (`TM-004` soma linhas individualmente sem confiar em uma coluna de total).
- **Unicidade de sequência e marcadores (`TM-006`, `TM-007`)**: Confere números de sequência únicos e detecta marcadores de modelo em `basis`.

## Como funciona

![dsh-tender-matrix workflow](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Aceita matriz JSON via `file` ou `material` embutido, junto ao arquivo YAML de regras.
2. Avalia as 7 regras linha por linha, registrando localizações, campos, deltas aritméticos e referências.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `tender_matrix` | Audita matrizes de pontuação de licitações quanto à consistência de tetos/totais e completude de critérios | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Tudo roda localmente em memória sem rede ou gravações.
- **Sem escala de pontuação embutida**: `TM-003` e `TM-004` vêm com `target: 0` (`skipped`) até serem configurados para o edital.
- **Coluna padrão de licitante único**: `TM-002` verifica `bidderA` por padrão; para múltiplos licitantes, adicione regras ou sobrescreva `leftField` (`bidderB`, `bidderC`, etc.).

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Configurar pontuação total do projeto**: Copie `rules/tender-matrix.yaml`, defina `target` em `TM-003` e `TM-004` (ex. `100`) e aponte via `rulesFile`.
- **Auditar múltiplas colunas de licitantes**: Duplique `TM-002` no YAML personalizado com `leftField` como `bidderB`, `bidderC`, etc.

## Perguntas frequentes

**Por que a amostra reporta `skippedCount: 2`?**  
Tanto `TM-003` (soma de tetos) quanto `TM-004` (soma das notas) têm `target: 0` por padrão e são ignorados explicitamente até que a escala do edital seja informada.

**Por que `TM-004` ignora uma coluna de total autodeclarada?**  
Somar cada linha de forma independente evita que fórmulas quebradas na planilha mascarem divergências aritméticas.

## Ecossistema e interoperabilidade

`dsh-tender-matrix` pertence à família PerryLink e combina com `dsh-tender-extract`, `dsh-bid-qual-check` e `dsh-protest-deadline`. Veja o catálogo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
