# Bilan de vérification · République (Passe UX locale)

Ce bilan documente la **Passe UX, lisibilité, fluidité et qualité visuelle** (strictement interface et confort, **0 modification du moteur, de l’IA, des règles, des données ni du format de sauvegarde**), testée localement dans Node et Google Chrome headless sans aucune publication GitHub/Vercel.

## 000. Synthèse des preuves · Passe UX (locale, avant publication)

| Contrôle | Méthode | Résultat mesuré |
| --- | --- | --- |
| **Parité moteur / IA / données / V1** | `git diff origin/main` sur les 21 modules moteur + `shasum -a 256` | **0 ligne modifiée** dans les 21 modules moteur · **10/10 SHA-256** de `passation/reference-v1/` intacts · **196/196 commandes** `browser.js` conservées (+3 aides UX) · **0 mutation métier** sur 14 navigations/lectures |
| **Recette UX 30 cas obligatoires (Chrome réel)** | `node tests/ux-recette-30.mjs` | **30 / 30 réussis** · **0 erreur console** · **0 débordement** sur **11 viewports** (`320×640` à `1440×900` + `844×390` paysage) + **zoom 200 %** + `prefers-reduced-motion` |
| **Latences UI mesurées (Chrome headless rAF, 10 cycles)** | `performance.now()` dans Chrome sur `dist/index.html` | Recherche locale : **28,6 ms** médiane (**32,6 ms** max, seuil `< 100 ms`) · Modale locale : **29,1 ms** médiane (**36,6 ms** max, seuil `< 100 ms`) · Transition de vue : **28,5 ms** médiane (**29,4 ms** max, seuil `< 250 ms`) |
| **Moteur V1–V6, Rendus, Acceptation 24 & 200 simulations** | `check-v2.mjs`, `views-v2.mjs`, `acceptation-24.mjs`, `simulate-200.mjs` | **30/30** moteur · **836/836** rendus dynamiques · **24/24** acceptation · **200/200** simulations (**2 544 trimestres**, **0 échec**, chiffres strictement identiques à `origin/main`) |
| **Autonomie du livrable** | `node build.mjs` | `dist/index.html` autonome (**1 997 Ko**, 0 dépendance réseau à l’exécution) |

### Mesures géométriques réelles AVANT / APRÈS (même partie `seed 139`, T4 2028, UC 11 sièges, Chrome `1363×936` & mobile `390×844`)

| Parcours & repère mesuré | Avant (`8373e82`) | Après (Passe UX) | Constat |
| --- | ---: | ---: | --- |
| **Format (Étape 1)** · hauteur / bouton `Standard` | `1 852 px` / `1 611 px` (hors écran) | **`936 px`** / **`276 px`** | Zéro scroll ; difficulté visible immédiatement |
| **Parti (Étape 2)** · bouton `Garder cette ligne et jouer` | `1 193 px` (hors écran) | **`606 px`** | Accès programme (`546 px`) et lancement direct sans scroller |
| **Programme (Étape 3)** · boutons de lancement concurrents | 2 boutons (`2 149 px`) | **1 bouton unique (`936 px`)** | Zéro concurrence entre deux CTA |
| **Bureau (`1363×936`)** · écart titre `Montclair` → `Voir le projet` | `626 px` (`110 → 736 px`) | **`170 px`** (`191 → 361 px`) | Même zone visuelle, cible `< 250 px` tenue |
| **Bureau (`390×844` mobile)** · position `Voir le projet` | `1 137 px` (hors écran) | **`435 px`** (`0 px` overflow) | Dossier et action principale visibles au premier écran |
| **Bureau** · faux `Expire ce trimestre` sur engagements futurs | Présent (`true`) | **Supprimé (`false`)** | Échéance datée + propriétaire de coalition + `ⓘ` |
| **Montclair** · 5 options à égalité visuelle / bas 5e option | Inégales (`primary` vs `soft`) / `1 214 px` | **Égales (`.uxOptionBtn`) / `783 px`** | 5 choix complets visibles sans scroll, plan SVG sans collision |
| **Mesures (`Explorer`)** · 1er bouton `Étudier` | `1 020 px` (hors écran) | **`505–562 px`** | 1er résultat exploitable dès le premier écran |
| **Simulation (`Équipes hospitalières`)** · scroll / `Déposer` | `1 185 px` / `1 167 px` (hors écran) | **`651 px` (0 scroll) / `545 px`** | Coûts, règle complète, projection et dépôt visibles sans scroll |
| **Atlas (`1363×936`)** · contrôles `< 44 px` | 7 boutons | **`0` bouton** | Tous les contrôles tactiles ≥ 44 px |
| **Le Courrier d’Astrée** · hauteur / 1er titre Une | `3 282 px` / `542 px` | **`1 521 px` / `419 px`** | Têtière en tête, dépêches en accordéons propres |
| **Carrière** · doublon titre `Atelier du programme` | `2` | **`0`** (`Programme du parti`) | Bouton `Enregistrer le slogan (0 PA)` nommé par périmètre |

