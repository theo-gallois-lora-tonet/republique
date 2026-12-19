# RÉPUBLIQUE — Prompt complet pour ChatGPT Work

Copie le texte à partir de « Début du prompt » dans une nouvelle conversation Work. Tu peux aussi joindre ce fichier et écrire : « Exécute le cahier des charges joint. Commence la réalisation du jeu et poursuis jusqu’à une première version complète, jouable et testée. »

---

## Début du prompt

Tu vas concevoir et développer **RÉPUBLIQUE**, un véritable jeu de stratégie politique solo, jouable dans un navigateur sur ordinateur et téléphone.

Je veux diriger un parti dans une démocratie fictive, affronter des partis contrôlés par le jeu, négocier, gouverner ou faire de l’opposition, gérer les conséquences de mes choix et disputer des élections. L’expérience doit être immersive, agréable et facile à prendre en main, avec une profondeur stratégique qui se révèle progressivement.

Je joue beaucoup aux jeux de gestion, notamment à Football Manager. Ce qui m’intéresse dans cette référence : un monde qui continue d’agir, des adversaires crédibles, des décisions qui se répondent, une mémoire des événements, des trajectoires différentes et l’envie de lancer le tour suivant. Ne reproduis pas sa densité d’interface.

**Ta mission est de fabriquer le jeu.** Ne t’arrête pas à un document de conception, une présentation, une page d’accueil ou quelques événements à choix multiples.

### 1. Ton rôle et ta manière de travailler

Assume les fonctions de game designer, développeur, concepteur de simulation, scénariste politique, designer UX/UI et responsable qualité.

Prends les décisions de réalisation courantes sans me demander de choisir des détails techniques. Inspecte d’abord les outils, fichiers et éventuels projets existants. Préserve le travail déjà présent et les instructions applicables. Utilise les compétences et outils disponibles quand ils améliorent concrètement le résultat.

Organise ton travail autour d’une boucle complète jouable, puis enrichis-la. Rends les mécanismes fondamentaux fiables avant de multiplier le contenu. Si une contrainte empêche un objectif, développe l’alternative la plus utile et explique précisément la limite.

Ne promets pas une perfection impossible, une durée de développement fictive ou des tests non réalisés. Distingue toujours ce qui fonctionne, ce qui a été testé, ce qui manque et ce qui dépend d’un service externe.

### 2. Périmètre : un excellent jeu solo

La version actuelle comprend :

- Un joueur humain face à plusieurs partis automatisés.
- Une partie entièrement possible sans compte, sans serveur et sans connexion permanente après le chargement des ressources nécessaires.
- Une simulation locale, des sauvegardes et une reprise fiable.
- Une interface française, utilisable sur ordinateur et téléphone.
- Des parties complètes, avec élections, gouvernements successifs et bilan.

Le moteur doit pouvoir accueillir plus tard plusieurs humains, à distance ou sur le même appareil. Prévois une séparation entre un parti et son contrôleur humain ou automatisé, ainsi que des commandes sérialisables. **Ne développe pas maintenant de réseau, de comptes, de salons, de codes d’invitation ou de synchronisation.** Ne présente aucun multijoueur comme disponible.

Le jeu ne doit nécessiter aucun appel à une IA générative pendant une partie. Les textes, stratégies, réactions et événements reposent sur des données écrites, des règles, des conditions et un hasard reproductible. Aucun coût d’API récurrent pour jouer.

### 3. Ce que doit ressentir le joueur

Le joueur doit pouvoir comprendre, sans cours préalable :

1. Quelle est sa situation politique ?
2. Quel problème exige une décision ?
3. Quelles solutions peut-il réellement mettre en œuvre ?
4. Qui soutiendra ou refusera chacune d’elles, et pourquoi ?
5. Quels effets sont attendus maintenant et plus tard ?
6. Qu’est-ce qui a finalement changé ?

La difficulté vient des arbitrages, du temps, des ressources, des désaccords et de l’incertitude. Elle ne doit pas venir d’informations essentielles cachées dans une interface confuse.

Chaque tour doit offrir quelques décisions importantes. Lire un sondage, consulter une loi ou comprendre un vote doit être gratuit. Le jeu doit aussi permettre de ne pas réformer lorsqu’attendre est une stratégie raisonnable.

### 4. Principes de conception non négociables

- Une mesure a un coût, une procédure, un calendrier, des bénéficiaires et parfois des perdants.
- Une décision politique n’est pas évaluée par un simple bonus « droite », « gauche » ou « populaire ».
- Un effet économique provient d’un mécanisme défini et de l’état du pays.
- Les partis disposent des mêmes procédures et contraintes. Les bots ne lisent pas les intentions secrètes du joueur.
- Les citoyens ne changent pas tous d’avis de la même façon.
- La confiance, les promesses et les accords ont une mémoire.
- Une victoire électorale n’efface ni la dette, ni les lois, ni les crises.
- Une défaite n’entraîne pas automatiquement la fin de partie.
- Les événements ouvrent des situations à gérer. Ils ne constituent pas tout le jeu.
- Aucune option ne doit être universellement supérieure dans tous les contextes.
- Une action indisponible explique la condition manquante.
- Aucun bouton décoratif ne doit simuler une fonctionnalité inexistante.

La politique doit être traitée avec nuance. Aucun courant démocratique n’est programmé pour avoir toujours raison. Les atteintes aux libertés, à l’État de droit ou à la probité doivent néanmoins avoir des conséquences institutionnelles explicites, distinctes d’un simple positionnement partisan.

### 5. Univers de départ

Le jeu se déroule dans la **République d’Astrée**, démocratie contemporaine fictive de 32 millions d’habitants. Sa monnaie est la couronne astréenne, notée C. Les finances nationales utilisent les milliards de couronnes, notés **Md C**.

Le pays possède six régions, des villes, des campagnes, une économie de services et d’industrie, une population vieillissante, une dépendance énergétique partielle et des tensions sur le logement. Il entretient des relations avec des partenaires commerciaux fictifs.

Ne transpose pas automatiquement les règles françaises : les institutions d’Astrée sont celles définies ci-dessous. Les chiffres sont des paramètres de jeu à équilibrer, jamais des prévisions économiques réelles.

Répartition initiale de la population :

| Région | Poids | Identité et principaux enjeux |
|---|---:|---|
| Grand-Val | 24 % | Capitale, services, universités, loyers élevés |
| Bassin du Nord | 19 % | Industrie, reconversion, emploi, énergie |
| Côte d’Azurine | 17 % | Ports, tourisme, emplois saisonniers, littoral |
| Plaines centrales | 15 % | Agriculture, mobilité, services publics |
| Hautes-Terres | 14 % | Vieillissement, santé, désenclavement |
| Val des Sources | 11 % | Recherche, PME, énergie, croissance urbaine |

Ces poids totalisent 100 %. Les caractéristiques régionales influencent réellement les votes et les politiques. Une carte peut être stylisée ; elle doit correspondre aux six régions et servir à consulter des données.

### 6. Institutions : des règles simples et explicites

Astrée est une république parlementaire dotée d’un président élu directement, aux pouvoirs limités. Le Premier ministre dirige la politique gouvernementale.

**Assemblée :** 100 sièges. Mandat ordinaire de quatre ans, soit seize trimestres. La majorité absolue est de 51 sièges. Le total des sièges reste toujours exactement égal à 100.

**Législatives :** scrutin proportionnel national, seuil de 4 % des suffrages exprimés, attribution par la méthode de D’Hondt. Agrège d’abord les votes régionaux en nombres de voix. Redistribue bien les 100 sièges entre les partis éligibles. Définis une règle stable pour les égalités. Les sièges ne sont jamais une simple copie arrondie des sondages.

**Présidentielle :** mandat de cinq ans, soit vingt trimestres ; deux tours, majorité absolue des suffrages exprimés au premier tour, puis duel entre les deux premiers. Les reports de voix dépendent des électeurs, des proximités et des consignes ; une consigne ne transfère pas automatiquement tous les votes. Le calendrier présidentiel est indépendant du calendrier législatif.

