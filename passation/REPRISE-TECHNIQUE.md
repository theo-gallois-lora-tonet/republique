# Guide de reprise de République

Lis d’abord `Mission-Republique-V2.md` à la racine. Cette note distingue les mécanismes existants des travaux demandés. Le jeu joint reste la V1. La mission V2 est à exécuter.

## Point de départ

Les 34 fichiers de l’archive source V1 sont directement disponibles à la racine et dans `src/`, `assets/`, `tests/` et `dist/`. Le dossier `passation/` contient les compléments de transmission. Le PNG original est conservé à part. La page autonome intègre sa version WebP ainsi que DM Sans et Lora. Conserver les licences fournies.

Le jeu s’ouvre par double-clic sur `dist/index.html`. Le fichier `passation/reference-v1/Republique.html` est une copie figée de l’original, utilisable hors ligne. Utiliser un profil de test distinct pour les imports et les essais de sauvegarde. Ces tests peuvent remplacer l’enregistrement automatique du navigateur de test.

Au premier lancement, depuis la racine, avec Node.js 24 comme environnement de référence, sans installation de paquets, exécuter dans l’ordre les quatre commandes de la mission. Le contrôle `node passation/verifier-v1.mjs` cible le point de départ. Après modification il est normal que le fichier diffère. Garder les références et ajouter un test V2 qui vérifie la migration ou la reprise en mode historique.

## Où intervenir

| Sujet | Points d’entrée en V1 | À surveiller |
| --- | --- | --- |
| Assemblage | `build.mjs` et sa liste `modules` | Le JavaScript est concaténé dans une seule fermeture. Toute nouvelle source doit être reliée à la construction et testée. Les tests chargent la chaîne `engine`. |
| État | `src/game.js` · `create`, `open`, `execute`, `reduce`, `finish`, `invariant` | La vue appelle `dispatch` dans `src/browser.js`. Les interactions de jeu doivent être des commandes vérifiées, sérialisables et rejouables. Les filtres et infobulles restent dans la vue. |
| Identité et départ | `src/data.js` · profils, axes et scénarios. `src/interface.js` · `setupScreen`, `axisInputs`, `lesson`. `src/browser.js` · options et congrès | Le bloc identité est un élément replié. La création et le congrès limitent les positions à −2…2. Le tutoriel suppose 32 sièges, un allié précis et un dossier fixe. |
| Mesures | `src/data.js` et `src/content.js` · 48 mesures. `src/strategy.js` · `lawFields`, `dealForm`, `policyEditor`, `parliamentView` | Le catalogue filtre déjà par domaine. Les engagements parcourent toute la liste. Une même mesure peut recevoir plusieurs étiquettes de recherche sans dupliquer sa définition ni son coût. |
| Relations | `src/coalition.js` · `closeness`, `memory`, `termsOfDeal`, `counter`, `consultations`. `src/parliament.js` · `utility` | La confiance est orientée. Pour afficher leur confiance envers moi, lire `q.trust[s.me]`. La proximité et la décision sur un texte ont aussi leurs propres facteurs. Vérifier la confiance initiale après personnalisation. |
| Ordre du jour et institutions | `src/parliament.js`, `src/coalition.js`, `src/game.js` | L’investiture exige 51 oui. Une loi demande 51 présents et plus de oui que de non. Une révision demande 67 oui. La censure est constructive. L’élection anticipée ne déplace pas la présidentielle. |
| Finances et chantiers | `src/economy.js` · `processLaws`, `book`, `settle`, `annualPlan` | État en Md C, parti en M C. Un paiement unique reste unique. Distinguer vote, promulgation, prise d’effet, crédits, livraison et impact. Une consultation de prévision ne consomme aucun tirage. |
| Société et scrutins | `src/opinion.js` · `people`, `opinions`, `ballot`, `aggregate`, `dhondt` | 36 cohortes croisent six territoires et six groupes. Archiver les voix régionales datées et les identités des partis. Utiliser le scrutin réel, garder le sondage séparé. |
| Carte | `src/screens.js` · `country`, `mapView`, `bars`, `regionTable` | La sélection régionale et les intentions de vote existent. Les polygones indiquent la sélection. Ajouter l’historique avant de proposer des comparaisons. Ne jamais rappeler `ballot` pour dessiner. |
| Adversaires | `src/bots.js` · `prepare`, `bots`, `aiDraft`, `spend` | Conserver les contrôleurs humains et automatiques distincts. Trois points d’action par trimestre, plafond de campagne de 6 M C. Vérifier la capacité du nouveau parti à agir sans député. |
| Événements | `src/events.js`, `src/stories.js` · `openCrisis`, `respond`, `closeCrisis`, `storyStart`, `storyResponse` | Les quatre épisodes des aciéries ont les identifiants `forge1` à `forge4`. Conserver les liens avec le rail, les salariés et les résultats locaux. Une réaction de l’opposition et une décision gouvernementale doivent pouvoir coexister. |
| Présentation et commandes | `src/interface.js`, `src/strategy.js`, `src/screens.js`, `src/browser.js`, `src/style.css` | Échapper les noms et textes saisis. Conserver les actions `data-a` et champs `data-k` ou adapter leurs gestionnaires et tests ensemble. Restaurer le focus après un nouveau rendu. |

## Quatre pièges qui justifient un test avant modification

