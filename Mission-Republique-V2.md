# République · Mission de développement pour Antigravity

## Reprends ma V1 et livre une V2 jouable

Tu travailles dans le dossier décompressé de **République**, mon jeu de stratégie politique solo en français. La version qui s’y trouve fonctionne déjà. Ouvre-la, joue, comprends les règles, puis améliore le projet dans ces sources jusqu’à une V2 complète et testée. Prends les décisions courantes de conception, de code, d’écriture et de tests. Avance au-delà de l’audit et du plan. Je veux pouvoir ouvrir le jeu livré et disputer une partie entière.

Je veux ressentir la vie d’un parti politique dans un pays que j’apprends à connaître. Une entreprise change de stratégie, une région se mobilise, mes adversaires réagissent, un journaliste me rappelle une promesse et mon choix d’aujourd’hui revient dans le débat trois trimestres plus tard. Le pays évolue aussi quand j’attends. Ma priorité absolue est de **comprendre immédiatement ce que je peux faire, tout en ayant au moins autant de mal à bien choisir qu’en V1**.

Cette mission reprend mes retours de jeu les plus récents. Elle prime sur les passages contradictoires du cahier initial, notamment pour le tirage du contexte, le nombre de partis, la fondation d’un parti, les positions extrêmes et la difficulté. Le cahier initial décrit l’intention historique. Vérifie ce qui existe dans le code avant de l’annoncer. Les choix chiffrés proposés ci-dessous pour les nouveautés sont des points de départ à tester.

## 1. Démarre sur une base vérifiée

1. Lis `passation/REPRISE-TECHNIQUE.md`, `README.md`, `SOCLE.md`, `MODELE.md` et `BILAN.md`. Consulte les sections utiles de `passation/reference-v1/CAHIER-ORIGINAL.md`. Conserve intact le dossier de référence. Si un historique de travail existe, conserve aussi les changements du propriétaire.
2. Depuis la racine contenant `build.mjs`, exécute les commandes ci-dessous. Ouvre `dist/index.html` dans un navigateur. Essaie la création, un accord de coalition, les engagements de campagne, un amendement et l’écran des régions. Les six parties de test permettent de rejoindre directement certaines étapes. Note les obstacles, puis commence à les corriger.
3. Développe dans les sources. Régénère le HTML après les modifications. Garde un jeu local, autonome, responsive, sans compte, sans service en ligne indispensable, sans IA appelée pendant la partie et sans installation pour jouer. Conserve une construction reproductible. Évite une réécriture générale ou une nouvelle dépendance sans bénéfice démontré.

```sh
node build.mjs
node tests/check.mjs
node tests/views.mjs
node passation/verifier-v1.mjs
```

Le dernier contrôle compare le jeu à la V1 au premier démarrage uniquement. Une fois les développements commencés, utilise des tests V2 distincts. Aucune publication, aucun envoi à un tiers, aucun achat et aucun accès à mes comptes ne font partie de la mission. Laisse la publication pour une décision ultérieure.

## 2. Fais de la première heure de jeu la priorité

**Dès le premier écran de la partie**, je dois voir quel parti je dirige, mon poids à l’Assemblée, qui gouverne, la décision qui m’attend et son échéance. Si j’ai 32 sièges, indique qu’il me manque 19 voix et propose d’examiner les partenaires accessibles. Adapte les chiffres à la situation. Un dirigeant d’opposition, un ministre et un fondateur sans député doivent voir des actions différentes.

### Créer la partie

