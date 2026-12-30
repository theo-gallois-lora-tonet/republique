# République · Journal d’avancement

## Statut : Passe UX, lisibilité, fluidité & qualité visuelle (locale, prête à inspecter — non publiée sur GitHub/Vercel)

### Passe UX complète (interface et confort uniquement · 0 modification moteur / IA / règles / sauvegardes)
- [x] **Contrat de parité stricte respecté à 100 %** :
  - **0 ligne modifiée** dans les 21 modules moteur/données/IA/sauvegarde (`src/legacy-v1.js`, `data.js`, `content.js`, `economy.js`, `opinion.js`, `coalition.js`, `parliament.js`, `territories.js`, `press.js`, `events.js`, `stories.js`, `content-v5.js`, `bots.js`, `portraits.js`, `figures.js`, `info-sheets.js`, `scandals.js`, `governance.js`, `refonte.js`, `game.js`, `share.js`).
  - **196/196 commandes** de `src/browser.js` conservées (+3 aides de navigation UX : `setupCat`, `setCustomize`, `openExplore`), **10/10 fichiers SHA-256** de `passation/reference-v1/` intacts, **0 mutation métier** lors des lectures/navigations/filtrages.
- [x] **Accueil & Création en 3 étapes (`src/interface.js`, `src/style.css`, `src/browser.js`)** :
  - Carte de menu unifiée (`.uxHomeMenu`), `Reprendre la partie` mis en tête avec rôle exact et suppression définitive du doublon `Session session d’hiver`.
  - Étape 1 (`Format et difficulté`) : onglets `Formats · 5 | Défis · 3`, difficulté `Standard` visible d’emblée à `276 px` (contre `1 611 px` avant), indicateurs repliables et ouverture `Choisir le contexte ou la graine` sans mutation silencieuse ni reroll de graine (`toggleScenes` corrigé).
  - Étape 2 (`Choisissez votre parti`) : liste radio compacte des 9 partis (et option 11 partis conservée) + dossier latéral fixe affichant `Identité et programme →` (`546 px`) et `Garder cette ligne et jouer` (`606 px` contre `1 193 px` avant) sans scroller.
  - Étape 3 (`Identité et programme`) : un seul bouton de lancement cohérent avec le mode choisi (suppression de la concurrence à 2 boutons) ; curseurs `<input type="range">` 7 positions (`-3..+3`) avec libellé écrit en ligne, `aria-valuetext` mis à jour en direct sans remontage du DOM, et questionnaire de 6 dilemmes protégé.
- [x] **Barre de contexte, Bureau & Dossier Montclair (`src/strategy.js`, `src/browser.js`, `src/style.css`)** :
  - Barre de contexte persistante (`.uxContextBar`) réunissant saison/trimestre (`Automne 2028 · T4`), parti/sièges/rôle, trésorerie, bouton d’aide `PA` (`info pa` répondant à *de quoi s’agit-il ?* + *qu’est-ce que cela change ici ?*) et `Clore le trimestre`.
  - Bandeau `Bureau` avec action principale intégrée (`Voir le projet →` + coût exact) : écart titre-bouton réduit de **`626 px → 170 px`** sur ordinateur (`1 137 px → 435 px` sur mobile `390×844`).
  - Agenda `À l’ordre du jour` dédoublonné, suppression des faux badges `Expire ce trimestre` sur les engagements futurs de coalition (`Engagements de la coalition ⓘ` avec auteur, échéance exacte et lignes cliquables), règle `51 voix · seuil atteint` (zéro `+0 au-dessus du seuil`), et panneau `Votre situation` distinguant toujours votre parti du gouvernement.
  - Dossier local `Montclair` en 2 colonnes : plan SVG entièrement redessiné sans aucune collision de texte + légende externe 3 lignes + `<details>` repliable sur mobile + **5 options numérotées à égalité visuelle stricte** (toutes visibles sans défilement, bas à `783 px`) + retour exact d’origine, de scroll et de focus.