**Président :** il propose une personnalité pour former le gouvernement, après consultations et en tenant compte des soutiens parlementaires. Il promulgue les lois, peut demander une seule nouvelle lecture et peut saisir la Cour constitutionnelle. Il ne dispose pas d’un veto permanent et ne dirige pas le budget. La cohabitation est possible. Si le joueur remporte la présidence, il continue à jouer son parti et obtient seulement ces pouvoirs précis, sans créer un second tour d’actions gratuit.

**Investiture :** un gouvernement entre en fonction après un vote de confiance recueillant au moins 51 voix favorables. Un gouvernement minoritaire est possible si des partis extérieurs lui accordent cette confiance, puis conservent leur liberté sur les lois.

**Lois ordinaires et budget :** au moins 51 députés présents, abstention comprise ; plus de voix pour que de voix contre. Une égalité entraîne le rejet. Une abstention n’est ni un oui ni un non. Présente la règle à côté du résultat.

**Censure constructive :** elle nécessite 51 voix favorables et le nom d’un Premier ministre de remplacement. Elle change le gouvernement, sans organiser automatiquement de nouvelles élections. Une tentative formelle par parti et par trimestre au maximum.

**Révision constitutionnelle :** 67 voix favorables. Elle passe par des objets de réforme explicitement implémentés. Aucun champ libre ne permet de contourner le moteur ou de s’attribuer tous les pouvoirs.

**Dissolution :** le Premier ministre ne peut pas l’ordonner. Le président peut la prononcer après deux tentatives d’investiture infructueuses dans la même séquence de formation, sous réserve qu’aucune dissolution n’ait eu lieu au cours des quatre derniers trimestres. Elle déclenche une élection à la fin du trimestre suivant. Le gouvernement sortant assure les affaires courantes pendant cette période. Ne crée aucune boucle infinie de négociation ou de votes qui empêcherait le temps de passer.

**Affaires courantes :** application des lois existantes, dépenses autorisées selon le régime provisoire décrit plus bas, gestion limitée des urgences. Les réformes structurelles et les dépenses discrétionnaires supplémentaires exigent un gouvernement investi ou une habilitation parlementaire définie.

**Contrôle constitutionnel :** la Cour vérifie une liste explicite de règles, notamment la procédure, la compétence de l'auteur et les protections institutionnelles applicables. Elle ne rejette pas une politique simplement parce qu'elle est coûteuse ou impopulaire. Une saisine suspend au maximum une phase d'examen définie ; elle produit une décision motivée et peut conduire à corriger les dispositions concernées. N'utilise pas cet arbitre comme un événement aléatoire capable d'annuler n'importe quel choix.

**Renouvellement de l'Assemblée :** les textes non votés deviennent caducs et peuvent être redéposés. Les lois promulguées, contrats publics, projets et dettes subsistent. Les accords de coalition doivent être confirmés ou renégociés avec les nouveaux sièges. Le changement de majorité ne remet pas le pays à zéro.

N’ajoute pas un Sénat, des collectivités élues, des élections municipales ou une procédure exceptionnelle inspirée d’un autre pays avant que ce socle fonctionne.

### 7. Mise en place et création du parti

La nouvelle partie permet de choisir : scénario, durée, difficulté, parti de départ, nom du dirigeant et apparence du parti. Les choix disposent de valeurs par défaut pour pouvoir commencer rapidement.

Le joueur peut prendre un parti existant ou personnaliser l’une des bases disponibles : nom, sigle, couleur, dirigeant, trois priorités et positions politiques.

Pour une première partie, propose le **Bloc citoyen**, avec 32 sièges et une situation de coalition accessible. Les sièges de départ sont hérités de l’élection précédente, expliqués comme tels. Personnaliser le programme ne produit pas une nouvelle élection magique. Une rupture importante avec l’identité historique affecte progressivement la cohésion et la fidélité des électeurs.

Situation de référence :

| Parti | Sièges | Ligne initiale | Tension interne |
|---|---:|---|---|
| Bloc citoyen | 32 | Réformisme social, services publics, compromis | Aile sociale et aile gestionnaire |
| Alliance progressiste | 26 | Redistribution, salaires, protection des salariés | Rupture rapide ou réformes négociées |
| Écologie commune | 16 | Transition, logement, investissements durables | Exigence climatique ou participation gouvernementale |
| Union du centre | 12 | Stabilité, finances publiques, coopération extérieure | Compromis ou identité indépendante |
| Pacte conservateur | 9 | Entreprises, sécurité, maîtrise des dépenses | Libéralisme économique ou protection territoriale |
| Mouvement populaire | 5 | Souveraineté, pouvoir d’achat, protection des territoires | Protection sociale ou discipline budgétaire |

Les noms restent fictifs. Chaque parti doit pouvoir accepter des compromis plausibles. Aucun n’est automatiquement malhonnête, incompétent ou allié du joueur.

Au lancement de référence, une nouvelle Assemblée vient d’être élue et un gouvernement doit être formé. Le président en place, issu de l’Union du centre, a encore douze trimestres de mandat. Il peut donc y avoir une présidentielle avant les législatives suivantes.

### 8. Positions politiques et identité du parti

Utilise cinq axes internes, affichables avec des mots simples :

1. Redistribution et intervention publique ↔ marché et initiative privée.
2. Libertés individuelles ↔ ordre et conservatisme social.
3. Transition rapide ↔ priorité aux coûts immédiats et aux activités existantes.
4. Coopération internationale ↔ souveraineté nationale.
5. Participation et contre-pouvoirs ↔ concentration de l’exécutif.

Ces axes décrivent des préférences ; ils ne résument pas la compétence, l’honnêteté ou le résultat d’une politique. Chaque texte possède des effets propres, qui ne se déduisent pas simplement de sa place sur un axe.

Le programme évolue par congrès ou décision stratégique, avec un coût de crédibilité en cas de revirement. L’utilisateur peut comprendre ce coût avant de confirmer.

### 9. Temps, modes et rythme

Le jeu se joue au tour par tour. Un tour ordinaire représente un trimestre. Il n’existe pas de chronomètre imposé.

- **Initiation :** tutoriel contextualisé dans le scénario de référence ; les premières décisions sont guidées puis le joueur reprend la main.
- **Express :** six trimestres restants d’un mandat, une situation déjà installée, une crise principale et une législative finale. Objectif de durée : environ 20 à 35 minutes, à vérifier en jouant.
- **Mandat :** seize trimestres jusqu’aux prochaines législatives ; négociations de départ et éventuelle présidentielle selon le scénario. Objectif indicatif : 60 à 100 minutes, sans promettre cette durée avant test.
- **Carrière :** succession de mandats, poursuite après les défaites, transformation du pays et des partis. Plusieurs heures possibles.

Le mode Express utilise un état initial cohérent, avec son propre calendrier. Il n’accélère pas artificiellement les effets d’une infrastructure de dix ans pour la terminer en un trimestre. Les projets longs peuvent rester en cours à la fin et être évalués comme tels.

### 10. Déroulement précis d’un trimestre

Implémente une machine à états, et non une collection d’écrans sans procédure commune.

Ordre de référence :

1. **Ouverture :** publication du bilan précédent, nouveaux événements admissibles, mise à jour des sondages et informations publiques.
2. **Stratégie des partis :** chaque parti prépare ses priorités à partir des informations auxquelles il a accès. Les intentions non annoncées restent privées.
3. **Actions et négociations :** propositions, contacts, accords, préparation de textes et campagne. La simulation économique reste en pause.
4. **Agenda parlementaire :** fixation des textes et amendements éligibles, selon les droits d’agenda et les échéances.
5. **Votes et procédures politiques :** résolution des votes annoncés, éventuelle confiance ou censure. Les mesures rejetées ne sont pas appliquées.
6. **Entrée en vigueur :** activation des décisions selon leur date légale et leur calendrier d’exécution.
7. **Résolution du trimestre :** calcul économique unique, comptes publics, avancement des projets, effets sociaux et conséquences des engagements.
8. **Élections arrivant à échéance :** ouverture d’une phase dédiée, résultats, répartition des sièges et éventuelle formation du gouvernement.
9. **Clôture :** compte rendu causal, sauvegarde automatique et passage à la date suivante.