- Fais de **« Identité et programme » une étape visible**. Montre la ligne héritée, le dirigeant, le nom, le sigle, la couleur, les priorités et le coût d’une rupture politique. Propose « Garder la ligne du parti » pour démarrer vite. Préserve mes choix quand je reviens à l’étape précédente.
- Approfondis le questionnaire avec de vrais arbitrages. Par exemple, une commune manque de médecins et le budget est serré. Est-ce que je préfère des primes, un service public renforcé ou un autre emploi des crédits disponibles ? Explique comment mes réponses se traduisent en positions, puis laisse-moi les ajuster et confirmer. Évite de poser plusieurs fois la même question sous des formes différentes.
- Porte les cinq axes actuels à **sept positions**. Pour le dernier, utilise « Participation extrême », « Participation », « Plutôt participation », « Compromis », « Plutôt exécutif », « Exécutif fort », « Exécutif extrême ». Applique la même gradation aux quatre autres axes. Chaque niveau possède une aide ⓘ qui explique en mots simples le sens, un avantage, un risque et un exemple de décision. Les extrêmes doivent réellement changer les arbitrages, sans donner de pouvoirs contraires à la Constitution.
- Conserve les six partis historiques et leurs couleurs. Élargis l’offre avec des partis fictifs réellement distincts. Vise huit à dix formations au départ si les tests le permettent. Distingue parti et groupe parlementaire. Affiche l’orientation entre parenthèses près du nom, de l’extrême gauche à l’extrême droite en passant par les nuances du centre. Explique les cas atypiques avec les axes, l’électorat, les partenaires possibles et les lignes rouges. Aucun camp n’est prédestiné à gagner.
- Propose **Découverte, Standard, Difficile, Expert**. Montre en une phrase ce qui change. Calibre la précision des adversaires, les compromis, l’incertitude et le contexte. Les bots gardent les mêmes règles et ressources que moi. Teste l’écart entre les niveaux à situation comparable.
- Conserve Initiation, Express, Mandat et Carrière. Ajoute au moins un format qui offre un défi différent. Une piste cohérente est « Percée », où un mouvement local tente d’obtenir ses premiers sièges. Affiche l’objectif, le rôle de départ et l’échéance réelle.
- **« Situation aléatoire » est le choix par défaut dans tous les formats**, y compris une initiation qui s’adapte à la situation. Laisse les trois scénarios précis dans un choix secondaire. Dans un format court, adapte les objectifs au temps restant. Préviens si la prochaine élection est anticipée. Génère, à partir d’une graine reproductible, un Parlement possible, des finances cohérentes, des difficultés régionales, des relations et des dossiers en cours. Varie plus que le nom de la crise. Les épisodes suivants doivent dépendre du pays, de mes actes et des autres acteurs. Sauvegarder ou rouvrir un écran ne relance aucun tirage. Garde le scénario A accessible comme partie de référence.

### Trouver une mesure en quelques secondes

Remplace les longues listes d’engagements par un sélecteur commun au programme électoral, aux accords, aux contre-offres et au catalogue. Propose **une recherche instantanée et des catégories cliquables**. Accepte les accents manquants, les mots partiels, les synonymes et les thèmes transversaux. « Hopital » doit trouver les équipes hospitalières, « redistribution » les aides pertinentes, « écologie » la rénovation thermique et les transports concernés.

Chaque ligne résume la mesure, son coût avec l’unité et la durée, ses bénéficiaires et son délai. Permets de comparer, sélectionner, remplacer et retirer sans perdre les choix précédents. Affiche les engagements retenus, les incompatibilités, les doublons et les motifs d’indisponibilité. Filtrer, lire ou revenir en arrière reste gratuit. Le coût et les tours de négociation ne s’appliquent qu’aux actions qui le justifient.

### Repenser le Bureau et les dossiers

Conserve les couleurs appréciées, le bleu nuit, le papier crème, les touches dorées, l’illustration d’Astrée et le caractère éditorial. Recompose les écrans où toutes les cases blanches se ressemblent. Donne une place dominante au dossier du moment, une zone plus compacte aux échéances, une autre aux indicateurs et un accès naturel à la carte et au journal. Varie les formes en fonction de l’information. Sur mobile, présente la décision et l’action principale avant les détails secondaires. Regroupe les sollicitations facultatives dans une boîte de réception et réserve les interruptions aux vraies échéances.

Chaque dossier doit permettre de répondre en quelques secondes à ces questions.

- Qui demande quoi, où et pourquoi maintenant ? Qui a juridiquement le pouvoir d’agir ?
- Est-ce ma proposition, celle d’un partenaire, une interpellation de la presse ou un texte adverse ? À quelle étape sommes-nous ?
- Que puis-je faire ou laisser passer ? Combien de points d’action, d’argent public ou d’argent du parti cela engage-t-il ? Jusqu’à quand ?
- Qui pourrait réagir, pour quelles raisons et avec quelle incertitude ? Que se passe-t-il si je ne réponds pas ?

