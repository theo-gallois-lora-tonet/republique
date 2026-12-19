# République V3 · Journal d’avancement

## Statut : République V3 livrée, vérifiée et poussée sur `main` (déploiement continu Vercel `dist/`)

### Chantiers V3 livrés (4 jalons internes validés)
- [x] **Jalon 1 · Socle V3 idempotent, ergonomie mobile, Conseillère, Checklist, `vercel.json` & Carte PNG V3** :
  - Migration idempotente `ensureV3(s)` dans `src/figures.js` (stockage `astree.v3.`, `version: 3`, zéro mutation de `s.rng`, 100 % compatible V1 et V2).
  - Conseillère de cabinet discrète (**Maëlys Laurent**, portrait SVG Ligne Claire, active par défaut en Découverte/Initiation, masquable/réactivable à volonté) et **Checklist du trimestre** mettant en avant les actions obligatoires.
  - Carte de bilan HD `<canvas>` (`1200×630` PNG dans `src/share.js`) enrichie avec **portrait du dirigeant dessiné sur Canvas**, **niveau d’envergure**, **surnom de presse**, **3 meilleurs jalons débloqués** et **graine reproductible**, plus partage `navigator.share` / presse-papiers.
  - Garde-fou statique [`vercel.json`](vercel.json) (en-têtes de cache et sécurité pour `dist/`).
- [x] **Jalon 2 · Atlas géopolitique interactif (Astrée + 4 voisins) & 16 Portraits SVG « Ligne Claire Politique »** :
  - [`src/atlas.js`](src/atlas.js) : atlas éditorial gravé (6 régions d’Astrée, fleuve Valois, corridor ferroviaire, reliefs Hautes-Terres, rose des vents, villes, alertes/projets dont Bréval) entouré des **4 pays voisins cliquables** (*Lydor, Valmont, Maréa, Sévérie*) avec frontières pointillées et blasons minimalistes ; zoom (`+`/`−`/molette/pincement), pan, recentrage, 9 couches, vue liste (6 régions + 4 voisins) et tiroir d’inspection unifié.
  - [`src/portraits.js`](src/portraits.js) : galerie de **16 portraits sélectionnables** (8 femmes, 8 hommes, filtrables) + **6 parcours d’origine** à l’étape 3 de création, et visages persistants pour les 9 chefs de partis, journalistes, acteurs de terrain et personnalités.
- [x] **Jalon 3 · Système `ⓘ` → « En savoir plus » à 2 niveaux, Studio Médias, Atelier du Programme & Frise d’échéances** :
  - [`src/info-sheets.js`](src/info-sheets.js) : aperçus d’impact avant action (PA, budget, `▲`/`▼`, risques) et fiches `ⓘ` à 2 niveaux (Niveau 1 : résumé + `En savoir plus →` ; Niveau 2 : **POUR**, **CONTRE**, **CE QUI VA SE PASSER**, **QUI RÉAGIT** + **Conseil tactique**) sur toutes les notions, échéances, 35 axes et **54 mesures**.
  - [`src/press-studio.js`](src/press-studio.js) : Studio Médias (*Conférence de presse*, *Grand entretien*, *Tribune*, *Discours terrain*, *L’Agora*) avec choix du fond + du ton (*Pédagogique*, *Rassembleur*, *Offensif*), relances sur promesses, **Revue de presse à chaud** signée des 3 journalistes nommés ; **Atelier du Programme** (slogan modifiable, 3 piliers phares, diagnostic en direct, Congrès, 4 traits dynamiques, surnom de presse) ; **Frise chronologique des échéances structurantes**.
- [x] **Jalon 4 · Échiquier des 22 personnalités, Hémicycle SVG vivant, La Une du Courrier & Ascension** :
  - Échiquier des **22 personnalités nommées** (9 chefs de partis + 3 institutions + 4 barons territoriaux + 3 syndicats/patronat + 3 médias) avec **Trombinoscope filtrable**, vue **Cercle d’influence** concentrique cliquable, fiches relationnelles (confiance 0–100, proximité, mémoire datée) et actions directes (`figureAct`).
  - [`src/hemicycle.js`](src/hemicycle.js) : hémicycle SVG vivant (100 sièges colorés, votes Pour/Contre/Abstention, repères visuels **51 · Maj.** et **67 · Const.**, portraits des chefs de groupes).
  - **La Une du Courrier d’Astrée** chaque trimestre + **6 vignettes illustrées SVG** (*Parlement*, *Crise/Bréval*, *Médias*, *Diplomatie*, *Campagne*, *Budget*).
  - **Ascension** : **5 niveaux d’envergure** (adaptant le bandeau du Bureau selon le rôle) et **15 médailles SVG** débloquées automatiquement avec notification toast.