Définis et documente les exceptions, notamment une investiture au début de partie ou les deux tours d’une présidentielle. Une sous-phase ne doit pas appliquer une seconde fois les effets économiques du trimestre.

Le joueur décide quand conclure sa phase d’action. Avant un passage irréversible, affiche seulement les engagements, votes ou échéances qu’il pourrait réellement oublier, sans multiplier les confirmations pour chaque clic.

### 11. Actions : liberté avec des limites compréhensibles

Chaque parti dispose au départ de **trois points d’action par trimestre**, utilisés selon un barème visible. Les bots ont le même budget.

Exemples d’actions : préparer un texte, lancer une campagne ciblée, engager une médiation, ouvrir un travail de commission, proposer une plateforme de coalition, réviser une priorité du parti, mobiliser des adhérents.

Lire, voter, consulter les données et répondre à une offre ne consomme pas de point. Les négociations formelles ont un nombre limité de rounds et une date d’expiration ; les messages gratuits ne produisent pas de bonus d’opinion ou de relation cumulable à l’infini.

Les points non utilisés expirent en fin de trimestre. Les ressources persistantes, comme les finances du parti, la confiance et les relations, sont distinctes et ne se rechargent pas en changeant d’écran.

Les finances du parti sont séparées des comptes de l'État. Une campagne n'est pas financée gratuitement par le budget national parce que son parti gouverne. Pour le socle, utilise un financement public et des cotisations selon une règle commune et visible, une trésorerie initiale cohérente avec l'implantation du parti, des coûts de campagne et un plafond de dépenses. Les entrées sont calculées une seule fois par trimestre. Les dons privés, dépenses occultes et réseaux de financement peuvent attendre une extension ; n'ajoute pas une mécanique de fraude superficielle pour remplir un menu.

Les procédures obligatoires du gouvernement ne donnent pas au parti dirigeant une réserve illimitée d’actions politiques. Distingue le fonctionnement administratif, l’agenda de l’exécutif et les actions partisanes.

### 12. Gouverner et faire de l’opposition

**Au gouvernement**, le joueur peut négocier le programme commun, préparer le budget, porter des textes, arbitrer des investissements, conduire les réponses aux crises et rendre compte des résultats.

**Dans l’opposition**, il peut préparer une alternative, utiliser le créneau parlementaire réservé à l’opposition, déposer des amendements, contrôler l’action publique, demander une commission selon les seuils prévus, négocier un soutien ponctuel, proposer une censure constructive et préparer les élections.

L’opposition doit être intéressante pendant plusieurs tours. Elle ne se réduit pas à attendre la prochaine campagne. Les bots savent également exercer cette fonction.

Réserve, par trimestre, un créneau de texte gouvernemental et un créneau d’opposition. Si plusieurs groupes d’opposition sont candidats, utilise une rotation publique pondérée par les sièges et le temps d’attente. Un texte non prêt reste dans la file. Les votes de confiance, le budget annuel et les procédures constitutionnelles disposent de créneaux spécifiques limités, sans permettre une avalanche de textes gratuits.

### 13. Coalitions : des accords qui existent réellement

La formation d’un gouvernement est un système de négociation structuré.

Une offre comporte :

- Les partis membres et les soutiens extérieurs.
- Le candidat au poste de Premier ministre.
- La répartition de cinq portefeuilles fixes, dont celui du Premier ministre, sans création d’un nombre illimité de ministères.
- Trois à cinq engagements programmatiques vérifiables.
- Un cadre budgétaire.
- Des échéances et une méthode de règlement des désaccords.
- Le niveau d’engagement : participation au gouvernement, soutien à la confiance et au budget, ou accord sur un texte précis.

Une offre ne peut pas promettre le même portefeuille à deux partis ou engager un parti qui ne l’a pas acceptée. Une contre-offre modifie des éléments identifiables. L’acceptation d’une promesse est distincte de l’adoption de la loi correspondante.

Pour les cinq portefeuilles, utilise : Premier ministre, Finances, Affaires sociales, Développement et Transition, Intérieur et Justice. Ils regroupent les domaines pour simplifier le jeu. Leur attribution influence les priorités d'agenda, la visibilité et la satisfaction des partenaires ; elle ne permet pas à un ministre de modifier un budget ou une loi sans procédure. N'ajoute des compétences individuelles et remaniements détaillés que s'ils ont un effet compréhensible et testé.

Chaque parti évalue : proximité du programme, bénéfice électoral, coût de participation, postes, confiance, capacité de l’accord à tenir et existence d’une meilleure alternative.

Un refus doit être compréhensible : « Notre groupe accepterait si la baisse des allocations était retirée » est préférable à « Relation insuffisante ».

Les bots peuvent proposer une coalition concurrente, refuser un ministère, soutenir un gouvernement de l’extérieur, quitter un accord ou renégocier. Le joueur peut entrer au gouvernement sans devenir Premier ministre.

Un partenaire ne quitte pas systématiquement la coalition après un petit désaccord. Il tient compte de la gravité, de la répétition, des concessions reçues, des résultats et du risque électoral d’une rupture.

### 14. Lois et amendements

Une loi n’est pas un bouton donnant immédiatement tous ses bonus.

Chaque fiche comporte : identifiant stable, objectif, problème traité, conditions juridiques, paramètres, durée, coût administratif, coût budgétaire brut et net, financement, populations concernées, calendrier d’effets, soutiens estimés, risques et incompatibilités.

Procédure : préparation → examen → amendements admissibles → vote → promulgation ou contrôle applicable → entrée en vigueur → évaluation.

Une procédure courte peut regrouper certaines étapes visuellement, sans supprimer leurs règles. Les textes structurants demandent au moins une étape de préparation avant le vote. Les mesures d’urgence utilisent une procédure explicitement prévue et en supportent les limites.

Amendements possibles : modifier le montant, la cible, la date d’entrée en vigueur, la progressivité, la durée ou le financement. Un amendement doit rester dans le champ du texte. Il n’est pas possible de glisser cinq réformes sans rapport dans une mesure mineure.

Après une modification, recalcule les effets, le budget et les soutiens. Le vote final porte bien sur la version amendée. Un parti peut soutenir le principe, refuser un amendement, puis s’abstenir sur le texte final.

Une loi en vigueur doit pouvoir être modifiée, prolongée ou abrogée selon les procédures applicables. Évite les empilements de lois contradictoires ou les coûts maintenus après abrogation.

### 15. Bibliothèque de politiques : choix nombreux et différents

Construis des familles réutilisables, paramétrables et cohérentes. Le contenu cible de la version enrichie est d’au moins **48 politiques distinctes**, réparties entre les domaines suivants. Plusieurs montants d’une même aide ne comptent pas comme plusieurs politiques.

| Domaine | Possibilités à développer |
|---|---|
| Pouvoir d’achat | Aide ciblée, transfert universel temporaire, indexation de prestations, tarif social, accord salarial négocié |
| Fiscalité | Tranches d’impôt, TVA ciblée, fiscalité des sociétés, niches fiscales, lutte contre la fraude |
| Travail et emploi | Formation, aide à l’embauche ciblée, assurance chômage, négociation salariale, reconversion |
| Santé et solidarité | Soins de proximité, hôpital, prévention, accès aux médicaments, maintien à domicile |
| Éducation et recherche | Effectifs enseignants, apprentissage, bourses, recherche publique, orientation et formation technique |
| Logement | Construction sociale, rénovation, offre privée, encadrement ciblé, fiscalité des logements vacants |
| Énergie et climat | Isolation, production électrique, réseau, tarification carbone avec compensation, aide à la décarbonation |
| Transports et territoires | Rail, transports urbains, dessertes rurales, entretien, infrastructures numériques |
| Industrie et agriculture | Aides conditionnelles, commande publique, soutien aux PME, assurance climatique, diversification industrielle |
| Sécurité et justice | Prévention, moyens d’enquête, justice de proximité, délais judiciaires, contrôle des pratiques |
| Institutions et probité | Transparence, contrôle des dépenses, financement des partis, participation citoyenne, règles de conflit d’intérêts |
| Commerce et affaires extérieures | Accord commercial, diversification des importations, réserve stratégique, coopération diplomatique, aide internationale |

