// Identifiants séparés : régions (6), groupes sociaux (6), et partis dynamiques (9 au départ + fondations).
const REGION_IDS=[0,1,2,3,4,5], GROUP_IDS=[0,1,2,3,4,5]
const partyIds=s=>s.parties.map(p=>p.id)
const seatedIds=s=>s.parties.filter(p=>p.seats>0).map(p=>p.id)
const hasGroup=p=>p.seats>=5
const partyStatus=p=>p.seats>=5?'Groupe parlementaire':p.seats>0?'Non-inscrits ('+p.seats+' élu'+(p.seats>1?'s':'')+')':'Hors Assemblée (0 siège)'
const sum=a=>a.reduce((x,y)=>x+y,0), limit=(n,min=0,max=100)=>Math.min(max,Math.max(min,n)), round=n=>Math.round(n*1e8)/1e8
const clone=o=>JSON.parse(JSON.stringify(o)), int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const unique=a=>new Set(a).size===a.length, by=(a,fn)=>[...a].sort((x,y)=>fn(y)-fn(x)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const normText=t=>String(t??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s-]/g,' ').replace(/\s+/g,' ').trim()
const esc=x=>String(x??'').replace(/[<>"'&]/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
function check(ok,msg='Commande non valide'){if(!ok)throw Error(msg)}
function seededRng(seed){
 let state=(seed>>>0)||1
 return ()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;let t=Math.imul(state^(state>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return ((t^(t>>>16))>>>0)/4294967296}
}
function random(s,k='world'){let t=s.rng[k]=(Math.imul(1664525,s.rng[k])+1013904223)>>>0;t=Math.imul(t^(t>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return ((t^(t>>>16))>>>0)/4294967296}
const noise=(s,k)=>(random(s,k)-.5)*2
// Formateur français UNIQUE : espaces insécables des milliers, virgule décimale, vrai signe moins (−)
function fmt(n,d=1){
 const num=Number(n)
 if(!Number.isFinite(num))return '0'
 const eps=Math.pow(10,-d)/2
 const neg=num<0&&Math.abs(num)>=eps
 const fixed=Math.abs(num)<eps?(0).toFixed(d):Math.abs(num).toFixed(d)
 const [intPart,decPart]=fixed.split('.')
 const spaced=intPart.replace(/\B(?=(\d{3})+(?!\d))/g,'\u00a0')
 return (neg?'−':'')+spaced+(decPart!==undefined?','+decPart:'')
}
const signed=(n,d=1)=>{
 const v=Number(n),eps=Math.pow(10,-d)/2
 if(!Number.isFinite(v)||Math.abs(v)<eps)return fmt(0,d)
 return (v>0?'+':'')+fmt(v,d)
}
const fmtInt=n=>fmt(Math.round(Number(n)||0),0)
const fmtBudgetImpact=cost=>{
 const v=Number(cost)||0
 if(Math.abs(v)<.005)return '0,0\u00a0Md\u00a0C'
 return v>0?'−'+fmt(v,1)+'\u00a0Md\u00a0C de coût':'+'+fmt(Math.abs(v),1)+'\u00a0Md\u00a0C de recettes'
}
const date=t=>'T'+(t%4+1)+' '+(2027+Math.floor(t/4))
const SEASONS=[
 {code:'T1',name:'Vœux & session d’hiver',short:'Session d’hiver'},
 {code:'T2',name:'Bilan social & sommets',short:'Sommets & social'},
 {code:'T3',name:'Préparation PLF & rentrée',short:'Rentrée & PLF'},
 {code:'T4',name:'Budget, congrès & grands scrutins',short:'Budget & scrutins'}
]
const quarterSeason=t=>SEASONS[((t%4)+4)%4]

// Source de vérité UNIQUE pour le rôle du joueur (jamais « Chef de l’État » à 13 sièges en Consultations)
function getPlayerRoleKey(s){
 if(!s||!s.parties?.[s.me])return 'out'
 const p=s.parties[s.me]
 if(p.seats===0)return 'out'
 if(s.phase==='formation'){
  const maxSeats=Math.max(...s.parties.map(q=>q.seats))
  if(p.seats>=25||(p.seats>=18&&p.seats===maxSeats))return 'formateur'
  return p.seats>=5?'chef_groupe':'noninscrit'
 }
 if(s.president===s.me&&s.t>s.start)return 'president'
 if(s.gov?.pm===s.me)return 'pm'
 if(s.gov&&s.gov.members.includes(s.me))return 'gov'
 if(p.seats>=5){
  const opp=s.parties.filter(q=>q.seats>0&&(!s.gov||(!s.gov.members.includes(q.id)&&!s.gov.outside.includes(q.id))))
  const topOpp=opp.length?Math.max(...opp.map(q=>q.seats)):0
  return s.gov&&p.seats===topOpp&&p.seats>=10?'chef_opp':'chef_groupe'
 }
 return 'noninscrit'
}
function getPlayerTitle(s){
 return ({
  president:'Président de la République',
  pm:'Premier ministre',
  gov:'Ministre de coalition',
  formateur:'Chef de la majorité (formateur)',
  chef_opp:'Chef de l’opposition',
  chef_groupe:'Chef de file parlementaire',
  noninscrit:'Député non-inscrit',
  out:'Hors Assemblée'
 })[getPlayerRoleKey(s)]||'Chef de file parlementaire'
}
function atypicalProfileNote(originId,x){
 if(!originId||!Array.isArray(x))return null
 if(originId==='syndicat'&&x[0]>=1)return {badge:'Profil atypique',text:'Un ancien responsable syndical portant une ligne pro-marché : la presse et les syndicats commentent vivement ce parcours hybride.'}
 if(originId==='entrepreneur'&&x[0]<=-2)return {badge:'Profil atypique',text:'Un dirigeant de PME converti à une redistribution forte : un profil singulier qui intrigue les éditorialistes.'}
 if(originId==='associatif'&&x[1]>=2)return {badge:'Profil atypique',text:'Issu du milieu associatif tout en prônant la fermeté sécuritaire : une synthèse inattendue sur L’Agora.'}
 if(originId==='haut_fonc'&&x[4]<=-2)return {badge:'Profil atypique',text:'Un haut fonctionnaire champion de la démocratie participative : votre style détonne à Val-Royal.'}
 if(originId==='maire'&&x[4]>=2)return {badge:'Profil atypique',text:'Ancien maire défendant un exécutif très centralisé : vos anciens pairs élus locaux vous attendent au tournant.'}
 if(originId==='universitaire'&&x[2]>=2)return {badge:'Profil atypique',text:'Économiste universitaire privilégiant les coûts immédiats sur la transition : vos confrères débattent vivement de vos choix.'}
 return null
}

// Formats et difficultés à identifiants stables
const modes=['Initiation','Express','Mandat','Carrière','Percée']
const modeMeta=[
 {id:0,name:'Initiation',desc:'Un premier trimestre accompagné pour comprendre majorité, vote et budget. Le guide peut être quitté à tout moment sans perdre votre progression.',objective:'Former ou situer votre camp, voter un texte et clore un premier trimestre.',role:'Selon le parti choisi',length:'16 trimestres (guide sur les premiers tours)',endCondition:'Bilan législatif après 16 trimestres, poursuite libre en carrière.'},
 {id:1,name:'Express',desc:'Six trimestres avec un gouvernement déjà installé jusqu’aux législatives.',objective:'Obtenir un résultat lisible avant un scrutin rapproché.',role:'Majorité ou opposition déjà installée',length:'6 trimestres',endCondition:'Scrutin législatif au bout de 6 trimestres et bilan complet.'},
 {id:2,name:'Mandat',desc:'Une législature complète puis bilan détaillé, avec possibilité de poursuivre en carrière.',objective:'Conduire vos priorités, tenir vos engagements et remporter le mandat.',role:'Consultations d’ouverture ou cabinet en place',length:'16 trimestres (6 en contexte anticipé)',endCondition:'Législatives de fin de mandat, Livre d’Histoire et poursuite libre.'},
 {id:3,name:'Carrière',desc:'Succession ouverte de gouvernements, de présidentielles et de législatures sans date de fin.',objective:'Construire une trajectoire durable à travers plusieurs alternances.',role:'Libre (majorité, opposition ou présidence)',length:'Illimitée',endCondition:'Aucune limite : vous arrêtez ou exportez quand vous le souhaitez.'},
 {id:4,name:'Percée',desc:'Fondez un mouvement hors de l’Assemblée avec 0 siège et une implantation régionale.',objective:'Franchir le seuil national de 4\u00a0% et faire élire vos premiers députés.',role:'Fondateur hors Assemblée (0 siège)',length:'12 trimestres avant les législatives',endCondition:'Verdict législatif au bout de 12 trimestres (victoire locale reconnue même sans siège).'}
]

const DIFF_KEYS=['decouverte','standard','difficile','expert']
const DIFFS={
 decouverte:{id:'decouverte',idx:0,name:'Découverte',desc:'Conjoncture apaisée, compromis plus accessibles, sondages précis (±\u00a01,5\u00a0pt) et adversaires moins opportunistes.',contrast:'Par rapport à Standard : inflation plus basse (−1,1\u00a0pt), partenaires plus conciliants et marge de sondage réduite à ±\u00a01,5\u00a0pt.',infl:-1.1,unemp:-.45,growth:.35,tension:-4,conf:4,dealShift:3.4,aiNoise:3.8,pollNoise:.068,pollErr:1.5},
 standard:{id:'standard',idx:1,name:'Standard',desc:'Équilibre de référence : toutes les règles institutionnelles actives et adversaires cohérents.',contrast:'Référence équilibrée : marge de sondage de ±\u00a02,5\u00a0pts, mêmes 3 points d’action (PA) et 6\u00a0M\u00a0C de plafond pour chaque parti.',infl:0,unemp:0,growth:0,tension:0,conf:0,dealShift:0,aiNoise:1.8,pollNoise:.10,pollErr:2.5},
 difficile:{id:'difficile',idx:2,name:'Difficile',desc:'Pressions économiques accrues, partenaires plus exigeants et sondages plus incertains (±\u00a03,2\u00a0pts).',contrast:'Par rapport à Standard : conjoncture plus tendue (+0,65\u00a0pt d’inflation), exigences de coalition durcies et sondages moins précis (±\u00a03,2\u00a0pts).',infl:.65,unemp:.28,growth:-.2,tension:2.5,conf:-2.5,dealShift:-1.9,aiNoise:1.15,pollNoise:.125,pollErr:3.2},
 expert:{id:'expert',idx:3,name:'Expert',desc:'Contexte initial tendu, compromis serrés, incertitude forte (±\u00a04,0\u00a0pts) et adversaires très réactifs à ressources égales.',contrast:'Par rapport à Difficile : crise plus marquée dès l’ouverture, partenaires intransigeants sur leurs lignes rouges et sondages à ±\u00a04,0\u00a0pts.',infl:1.15,unemp:.48,growth:-.35,tension:4.5,conf:-4.5,dealShift:-3.5,aiNoise:.65,pollNoise:.145,pollErr:4.0}
}
const levels=DIFF_KEYS.map(k=>DIFFS[k].name)
function diffKey(d){
 if(typeof d==='string'&&Object.hasOwn(DIFFS,d))return d
 if(int(d,0,3))return DIFF_KEYS[d]
 return 'standard'
}
const diffSpec=s=>DIFFS[diffKey(s.diff)]

// Cinq axes à sept positions (−3 à +3) et aides détaillées sur chaque niveau
const axes=[['Solidarité','Marché'],['Libertés','Ordre'],['Transition','Coûts immédiats'],['Coopération','Souveraineté'],['Participation','Exécutif fort']]
const AXIS_LEVELS=[-3,-2,-1,0,1,2,3]
const axisLabels=[
 ['Solidarité extrême','Solidarité','Plutôt solidarité','Compromis','Plutôt marché','Marché','Marché extrême'],
 ['Libertés extrêmes','Libertés','Plutôt libertés','Compromis','Plutôt ordre','Ordre','Ordre extrême'],
 ['Transition extrême','Transition','Plutôt transition','Compromis','Plutôt coûts immédiats','Coûts immédiats','Coûts immédiats extrêmes'],
 ['Coopération extrême','Coopération','Plutôt coopération','Compromis','Plutôt souveraineté','Souveraineté','Souveraineté extrême'],
 ['Participation extrême','Participation','Plutôt participation','Compromis','Plutôt exécutif','Exécutif fort','Exécutif extrême']
]
const axisLabel=(axisIdx,val)=>axisLabels[axisIdx][limit(Math.round(val),-3,3)+3]

const axisHelp=[
 // 0 · Solidarité / Marché
 [
  {sense:'Intervention publique maximale et redistribution universelle.',pro:'Forte adhésion des ménages modestes et services publics très défendus.',risk:'Rejet des aides trop ciblées, tensions sur la dette et la confiance patronale.',example:'Défendre un dividende universel financé par les hauts revenus et refuser toute coupe budgétaire.'},
  {sense:'Priorité marquée aux services publics, aux salaires et à la fiscalité progressive.',pro:'Protection efficace contre la précarité et stabilité sociale.',risk:'Déficit plus sensible en cas de ralentissement et coalitions restreintes à droite.',example:'Augmenter les postes hospitaliers et plafonner les niches fiscales.'},
  {sense:'Réformisme social attaché aux services publics mais ouvert au compromis budgétaire.',pro:'Large capacité d’alliance au centre et à gauche.',risk:'Peut décevoir les électeurs les plus exigeants sur la redistribution.',example:'Chèque ciblé financé partiellement par contribution.'},
  {sense:'Équilibre entre filet social, maîtrise des comptes et initiative privée.',pro:'Souplesse de coalition et faible risque de blocage budgétaire.',risk:'Identité parfois jugée floue lors des crises aiguës.',example:'Budget équilibré combinant soutien ponctuel et aides aux PME.'},
  {sense:'Soutien à l’activité des entreprises et prudence sur les dépenses publiques.',pro:'Confiance économique renforcée et modération fiscale.',risk:'Exposition aux critiques si les services publics se dégradent.',example:'Allègement sur les bénéfices réinvestis et garantie locative privée.'},
  {sense:'Priorité à la compétitivité, à la baisse des prélèvements et à la maîtrise de la dette.',pro:'Redressement budgétaire et attrait auprès des cadres et indépendants.',risk:'Tension sociale accrue en période d’inflation ou de chômage.',example:'Budget de maîtrise des dépenses et baisse de TVA plutôt que subvention.'},
  {sense:'Dérégulation poussée, retrait maximal de la dépense publique et refus des surtaxes.',pro:'Base libérale très mobilisée et crédibilité forte auprès des créanciers.',risk:'Érosion rapide des services publics et coalitions impossibles avec la gauche.',example:'Couper les dépenses primaires et rejeter toute contribution fiscale supplémentaire.'}
 ],
 // 1 · Libertés / Ordre
 [
  {sense:'Protection absolue des droits civiques, du droit de manifester et de l’encadrement policier.',pro:'Confiance institutionnelle et mobilisation forte des étudiants et milieux associatifs.',risk:'Vulnérabilité aux critiques lors des tensions de rue ou d’insécurité.',example:'Refuser les contrôles préventifs et privilégier la médiation civile.'},
  {sense:'Défense affirmée des libertés publiques et des garanties judiciaires.',pro:'Respect élevé de l’État de droit et apaisement des conflits sociaux.',risk:'Alliances difficiles avec les partis mettant l’ordre au premier plan.',example:'Déployer des médiateurs de quartier et ouvrir le contrôle des marchés.'},
  {sense:'Équilibre en faveur des droits individuels tout en maintenant un cadre judiciaire.',pro:'Position rassembleuse et peu conflictuelle devant la Cour.',risk:'Jugée insuffisamment ferme par une partie de l’électorat âgé.',example:'Audiences de proximité et encadrement des garanties locatives.'},
  {sense:'Compromis pragmatique entre sécurité quotidienne et garanties juridiques.',pro:'Limite les lignes rouges avec la plupart des groupes parlementaires.',risk:'Moins de rendement militant sur les sujets de société.',example:'Combiner justice de proximité et enquêtes financières.'},
  {sense:'Priorité à l’autorité publique et au respect strict des règles.',pro:'Répond aux attentes d’ordre et de stabilité des retraités et classes moyennes.',risk:'Sensibilité accrue aux débats sur la proportionnalité des contrôles.',example:'Renforcer les unités d’enquête et les effectifs judiciaires.'},
  {sense:'Ligne sécuritaire affirmée sur l’espace public et les frontières.',pro:'Forte identification auprès des électeurs inquiets des troubles.',risk:'Risque d’atteinte aux libertés et de censure constitutionnelle sur les mesures extrêmes.',example:'Étendre les contrôles préventifs et durcir le contrôle aux frontières.'},
  {sense:'Priorité maximale à l’ordre public et à la fermeté, dans la limite de la Constitution.',pro:'Mobilisation intense de l’électorat conservateur et sécuritaire.',risk:'Chute des libertés publiques, blocages de la Cour sans garde-fous et forte polarisation.',example:'Demander des contrôles maximaux (exigeant toujours un contrôle constitutionnel indépendant).'}
 ],
 // 2 · Transition / Coûts immédiats
 [
  {sense:'Priorité absolue au climat, à la sobriété et à la sortie accélérée des fossiles.',pro:'Gains durables de capacité énergétique et fort soutien écologiste.',risk:'Coûts d’investissement lourds, délais longs et tension sur les prix à court terme.',example:'Lancer simultanément rénovation thermique, rail, solaire et contribution carbone.'},
  {sense:'Investissements soutenus dans la transition énergétique et les transports collectifs.',pro:'Réduit la dépendance au gaz du Lydor sur le moyen terme.',risk:'Mobilise fortement la capacité de chantier limitée du pays.',example:'Prioriser le rail du quotidien et les interconnexions électriques.'},
  {sense:'Transition progressive accompagnée de compensations pour les ménages.',pro:'Acceptable par des coalitions larges tout en préparant l’avenir.',risk:'Résultats énergétiques plus lents en cas de choc gazier.',example:'Rénovation thermique ciblée et cars ruraux.'},
  {sense:'Arbitrage au cas par cas entre investissements verts et protection du pouvoir d’achat.',pro:'Évite les ruptures brutales avec les bassins industriels.',risk:'Peut laisser s’accumuler le retard énergétique.',example:'Échelonner un chantier ferroviaire tout en soutenant les factures d’hiver.'},
  {sense:'Attention prioritaire au coût immédiat pour les ménages et les entreprises.',pro:'Protège le pouvoir d’achat et la compétitivité industrielle à court terme.',risk:'Prolonge la vulnérabilité aux chocs énergétiques.',example:'Tarif social de l’énergie et entretien des routes existantes.'},
  {sense:'Refus des taxes écologiques et défense des activités existantes et des prix bas.',pro:'Populaire dans les territoires dépendants de la voiture et de l’industrie lourde.',risk:'Dégrade l’indice énergétique et expose aux crises d’approvisionnement.',example:'Prolonger les contrats gaziers et rejeter la contribution carbone.'},
  {sense:'Suspension de toute contrainte écologique au profit du coût immédiat minimal.',pro:'Réduit les frictions sur le prix courant et rassemble les électeurs anti-taxe.',risk:'Pénuries énergétiques probables, tensions environnementales et isolement face aux verts.',example:'Prioriser systématiquement les usines et les prix immédiats sur tout chantier vert.'}
 ],
 // 3 · Coopération / Souveraineté
 [
  {sense:'Intégration commerciale, scientifique et frontalière poussée avec les voisins.',pro:'Stimule les échanges, les ports et l’attractivité universitaire.',risk:'Expose l’industrie locale à la concurrence et aux ruptures externes.',example:'Signer un accord douanier ambitieux avec le Lydor et ouvrir les visas.'},
  {sense:'Partenariats extérieurs actifs et diversification internationale.',pro:'Soutient la croissance, la recherche et la sécurité d’approvisionnement.',risk:'Critiques souverainistes lors des restructurations industrielles.',example:'Terminaux d’importation diversifiés et missions commerciales.'},
  {sense:'Ouverture encadrée privilégiant la coopération régionale.',pro:'Équilibre commerce extérieur et défense des filières.',risk:'Peut sembler timide lors d’un différend douanier.',example:'Médiation commerciale avec le Lydor et accueil universitaire.'},
  {sense:'Pragmatisme sur les échanges et la politique frontalière.',pro:'Compatible avec presque toutes les coalitions.',risk:'Exige de justifier chaque dossier extérieur au cas par cas.',example:'Négocier au coup par coup selon les secteurs exposés.'},
  {sense:'Préférence pour la production locale et la réindustrialisation.',pro:'Protège les PME, l’agriculture et les bassins industriels.',risk:'Ralentit les échanges extérieurs et peut renchérir certains biens.',example:'Marchés publics de proximité et contrats de reconversion industrielle.'},
  {sense:'Souveraineté économique et contrôle strict des flux commerciaux et frontaliers.',pro:'Forte légitimité dans les zones industrielles et rurales fragilisées.',risk:'Tensions avec les voisins (Lydor, Maréa) et perte de débouchés export.',example:'Constituer une réserve stratégique nationale et rejeter les accords douaniers.'},
  {sense:'Protectionnisme maximal et fermeture stricte des frontières dans le cadre légal.',pro:'Mobilisation forte sur la souveraineté et la protection territoriale.',risk:'Recul des échanges, pénuries de main-d’œuvre dans les métiers en tension et frictions frontalières.',example:'Réserve nationale à 150 %, blocage des traités et fermeture maximale des frontières.'}
 ],
 // 4 · Participation / Exécutif fort (préférence politique ; les pouvoirs restent ceux de la fonction)
 [
  {sense:'Faire trancher les grands projets par les habitants dès que les institutions le permettent.',pro:'L’accord local peut durer et réduit les recours après lancement.',risk:'Les consultations prennent du temps et un refus peut bloquer le projet.',example:'Tracé d’une voie ferrée : le ministère propose plusieurs tracés, les habitants et communes traversées votent le tracé retenu, l’Assemblée reste seule compétente pour voter les crédits ; si le délai expire sans accord local, le chantier est suspendu jusqu’au cycle suivant.'},
  {sense:'Associer habitants et élus locaux à la rédaction avant le vote.',pro:'On repère tôt les problèmes de terrain et on stabilise les coalitions.',risk:'Il faut accepter de réviser la proposition initiale.',example:'Tracé d’une voie ferrée : le cabinet prépare un avant-projet, les maires et riverains amendent les emprises, l’Assemblée vote les crédits définitifs ; à échéance, un tracé amendé est soumis au vote.'},
  {sense:'Consulter les groupes concernés avant de décider.',pro:'On peut corriger une erreur ciblée tout en gardant un calendrier maîtrisé.',risk:'Les acteurs absents de la table peuvent se sentir oubliés.',example:'Tracé d’une voie ferrée : l’État ouvre une concertation avec les collectivités et exploitants, ajuste deux tronçons puis fait voter les crédits par l’Assemblée.'},
  {sense:'Faire négocier les élus puis rendre un arbitrage public.',pro:'Plusieurs camps peuvent se reconnaître dans le texte final.',risk:'L’accord peut diluer la promesse initiale.',example:'Tracé d’une voie ferrée : les groupes parlementaires et les régions négocient une variante commune ; l’exécutif arbitre et l’Assemblée vote le financement.'},
  {sense:'Le gouvernement fixe le cap et consulte uniquement sur les modalités.',pro:'Le calendrier reste lisible et l’agenda parlementaire avance.',risk:'Les partenaires ont moins de latitude sur le fond.',example:'Tracé d’une voie ferrée : le gouvernement arrête le tracé principal, consulte les maires sur les gares et les compensations, puis demande le vote des crédits à l’Assemblée.'},
  {sense:'Concentrer la conduite du projet au cabinet pour trancher vite.',pro:'Une urgence ou un chantier en retard peut être traité rapidement.',risk:'Les erreurs du cabinet engagent directement sa crédibilité.',example:'Tracé d’une voie ferrée : le ministère fixe le tracé et le calendrier sans consultation élargie et soumet un texte serré à sa majorité pour les crédits.'},
  {sense:'Utiliser au maximum les pouvoirs légaux de l’exécutif.',pro:'La chaîne de décision est courte et la ligne de commandement lisible.',risk:'Contestations, contrôles constitutionnels et ruptures de coalition deviennent plus probables.',example:'Tracé d’une voie ferrée : l’exécutif dépose un tracé unique sans consultation préalable et exige la discipline majoritaire ; l’Assemblée doit toujours voter les crédits (51 présents) et la Cour peut censurer tout excès ; si le délai expire, le projet tombe faute de vote.'}
 ]
]

const ministries=['Premier ministre','Finances','Affaires sociales','Développement et Transition','Intérieur et Justice']

// Six régions enrichies : villes, bassins, infrastructures, indicateurs de base et géométrie stable
const REGION_DATA=[
 {id:0,name:'Grand-Val',short:'Grand-Val',weight:24,summary:'Capitale, services, universités, loyers tendus',stronghold:[0,3],housingNeed:1.3,wealth:1.25,energyDep:0,
  cities:[{name:'Val-Royal',role:'Capitale · services & institutions',x:294,y:194,pop:3.4},{name:'Sainte-Claire',role:'Pôle universitaire & recherche',x:224,y:252,pop:1.1}],
  infra:'Nœud ferroviaire central · Campus Val-Royal · Hôpitaux universitaires',
  poverty:12.4,care:74,housingTension:82,env:'Îlots de chaleur urbains et mobilité pendulaire',envScore:58,companyId:'gvml',
  labelPos:[286,232]},
 {id:1,name:'Bassin du Nord',short:'Nord',weight:19,summary:'Sidérurgie, rail, reconversion industrielle et énergie',stronghold:[1,6],housingNeed:1.6,wealth:.9,energyDep:2,
  cities:[{name:'Bréval',role:'Aciéries & matériel ferroviaire',x:204,y:76,pop:1.4},{name:'Charlerive',role:'Chimie, fret fluvial & logistique',x:308,y:96,pop:0.95}],
  infra:'Aciéries FerroNord · Corridor fret Nord-Capitale · Centrale thermique',
  poverty:19.8,care:56,housingTension:54,env:'Décarbonation sidérurgique et friches industrielles',envScore:42,companyId:'ferronord',
  labelPos:[256,124]},
 {id:2,name:'Côte d’Azurine',short:'Azurine',weight:17,summary:'Grands ports, tourisme, terminal gazier et littoral',stronghold:[2,8],housingNeed:1.1,wealth:1.18,energyDep:1,
  cities:[{name:'Port-Azurine',role:'Grand port maritime & terminal gazier',x:268,y:374,pop:1.5},{name:'Sable-d’Or',role:'Tourisme & emplois saisonniers',x:372,y:362,pop:0.65}],
  infra:'Port maritime d’Azurine · Terminal méthanier · Estuaire vulnérable aux crues',
  poverty:15.1,care:63,housingTension:76,env:'Crues de l’estuaire et pression littorale',envScore:48,companyId:'cpa',
  labelPos:[312,326]},
 {id:3,name:'Plaines centrales',short:'Plaines',weight:15,summary:'Céréales, agroalimentaire, mobilités rurales et eau',stronghold:[7,5],housingNeed:.9,wealth:.86,energyDep:1,
  cities:[{name:'Montclair',role:'Coopératives céréalières & marché',x:126,y:212,pop:0.75},{name:'Villedieu',role:'Carrefour routier & PME rurales',x:148,y:324,pop:0.55}],
  infra:'Canaux d’irrigation des Plaines · Réseau de cars ruraux · Silos agricoles',
  poverty:17.2,care:51,housingTension:44,env:'Stress hydrique estival et partage des canaux',envScore:50,companyId:'agrival',
  labelPos:[136,268]},
 {id:4,name:'Hautes-Terres',short:'Hautes-Terres',weight:14,summary:'Santé rurale, forêts, vieillissement et désenclavement',stronghold:[4,7],housingNeed:1.0,wealth:.78,energyDep:1,
  cities:[{name:'Rochefort-Haut',role:'Centre hospitalier & administration',x:418,y:108,pop:0.52},{name:'Belval',role:'Massif forestier & bois d’œuvre',x:476,y:198,pop:0.34}],
  infra:'Hôpitaux Réunis · Massif boisé de Belval · Déploiement fibre',
  poverty:18.6,care:41,housingTension:39,env:'Protection du massif boisé et désertification médicale',envScore:74,companyId:'hrht',
  labelPos:[436,154]},
 {id:5,name:'Val des Sources',short:'Sources',weight:11,summary:'Recherche, batteries, PME industrielles et interconnexions',stronghold:[2,3],housingNeed:1.35,wealth:1.08,energyDep:1,
  cities:[{name:'Fontaine-les-Arts',role:'Campus batteries & PME tech',x:448,y:322,pop:0.82},{name:'Cernay',role:'Hydroélectricité & sous-traitance',x:508,y:250,pop:0.46}],
  infra:'Laboratoire des Sources · Lignes haute tension · Campus innovation',
  poverty:11.8,care:66,housingTension:68,env:'Transition industrielle propre et foncier en croissance',envScore:69,companyId:'voltsources',
  labelPos:[452,276]}
]
// Compatibilité ascendante avec l'ancien format tableau pour les calculs rapides
const regions=REGION_DATA.map(r=>[r.name,r.weight,r.summary,r.stronghold[0],r.housingNeed,r.wealth,r.energyDep])

const groups=['Travailleurs modestes','Classes moyennes','Indépendants et cadres','Retraités','Étudiants et inactifs','En recherche d’emploi']

// Neuf formations politiques distinctes (6 historiques avec couleurs exactes + 3 nouvelles formations)
const profiles=[
 ['BC','Bloc citoyen','Centre gauche','#2965a4','solid','Camille Delmas','Services publics et compromis','Solidaires / gestionnaires',[-1,-1,0,-1,-1],[0,3,7],[8,5,5,8,7,6],0,
  'Salariés publics, classes moyennes urbaines','AP, EC, UC, LT','Austérité brutale ou fermeture frontalière',
  'Pivot réformiste au centre gauche : facile à faire entrer en coalition, mais exposé dès que la gauche et le centre se divisent sur le budget.'],
 ['AP','Alliance progressiste','Gauche','#b84055','diag','Anis Rivière','Salaires et redistribution','Syndicalistes / réformistes',[-2,-1,-1,0,-1],[0,2,3],[5,7,4,6,6,7],0,
  'Travailleurs modestes, syndicats industriels','BC, EC, FR','Coupes dans la protection sociale ou ciblage trop étroit',
  'Fort dans le Bassin du Nord et sur les salaires : soutient les aides larges mais refuse tout financement qui réduit les hôpitaux ou les services.'],
 ['EC','Écologie commune','Gauche écologiste','#22816b','dots','Maëlle Varenne','Climat, logement et rail','Climat / participation',[-1,-2,-3,-2,-2],[6,5,7],[5,5,5,7,9,5],4,
  'Étudiants, urbains qualifiés, Val des Sources','BC, AP, FR, parfois UC sur l’innovation','Abandon des chantiers verts ou contrôles sécuritaires',
  'Priorité absolue au climat et à la concertation : accepte les coalitions réformistes mais rompt vite sur les projets fossiles ou sécuritaires.'],
 ['UC','Union du centre','Centre libéral','#c58921','horiz','Émile Arnaud','Finances et coopération','Fédéralistes / indépendants',[1,-1,0,-2,0],[1,10,11],[9,6,8,7,6,8],2,
  'Cadres, milieux économiques, Grand-Val','BC, PC, LT','Dérapage budgétaire non financé ou protectionnisme',
  'Souvent indispensable aux majorités, votre groupe se divise dès que la dépense publique augmente sans financement garanti.'],
 ['PC','Pacte conservateur','Droite','#654d87','cross','Inès Beaumont','Entreprises, sécurité et rigueur','Libéraux / territoires',[2,2,1,1,1],[9,8,1],[6,8,8,5,5,8],2,
  'Chefs d’entreprise, retraités, Hautes-Terres','UC, LT, MP','Hausses d’impôts sur le capital ou laxisme sécuritaire',
  'Droite budgétaire attachée aux PME et à la fermeté judiciaire : gouverne avec le centre ou les territoires mais bloque toute hausse fiscale nouvelle.'],
 ['MP','Mouvement populaire','Droite souverainiste','#aa5128','vert','Victor Sorel','Territoires et souveraineté','Protection / rigueur',[0,2,2,2,2],[0,7,8],[5,9,6,5,5,6],3,
  'Territoires ruraux, retraités, salariés inquiets du coût de la vie','PC, VN, parfois LT sur les territoires','Taxes carburants et ouverture commerciale non réciproque',
  'Défend le pouvoir d’achat immédiat et les filières locales : s’oppose aux taxes écologiques comme aux accords commerciaux non réciproques.'],
 ['FR','Front ouvrier et solidaire','Extrême gauche','#8f1d38','grid','Nadia Khelifi','Rupture sociale et assemblées','Radicaux / syndicats de lutte',[-3,-2,-2,1,-3],[0,2,10],[3,7,2,6,4,9],0,
  'Travailleurs précaires, chômeurs, bassins ouvriers du Nord','AP, EC sur des textes sociaux','Libre-échange, austérité, contrôles policiers',
  'Opposition sociale très mobilisée : vote les mesures de redistribution forte mais refuse les compromis budgétaires et les traités commerciaux.'],
 ['LT','Ligue des territoires','Centre atypique · régionaliste','#2d7d8a','waves','Henri Delacroix','Communes, artisans et désenclavement','Maires ruraux / artisans',[0,1,1,1,-2],[7,3,8],[8,5,6,7,7,6],1,
  'Classes moyennes rurales, artisans, élus des Plaines et Hautes-Terres','BC, UC, PC sur les contrats locaux','Centralisation excessive et taxes pesant sur les mobilités rurales',
  'Groupe charnière des maires et artisans : échange volontiers un soutien contre des crédits ruraux mais rejette toute décision trop centralisée.'],
 ['VN','Voix nationale','Extrême droite','#5a2e2e','chevron','Damien Roche','Frontières fermes et autorité','Identitaires / exécutif fort',[1,3,3,3,3],[9,12,11],[3,9,7,4,4,8],3,
  'Électeurs exigeant une fermeture migratoire, l’ordre strict et un exécutif fort','MP, parfois PC sur la sécurité','Ouverture migratoire, accords douaniers, conventions citoyennes',
  'Ligne souverainiste et sécuritaire marquée : difficile à intégrer en coalition large, soumise aux mêmes seuils de 51 et 67 voix.']
].map(([tag,name,orientation,color,pattern,leader,line,wings,x,goals,traits,base,electorate,alliesHint,redLines,atypical],id)=>({
 id,tag,name,orientation,color,pattern,leader,line,wings,x,goals,traits,base,electorate,alliesHint,redLines,atypical,distinctive:atypical
}))

const areas=['Pouvoir d’achat','Fiscalité','Emploi','Santé','Éducation','Logement','Énergie','Transports','Industrie','Justice','Institutions','Commerce','Migration et accueil']
const frames=['Équilibre','Priorité aux services','Maîtrise des dépenses']

// Trois scénarios historiques conservés (Scénario A = partie de référence avec BC à 32 sièges)
const scenarios=[
 ['Pouvoir d’achat sous pression','Les prix s’envolent. Les salariés du Bassin du Nord attendent une réponse, mais aucune liste ne peut gouverner seule. Ciblez les aides ou négociez une baisse durable des coûts.',[32,20,12,10,8,5,5,4,4],440,7.2,8.4,.8,4.25,12],
 ['Une majorité à bout de souffle','Deux promesses en retard et des partenaires au bord de la rupture. Réparez l’accord autour de l’hôpital ou préparez une alternance.',[25,19,11,14,10,6,5,5,5],475,4.9,9.3,.3,3.8,4],
 ['Le pari de la transformation','Un chantier mobilise déjà les équipes du Val des Sources. Séquencez le rail et l’énergie ou financez d’abord la formation.',[22,15,18,16,10,5,4,6,4],350,3.1,7.5,2.1,2.7,15]
]

// Grandes entreprises fictives récurrentes ancrées dans les 6 territoires
const COMPANIES=[
 {id:'ferronord',name:'Aciéries de Bréval (FerroNord SA)',short:'FerroNord · Bréval',region:1,city:'Bréval',sector:'Sidérurgie & matériel ferroviaire',jobs:4200,subcontractors:1800,ceo:'Marc Verneuil',
  constraint:'Prix du gaz industriel, carnet de commandes ferroviaires et concurrence lydorienne.',
  alternatives:['Maintien des 2 lignes via commande rail + contrat de reconversion','Sauvetage partiel (1 ligne) avec plan de formation','Fermeture des 2 lignes et redéploiement hors Bassin du Nord']},
 {id:'cpa',name:'Chantiers & Ports d’Azurine',short:'Ports d’Azurine',region:2,city:'Port-Azurine',sector:'Logistique maritime & méthaniers',jobs:6800,subcontractors:2400,ceo:'Claire Salvetti',
  constraint:'Crues de l’estuaire, cadences portuaires et diversification gazière.',
  alternatives:['Extension du terminal diversifié','Modernisation des quais anti-crues','Report des investissements portuaires']},
 {id:'agrival',name:'Coopérative des Plaines (AgriVal)',short:'AgriVal · Montclair',region:3,city:'Montclair',sector:'Céréales & agroalimentaire',jobs:5100,subcontractors:1900,ceo:'Paul Mercier',
  constraint:'Sécheresse estivale, partage des canaux et nomenclature douanière du Lydor.',
  alternatives:['Assurance récoltes + lots locaux','Conversion vers cultures sobres en eau','Compression des volumes exportés']},
 {id:'voltsources',name:'Sources Énergie & Batteries',short:'VoltSources',region:5,city:'Fontaine-les-Arts',sector:'Batteries recyclables & stockage',jobs:3400,subcontractors:1200,ceo:'Sonia Benali',
  constraint:'Accès aux ingénieurs, raccordement haute tension et choix d’implantation d’une nouvelle usine.',
  alternatives:['Implanter la nouvelle usine dans le Bassin du Nord (reconversion)','L’étendre au Val des Sources (synergie recherche)','La localiser dans les Plaines (foncier disponible)']},
 {id:'hrht',name:'Hôpitaux Réunis des Hautes-Terres',short:'HRHT · Rochefort',region:4,city:'Rochefort-Haut',sector:'Santé publique territoriale',jobs:2900,subcontractors:600,ceo:'Dr Hélène Carpentier',
  constraint:'Vacances de postes d’internes, gardes d’urgence et isolement routier.',
  alternatives:['Recrutement hospitalier + cabinets itinérants','Mutualisation intercommunale avec télémédecine','Fermeture nocturne de deux services d’urgences']},
 {id:'gvml',name:'Grand-Val Mobilité & Logement',short:'GVML · Val-Royal',region:0,city:'Val-Royal',sector:'Construction sociale & transports urbains',jobs:8500,subcontractors:3100,ceo:'Julien Moreau',
  constraint:'Coût du foncier, taux d’intérêt et saturation des lignes de banlieue.',
  alternatives:['Programme HLM près des gares','Réhabilitation du parc vacant','Gel des mises en chantier']}
]

// Quatre voisins fictifs discrets (nom, population, PIB, parti au pouvoir, orientation, état général)
const NEIGHBORS=[
 {id:'lydor',name:'République du Lydor',pop:28.4,gdp:460,party:'Alliance marchande',orientation:'Centre droit',relation:'Partenaire commercial majeur (gazoduc & équipements)',status:'coopération'},
 {id:'valmont',name:'Confédération de Valmont',pop:9.6,gdp:215,party:'Union civique',orientation:'Centre',relation:'Coopération frontalière, échanges universitaires et ferroviaires',status:'stable'},
 {id:'marea',name:'Royaume de Maréa',pop:41.2,gdp:540,party:'Parti du littoral',orientation:'Centre gauche',relation:'Échanges maritimes par Port-Azurine et accords de pêche',status:'coopération'},
 {id:'severie',name:'Union de Sévérie',pop:18.7,gdp:165,party:'Front souverain',orientation:'Droite nationale',relation:'Relations prudentes ; dossiers frontaliers et flux migratoires sensibles',status:'prudent'}
]

// Banque de 12 dilemmes concrets (2 par axe + 2 priorités transversales) pour le questionnaire pas à pas
const QUIZ_BANK=[
 {id:'q0',axis:0,title:'Désert médical communal et budget serré',prompt:'Trois communes des Hautes-Terres manquent de médecins alors que le déficit limite les marges. Quelle approche privilégiez-vous ?',
  options:[
   {label:'Créer des postes publics salariés financés par la solidarité nationale',delta:-2,area:3,explain:'Solidarité renforcée (−2 sur Solidarité / Marché) et priorité Santé.'},
   {label:'Verser des primes d’installation ciblées en négociant avec les maires',delta:0,area:3,explain:'Compromis budgétaire (0) et priorité Santé.'},
   {label:'Défiscaliser les cabinets privés et redéployer des crédits existants',delta:2,area:1,explain:'Orientation Marché (+2) et priorité Fiscalité.'}
  ]},
 {id:'q0b',axis:0,title:'Hausse des prix alimentaires et salaires',prompt:'L’inflation pèse sur les foyers modestes ; les PME craignent une hausse de leurs cotisations.',
  options:[
   {label:'Revaloriser les bas salaires et financer une aide par contribution des hauts revenus',delta:-2,area:0,explain:'Solidarité (−2) et priorité Pouvoir d’achat.'},
   {label:'Verser une aide temporaire ciblée et ouvrir des négociations de branche',delta:0,area:0,explain:'Compromis (0) et priorité Pouvoir d’achat.'},
   {label:'Alléger la fiscalité sur les entreprises pour soutenir l’emploi privé',delta:2,area:2,explain:'Marché (+2) et priorité Emploi.'}
  ]},
 {id:'q1',axis:1,title:'Cortèges tendus et contrôles de police',prompt:'Après plusieurs semaines de blocages dans les grandes villes, des élus réclament des moyens supplémentaires.',
  options:[
   {label:'Garantir le droit de manifester et déployer des médiateurs civils',delta:-2,area:10,explain:'Libertés affirmées (−2 sur Libertés / Ordre) et priorité Institutions.'},
   {label:'Encadrer les cortèges tout en maintenant un contrôle judiciaire strict',delta:0,area:9,explain:'Compromis (0) entre libertés et sécurité.'},
   {label:'Étendre les contrôles préventifs et renforcer les moyens d’ordre public',delta:2,area:9,explain:'Orientation Ordre (+2) et priorité Justice.'}
  ]},
 {id:'q1b',axis:1,title:'Vidéosurveillance dans les transports',prompt:'Une métropole propose de généraliser l’analyse vidéo automatisée dans les gares après plusieurs incidents.',
  options:[
   {label:'Refuser la surveillance automatisée et recruter des agents d’accueil en gare',delta:-2,area:10,explain:'Libertés (−2) et priorité Institutions.'},
   {label:'Autoriser un test limité sous contrôle d’une commission indépendante',delta:0,area:9,explain:'Compromis (0) et priorité Justice.'},
   {label:'Déployer le dispositif dans l’ensemble des grandes gares',delta:2,area:9,explain:'Ordre (+2) et priorité Justice.'}
  ]},
 {id:'q2',axis:2,title:'Fermeture d’une centrale et facture d’hiver',prompt:'La sortie d’une centrale thermique réduit les émissions mais renchérit l’électricité industrielle pendant trois ans.',
  options:[
   {label:'Accélérer la transition (isolation, solaire, rail) malgré le coût initial',delta:-2,area:6,explain:'Transition marquée (−2 sur Transition / Coûts immédiats) et priorité Énergie.'},
   {label:'Séquencer la fermeture au rythme des interconnexions et aides ciblées',delta:0,area:7,explain:'Compromis (0) et priorité Transports.'},
   {label:'Maintenir la centrale pour préserver les prix courants et les usines',delta:2,area:0,explain:'Priorité Coûts immédiats (+2) et Pouvoir d’achat.'}
  ]},
 {id:'q2b',axis:2,title:'Rénovation thermique des logements anciens',prompt:'Interdire la location des passoires thermiques réduirait les factures d’énergie mais inquiète les petits propriétaires.',
  options:[
   {label:'Maintenir le calendrier strict et financer massivement les travaux publics',delta:-2,area:5,explain:'Transition (−2) et priorité Logement.'},
   {label:'Assouplir les délais en liant l’obligation à des aides ciblées par revenu',delta:0,area:5,explain:'Compromis (0) et priorité Logement.'},
   {label:'Reporter l’interdiction pour ne pas bloquer le marché locatif',delta:2,area:5,explain:'Coûts immédiats (+2) et priorité Logement.'}
  ]},
 {id:'q3',axis:3,title:'Fournisseurs étrangers et réindustrialisation',prompt:'Le Lydor propose d’abaisser les droits de douane sur les équipements industriels en échange de l’ouverture de nos marchés publics.',
  options:[
   {label:'Signer l’accord pour dynamiser les échanges et baisser les prix',delta:-2,area:11,explain:'Coopération ouverte (−2 sur Coopération / Souveraineté) et priorité Commerce.'},
   {label:'Exiger des clauses de réciprocité environnementale et sociale',delta:0,area:8,explain:'Compromis (0) et priorité Industrie.'},
   {label:'Refuser l’accord et réserver les commandes critiques aux sites d’Astrée',delta:2,area:8,explain:'Souveraineté affirmée (+2) et priorité Industrie.'}
  ]},
 {id:'q3b',axis:3,title:'Métiers en tension et accueil frontalier',prompt:'Les hôpitaux et ports peinent à recruter tandis que les élus de l’Est demandent des règles plus claires.',
  options:[
   {label:'Ouvrir des visas métiers et partager les centres d’accueil avec les voisins',delta:-2,area:12,explain:'Coopération (−2) et priorité Migration et accueil.'},
   {label:'Conditionner les visas aux besoins régionaux avec un suivi par commune',delta:0,area:12,explain:'Compromis (0) et priorité Migration et accueil.'},
   {label:'Prioriser la formation interne et renforcer les contrôles frontaliers',delta:2,area:12,explain:'Souveraineté (+2) et priorité Migration et accueil.'}
  ]},
 {id:'q4',axis:4,title:'Tracé d’une nouvelle voie ferrée contesté',prompt:'Une nouvelle ligne reliant le Nord à la capitale suscite des recours de communes traversées.',
  options:[
   {label:'Faire trancher le tracé avec les habitants et maires avant le vote des crédits',delta:-2,area:10,explain:'Participation affirmée (−2 sur Participation / Exécutif fort).'},
   {label:'Ouvrir une concertation bornée dans le temps puis faire voter l’Assemblée',delta:0,area:7,explain:'Compromis institutionnel (0).'},
   {label:'Trancher rapidement au cabinet pour éviter les retards de chantier',delta:2,area:7,explain:'Exécutif fort (+2) privilégiant la rapidité.'}
  ]},
 {id:'q4b',axis:4,title:'Conflit au sein d’une majorité parlementaire',prompt:'Un partenaire menace de rejeter un texte important à dix jours du vote.',
  options:[
   {label:'Ouvrir une médiation transparente avec les groupes et amender le texte',delta:-2,area:10,explain:'Participation (−2) et recherche de légitimité partagée.'},
   {label:'Proposer une clause d’évaluation publique pour obtenir son abstention',delta:0,area:10,explain:'Compromis (0) entre ligne gouvernementale et partenaires.'},
   {label:'Maintenir le cap du cabinet et demander la discipline majoritaire',delta:2,area:10,explain:'Exécutif fort (+2) privilégiant la clarté de ligne.'}
  ]},
 {id:'q5',axis:-1,title:'Priorité de votre premier trimestre',prompt:'Si vous ne deviez lancer qu’un seul grand dossier dès l’ouverture de la session, lequel choisiriez-vous ?',
  options:[
   {label:'Protéger les revenus et les emplois industriels menacés',delta:0,areas:[0,2,8],explain:'Oriente vos priorités vers Pouvoir d’achat, Emploi et Industrie.'},
   {label:'Réinvestir dans les hôpitaux, le logement et la transition',delta:0,areas:[3,5,6],explain:'Oriente vos priorités vers Santé, Logement et Énergie.'},
   {label:'Maîtriser la dette, encadrer les frontières et moderniser la justice',delta:0,areas:[1,9,12],explain:'Oriente vos priorités vers Fiscalité, Justice et Migration.'}
  ]},
 {id:'q5b',axis:-1,title:'Territoire à soutenir en premier',prompt:'Les capacités de chantier sont limitées. Quel type de territoire placez-vous en tête ?',
  options:[
   {label:'Les bassins industriels en reconversion comme Bréval',delta:0,areas:[8,7,2],explain:'Priorités Industrie, Transports et Emploi.'},
   {label:'Les zones rurales en manque de soins et de liaisons',delta:0,areas:[3,7,4],explain:'Priorités Santé, Transports et Éducation.'},
   {label:'Les métropoles et ports soumis à la hausse des loyers',delta:0,areas:[5,11,0],explain:'Priorités Logement, Commerce et Pouvoir d’achat.'}
  ]}
]
function pickQuizSet(sd=1){
 const r=seededRng(((sd||1)^0x51f15e5)>>>0)
 const out=[]
 for(let a=0;a<5;a++){const pool=QUIZ_BANK.filter(q=>q.axis===a);out.push(pool[Math.floor(r()*pool.length)])}
 const trans=QUIZ_BANK.filter(q=>q.axis===-1)
 out.push(trans[Math.floor(r()*trans.length)])
 return out
}
const QUIZ=QUIZ_BANK.filter(q=>['q0','q1','q2','q3','q4','q5'].includes(q.id))

// Générateur déterministe de « Situation aléatoire » (par défaut dans tous les formats)
const RANDOM_THEMES=[
 {key:'stagflation',title:'Inflation tenace et industrie fragilisée',crisis:'forge1',
  desc:'Les prix restent tendus et les aciéries du Bassin du Nord redoutent une fermeture de lignes. Les partenaires divergent sur le financement.',
  debt:[415,468],infl:[5.2,7.6],unemp:[7.8,9.8],growth:[.1,1.1],services:[48,58],energy:[47,56],housing:[42,50],tension:[55,68],reg:[0,-4,0,0,-1,1]},
 {key:'hopitaux',title:'Tensions hospitalières et désenclavement',crisis:'soins1',
  desc:'Les urgences des Hautes-Terres peinent à boucler leurs gardes tandis que les loyers grimpent à Grand-Val.',
  debt:[390,455],infl:[2.6,4.8],unemp:[6.8,8.8],growth:[.9,1.9],services:[37,46],energy:[52,61],housing:[39,47],tension:[48,62],reg:[-3,0,1,0,-6,2]},
 {key:'energie',title:'Choc énergétique et ports sous pression',crisis:'gaz1',
  desc:'Les approvisionnements en gaz du Lydor se tendent. Les usines du Nord et les ports d’Azurine réclament des décisions rapides.',
  debt:[370,440],infl:[4.1,6.5],unemp:[7.2,9.2],growth:[.4,1.5],services:[50,59],energy:[40,49],housing:[45,53],tension:[52,64],reg:[0,-3,-3,0,0,2]},
 {key:'reprise',title:'Fenêtre d’investissement et débats de localisation',crisis:'invent',
  desc:'La croissance reprend dans le Val des Sources, mais les capacités de chantier sont rares et les régions se disputent les investissements.',
  debt:[335,405],infl:[2.1,3.7],unemp:[6.2,7.9],growth:[1.6,2.6],services:[52,62],energy:[50,60],housing:[43,52],tension:[38,50],reg:[1,-2,2,-1,-2,5]},
 {key:'migration',title:'Métiers en tension et frontières sollicitées',crisis:'frontiere_mig',
  desc:'Les hôpitaux et ports manquent de bras alors que les communes demandent une répartition claire de l’accueil et des contrôles.',
  debt:[385,450],infl:[2.9,4.9],unemp:[6.4,8.6],growth:[.8,1.9],services:[46,56],energy:[52,60],housing:[38,46],tension:[50,64],reg:[-4,0,-3,1,-2,2]},
 {key:'dette',title:'Comptes sous surveillance et pacte fragile',crisis:'prime',
  desc:'La dette approche un palier critique. Les créanciers observent la crédibilité du budget tandis que les syndicats défendent les services.',
  debt:[455,495],infl:[3.4,5.4],unemp:[7.6,9.6],growth:[.2,1.2],services:[44,54],energy:[50,58],housing:[43,51],tension:[54,67],reg:[-1,-2,0,-2,-3,1]}
]

const SEAT_ARCHETYPES=[
 // Variété réelle des majorités possibles — aucun camp n'est favorisé par défaut
 [24,20,13,11,9,6,6,6,5], // Centre-gauche pluriel
 [16,12,11,22,19,8,4,4,4], // Centre-droit / libéral
 [15,24,16,9,10,7,10,5,4], // Gauche forte et fragmentée
 [14,11,9,14,24,12,4,5,7], // Droite en tête
 [18,14,18,15,11,6,5,9,4], // Écologistes + territoires pivots
 [17,15,10,12,13,14,5,6,8], // Chambre très fragmentée
 [12,16,13,18,15,9,4,13,0], // Percée régionaliste, un parti sous le seuil
 [21,17,14,13,11,8,0,10,6]  // Équilibre central sans extrême gauche élue
]

function generateContext(seed,mode=2,diff='standard'){
 const r=seededRng((seed^0x9e3779b9)>>>0)
 const pick=a=>a[Math.floor(r()*a.length)]
 const span=([a,b])=>round(a+(b-a)*r())
 const theme=pick(RANDOM_THEMES)
 const baseSeats=pick(SEAT_ARCHETYPES).slice()
 // Perturbation contrôlée de ±3 sièges tout en conservant exactement 100 sièges et respectant le seuil de 4 % (soit 0 ou >= 4)
 for(let k=0;k<8;k++){
  const a=Math.floor(r()*baseSeats.length),b=Math.floor(r()*baseSeats.length)
  if(a!==b&&baseSeats[a]>5&&baseSeats[b]>=4&&baseSeats[b]<38){baseSeats[a]--;baseSeats[b]++}
 }
 // Garantie somme = 100
 const diffSeats=100-sum(baseSeats)
 baseSeats[0]+=diffSeats

 const ds=DIFFS[diffKey(diff)]
 const debt=Math.round(span(theme.debt))
 const inflation=round(Math.max(1.2,span(theme.infl)+ds.infl))
 const unemployment=round(Math.max(4.5,span(theme.unemp)+ds.unemp))
 const growth=round(span(theme.growth)+ds.growth)
 const rate=round(limit(2.0+(inflation-2)*.48+(growth-1.2)*.22,1.25,6.0))
 const earlyElection=mode===1||(mode===2&&r()<.24)
 const startT=mode===1?10:(earlyElection?6:0)
 const leg=mode===4?12:16
 const pres=startT+(mode===1?10:Math.floor(8+r()*10))
 const president=by(profiles.map((_,i)=>i),i=>baseSeats[i]+r()*18)[0]
 const preLaws=[]
 if(r()<.45)preLaws.push(pick(['isoler','hopital','pme','bus','fibre']))
 const installedGov=mode===1||earlyElection
 const regional=theme.reg.map(v=>Math.round(v+(r()-.5)*4))
 const trustOffsets=profiles.map(()=>profiles.map(()=>Math.round((r()-.5)*14)))
 return {
  random:true,seed,theme:theme.key,title:theme.title,desc:theme.desc,
  seats:baseSeats,debt,inflation,unemployment,growth,rate,
  services:Math.round(span(theme.services)),energy:Math.round(span(theme.energy)),
  housing:Math.round(span(theme.housing)),tension:Math.round(limit(span(theme.tension)+ds.tension,25,82)),
  startT,leg,pres,president,crisisId:theme.crisis,preLaws,installedGov,earlyElection,regional,trustOffsets
 }
}

const incomeLabels=['Revenus','Consommation','Cotisations','Sociétés','Autres']
const outLabels=['Pensions et solidarité','Santé','Éducation et formation','Sécurité et justice','Transports','Énergie et transition','Administration','Entreprises et emploi','Défense','Recherche']
const incomeBase=[70,80,60,25,10], outBase=[60,50,45,25,20,15,15,10,10,8]
const effects={aid:'Transferts',service:'Services',job:'Embauches',skill:'Qualifications',housing:'Logements',power:'Capacité énergétique',prod:'Productivité',trust:'Institutions',calm:'Apaisement',price:'Prix',trade:'Échanges',wage:'Salaires',audit:'Recouvrement',freedom:'Libertés',migrationWork:'Population active (travail)',migrationStudy:'Attractivité étudiante',migrationAsylum:'Instruction asile',migrationBorder:'Contrôle frontalier',integration:'Intégration'}

// Glossaire des aides contextuelles ⓘ (avec explication courte, exemple dynamique possible et détail dépliable)
const HELP={
 bureau:{title:'Votre Bureau',short:'Point de départ de chaque trimestre : identifie votre rôle, la majorité, l’urgence en cours et vos points d’action.',detail:'Lire un dossier, consulter la carte ou comparer deux lois ne coûte aucun PA. Vous disposez de 3 PA par trimestre, comme chaque adversaire.'},
 dossier:{title:'Dossier prioritaire',short:'Présente qui demande quoi, quelle compétence juridique s’applique, ce que coûte chaque option et ce qui arrive si vous laissez passer.',detail:'En majorité, votre décision engage directement l’action publique. En opposition ou hors Assemblée, vous exercez une pression publique et pouvez déposer une alternative sans engager le Trésor.'},
 inbox:{title:'Boîte de réception politique',short:'Regroupe les sollicitations facultatives : interviews presse, questions surprises, réunions et publications sur L’Agora.',detail:'Ces demandes s’appuient sur les événements réels de la partie. Vous pouvez répondre, décliner, vous taire ou différer. Une interview ne modifie jamais une loi, mais transforme votre image perçue et votre crédibilité.'},
 hemicycle:{title:'L’Assemblée · 100 sièges',short:'Il faut 51 voix pour investir un gouvernement ou voter une censure constructive, et 67 voix pour une révision constitutionnelle.',detail:'Pour une loi ordinaire ou un budget : 51 présents au moins (abstentions comprises) et plus de Pour que de Contre. Exemple : 25 Pour, 24 Contre et 2 abstentions → 51 présents, la loi passe. Une égalité (25/25) rejette le texte. Un parti forme un groupe parlementaire à partir de 5 députés.'},
 voteRule:{title:'Règle du scrutin ordinaire',short:'Une abstention compte pour atteindre les 51 présents. Elle ne s’ajoute à aucun camp.',detail:'Avec 25 Pour, 24 Contre et 2 abstentions, le quorum de 51 est atteint et les Pour l’emportent : la loi passe. À 25 Pour et 25 Contre, le texte est rejeté.'},
 coalition:{title:'Accords de coalition',short:'Chaque partenaire doit consentir à l’offre : portefeuilles, budget et trois engagements datés.',detail:'Un soutien extérieur vote la confiance et soutient la ligne budgétaire, mais reste libre sur les lois ordinaires. Une promesse rompue coûte 13 points de confiance.'},
 trust:{title:'Confiance et proximité',short:'La jauge 0–100 mesure la confiance orientée d’un parti envers vous, distincte de la proximité sur les cinq axes.',detail:'Une jauge à 80 facilite le dialogue mais ne garantit pas 80 % de soutien automatique : le contenu du texte, la dette et l’intérêt de sa base pèsent aussi. Un adversaire peut voter une loi précise tout en refusant le gouvernement.'},
 budget:{title:'Budget et dette',short:'Le déficit est l’écart entre dépenses totales et recettes ; il s’ajoute directement à la dette publique.',detail:'Les flux annuels sont proratisés au trimestre (÷ 4), sauf versement unique. Un budget rejeté impose un régime provisoire (3/12es) où seul le redéploiement est autorisé.'},
 map:{title:'Carte électorale et sociale',short:'Comparez les dernières élections archivées et les intentions de vote actuelles, ou superposez les indicateurs locaux.',detail:'Chaque région possède ses villes, ses grandes entreprises et sa mémoire. Les motifs graphiques et les chiffres assurent une lecture complète sans dépendre de la couleur.'},
 press:{title:'Parole publique et L’Agora',short:'Distingue votre programme officiel (5 axes), votre image perçue et votre crédibilité.',detail:'Des déclarations répétées sur le même thème s’usent. Des propos en décalage avec vos votes font baisser votre crédibilité et provoquent des relances journalistiques.'},
 foundation:{title:'Fonder un parti ou faire scission',short:'Créer un mouvement exige des soutiens locaux, des adhérents, une trésorerie et de la crédibilité, avec un vrai risque d’échec.',detail:'Un parti à 0 siège ne peut ni inventer de députés ni voter en séance, mais peut recruter, faire campagne, répondre à la presse et viser le seuil national de 4 % aux législatives.'},
 migration:{title:'Politique migratoire et démographie',short:'Distingue résidents totaux, population active et personnes ayant le droit de vote.',detail:'Les mesures (travail, études, asile, frontières, intégration, répartition) agissent sur l’emploi, le logement et les services selon les territoires, sans assigner d’opinion automatique à aucune origine.'},
 neighbors:{title:'Voisins d’Astrée',short:'Quatre voisins fictifs discrets dont les décisions commerciales, énergétiques ou frontalières peuvent toucher Astrée.',detail:'Leur simulation reste volontairement sobre : seul ce qui a un effet concret sur le commerce, l’énergie, les frontières ou l’accueil en Astrée intervient dans la partie.'},
 indicators:{title:'Indicateurs nationaux',short:'Inflation et croissance sont calculées en glissement sur quatre trimestres ; le chômage porte sur la population active.',detail:'Au bilan, les effets comptables et légaux sont distingués des interprétations politiques : une variation de sondage résulte presque toujours de plusieurs facteurs.'},
 axes:{title:'Les cinq axes à sept niveaux',short:'Sept nuances qui traduisent vos préférences politiques et modifient réellement les arbitrages, sans jamais contourner la Constitution.',detail:'Les positions extrêmes renforcent la mobilisation de leur socle et durcissent les lignes rouges, mais aucune position ne confère de pouvoir contraire à la Constitution (51 voix pour gouverner, 67 pour réviser).'},
 formats:{title:'Choisir son format et sa difficulté',short:'Initiation accompagne vos débuts, Express dure 6 trimestres, Mandat couvre une législature (16 trimestres), Carrière est illimitée et Percée démarre à 0 siège.',detail:'Les 4 niveaux de difficulté gardent les mêmes 3 points d’action (PA) et 6 M C de plafond pour tous les partis : seuls la conjoncture, la précision des sondages (± 1,5 à ± 4,0 pts) et l’exigence des adversaires varient.'},
 picker:{title:'Sélecteur de mesures',short:'Recherchez par mot-clé, thème transversal ou synonyme (« hopital », « écologie », « redistribution », « migration »).',detail:'Filtrer, comparer ou revenir en arrière reste toujours gratuit et ne consomme ni PA ni tour de négociation.'}
}
