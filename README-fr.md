# dsh-tender-matrix

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode PTC par défaut de `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Présentation

`dsh-tender-matrix` est un plugin DeepSeek Harness hors ligne et en lecture seule pour vérifier les matrices de notation d'évaluation d'offres. Via l'outil `tender_matrix` et un jeu de règles YAML versionné (`TM-001`–`TM-007`), il contrôle les en-têtes projet, les plafonds par critère, les sommes totales, les justifications de notation, l'unicité des numéros et les espaces réservés de modèle.

![Carte outil dsh-tender-matrix](docs/assets/dsh-tender-matrix-tool-card-2026-12-13.png)

> **Périmètre et limite juridique** : Toutes les règles livrées sont plafonnées à `warn`/`info`. Chaque appel d'offres définissant son propre barème, `TM-003` et `TM-004` ont `target: 0` (`skipped`) par défaut. `TM-002` contrôle `bidderA <= maxScore` par défaut. Le plugin ne vérifie que l'arithmétique et la complétude, jamais la décision du jury.

## Démarrage rapide

1. Installez le plugin :

```bash
dsh plugin --profile <name> add dsh-tender-matrix
```

### Premier essai après installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/TM-001-unsafe.json`)*

2. Exécutez le script d'exemple depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs --check
```

3. Sur `samples/quickstart/input/TM-001-unsafe.json`, la sortie attendue est `issueCount: 1` (`warn: 1`) et `skippedCount: 2` (`TM-003`, `TM-004`).

![Résultat du démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **En-tête et justification (`TM-001`, `TM-005`)** : Vérifie `project`, `method` et le champ `basis` pour chaque critère.
- **Plafonds et cohérence des totaux (`TM-002`, `TM-003`, `TM-004`)** : Vérifie que chaque note ne dépasse pas `maxScore` (`bidderA <= maxScore` par défaut) et additionne indépendamment les lignes dès que `target` est configuré.
- **Unicité et espaces réservés (`TM-006`, `TM-007`)** : Contrôle l'unicité des numéros de séquence et signale les espaces réservés dans `basis`.

## Fonctionnement

![Flux de travail dsh-tender-matrix](docs/assets/dsh-tender-matrix-flow-v5-light.svg)

1. Lit la matrice JSON via `file` ou `material` en ligne et charge le fichier YAML de règles.
2. Évalue les 7 règles ligne par ligne en consignant ligne, champ, écart arithmétique et référence de règle.
3. Retourne `issueCount`, `summary` (`error`/`warn`/`info`), `skippedCount` et la liste des écarts.

## Commandes, outils et interface

Enregistre un outil en lecture seule dans DeepSeek Harness, sans sous-commande CLI ni interface web :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `tender_matrix` | Audite la cohérence des plafonds/totaux et la complétude des justifications d'une matrice de notation | `file` ou `material` (un requis) ; optionnels `rulesFile`, `only` |

## Configuration

Personnalisez `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (`120000` par défaut) via `plugin.config`. Voir [Référence de configuration et règles](docs/configuration.md).

## Sécurité, permissions et limites connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`. Aucun appel réseau ni modification de fichier.
- **Aucun barème codé en dur** : `TM-003` et `TM-004` restent `skipped` tant que `target` n'est pas renseigné.
- **Colonne soumissionnaire unique par défaut** : `TM-002` contrôle `bidderA` ; dupliquez la règle pour `bidderB`, `bidderC`, etc.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (mode PTC par défaut de `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Configurer le total du projet** : Copiez `rules/tender-matrix.yaml`, définissez `target` sur `TM-003` et `TM-004` (ex. `100`) et passez le fichier via `rulesFile`.
- **Contrôler plusieurs soumissionnaires** : Dupliquez `TM-002` dans votre YAML en changeant `leftField` en `bidderB`, `bidderC`, etc.

## FAQ

**Pourquoi l'exemple renvoie-t-il `skippedCount: 2` ?**
`TM-003` et `TM-004` ont `target: 0` par défaut et sont explicitement ignorés jusqu'à configuration du barème du projet.

**Pourquoi `TM-004` ignore-t-il la colonne de total déclarée dans le tableau ?**
Additionner indépendamment chaque critère évite qu'une formule de somme erronée masque un écart arithmétique.

## Écosystème et interopérabilité

`dsh-tender-matrix` fait partie de la famille de plugins DeepSeek Harness de PerryLink et complète `dsh-tender-extract`, `dsh-bid-qual-check` et `dsh-protest-deadline`. Catalogue complet dans [Catalogue des plugins](docs/family.md).

## Développement et licence

Lancez la suite de vérification locale :

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).
