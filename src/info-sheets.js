// V5 Jalon 2 : Pédagogie ⓘ 2.0 → « Vrai Conseiller »
// Niveau 1 : résumé clair + vraie valeur de la partie + « En savoir plus → ».
// Niveau 2 : 4 réponses actionnables (1. Où en suis-je ? / 2. Comment agir dessus ? + liens directs /
// 3. Effets en chaîne & délai / 4. Qui réagit ?) + POUR/CONTRE & Conseil tactique + Encyclopédie `?`.

const DEEP_SHEETS={
 bureau:{
  horizon:'Immédiat · chaque trimestre',
  howToAct:'Traitez d’abord les actions obligatoires (checklist rouge), puis répartissez vos 3 PA entre une loi, une sortie média ou une action territoriale.',
  links:[{label:'Explorer les lois →',action:'page pouvoir 1'},{label:'Ouvrir l’Atlas →',action:'page country 0'},{label:'Studio Médias →',action:'page medias 0'}],
  pros:['Vue consolidée de votre rôle réel, de votre majorité et du dossier prioritaire du tour.','Lire, comparer, filtrer et explorer l’Atlas ou le simulateur coûte toujours 0 PA.'],
  cons:['Ignorer un dossier urgent ou une échéance de coalition dégrade tension ou confiance à la clôture.'],
  outcomes:'Chaque décision consomme vos 3 PA trimestriels ; à la clôture, les 8 autres partis jouent puis les textes inscrits passent au vote.',
  reactors:'Votre majorité, l’opposition parlementaire, les régions touchées et les 3 rédactions suivent vos priorités dès le premier tour.',
  tip:'Commencez par l’arbitrage principal du trimestre, puis consultez la liste Ensuite pour voir ce qui expire.'
 },
 formats:{
  horizon:'Choix de départ · avant le Tour 1',
  howToAct:'Sélectionnez le format adapté au temps dont vous disposez (6 à 16 trimestres, ou illimité en Carrière) puis le niveau de difficulté.',
  links:[],
  pros:['Initiation accompagne les premiers choix sans écraser une partie existante ; Express va droit au scrutin en 6 trimestres.','Mandat couvre une législature complète, Carrière ouvre les alternances successives, et Percée vous fait partir de 0 siège.'],
  cons:['Les 4 niveaux de difficulté ne trichent jamais sur vos 3 PA ni vos 6 M C : en Difficile ou Expert, seuls la conjoncture, les marges de sondage et l’exigence des partenaires se durcissent.'],
  outcomes:'Les 3 défis optionnels (La voix décisive, Cent jours pour convaincre, Du bassin à l’Assemblée) proposent des points d’entrée ciblés avec des règles dédiées.',
  reactors:'Tous les partis disposent des mêmes règles institutionnelles (51 voix pour gouverner, 67 pour réviser la Constitution).',
  tip:'Pour découvrir la profondeur du budget et des coalitions dès le premier trimestre, choisissez Mandat en Standard.'
 },
 dossier:{
  horizon:'Immédiat · effets en chaîne 1–3 trim.',
  howToAct:'Ouvrez la fiche du dossier (1 PA), vérifiez votre compétence (majorité vs opposition) et combinez souvent une décision de crise avec une loi dédiée.',
  links:[{label:'Voir l’Atlas →',action:'page country 0'},{label:'Catalogue des lois →',action:'page pouvoir 1'}],
  pros:['Un arbitrage rapide (1 PA) apaise la tension locale et ancre votre leadership sans attendre un vote de loi.','Les dossiers territoriaux renforcent votre implantation régionale et votre crédibilité.'],
  cons:['Certaines réponses engagent des crédits ou une promesse suivie de près par la presse (ex. Bréval).'],
  outcomes:'En majorité, la décision engage l’exécutif immédiatement. Hors gouvernement, elle agit comme une prise de position publique (sans toucher le Trésor).',
  reactors:'Syndicats, patronat, maires de la région concernée et journalistes réagissent dès la clôture.',
  tip:'Sur un dossier industriel comme Bréval, associez visite/prise de position et loi avec clause de maintien de l’emploi.'
 },
 inbox:{
  horizon:'Immédiat · 0 PA',
  howToAct:'Répondez gratuitement (0 PA) aux sollicitations en choisissant un fond + un ton cohérent avec vos axes, ou déclinez si le thème est déjà saturé.',
  links:[{label:'Ouvrir Studio Médias & L’Agora →',action:'page medias 0'}],
  pros:['Façonne votre image perçue et votre dynamique électorale sans consommer de PA ni de budget.','Report ou refus possibles sans pénalité hors promesse déjà formulée.'],
  cons:['Une esquive provoque une relance immédiate du journaliste ; répéter un thème déclenche une usure d’audience.'],
  outcomes:'Une interview ne vote jamais de loi et ne change pas la dette, mais déplace l’image perçue et fixe des promesses vérifiées ensuite.',
  reactors:'Élodie Chassagne (Le Courrier), Thomas Lefèvre (Radio Astrée), L’Agora et les chefs de partis.',
  tip:'Ton Pédagogique pour la crédibilité, Rassembleur avant un accord, Offensif en campagne.'
 },
 hemicycle:{
  horizon:'Immédiat · votes à chaque clôture',
  howToAct:'Utilisez le Simulateur de majorité (0 PA) pour tester vos coalitions avant de déposer un texte, et négociez des soutiens ponctuels ou des amendements.',
  links:[{label:'Ouvrir le Simulateur →',action:'page pouvoir 0'},{label:'Rechercher une loi →',action:'page pouvoir 1'}],
  pros:['100 sièges attribués à la proportionnelle (seuil 4 %) ; 5 sièges forment un groupe parlementaire prioritaire.','Les seuils 51 (majorité/investiture) et 67 (Constitution) sont visibles en direct sur l’Hémicycle.'],
  cons:['Sous 51 voix, chaque loi ou investiture exige compromis ou soutien extérieur ; à 0 siège, aucun dépôt ni vote n’est permis.'],
  outcomes:'Une loi ordinaire est adoptée si au moins 51 députés sont présents (abstentions incluses) et si les Pour dépassent strictement les Contre.',
  reactors:'Les 9 partis votent selon leur utilité, leur confiance envers vous, leurs promesses et leur discipline interne.',
  tip:'Un amendement ciblé ou un accord ponctuel (1 PA) suffit souvent à faire basculer un scrutin serré (48–53 voix).'
 },
 voteRule:{
  horizon:'Immédiat · 0 PA en séance',
  howToAct:'Simulez toujours le vote dans la fiche de la mesure avant de déposer ; en séance, vous pouvez proposer un amendement rapide pour rallier un groupe charnière.',
  links:[{label:'Hémicycle & Votes →',action:'page pouvoir 0'},{label:'Comprendre les amendements →',action:'infoDeep amendement'}],
  pros:['L’abstention compte dans le quorum de 51 présents sans s’ajouter aux Contre : une majorité relative suffit pour une loi ordinaire.','Voter en séance ne coûte aucun PA.'],
  cons:['À égalité exacte (ex. 25 Pour / 25 Contre), le texte est automatiquement rejeté.'],
  outcomes:'Un texte adopté passe en phase de décrets d’application puis monte en puissance sur 1 à 4 trimestres (sauf recours constitutionnel).',
  reactors:'Groupes parlementaires, Présidence (nouvelle lecture / Cour) et corps intermédiaires.',
  tip:'Visez 53–55 voix projetées plutôt que 51 pile pour absorber d’éventuels députés dissidents.'
 },
 coalition:{
  horizon:'Immédiat · suivi sur 4 à 8 trim.',
  howToAct:'Combinez ministères attribués aux alliés, 3 engagements compatibles avec leurs priorités et médiation préalable pour franchir les 51 voix.',
  links:[{label:'Gouvernement & Budget →',action:'page pouvoir 2'},{label:'Personnalités & confiances →',action:'page pouvoir 3'}],
  pros:['Donne la maîtrise du budget annuel (PLF), des 7 ministères, des décrets d’urgence et des traités.','Un soutien extérieur vote la confiance et le budget tout en gardant sa liberté sur les lois ordinaires.'],
  cons:['Tout engagement commun non voté à date coûte 13 points de confiance ; deux ruptures fragilisent fatalement le cabinet.'],
  outcomes:'La 1re offre coûte 1 PA (3 tours max). Réponses, contre-offres et investiture sont gratuits.',
  reactors:'Les chefs de groupes alliés surveillent portefeuilles, ligne budgétaire, promesses et loyauté de leurs ministres.',
  tip:'Évitez les chantiers longs sur un pacte de 4 trimestres et rééquilibrez les portefeuilles si un allié gronde.'
 },
 trust:{
  horizon:'Progressif · 1 à 4 trim.',
  howToAct:'Engagez une médiation (1 PA) avec un parti ou une consultation privée avec une personnalité non partisane ; respectez vos promesses datées.',
  links:[{label:'Ouvrir les 22 Personnalités →',action:'page pouvoir 3'},{label:'Ouvrir Coulisses →',action:'page pouvoir 4'}],
  pros:['Une confiance ≥ 65 ouvre les coalitions, les soutiens de loi et l’appui des barons régionaux.','La mémoire datée montre exactement la cause de chaque variation.'],
  cons:['La confiance ne remplace pas la proximité d’axes : un allié amical peut rejeter une loi qui heurte sa base.'],
  outcomes:'Les barons régionaux sous 36/100 déclenchent des frondes pesant réellement sur les votes territoriaux ; les ministres sous 42 menacent de démissionner.',
  reactors:'Les 9 chefs de partis et les 13 personnalités (Cour, Banque, maires, syndicats, patronat, presse).',
  tip:'Consultez d’abord un baron régional ou un syndicat avant une réforme sensible pour éviter une fronde.'
 },
 budget:{
  horizon:'Annuel (PLF T3–T4) · effets longs',
  howToAct:'Dans Pouvoir → Gouvernement & Budget, arbitrez le PLF annuel et les enveloppes ministérielles ; financez les lois lourdes via recettes fiscales ou redéploiement.',
  links:[{label:'Ouvrir Gouvernement & Budget →',action:'page gov 1'},{label:'Voir les lois Fiscalité →',action:'jumpArea 1'}],
  pros:['Un déficit maîtrisé calme le taux directeur, réduit la charge d’intérêts et renforce la confiance économique.','Soutenir les enveloppes Santé, Éducation ou Transition améliore directement les conditions de vie.'],
  cons:['Au-dessus de 95 % de dette/PIB, la prime de risque monte ; un budget rejeté bloque toute dépense nouvelle (régime 3/12es).'],
  outcomes:'Le déficit trimestriel s’ajoute à la dette ; ~1/24 du stock est refinancé chaque trimestre au taux de marché.',
  reactors:'La Banque d’Astrée (Benoît Vasseur), le patronat, les syndicats et vos alliés de coalition.',
  tip:'Ne confondez jamais le Budget de l’État (en milliards Md C) avec la Trésorerie de votre parti (en millions M C) !'
 },
 tresorerie:{
  horizon:'Trimestriel · renouvelé par dotation',
  howToAct:'Utilisez votre Trésorerie partisane (en M C) pour les meetings, le recrutement local, les tribunes/discours terrain, les débats TV et les accords de coulisses.',
  links:[{label:'Campagne & Recrutement →',action:'page carriere 1'},{label:'Budget de l’État →',action:'page gov 1'}],
  pros:['Complètement séparée du Budget de l’État : dépenser 1 M C de trésorerie partisane n’augmente JAMAIS la dette publique d’Astrée.','Rechargée chaque trimestre par la dotation liée à vos sièges et adhérents.'],
  cons:['Plafonnée à 6 M C de dépenses par trimestre pour garantir l’équité avec les 8 autres partis.'],
  outcomes:'Permet de bâtir l’implantation locale, préparer une fondation/scission (2,5 M C) ou financer une contre-offensive médiatique.',
  reactors:'Vos adhérents, vos fédérations régionales et la commission des comptes de campagne.',
  tip:'Gardez toujours au moins 1,5 M C en réserve pour un Grand Débat TV ou une visite locale d’urgence.'
 },
 map:{
  horizon:'Immédiat · suivi régional continu',
  howToAct:'Cliquez une des 6 régions ou un des 4 voisins pour ouvrir son tiroir ; zoomez (> 130 %) pour révéler villes secondaires, ports, CHU et chantiers cliquables.',
  links:[{label:'Ouvrir l’Atlas →',action:'page country 0'},{label:'Voir Économie →',action:'page country 1'}],
  pros:['Réunit les 6 régions d’Astrée, les 4 voisins et des couches vivantes (marges politiques, flux diplomatiques, flux migratoires).','Permet d’agir directement sur un territoire (visite/crédits, baron, traités voisins).'],
  cons:['Ignorer une alerte régionale ou une frontière en crise dégrade durablement emploi, prix et intentions locales.'],
  outcomes:'Chaque scrutin législatif archive la carte réelle ; les projets locaux et traités redessinent la carte trimestre après trimestre.',
  reactors:'Barons régionaux, entreprises phares (FerroNord, Port-Azurine…), communes et capitales voisines.',
  tip:'Passez en couche Diplomatie pour voir les arcs d’échanges et repérer une crise frontalière avant qu’elle ne pèse sur l’inflation.'
 },
 press:{
  horizon:'Immédiat · effets sur 1–3 trim.',
  howToAct:'Lancez 1 sortie Studio Médias par trimestre (conférence, entretien, tribune, discours terrain) + 1 publication gratuite sur L’Agora, puis répondez aux sollicitations (0 PA).',
  links:[{label:'Studio Médias & L’Agora →',action:'page medias 0'},{label:'Grand Débat TV →',action:'page medias 2'}],
  pros:['Façonne votre image perçue, booste votre dynamique électorale et déclenche une revue de presse signée des 3 rédactions.','Disponible dès le Tour 1, y compris pendant les consultations.'],
  cons:['Répéter le même thème déclenche l’usure médiatique ; contredire vos axes baisse la crédibilité.'],
  outcomes:'Déplace vos curseurs d’image perçue, crée des promesses vérifiées et provoque des réactions partisanes sur L’Agora.',
  reactors:'Élodie Chassagne, Thomas Lefèvre, Salomé Béranger et les 8 autres chefs de partis.',
  tip:'Vérifiez toujours le panneau « Couverture attendue » à droite avant de cliquer sur Lancer.'
 },
 studio_format:{
  horizon:'Immédiat · 1 sortie / trimestre',
  howToAct:'Choisissez Conférence (crédibilité, 1 PA), Grand entretien (image/dynamique, 1 PA), Tribune (0 PA, 0,35 M C) ou Discours terrain (ancrage régional, 1 PA + 0,4 M C).',
  links:[{label:'Studio Médias →',action:'page medias 0'},{label:'Trésorerie du parti →',action:'infoDeep tresorerie'}],
  pros:['La Tribune permet de communiquer sans dépenser de PA quand votre agenda parlementaire est plein.','Le Discours terrain cible précisément une des 6 régions clés.'],
  cons:['Limite stricte d’une sortie Studio Médias par trimestre (en plus des invitations gratuites et de L’Agora).'],
  outcomes:'Génère immédiatement une revue de presse à chaud et une reprise sur le fil L’Agora.',
  reactors:'Rédactions nationales, presse régionale (en discours terrain) et partis concurrents.',
  tip:'Combinez une Tribune (0 PA) avec 3 PA dédiés aux lois ou au terrain lors des trimestres chargés !'
 },
 studio_ecart:{
  horizon:'Immédiat · cumulatif',
  howToAct:'Soit choisissez un angle aligné avec votre axe officiel, soit assumez ce virage et tenez ensuite un Congrès (Carrière → Mon parti) pour recaler votre ligne.',
  links:[{label:'Mon parti & 5 axes →',action:'page carriere 0'}],
  pros:['Un écart maîtrisé permet parfois de séduire un électorat voisin avant une élection serrée.'],
  cons:['Contredire votre programme officiel réduit immédiatement votre crédibilité (−2 pts) et expose à un piège en Grand Débat TV.'],
  outcomes:'Votre anneau d’« Image perçue » s’écarte de votre point officiel sur l’axe concerné.',
  reactors:'Les éditorialistes pointent le décalage dans la revue de presse et vos rivaux peuvent le citer en débat.',
  tip:'Si vous voulez réellement changer de cap sans perdre de crédibilité à chaque interview, officialisez-le en Congrès.'
 },
 foundation:{
  horizon:'Préparation 1–3 trim. · irréversible',
  howToAct:'Rassemblez soutiens locaux et adhérents (0,5 M C / 1 PA) jusqu’à ce que le score de faisabilité passe au vert, puis fondez votre mouvement (2,5 M C).',
  links:[{label:'Campagne & Implantation →',action:'page carriere 1'}],
  pros:['Créez un parti 100 % sur mesure avec vos propres axes, priorités, nom, couleur et région d’ancrage.'],
  cons:['Quitte définitivement votre ancien parti ; démarrer à 0 siège interdit de voter avant les prochaines législatives.'],
  outcomes:'Une fraction des députés proches vous suit selon votre popularité et proximité ; votre ancien parti devient autonome.',
  reactors:'Votre ancienne formation, vos soutiens locaux et l’équilibre de la coalition sortante.',
  tip:'En mode Percée (0 siège), visez 4 % nationaux via recrutement, pétitions et médias réguliers.'
 },
 migration:{
  horizon:'Moyen terme · 1 à 4 trim.',
  howToAct:'Arbitrez les 6+ leviers migratoires (visas travail, études, délais d’asile, contrôle frontières, intégration, répartition communale) et les traités avec Sévérie.',
  links:[{label:'Population & Migration →',action:'page country 2'},{label:'Voir les lois Migration →',action:'jumpArea 12'}],
  pros:['Répond aux pénuries de soignants/techniciens tout en maîtrisant délais d’instruction et accueil communal.','Distingue rigoureusement résidents totaux, actifs et corps électoral.'],
  cons:['Une hausse non accompagnée sature le logement à Grand-Val ; une fermeture brutale freine le commerce et les recrutements.'],
  outcomes:'Agit sur l’indice d’intégration, le contrôle frontalier, les délais d’asile et la répartition entre les 6 régions.',
  reactors:'Association des maires, hôpitaux, patronat et Union de Sévérie sur la frontière sud-est.',
  tip:'Associez « Répartition territoriale de l’accueil » à tout élargissement des visas pour soulager Grand-Val.'
 },
 neighbors:{
  horizon:'Immédiat · effets sur échanges & énergie',
  howToAct:'Cliquez un pays voisin sur l’Atlas pour ouvrir son tiroir : négociez un accord/traité bilatéral ou ripostez en cas de pression commerciale ou frontalière.',
  links:[{label:'Atlas · Couche Diplomatie →',action:'page country 0'},{label:'Comprendre les traités →',action:'infoDeep traites'}],
  pros:['Les traités actifs (énergie, rail/douanes, migration, recherche) apportent des gains économiques et sécuritaires tangibles.'],
  cons:['En statut Crise / Embargo (≤ 30/100), un voisin inflige de vrais chocs d’inflation, commerce ou tension frontalière.'],
  outcomes:'Les relations évoluent selon votre axe Souveraineté/Coopération, vos missions diplomatiques et vos traités.',
  reactors:'Lydor (gaz/douanes), Valmont (santé/rail), Maréa (ports/recherche) et Sévérie (frontières/énergie).',
  tip:'Surveillez les hachures carmin sur l’Atlas : une mission de négociation (1 PA) lève rapidement une crise coûteuse.'
 },
 traites:{
  horizon:'Durable · 8 à 12 trimestres',
  howToAct:'Depuis le tiroir d’un voisin sur l’Atlas, négociez, renouvelez ou suspendez l’accord bilatéral correspondant (énergie, corridor ferroviaire, réadmission ou recherche).',
  links:[{label:'Ouvrir l’Atlas & Voisins →',action:'page country 0'}],
  pros:['Stabilise les prix de l’énergie, booste la croissance commerciale ou sécurise les frontières dans la durée.'],
  cons:['Signer un traité engage votre ligne diplomatique et peut déplaire aux partis souverainistes ou coopératifs opposés.'],
  outcomes:'Un traité actif applique des bonus continus chaque trimestre ; le suspendre déclenche une tension bilatérale immédiate.',
  reactors:'Le pays voisin concerné, les régions frontalières et les groupes parlementaires sensibles à la souveraineté.',
  tip:'Le traité énergétique avec Lydor ou le corridor de Maréa amortissent efficacement les chocs d’inflation.'
 },
 indicators:{
  horizon:'Continu · glissement annuel',
  howToAct:'Cliquez « leviers → » sur n’importe quelle barre de Conditions de vie (Atlas → Économie) pour ouvrir directement les lois capables de la redresser.',
  links:[{label:'Atlas → Économie →',action:'page country 1'},{label:'Explorer les mesures →',action:'page pouvoir 1'}],
  pros:['Sépare nettement les effets comptables certains (comptes/lois) des interprétations d’opinion.','Échelle claire en 4 paliers : Critique (<40), Fragile (40–54), Correct (55–69), Solide (70+).'],
  cons:['Les indicateurs structurels (services, logement, énergie) réagissent avec un décalage de 1 à 4 trimestres.'],
  outcomes:'Inflation, chômage, services et tension sociale déterminent directement le vote des 6 groupes sociaux.',
  reactors:'Ménages modestes, classes moyennes, cadres, retraités, jeunes/étudiants et chômeurs.',
  tip:'Ne jugez pas un investissement après 1 trimestre : vérifiez son délai de chantier et sa montée en charge.'
 },
 axes:{
  horizon:'Structurel · révisable en Congrès',
  howToAct:'Ajustez vos 3 piliers phares gratuitement (0 PA) ou tenez un Congrès (1 PA) pour déplacer vos 5 axes et réaligner votre image perçue.',
  links:[{label:'Mon parti & Programme →',action:'page carriere 0'}],
  pros:['7 nuances (−3 à +3) définissent vos alliés naturels, votre électorat et vos lignes rouges.'],
  cons:['Un revirement brutal en Congrès coûte de la crédibilité et de la cohésion interne.'],
  outcomes:'Recalcule votre orientation officielle, la proximité des 8 autres partis et votre cohérence programmatique.',
  reactors:'Militants, partenaires de coalition et éditorialistes de L’Agora.',
  tip:'Distinguez bien « Cohérence piliers / axes » (vos 3 lois phares) et « Alignement officiel / image » (vos discours).'
 },
 picker:{
  horizon:'Gratuit à explorer · 1 PA pour déposer',
  howToAct:'Filtrez par domaine, mot-clé ou synonyme (« hopital », « écologie », « redistribution », « Bréval »), choisissez l’ambition (Légère / Équilibrée / Ambitieuse) et simulez le vote.',
  links:[{label:'Ouvrir Lois & Mesures →',action:'page pouvoir 1'}],
  pros:['Regroupe l’ensemble des mesures nationales et territoriales avec simulation de vote et coût exact avant dépôt.'],
  cons:['Cumuler trop de chantiers lourds simultanément sature la capacité de travaux du pays.'],
  outcomes:'Une loi déposée passe en séance au trimestre (ou après 1 trim. de préparation pour les grands chantiers).',
  reactors:'Les 9 groupes parlementaires et les 5 corps intermédiaires concernés.',
  tip:'Testez la variante « Légère (50 %) » ou un amendement ciblé pour rallier les modérés sans casser votre budget.'
 },
 amendement:{
  horizon:'Immédiat · avant ou pendant le vote',
  howToAct:'Dans la fiche d’une mesure ou en séance, testez les 3 options rapides (Alléger, Cibler une région, Renforcer social/fiscal) et observez le basculement des voix en direct.',
  links:[{label:'Lois & Mesures →',action:'page pouvoir 1'},{label:'Hémicycle & Votes →',action:'page pouvoir 0'}],
  pros:['Permet de sauver un texte promis en coalition en ralliant 3 à 8 voix charnières sans renoncer à la réforme.'],
  cons:['Un amendement d’allègement réduit l’impact de la loi ; un renforcement alourdit le coût budgétaire.'],
  outcomes:'Modifie instantanément les paramètres du texte, son coût net et l’utilité calculée de chaque groupe.',
  reactors:'Les groupes pivots (UC, LT, EC…) et les partenaires de votre coalition.',
  tip:'Un ciblage régional ou une clause emploi (Bréval) est souvent l’amendement le plus rentable en voix.'
 },
 remaniement:{
  horizon:'Immédiat · choc politique 1–2 trim.',
  howToAct:'Dans Pouvoir → Gouvernement & Budget, remplacez un ministre en baisse de loyauté ou de faible compétence (1 PA) pour sécuriser un portefeuille clé.',
  links:[{label:'Conseil des ministres →',action:'page pouvoir 2'}],
  pros:['Améliore l’efficacité d’exécution du ministère (bonus réel sur services, économie ou énergie) et écarte un frondeur.'],
  cons:['Retirer un portefeuille à un parti allié fait chuter sa confiance (−10 à −14 pts) et peut provoquer une crise de coalition.'],
  outcomes:'Le nouveau titulaire entre immédiatement en fonction ; la presse commente le remaniement à la Une.',
  reactors:'Le parti du ministre écarté, les autres alliés du cabinet et les rédactions.',
  tip:'Privilégiez un remaniement interne au même parti ou une médiation préalable si la coalition est serrée.'
 },
 corps_intermediaires:{
  horizon:'Continu · concertation 1 PA',
  howToAct:'Dans Pouvoir → Coulisses, consultez l’humeur des 5 corps intermédiaires et menez une concertation préventive (1 PA) avant une réforme sensible.',
  links:[{label:'Ouvrir Coulisses & Société civile →',action:'page pouvoir 4'}],
  pros:['Une concertation préventive relève l’humeur du secteur (+14 à +18), réduit la tension sociale et prévient les grèves.'],
  cons:['Ignorer un groupe en colère (< 35/100) déclenche de vraies mobilisations (grève rail, blocus agricole, urgence hospitalière).'],
  outcomes:'Les lois votées et le budget font monter ou descendre l’humeur de chaque organisation trimestre après trimestre.',
  reactors:'CSIA (syndicats), Patronat d’Astrée, Association des maires, Collectif hospitalier et Coordination agricole.',
  tip:'Une concertation coûte 1 PA mais évite souvent une crise multi-étapes bien plus coûteuse.'
 },
 opposition:{
  horizon:'Stratégique · préparer l’alternance',
  howToAct:'Hors gouvernement, activez votre Cabinet fantôme, déposez un contre-budget, lancez une commission d’enquête ou rassemblez 51 voix pour une censure constructive.',
  links:[{label:'Gouvernement & Contre-pouvoirs →',action:'page pouvoir 2'},{label:'Campagne & Terrain →',action:'page carriere 1'}],
  pros:['Évite l’usure du pouvoir, permet de critiquer les lois impopulaires et peut révéler un scandale du cabinet via enquête !'],
  cons:['Pas de maîtrise directe du budget annuel ni des décrets gouvernementaux tant que vous restez minoritaire.'],
  outcomes:'Un contre-budget crédible et des commissions d’enquête font monter votre stature et vos intentions de vote.',
  reactors:'Le gouvernement en place, les médias, vos électeurs et les partenaires déçus de la majorité.',
  tip:'Surveillez les engagements rompus de la majorité : dès qu’un allié se fissure, préparez une motion constructive.'
 },
 trait_stratege:{
  horizon:'Évolutif · toute la carrière',
  howToAct:'Faites adopter vos lois, assemblez des majorités stables et maintenez une crédibilité supérieure à 60/100.',
  links:[{label:'Hémicycle & Simulateur →',action:'page pouvoir 0'}],
  pros:['Facilite les compromis serrés et renforce votre score d’Envergure et votre image présidentielle.'],
  cons:['Des échecs répétés en séance ou des coalitions instables le font stagner.'],
  outcomes:'Influence directement votre surnom de presse et l’évaluation des historiens dans le Livre d’Histoire.',
  reactors:'Partenaires parlementaires et éditorialistes politiques.',
  tip:'Préférez 2 lois bien négociées et adoptées à 5 textes déposés sans majorité.'
 },
 trait_pragmatisme:{
  horizon:'Évolutif · toute la carrière',
  howToAct:'Tenez vos engagements de coalition, recourez à la médiation et évitez les ruptures idéologiques brutales.',
  links:[{label:'22 Personnalités & Médiations →',action:'page pouvoir 3'}],
  pros:['Rend les partenaires modérés plus enclins à vous soutenir ou entrer au cabinet.'],
  cons:['Trop de concessions peuvent parfois irriter votre aile la plus militante.'],
  outcomes:'Réduit les frictions de coalition et consolide la confiance bilatérale.',
  reactors:'Partis pivots, gouverneur de la Banque d’Astrée et patronat.',
  tip:'Une médiation préventive (1 PA) protège à la fois votre pragmatisme et votre majorité.'
 },
 trait_fermete:{
  horizon:'Évolutif · toute la carrière',
  howToAct:'Assumez clairement vos positions en interview (sans esquiver !), portez des lois fidèles à vos axes et défendez votre ligne en débat TV.',
  links:[{label:'Studio Médias & Débat TV →',action:'page medias 0'}],
  pros:['Galvanise votre électorat de base et renforce votre autorité en Grand Débat télévisé.'],
  cons:['Une fermeté excessive sur des axes extrêmes réduit le nombre de partenaires de coalition.'],
  outcomes:'Chaque esquive presse fait baisser la fermeté ; chaque loi phare votée la renforce.',
  reactors:'Votre base militante, L’Agora et les journalistes de la matinale.',
  tip:'Évitez les esquives face à Thomas Lefèvre : trancher clairement paie presque toujours davantage.'
 },
 trait_proximite:{
  horizon:'Évolutif · toute la carrière',
  howToAct:'Débloquez des crédits locaux sur l’Atlas, tenez des meetings/discours de terrain, recrutez et impliquez-vous sur Bréval.',
  links:[{label:'Atlas des 6 régions →',action:'page country 0'},{label:'Campagne de terrain →',action:'page carriere 1'}],
  pros:['Booste vos scores régionaux, apaise les barons locaux et évite les frondes territoriales.'],
  cons:['Demande un investissement régulier en PA et en trésorerie partisane (M C).'],
  outcomes:'Accroît l’implantation locale durable dans vos bassins clés jusqu’aux législatives.',
  reactors:'Les 4 barons régionaux, l’Association des maires et les électeurs hors capitale.',
  tip:'Combinez « Visite & crédits locaux » sur l’Atlas avec un « Discours de terrain » dans la même région.'
 },
 envergure:{
  horizon:'Carrière · 5 niveaux cumulatifs',
  howToAct:'Cumulez sièges, lois promulguées, responsabilités (Ministre, PM, Président), crédibilité et jalons débloqués.',
  links:[{label:'Ascension & 15 Médailles →',action:'page carriere 3'}],
  pros:['Fait évoluer votre statut (d’Outsider à Figure historique), adapte votre bandeau et valorise votre carte de bilan PNG.'],
  cons:['Une chute de sièges ou de crédibilité freine la montée vers le niveau 5.'],
  outcomes:'Détermine la portée de votre notice dans le Livre d’Histoire d’Astrée.',
  reactors:'Ensemble de l’échiquier politique et opinion nationale.',
  tip:'Visez les 15 médailles SVG : chaque jalon débloqué accélère votre score d’Envergure (+3,5 pts).'
 },
 deadline_leg:{
  horizon:'Échéance décisive · fin de législature',
  howToAct:'4 trimestres avant le scrutin : publiez vos 3 engagements électoraux, menez des meetings régionaux et bouclez vos lois clés avant qu’elles ne deviennent caduques.',
  links:[{label:'Campagne & Engagements →',action:'page carriere 1'},{label:'Sondages & Trajectoire →',action:'page carriere 2'}],
  pros:['Renouvelle les 100 députés à la proportionnelle (seuil 4 %, D’Hondt) et déclenche la Soirée Électorale 20h00.'],
  cons:['Les textes encore en file d’attente non votés deviennent caducs ; un mauvais bilan sanctionne la majorité sortante.'],
  outcomes:'Archive la carte électorale réelle et ouvre une nouvelle législature (ou un bilan final partageable).',
  reactors:'Les 29,8 millions d’électeurs inscrits dans les 6 régions d’Astrée.',
  tip:'Soignez votre meilleure région et un territoire pivot pour gagner 4 à 8 sièges décisifs.'
 },
 deadline_pres:{
  horizon:'Quinquennat · 20 trimestres',
  howToAct:'Consolidez votre crédibilité (> 60), votre popularité et votre Envergure avant le 1er tour ; préparez vos alliances de second tour si duel (< 50 %).',
  links:[{label:'Sondages →',action:'page carriere 2'},{label:'Grand Débat TV →',action:'page medias 2'}],
  pros:['Confère promulgation, demande de nouvelle lecture, saisie de la Cour et droit de dissolution.'],
  cons:['Ne remplace pas la majorité parlementaire pour voter le budget (qui reste au gouvernement).'],
  outcomes:'Si personne n’atteint 50 % au 1er tour, les deux premiers s’affrontent au second tour avec consignes des éliminés.',
  reactors:'Ensemble du corps électoral et chefs des 9 formations.',
  tip:'Un Grand Débat TV remporté juste avant la présidentielle apporte une dynamique décisive.'
 },
 deadline_budget:{
  horizon:'Annuel · obligatoire pour le PM',
  howToAct:'Ouvrez Pouvoir → Gouvernement & Budget → PLF, ajustez votre cap budgétaire et vos enveloppes ministérielles avant la clôture.',
  links:[{label:'Ouvrir le PLF / Budget →',action:'page gov 1'}],
  pros:['Autorise les recettes et dépenses de l’année et ancre votre crédibilité financière.'],
  cons:['Un rejet bascule l’État en régime provisoire (3/12es) bloquant tout financement nouveau hors redéploiement.'],
  outcomes:'Le PLF est inscrit d’office à la séance parlementaire du trimestre.',
  reactors:'Coalition, opposition (contre-budget possible) et Banque d’Astrée.',
  tip:'Arbitrez entre services publics et maîtrise du déficit selon votre ratio dette/PIB.'
 },
 guide_gagner:{
  horizon:'Tout au long de la partie',
  howToAct:'Définissez votre cap (gouverner, réformer 3 domaines prioritaires, réussir une percée depuis 0 siège ou conquérir la Présidence) et suivez vos objectifs dans Carrière.',
  links:[{label:'Mes objectifs de mandat →',action:'page carriere 0'},{label:'Ascension & Jalons →',action:'page carriere 3'}],
  pros:['Plusieurs voies de victoire crédibles : bâtisseur de coalition, réformateur, gardien des comptes, percée historique ou opposant victorieux.'],
  cons:['Vouloir tout faire à la fois épuise vos PA, creuse la dette ou brise vos alliances.'],
  outcomes:'Votre bilan, votre carte PNG et l’épitaphe des historiens reflètent exactement vos actes réels.',
  reactors:'Électeurs, partenaires, presse et historiens d’Astrée.',
  tip:'Concentre-toi sur 1 priorité claire par trimestre : 1 dossier, 1 loi ou 1 coup médiatique bien ciblé.'
 }
}