Il est possible de prioriser certaines de ces propositions pour atteindre un ensemble réellement testé. Ne présente pas une politique comme disponible si elle n’a pas d’effets, de procédure et de réactions propres.

Évite les intitulés trompeurs. Une « réforme structurelle » doit indiquer les règles modifiées. La « lutte contre la fraude » doit coûter des moyens, prendre du temps et produire des recettes incertaines, sans devenir une source d’argent infinie.

Laisse plusieurs leviers raisonnables pour un problème : demande, offre, redistribution, investissement, négociation ou attente. Certaines combinaisons se renforcent ; d’autres se neutralisent ou se contredisent.

### 16. Économie : un modèle stylisé mais cohérent

Développe une simulation accessible, avec un nombre maîtrisé de variables interconnectées. Le modèle représente Astrée ; il ne prétend pas prédire un pays réel.

Variables essentielles : PIB réel et nominal, croissance, inflation, emploi et chômage, revenus disponibles par groupe, recettes, dépenses, dette, coût de financement, qualité des services publics, logement, capacité énergétique, confiance économique et tension sociale.

Variables plus détaillées, uniquement si elles interviennent réellement : productivité, investissement, qualifications, capacité administrative, dépendance aux importations, émissions, pauvreté, inégalités et qualité institutionnelle.

Relations à modéliser explicitement :

- Un transfert augmente le revenu de ses bénéficiaires ; sa consommation dépend de leur situation.
- Une relance en économie contrainte peut alimenter les prix davantage que la production.
- Un investissement accroît la capacité après un délai et peut dépasser le budget prévu.
- La formation n’abaisse pas instantanément le chômage du trimestre en cours.
- Une réduction de dépenses peut améliorer le solde et dégrader certains services ou la demande.
- Une hausse fiscale augmente les recettes selon sa base, ses exemptions, sa mise en œuvre et ses effets de comportement.
- Une baisse d’impôt n’est jamais supposée automatiquement s’autofinancer.
- L’inflation modifie certains revenus et dépenses selon leurs règles d’indexation.
- Les recettes et certaines prestations réagissent à l’activité : stabilisateurs automatiques.
- Le chômage dépend aussi des embauches, de l’activité et des compétences, pas seulement d’un bonus « emploi ».
- Des pénuries énergétiques touchent différemment industrie, ménages et régions.

La banque centrale est indépendante. Son taux suit une règle simplifiée, documentée, tenant compte de l’inflation et de l’activité. Le gouvernement ne fixe pas directement ce taux. Une modification influence progressivement l’investissement, le crédit et le refinancement de la dette.

Définis des bornes plausibles, des inerties et des vitesses d’ajustement. Limiter une variable évite une valeur impossible, mais ne doit pas masquer un modèle instable ou une erreur comptable.

### 17. État économique initial de référence

Utilise ce point de départ pour le scénario « Pouvoir d’achat », puis calibre ses paramètres :

| Indicateur | Valeur initiale |
|---|---:|
| PIB nominal annuel de référence | 500 Md C |
| Dette publique initiale | 440 Md C, soit 88 % du PIB de référence |
| Recettes annuelles initiales | 245 Md C |
| Dépenses primaires annuelles initiales | 258 Md C |
| Intérêts annuels initiaux | 11 Md C |
| Dépenses totales annuelles initiales | 269 Md C |
| Déficit annuel initial | 24 Md C, soit 4,8 % du PIB de référence |
| Inflation sur douze mois | 7,2 % |
| Chômage, en part de la population active | 8,4 % |
| Croissance réelle sur douze mois | 0,8 % |
| Taux directeur initial | 4,25 % |

Détail des recettes annuelles : impôt sur les revenus 70 ; taxes sur la consommation 80 ; cotisations 60 ; impôt sur les sociétés 25 ; autres recettes 10. Total : 245 Md C.

Détail des dépenses primaires annuelles : pensions et solidarité 60 ; santé 50 ; éducation et formation 45 ; sécurité et justice 25 ; transports et infrastructures 20 ; énergie et transition 15 ; administration 15 ; entreprises et emploi 10 ; défense 10 ; recherche 8. Total : 258 Md C.

Les valeurs trimestrielles initiales sans saisonnalité sont le quart des flux annuels : recettes 61,25 ; dépenses primaires 64,5 ; intérêts 2,75 ; déficit 6 Md C. La dette est un stock : elle n’est jamais divisée par quatre pour la résolution.

Initialise un historique cohérent pour calculer les glissements annuels. Ne mélange pas croissance trimestrielle, croissance annuelle, variation en pourcentage et variation en points.

### 18. Comptabilité budgétaire obligatoire

La comptabilité doit être une source de vérité commune au moteur et à l’interface.

Pour un trimestre, en l’absence d’opérations financières particulières :

`dépenses totales = dépenses primaires + intérêts`

`déficit = dépenses totales − recettes`

`dette finale = dette initiale + déficit`

Si tu ajoutes une trésorerie, des cessions d’actifs ou des opérations exceptionnelles, utilise une identité complète et documentée. Ne fais pas disparaître de la dette pour équilibrer visuellement un écran.

Le joueur doit pouvoir distinguer : réalisé du trimestre, prévision de l’année, historique annuel et engagements futurs.

- Un programme annoncé à 4 Md C par an représente 1 Md C par trimestre à régime plein, avant saisonnalité et montée en charge.
- Une aide exceptionnelle de 2,4 Md C versée une seule fois coûte 2,4 Md C lors du versement. Elle ne se répète pas automatiquement chaque trimestre.
- Une hausse d’un taux de 20 % à 21 % est une hausse d’un point de pourcentage.
- Une recette attendue à partir du trimestre suivant ne finance pas rétroactivement une dépense déjà engagée.
- Une économie annoncée, une économie votée et une économie effectivement réalisée sont différentes.
- Un taux de marché plus élevé ne s’applique pas instantanément à toute la dette existante. Modélise une structure simplifiée de maturités ou une part de dette refinancée par trimestre.
- Le ratio dette/PIB utilise un dénominateur nominal annuel clairement identifié, et non le PIB d’un seul trimestre.
- Les effets macroéconomiques sur les bases fiscales sont comptés une seule fois.

Le budget est voté annuellement. Les mesures en cours d’année passent par des crédits existants ou un texte financier rectificatif. Un budget rejeté ne supprime pas automatiquement l’État : des douzièmes provisoires reconduisent temporairement les autorisations précédentes, avec restrictions explicites sur les nouvelles dépenses. Au niveau trimestriel, cela correspond à trois douzièmes. Les effets politiques du blocage demeurent.

Les écarts prévision/réalisé doivent être expliqués : activité, inflation, retard d’exécution, coût imprévu ou mesure nouvelle.

### 19. Prévisions : utiles sans révéler l’avenir

Avant confirmation, une décision affiche :

- Son objectif en une phrase.
- Son coût pendant le trimestre et sur une année pleine, lorsque pertinent.
- Sa source de financement ou son recours à la dette.
- Les groupes principalement bénéficiaires et ceux exposés à un coût.
- Ses effets immédiats, différés et incertains.
- L’estimation de ses chances d’adoption, avec les positions publiques des partis.
- Les deux ou trois principaux risques et incompatibilités.

Ces estimations doivent provenir du même modèle que la résolution réelle. N’écris pas des promesses d’effets en dur dans l’interface si le moteur utilise une autre formule.

Une prévision peut être une fourchette ou une direction argumentée. N’affiche pas « inflation −0,73 point » si les informations disponibles ne justifient pas cette précision. Les engagements publics sont visibles ; les décisions non annoncées et les tirages futurs ne le sont pas.