Ajoute un **ⓘ discret en haut à droite de chaque bloc fonctionnel** et à côté des notions difficiles. Une explication courte, un exemple lié à la partie et, si nécessaire, un détail dépliable. Par exemple, dans un vote ordinaire, « Une abstention compte pour atteindre les 51 présents. Elle ne s’ajoute à aucun camp. Avec 25 pour, 24 contre et 2 abstentions, la loi passe. » L’essentiel reste visible même sans ouvrir l’aide. Clavier, tactile, focus, fermeture, contraste, taille du texte et animations réduites doivent fonctionner. Aucune information réservée au survol ou à la couleur. Guide facultatif et quittable. Après chaque décision importante, montre ce qui change immédiatement, ce qui attend un vote ou un délai et où suivre le résultat. Au bilan, distingue les effets certains des interprétations. Une baisse dans un sondage a souvent plusieurs causes.

## 3. Donne une mémoire aux partis et à la parole publique

### Relations lisibles et crédibles

Sous le nom de chaque autre parti, particulièrement durant les négociations, place une jauge rouge, ambre, verte, chiffrée de 0 à 100 et accompagnée d’un mot et d’une tendance. Nomme le sens de la relation, par exemple « Leur confiance envers vous ». Au clic, sépare la proximité idéologique de la confiance réciproque. Montre les causes datées des variations et les moyens réalistes de renouer le dialogue. Une jauge à 80 ne garantit pas 80 % de chances de soutien.

Des partis opposés sur tous les axes peuvent débuter proches de zéro. Deux partis voisins peuvent commencer autour de 80. Utilise ces repères pour tester le modèle. Accords tenus, votes communs, revirements, médiations et attaques modifient ensuite les relations. Les calculs des bots, les explications et la jauge doivent s’appuyer sur les mêmes faits. Un adversaire peut soutenir une loi précise et refuser le gouvernement.

### Prises de parole et vie politique

Introduis des interviews, questions surprises, invitations à des meetings, conférences de presse et publications sur un réseau social fictif. Chaque sollicitation part d’un événement réel de la partie. Le joueur peut accepter, décliner, se taire ou différer si la situation le permet. Fais varier les réponses, les publics et le coût d’opportunité. Un journaliste peut citer un engagement passé et poser une relance après une esquive. Les autres partis peuvent répondre selon leurs intérêts.

Distingue **programme officiel, image perçue et crédibilité**. Une suite de déclarations peut changer l’image du parti auprès des électeurs et de ses partenaires avant un éventuel congrès. Une interview ne modifie aucune loi. Relie les déclarations, les votes et les résultats dans le journal. Prévois l’usure des messages répétés et des périodes calmes. Garde des choix écrits, contextualisés et testables sans service externe. Les publications restent entièrement fictives et locales.

### Fonder un parti, avec un risque d’échec

Distingue reprendre un parti, personnaliser sa ligne et **fonder un nouveau mouvement**. Permets de tenter la fondation au départ ou en carrière. Fais apparaître les moyens nécessaires, comme les soutiens locaux, les adhérents, les ressources et la crédibilité. Affiche l’état du projet, les raisons d’un refus et les actions pour retenter. Une scission doit expliquer qui suit le fondateur, qui conserve le mandat et ce qu’il advient des engagements. Préviens avant toute conséquence irréversible.

Un nouveau mouvement peut démarrer à zéro siège. Il peut recruter, nouer des alliances, organiser des réunions, faire campagne, répondre à la presse et contester une décision publiquement. Il ne peut ni inventer des députés, ni voter au Parlement sans élus. Donne une activité utile à chaque trimestre hors de l’Assemblée et une voie vers les élections. Les formations existantes continuent de vivre quand le joueur les quitte.

## 4. Fais d’Astrée un pays que l’on apprend à connaître

### Carte électorale et sociale