// Construit dynamiquement la phrase « 1. Où en suis-je ? » avec la vraie valeur de la partie et son seuil critique
function computeWhereNow(s,key){
 if(!s)return ''
 const p=s.parties[s.me],m=s.m,d=s.demo||initDemo()
 if(key==='hemicycle'||key==='voteRule')return p.seats>=51?`Avec ${p.seats} sièges, votre groupe détient seul la majorité absolue (seuil : 51 voix).`:p.seats>=5?`Vous disposez de ${p.seats} sièges (groupe parlementaire) : il manque ${51-p.seats} voix pour atteindre 51 (67 pour la Constitution).`:p.seats>0?`Avec ${p.seats} élu(s) non-inscrit(s) (< 5 sièges), vous pouvez voter mais pas encore former de groupe.`:`Avec 0 siège, vous agissez hors Assemblée ; objectif : franchir le seuil national de 4 % aux législatives (${date(s.leg-1)}).`
 if(key==='budget'||key==='deadline_budget'){
  const dp=debtPct(m)
  return `Dette à ${fmt(m.debt,1)} Md C (${fmt(dp)} % du PIB · seuil d’alerte ~90 %), taux directeur ${fmt(m.rate,2)} % et coupon moyen ${fmt(m.coupon,2)} %.`
 }
 if(key==='tresorerie')return `Votre parti dispose de ${fmt(p.money,2)} M C en trésorerie (dépensé ce tour : ${fmt(p.spent,2)} / 6,00 M C · prochaine dotation : +${fmt(grants(p),2)} M C).`
 if(key==='indicators')return `Chômage ${fmt(m.unemployment)} % (confort ≤ 7 %), inflation ${fmt(m.inflation)} % (cible ≤ 3 %), services ${fmtInt(m.services)}/100 et tension sociale ${fmtInt(m.tension)}/100.`
 if(key==='migration')return `Solde migratoire ${signed(d.netMigrationQuarter,0)}/trim., intégration ${fmtInt(d.integrationIndex)}/100, contrôle frontières ${fmtInt(d.borderControl)}/100, délai asile ${fmt(d.asylumDelayMonths)} mois.`
 if(key==='coalition')return s.gov?`Cabinet dirigé par ${s.parties[s.gov.pm].leader} (${seats(s,allies(s.gov))}/100 soutiens, ${s.gov.broken||0} engagement(s) rompu(s)).`:`Le pays est en affaires courantes (aucune majorité à 51 voix investie).`
 if(key==='bureau'||key==='dossier')return `Rôle actuel : ${getPlayerTitle(s)} · ${p.ap}/3 PA restants · ${date(s.t)} (${quarterSeason(s.t).name}).`
 if(key==='press'||key==='studio_format'||key==='studio_ecart')return `Crédibilité ${fmtInt(p.cred)}/100, popularité ${fmtInt(p.pop)}/100, sortie Studio ce trimestre : ${(s.press?.lastStudioT??-10)>=s.t?'déjà effectuée':'disponible'}.`
 if(key==='map'||key==='neighbors'||key==='traites'){
  const cr=Object.entries(s.v4?.diplomacy||{}).filter(([,v])=>v.status==='crise'||v.status==='tendue').map(([k])=>NEIGHBORS.find(n=>n.id===k)?.name||k)
  return cr.length?`Frontières sous surveillance : ${cr.join(', ')}. 6 régions et 4 voisins inspectables en direct.`:`Toutes les frontières d’Astrée sont actuellement apaisées (4 voisins neutres ou alliés).`
 }
 if(key==='envergure'){const env=computeEnvergure(s);return `Vous êtes au niveau ${env.level}/5 (« ${env.title} », ${env.score} pts${env.next?' — prochain palier à '+env.next.minScore+' pts':''}).`}
 if(key.startsWith('trait_')){
  const tn=computeTraitsAndNickname(s).traits.find(t=>t.id===key.slice(6))
  if(tn)return `${tn.label} actuel : ${tn.value}/100 (${tn.value>=65?'atout solide':tn.value>=45?'niveau intermédiaire':'axe de progression prioritaire'}).`
 }
 if(key==='deadline_leg')return `Prochaines législatives au ${date(s.leg-1)} (dans ${Math.max(0,s.leg-s.t)} trimestre(s)) · sondage actuel : ${fmt(s.poll.pct[s.me])} %.`
 if(key==='deadline_pres')return `Prochaine présidentielle au ${date(s.pres-1)} (dans ${Math.max(0,s.pres-s.t)} trimestre(s)) · Présidence actuelle : ${s.parties[s.president].leader}.`
 return ''
}