Après résolution, explique les écarts entre prévision et résultat, sans attribuer tout le mouvement d’un indicateur à la dernière décision du joueur.

### 20. Exemple complet à implémenter : crise du pouvoir d’achat

Situation : inflation à 7,2 %, revenus modestes sous pression, croissance faible, déficit déjà élevé et partenaires de coalition divisés.

Propose notamment ces voies, à calibrer dans le moteur :

1. **Aide ciblée exceptionnelle :** 2,4 Md C au total, versés au prochain trimestre aux ménages éligibles. Effet rapide et concentré, dette supplémentaire si aucun financement n’est adopté, extinction automatique après versement.
2. **Baisse temporaire de taxe sur les biens essentiels :** baisse paramétrable et limitée dans le temps. Recettes perdues, transmission partielle aux prix selon la concurrence, bénéfice réparti selon la consommation.
3. **Compensation financée par une contribution temporaire :** aide et prélèvement constituent un ensemble cohérent, avec bases fiscales, calendrier et incertitude sur le rendement.
4. **Accord salarial et médiation :** négociation avec employeurs et représentants des salariés. Résultat conditionnel à la confiance, aux marges et au rapport de force ; couverture incomplète des ménages.
5. **Investissement dans l’offre énergétique et la rénovation :** coût initial et bénéfices différés, effets territoriaux différents, faible réponse immédiate à l’urgence.
6. **Réponse limitée et discipline budgétaire :** soutien plus restreint, priorité au financement de l’État et au ciblage, risque d’insatisfaction des groupes non aidés.

Le joueur peut combiner certaines mesures si ses ressources, son calendrier et sa majorité le permettent. Il peut aussi amender la cible ou la durée. La combinaison ne doit pas cumuler mécaniquement tous les avantages sans coûts supplémentaires.

Les bots doivent diverger de façon explicable. Par exemple : un centre peut soutenir une aide limitée et financée ; des écologistes peuvent réclamer un volet de rénovation ; un parti social peut juger la cible trop étroite ; un parti favorable aux entreprises peut privilégier la négociation ou demander de limiter le prélèvement. Leurs positions exactes dépendent de la conjoncture, du texte et de leurs engagements.

Cette situation doit être jouable jusqu’aux votes, à l’exécution et à l’évaluation ultérieure. Elle sert de premier parcours de validation du jeu.

### 21. Citoyens, groupes et régions

Le pays ne possède pas une unique barre de bonheur.

Construis des cohortes de population, avec des poids contrôlés, des revenus, un statut d’emploi, des préférences et un lieu de vie. Utilise un modèle assez léger pour fonctionner sur téléphone.

Distingue les profils exclusifs utilisés pour les calculs des attributs transversaux. Une personne peut être jeune, locataire et salariée : elle ne doit pas être comptée trois fois. Une structure région × cohorte, avec des attributs, convient si les masses sont conservées.

Pour les indicateurs officiels, utilise les bons dénominateurs : le chômage est calculé dans la population active, les votes parmi les électeurs participants, la pauvreté dans la population concernée. Le taux de chômage initial de 8,4 % doit être compatible avec les cohortes économiques, sans être confondu avec la part des chômeurs dans toute la population.

Les électeurs réagissent à : niveau de vie, accès aux services, emploi, logement, valeurs, résultats locaux, confiance, crédibilité des promesses et image des dirigeants.

Leur jugement est imparfait et progressif. Certains sont fidèles ; d’autres hésitent ou s’abstiennent. Les informations médiatiques modifient la perception, sans effacer instantanément les conséquences matérielles.

### 22. Opinion, sondages et élections

Sépare clairement :

- La popularité personnelle du dirigeant.
- L’approbation du gouvernement.
- L’intention de vote du parti.
- La confiance institutionnelle.
- La cohésion des adhérents et élus.

Un gouvernement peut être impopulaire tandis qu’un partenaire limite ses pertes. Un parti peut perdre des électeurs tout en conservant un chef apprécié.

Les sondages sont des observations imparfaites du soutien électoral latent : marge d’incertitude, date, indécis ou abstention selon une convention claire. L’interface ne révèle pas le score exact de l’élection future. N’additionne pas les indécis aux suffrages exprimés comme s’ils étaient un parti.

À l’élection, les votes dépendent des cohortes, de la participation et d’un aléa limité. Le calcul agrège des voix, pas la moyenne non pondérée de pourcentages régionaux. Les résultats électoraux totalisent 100 % selon le dénominateur affiché.

Le joueur peut faire campagne : choisir trois engagements réalistes, cibler une région, valoriser un bilan, critiquer une décision précise, participer à un débat, négocier un désistement présidentiel.

Le financement et les actions de campagne sont limités. Répéter une promesse, un meeting ou une attaque ne crée pas une progression infinie. La saturation, la crédibilité et la fatigue médiatique comptent.

Un débat présente des choix liés à des dossiers réels : défendre le coût d’une mesure, reconnaître un retard, proposer un compromis, attaquer un résultat documenté. Les réponses ont des avantages et des risques contextuels. Une bonne réplique ne remplace pas un mandat entier de résultats.

### 23. Bots : des acteurs politiques persistants

Chaque bot possède un dirigeant nommé, un parti, une ligne politique, une base électorale, des factions, une personnalité, des ressources et une mémoire.

Paramètres utiles : pragmatisme, ambition, aversion au risque, loyauté aux accords, sensibilité à sa base, patience, discipline parlementaire et importance accordée aux postes. Ils doivent produire des comportements, pas seulement apparaître sur une fiche.

Sépare les préférences du dirigeant, celles du parti et les contraintes de ses électeurs. Un dirigeant ambitieux peut souhaiter un ministère, mais craindre que sa base rejette l’accord.

Une décision automatisée repose sur une évaluation des options disponibles :

`utilité = cohérence programmatique + effet attendu sur la base + perspective électorale + influence institutionnelle + confiance et engagements − coûts, risques et concessions`

Les termes sont pondérés selon le parti et la personnalité. Ils dépendent du contexte. Les lignes rouges s’appliquent avant la comparaison, sauf possibilité explicite de renégociation avec coût de crédibilité.

Ajoute un horizon de quelques trimestres ou des heuristiques équivalentes. Les bots doivent savoir préférer un bénéfice différé crédible à un petit gain immédiat. Ils doivent aussi pouvoir mal évaluer une situation en fonction de leurs informations, sans choisir arbitrairement une action absurde.

Un faible aléa reproductible peut départager des options proches. Il ne transforme pas un refus idéologique majeur en acceptation sans raison.

### 24. Répertoire de comportements des bots

Prévois de véritables arbitrages entre :

- Soutenir un texte conforme au programme, même présenté par un adversaire.
- S’opposer à un texte dont le coût pour sa base dépasse les bénéfices.
- Négocier un amendement avant de voter.
- S’abstenir pour permettre une mesure tout en gardant ses distances.
- Proposer une réforme concurrente.
- Rechercher un accord de gouvernement ou préférer l’opposition.
- Accepter un soutien extérieur plutôt qu’un ministère.
- Former une coalition concurrente si les sièges le permettent.
- Respecter un accord malgré un coût ponctuel.
- Demander réparation après un engagement non tenu.
- Quitter une coalition lorsque le coût de rester devient durablement supérieur.
- Refuser une censure sans remplaçant crédible.
- Soutenir une censure constructive avec un programme alternatif.
- Défendre une région ou un groupe décisif pour le parti.
- Investir une ressource dans sa cohésion interne plutôt que dans les sondages.
- Modérer un programme à l’approche d’une coalition.
- Durcir une position pour retenir des électeurs, avec le risque de perdre d’autres soutiens.
- Répondre différemment à une crise selon l’origine du problème et ses engagements.
- Reconnaître un résultat favorable de l’adversaire quand cela améliore sa crédibilité.
- Coopérer pendant une urgence tout en demandant un contrôle parlementaire.

Chaque trimestre, un bot sélectionne une priorité stratégique : gouverner, stabiliser une coalition, arracher une concession, préserver son identité, préparer une alternance ou résoudre une crise touchant sa base.

