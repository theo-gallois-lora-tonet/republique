# Passation technique · Grande Refonte de République

Ce document permet à tout développeur ou session ultérieure de reprendre, auditer, tester et faire évoluer **République** après la Grande Refonte locale (`Republique-Antigravity-Refonte.md`), sans rompre la compatibilité des sauvegardes V1–V5 ni l’autonomie du fichier `dist/index.html`.

---

## 1. Lancement local & état de publication

- **Publication** : **aucun `git push` vers GitHub ni déploiement Vercel** n’a été exécuté pour cette refonte. Toutes les modifications résident localement sur `main` dans `/Users/theo/.gemini/antigravity/scratch/Republique-Antigravity`.
- **Lancement direct (hors-ligne, 0 dépendance)** :
  ```bash
  open /Users/theo/.gemini/antigravity/scratch/Republique-Antigravity/dist/index.html
  ```
- **Lancement via serveur HTTP local (recommandé pour tester les liens `?seed=...` et `localStorage`)** :
  ```bash
  cd /Users/theo/.gemini/antigravity/scratch/Republique-Antigravity
  python3 -m http.server 8080 --directory dist
  # Ouvrir http://127.0.0.1:8080/
  ```
- **Reconstruction du bundle autonome** :
  ```bash
  node build.mjs
  ```

---

## 2. Cartographie des modules (`src/`)

L’ordre de concaténation dans [`build.mjs`](../build.mjs) reste déterministe (aucun bundler externe, aucune dépendance npm d’exécution) :

| Fichier | Rôle principal |
| --- | --- |
| `src/data.js` | Constantes, 9 partis de base, 5 axes × 7 crans (`axisHelp`, exemple commun *voie ferrée* sur l’axe 5), 12 dilemmes `QUIZ_BANK`, formateur français unique (`fmt`, `signed`, `fmtInt`), `getPlayerRoleKey`, `getPlayerTitle`. |
| `src/content.js` & `src/content-v5.js` | 110 mesures en 13 domaines, recherche `searchPoliciesRanked()` (distinction direct/local vs national indirect, synonymes précis `Bréval`/`acier`/`hopital`). |
| `src/economy.js` | Macroéconomie, comptes trimestriels, refinancement, démographie consolidée (`voters` isolé des arrivées sans droit de vote), capacités de chantier. |
| `src/opinion.js` | Cohortes régionales, sondages, D’Hondt (seuil 4 % inclusif, 100 sièges). |
| `src/territories.js` & `src/stories.js` | 6 régions, 4 voisins (`severie_frontiere` rattaché au Val des Sources `region: 5`), 14 arcs multi-étapes, dossier Bréval unifié avec `forge1`, 10 familles locales multi-issues (dont *La déviation et le bois communal*). |
| `src/press.js` | Presse, relances auteur (ex. TVA amendée par le joueur), promesses traçables, L’Agora, `buildBotReactions`. |
| `src/portraits.js` & `src/figures.js` | 16 portraits joueur SVG + 23 personnalités persistantes, réseau des 22 personnalités. |
| `src/info-sheets.js` | Fiches pédagogiques `ⓘ` à 2 niveaux (dont `HELP.formats` / `DEEP_SHEETS.formats`). |
| `src/scandals.js` | Diplomatie frontalière (verrouillée par `roleCapability`), scandales à 5 issues avec vérité déterministe préexistante, pactes discrets sans achat mécanique `+10`. |
| `src/governance.js` | Conseil des 7 ministres (synchro stricte avec les portefeuilles de coalition), PLF (7 enveloppes), 5 corps intermédiaires (négociations concrètes `SOCIAL_NEGOTIATIONS_V6`), 4 traités bilatéraux, cabinet fantôme d’opposition. |
| **`src/refonte.js`** | **Cœur de la Grande Refonte** : `initV6`/`ensureV6`, `roleCapability`, `voteMath`, `detectBudgetConflict`, `getCommitmentRegistry`, `budgetStrategyCmd` (5 voies), `withdrawnBillActionCmd`, `petitionV6Cmd`, `neighborInfluenceCmd`, `primeChoiceCmd`, `hundredDaysStepCmd`, `tickV6Quarter`, `CHALLENGES_V6`, `EXTRA_PARTIES_V6` (`LP`, `CM`). |
| `src/game.js` | Création de partie (défis, paysage 11 partis, limite 80 car. sur noms longs), exécution des commandes, `invariant()`, `pack`/`unpack`, migration V1–V5 idempotente. |
| `src/legacy-v1.js` | **STRICTEMENT INTACT** (`git diff origin/main -- src/legacy-v1.js` vide) — rejeu bit-à-bit des sauvegardes V1 uniquement. |
| `src/audio.js`, `src/hemicycle.js`, `src/atlas.js` | Web Audio synthétisé, Hémicycle SVG, Atlas gravé 4 groupes + coude-à-coude vs égalité + mini-plan SVG *Déviation*. |
| `src/press-studio.js`, `src/drama.js`, `src/chronicle.js`, `src/share.js` | Médias en 3 temps, Grand Débat TV en 3 phases (anti-spam `facts` ×3), Soirée électorale 20h00 en 3 temps, Livre d’Histoire en 3 scènes datées, carte PNG 1200×630. |
| `src/interface.js`, `src/strategy.js`, `src/screens.js`, `src/browser.js`, `src/style.css` | DA Palais d’Astrée, Bureau éditorial interactif, Création 3 étapes, Coalition 3 étapes A/B, Lois en 3 vues + comparateur 3 textes + verrou financement, PLF 4 colonnes, `Carrière → Engagements`, liens `?seed=...`. |