### Anomalies moteur/données isolées (NON modifiées dans cette passe UX)
1. **Écart de coût catalogue vs simulation (`3,0 Md C/an` vs `3,03–3,18 Md C/an`)** : le catalogue affiche le coût de base (`p.cost`), tandis que `terms()` dans le moteur indexe les montants sur `s.m.gdp / 500`. L’interface affiche désormais une précision explicite dans la modale de simulation (« Base catalogue X Md C indexée sur le PIB actuel ») sans toucher `terms()`.
2. **Rejeu inter-moteurs JS sur une sauvegarde fondateur (`mode: 4, founder: true`, graine 77 sans `custom`)** : constaté de façon identique sur `origin/main` (avant la passe UX), un export de 73 commandes généré dans Node v20 peut rejeter le rejeu `unpack()` dans Chrome headless avec `Ordre périmé`, alors qu’il se recharge dans Node et que les sauvegardes générées/rechargées dans Chrome ou en formats standards (`mode: 1/2`) passent dans les deux environnements. À investiguer dans une passe moteur dédiée (`src/game.js`).
3. **Temps de rejeu `unpack()` sur des sauvegardes longues (12–16 trimestres)** : la sauvegarde étant stockée comme journal de commandes rejoué depuis le tour 0 dans `src/game.js`, le chargement initial d’une partie tardive prend ~3–4 s de calcul moteur (distinct des transitions UI mesurées à 27–37 ms).

### Protocole d’essai humain à froid recommandé (Section 10 · aucun testeur sollicité)
1. *« Vous souhaitez jouer un mandat en Difficile avec un programme personnalisé. Montrez ce que vous avez choisi avant de commencer. »*
2. *« Vous revenez après trois jours. Qui gouverne ? Quel dossier vous concerne ? Ouvrez-le sans dépenser de point. »*
3. *« Trouvez une mesure pour les hôpitaux. Dites ce que vous payez maintenant, ce que le pays paierait sur un an et ce qui reste à voter. Revenez à votre recherche. »*
4. *« Consultez la région de Montclair puis expliquez quelle autorité décide et ce qui distingue les deux tracés. Retrouvez votre Bureau. »*

### Limites assumées
- Tests conduits sur **Chrome headless (macOS)** en émulation pour les viewports mobiles/tablettes (non vérifié sur Safari iOS, Firefox, ni smartphone physique).
- Synthèse Web Audio vérifiée côté commandes/états (`aria-pressed`, 0 exception), sans écoute physique.

---

## 00. Synthèse des preuves · Grande Refonte (V6 · conservée sur `origin/main` · `8373e82`)

