# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo PTC por defecto de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local sin conexión y de solo lectura

## Descripción general

`dsh-tender-matrix` es un plugin de DeepSeek Harness sin conexión y de solo lectura para auditar matrices de puntuación de evaluación de ofertas. Mediante la herramienta `tender_matrix` y un paquete de reglas YAML versionado (`TM-001`–`TM-007`), verifica encabezados del proyecto, topes por criterio, sumas de puntuaciones, justificaciones, unicidad de secuencias y marcadores de plantilla, reportando solo diferencias sin emitir el veredicto del comité.

![Tarjeta de herramienta dsh-tender-matrix](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Alcance y límite legal**: Todas las reglas integradas tienen severidad máxima `warn`/`info`. Como cada pliego define su propia escala total, `TM-003` y `TM-004` vienen con `target: 0` (`skipped`). `TM-002` comprueba `bidderA <= maxScore` por defecto. El plugin solo revisa aritmética e integridad; nunca juzga la equidad ni quién debe ganar.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### Primera prueba tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/TM-001-unsafe.json`)*

2. Ejecuta el script de muestra desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Sobre `samples/quickstart/input/TM-001-unsafe.json`, el resultado esperado es `issueCount: 1` (`warn: 1`) y `skippedCount: 2` (`TM-003`, `TM-004`).

![Resultado de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **Encabezado y justificación (`TM-001`, `TM-005`)**: Verifica `project`, `method` y la base de puntuación (`basis`) en cada fila.
- **Topes y consistencia de totales (`TM-002`, `TM-003`, `TM-004`)**: Confirma que cada puntuación no exceda `maxScore` (`bidderA <= maxScore` por defecto) y, al configurar `target`, suma de forma independiente `maxScore` y las puntuaciones del licitador.
- **Unicidad y marcadores (`TM-006`, `TM-007`)**: Verifica números de secuencia únicos y detecta marcadores de plantilla en `basis`.

## Cómo funciona

![Flujo de trabajo dsh-tender-matrix](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Recibe una matriz JSON mediante `file` o `material` en línea y carga el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila registrando línea, campo, delta aritmético y referencia de regla.
3. Devuelve `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` y hallazgos detallados.

## Comandos, herramientas e interfaz

Registra una herramienta de solo lectura en DeepSeek Harness, sin subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `tender_matrix` | Audita consistencia de topes/totales y completitud de justificaciones en matrices de puntuación | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (por defecto `120000`) mediante `plugin.config`. Consulta [Referencia de configuración y reglas](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Sin llamadas de red ni modificación de archivos.
- **Sin escala total fija**: `TM-003` y `TM-004` permanecen `skipped` hasta definir `target`.
- **Columna única por defecto**: `TM-002` revisa `bidderA`; añade reglas personalizadas para `bidderB`, `bidderC`, etc.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (modo PTC por defecto de `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Configurar puntuación máxima del proyecto**: Copia `rules/tender-matrix.yaml`, ajusta `target` en `TM-003` y `TM-004` (p. ej. `100`) y pásalo vía `rulesFile`.
- **Auditar múltiples licitadores**: Duplica `TM-002` en tu YAML cambiando `leftField` a `bidderB`, `bidderC`, etc.

## FAQ

**¿Por qué la muestra reporta `skippedCount: 2`?**
Tanto `TM-003` como `TM-004` usan `target: 0` por defecto y se omiten explícitamente hasta configurar la escala total del pliego.

**¿Por qué `TM-004` no confía en la columna de total de la tabla?**
Sumar cada fila de forma independiente evita que fórmulas rotas en la fila de total oculten errores aritméticos.

## Ecosistema e interoperabilidad

`dsh-tender-matrix` pertenece a la familia de plugins DeepSeek Harness de PerryLink y se combina con `dsh-tender-extract`, `dsh-bid-qual-check` y `dsh-protest-deadline`. Consulta el catálogo en [Catálogo de plugins](docs/family.md).

## Desarrollo y licencia

Ejecuta la verificación local completa:

```bash
pnpm run check
```

Publicado bajo licencia [Apache-2.0](LICENSE).
