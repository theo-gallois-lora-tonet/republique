# République V2 · Journal d’avancement

## Statut : V2 livrée et vérifiée (prête pour revue locale, non publiée)

### Étapes réalisées et contrôlées
- [x] **Étape 1 · Sécuriser la reprise** : référence V1 (`passation/reference-v1/`) préservée intacte ; moteur V1 figé dans `src/legacy-v1.js` ; sauvegarde V2 isolée (`version: 3`, `astree.v3.`) avec migration bit-exacte des 6 JSON V1 (`01` à `06`, `diff: 2 → expert`) ; séparation stricte `REGION_IDS`, `GROUP_IDS`, `partyIds(s)`.
- [x] **Étape 2 · Résoudre les irritants du joueur** : création en 3 étapes visibles (« Identité et programme » toujours visible), questionnaire de 6 arbitrages, 5 axes × 7 niveaux + 35 aides ⓘ, Bureau recomposé (ruban, dossier répondant aux 4 questions, boîte de réception, actions adaptées au rôle, bandeau post-décision), sélecteur unifié de mesures avec recherche insensible aux accents et synonymes, aides ⓘ partout.
- [x] **Étape 3 · Diversifier les carrières** : 9 partis distincts avec orientations et distinction parti / groupe parlementaire (≥ 5 sièges), 4 difficultés (`Découverte`, `Standard`, `Difficile`, `Expert`), 5 formats dont `Percée` (0 siège), `Situation aléatoire` par défaut reproductible, jauges de confiance 0–100 avec séparation proximité/confiance et causes datées, presse + relances + L’Agora, fondation/scission avec échec documenté puis réussite.
- [x] **Étape 4 · Territoires vivants, migration & voisins** : carte vectorielle originale d’Astrée (élections archivées vs intentions, motifs accessibles, 8 couches, villes, entreprises), cas complet Bréval/FerroNord relié aux promesses, à la presse et aux lois/clauses emploi, arbitrages de localisation, 6 politiques migratoires + démographie consolidée (résidents / actifs / corps électoral), 4 voisins discrets.
- [x] **Étape 5 · Équilibrage, tests & livrables** :
  - `node build.mjs` → `dist/index.html` autonome (1,4 Mo, zéro dépendance distante).
  - `node tests/check-v2.mjs` → 22/22 tests moteur V2 passés.
  - `node tests/views-v2.mjs` → 692 rendus dynamiques V2 contrôlés, 100 % des `data-a` vérifiés.
  - `node tests/simulate-v2.mjs 100` → 100 graines × 80 trimestres (500 législatives, 0 blocage, 9/9 partis compétitifs, 38/38 événements, Percée 12/12 actif vs 0/12 passif).
  - Parcours Chrome desktop (1440 × 900) et mobile émulé (390 × 844, 0 débordement horizontal) avec inspection visuelle des captures.
  - Documentation (`README.md`, `MODELE.md`, `BILAN.md`) et archive complète produite localement sans publication.