| Contrôle | Méthode | Résultat mesuré |
| --- | --- | --- |
| **Moteur V1–V6 & compatibilité V1** | `node tests/check-v2.mjs` | **30/30 passés** (dont migration des 6 sauvegardes JSON V1) |
| **24 tests d’acceptation du cahier des charges** | `node tests/acceptation-24.mjs` | **24/24 passés** (création, 5 axes × 7 crans, rôles, 0 siège Sévérie, pétitions, coalition 58 & conflit UC, majorités 40/38/22 & 50/51 & 66/67, PLF 4 colonnes, retrait transparent Chèque, 4 voies budgétaires, recherche Bréval < 150 ms, verrou financement, relance TVA auteur, Débat TV anti-spam `facts` ×3, coude-à-coude Atlas, unification Bréval, démographie/électeurs, scission sans doublon, D’Hondt 4 %, reprise JSON 5 phases, 0 PA sans impasse, accessibilité, 11 partis + noms longs, déterminisme 16 trim.) |
| **Rendus HTML & commandes `data-a`** | `node tests/views-v2.mjs` | **836 rendus contrôlés** · 0 `NaN`/`undefined`/XSS · 100 % `data-a` présents dans `src/browser.js` |
| **Campagne 200+ simulations d’équilibre** | `node tests/simulate-200.mjs` | **200 parties** (10 graines × 5 formats × 4 difficultés = **2 544 trimestres**, **0 échec**, 104 gouvernements formés, 607 budgets adoptés, 5 trimestres provisoires) + **12/12 Défis** + **8/8 Paysage élargi 11 partis** + Percée **10/10 actif vs 0/10 passif** |
| **Temps mesurés (moteur & DOM Chrome)** | `performance.now()` | Recherche `'Bréval'` : **1,26 ms** moy. (`1,73 ms` max) en moteur, **11,1 ms** en saisie DOM Chrome (seuil `< 150 ms`) · Rendu : **0,82 ms** moy. · Trimestre : **1,01 ms** moy. |
| **Inspection Chrome E2E (6 viewports + zoom 200 %)** | Chrome headless via CDP sur `dist/index.html` servi localement (`127.0.0.1`) | **`1440×900`, `1348×936`, `1280×720`, `768×1024`, `390×844`, `360×800`** : **0 px de débordement** sur les 14 écrans et en zoom 200 %, **0 exception JS**, **0 requête externe**, cibles dock mobile **50 px** (`>= 44 px`), 2 passes d’inspection visuelle (7 défauts repérés sur captures et corrigés avant re-capture) |
| **Intégrité V1 & autonomie du bundle** | `git diff` + `shasum -a 256` | `src/legacy-v1.js` : **0 ligne modifiée** · `passation/reference-v1/` : **10/10 SHA-256 intacts** · `dist/index.html` : **1 958 Ko** autonome |

### Tableau d’audit des défauts reproduits et corrigés (V5 → Refonte locale)

