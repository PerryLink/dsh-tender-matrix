# dsh-tender-matrix

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **7,364** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-tender-matrix); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-tender-matrix` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a comprobar matrices de puntuación de evaluación de ofertas. A través de la herramienta `tender_matrix`, valida cabeceras de proyecto, topes de puntuación por elemento, totales de puntuación, campos de justificación, unicidad de secuencia de criterios y marcadores de plantilla frente a un conjunto de reglas YAML versionado.

![dsh-tender-matrix tool card](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Aviso de alcance de puntuación y límite legal**: Este plugin hace referencia a la Ley de Licitaciones de la República Popular China (Enmienda de 2017), con todas las reglas limitadas a `warn` o `info`. Dado que las escalas totales (100, 120 o ponderadas) se definen por pliego, no incluye un total objetivo integrado: `TM-003` y `TM-004` usan `target: 0` (`skipped`) por defecto. `TM-002` comprueba `bidderA <= maxScore` por defecto. Este plugin realiza únicamente comprobaciones aritméticas y de integridad.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs --check
```

3. Con `samples/quickstart/input/TM-001-unsafe.json`, la salida esperada reporta `issueCount: 1` (`warn: 1`) y `skippedCount: 2` (`TM-003`, `TM-004`).

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **Validación de cabecera y base de puntuación (`TM-001`, `TM-005`)**: Verifica que la cabecera declare `project` y `method`, y que cada criterio registre un `basis`.
- **Coherencia de topes y totales (`TM-002`, `TM-003`, `TM-004`)**: Confirma que las puntuaciones individuales no superen `maxScore` (por defecto `bidderA <= maxScore`); cuando se configura `target`, verifica la suma de `maxScore` y la suma de puntuaciones de licitadores (`TM-004` suma filas individualmente sin confiar en una columna de total autodeclarada).
- **Unicidad de secuencia y marcadores (`TM-006`, `TM-007`)**: Comprueba que los números de secuencia de los criterios sean únicos y detecta marcadores de plantilla en `basis`.

## Cómo funciona

![dsh-tender-matrix workflow](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Acepta una matriz de puntuación JSON mediante ruta `file` o `material` en línea junto con el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila, registrando ubicaciones, campos, deltas aritméticos y referencias.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no proporciona subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `tender_matrix` | Audita matrices de puntuación de evaluación de ofertas para coherencia de topes/totales e integridad de criterios | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta localmente en memoria sin red ni escritura de archivos.
- **Sin escala de puntuación integrada**: `TM-003` y `TM-004` vienen con `target: 0` (`skipped`) hasta configurarse según el pliego.
- **Columna predeterminada de un solo licitador**: `TM-002` comprueba `bidderA` de forma predeterminada; para varios licitadores añade reglas o sobrescribe `leftField` (`bidderB`, `bidderC`, etc.).

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Configurar puntuación total del proyecto**: Copia `rules/tender-matrix.yaml`, define `target` en `TM-003` y `TM-004` (ej. `100`) y pasa el archivo en `rulesFile`.
- **Auditar múltiples columnas de licitadores**: Duplica `TM-002` en tu YAML personalizado configurando `leftField` como `bidderB`, `bidderC`, etc.

## Preguntas frecuentes

**¿Por qué la muestra reporta `skippedCount: 2`?**  
Tanto `TM-003` (suma de topes) como `TM-004` (suma de puntuaciones) tienen `target: 0` por defecto, por lo que se omiten explícitamente hasta indicar la escala del pliego.

**¿Por qué `TM-004` ignora una columna de total autodeclarada?**  
Sumar independientemente cada fila evita que fórmulas rotas en una hoja de cálculo oculten discrepancias aritméticas.

## Ecosistema e interoperabilidad

`dsh-tender-matrix` pertenece a la familia PerryLink y se combina con `dsh-tender-extract`, `dsh-bid-qual-check` y `dsh-protest-deadline`. Consulta el catálogo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local de verificación completa:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