---

## 3. Contrats critiques de `src/refonte.js`

- **Stockage d’état** : tous les champs de la refonte sont isolés dans `s.v6` et migrés de manière idempotente par `ensureV6(s)` (version de sauvegarde conservée à `version: 3` pour rester 100 % compatible avec V2–V5).
- **Contrôle des droits (`roleCapability(s, cap)`)** : retourne `{ok, why}`. Toute nouvelle commande d’État doit vérifier `roleCapability` dans le moteur **et** masquer/expliquer l’action dans l’interface.
- **Engagement & transparence** : `getCommitmentRegistry(s)` n’inclut `s.gov.pledges` que lorsque `inPower(s)` est vrai ; les promesses électorales, pétitions, clauses budgétaires, déclarations presse explicites et textes retirés y sont agrégés avec distinction `moyen` vs `résultat`.
- **Budget & PLF** : `s.v5.plfEnvelopes` représente le brouillon du prochain vote ; `s.v6.enactedEnvelopes` représente les crédits réellement en vigueur (mis à jour uniquement lors d’une adoption budgétaire).

---

## 4. Suite de tests et commandes de validation

Exécuter dans cet ordre après toute modification :

```bash
node build.mjs
node tests/check-v2.mjs          # 30 tests moteur + compatibilité 6 JSON V1 + bundle autonome
node tests/views-v2.mjs          # 836 rendus HTML + XSS + vérification de tous les data-a
node tests/acceptation-24.mjs    # 24 tests d’acceptation du cahier des charges
node tests/simulate-200.mjs      # 200 parties (10 graines × 5 formats × 4 difficultés) + Défis + 11 partis + latences
```

Vérification d’intégrité V1 :
```bash
git diff origin/main -- src/legacy-v1.js
find passation/reference-v1 -type f | sort | xargs shasum -a 256
```

---

## 5. Trois départs reproductibles de référence

1. **Conflit budgétaire de coalition (Palais d’Astrée)** : `?seed=204826334&party=BC&mode=2&diff=standard`
2. **Mouvement hors Assemblée (0 siège, Sévérie, pétitions)** : `?seed=4183174079&mode=4&diff=standard&region=0`
3. **Campagne Express, Bréval, Médias & Soirée électorale** : `?seed=2770510675&party=PC&mode=1&diff=standard&scenario=0`