- [x] **Catalogue des mesures & Simulation (`src/strategy.js`, `src/browser.js`)** :
  - `Explorer les mesures` ouvre directement `Explorer · 110` (1er bouton `Étudier` remonté de **`1 020 px → 505–562 px`**), filtres regroupés en barre structurée (recherche + `Thème`, `Région`, `Critère`), `Recommandations de cette partie` repliables, recherche instantanée in-place (`hopital == hôpital`, focus et curseur intacts, médiane **`28 ms`**), comparateur limité à 3 textes (y compris dans les recommandations), et restitution exacte des filtres/scroll/focus à l’annulation.
  - Modale de simulation restructurée en 2 colonnes (`.uxSimGrid`) : réglages et bande `Au dépôt / Par trimestre / En année pleine` à gauche, projection de vote + règle complète (`vm.ruleTitle`, correction du texte brut `loi`) + **`Déposer le texte · 1 PA`** visible sans défilement à droite (`modalScrollH 1 185 px → 651 px`, zéro scroll), synchronisation exacte des variantes avec le financement actif.
- [x] **Séance de vote, Atlas, Médias, Le Courrier d’Astrée, Carrière & Bilan (`src/hemicycle.js`, `src/atlas.js`, `src/press-studio.js`, `src/screens.js`, `src/chronicle.js`)** :
  - En séance (`vote`), 3 boutons à égalité visuelle (`Pour`, `Contre`, `Abstention`), règle complète, titre explicite au-dessus de l’hémicycle (`Répartition des sièges` / `Projection de vote` / `Résultat du scrutin`).
  - `Atlas` : légende unique claire sous la carte (zéro jargon *Pastel serré → profond bastion*), fin de la troncature `Trains du quotidie`, 0 bouton `< 44 px` (contre 7 avant), conservation de la région lors du basculement `Intentions ↔ Dernier scrutin`, correction de l’affichage de `canTreaty.why` / `canPact.why` pour les mouvements 0 siège (ancien `undefined` éliminé).
  - `Le Courrier d’Astrée` : têtière éditoriale en tête, Une 2 colonnes avec `Dans le studio · 0 PA`, `Journal officiel` repliable et 13 dépêches en accordéons propres (`scrollH 3 282 px → 1 521 px`, Une remontée de `542 px → 419 px`).
  - `Carrière` : suppression du doublon `Atelier du programme` (`Programme du parti`), boutons d’enregistrement nommés par leur périmètre exact (`Enregistrer le slogan (0 PA)`, `Enregistrer les 5 axes · 1 PA`), correction des champs de suivi des pétitions dans `Campagne` (`causeLabel`, `target`, `status`, `resultNote`, `0,3 M C`).
  - `Bilan` : verdict 2 colonnes (`Résultat national` + `Sièges obtenus`), seuil national `4 %` explicite, comparatif national vs meilleur territoire, titre exact selon gain/conservation et épitaphe filtrée sur le rôle réel (`inPower(s)`).

---

## Historique : Grande Refonte (V6 · publiée sur `origin/main` · `8373e82`)

### Grande Refonte (6 Lots · Moteur & Rôles, DA Palais d’Astrée, Lois & Bréval, Médias & Débat TV, Atlas & Coulisses, Soirée 20h00 & Livre d’Histoire)
- [x] **Lot 1 · Moteur, règles de rôle, cohérence budget/votes & zéro doublon (`src/refonte.js`, `src/governance.js`, `src/parliament.js`, `src/scandals.js`, `src/territories.js`, `src/game.js`)** :
  - Contrat unique de rôle `roleCapability(s, action)` appliqué à l’ensemble des commandes et écrans : interdit strictement la ratification de traités (`treaty`), la diplomatie d’État (`diploAct`), le dépôt/vote à 0 siège et les actions de gouvernement hors majorité (zéro PA consommé sur refus).
  - Calcul exact `voteMath(s, v, b)` : majorité ordinaire (51 présents abstentions incluses et Pour > Contre, égalité rejetée), investiture/censure (51 oui), révision (67 oui), marge exacte, calcul de bascule `toYes`/`toAbst` et seuil `tight` honnête (`53/26/21` n’est plus qualifié de serré).
  - Réconciliation PLF / comptes exécutés : `enactedEnvelopes` ne s’applique qu’après adoption du budget (`!s.provisional`), zéro fuite d’un brouillon PLF rejeté ; retrait transparent des textes dépendants de recettes nouvelles (`withdrawnBills` + `lastWithdrawnInSession` + 3 suites jouables : redéploiement, report, abandon).
  - 7 ministres synchronisés avec les titulaires réels des portefeuilles de coalition (`syncCabinetMinisters`), zéro cabinet monochrome `BC` sur une coalition à 4 partis.
  - Pétitions citoyennes suivies (`PETITION_CAUSES`, 6 causes × territoire × destinataire, refus du doublon, relais + remise à un groupe parlementaire), unification bidirectionnelle `forge1` / `breval`, frontière Sévérie rattachée au Val des Sources (`region: 5`), conservation exacte des fonds à la scission, et zéro libellé d’ancien onglet (`Pays →`, `Mon parti →`, `Journal →`).