Transforme la carte schématique en une carte originale, cohérente et consultable. Conserve les six régions et leurs identités. Nomme des villes, des bassins d’emploi, des infrastructures et des sites économiques. Donne des repères géographiques plausibles. Une carte vectorielle pilotée par les données est adaptée. Les noms et les contours doivent rester stables pendant une carrière.

- Alterne **dernières élections** et **intentions de vote actuelles**. Date chaque vue. La teinte indique le parti en tête. La légende, les motifs et les chiffres permettent aussi de lire les résultats sans reconnaître les couleurs. Gère les égalités, l’absence de scrutin connu et les changements de couleur ou de nom des partis.
- Un clic, un toucher ou le clavier ouvre la répartition de tous les partis, la participation disponible, l’évolution et les enjeux régionaux. Une liste accessible fournit les mêmes renseignements. Agrège les voix exprimées pour obtenir le national. Les sièges hérités ne permettent pas d’inventer des résultats locaux passés.
- Superpose à la demande richesse, pauvreté, emploi, accès aux soins, logement, mobilisation, grands projets et enjeux environnementaux. Indique les unités et la période. Une alerte mène à son territoire, aux acteurs, à l’historique puis aux actions disponibles. Un clic sur une mesure montre ses zones d’effet.

### Décisions locales et conséquences nationales

Les territoires ont des besoins et une mémoire. Une fermeture d’usine peut peser sur l’emploi local, les sous-traitants, les finances et les manifestations. Une pénurie de soignants peut se déplacer. Une ligne ferroviaire touche plusieurs régions. Crée de vrais arbitrages de localisation pour les investissements, la protection d’un espace boisé, la reconversion industrielle ou l’accès aux services. Respecte les compétences nationales et locales. Quand la décision relève d’une commune, propose une subvention, une négociation, une norme ou un soutien politique selon le rôle du joueur.

Crée quelques grandes entreprises fictives récurrentes, avec sites, emplois, secteurs, dirigeants, contraintes et alternatives. Les syndicats, associations, élus locaux et entreprises peuvent agir de leur propre initiative. Fais remonter les manifestations depuis les villes concernées. Le journal explique l’origine des revendications, leurs relais et leur ampleur. Modélise aussi les occasions favorables et les investissements réussis. Évite de compter deux fois une perte d’emploi ou une dépense entre la ville, la région et le pays.

### Cas jouable de référence pour relier ces systèmes

Pars de **Bréval et de ses aciéries**, déjà présentes dans le jeu. Ce parcours sert de test reproductible. Il ne doit pas se répéter mécaniquement dans toutes les parties.

1. Un site du Bassin du Nord envisage de fermer deux lignes. La fiche de la ville montre les emplois menacés et les causes. La presse distingue la menace des licenciements effectifs.
2. Les salariés organisent une mobilisation si les conditions s’y prêtent. Un journaliste demande « Vous aviez promis de protéger ces emplois. Quelle garantie avez-vous obtenue ? » uniquement si cette promesse existe. Sinon, il pose une autre question.
3. Je peux aller sur place, demander des garanties, défendre une commande ferroviaire, proposer une reconversion ou refuser une aide. L’opposition peut faire pression et déposer une alternative sans engager directement le Trésor.
4. Si une dépense exige un vote, le texte suit la procédure normale. Un partenaire peut exiger une clause de maintien de l’emploi. Le financement, le calendrier et les voix évoluent avec l’amendement.
5. Les trimestres suivants révèlent ce que l’entreprise a réellement fait. La carte, les comptes, l’opinion locale, les relations et le journal utilisent ce même résultat. Un bénéfice peut survenir après une défaite électorale.

Teste deux réponses incompatibles et l’inaction depuis le même état. Montre comment elles produisent des suites différentes. Étends ce principe aux autres dossiers sans imposer une crise spectaculaire chaque trimestre.

## 5. Garde l’international à sa juste place

Ajoute **quatre voisins fictifs discrets**. Même en ouvrant leur fiche, on n’obtient que le nom, la population, un PIB ou indice économique, le parti au pouvoir, son orientation et un état général des relations. Préserve la cohérence avec les références déjà présentes comme le Lydor. Quelques événements occasionnels peuvent toucher le commerce, l’énergie, une frontière ou l’accueil de personnes. Limite la simulation des voisins à ce qui a un effet sur Astrée.