| Défaut audité (V5 en ligne) | Statut | Correction & preuve |
| --- | --- | --- |
| 0 siège (Percée `4183174079`) pouvait ratifier un traité avec Sévérie | **Reproduit → Corrigé** | `roleCapability()` bloque `treaty` et `diploAct` côté moteur + UI (0 PA débité) ; 3 actions d’influence proposées (`acceptation-24.mjs` #04 + capture Chrome `after-v6-atlas-severie-1348.png`) |
| Sévérie rattachée aux Plaines centrales au lieu du Val des Sources | **Reproduit → Corrigé** | `NEIGHBOR_EVENTS.severie_frontiere.region = 5` (`acceptation-24.mjs` #04) |
| Doublon de pétition citoyenne récompensé à l’identique | **Reproduit → Corrigé** | Pétitions suivies (`cause`, `region`, `target`, `relay`, `deliver`), doublon refusé sans gain, survit au JSON (`acceptation-24.mjs` #05 + Chrome) |
| Cabinet monochrome `BC` sur une coalition à 4 partis (`204826334`) | **Reproduit → Corrigé** | `syncCabinetMinisters` corrigé (boucle mutante fixée), les 7 ministres reflètent `BC / UC / AP / EC` (`acceptation-24.mjs` #06) |
| Conflit budgétaire de coalition peu jouable / retrait silencieux du Chèque | **Reproduit → Corrigé** | Bureau éditorial Palais d’Astrée avec 5 options radio, hémicycle 100 sièges live (`40/0/60 → 40/22/38`) et encadré transparent post-rejet avec 3 suites (`acceptation-24.mjs` #06, #09, #10 + Chrome) |
| Brouillon PLF fuyant dans les comptes après rejet budgétaire | **Reproduit → Corrigé** | `enactedEnvelopes` séparé de `plfEnvelopes` + tableau PLF 4 colonnes (`acceptation-24.mjs` #08 + capture `after-v6-plf-1348.png`) |
| Recherche `'Bréval'` renvoyant 69–72 lois nationales génériques | **Reproduit → Corrigé** | `searchPoliciesRanked()` sépare direct et indirect replié : **8 résultats directs** en **11,1 ms** DOM (`acceptation-24.mjs` #11 + capture `after-v6-lois-breval-1348.png`) |
| `ⓘ` des formats en étape 1 ouvrant l’aide des axes | **Reproduit → Corrigé** | `HELP.formats` / `DEEP_SHEETS.formats` câblés sur `info formats` (`acceptation-24.mjs` #01 + Chrome) |
| Grand Débat TV : spam `facts` ×3 gagnant, double libellé `1 PA`, rejeu | **Reproduit → Corrigé** | 3 phases (Préparation/Direct/Après-direct), pénalité anti-répétition, débit unique `1 PA · 0,50 M C`, zéro rejeu (`acceptation-24.mjs` #14) |
| Relance TVA ne reconnaissant pas le joueur auteur + promesse fabriquée | **Reproduit → Corrigé** | Détection de l’auteur de la TVA amendée, 4 réponses concrètes, réponse prudente sans promesse fabriquée (`acceptation-24.mjs` #13) |
| `53/26/21` qualifié de scrutin serré ; `14,2 vs 14,1` affiché `Égalité` | **Reproduit → Corrigé** | `voteMath()` exact (`tight: false` à 27 voix d’écart) et distinction `Égalité exacte` vs `Au coude-à-coude (< 0,5 pt)` (`acceptation-24.mjs` #07, #15) |
| Engagements de coalition du gouvernement bot affichés dans le registre d’un joueur 0 siège | **Repéré en inspection Chrome → Corrigé** | `getCommitmentRegistry` filtre `s.gov.pledges` sur `inPower(s)` (`after-v6-engagements-1348.png` vérifiée) |
| Chevauchement des filtres de l’Atlas sur 390 px / rognage derrière `ⓘ` sur 1348 px | **Repéré en inspection Chrome → Corrigé** | Rangée dédiée `.atlasGroupBar` en 4 groupes courts, 0 collision sur 1348 px et 390 px (`after-v6-atlas-severie-1348.png` et `after-v6-atlas-390.png`) |

### Limites honnêtes & points à vérifier par le joueur
- **Aucun testeur humain externe** : toutes les vérifications ont été conduites par tests automatisés Node, campagnes de simulations et inspection visuelle directe dans Chrome par l’agent. Un essai humain sur les 3 départs reproductibles reste indispensable avant toute mise en ligne.
- **Poids du fichier autonome** : `dist/index.html` pèse **1 958 Ko** (l’illustration `assets/astree.webp` et l’ensemble des portraits SVG, de l’Atlas et des 110 mesures sont embarqués hors-ligne dans un seul fichier).
- **Audio Web Audio** : le bouton Son/Muet et la synthèse Web Audio sont vérifiés structurellement (`aria-label`, zéro erreur) mais l’écoute subjective du volume et du timbre requiert un haut-parleur réel.

---

## 0. Synthèse des preuves V5 (2026 · conservée)

- **Moteur (`node tests/check-v2.mjs`)** : **30/30 tests passés** (V1–V5), couvrant le formateur français unique, `getPlayerTitle()` (jamais `CHEF DE L’ÉTAT` à 10–13 sièges en Consultations), la synchronisation immédiate des 7 ministres de coalition, le simulateur PLF, le remaniement, les 5 corps intermédiaires, les 4 traités bilatéraux, le gameplay d’opposition (Cabinet fantôme, Contre-budget, Enquête parlementaire), les **110 mesures**, les **62 événements / 14 arcs multi-étapes**, les **12 sujets médias × 4 tons**, toutes les nouvelles fiches `ⓘ` 2.0 et les URLs absolues `https://republique-kappa.vercel.app` dans `dist/index.html` (**1 793 Ko**).
- **Rendus & Règle 0 (`node tests/views-v2.mjs`)** : **827 rendus V5 contrôlés** sur les 5 pôles unifiés (`Bureau · Atlas · Pouvoir · Médias · Carrière`), zéro `NaN`/`undefined`/XSS, 100 % des commandes `data-a` câblées.
- **Équilibre multi-graines (`node tests/simulate-v2.mjs 60`)** : **60 graines × 80 trimestres** (4 800 trimestres, 300 élections, **0 blocage**, **62/62 événements vus**, **9/9 partis vainqueurs**, dette/PIB moy. 77,42 %, chômage moy. 4,33 %, inflation moy. 3,90 %, Percée `12/12` actif vs `0/12` passif).
- **Intégrité V1** : `passation/reference-v1/` (10/10 fichiers SHA-256) strictement intact et `src/legacy-v1.js` inchangé.
- **Inspection visuelle Chrome (`1440×900`, `390×844` et `375×667`)** : **28 captures inspectées visuellement** (Accueil avec lien défi `?seed=4242`, Création `Profil atypique`, Bureau T1 UC sans bug titre + Mini-Atlas entier + guide PA, Médias 2 colonnes + L’Agora + revue de presse, Le Courrier d’Astrée, Grand Débat TV, Atlas complet above-the-fold `bottom: 815 px` sans collision + zoom LOD 156 % Diplomatie + tiroir Grand-Val `Stable`, Économie sémantique, Population & Migration remplie, Pouvoir 5 pôles : Hémicycle + `51`/`67`, 110 Lois, Atelier d’amendement, Conseil des 7 ministres synchro coalition + Frise, PLF 7 enveloppes, 22 Personnalités, Coulisses 2 colonnes équilibrées, Carrière : Mon parti, Campagne, Sondages avec 6 barres régionales, Ascension & 15 médailles, Livre d’Histoire, modale `ⓘ` 2.0, Recherche `⌘K`, et vues mobiles `390×844` & `375×667`) → **0 px de débordement**, **0 cible mobile `< 44 px`**, **0 icône d’en-tête rognée**, **0 erreur console**.

---

## 0 bis. Synthèse des preuves V4 (conservée)

- **Moteur (`node tests/check-v2.mjs`)** : **29/29 tests passés**, incluant toutes les nouvelles mécaniques V4 (`diploAct` Sévérie/Lydor, `regionCredit` & fronde de baron pesant dans `utility`, `secretPact` `+10` utilité + fuite différée `leakAct`, `scandalAct`, `ruptureAct`, `tvDebate`, roundtrip JSON déterministe et URLs absolues `https://republique-kappa.vercel.app` dans `dist/index.html`).
- **Rendus & Règle 0 (`node tests/views-v2.mjs`)** : **683 rendus V4 contrôlés** sur les 5 pôles unifiés (`Bureau · Atlas · Pouvoir · Médias · Carrière`), zéro `NaN`/`undefined`/XSS, zéro `Réf.`, zéro répétition `Première vague de la législature`, 100 % des commandes `data-a` câblées.
- **Équilibre multi-graines (`node tests/simulate-v2.mjs 60`)** : **60 graines × 80 trimestres** (4 800 trimestres, 300 élections, **0 blocage**, 9/9 partis vainqueurs, Percée `12/12` actif vs `0/12` passif, 38/38 événements).
- **Intégrité V1** : `passation/reference-v1/` (10/10 fichiers SHA-256) strictement intact et `src/legacy-v1.js` préservé pour les anciennes sauvegardes V1.
- **Inspection visuelle Chrome (`1440×900` et `390×844`)** : **17 captures inspectées visuellement** (planche-contact 39 portraits SVG, Sélection partis pastel + Dossier de campagne, Bureau above-the-fold avec CTA à `y ≤ 693 px` + Mini-Atlas, Atlas gravé ouvert par défaut + crise frontalière Sévérie, Économie 9 barres sémantiques, Parlement + Simulateur 51/67, Gouvernement frise pleine largeur + Présidence 58 px, Coulisses, Mon parti 5 jauges bipolaires, Grand Débat TV, Livre d’Histoire, Soirée électorale 20h00 et 4 vues mobiles) → **0 px de débordement horizontal**, **0 cible mobile `< 44 px`**, **0 erreur**.

---

## 1. Tests du moteur et systèmes V1–V3 conservés (`node tests/check-v2.mjs`)

- **28 groupes de tests moteur V3 passés** (couvrant l’ensemble des règles historiques V1, les systèmes V2, les finitions V2.1 et toutes les nouveautés V3) :
  - 9 partis (6 historiques + couleurs conservées + 3 nouveaux), 100 sièges, distinction parti / groupe parlementaire (≥ 5 sièges), interdiction de dépôt/vote à 0 siège.
  - 5 axes × 7 niveaux (`-3..+3`), 35 aides, effet réel des extrêmes sous contrôle constitutionnel.
  - 54 politiques (48 historiques + 6 migratoires), recherche insensible aux accents et synonymes (`hopital`, `redistribution`, `écologie`, `migration`, `Bréval`), exécution de l’ensemble des 54 mesures et clause emploi (+12 %).
  - 36 événements historiques + 6 chaînes de 4 étapes + 2 dossiers migration.
  - Jauges de confiance orientées (opposés proches de 0, voisins autour de 80, causes datées, recalcul après personnalisation).
  - Presse et L’Agora : promesse conditionnelle vérifiée, relance immédiate après esquive, aucune mutation de loi ni de dette par interview, 1 post/trimestre.
  - Fondation de parti : **échec documenté** faute de soutiens locaux, préparation, puis **réussite**, maintien autonome de l’ancien parti en bot, conservation des 100 sièges.
  - **Cas de référence Bréval** : depuis le même état initial, deux réponses incompatibles (déplacement + loi avec clause emploi vs refus d’aide) et l’inaction produisent trois résultats distincts et cohérents.
  - Démographie consolidée (résidents / actifs / corps électoral), 4 voisins, archivage réel du scrutin régional.
  - **Migration et compatibilité des 6 sauvegardes JSON V1** (`01` à `06` de `passation/reference-v1/cas/`) : exactitude de la dette, de la date, de la phase et des sièges, exécution de la commande suivante, passage `diff: 2 → expert`, ré-export V2 (`version: 3`), rechargement identique et rejet de la double commande ; refus strict des imports invalides sans mutation de la partie active.
  - Combinaisons des 4 difficultés × 5 formats (dont `Percée` et `Situation aléatoire` par défaut).
  - **Carte de bilan partageable & finitions web V2.1 / V3** : archétypes réels, portrait joueur sur Canvas, niveau d’envergure, meilleurs jalons, graine reproductible, SEO/OG/Twitter, favicons SVG/PNG, `apple-touch-icon`, `og-image.png`, `manifest.webmanifest` et `vercel.json`.
  - **Nouveaux systèmes V3 vérifiés** : 16 portraits SVG Ligne Claire (8 F / 8 H, zéro XSS) + casting persistant ; système `ⓘ` à 2 niveaux (`POUR / CONTRE / CE QUI VA SE PASSER / QUI RÉAGIT / Conseil`) sur toutes les notions, échéances, 35 axes et 54 mesures ; Studio Médias (ton + fond + revue de presse à chaud + usure) ; Atelier du Programme (slogan + 3 piliers + 4 traits dynamiques + surnom) ; échiquier des 22 personnalités (`allFigures`, `figureAct`, mémoire datée) ; 5 niveaux d’envergure, 15 médailles SVG, Une du Courrier, 6 vignettes SVG et migration idempotente `ensureV3` des 6 sauvegardes V1.
- **Autonomie applicative & poids** : `dist/index.html` (`1 564 Ko`) vérifié sans aucun `<script src=` ni dépendance CDN distante.

## 2. Vérifications de rendu HTML (`node tests/views-v2.mjs`)

- **716 rendus dynamiques V3 contrôlés** (sans DOM navigateur) couvrant : les 3 étapes de création (avec 16 portraits & 6 origines), l’échappement XSS (`<img src=x>`), les 54 fiches politiques, les 9 couches de l’atlas + les 4 pays voisins, l’alternance intentions/élections archivées, le mode Percée (0 siège), l’hémicycle vivant, l’échiquier des 22 personnalités (trombinoscope & cercle d’influence), le Studio Médias, l’Atelier du Programme, l’Ascension (15 médailles), La Une du Courrier et une législature complète.
- Contrôle systématique : aucun `NaN`, `undefined`, `Infinity` et **100 % des commandes `data-a` présentes dans `src/browser.js`**.

## 3. Simulation d’équilibre (`node tests/simulate-v2.mjs 100`)

Exécution de **100 graines sur 80 trimestres** (8 000 trimestres, **500 élections législatives**), complétée par 20 graines appariées × 5 stratégies et 20 graines appariées × 4 difficultés, ainsi que 12 graines Percée (actif vs passif). Résultats complets dans `tests/synthese-v2.json` et `tests/simulations-v2.json`.

| Indicateur (100 séries × 80 trimestres) | Minimum | Moyenne | Maximum |
| --- | ---: | ---: | ---: |
| Dette / PIB en fin de série | 62,99 % | 83,74 % | 116,82 % |
| Chômage final (% actifs) | 3,60 % | 5,00 % | 6,63 % |
| Inflation finale | 1,66 % | 3,46 % | 5,49 % |
| Qualité des services (/100) | 32,06 | 60,50 | 81,73 |
| Trimestres sans gouvernement investi (blocages) | 0 | 0,00 | 0 |
| Changements de coalition par partie | 5 | 6,56 | 12 |
| Événements distincts rencontrés | — | 38 / 38 | — |

**Premières places sur 500 législatives & sièges moyens en fin de série** (comparé à la V1 où BC remportait 319/500 et MP 1/500) :

| Parti | BC | AP | EC | UC | PC | MP | FR | LT | VN |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Premières places (/500) | 41 | 39 | 18 | 148 | 63 | 99 | 25 | 62 | 5 |
| Sièges moyens (fin) | 11,42 | 10,56 | 8,84 | 14,58 | 12,30 | 13,58 | 9,35 | 11,59 | 7,78 |

**Comparaison des 4 difficultés (20 graines appariées, 16 trimestres)** :

| Difficulté | Sièges moyens | Chômage final | Dette / PIB |
| --- | ---: | ---: | ---: |
| Découverte | 14,30 | 5,79 % | 88,73 % |
| Standard | 14,00 | 6,28 % | 89,75 % |
| Difficile | 13,40 | 6,37 % | 90,28 % |
| Expert | 13,40 | 6,49 % | 90,73 % |

**Comparaison des 5 stratégies historiques (20 graines appariées)** : Soutien ciblé (14,90 s., services 65,86), Investissement progressif (11,70 s., chômage le plus bas à 5,50 %), Austérité immédiate (8,60 s., services 46,64), Compromis de coalition (14,00 s., dette/PIB la plus basse à 89,75 %), Opposition constructive (17,70 s.).

**Viabilité hors Assemblée (mode Percée, 12 graines)** : 12/12 entrées à l’Assemblée en jouant activement (recrutement, meetings, pétitions, L’Agora) contre **0/12 en restant passif** (aucun siège gratuit).

## 4. Parcours réellement joués dans Chrome (1440 × 900, 390 × 844 et 375 × 667 émulés)

Exécutés dans Google Chrome (mode headless CDP avec inspection visuelle des captures d’écran) :

1. **Création & mandat complet (1440 × 900)** : création en 3 étapes, tirage aléatoire par défaut, questionnaire d’arbitrages, 7 niveaux d’axes, ouverture/fermeture clavier (`Escape`) des aides `ⓘ`, négociation et investiture de coalition avec jauges 0–100, recherche instantanée (`hopital` → 7 résultats exacts), dépôt de loi, amendement en séance, présidentielle, législatives, consultation de la **carte électorale archivée** (motifs accessibles + sélection clavier `Enter` sur une région SVG), couches thématiques, population/migration, 4 voisins, relations détaillées, L’Agora et poursuite en carrière.
2. **Parcours Opposition, Extrêmes & Fondation** : difficulté `Difficile`, extrême `Participation extrême (−3)` + aide `ⓘ`, passage en opposition, ouverture du projet de fondation → **tentative échouée documentée** → préparation locale sur deux trimestres → **fondation réussie** avec maintien autonome de l’ancien parti.
3. **Parcours Bréval, Presse & Percée (0 siège)** : mode Percée à 0 siège, arbitrage du dossier de Bréval (FerroNord), ouverture de l’interview presse, esquive déclenchant la **relance immédiate du journaliste**, réponse finale.
4. **Audit complet V3 desktop (`1440 × 900`) et mobile (`390 × 844` & `375 × 667`)** :
   - **19 écrans V3 audités** (Accueil, Création étapes 2–3 avec 16 portraits & 6 origines, Bureau avec Conseillère & Checklist, Hémicycle vivant 51/67, Fiche `ⓘ` Niveau 2 sur `Équipes hospitalières`, Gouvernement & Frise d’échéances, Atlas géopolitique zoom + clic sur la République du Lydor, Atelier du Programme, Échiquier 22 personnalités en mode Trombinoscope et Cercle d’influence + consultation directe, Studio Médias avec conférence de presse + revue de presse à chaud, Ascension & 15 médailles SVG, La Une du Courrier d’Astrée, et carte de bilan PNG V3) : **0 px de débordement horizontal** et **0 zone tactile `< 44 × 44 px`**.
   - **Inspection visuelle des captures** : correction en cours de passe du décalage angulaire des nœuds sur le Cercle d’influence, de la mise en page mobile de la carte Conseillère et d’un double point typographique sur les fiches `ⓘ`.
   - **Partie Express complète jouée jusqu’aux Législatives** puis génération et inspection visuelle de la **carte de bilan PNG V3 (`1200 × 630`)** intégrant le portrait choisi sur Canvas, le niveau d’envergure, le surnom de presse et les médailles débloquées.

## 5. Limites restantes (documentées avec transparence)

- Les formats mobiles (`375 × 667` et `390 × 844`) ont été vérifiés dans Chrome en émulation tactile/viewport, et non sur un téléphone iOS/Android physique.
- Les sauvegardes locales restent propres à chaque navigateur et appareil (export/import JSON pour transférer une partie). Aucune synchronisation en ligne.
- La référence `passation/reference-v1/` a été conservée strictement intacte ; le script historique `passation/verifier-v1.mjs` continue naturellement de cibler la V1 d’origine. Utiliser `node tests/check-v2.mjs`, `node tests/views-v2.mjs` et `node tests/simulate-v2.mjs` pour la V2.