- [x] **Lot 2 · DA Palais d’Astrée, Bureau éditorial interactif, Création 3 étapes, Coalition A/B & PLF 4 colonnes (`src/style.css`, `src/strategy.js`, `src/interface.js`, `src/data.js`, `src/info-sheets.js`)** :
  - Palette éditoriale unifiée (`#10283f`, `#f5f2e9`, `#fffef9`, `#80571e`, `#146658`, `#96374a`), bandeau plein cadre `.bureauHero` illustré (`assets/astree.webp`), contraste renforcé `.bureauHeroSide`, cartes d’arbitrage radio `.optCard` et hémicycle de projection 100 sièges mis à jour en direct (5 voies réelles sur le conflit budgétaire de coalition, 5 options *Prime de risque*, 3 séquences *Cent jours*).
  - Accueil stabilisé (`Partie rapide`, `Configurer une partie`, `Initiation guidée` qui n’écrase jamais une carrière en cours, modale de protection contre l’écrasement), création en 3 étapes avec Défis facultatifs (`La voix décisive`, `Cent jours pour convaincre`, `Du bassin à l’Assemblée`), Paysage élargi 11 partis (`LP` + `CM`, 100 sièges strictement conservés), `ⓘ` des formats corrigé (`info formats`), exemple commun *tracé d’une voie ferrée* sur les 7 crans de l’axe 5, banque de 12 dilemmes de questionnaire protégée contre l’écrasement des axes manuels.
  - Modale de coalition en 3 étapes avec barre résumé fixe (`Suivant →` contraste vérifié) et comparateur Projet A / Projet B ; tableau PLF à 4 colonnes (`En vigueur` / `Mon projet` / `Écart` / `Après le vote`) ; liste `Ensuite` unifiée sans mention `0 PA non utilisés`.
- [x] **Lot 3 · Lois et mesures en 3 vues, pertinence Bréval, pagination 10/page, verrou financement & comparateur (`src/content.js`, `src/strategy.js`, `src/browser.js`)** :
  - `Pouvoir → Lois & Mesures` scindé en 3 vues immédiates : `Mes textes`, `Explorer` (pagination 10/page, filtre régional, recherche `searchPoliciesRanked` distinguant correspondances directes et mesures nationales indirectes repliées : `'Bréval'` retourne **8 résultats directs** au lieu de 69–72), et `En application` (accès direct en 1 clic).
  - Verrou de financement (`lockFund`), distinction claire total des voix vs variation de soutien, alerte de caducité Express et comparateur côte à côte jusqu’à 3 textes.
- [x] **Lot 4 · Médias en 3 temps, Grand Débat TV sans exploit ni doublon PA, relances auteur & presse regroupée (`src/press.js`, `src/press-studio.js`, `src/drama.js`, `src/screens.js`)** :
  - Détection de l’auteur sur un vote amendé (relance d’Élodie Chassagne sur la TVA amendée avec 4 réponses concrètes, zéro promesse fabriquée sur réponse prudente, relance Bréval honnête sur les emplois garantis par écrit).
  - Grand Débat TV en 3 phases (Préparation avec 2 pièces issues de la partie + répétition gratuite 0 gain → Direct en 3 manches avec pénalité stricte anti-répétition sur `facts` ×3 → Après-direct avec citation et 2 réactions contrastées, débit unique `1 PA · 0,50 M C`, zéro rejeu en direct).
  - Studio Médias structuré en 3 temps (`1 · On vous demande de réagir` → `2 · Prendre la parole` → `3 · Ce qui a été publié`) avec cartes d’entretien aérées et regroupement des articles consécutifs de même thème dans *Le Courrier d’Astrée*.