- [x] **Validation complète V3** :
  - `node build.mjs` → `dist/index.html` autonome (`1 564 Ko`), `og-image.png`, `manifest.webmanifest`, icônes & `vercel.json`.
  - `node tests/check-v2.mjs` → **28/28 tests moteur & V3 passés**.
  - `node tests/views-v2.mjs` → **716 rendus dynamiques V3 contrôlés**, 100 % des `data-a` vérifiés.
  - Intégrité SHA-256 de `passation/reference-v1/` (10/10 fichiers) : **OK**.
  - Chrome réel (`1440×900`, `390×844`, `375×667`) : **19 écrans audités**, **0 cible `< 44×44 px`**, **0 px de débordement horizontal**, inspection visuelle de toutes les captures et génération réelle de la carte PNG V3 (`1200×630`).

### Chantiers V2.1 (intégrés dans le socle V3)
- [x] **Chantier 1 · Ergonomie mobile irréprochable (`390×844` et `375×667`)** :
  - Zones tactiles `≥ 44×44 px` généralisées sur tous les boutons, onglets, filtres, fermetures de modales, blason d’en-tête et aides `ⓘ` (audit Chrome automatisé sur 17 écrans : **0 cible < 44 px** et **0 px de débordement horizontal**).
  - Barre supérieure collante mobile (compteur `PA` + bouton d’action de tour compact) et barre de navigation basse fixe au pouce (6 onglets), masquée automatiquement à l’ouverture d’une modale ou du clavier virtuel (`input:focus` / `select:focus`).
  - Carte vectorielle d’Astrée sur mobile : sélecteur segmenté évident `Carte` / `Liste des 6 régions`, sélection directe au doigt sur les polygones SVG vérifiée, rail horizontal tactile pour les 9 couches thématiques sans débordement.
  - Sélecteur unifié de 54 mesures : rails horizontaux tactiles pour les catégories et filtres, pas de double scroll sur la page catalogue, verrouillage du scroll arrière (`body.helpOpen` / `dialog[open]`) et fermeture en un geste (`×`, clic extérieur sur fond assombri, `Escape`).
- [x] **Chantier 2 · Clarté des 90 premières secondes & rythme des premiers tours** :
  - Accueil épuré et lancement rapide en 1 clic (`Jouer maintenant` / `Partie rapide` / `Reprendre la partie`), retrait de la mention prototype « Solo hors ligne » des écrans principaux (mention discrète conservée dans `Sauvegardes`).
  - Hiérarchie visuelle du Bureau : sur mobile, le fil conducteur et le **Dossier prioritaire** s’affichent immédiatement au-dessus de la ligne de flottaison (ruban de situation placé juste en dessous).
  - Fil d’avancement en 3 temps (`.paceStrip`) lors des premiers trimestres et plafonnement doux de la boîte de réception au T1 en Découverte / Initiation.
  - Bandeau post-décision (Immédiat / À suivre / Où suivre) contextuel à la page d’action (version compacte 2 lignes sur les autres onglets) et micro-transitions rapides respectant `prefers-reduced-motion`.
- [x] **Chantier 3 · Carte de bilan partageable, SEO/Open Graph & PWA légère** :
  - Module [`src/share.js`](src/share.js) : génération 100 % côté client via `<canvas>` HD (`1200×630`) d’une **carte de bilan PNG téléchargeable** reprenant la DA d’Astrée, un **archétype réel** calculé d’après la partie (« Bâtisseur de coalition », « Percée historique », « Gardien des comptes », « Réformateur contesté », etc.), les indicateurs clés, la barre proportionnelle de l’Assemblée (100 sièges) et la **graine reproductible** ; boutons **Télécharger l’image (PNG)** et **Partager / Copier le résumé** (`navigator.share` avec image/texte + fallback presse-papiers).
  - Balises `<title>`, `<meta name="description">`, Open Graph (`og:title`, `og:description`, `og:image`, `og:type`), Twitter Card (`summary_large_image`), `theme-color`, favicons SVG + PNG, `apple-touch-icon.png` (180×180), image statique `dist/og-image.png` (`1200×630`) et `dist/manifest.webmanifest` (+ icônes 192/512) avec variable `SITE_URL` centralisée dans `build.mjs` pour le futur domaine personnalisé.
- [x] **Validation V2.1** :
  - `node build.mjs` → `dist/index.html` + `og-image.png` + `manifest.webmanifest` + icônes générés proprement.
  - `node tests/check-v2.mjs` → **23/23 tests moteur & web/partage passés**.
  - `node tests/views-v2.mjs` → **692 rendus dynamiques V2 contrôlés**, 100 % des `data-a` vérifiés.
  - Intégrité SHA-256 de `passation/reference-v1/` (10 fichiers) : **10/10 OK**.
  - Parcours Chrome réel (`375×667`, `390×844` et `1440×900`) : 17 écrans audités (0 cible < 44 px, 0 débordement), partie Express jouée jusqu’aux Législatives, génération et inspection visuelle de la carte PNG (`1200×630`).

### Étapes V2 précédentes (socle complet conservé sans régression)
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
