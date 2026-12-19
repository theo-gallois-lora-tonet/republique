# Règles d’Astrée et guide technique · République V2

## Institutions (règles préservées et précisées)

- **Assemblée nationale** : exactement 100 sièges, proportionnelle nationale par méthode D’Hondt, seuil inclusif de 4 % des suffrages exprimés (levé uniquement si aucune liste n’atteint 4 %), égalités tranchées par voix puis identifiant.
- **Parti vs groupe parlementaire** : toute formation est un **parti**. Un parti disposant d’au moins **5 députés** constitue un **groupe parlementaire** (priorité d’ordre du jour et droits parlementaires complets). Entre 1 et 4 sièges, les élus siègent en **non-inscrits**. À **0 siège**, le parti agit hors Assemblée (recrutement, réunions, pétitions, presse, L’Agora) et ne peut ni déposer ni voter de loi en séance.
- **Seuils de vote** : investiture et censure constructive exigent **51 oui** ; révision constitutionnelle exige **67 oui** ; loi ordinaire et budget exigent **51 présents** (abstentions incluses) et strictement plus de pour que de contre (une égalité rejette le texte). Aucun axe extrême ne permet de contourner ces règles ni la Cour constitutionnelle.
- **Clause d’emploi en amendement** : sur les lois industrielles, ferroviaires ou d’entreprises (`usines`, `former`, `pme`, `rail`, `societes`), un amendement peut ajouter une *clause de maintien de l’emploi* (+12 % de coût brut, effet renforcé sur l’emploi local et les garanties de Bréval).
- **Deux calendriers indépendants** : législatives tous les 16 trimestres (12 en format Percée, 6 en Express/scénario B ou selon tirage anticipé), présidentielle tous les 20 trimestres. Une dissolution anticipée ne déplace pas la présidentielle.

## Cinq axes à sept positions et neuf partis

- Chaque axe comporte 7 degrés (`-3` à `+3`), du pôle extrême gauche/libertés/transition/coopération/participation au pôle extrême droite/ordre/coûts immédiats/souveraineté/exécutif. Chaque degré dispose d’une aide `ⓘ` structurée (sens, avantage, risque, exemple).
- Les **6 partis historiques** (`BC`, `AP`, `EC`, `UC`, `PC`, `MP`) conservent leurs identifiants, couleurs exactes et ADN. **3 nouvelles formations** complètent le spectre : **Front ouvrier et solidaire** (`FR`, extrême gauche), **Ligue des territoires** (`LT`, centre atypique régionaliste) et **Voix nationale** (`VN`, extrême droite).
- La confiance (`p.trust[j]`, 0–100) est orientée et distincte de la proximité idéologique (`closeness`). Deux partis opposés sur les 5 axes débutent proches de 0 ; deux voisins débutent autour de 75–85. Toute personnalisation au départ recalcule la confiance initiale.

## Économie, démographie et migration

- **Comptabilité nationale** : préservée intacte (PIB nominal annualisé en Md C, flux trimestriels ÷ 4 hors versement unique, dette de clôture = dette d’ouverture + dépenses primaires + intérêts − recettes, refinancement partiel sur 1/24 du stock + déficit nouveau). Les 48 politiques historiques sont conservées et complétées par **6 mesures migratoires** (domaine 12 : travail, études, asile, frontières, intégration, répartition territoriale — **54 politiques au total**).
- **Démographie consolidée (`s.demo`)** : distingue explicitement **résidents totaux** (base 32,00 M), **population active** (~64 %, dénominateur unique du chômage) et **personnes ayant le droit de vote** (corps électoral distinct des titres temporaires, étudiants et demandeurs d’asile, dénominateur unique de la participation). Aucune origine n’est associée à une opinion politique.
- **Zéro double comptage** : les effets d’emploi ou de crédits d’un dossier territorial (comme Bréval ou Belval) sont consolidés une seule fois dans le bilan national et ventilés régionalement.

## Territoires, entreprises, presse et voisins

- **Territoires & entreprises (`src/territories.js`)** : 6 régions dotées de villes, infrastructures et 6 grandes entreprises récurrentes (`FerroNord SA` à Bréval, `Ports d’Azurine`, `AgriVal`, `VoltSources`, `Hôpitaux Réunis des Hautes-Terres`, `Grand-Val Mobilité & Logement`). Les acteurs locaux peuvent agir de manière autonome (mobilisations remontant des villes, arbitrages de localisation, opportunités positives).
- **Cas de référence Bréval** : distingue les 1 450 emplois menacés des licenciements effectifs, relie déplacement, commande ferroviaire, reconversion, clause parlementaire et refus d’aide, et produit des résultats consolidés 3 trimestres plus tard dans la carte, le chômage, la crédibilité et *Le Courrier d’Astrée*.
- **Presse & L’Agora (`src/press.js`)** : boîte de réception de sollicitations ancrées sur les événements réels, mémoire conditionnelle des promesses (aucune promesse inventée), relance immédiate après esquive, réseau social local fictif avec réactions des bots et usure thématique. Distingue **programme officiel** (`p.x`), **image perçue** (`p.image`) et **crédibilité** (`p.cred`). Une prise de parole ne modifie aucune loi.
- **Quatre voisins discrets** : Lydor, Valmont, Maréa et Sévérie, limités aux informations essentielles et aux effets concrets sur Astrée.

## Architecture et sauvegardes

- Construction autonome sans dépendance externe via `node build.mjs` assemblant : `legacy-v1`, `data`, `content`, `economy`, `opinion`, `coalition`, `parliament`, `territories`, `press`, `events`, `stories`, `bots`, `game`, puis `interface`, `strategy`, `screens`, `browser`.
- **Séparation des identifiants** : `REGION_IDS` (6), `GROUP_IDS` (6), `partyIds(s)` (dynamique, 6 à 12 partis).
- **Sauvegardes (`version: 3`, clé `astree.v3.`)** : rejeu déterministe par graine + commandes. Les sauvegardes V1 (`version: 2`, clé `astree.v2.`) sont rejouées via `V1Engine` (`src/legacy-v1.js`) puis migrées vers V2 (`migrateV1`), en conservant `diff: 2 → 'expert'` et en protégeant la partie active contre tout import invalide.
