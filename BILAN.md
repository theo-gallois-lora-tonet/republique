# Bilan de vérification · République V5

Ce bilan distingue explicitement les **tests du moteur**, les **vérifications de rendu**, les **simulations d’équilibre** et les **parcours réellement joués et inspectés dans Chrome**.

## 0. Synthèse des preuves V5 (2026)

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