**1. Six partis, six régions et six groupes sociaux.** Le tableau `ids` de la V1 sert parfois à parcourir les trois. Rechercher chaque usage et identifier l’entité attendue. Par exemple, `game.js` initialise les implantations, les bilans sociaux et les scores régionaux avec cette même liste. `economy.js` l’utilise pour les aides, `bots.js` pour les lieux des meetings et `screens.js` pour la meilleure région. L’hémicycle de `strategy.js` contient l’ordre fixe des six partis et le bilan divise la confiance par cinq. Tester huit partis, six régions, six groupes et une formation sans siège. Vérifier tout particulièrement l’aide universelle, le nombre de points dans l’hémicycle, les campagnes et l’absence de valeur indéfinie. Le plafond de campagne de 6 M C est indépendant du nombre de partis.

**2. Fondation et scrutins.** Dans `opinions`, le poids hérité dépend notamment des sièges initiaux. Un parti qui démarre à zéro a besoin d’une base mesurable de soutiens pour progresser sans se voir attribuer des voix gratuitement. Vérifier les listes avec et sans sièges, les historiques de sondages, les matrices de confiance, les candidats, le seuil national inclusif de 4 % et les coalitions. `combinations` parcourt des sous-ensembles et limite la taille des équipes. Mesurer les consultations avec des groupes supplémentaires et les soutiens extérieurs. Une création en cours de partie doit conserver les auteurs des lois et les votes passés.

**3. Niveaux et hasard.** Les trois difficultés sont des indices dans plusieurs tableaux. Examiner `create`, `economy`, `termsOfDeal`, `aiDraft`, `ballot`, les infobulles et les tests. L’ancienne valeur 2 signifie Expert. Utiliser des identifiants stables pour éviter de convertir une ancienne partie en Difficile. Le lancement aléatoire doit pouvoir reconstruire la même situation à partir de la sauvegarde. Les flux `world`, `ai`, `poll` et `election` ne doivent pas dépendre du nombre de rendus. Vérifier aussi `openCrisis`, qui force le premier épisode selon le scénario en V1.

**4. Démographie et comptabilité.** Les 32 millions de résidents servent de constante dans les cohortes, le calcul de participation et les libellés. Si les flux migratoires modifient la population, consolider les valeurs à partir du même état territorial. Définir les dénominateurs du chômage, de la participation et des revenus. Toute aide locale déjà versée par le budget national doit être ventilée et non ajoutée une deuxième fois.

## Préserver les parties

La V1 porte déjà **le format de sauvegarde 2**, avec le préfixe local `astree.v2.`. Le numéro de version commerciale et la version du fichier sont indépendants. `pack` conserve configuration et commandes. `unpack` recrée la partie avant de rejouer ces commandes. Un changement de répartition initiale, d’ordre des tirages ou de comportement des adversaires peut donc modifier le passé ou casser un import.

Séparer la clé de stockage et la version des règles si le résultat du rejeu change. Une solution consiste à relire l’ancien journal avec les règles V1 avant conversion contrôlée de l’état obtenu. Une autre consiste à maintenir un mode de continuité historique explicite. Tant que la migration est incertaine, conserver le fichier original et proposer la version historique. Avant toute écriture, valider le schéma, les tailles, les droits, la phase et les invariants. Ne jamais interpréter les données importées comme du code. Protéger la sauvegarde active contre les erreurs d’import et de quota.

Les fichiers de `passation/reference-v1/cas/` sont six **sauvegardes synthétiques** construites avec le moteur de la V1. Ils ne contiennent aucune partie du joueur. Les ouvrir via « Charger une partie » puis « Importer un fichier ». Le fichier `attendus.json` situé un niveau au-dessus contient les valeurs à comparer pour chaque reprise. Il ne s’importe pas.

| Cas | Point à observer |
| --- | --- |
| 01 · Négociation | L’offre de huit trimestres attend son envoi. Aucun point n’a été débité. |
| 02 · Amendement | Le chèque fait l’objet d’un amendement sur son financement. Le scrutin reste à tenir. |
| 03 · Présidence | Le duel est ouvert au T4 2029. Les deux finalistes ont déjà été désignés. |
| 04 · Législatives | Le bilan de 16 trimestres est affiché avant poursuite en carrière. |
| 05 · Carrière | Le cas 04 suivi d’une seule commande mène au T1 2031 avec la même dette. |
| 06 · Opposition | En Express, le Pacte conservateur a déjà mené un meeting et déposé le crédit aux PME. |

## Mesures de référence

Les contrôles V1 donnent 38 tests du moteur et 666 rendus de chaînes HTML. Ces derniers ne pilotent aucun navigateur. Le bilan d’origine distingue les essais dans Chrome et l’émulation du format mobile. Les six contrôles ajoutés pour la transmission vérifient le rejeu, la commande suivante et le refus de sa répétition.

La simulation `node tests/simulate.mjs 5` donne un aperçu rapide. `node tests/simulate.mjs` exécute 100 séries de 80 trimestres et 100 comparaisons de 16 trimestres. Elle réécrit `tests/simulations.json` et affiche la synthèse. Conserver les résultats V1 avant les essais V2. La sortie de référence figure dans `tests/synthese.json`. Le Bloc citoyen est premier en voix 319 fois sur 500. Cette fréquence agrège plusieurs situations et ne correspond pas au taux d’accès au gouvernement.

Étendre l’échantillon aux nouveaux partis, aux quatre difficultés et aux départs aléatoires. Le script initial sélectionne six partis et trois difficultés par des restes de division. Mesurer aussi la stabilité des gouvernements, le temps hors du Parlement, le délai de formation, l’évolution des petites listes et la fréquence des événements par territoire. Conserver les tests historiques avec leur portée et ajouter les nouveaux cas sans diluer les seuils de contrôle.