// Construit dynamiquement une fiche structurée Niveau 1 + Niveau 2 « Vrai Conseiller » pour toute clé
function getInfoSheet(s,key){
 // 1. Mesure politique : pol-<id>
 if(key.startsWith('pol-')){
  const id=key.slice(4),p=policies[id]
  if(p){
   const zNames=p.zones.length===6?'tout le pays (6 régions)':p.zones.map(z=>REGION_DATA[z].name).join(', ')
   const fxList=Object.entries(p.fx).map(([k,v])=>(effects[k]||k)+(v>0?' ▲':' ▼'))
   const inLaw=s?.laws?.some(l=>l.id===p.id),inPend=s?.pending?.some(l=>l.id===p.id)
   const pros=[
    `Cible prioritairement : ${groups[p.focus]} (${areas[p.area]}).`,
    fxList.length?'Effets directs attendus : '+fxList.join(' · ')+'.':'Effet ciblé sur le domaine '+areas[p.area]+'.'
   ]
   if(p.cost<0)pros.push(`Apporte une recette estimée de +${fmt(Math.abs(p.cost))}\u00a0Md\u00a0C / an pour réduire le déficit.`)
   if(CLAUSE_ELIGIBLE.includes(p.id))pros.push('Compatible avec la clause contraignante de maintien de l’emploi (+12\u00a0% coût, décisive sur Bréval).')

   const cons=[]
   if(p.cost>0)cons.push(`Coût brut de référence : ${fmt(p.cost)}\u00a0Md\u00a0C${p.once?' (versement unique)':' / an'}, pesant sur le déficit sauf financement compensé.`)
   if(p.lag>0)cons.push(`Délai de chantier de ${p.lag} trimestre(s) (${p.admin} unités de capacité mobilisées)${p.lag>1?' + 1 trim. de préparation':''}.`)
   if(p.risky)cons.push('À pleine intensité (150\u00a0%), risque de censure par la Cour constitutionnelle sur les libertés.')
   if(p.revision)cons.push('Exige une majorité constitutionnelle qualifiée de 67 voix sur 100.')
   if(p.conflict&&policies[p.conflict])cons.push(`Incompatible avec la mesure « ${policies[p.conflict].title} ».`)
   if(!cons.length)cons.push('Peut susciter l’opposition des groupes éloignés de votre orientation sur cet axe.')

   const nearParties=s?s.parties.filter(q=>q.seats>0&&q.x[p.axis]*p.side>=0).slice(0,4).map(q=>q.tag):[]
   const farParties=s?s.parties.filter(q=>q.seats>0&&q.x[p.axis]*p.side<=-2).slice(0,4).map(q=>q.tag):[]
   const whereNow=inLaw?'Cette mesure est actuellement EN VIGUEUR en Astrée.':inPend?'Cette mesure est promulguée et entrera bientôt en vigueur.':`Mesure non encore adoptée · ${fmtBudgetImpact(p.cost)} · délai : ${p.lag?p.lag+' trim.':'immédiat'}.`
   return {
    key,title:p.title,
    short:p.desc+' ('+areas[p.area]+' · '+zNames+').',
    whereNow,
    howToAct:'Ouvrez le simulateur de cette loi pour ajuster son ambition (Légère / Équilibrée / Ambitieuse), son financement et tester le décompte des voix avant de la déposer (1 PA).',
    links:[{label:'Simuler & voter cette mesure →',action:'law '+p.id}],
    horizon:p.lag>=3?'Long terme ('+p.lag+'–'+(p.lag+2)+' trim.)':p.lag>=1?'Moyen terme (1–2 trim.)':'Immédiat',
    example:`${fmtBudgetImpact(p.cost)} · Délai : ${p.lag?p.lag+' trim.':'immédiat'}`,
    pros,cons,
    outcomes:`Une fois déposée (1 PA) puis votée à l’Assemblée${p.revision?' (67 voix)':' (quorum 51)'}, elle passe en décrets d’application sur ${zNames}${p.life?' pendant '+p.life+' trimestres':' de façon pérenne'}.`,
    reactors:`Bénéficiaires : ${groups[p.focus]}.${nearParties.length?' Favorables probables : '+nearParties.join(', ')+'.':''}${farParties.length?' Opposants probables : '+farParties.join(', ')+'.':''}`,
    tip:p.lag>1?'Déposez ce chantier tôt dans la législature afin d’en récolter les effets avant les élections.':p.cost>2?'Envisagez un financement par contribution temporaire si votre dette/PIB dépasse 90 %.':'Testez les 3 niveaux d’ambition (50 % / 100 % / 150 %) pour sécuriser la majorité.'
   }
  }
 }

 // 2. Niveau d'axe : axis-<i>-<l>
 if(key.startsWith('axis-')){
  const [,ai,li]=key.split('-').map(Number)
  const h=axisHelp[ai]?.[li]
  if(h)return {
   key,title:axes[ai].join(' / ')+' · '+axisLabels[ai][li],
   short:h.sense,
   whereNow:s?`Votre parti est actuellement positionné sur « ${axisLabel(ai,s.parties[s.me].x[ai])} » (image perçue : « ${axisLabel(ai,s.parties[s.me].image?.[ai]??s.parties[s.me].x[ai])} »).`:h.sense,
   howToAct:'Pour déplacer votre image perçue, intervenez dans Studio Médias ; pour modifier votre ligne officielle, convoquez un Congrès (1 PA) dans Carrière → Mon parti.',
   links:[{label:'Mon parti & Congrès →',action:'page carriere 0'}],
   horizon:'Structurel · effet immédiat sur alliances & votes',
   example:'Exemple concret : '+h.example,
   pros:[h.pro],
   cons:[h.risk],
   outcomes:'Cette position oriente vos électeurs naturels, les calculs d’utilité sur toutes les lois et votre proximité avec les 8 autres partis.',
   reactors:'Les partis proches sur cet axe facilitent vos coalitions ; les formations opposées durcissent leurs lignes rouges.',
   tip:'Les positions extrêmes (−3 ou +3) renforcent la mobilisation militante mais restent toujours soumises aux seuils constitutionnels (51 et 67 voix).'
  }
 }

 // 3. Notions clés, traits, gouvernance et échéances
 const titleMap={
  deadline_leg:'Élections législatives',deadline_pres:'Élection présidentielle',deadline_budget:'Vote du budget annuel (PLF)',
  tresorerie:'Trésorerie du parti vs Budget de l’État',studio_format:'Formats du Studio Médias',studio_ecart:'Écart avec votre ligne officielle',
  traites:'Traités bilatéraux',amendement:'Atelier d’amendements',remaniement:'Remaniement ministériel',
  corps_intermediaires:'Corps intermédiaires & Société civile',opposition:'Stratégie en opposition',
  trait_stratege:'Trait · Sens stratégique',trait_pragmatisme:'Trait · Pragmatisme',trait_fermete:'Trait · Fermeté de cap',trait_proximite:'Trait · Ancrage terrain',
  envergure:'Envergure politique (5 niveaux)',guide_gagner:'Comment jouer et gagner à République ?'
 }
 const base=HELP[key]||{
  title:titleMap[key]||'Conseil stratégique',
  short:DEEP_SHEETS[key]?.howToAct||DEEP_SHEETS[key]?.outcomes||'Explication contextuelle de la règle.',
  detail:''
 }
 const deep=DEEP_SHEETS[key]||{
  horizon:'Continu',
  howToAct:'Consultez les indicateurs correspondants et engagez vos PA sur les leviers prioritaires.',
  links:[],
  pros:['Permet d’éclairer votre décision avant d’engager vos points d’action.'],
  cons:['Un choix mal séquencé peut réduire vos marges de manœuvre au trimestre suivant.'],
  outcomes:base.detail||base.short,
  reactors:'Votre majorité, vos adversaires parlementaires et l’opinion publique d’Astrée.',
  tip:'Comparez toujours les effets immédiats et les conséquences à moyen terme avant de valider.'
 }
 const whereNow=computeWhereNow(s,key)
 return {key,title:base.title,short:base.short,detail:base.detail,whereNow,example:whereNow,...deep}
}

// Aperçu d'impact compact avant action (coût PA/budget, flèches ▲/▼, risque)
function impactPreview(spec={}){
 const tags=[]
 if(spec.ap!==undefined)tags.push(`<span class="impTag impCost">${spec.ap}\u00a0PA</span>`)
 if(spec.money)tags.push(`<span class="impTag impCost">${esc(spec.money)}</span>`)
 if(spec.up)for(const u of spec.up)tags.push(`<span class="impTag impUp">▲ ${esc(u)}</span>`)
 if(spec.down)for(const d of spec.down)tags.push(`<span class="impTag impDown">▼ ${esc(d)}</span>`)
 if(spec.risk)tags.push(`<span class="impTag impRisk">⚠ ${esc(spec.risk)}</span>`)
 return tags.length?`<div class="impactRow" aria-label="Aperçu d’impact">${tags.join('')}</div>`:''
}