- [x] **Lot 5 · Atlas 4 groupes, coude-à-coude vs égalité, actions d’influence hors pouvoir, Coulisses concrètes & 10 familles multi-issues (`src/atlas.js`, `src/territories.js`, `src/screens.js`)** :
  - Atlas restructuré en 4 groupes courts (`Votes · Conditions de vie · Activité · Projets`) sur une rangée dédiée sans rognage ni chevauchement (desktop & mobile), distinction stricte `Égalité exacte` vs `Au coude-à-coude (< 0,5 pt)` synchronisée carte/liste, sens explicite des échelles, fiche voisin sans bouton `Ratifier` hors gouvernement remplacé par 3 actions d’influence réelles (`Faire porter une résolution`, `Rencontrer les associations frontalières`, `Contester l’accord en public`).
  - `Coulisses` : 5 demandes sociales concrètes × 3 issues réelles, pactes discrets encadrés par `roleCapability` (sans achat mécanique `+10`), et 10 familles de dossiers locaux multi-issues (dont *La déviation et le bois communal* avec mini-plan SVG des 2 tracés).
- [x] **Lot 6 · Soirée électorale en 3 temps, Registre daté des engagements, Livre d’Histoire en 3 scènes & finitions (`src/drama.js`, `src/chronicle.js`, `src/screens.js`, `src/browser.js`)** :
  - Soirée électorale 20h00 en 3 étapes (`20h00 · Estimations`, `Verdict et tous les partis`, `Majorités et à suivre`) sans double décompte, écart au sondage ± marge, explication du départage et suivi des dossiers en attente (Bréval).
  - Onglet `Carrière → Engagements` (registre daté unifié filtré sur le rôle réel du joueur — zéro fuite des engagements de coalition vers un joueur 0 siège ou d’opposition), suivi des pétitions dans `Campagne` et 3 scènes datées (`Une réussite`, `Un coût assumé`, `Un dossier transmis`) dans le *Livre d’Histoire*.
  - Liens de défi `?seed=&party=&mode=&diff=&scenario=&region=` compatibles sigle (`party=PC`) et mode fondateur (`mode=4`).
- [x] **Validation complète Grande Refonte (locale)** :
  - `node build.mjs` → `dist/index.html` autonome (**1 958 Ko**, zéro requête réseau externe à l’exécution).
  - `node tests/check-v2.mjs` → **30/30 tests moteur passés** (incl. migration des 6 sauvegardes JSON V1).
  - `node tests/views-v2.mjs` → **836 rendus dynamiques contrôlés** (0 `NaN`/`undefined`/XSS, 100 % `data-a` vérifiés).
  - `node tests/acceptation-24.mjs` → **24/24 tests d’acceptation du cahier des charges passés**.
  - `node tests/simulate-200.mjs` → **200 parties complètes** (10 graines × 5 formats × 4 difficultés = **2 544 trimestres**, **0 échec**, **0 blocage**, 104 gouvernements formés, 607 budgets adoptés) + **12/12 Défis** + **8/8 Paysage élargi 11 partis** + **15 parties comparatives de stratégies** (Percée : `10/10` actif vs `0/10` passif). Temps mesurés : recherche `1,26 ms` moy. (`1,73 ms` max en moteur / `11,1 ms` en DOM Chrome sur `'Bréval'`), rendu `0,82 ms` moy., trimestre `1,01 ms` moy.
  - Intégrité V1 : `git diff origin/main -- src/legacy-v1.js` = **0 ligne**, SHA-256 des **10/10 fichiers** de `passation/reference-v1/` inchangés.
  - Inspection visuelle et E2E Chrome réelle sur **6 viewports** (`1440×900`, `1348×936`, `1280×720`, `768×1024`, `390×844`, `360×800`) + zoom `200 %` : **0 px de débordement**, **0 erreur console**, **0 requête externe**, cibles dock mobile `50 px` (`>= 44 px`), 2 passes d’inspection visuelle sur **17 captures avant/après**.

