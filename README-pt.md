# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo PTC padrão de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline e somente leitura

## Visão geral

`dsh-tender-matrix` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de matrizes de pontuação de propostas. Por meio da ferramenta `tender_matrix` e de regras YAML versionadas (`TM-001`–`TM-007`), valida cabeçalhos de projeto, tetos por critério, somas totais, justificativas de pontuação, unicidade de sequência e placeholders de modelo.

![Cartão de ferramenta dsh-tender-matrix](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Escopo e limite legal**: Todas as regras integradas têm severidade máxima `warn`/`info`. Como cada edital define sua própria escala de pontos, `TM-003` e `TM-004` vêm com `target: 0` (`skipped`). `TM-002` verifica `bidderA <= maxScore` por padrão. O plugin realiza apenas conferência aritmética e de completude, nunca o veredicto da comissão.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### Primeiro teste após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/TM-001-unsafe.json`)*

2. Execute o script de amostra na raiz do repositório:

```bash
node samples/quickstart/run.mjs --check
```

3. Para `samples/quickstart/input/TM-001-unsafe.json`, a saída esperada é `issueCount: 1` (`warn: 1`) e `skippedCount: 2` (`TM-003`, `TM-004`).

![Resultado do início rápido](docs/assets/quickstart.png)

## Principais recursos

- **Cabeçalho e justificativa (`TM-001`, `TM-005`)**: Verifica `project`, `method` e o campo `basis` em cada critério.
- **Tetos e consistência de totais (`TM-002`, `TM-003`, `TM-004`)**: Confirma que notas individuais não ultrapassam `maxScore` (`bidderA <= maxScore` por padrão) e, ao configurar `target`, soma independentemente `maxScore` e as notas do licitante.
- **Unicidade e placeholders (`TM-006`, `TM-007`)**: Verifica números de sequência únicos e detecta placeholders residuais em `basis`.

## Como funciona

![Fluxo de trabalho dsh-tender-matrix](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Recebe a matriz JSON via `file` ou `material` inline e carrega o arquivo YAML de regras.
2. Avalia as 7 regras linha a linha, registrando linha, campo, diferença aritmética e referência da regra.
3. Retorna `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` e achados estruturados.

## Comandos, ferramentas e interface

Registra uma ferramenta somente leitura no DeepSeek Harness, sem subcomandos CLI nem interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `tender_matrix` | Audita consistência de tetos/totais e completude de justificativas em matrizes de pontuação | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`) via `plugin.config`. Veja [Referência de configuração e regras](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Sem chamadas de rede ou alteração de arquivos.
- **Sem escala fixa**: `TM-003` e `TM-004` ficam `skipped` até que `target` seja definido.
- **Coluna única padrão**: `TM-002` verifica `bidderA`; adicione regras customizadas para `bidderB`, `bidderC`, etc.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC padrão de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Configurar pontuação total**: Copie `rules/tender-matrix.yaml`, defina `target` em `TM-003` e `TM-004` (ex.: `100`) e passe via `rulesFile`.
- **Auditar vários licitantes**: Duplique `TM-002` no YAML personalizado com `leftField` definido como `bidderB`, `bidderC`, etc.

## FAQ

**Por que a amostra informa `skippedCount: 2`?**
`TM-003` e `TM-004` vêm com `target: 0` por padrão e são ignorados explicitamente até você configurar a pontuação total do edital.

**Por que `TM-004` não confia na coluna de total da planilha?**
Somar cada linha de forma independente impede que fórmulas quebradas na linha de total mascarem divergências aritméticas.

## Ecossistema e interoperabilidade

`dsh-tender-matrix` integra a família de plugins DeepSeek Harness da PerryLink e atua junto a `dsh-tender-extract`, `dsh-bid-qual-check` e `dsh-protest-deadline`. Veja o catálogo em [Catálogo de plugins](docs/family.md).

## Desenvolvimento e licença

Execute a verificação local completa:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