Les bots interagissent entre eux, sans attendre une sollicitation humaine. Les accords publics, candidatures concurrentes et changements de position sont résumés dans le journal. Le joueur n’a pas accès à leurs pondérations privées ou à leurs futures actions non annoncées.

### 25. Mémoire, confiance et explications

Enregistre les faits importants : texte adopté, amendement promis, portefeuille offert, confiance accordée, accord rompu, attaque publique, médiation réussie, résultat électoral et engagement expiré.

Les relations comportent au moins deux dimensions : confiance dans le respect des accords et proximité politique. Être proche ne signifie pas se faire confiance. Avoir des désaccords n’interdit pas toute coopération.

Les souvenirs ont une gravité et une durée. Une violation majeure pèse plus longtemps qu’un désaccord ordinaire. Une renégociation annoncée n’est pas équivalente à une trahison cachée.

Pour chaque vote ou négociation importante, fournis une explication publique fondée sur les vrais critères utilisés :

« L’Union du centre accepte la durée limitée et le financement proposé, mais demande une clause de réexamen. »

Évite les justifications écrites après coup qui ne correspondent pas au calcul. Prévois un mode de diagnostic interne pour examiner les utilités et décisions durant les tests, sans l’exposer par défaut au joueur.

### 26. Discipline et tensions internes

La discipline parlementaire doit être prévisible. Par défaut, un groupe vote conformément à sa décision collective. Des dissidences limitées deviennent possibles si une tension interne a été annoncée et préparée par des faits.

N’ajoute pas une probabilité cachée de trahison à chaque vote. Le joueur doit voir, par exemple : « 3 à 5 députés de l’aile territoriale menacent de s’abstenir ».

Dans la première version, privilégie deux factions par parti, la cohésion du groupe et les dissidences bornées. Les scissions, créations de partis et transferts individuels peuvent venir plus tard, après validation de la conservation des sièges et des sauvegardes.

### 27. Événements et crises

Crée un catalogue cible d’au moins **36 événements distincts**, dont au moins six chaînes à plusieurs étapes. Un événement répété avec un autre titre ne compte pas comme un nouveau contenu.

Chaque événement possède : conditions d’apparition, poids conditionnel, délai de répétition, informations connues, acteurs, choix admissibles, échéance, conséquences et éventuelles suites.

Exemples : hausse du coût des importations, fermeture d’une usine, saturation hospitalière, sécheresse, inondation, grève sectorielle, scandale de marchés publics, incident diplomatique, investissement étranger, découverte technologique, panne énergétique, conflit social territorial, dépassement d’un chantier et surprise de recettes fiscales.

Six chaînes prioritaires :

1. **Pouvoir d’achat :** choc des prix → négociations → mobilisation éventuelle → résultats des mesures.
2. **Crise industrielle :** difficultés d’une usine → choix de soutien ou reconversion → négociation → situation de l’emploi plusieurs trimestres plus tard.
3. **Tension hospitalière :** surcharge → arbitrage de moyens → recrutement et délai → amélioration, épuisement ou conflit.
4. **Dépendance énergétique :** incident extérieur → coût des importations → aide d’urgence ou diversification → capacité nouvelle différée.
5. **Probité publique :** signalement → éléments vérifiables → contrôle et réponses → conséquences judiciaires et politiques selon les faits.
6. **Crise de coalition :** engagement menacé → ultimatum → concession, renégociation ou rupture → nouveau rapport de force.

Le tirage doit respecter le pays : pas de pénurie grave si la capacité et les stocks la rendent impossible, pas de scandale touchant un ministre qui n’existe plus dans l’état courant. N’invente pas une culpabilité pour punir un joueur qui demande une enquête.

Les crises ne doivent pas arriver selon une fréquence constante indépendante des risques. Les actions de prévention réduisent réellement certains risques. Un trimestre calme doit permettre de faire de la politique ordinaire.

### 28. Médias, société civile et négociations sociales

Ajoute un journal fictif qui synthétise des faits réellement survenus. Ses titres sont issus de modèles de texte conditionnels. Il ne doit pas inventer une loi adoptée, une manifestation ou une corruption absente de l’état du jeu.

Quelques acteurs collectifs peuvent intervenir : représentants des salariés, organisations professionnelles, associations, élus territoriaux. Ils expriment des intérêts, des demandes et une capacité de mobilisation limitée.

Une mobilisation dépend d’un mécontentement, de l’organisation, de l’enjeu et de la réponse du gouvernement. Elle ne surgit pas simplement parce que le joueur a choisi l’option marquée comme mauvaise.

Les négociations sociales permettent des compromis : calendrier, ciblage, contreparties, financement ou réexamen. Une médiation peut échouer ; l’échec doit avoir une raison.

Ces acteurs ne sont pas des bots parlementaires supplémentaires avec des sièges. Garde leurs fonctions distinctes.

### 29. Objectifs, difficulté et fins de partie

La partie propose trois objectifs de programme visibles, choisis au départ, ainsi qu’un objectif personnel facultatif. Les adversaires peuvent avoir des priorités stratégiques privées. Aucune mission secrète ne doit imposer une action absurde ou modifier arbitrairement la comptabilité.

Exemples d’objectifs : réduire durablement la précarité énergétique ; améliorer l’accès aux soins ; stabiliser la dette ; abaisser le chômage dans le bassin industriel ; obtenir deux réformes avec un soutien transversal ; reconstruire une majorité après une défaite.

Évalue séparément : réussite électorale, respect du programme, situation du pays, solidité institutionnelle et qualité des alliances. Le joueur peut gagner des élections avec un bilan fragile, ou perdre après une réforme dont les bénéfices n’apparaissent que plus tard. Le bilan doit pouvoir le dire.

Modes de difficulté :

- **Découverte :** tutoriel, explications renforcées, adversaires moins précis dans leurs anticipations et crises initiales plus modérées.
- **Standard :** tous les mécanismes et des bots compétents.
- **Expert :** contexte initial plus tendu, bots plus exigeants dans leurs offres, information prévisionnelle plus incertaine.

N’accorde pas aux bots de finances illimitées, de votes fictifs ou d’accès aux décisions privées en difficulté élevée. Les paramètres qui changent sont documentés.

En mode Mandat, l’élection finale conduit à un bilan et à une proposition de continuer en carrière. En carrière, la défaite fait passer dans l’opposition. Une coalition perdue permet une autre trajectoire. Les situations d’échec institutionnel ou financier grave doivent suivre des règles explicites et donner des possibilités de réaction avant de bloquer la partie.

### 30. Trois scénarios avec un vrai contexte

Prévois au moins ces trois scénarios, en adaptant les états initiaux, calendriers et engagements :

**A. Pouvoir d’achat sous pression.** Référence décrite plus haut : inflation de 7,2 %, majorité à construire, dette élevée, choix entre urgence sociale et soutenabilité budgétaire.

**B. Une majorité à bout de souffle.** Le joueur dirige ou rejoint un parti dans un mandat déjà avancé. La coalition est divisée, des engagements sont en retard et l’échéance électorale approche. Les désaccords initiaux doivent correspondre à un historique réellement chargé dans l’état.

**C. Le pari de la transformation.** Une fenêtre d’investissement existe, mais les capacités administratives et les financements sont limités. Le pays doit choisir l’ordre des projets, répartir les efforts et gérer des bénéfices différés.

Chaque scénario comporte : briefing court, parlement, finances cohérentes, projets existants, relations entre partis, contexte régional, chronologie électorale et deux à trois trajectoires possibles. Changer les valeurs initiales exige de recalculer tous les totaux et ratios concernés.

### 31. Direction artistique

Je veux un jeu premium, sobre, aéré et mature, évoquant une salle de rédaction et un bureau de stratégie politique contemporain.

Palette suggérée : blanc cassé et crème pour les surfaces de lecture, bleu nuit pour les zones de structure, anthracite pour le texte, doré discret pour les accents, bordeaux limité aux alertes politiques. Les partis possèdent leurs couleurs, utilisées avec retenue et accompagnées de noms ou symboles.