---

## Historique V5 (socle conservé sur `origin/main` · `c2fcff3`)

### Mission Maître V5 (6 Jalons · Zéro défaut en ligne, Pédagogie `ⓘ` 2.0, Atlas LOD, Réalisme gouvernemental, 110 mesures & 14 arcs, Recherche `⌘K` & Défis `?seed=`)
- [x] **Jalon 1 · Chirurgie des défauts en ligne & Contrats transverses** :
  - **Formateur français unique** (`fmt`, `signed`, `fmtInt`, `fmtBudgetImpact` dans `src/data.js`) appliqué partout : espaces insécables des milliers (`2 631 C`, `8 500`, `18 000`, `1 560 C`), unités insécables (`50\u00a0%`, `6,3\u00a0Md\u00a0C`, `3\u00a0PA`) et signes explicites (`−` / `+`).
  - **Source de vérité unique du rôle (`getPlayerRoleKey`, `getPlayerTitle`)** : corrige définitivement le libellé `CHEF DE L’ÉTAT` sur un chef de parti à 10–13 sièges en Consultations (*Chef de file parlementaire* / *Chef de l’opposition* / *Premier ministre* / *Président de la République* / *Hors Assemblée*).
  - **Médias & L’Agora rétablis en 2 colonnes** : correction du bug `stack(...v)` dans `src/interface.js`, activation du Studio Médias & L’Agora dès les Consultations, sollicitation presse déterministe garantie au Tour 1 (0 consommation RNG), aperçu en direct de la couverture attendue, jauge d’exposition/usure et raisons explicites sous tout bouton désactivé.
  - **Atlas recadré en 1 barre d’outils compacte + pied de carte** : carte entière (`SÉVÉRIE` + rose des vents inclus) visible sans scroller en `1440×900` (`bottom: 815 px`), boutons `+ / − / ↺` sortis de `MARÉA`, badges régionaux rendus au-dessus des rails/fleuves (zéro collision), badge `Stable` de `Grand-Val` non coupé, Mini-Atlas du Bureau recadré.
  - **Population & Migration & Économie** : répartition territoriale des 6 régions ouverte avec barres comparatives et liens Atlas, revenus par statut en barres comparatives `▲/▼`, pastilles sémantiques Intégration/Frontières, 8 mini-cartes d’action migratoires, repères `▲/▼/=` et boutons `leviers →` sur chaque indicateur de `Conditions de vie`, barres régionales ouvertes dans `Carrière > Sondages`.
  - **Pouvoir compacté en 5 pôles** (`Hémicycle & Votes · Lois & Mesures · Gouvernement & Budget · Personnalités (22) · Coulisses`), étiquettes `51` et `67` directement sur le simulateur, micro-puces d’impact sur les projets recommandés, guide `Que faire de vos PA ce tour ?` (3 pistes) sur le Bureau, et `Coulisses` équilibré sur 2 colonnes symétriques.
  - **Carrière > Mon parti & Programme** : distinction explicite `Coût brut / an` vs `Effet déficit / an`, distinction `Cohérence piliers / axes` vs `Alignement officiel / image perçue` avec point concentrique doré (`.bipolarMerged`) quand officiel = perçu, 4 traits sémantiques + `ⓘ` + bonus/progression, objectifs de mandat à `0 %` tant qu’aucune loi n’est votée + lien `Voir les lois <Domaine> →`, et détection `Profil atypique` reprise par la presse.
- [x] **Jalon 2 · Refonte pédagogique `ⓘ` 2.0 (« Vrai Conseiller » dans `src/info-sheets.js`)** :
  - Chaque fiche `ⓘ` (Niveau 1 + Niveau 2 « En savoir plus ») répond désormais en **4 blocs actionnables** (`1. Où en suis-je ?` avec valeur live et seuil, `2. Comment agir dessus ?` avec boutons de saut direct, `3. Effets en chaîne & délai`, `4. Qui réagit ?`) + POUR/CONTRE & Conseil tactique.
  - Couverture 100 % des zones oubliées (`tresorerie`, `studio_format`, `studio_ecart`, `traites`, `amendement`, `remaniement`, `corps_intermediaires`, `opposition`, `envergure`, 4 traits, `guide_gagner`) + **Encyclopédie cherchable** dans la modale `?`.
