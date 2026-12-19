# République · V3

**Jeu web de stratégie politique dans la République d’Astrée.** Direction d’un parti ou fondation d’un mouvement, atlas géopolitique interactif (Astrée + 4 voisins), 16 portraits SVG Ligne Claire, échiquier de 22 personnalités, hémicycle vivant, 54 lois, Studio Médias, Atelier du Programme, Ascension (5 envergures & 15 médailles) et carte de bilan PNG partageable, jouable sur ordinateur et mobile (PWA installable).

## Lancer le jeu

Déployé statiquement sur Vercel depuis **[dist/](dist/)** (avec [`vercel.json`](vercel.json)) ou directement en ouvrant **[dist/index.html](dist/index.html)** dans un navigateur moderne. Les polices (DM Sans, Lora), l’illustration d’Astrée, tous les portraits/atlas/médailles SVG, le moteur complet et la reprise des sauvegardes V1/V2 sont intégrés sans dépendance externe. Pour personnaliser l’URL des aperçus Open Graph et de la carte de bilan, définir `SITE_URL` avant `node build.mjs`.

Pour lancer la V1 originale intacte, ouvrir `passation/reference-v1/Republique.html`.

## Nouveautés majeures de la V3

- **Atlas géopolitique interactif (`src/atlas.js`)** : style atlas éditorial / gravure (bleu nuit, ivoire, or) réunissant les 6 régions d’Astrée, le fleuve Valois, le rail, les reliefs, la rose des vents, les alertes (Bréval) et les **4 voisins cliquables** (*Lydor, Valmont, Maréa, Sévérie*) avec blasons, zoom/pan/pincement, 9 couches, vue liste équivalente et tiroir d’inspection.
- **Portraits SVG « Ligne Claire Politique » (`src/portraits.js`)** : galerie de **16 portraits sélectionnables** (8 femmes, 8 hommes) et **6 parcours d’origine** à la création, plus visages persistants pour les 9 chefs de partis, la Conseillère de cabinet, les journalistes et les personnalités.
- **Système `ⓘ` à 2 niveaux & aperçus d’impact (`src/info-sheets.js`)** : aperçu PA / coût / `▲▼` / risque avant action et fiches `ⓘ` → `En savoir plus →` structurées (**POUR**, **CONTRE**, **CE QUI VA SE PASSER**, **QUI RÉAGIT**, **Conseil tactique**) sur toutes les notions, échéances, 35 axes et **54 mesures**.
- **Studio Médias, Atelier du Programme & Frise d’échéances (`src/press-studio.js`)** : choix du fond + du ton, *Conférence de presse*, *Grand entretien*, *Tribune*, *Discours terrain*, *L’Agora*, **Revue de presse à chaud** ; slogan modifiable, 3 piliers phares avec diagnostic en direct, 4 traits dynamiques et surnom de presse ; frise chronologique des échéances.
- **Échiquier des 22 personnalités, Hémicycle vivant, La Une & Ascension (`src/figures.js`, `src/hemicycle.js`)** : trombinoscope filtrable + **Cercle d’influence** concentrique + actions directes ; hémicycle 100 sièges avec seuils **51** et **67** ; **La Une du Courrier d’Astrée** + 6 vignettes SVG ; **5 niveaux d’envergure** et **15 médailles SVG** repris sur la **carte de bilan PNG (`1200×630`)**.

## Nouveautés principales de la V2

- **Création de partie en 3 étapes visibles** : « Situation aléatoire » reproductible par défaut (avec graine et aperçu du Parlement et des finances ; les 3 scénarios historiques A, B, C restent accessibles en choix secondaire), **9 formations distinctes** de l’extrême gauche à l’extrême droite (les 6 historiques et leurs couleurs conservées + Front ouvrier et solidaire, Ligue des territoires, Voix nationale), distinction **parti / groupe parlementaire** (≥ 5 députés), **5 axes à 7 niveaux** (−3 à +3) avec **35 aides ⓘ**, questionnaire de **6 arbitrages concrets**, **4 difficultés** (`Découverte`, `Standard`, `Difficile`, `Expert`, à ressources égales : 3 PA et plafond de 6 M C) et **5 formats** dont **« Percée »** (fondation d’un mouvement à 0 siège).
- **Bureau recomposé & aides ⓘ** : ruban de situation (parti, sièges, voix manquantes, gouvernement, échéance), dossier prioritaire répondant aux quatre questions essentielles, boîte de réception facultative, actions adaptées au rôle (Premier ministre, ministre, opposition, non-inscrits, 0 siège), bandeau post-décision (immédiat / à suivre / où suivre), et bouton discret **ⓘ** en haut à droite de chaque bloc.
- **Sélecteur unifié de mesures** : commun au catalogue (54 mesures : 48 historiques + 6 politiques migratoires), aux accords de coalition, aux contre-offres et au programme électoral. Recherche instantanée insensible aux accents et synonymes (« hopital », « écologie », « redistribution », « migration », « Bréval »), catégories cliquables et zones d’effet sur la carte.
- **Relations, presse et parole publique** : jauges directionnelles 0–100 (rouge / ambre / vert + mot + tendance) sous chaque parti, séparation proximité idéologique / confiance réciproque et causes datées ; interviews et questions surprises ancrées sur les événements réels avec **mémoire des promesses** et **relance après esquive** ; réseau social fictif local **« L’Agora »** avec usure des thèmes et distinction programme officiel / image perçue / crédibilité.
- **Fondation et scission en carrière** : prérequis visibles, vrai risque d’échec avec raisons explicites et actions pour retenter, avertissement avant scission, maintien en vie autonome de l’ancien parti et gameplay complet hors Assemblée (0 siège).
- **Carte vectorielle originale d’Astrée & territoires vivants** : alternance **intentions actuelles / dernières élections archivées**, motifs graphiques accessibles + liste équivalente, 8 couches thématiques, villes et infrastructures, 6 grandes entreprises récurrentes, parcours complet et reproductible de **Bréval et ses aciéries (FerroNord SA)**, arbitrages de localisation, **politique migratoire intérieure** (résidents / actifs / corps électoral) et **4 voisins fictifs discrets** (Lydor, Valmont, Maréa, Sévérie).

## Sauvegardes et reprise V1 → V2

- Les sauvegardes V2 utilisent le format `version: 3` et l’espace local `astree.v3.` (sans écraser `astree.v2.`).
- **Import V1 pris en charge** : tout fichier JSON V1 (`version: 2`, dont les 6 cas de référence dans `passation/reference-v1/cas/`) est rejoué bit-à-bit par le moteur V1 figé (`src/legacy-v1.js`), puis migré proprement vers la V2 (notamment `diff: 2` → `expert`, jamais `difficile`).

## Reproduire et vérifier (Node.js ≥ 20, sans paquet npm)

```sh
node build.mjs
node tests/check-v2.mjs
node tests/views-v2.mjs
node tests/simulate-v2.mjs 100
```

- **MODELE.md** : règles d’Astrée, modèle économique, démographie, migration, territoires, presse et architecture.
- **BILAN.md** : résultats détaillés des tests moteur, des rendus, des simulations 100 graines × 80 trimestres, des essais Chrome (desktop & 390 × 844) et limites restantes.
- **AVANCEMENT.md** : journal de développement et points vérifiés.