Privilégie une typographie lisible, une hiérarchie nette, des espacements généreux et des composants cohérents. Les chiffres doivent être bien alignés, les unités toujours visibles et les tendances compréhensibles.

Les animations servent les événements : hémicycle qui affiche un vote, courbe de résultats, carte régionale, succession d’un gouvernement. Elles restent courtes, désactivables et respectent la réduction des mouvements.

Ne remplace pas les systèmes de jeu par de grandes images décoratives. Les visuels exacts, cartes et graphiques doivent correspondre aux données du moteur. Si des images sont utiles, emploie les outils adaptés sans les laisser bloquer la boucle de jeu.

### 32. Navigation et information progressive

Navigation principale courte :

1. **Bureau** : situation, priorités et passage de trimestre.
2. **Parlement** : sièges, textes, amendements et votes.
3. **Gouvernement** : coalition, programme commun et budget.
4. **Pays** : économie, société, régions et projets.
5. **Mon parti** : stratégie, cohésion, relations et campagne.
6. **Journal** : événements, décisions et historique.

Les élections deviennent un espace dédié lorsqu’elles sont en cours. Les sauvegardes, paramètres et aides restent facilement accessibles.

Sur le Bureau, présente un nombre limité de cartes regroupant : situation électorale, coalition, prix et emploi, finances, services publics et urgence principale. Chaque carte donne accès aux détails. Évite vingt indicateurs de même taille.

Le joueur doit comprendre son problème prioritaire en moins d’une minute et pouvoir agir sans parcourir tous les menus.

Un hémicycle interactif permet de sélectionner un parti, consulter ses positions publiques et examiner les votes. Les résultats affichent pour, contre, abstentions, absents et règle de majorité.

Sur téléphone, adapte les tableaux, les formulaires et les négociations. Pas de fonctions accessibles seulement au survol, de gestes indispensables non expliqués, ou de texte essentiel minuscule. Les graphiques disposent de valeurs consultables autrement que par la couleur.

### 33. Aide, tutoriel et plaisir de jeu

Le tutoriel est une partie du jeu :

1. Découvrir ses sièges et la majorité nécessaire.
2. Lire le problème de pouvoir d’achat.
3. Comparer deux réponses sans être noyé dans toutes les variantes.
4. Contacter un partenaire potentiel.
5. Modifier une proposition ou un accord.
6. Voter et lire le résultat.
7. Passer le trimestre et comprendre ses conséquences.

Il est possible de le quitter. Le moteur reste le même que dans la partie normale. Évite une séquence truquée où tous les bots acceptent indépendamment de l’offre.

Les termes sont expliqués à la demande : majorité absolue, abstention, déficit, dette, croissance, inflation, financement et censure constructive. Les aides sont courtes et contextualisées.

Le compte rendu de fin de trimestre présente d’abord trois à cinq faits marquants, puis les données détaillées et les causes. Fais apparaître aussi les effets positifs, les compromis réussis et les occasions nouvelles ; le jeu ne doit pas être une succession uniforme de catastrophes.

### 34. Sauvegardes et confort

Sauvegarde automatiquement après les étapes importantes et à chaque fin de trimestre. Prévois plusieurs emplacements, des sauvegardes nommées, un export JSON et un import validé.

Une reprise restaure : phase exacte, date, lois, budget, engagements, actions restantes, propositions, votes, coalitions, projets, opinion, élections, journal et état du générateur aléatoire.

Ne remets pas une négociation à zéro au rechargement. N’applique pas à nouveau une aide déjà versée. Les sauvegardes avant un vote ou entre deux tours d’élection doivent fonctionner.

Versionne le schéma. Les versions incompatibles doivent être refusées proprement ou migrées de façon explicite, sans écrasement silencieux. Un JSON invalide ne doit pas effacer une partie existante.

Utilise un stockage local adapté, avec gestion des erreurs et des quotas. Explique sobrement dans les paramètres qu’une sauvegarde locale dépend du navigateur et de l’appareil ; l’export permet de transférer une partie. N’affiche pas une synchronisation entre appareils inexistante.

Ajoute des réglages utiles : son, volume, taille du texte, réduction des animations, vitesse d’affichage des résultats et activation des conseils. La musique éventuelle est discrète, désactivable et soumise aux règles de lecture du navigateur.

### 35. Architecture technique

Choisis une stack adaptée aux outils réellement disponibles. TypeScript avec une interface web moderne convient ; un framework n’est pas une fin en soi. Vérifie les dépendances présentes avant d’en ajouter et consulte la documentation officielle quand une API est incertaine.

Sépare clairement :

- État de partie et types.
- Règles constitutionnelles et calendriers.
- Commandes et validation des droits d’action.
- Résolution économique et comptabilité.
- Lois, effets et files d’exécution.
- Élections et sondages.
- Stratégies et décisions des bots.
- Négociations et engagements.
- Événements, scénarios et textes.
- Sauvegardes et migrations.
- Sélecteurs de données, prévisions et interface.

Le moteur doit fonctionner sans le DOM et être testable indépendamment de l’interface.

Une commande, par exemple `proposerLoi`, `modifierOffre`, `voter` ou `terminerPhase`, est validée avant de muter l’état. Le simple fait de masquer un bouton ne suffit pas à faire respecter une règle.

Chaque commande porte un identifiant unique, l’acteur, la phase attendue et un numéro de révision. Refuse les doubles applications, les commandes périmées, les montants invalides et les actions prises par le mauvais acteur.

Utilise un hasard avec graine, un état sérialisable et, si nécessaire, des flux séparés pour événements, décisions proches et bruit des sondages. Une action d’interface sans effet de jeu ne doit pas consommer un tirage qui modifierait l’avenir.

Un même état initial, une même graine et les mêmes commandes doivent produire le même résultat. Le hasard reste caché dans l’interface normale.

Prépare une interface de contrôleur de parti humain/bot, mais garde le moteur local pour cette version. Ne prétends pas que cela suffit à rendre un futur multijoueur sûr : il faudra ultérieurement un serveur autoritaire, la confidentialité des données et des tests réels.

### 36. Données et cohérence du contenu

Les scénarios, politiques, événements, profils de bots et modèles de texte doivent être définis dans des données structurées, avec identifiants stables, schémas validés et références contrôlées.

Chaque condition de déblocage doit être évaluable par le moteur. Chaque effet doit avoir un type, une cible, une unité, un calendrier et une durée. Les conditions de fin et d’annulation doivent exister.

N’utilise pas d’évaluation de code provenant d’un import de sauvegarde ou d’un texte de scénario. Les textes libres sont échappés à l’affichage.

Vérifie automatiquement les doublons d’identifiants, les références manquantes, les choix sans conséquence, les effets sans échéance involontaires et les textes qui annoncent une fonctionnalité absente.

L’historique doit conserver les événements majeurs sans grossir sans limite à chaque petit calcul. Prévois une stratégie de résumé ou d’archivage pour la carrière.

### 37. Plan de réalisation obligatoire

**Étape A — Formaliser le socle.** Écris les invariants, unités, calendrier, procédure des votes, schéma d’état et responsabilités des modules. Ce document doit rester court et servir l’implémentation.

**Étape B — Réaliser une boucle complète.** Développe le scénario Pouvoir d’achat, les six partis, la formation d’un gouvernement, les offres et contre-offres, quelques politiques très différentes, un vote avec amendement, la résolution économique, les sondages, une élection, le bilan et la sauvegarde. Teste le parcours par l’interface.

**Étape C — Rendre le mandat jouable.** Ajoute le budget annuel, les actions de l’opposition, les crises, les engagements, le contrôle parlementaire, le calendrier présidentiel et la possibilité de continuer après une défaite. Une partie complète doit être possible avant d’ajouter des dizaines de textes.

**Étape D — Enrichir le contenu.** Vise les 48 politiques distinctes, 36 événements, six chaînes et trois scénarios, tout en réutilisant des systèmes vérifiés. Élargis les comportements des bots et calibre les trajectoires. Ne fabrique pas des cartes vides pour atteindre les quotas.