Développe en revanche une politique migratoire intérieure jouable. Distingue travail, études, asile, titres de séjour, contrôle des frontières, intégration et répartition de l’accueil. Relie les mesures aux compétences, délais, budgets, besoins d’emploi, capacités de logement et de services. Distingue personnes résidentes, population active et personnes ayant le droit de vote. Les conséquences varient selon les territoires et la conjoncture. Évite tout effet automatique qui assignerait une opinion ou un comportement à une origine.

## 6. Ordre de réalisation et preuve de qualité

Poursuis les étapes dans cet ordre en gardant un jeu lançable. Les priorités définissent l’ordre de travail et toutes les étapes font partie de la mission.

1. **Sécuriser la reprise.** Valider la V1, isoler les sauvegardes, distinguer les identifiants des partis, territoires et groupes sociaux, et prévoir les tests de compatibilité.
2. **Résoudre les irritants du joueur.** Créer une partie, trouver une mesure, comprendre un dossier, négocier, voter et lire le bilan avec la nouvelle interface. Tester sur ordinateur et écran étroit.
3. **Diversifier les carrières.** Étendre les partis et les difficultés, le départ aléatoire, la fondation, les relations et les décisions autonomes des adversaires. Vérifier le jeu sans siège.
4. **Rendre les territoires vivants.** Développer la carte, les acteurs locaux, la presse et les engagements jusqu’au cas complet de Bréval. Étendre les mécanismes aux autres régions, à la politique migratoire et aux quatre voisins.
5. **Équilibrer et livrer.** Rejouer, corriger, vérifier les sauvegardes et produire les fichiers finaux. Si la session est interrompue, consigne dans `AVANCEMENT.md` les modifications, tests exécutés, problèmes restants et prochaine action précise. Reprends au dernier point vérifié.

### Conditions pour déclarer la V2 terminée

- **Préservation des règles.** Les 100 sièges, les seuils de vote, les deux calendriers, les mesures différées, la comptabilité et la carrière restent cohérents. Conserve les 48 politiques, 36 événements, six chaînes et trois situations historiques. Vérifie que les décisions des bots et leurs raisons concordent. Toute évolution d’une règle est documentée et testée.
- **Sauvegardes.** Teste les six JSON fournis, un import invalide et des sauvegardes V2 avant et après les étapes sensibles. Conserve une voie fiable pour les anciennes parties. Même graine et mêmes commandes donnent le même état dans la même version. Pas de double dépense, de second vote ni de changement de résultat après rechargement.
- **Parcours humains.** Joue dans un navigateur un mandat avec coalition, amendement, réponse à la presse, mesure territoriale, présidentielle, législatives et poursuite après défaite. Joue aussi une opposition et une fondation échouée puis réussie. Vérifie les choix aux deux extrémités des axes, le nouveau niveau, la recherche, la carte, les aides et le clavier. Essaie notamment 390 × 844 et un grand écran. Note ce qui est émulé.
- **Équilibre.** Lance au moins 100 graines sur 80 trimestres si l’environnement le permet, compare les cinq stratégies historiques et les quatre niveaux à contextes appariés. Contrôle les blocages, la viabilité des petits partis, les vainqueurs, les coalitions, les écarts régionaux, l’économie et la répétition des crises. Corrige les causes de domination. Une alternance artificielle ou un résultat truqué invaliderait le test.
- **Livrables.** Fournis un HTML autonome immédiatement jouable, les sources structurées, une archive complète, les instructions de lancement, les nouveautés, les migrations, les résultats des contrôles et les limites restantes. Distingue les tests du moteur, les vérifications de rendu et les parties réellement jouées. Ne compte que les fonctions utilisables. Si un point reste bloqué, donne son état précis et livre tout le reste vérifié.

Commence maintenant dans ce dossier. Après une décision à Bréval, je veux savoir ce qui a changé, qui m’en tient responsable et quelle promesse je devrai défendre au trimestre suivant.