- [x] **Jalon 3 · Atlas gravé niveau supérieur (`src/atlas.js`)** :
  - **LOD progressif au zoom `> 1,3×`** : 10 sites secondaires nommés et chantiers actifs cliquables (`openPoi`) avec libellés courts nets.
  - Couche `Politique` graduée selon la marge d’avance, arcs courbes `Diplomatie` et flèches/cercles `Migration`, tiroirs régionaux et voisins ultra-actionnables.
- [x] **Jalon 4 · Réalisme gouvernemental profond (`src/governance.js`, `src/legacy-v1.js` intact)** :
  - **Conseil des 7 ministres** (portraits SVG, compétence, loyauté, synchro instantanée avec la coalition investie, remaniement), **atelier d’amendement rapide** (3 variantes `50 % / 100 % / 150 %` avec impact live en voix et coût + table de vote colorée), **cycle des décrets & évaluation ex-post**, **simulateur budgétaire PLF (7 enveloppes)** agissant sur le taux directeur, **5 Corps intermédiaires vivants** (concertation & mobilisations), **4 Traités bilatéraux** avec Lydor/Valmont/Maréa/Sévérie, et **gameplay d’Opposition actif** (Cabinet fantôme, Contre-budget, Commission d’enquête parlementaire).
- [x] **Jalon 5 · Doublement du contenu (`src/content-v5.js`, `src/press.js`, `src/figures.js`)** :
  - **110 mesures en 13 domaines** (+56 nouvelles lois V5 couvrant agriculture, nucléaire/eau, défense, numérique, culture, santé, travail, logement, justice, institutions, fiscalité, immigration) avec **bandeau 5 recommandations**.
  - **62 événements / 14 arcs nationaux multi-étapes** (+8 nouveaux arcs réalistes en 3 étapes : eau/sécheresse, cyberattaque CHU, pénurie médicaments, choc énergétique Sévérie, grève du rail, blocus agricole, mouvement étudiant, rapport retraites).
  - **12 sujets médias dynamiques × 3 angles**, **4 tons** (dont `Direct / Terrain`) et **interpellation d’un rival** optionnelle.
- [x] **Jalon 6 · Produit culte (`src/browser.js`, `src/interface.js`, `src/screens.js`, `src/style.css`)** :
  - **Recherche globale rapide (`⌘K` / `Ctrl+K` / loupe)** indexant les 110 lois, 6 régions, 10 sites, 4 voisins, 7 ministres, 22 personnalités, 5 corps intermédiaires et 12 thèmes médias.
  - **Calendrier saisonnier** (`Session d’hiver / printemps / rentrée / budgétaire`), **liens de défi sans serveur (`?seed=&party=&mode=&diff=`)** avec bandeau `Défi partagé détecté`, **3 emplacements de sauvegarde enrichis** (portrait, parti, date) + export/import JSON, et **archives feuilletables des Unes du Courrier d’Astrée**.
- [x] **Validation complète V5** :
  - `node build.mjs` → `dist/index.html` autonome (**1 793 Ko**), URLs absolues `https://republique-kappa.vercel.app` vérifiées.
  - `node tests/check-v2.mjs` → **30/30 tests moteur V1–V5 passés**.
  - `node tests/views-v2.mjs` → **827 rendus V5 contrôlés** (zéro `NaN`/`undefined`/XSS, 100 % `data-a` vérifiés).
  - `node tests/simulate-v2.mjs 60` → **60 graines × 80 trimestres (4 800 trimestres, 300 élections, 0 blocage)**, **62/62 événements rencontrés**, **9/9 partis vainqueurs**, Percée `12/12` actif vs `0/12` passif.
  - Intégrité SHA-256 de `passation/reference-v1/` (10/10 fichiers) : **OK**, `src/legacy-v1.js` strictement inchangé.
  - Inspection visuelle Chrome réelle (`1440×900`, `390×844`, `375×667`) sur **28 captures** (tous onglets et sous-onglets, modales `ⓘ` 2.0, `⌘K`, amendements, Grand Débat TV, mobiles 390 & 375) : **0 px de débordement**, **0 cible mobile < 44 px**, **0 icône d’en-tête rognée**, **0 erreur console**.

