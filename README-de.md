# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den Standard-PTC-Modus von `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales schreibgeschütztes Offline-Plugin

## Überblick

`dsh-tender-matrix` ist ein schreibgeschütztes Offline-Plugin für DeepSeek Harness zur Prüfung von Angebots-Bewertungsmatrizen. Über das Tool `tender_matrix` und ein versioniertes YAML-Regelwerk (`TM-001`–`TM-007`) prüft es Projekt-Kopfdaten, Punkt-Obergrenzen je Kriterium, Gesamtsummen, Bewertungsbegründungen, eindeutige Laufnummern und Vorlagenplatzhalter – rein rechnerisch und ohne Vergabeentscheidung.

![dsh-tender-matrix Tool-Karte](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Prüfumfang & rechtliche Abgrenzung**: Alle mitgelieferten Regeln sind auf `warn`/`info` gedeckelt. Da Punkteskalen projektspezifisch sind, stehen `TM-003` und `TM-004` standardmäßig auf `target: 0` (`skipped`). `TM-002` prüft standardmäßig `bidderA <= maxScore`. Es erfolgt ausschließlich eine Rechen- und Vollständigkeitsprüfung.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### Erster Test nach der Installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/TM-001-unsafe.json`)*

2. Beispielskript im Repository-Stammverzeichnis ausführen:

```bash
node samples/quickstart/run.mjs --check
```

3. Für `samples/quickstart/input/TM-001-unsafe.json` lautet das erwartete Ergebnis `issueCount: 1` (`warn: 1`) und `skippedCount: 2` (`TM-003`, `TM-004`).

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Kopfdaten & Bewertungsbegründung (`TM-001`, `TM-005`)**: Prüft `project`, `method` sowie `basis` je Bewertungskriterium.
- **Obergrenzen & Summenkonsistenz (`TM-002`, `TM-003`, `TM-004`)**: Prüft Einzelpunkte gegen `maxScore` (`bidderA <= maxScore` standardmäßig) und summiert bei gesetztem `target` unabhängig `maxScore` sowie Bieterpunkte.
- **Eindeutigkeit & Platzhalterschutz (`TM-006`, `TM-007`)**: Prüft eindeutige Kriteriennummern und erkennt Platzhalter in `basis`.

## Funktionsweise

![dsh-tender-matrix Ablaufdiagramm](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Liest eine JSON-Bewertungsmatrix über `file` oder Inline-`material` sowie das YAML-Regelwerk.
2. Wertet alle 7 Regeln zeilenweise aus und protokolliert Zeile, Feld, Rechendifferenz und Regelreferenz.
3. Liefert `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` und Einzelfunde.

## Befehle, Tools & Oberfläche

Registriert ein schreibgeschütztes Tool in DeepSeek Harness (keine CLI-Unterbefehle oder Web-UI):

| Tool | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `tender_matrix` | Prüft Obergrenzen, Summenkonsistenz und Begründungsvollständigkeit in Bewertungsmatrizen | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Über `plugin.config` lassen sich `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`) anpassen. Details siehe [Konfigurations- und Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []`. Keine Netzwerkaufrufe oder Dateiänderungen.
- **Keine feste Punkteskala**: `TM-003` und `TM-004` bleiben `skipped`, bis `target` gesetzt wird.
- **Einzelbieter-Standardspalte**: `TM-002` prüft `bidderA`; weitere Bieter (`bidderB`, `bidderC`) werden über eigene Regeln ergänzt.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (Standard-PTC-Modus ab `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Projekt-Gesamtpunktzahl setzen**: `rules/tender-matrix.yaml` kopieren, `target` in `TM-003`/`TM-004` (z. B. `100`) eintragen und per `rulesFile` laden.
- **Mehrere Bieter prüfen**: `TM-002` im eigenen YAML duplizieren und `leftField` auf `bidderB`, `bidderC` usw. setzen.

## FAQ

**Warum zeigt der Beispielaufruf `skippedCount: 2`?**
`TM-003` und `TM-004` haben standardmäßig `target: 0` und werden explizit übersprungen, bis die Projektskala festgelegt ist.

**Warum verlässt sich `TM-004` nicht auf die Summenspalte der Tabelle?**
Durch unabhängiges Aufsummieren jeder Zeile verhindern wir, dass fehlerhafte Tabellenformeln Rechendifferenzen verdecken.

## Ökosystem & Interoperabilität

`dsh-tender-matrix` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und ergänzt `dsh-tender-extract`, `dsh-bid-qual-check` sowie `dsh-protest-deadline`. Vollständige Übersicht im [Plugin-Katalog](docs/family.md).

## Entwicklung & Lizenz

Lokale Vollprüfung ausführen:

```bash
pnpm run check
```

Veröffentlicht unter der [Apache-2.0](LICENSE)-Lizenz.
