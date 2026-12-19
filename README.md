# République · V2.1

**Jeu web de stratégie politique dans la République d’Astrée.** Direction d’un parti ou fondation d’un mouvement, négociations parlementaires, 54 lois, 6 territoires vivants, presse, L’Agora, élections et carte de bilan partageable, jouable sur ordinateur comme sur mobile (PWA légère installable sur écran d’accueil).

## Lancer le jeu

Déployé statiquement depuis le dossier **[dist/](dist/)** (ou en ouvrant **[dist/index.html](dist/index.html)** dans un navigateur moderne). Les polices (DM Sans, Lora), l’illustration d’Astrée, le moteur complet et la reprise des sauvegardes V1 sont embarqués sans dépendance externe. Pour configurer un nom de domaine personnalisé pour les aperçus Open Graph et la carte de bilan, définir la variable d’environnement `SITE_URL` avant `node build.mjs` (ou éditer `SITE_URL` en tête de `build.mjs`).

Pour lancer la V1 originale intacte, ouvrir `passation/reference-v1/Republique.html`.

## Nouveautés V2.1 (UX Mobile, Rythme & Finitions Web)

- **Ergonomie mobile au pouce (`≥ 44×44 px`, 0 débordement)** : barre d’action collante (PA + bouton de tour), navigation basse fixe à 6 onglets (masquée pendant la saisie ou les modales), bascule `Carte` / `Liste des 6 régions` et rails horizontaux tactiles pour les couches cartographiques et les filtres de lois.
- **Lancement fluide & rythme des premiers tours** : démarrage en 1 clic (`Jouer maintenant` / `Partie rapide`), Dossier prioritaire affiché au-dessus de la ligne de flottaison sur mobile, fil conducteur en 3 étapes lors des premiers trimestres et bandeau post-décision contextuel.
- **Carte de bilan partageable (`<canvas>` HD `1200×630`)** : accessible en fin de scrutin ou depuis `Mon parti`, génère une image PNG téléchargeable avec archétype de bilan réel, indicateurs clés, barre des 100 sièges et graine reproductible, plus partage natif / copie du résumé.
- **Finitions Web & PWA** : balises SEO/Open Graph/Twitter Card, aperçu `dist/og-image.png`, favicons SVG + PNG, `apple-touch-icon.png` et `dist/manifest.webmanifest`.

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