---

## Historique V4 (socle conservé)

### Chantiers V4 livrés (Refonte tactile « anti-tableur », Atlas éditorial, Grands Soirs, Scandales/Coulisses & Livre d’Histoire)
- [x] **Design système tactile & Règle 0 (« Anti-IA Excel »)** :
  - Palette papier parchemin (`#f4eee2` avec léger grain SVG), contraste de plans entre surfaces de décision (`#fffdf8`) et contextes encastrés (`#efe8da`), couleurs sémantiques vert sapin (`#2d7a57`) / ambre (`#b8761c`) / carmin (`#b23b3b`), teintes pastel `color-mix` (`--party-color` + liseré gauche) appliquées à toutes les cartes et lignes de partis, espaces insécables (`\u00a0`) sur toutes les unités et `tabular-nums`.
  - Suppression de tous les textes de remplissage répétitifs (`Réf.` ×6, `Première vague de la législature` ×3, `À obtenir` ×3).
  - Navigation unifiée en **5 pôles respirants** (Desktop & Dock mobile) : **Bureau · Atlas · Pouvoir · Médias · Carrière**, avec alias rétrocompatible dans `goto()`.
  - Fix `SITE_URL` dans `build.mjs` et `src/share.js` → URLs absolues `https://republique-kappa.vercel.app` vérifiées dans `dist/index.html` (`og:url`, `og:image`, `twitter:image`).
- [x] **Chantier 1 · Atlas éditorial gravé `1200×675` au premier plan (`src/atlas.js`)** :
  - L’onglet `Pays` devient **Atlas** et ouvre **`Atlas & Voisins` par défaut**.
  - **Mini-Atlas cliquable** intégré en haut de la colonne droite du **Bureau** avec badges diplomatiques des 4 voisins.
  - Rendu fidèle à la maquette : cadre à damiers + double filet or, mer bathymétrique 3 couches + rose des vents dorée, **6 régions organiques Bézier** aux teintes pastel éditoriales et pastilles partisanes, reliefs gravés, fleuve Valois, corridor ferroviaire à traverses, marqueurs iconiques (*Val-Royal ★, Bréval usine, Port-Azurine ancre*, crises pulsantes), **4 pays voisins** (*Lydor O, Valmont N, Maréa E, Sévérie SE*) avec blasons héraldiques, badges diplomatiques colorés et **hachures carmin animées sur les frontières en crise**.
  - Tiroir d’inspection parchemin : portrait du baron régional, alertes/frondes, KPI sémantiques et actions directes (`Visite & crédits locaux`, `Négocier` / `Riposter`). Contrôles zoom mobiles déplacés en barre dédiée pour ne jamais masquer la carte.
- [x] **Chantier 2 · Chirurgie écran par écran & Portraits SVG distinctifs (`src/portraits.js`)** :
  - **39 portraits SVG** (16 joueurs + 23 casting) retravaillés : 5 contours de visage, 15 coiffures/calvities, traits d’âge, lunettes rondes/rectangulaires, barbes, foulards/cols/cravates et ombrage double ton (vérifiés visuellement sur planche-contact dédiée puis supprimée).
  - **Création Étape 2** : cartes pastel avec portraits agrandis + **Dossier de campagne** (portrait 88 px, barre de sièges, 5 jauges bipolaires `-3..+3`, mini-portraits alliés, puces rouges de lignes rouges, mini-carte des bastions).
  - **Bureau above-the-fold 1440×900** : boutons du dossier prioritaire tous visibles à `y ≤ 693 px`, portraits des partenaires (`AP`, `UC`, `EC`), dépêches avec sceau de cire, tableau de bord `2×3` à micro-barres et pastilles d’état.
  - **Parlement** : Hémicycle SVG avec infobulle dynamique au survol, tous les partis teintés pastel + **Simulateur de majorité interactif (51 / 67)** et 3 projets de loi recommandés en colonne droite.
  - **Gouvernement** : frise pleine largeur 3 colonnes avec barre temporelle `T1 2027 ━━━ T4 2030` sans vide ni `%` orphelin, ministères pastel avec portraits, carte **Présidence** avec portrait 58 px + progression, 3 emplacements visuels `Programme commun` et jauges `Contrôle parlementaire` (5/10 et 51).
  - **Atlas > Économie** : une seule puce `Référence · T1 2027`, pastilles macro sémantiques, 9 barres vert/ambre/rouge sur `Conditions de vie` (inversée pour `Tension sociale`) avec repère médian 50 et `ⓘ`.
  - **Carrière > Mon parti** : 5 jauges bipolaires `-3..+3` officiel vs image perçue (`% d’alignement`) et cartes d’objectifs de mandat.