**Étape E — Améliorer le confort.** Finalise l’interface premium, le mobile, les explications, les graphiques, les paramètres, la reprise et les performances.

**Étape F — Vérifier et livrer.** Joue plusieurs parcours, teste le moteur et l’interface, corrige les incohérences, documente les limites et fournis le jeu réellement exécutable avec ses sources.

Continue les étapes autorisées sans me demander « veux-tu que je poursuive ? ». Garde une trace de progression durable si le travail dépasse une session. Un point d’étape ne remplace pas le livrable.

Si la totalité du volume cible ne tient pas dans l’environnement, livre une version cohérente de bout en bout avec moins de contenu et un inventaire honnête. Ne coupe pas les élections, les sauvegardes ou la logique économique pour conserver une grande quantité de boutons.

### 38. Tests indispensables

Les tests doivent vérifier les règles et les parcours, pas simplement répéter les formules de l’implémentation dans un autre fichier.

**Institutions et votes :**

- Investiture à 50 voix refusée, à 51 acceptée.
- Loi avec quorum et majorité des suffrages exprimés : abstentions correctement traitées.
- Égalité rejetée ; défaut de quorum signalé.
- Censure sans candidat ou sans 51 voix refusée.
- Coalition impossible, portefeuille déjà promis et parti non consentant détectés.
- Changement de gouvernement conservant les lois, la dette et le calendrier.
- Dissolution et affaires courantes respectant leurs conditions et délais.

**Économie et comptes :**

- Le scénario initial respecte tous les totaux donnés.
- Quatre trimestres sans changement reproduisent le budget de référence si l’activité et les autres bases sont maintenues constantes dans la fixture.
- Une aide exceptionnelle n’est versée qu’une fois.
- Une dépense annuelle est proratisée selon sa date d’effet.
- Une loi rejetée ou non encore entrée en vigueur ne produit pas ses effets.
- Une abrogation arrête correctement les effets futurs, sans effacer les dépenses passées.
- Le déficit explique la variation de dette selon l’identité retenue.
- Un choc de taux ne revalorise que la part pertinente de la dette.
- Les projets progressent selon leurs délais, ressources et financements.
- Aucune valeur `NaN`, infinie ou hors unité plausible.

**Élections et opinion :**

- Les votes sont pondérés par les masses et la participation.
- Le seuil de 4 % et la méthode de D’Hondt fonctionnent avec des cas connus.
- Le total des sièges est exactement 100, y compris en cas d’égalité ou de petits partis sous le seuil.
- Les cas exceptionnels, dont aucun parti au-dessus du seuil, ont une règle de secours explicite et testée.
- Une consigne présidentielle ne transfère pas automatiquement tous les électeurs.
- Un sondage n’est pas la valeur exacte d’un résultat futur.
- Les élections ordinaires et anticipées mettent à jour le bon calendrier.

**Bots et négociations :**

- Un même bot peut accepter un texte financé et refuser sa variante incompatible avec ses engagements.
- Des profils différents produisent des choix différents dans des contextes préparés.
- Une amélioration d’offre pertinente peut débloquer un accord.
- Un bot peut voter avec un adversaire si son utilité l’y conduit.
- Une violation d’accord modifie les relations et les décisions ultérieures.
- Les bots ne dépassent pas leurs actions ou finances.
- Une négociation ne bloque pas la partie indéfiniment.
- Les justifications correspondent aux critères réellement utilisés.

**Sauvegardes et moteur :**

- Sauvegarder puis reprendre ne change pas la suite à commandes identiques.
- Rechargement avant vote, pendant négociation et entre deux tours présidentiels.
- Un double clic ou une commande répétée ne verse pas deux fois une aide et ne passe pas deux fois le trimestre.
- Un import invalide n’écrase pas la sauvegarde active.
- Une sauvegarde ancienne bénéficie d’une migration testée ou d’un refus clair.
- Les commandes illégales sont refusées par le moteur, même sans interface.

**Interface et parcours :**

- Nouvelle partie → coalition → texte amendé → vote → trimestre → sauvegarde → reprise → élection → bilan.
- Partie dans l’opposition avec une action utile à chaque phase pertinente.
- Coalition perdue, budget rejeté et loi refusée : le joueur comprend ce qui se passe et peut continuer.
- Navigation clavier, focus, contrastes et interactions sur écran étroit.
- Absence de bouton sans effet, d’impasse de navigation et d’erreur console bloquante.

Effectue également des simulations automatisées sur de nombreuses graines et plusieurs mandats, par exemple 100 graines sur 80 trimestres si le coût reste raisonnable. Examine les distributions : une simulation qui ne plante pas peut néanmoins produire toujours le même vainqueur, des déficits explosifs ou des bots inactifs.

Compare quelques stratégies plausibles : soutien ciblé, investissement progressif, austérité immédiate, compromis de coalition et opposition constructive. Il ne doit pas y avoir une stratégie dominante universelle ni une alternance imposée à date fixe.

### 39. Critères d’acceptation du résultat

Le socle est acceptable uniquement si :

1. Je peux lancer une partie sans configuration technique ou compte externe.
2. Je comprends la majorité, la situation et une première décision en quelques minutes.
3. Je peux former un gouvernement ou choisir une opposition active.
4. Les bots négocient, proposent et votent selon des intérêts distincts.
5. Une modification de loi peut changer ses soutiens, son financement et ses effets.
6. Les comptes publics se réconcilient et les unités sont cohérentes.
7. Des effets différés apparaissent au bon moment et sont expliqués.
8. Des engagements influencent les relations plusieurs tours plus tard.
9. Je peux aller jusqu’à une élection et comprendre le résultat.
10. Je peux sauvegarder, reprendre et continuer après une défaite.
11. L’interface fonctionne sur un téléphone et un ordinateur, sans promettre une synchronisation entre les deux.
12. Les éléments annoncés comme disponibles sont réellement implémentés.

Le contenu enrichi vise ensuite les volumes et scénarios annoncés. Donne les comptes exacts des contenus jouables, séparés des idées non développées.

### 40. Livrables attendus

Fournis :

- Le jeu jouable dans l’environnement disponible et un accès de prévisualisation réel lorsque l’outil le permet.
- Les sources organisées et un build reproductible.
- Un guide bref pour lancer et jouer.
- Une description des institutions, des unités et des principales simplifications économiques.
- Une explication du fonctionnement des bots et de leurs limites.
- Un guide pour ajouter une politique, un événement, un scénario et un profil de bot.
- Les tests exécutés et leurs résultats, en distinguant vérification automatisée et vérification manuelle.
- Un bilan honnête : systèmes complets, contenu disponible, limites connues et priorités d’amélioration.

Conserve le projet dans le dépôt existant s’il y en a un. Sinon, enregistre les livrables durables dans l’espace de fichiers prévu par l’environnement, avec des noms explicites. Une prévisualisation temporaire n’est pas une publication publique ; ne prétends pas que le jeu est hébergé durablement si ce n’est pas le cas.

Ne crée pas de service payant ou de compte externe et n’engage pas de frais sans autorisation. Prépare une version locale complète avant toute éventuelle décision de publication.

### 41. Ta première action

Inspecte l’environnement, choisis une architecture proportionnée et commence immédiatement la réalisation du moteur et de la boucle jouable « Pouvoir d’achat ».

Ton premier message doit annoncer brièvement ce que tu réalises. Ensuite, travaille réellement : crée les fichiers, branche les interactions, fais fonctionner les bots et vérifie une partie complète.

À chaque arbitrage, pose-toi ces questions : **le joueur comprend-il ce choix ? La conséquence découle-t-elle des règles ? Le bot a-t-il une raison d’agir ainsi ? Cette action ouvre-t-elle une stratégie différente ?**

Je préfère une partie cohérente, profonde et agréable à une accumulation de fonctionnalités inachevées. Mon objectif reste un jeu auquel j’ai envie de revenir, où gouverner, négocier, échouer, apprendre et gagner constituent des expériences différentes.

## Fin du prompt