- [x] **Chantiers 3 & 4 · Micro-interactions, badges delta flottants & mécaniques qui « mordent » (`src/scandals.js`)** :
  - Badges flottants temporaires (`+1,6 pt opinion`, `−0,60 M C trésorerie`, sièges, crédibilité) respectant `prefers-reduced-motion`.
  - Barons régionaux hostiles (`confiance < 36` → fronde locale pesant `−3,5` utilité sur les votes parlementaires territoriaux), menace de démission ministérielle (`ruptureAct`), dérive diplomatique des 4 voisins avec chocs économiques/inflation/frontières réels en statut `Crise / Embargo`.
- [x] **Chantier 5 · Grands Soirs & Sound Design Web Audio (`src/drama.js`, `src/audio.js`)** :
  - **Soirée Électorale 20h00** : bandeau TV en direct, portraits des têtes de liste, remplissage progressif de l’Hémicycle siège par siège et bascule couleur des 6 régions (avec bouton `Passer` et respect `prefers-reduced-motion`).
  - **Grand Débat TV** : 3 manches portrait vs portrait, barre de dynamique, piège citant une vraie contradiction de la partie et sondage express *« Qui a convaincu ? »*.
  - **Votes à suspense** (47–54 voix, censure, 67 voix) + **Sound Design 100 % Web Audio synthétisé** (papier, marteau, presse, crise, tic) avec bouton **Son / Muet** en en-tête persisté dans `localStorage`.
- [x] **Chantier 6 · Scandales, Coulisses & Livre d’Histoire (`src/scandals.js`, `src/chronicle.js`)** :
  - Dilemmes humains / scandales (*Couvrir* avec risque de fuite différée 1–3 trimestres vs *Lâcher*), **Pouvoir > Coulisses** (pactes secrets `+10` utilité vote avec fuite différée jouable dans *Le Courrier* : nier, assumer, contre-attaquer), et **Livre d’Histoire d’Astrée** (notice biographique, chronologie datée, carte du bilan régional et épitaphe dynamique des historiens).
- [x] **Validation complète V4** :
  - `node build.mjs` → `dist/index.html` autonome (`1 670 Ko`), URLs absolues `https://republique-kappa.vercel.app` vérifiées.
  - `node tests/check-v2.mjs` → **29/29 tests moteur V1/V2/V3/V4 passés**.
  - `node tests/views-v2.mjs` → **683 rendus dynamiques V4 + contrôles Règle 0 passés**, 100 % des `data-a` vérifiés.
  - `node tests/simulate-v2.mjs 60` → **60 graines × 80 trimestres (4 800 trimestres, 300 législatives, 0 blocage)**, 9/9 partis compétitifs, Percée `12/12` actif vs `0/12` passif.
  - Intégrité SHA-256 de `passation/reference-v1/` (10/10 fichiers) : **OK**.
  - Inspection Chrome réelle (`1440×900` + `390×844`) sur **17 captures** (dont planche-contact des 39 portraits, Atlas comparé à la maquette, Bureau above-the-fold, Parlement, Gouvernement, Économie, Coulisses, Mon parti, Grand Débat TV, Livre d’Histoire, Soirée 20h00 et 4 vues mobiles 5 pôles) : **0 px de débordement**, **0 cible mobile < 44 px**, **0 erreur console**.

---

## Historique V3 (socle conservé)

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
