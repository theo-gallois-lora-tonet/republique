// République · Refonte jouable d'Astrée (V6)
// Règles partagées de compétence, négociation budgétaire de coalition, calcul du quorum/bascule,
// suivi transparent des textes retirés, pétitions citoyennes suivies, registre unifié des engagements,
// demandes concrètes des corps intermédiaires, influence frontalière hors exécutif et défis facultatifs.

const PETITION_CAUSES=[
 {id:'urgences',label:'Maintien des urgences de nuit',area:3,target:'Directrice des hôpitaux & Maires'},
 {id:'rail_local',label:'Sauvegarde des trains du quotidien & aciéries',area:7,target:'Présidence de région & Commission transports'},
 {id:'loyers',label:'Encadrement des loyers et logements étudiants',area:5,target:'Maires des métropoles & Rectorat'},
 {id:'eau_canaux',label:'Partage équitable de l’eau et des canaux',area:6,target:'Préfecture & Chambre d’agriculture'},
 {id:'frontieres_accueil',label:'Moyens humains aux guichets et accueil communal',area:12,target:'Association des maires & Préfets'},
 {id:'bois_deviation',label:'Tracé concerté de la déviation et bois communal',area:7,target:'Maire de Villedieu & Maître d’ouvrage'}
]

const SOCIAL_NEGOTIATIONS_V6={
 syndicats:{
  demand:'Clause écrite de reclassement et maintien des postes sur les sites aidés',
  options:[
   {id:'clause',label:'S’engager sur une clause de reclassement',costDesc:'1 PA · engagement inscrit',mood:15,cred:1.5,calm:1.8,commitment:'Clause de reclassement négociée avec la CSIA'},
   {id:'info',label:'Demander un état des lieux par site sans promesse chiffrée',costDesc:'1 PA · sans engagement',mood:7,cred:1,calm:.7,commitment:''},
   {id:'refuse',label:'Maintenir la liberté de gestion des entreprises',costDesc:'1 PA · refus motivé',mood:-6,cred:.5,calm:-.8,commitment:''}
  ]
 },
 patronat:{
  demand:'Délai de mise aux normes de 24 mois et stabilité fiscale sur l’exercice',
  options:[
   {id:'delai',label:'Accorder un délai de mise aux normes pour les PME',costDesc:'1 PA · contrepartie',mood:14,cred:1.2,calm:.6,conf:1.5,commitment:'Délai de mise aux normes PME (Fédération patronale)'},
   {id:'info',label:'Auditer les carnets de commandes et tensions de recrutement',costDesc:'1 PA · diagnostic',mood:6,cred:1.2,calm:.4,commitment:''},
   {id:'refuse',label:'Maintenir le calendrier réglementaire actuel',costDesc:'1 PA · fermeté',mood:-5,cred:.8,calm:.3,commitment:''}
  ]
 },
 maires:{
  demand:'Calendrier garanti de versement des dotations communales et foncier',
  options:[
   {id:'calendrier',label:'Garantir le calendrier trimestriel des dotations',costDesc:'1 PA · engagement daté',mood:15,cred:1.6,calm:1.4,commitment:'Calendrier garanti des dotations aux communes'},
   {id:'info',label:'Recenser les projets communaux prêts à démarrer',costDesc:'1 PA · diagnostic',mood:7,cred:1,calm:.6,commitment:''},
   {id:'refuse',label:'Conditionner les dotations à la maîtrise des dépenses',costDesc:'1 PA · rigueur',mood:-6,cred:.7,calm:-.6,commitment:''}
  ]
 },
 hopital:{
  demand:'Financement des gardes de nuit et logements pour soignants en zone tendue',
  options:[
   {id:'gardes',label:'Prioriser les gardes de nuit et logements soignants',costDesc:'1 PA · engagement santé',mood:16,cred:1.5,calm:1.6,service:.6,commitment:'Plan gardes de nuit & logements soignants'},
   {id:'info',label:'Publier les temps d’accès réels par établissement',costDesc:'1 PA · transparence',mood:8,cred:1.5,calm:.5,commitment:''},
   {id:'refuse',label:'Renvoyer l’arbitrage au prochain budget annuel',costDesc:'1 PA · report',mood:-7,cred:0,calm:-1,commitment:''}
  ]
 },
 agricole:{
  demand:'Partage transparent des réserves d’eau et clause de réciprocité commerciale',
  options:[
   {id:'eau',label:'Signer une charte de partage des retenues et circuits locaux',costDesc:'1 PA · engagement rural',mood:15,cred:1.4,calm:1.5,commitment:'Charte eau & débouchés locaux (Coordination agricole)'},
   {id:'info',label:'Évaluer l’impact des importations sur les prix de campagne',costDesc:'1 PA · étude',mood:7,cred:1,calm:.5,commitment:''},
   {id:'refuse',label:'Préserver les arbitrages existants sur les bassins',costDesc:'1 PA · statu quo',mood:-6,cred:.4,calm:-.8,commitment:''}
  ]
 }
}

const CHALLENGES_V6=[
 {id:'voix_decisive',name:'La voix décisive',duration:'4 trimestres',role:'Petit groupe pivot (11–14 sièges)',
  desc:'Votre groupe peut faire basculer plusieurs majorités. Entrez au cabinet, négociez un soutien extérieur ou votez texte par texte.',
  objective:'Faire aboutir au moins une priorité de votre programme tout en conservant votre cohésion et votre autonomie.',
  mode:2,length:4},
 {id:'cent_jours',name:'Cent jours pour convaincre',duration:'1 trimestre · 3 rendez-vous',role:'Gouvernement minoritaire / fragile',
  desc:'Trois séquences décisives dans un seul trimestre : consolider votre investiture, bâtir un compromis sur un texte emblématique, puis défendre le résultat devant le pays.',
  objective:'Tenir le cap sans triple calcul économique et ouvrir un chemin crédible vers l’adoption de votre priorité.',
  mode:2,length:1},
 {id:'bassin_assemblee',name:'Du bassin à l’Assemblée',duration:'8 trimestres avant législatives',role:'Mouvement ancré sur un conflit territorial',
  desc:'Né d’un conflit industriel dans le Bassin du Nord (Bréval), votre mouvement sans député doit obtenir des avancées concrètes et tenter l’entrée à l’Assemblée.',
  objective:'Mesure séparément la résolution du conflit local, la survie du mouvement et les sièges obtenus. Une victoire locale sans siège est reconnue.',
  mode:4,length:8}
]

// Deux formations politiques supplémentaires (disponibles en Paysage élargi ou par fondation/scission)
const EXTRA_PARTIES_V6=[
 {tag:'LP',name:'Libertés publiques',orientation:'Centre libéral sur les institutions',color:'#1e7a8c',pattern:'dots',
  leader:'Sabine Vasseur',line:'Transparence, vie privée et contre-pouvoirs',wings:'Droits civiques / indépendants',
  x:[1,-3,0,-1,-2],goals:[10,9,1],traits:[7,6,6,7,6,7],base:2,
  electorate:'Associations de défense des droits, professions indépendantes et étudiants',
  alliesHint:'Soutien extérieur possible à gauche ou à droite contre une clause de contrôle',
  redLines:'État d’urgence non encadré, surveillance élargie ou affaiblissement de la Cour',
  atypical:'Peut soutenir un budget au centre tout en rompant un pacte dès qu’une mesure restreint les libertés.',
  distinctive:'Soutien extérieur possible à gauche ou à droite contre une clause de contrôle ; rompt sur toute atteinte aux libertés.'},
 {tag:'CM',name:'Coopératives et métiers',orientation:'Gauche sociale et productiviste',color:'#a84a2a',pattern:'diag',
  leader:'Laurent Béranger',line:'Reprises salariées, ateliers et marchés publics',wings:'Coopérateurs / métiers industriels',
  x:[-2,-1,1,1,-2],goals:[8,2,7],traits:[6,6,5,7,7,7],base:0,
  electorate:'Salariés qualifiés, artisans, coopératives industrielles et ateliers régionaux',
  alliesHint:'AP, BC et EC sur le rail ou la reprise de sites ; tensions possibles sur les taxes vertes',
  redLines:'Fermetures industrielles accélérées ou marchés publics sans condition d’emploi',
  distinctive:'Défend la reprise coopérative des sites industriels et les marchés publics conditionnés à l’emploi.'}
]

function initV6(s){
 return {
  enactedEnvelopes:MINISTRIES_V5.map(()=>0),
  budgetTalk:null,
  sunsetClauses:[],
  withdrawnBills:[],
  lastWithdrawnInSession:[],
  petitions:[],
  commitments:[],
  redeployedProject:null,
  scandalFacts:{},
  liveDebate:null,
  challenge:s.config?.challenge||null,
  hundredStep:0,
  hundredLog:[],
  expandedLandscape:!!s.config?.expandedLandscape,
  primeChoiceDone:false,
  dossiersExtra:{}
 }
}

function ensureV6(s){
 if(!s)return s
 if(!s.v6)s.v6=initV6(s)
 if(!Array.isArray(s.v6.enactedEnvelopes)||s.v6.enactedEnvelopes.length!==7)s.v6.enactedEnvelopes=MINISTRIES_V5.map(()=>0)
 if(!Array.isArray(s.v6.sunsetClauses))s.v6.sunsetClauses=[]
 if(!Array.isArray(s.v6.withdrawnBills))s.v6.withdrawnBills=[]
 if(!Array.isArray(s.v6.lastWithdrawnInSession))s.v6.lastWithdrawnInSession=[]
 if(!Array.isArray(s.v6.petitions))s.v6.petitions=[]
 if(!Array.isArray(s.v6.commitments))s.v6.commitments=[]
 if(!s.v6.scandalFacts)s.v6.scandalFacts={}
 if(!s.v6.dossiersExtra)s.v6.dossiersExtra={}
 if(!Array.isArray(s.v6.hundredLog))s.v6.hundredLog=[]
 return s
}

// --- Règle partagée de compétence (moteur, interface, conseiller et bots) ---
function roleCapability(s,actionKey){
 if(!s||!s.parties?.[s.me])return {ok:false,why:'Aucune partie active.'}
 const p=s.parties[s.me],g=s.gov
 const isPm=!!(g&&g.pm===s.me)
 const isCab=!!(g&&g.members.includes(s.me))
 const isOutside=!!(g&&g.outside.includes(s.me))
 const isPres=s.president===s.me&&s.t>s.start
 const hasSeat=p.seats>0
 switch(actionKey){
  case 'treaty':
   return isPm?{ok:true,why:''}:{ok:false,why:hasSeat?'Seul le chef du gouvernement peut ratifier ou suspendre un traité au nom d’Astrée.':'Un mouvement sans député ne peut ni signer ni suspendre un traité d’État. Utilisez les actions d’influence publique.'}
  case 'diplo_state':
   return isCab?{ok:true,why:''}:{ok:false,why:'Seul un membre du gouvernement conduit une mission diplomatique officielle. Hors cabinet, vous pouvez interpeller publiquement ou rencontrer les associations.'}
  case 'plf':
  case 'budget':
  case 'budget_nego':
   return isPm?{ok:true,why:''}:{ok:false,why:'Seul le Premier ministre soumet et arbitre le projet de budget annuel.'}
  case 'reshuffle':
   return isPm?{ok:true,why:''}:{ok:false,why:'Seul le Premier ministre procède à un remaniement ministériel.'}
  case 'bill':
  case 'amend':
  case 'vote':
  case 'pact':
   return hasSeat?{ok:true,why:''}:{ok:false,why:'Au moins un siège à l’Assemblée est requis pour déposer, amender ou voter un texte.'}
  case 'motion':
   return (g&&!isCab&&hasSeat)?{ok:true,why:''}:{ok:false,why:!hasSeat?'Un siège à l’Assemblée est requis pour déposer une motion de censure.':!g?'Aucun gouvernement en exercice.':'Impossible de censurer votre propre gouvernement.'}
  case 'outside_warning':
   return isOutside?{ok:true,why:''}:{ok:false,why:'Réservé aux formations en soutien extérieur.'}
  case 'president_sign':
   return isPres?{ok:true,why:''}:{ok:false,why:'Compétence réservée à la Présidence de la République.'}
  default:
   return {ok:true,why:''}
 }
}

// --- Calcul exact du quorum, de la règle active et de la bascule ---
function voteMath(s,v,b=null){
 const present=v.yes+v.no+v.abstain
 const rule=v.rule||'loi'
 const needed=rule==='révision'?67:['confiance','censure'].includes(rule)?51:0
 const pass=needed?(v.yes>=needed):(present>=51&&v.yes>v.no)
 const ruleTitle=rule==='révision'?'Révision constitutionnelle · 67 voix favorables requises'
  :rule==='confiance'?'Investiture · 51 voix favorables requises'
  :rule==='censure'?'Censure constructive · 51 voix favorables requises'
  :'Scrutin ordinaire · 51 présents (abstentions incluses) et Pour > Contre'
 let margin=0,tight=false,swingText='',swingGroups=[],toYes=0,toAbst=0
 if(needed){
  margin=v.yes-needed
  tight=Math.abs(margin)<=4
  if(!pass){
   const miss=needed-v.yes
   toYes=miss
   swingText=`Il manque ${miss} voix favorables pour atteindre le seuil de ${needed}.`
   swingGroups=s.parties.filter(p=>p.seats>0&&v.ballots?.[p.id]!==0).sort((a,b)=>b.seats-a.seats).filter(p=>p.seats>=miss).map(p=>p.tag+' ('+p.seats+' sièges)')
  }else{
   swingText=`Adopté avec ${margin} voix au-dessus du seuil de ${needed}.`
  }
 }else{
  margin=v.yes-v.no
  const quorumShort=Math.max(0,51-present)
  tight=(present>=51&&Math.abs(margin)<=6)||(present>=48&&present<=55)
  if(quorumShort>0){
   swingText=`Quorum non atteint : ${present} présents sur 51 requis (${quorumShort} présents manquants).`
  }else if(v.yes===v.no){
   toYes=1;toAbst=1
   swingText=`Égalité exacte (${v.yes} contre ${v.no}) : le texte est rejeté. Une seule voix supplémentaire (ou une abstention de plus côté Contre) ferait basculer le scrutin.`
  }else if(!pass){
   const gap=v.no-v.yes
   toYes=Math.floor(gap/2)+1
   toAbst=gap+1
   swingText=`Pour faire basculer ${v.yes} contre ${v.no} (si les autres camps ne bougent pas) : ${toYes} passages du Contre au Pour, ou ${toAbst} passages du Contre à l’Abstention.`
   const oppGroups=s.parties.filter(p=>p.seats>0&&v.ballots?.[p.id]===1)
   swingGroups=oppGroups.filter(p=>p.seats>=toYes).sort((a,b)=>b.seats-a.seats).map(p=>p.tag+' ('+p.seats+' sièges'+(p.seats>=toAbst?' · abstention suffisante':' · passage au Pour requis')+')')
  }else{
   swingText=`Adopté avec ${margin} voix d’avance (${present} présents, quorum de 51 atteint).`
  }
 }
 return {rule,needed,present,pass,margin,tight,ruleTitle,swingText,swingGroups,toYes,toAbst}
}

// --- Détection et conduite du conflit budgétaire de coalition (ex. UC à 22 sièges) ---
function activeBudgetDraft(s){
 if(!s.gov)return null
 if(s.budget)return s.budget
 if(s.provisional||s.budgetYear<Math.floor(s.t/4))return {kind:'budget',frame:s.gov.frame,actor:s.gov.pm}
 return null
}

function detectBudgetConflict(s){
 ensureV6(s)
 if(!s.gov||s.gov.pm!==s.me||s.phase!=='action')return null
 const draftB=activeBudgetDraft(s)
 if(!draftB)return null
 const proj=division(s,draftB,0)
 const math=voteMath(s,proj,draftB)
 const coalAllies=allies(s.gov).filter(id=>id!==s.me&&s.parties[id]?.seats>0)
 const dissenters=coalAllies.filter(id=>proj.ballots[id]===1).map(id=>{
  const p=s.parties[id],u=utility(s,draftB,id)
  return {id,tag:p.tag,name:p.name,leader:p.leader,party:p,seats:p.seats,trust:Math.round(p.trust[s.me]??50),why:u.why,score:u.score}
 }).sort((a,b)=>b.seats-a.seats)
 const mainDissenter=dissenters[0]||null
 const threatenedBills=[...s.queue,...(s.agenda||[])].filter(b=>!b.kind&&!b.repeal&&policies[b.id]?.cost>0&&b.fund!==2)
 const coalSeats=seats(s,allies(s.gov))
 const expDelta=draftB.frame===1?'+4,0\u00a0Md\u00a0C/an':draftB.frame===2?'−5,0\u00a0Md\u00a0C/an':'0,0\u00a0Md\u00a0C/an'
 const quote=mainDissenter?(
  draftB.frame===1
   ?`«\u00a0Nous vous avons donné l’investiture. Les 4\u00a0Md\u00a0C supplémentaires, eux, n’étaient pas dans notre accord. Qu’allez-vous arrêter de financer si les recettes déçoivent\u00a0?\u00a0»`
   :draftB.frame===2
   ?`«\u00a0Nous soutenons le cabinet, mais ces coupes de 5\u00a0Md\u00a0C heurtent nos priorités sociales. Comment protégez-vous les services essentiels\u00a0?\u00a0»`
   :`«\u00a0Nous vous faisons confiance, mais l’équilibre de ce budget franchit notre limite de dette (${fmt(debtPct(s.m))}\u00a0%). Quelle garantie de calendrier proposez-vous\u00a0?\u00a0»`
 ):''
 return {draftBudget:draftB,projection:proj,math,dissenters,mainDissenter,threatenedBills,coalSeats,expDelta,quote,hasConflict:!!mainDissenter||!proj.pass}
}

function recordCommitment(s,entry){
 ensureV6(s)
 const id=entry.id||('com_'+s.t+'_'+s.v6.commitments.length)
 const prev=s.v6.commitments.find(c=>c.id===id)
 if(prev){Object.assign(prev,entry);return prev}
 const item={id,source:entry.source||'local',kind:entry.kind||'moyen',t:s.t,dueT:entry.dueT??(s.t+4),label:entry.label,quote:entry.quote||'',refId:entry.refId||'',status:entry.status||'Promis'}
 s.v6.commitments.unshift(item)
 s.v6.commitments.length=Math.min(40,s.v6.commitments.length)
 return item
}

function getCommitmentRegistry(s){
 ensureV6(s)
 const list=[]
 const me=s.parties[s.me]
 // 1. Pacte de coalition (uniquement si le joueur appartient à la majorité)
 if(s.gov?.pledges&&inPower(s)){
  for(const q of s.gov.pledges){
   const pol=policies[q.id]
   const inLaw=s.laws.find(l=>l.id===q.id),inPend=s.pending.find(l=>l.id===q.id),inQ=s.queue.find(b=>b.id===q.id)
   const wd=s.v6.withdrawnBills.find(w=>w.id===q.id&&w.status==='retire')
   const dec=s.v5?.decrees?.find(d=>d.id===q.id)
   const status=q.status==='tenu'?(dec?.status==='evaluee'?'Résultat vérifié':inLaw?'En application':'Voté'):q.status==='rompu'?'Bloqué':wd?'Bloqué':inQ?'Déposé':'Promis'
   list.push({id:'coal_'+q.id,source:'Pacte de coalition',kind:'résultat',t:s.gov.since,dueT:q.due,label:pol?pol.title:q.id,quote:'Inscrit au programme commun de majorité (échéance '+date(q.due)+').',refId:q.id,status,lawId:q.id})
  }
 }
 // 2. Engagements électoraux du parti
 for(const pr of me?.promises||[]){
  const pol=policies[pr.id]
  const status=pr.done?'Voté':s.queue.some(b=>b.id===pr.id)?'Déposé':'Promis'
  list.push({id:'elec_'+pr.id,source:'Promesse électorale',kind:'résultat',t:s.start,dueT:s.leg-1,label:pol?pol.title:pr.id,quote:'Engagement de campagne enregistré dans votre programme électoral.',refId:pr.id,status,lawId:pr.id})
 }
 // 3. Clauses d'expiration budgétaires
 for(const sc of s.v6.sunsetClauses){
  const status=sc.status==='renouvele'?'Renégocié':sc.status==='cloture'?'Résultat vérifié':sc.status==='a_reexaminer'?'En négociation':'En application'
  list.push({id:sc.id,source:'Compromis budgétaire',kind:'moyen',t:sc.enactedT,dueT:sc.dueT,label:sc.title,quote:sc.note,refId:sc.id,status})
 }
 // 4. Paroles publiques / presse / terrain / corps intermédiaires
 for(const c of s.v6.commitments){
  if(!list.some(x=>x.id===c.id))list.push({...c,source:({presse:'Déclaration presse',local:'Parole territoriale',social:'Dialogue social',budget:'Arbitrage budgétaire',priorite:'Priorité de parti'})[c.source]||c.source})
 }
 for(const pp of s.press?.pledges||[]){
  if(pp.actor===s.me&&!list.some(x=>x.refId==='press_'+pp.topic&&x.t===pp.t)){
   let status='Promis'
   if(pp.topic==='breval'&&s.terr?.breval?.resolved){
    status=s.terr.breval.outcome==='saved_all'?'Résultat vérifié':s.terr.breval.outcome==='partial'?'Renégocié':'Bloqué'
   }
   list.push({id:'press_'+pp.topic+'_'+pp.t,source:'Déclaration publique',kind:'moyen',t:pp.t,dueT:pp.t+4,label:pp.label,quote:'Engagement pris publiquement au '+date(pp.t)+'.',refId:'press_'+pp.topic,status})
  }
 }
 // 5. Textes retirés
 for(const wd of s.v6.withdrawnBills){
  const stMap={retire:'Bloqué',redepose:'Déposé',reporte:'En négociation',abandonne:'Abandonné'}
  if(!list.some(x=>x.lawId===wd.id))list.push({id:'wd_'+wd.id+'_'+wd.t,source:'Initiative législative',kind:'moyen',t:wd.t,dueT:wd.t+2,label:wd.title,quote:wd.reason,refId:wd.id,status:stMap[wd.status]||'Bloqué',lawId:wd.id})
 }
 return list
}

// --- Commande 1 : Stratégie & négociation budgétaire (5 voies réelles) ---
function budgetStrategyCmd(s,payload){
 ensureV6(s);ensureV5(s)
 const cap=roleCapability(s,'budget_nego');check(cap.ok,cap.why)
 const {choice,targetId,redeployIdx,outsideId}=payload||{}
 check(['maintain','sunset','redeploy','split','outside'].includes(choice),'Stratégie budgétaire inconnue.')
 const me=s.parties[s.me]
 const draftB=activeBudgetDraft(s)
 check(draftB,'Aucun projet de budget en discussion ce trimestre.')
 if(!s.budget)s.budget=clone(draftB)

 const talk=s.v6.budgetTalk&&s.v6.budgetTalk.t===s.t?s.v6.budgetTalk:{
  t:s.t,frame:s.budget.frame,targetId:-1,strategy:'maintain',roundsUsed:0,maxRounds:2,
  offerHistory:[],accepted:false,refused:false,outcomeNote:'',sunsetFor:null,redeployMinistry:-1,splitHalf:false,outsideAlly:-1
 }
 const conflict=detectBudgetConflict(s)
 const dissId=targetId!==undefined&&s.parties[targetId]?targetId:(conflict?.mainDissenter?.id??-1)
 const partner=dissId>=0?s.parties[dissId]:null

 if(choice==='maintain'){
  talk.strategy='maintain';talk.accepted=true;talk.refused=false;talk.targetId=dissId
  talk.outcomeNote='Vous maintenez votre projet de budget en l’état et appelez l’Assemblée à trancher.'
  s.v6.budgetTalk=talk
  log(s,'Budget · Cap maintenu',me.leader+' maintient le projet « '+frames[s.budget.frame]+' » devant l’Assemblée.','accord')
  setFeedback(s,'Projet budgétaire maintenu','Immédiat : le texte « '+frames[s.budget.frame]+' » est conservé tel quel (0\u00a0PA).','À suivre : vérifiez le rapport de forces avant la clôture du trimestre.','Pouvoir → Gouvernement & Budget')
  return
 }

 check(talk.roundsUsed<talk.maxRounds,'Vous avez utilisé vos '+talk.maxRounds+' tours de négociation budgétaire ce trimestre.')
 if(me.ap>=1&&talk.roundsUsed===0)spend(s,s.me,1)
 talk.roundsUsed++
 talk.strategy=choice;talk.targetId=dissId

 if(choice==='sunset'){
  check(partner,'Aucun partenaire dissident identifié pour négocier une abstention.')
  const u=utility(s,s.budget,partner.id)
  const tr=partner.trust[s.me]??50
  const ok=(tr>=46&&u.score>-9.5&&diffSpec(s).dealShift>=-2.5)||(tr>=62&&u.score>-12)
  talk.accepted=ok;talk.refused=!ok;talk.sunsetFor=ok?partner.id:null
  talk.offerHistory.push({choice,partner:partner.tag,ok,t:s.t})
  if(ok){
   talk.outcomeNote=partner.name+' accepte de s’abstenir si les crédits supplémentaires expirent dans 4 trimestres avec bilan public.'
   memory(s,partner.id,s.me,2,'Clause d’expiration budgétaire négociée')
   recordCommitment(s,{id:'sunset_draft_'+s.t,source:'budget',kind:'moyen',dueT:s.t+4,label:'Réexamen des crédits sous clause d’expiration ('+partner.tag+')',quote:partner.tag+' s’abstient en échange d’un bilan public et d’un nouveau vote au '+date(s.t+4)+'.',status:'En négociation'})
   log(s,'Compromis budgétaire · '+partner.tag,talk.outcomeNote,'accord')
   setFeedback(s,'Abstention négociée avec '+partner.tag,'Immédiat : '+partner.tag+' accepte de s’abstenir en échange d’une clause d’expiration (4 trimestres).','À suivre : la clause reviendra au vote au '+date(s.t+4)+'. Le vote a lieu à la clôture.','Bureau')
  }else{
   talk.outcomeNote=partner.name+' refuse la clause d’expiration : l’écart sur le niveau de dette ('+fmt(debtPct(s.m))+'\u00a0%) reste trop élevé.'
   log(s,'Négociation budgétaire · Refus de '+partner.tag,talk.outcomeNote,'accord')
   setFeedback(s,partner.tag+' refuse la clause d’expiration','Immédiat : '+partner.tag+' maintient son opposition sur ce niveau de dépense.','À suivre : il vous reste '+(talk.maxRounds-talk.roundsUsed)+' tentative(s) : redéploiement, fractionnement, autre appui ou maintien.','Bureau')
  }
 }else if(choice==='redeploy'){
  const mIdx=int(redeployIdx,0,6)?redeployIdx:5
  const minSpec=MINISTRIES_V5[mIdx]
  const regMap=[0,4,1,5,0,3,2]
  const regIdx=regMap[mIdx]??3
  s.v5.plfEnvelopes[mIdx]=-1
  talk.redeployMinistry=mIdx;talk.accepted=true;talk.refused=false
  s.v6.redeployedProject={ministryIdx:mIdx,ministryName:minSpec.name,region:regIdx,title:'Crédits redéployés · '+minSpec.name,delayQuarters:2,t:s.t}
  s.regional[regIdx]=limit((s.regional[regIdx]||0)-2.2,-16,16)
  addRegionHistory(s,regIdx,'Arbitrage budgétaire : crédits '+minSpec.name+' redéployés (report de 2 trimestres sur les équipements locaux).')
  if(partner)memory(s,partner.id,s.me,4,'Financement par redéploiement désigné')
  talk.outcomeNote='Vous redéployez l’enveloppe « '+minSpec.name+' » (impact visible en '+REGION_DATA[regIdx].name+') pour limiter la hausse nette.'
  log(s,'Redéploiement budgétaire · '+minSpec.name,talk.outcomeNote,'accord')
  setFeedback(s,'Redéploiement inscrit ('+minSpec.name+')','Immédiat : l’effort net est réduit en reportant les crédits '+minSpec.name+' ('+REGION_DATA[regIdx].short+').','À suivre : les élus de '+REGION_DATA[regIdx].name+' contestent le retard ; le chantier figure dans l’Atlas.','Atlas → '+REGION_DATA[regIdx].name)
 }else if(choice==='split'){
  s.budget.frame=0
  s.v5.plfEnvelopes=s.v5.plfEnvelopes.map(v=>v>0?0:v)
  talk.splitHalf=true;talk.accepted=true;talk.refused=false
  talk.outcomeNote='Vous étalez la réforme en deux tranches : budget équilibré cette année, seconde tranche conditionnée au prochain exercice.'
  recordCommitment(s,{id:'split_tranche2_'+s.t,source:'budget',kind:'moyen',dueT:s.t+4,label:'Seconde tranche des crédits services publics',quote:'Première tranche sécurisée ; la seconde dépendra des comptes au '+date(s.t+4)+'.',status:'Promis'})
  if(partner)memory(s,partner.id,s.me,5,'Réforme budgétaire étalée sur deux exercices')
  log(s,'Budget étalé en deux tranches',talk.outcomeNote,'accord')
  setFeedback(s,'Budget fractionné en deux tranches','Immédiat : le projet passe en « Équilibre » pour élargir la majorité ; la 2e tranche est inscrite pour l’an prochain.','À suivre : vérifiez quels services patienteront jusqu’au prochain budget.','Bureau')
 }else if(choice==='outside'){
  const candidates=s.parties.filter(q=>q.id!==s.me&&q.seats>=4&&!allies(s.gov).includes(q.id))
  const pick=outsideId!==undefined&&candidates.some(q=>q.id===outsideId)?s.parties[outsideId]:by(candidates,q=>(q.trust[s.me]??40)+closeness(me,q)*.4+q.seats)[0]
  check(pick,'Aucun groupe hors majorité disponible pour un appui ponctuel.')
  const ok=(pick.trust[s.me]??40)>=34&&closeness(me,pick)>=36
  talk.outsideAlly=ok?pick.id:-1;talk.accepted=ok;talk.refused=!ok
  talk.offerHistory.push({choice,partner:pick.tag,ok,t:s.t})
  if(partner)memory(s,partner.id,s.me,-6,'Recherche d’un appui ponctuel hors coalition')
  if(ok){
   talk.outcomeNote=pick.name+' ('+pick.seats+' sièges) accepte un appui ponctuel sur ce seul budget contre l’inscription d’une de ses priorités ('+areas[pick.goals[0]]+').'
   recordCommitment(s,{id:'outside_conc_'+s.t+'_'+pick.id,source:'budget',kind:'moyen',dueT:s.t+3,label:'Concession ponctuelle à '+pick.tag+' ('+areas[pick.goals[0]]+')',quote:pick.tag+' appuie ce vote sans entrer au gouvernement.',status:'En négociation'})
   log(s,'Appui ponctuel · '+pick.tag,talk.outcomeNote,'accord')
   setFeedback(s,'Appui ponctuel obtenu ('+pick.tag+')','Immédiat : '+pick.tag+' ('+pick.seats+' sièges) soutiendra ce budget sans entrer au cabinet.','Risque : vos partenaires de coalition jugent la démarche risquée (−6 confiance).','Pouvoir → Hémicycle & Votes')
  }else{
   talk.outcomeNote=pick.name+' refuse un soutien ponctuel : confiance ('+Math.round(pick.trust[s.me]??40)+'/100) ou proximité insuffisante.'
   log(s,'Appui ponctuel refusé · '+pick.tag,talk.outcomeNote,'accord')
   setFeedback(s,pick.tag+' décline l’appui ponctuel','Immédiat : aucun ralliement hors majorité obtenu ; vos alliés ont remarqué la démarche.','À suivre : il reste d’autres compromis avant la clôture.','Bureau')
  }
 }
 s.v6.budgetTalk=talk
}

// --- Commande 2 : Sort d'un texte retiré après rejet budgétaire ---
function withdrawnBillActionCmd(s,payload){
 ensureV6(s)
 const {id,action}=payload||{}
 const wd=s.v6.withdrawnBills.find(w=>w.id===id&&['retire','reporte'].includes(w.status))
 check(wd&&['redeploy','hold','abandon'].includes(action),'Aucun texte retiré correspondant.')
 const sessItem=(s.v6.lastWithdrawnInSession||[]).find(w=>w.id===id)
 if(sessItem)sessItem.choice=action
 if(action==='redeploy'){
  const redraft=draft(wd.id,s.me,{...params(wd.bill),fund:2,repeal:false})
  const issue=billIssue(s,redraft,false)
  if(s.phase==='action'&&!issue&&s.parties[s.me].ap>=1){
   fileBill(s,redraft)
   wd.status='redepose';wd.newT=s.t
   setFeedback(s,'Version par redéploiement déposée : '+policies[wd.id].title,'Immédiat : le texte est redéposé légalement par redéploiement de crédits (1\u00a0PA), l’historique du retrait est conservé.','À suivre : un nouveau vote régulier aura lieu selon le calendrier parlementaire.','Pouvoir → Lois & Mesures')
  }else{
   wd.status='reporte';wd.redraft=redraft
   setFeedback(s,'Brouillon par redéploiement préparé : '+policies[wd.id].title,'Immédiat : le brouillon (financé par redéploiement) est prêt pour la prochaine fenêtre d’action (0\u00a0PA).','À suivre : déposez-le dans Pouvoir → Lois & Mesures → Mes textes dès l’ouverture de la phase d’action.','Pouvoir → Lois & Mesures')
  }
  log(s,'Texte repris par redéploiement',policies[wd.id].title+' : version financée par redéploiement préparée suite au budget provisoire.','loi')
 }else if(action==='hold'){
  wd.status='reporte'
  log(s,'Texte conservé pour le prochain budget',wd.title+' reste en attente d’un budget complet voté.','loi')
  setFeedback(s,'Texte conservé : '+wd.title,'Immédiat : votre brouillon est conservé intact pour le prochain budget (0\u00a0PA).','À suivre : aucune dépense ni versement tant qu’un budget complet n’est pas voté.','Pouvoir → Lois & Mesures')
 }else{
  wd.status='abandonne'
  log(s,'Proposition abandonnée',wd.title+' est retirée définitivement de votre programme de session.','loi')
  setFeedback(s,'Proposition abandonnée : '+wd.title,'Immédiat : le texte est classé comme abandonné dans votre registre des engagements.','À suivre : vos partenaires et la presse prennent acte de ce renoncement.','Carrière → Engagements')
 }
}

// --- Commande 3 : Pétition citoyenne suivie (cause, territoire, destinataire, sans doublon) ---
function petitionV6Cmd(s,payload){
 ensureV6(s)
 const i=s.me,p=s.parties[i]
 const act=typeof payload==='number'?'create':(payload?.action||'create')
 if(act==='create'){
  const regionId=typeof payload==='number'?payload:(payload?.region??p.homeRegion??0)
  const causeId=payload?.cause||PETITION_CAUSES[regionId%PETITION_CAUSES.length].id
  const causeSpec=PETITION_CAUSES.find(c=>c.id===causeId)||PETITION_CAUSES[0]
  check(REGION_IDS.includes(regionId),'Région invalide.')
  const dup=s.v6.petitions.find(pt=>pt.cause===causeSpec.id&&pt.region===regionId&&pt.status==='ouverte')
  check(!dup,'Une pétition est déjà ouverte sur « '+causeSpec.label+' » en '+REGION_DATA[regionId].name+'. Relayez-la ou remettez-la à une élue.')
  spend(s,i,1,0)
  const baseSig=Math.round(900+(p.supporters||1100)*.35+(p.local[regionId]||0)*120)
  const pet={
   id:'pet_'+s.t+'_'+s.v6.petitions.length,cause:causeSpec.id,causeLabel:causeSpec.label,area:causeSpec.area,
   region:regionId,target:payload?.target||causeSpec.target,t:s.t,answerT:s.t+2,
   signatures:baseSig,relays:0,lastRelayT:s.t,status:'ouverte',resultNote:'',sponsorParty:-1
  }
  s.v6.petitions.unshift(pet)
  p.pop=limit(p.pop+1.2,14,92)
  p.org=limit((p.org||14)+1.6,8,85)
  p.local[regionId]+=2.0/(1+p.local[regionId]/12)
  p.drive+=1.3/(1+Math.max(0,p.drive)/5)
  recordCommitment(s,{id:pet.id,source:'local',kind:'moyen',dueT:pet.answerT,label:'Pétition : '+causeSpec.label+' ('+REGION_DATA[regionId].short+')',quote:'Adressée à : '+pet.target+' ('+fmtInt(baseSig)+' signatures initiales).',status:'En négociation'})
  log(s,'Pétition lancée · '+p.tag,causeSpec.label+' en '+REGION_DATA[regionId].name+' ('+fmtInt(baseSig)+' signatures, destinataire : '+pet.target+').','société')
  setFeedback(s,'Pétition suivie ouverte','Immédiat : '+fmtInt(baseSig)+' signatures sur « '+causeSpec.label+' » ('+REGION_DATA[regionId].short+').','À suivre : relayez-la ou remettez-la avant le '+date(pet.answerT)+' pour obtenir une réponse.','Carrière → Campagne')
 }else if(act==='relay'){
  const pet=s.v6.petitions.find(x=>x.id===payload?.id&&x.status==='ouverte')
  check(pet,'Pétition introuvable ou déjà close.')
  check(pet.relays<2,'Cette pétition a atteint son plafond de relais locaux (2 max) : remettez-la au destinataire.')
  check(pet.lastRelayT<s.t,'Vous avez déjà relayé cette pétition ce trimestre.')
  spend(s,i,1,.3)
  pet.relays++;pet.lastRelayT=s.t
  const addSig=Math.round((1100+p.org*25)/(pet.relays))
  pet.signatures+=addSig
  p.local[pet.region]+=1.1/(1+p.local[pet.region]/14)
  p.org=limit((p.org||14)+1.0,8,85)
  log(s,'Pétition relayée · '+p.tag,pet.causeLabel+' atteint '+fmtInt(pet.signatures)+' signatures (+'+fmtInt(addSig)+').','société')
  setFeedback(s,'Pétition relayée (+'+fmtInt(addSig)+' signatures)','Immédiat : '+fmtInt(pet.signatures)+' signatures cumulées (0,30\u00a0M\u00a0C, 1\u00a0PA).','À suivre : remettez-la à une élue ou au destinataire pour obtenir une suite concrète.','Carrière → Campagne')
 }else if(act==='deliver'){
  const pet=s.v6.petitions.find(x=>x.id===payload?.id&&x.status==='ouverte')
  check(pet,'Pétition introuvable ou déjà close.')
  spend(s,i,1,0)
  // Chercher un groupe parlementaire proche susceptible de relayer la cause à l'Assemblée
  const sponsor=by(s.parties.filter(q=>q.id!==i&&q.seats>=5&&(q.goals.includes(pet.area)||closeness(p,q)>=52)),q=>closeness(p,q)+(q.trust[i]??50)*.4)[0]
  if(sponsor&&pet.signatures>=1400){
   pet.status='reprise';pet.sponsorParty=sponsor.id
   pet.resultNote=sponsor.name+' ('+sponsor.tag+') reprend la cause et dépose une question/proposition à l’Assemblée en citant votre mobilisation.'
   p.cred=limit(p.cred+2.5);p.pop=limit(p.pop+1.2);p.supporters=(p.supporters||1200)+420
   memory(s,sponsor.id,i,5,'Pétition citoyenne relayée')
   recordCommitment(s,{id:pet.id,status:'Résultat vérifié',quote:pet.resultNote})
   log(s,'Pétition reprise à l’Assemblée',pet.resultNote,'société')
   setFeedback(s,'Victoire civique : pétition relayée !','Immédiat : '+sponsor.tag+' porte votre demande devant l’Assemblée (+2,5 crédibilité, +420 sympathisants).','À suivre : votre rôle d’impulsion est reconnu dans votre bilan et votre Livre d’Histoire.','Carrière → Engagements')
  }else{
   pet.status='remise'
   pet.resultNote='Remise officielle à '+pet.target+' ('+fmtInt(pet.signatures)+' signatures). Réponse institutionnelle attendue.'
   p.cred=limit(p.cred+1.2);p.supporters=(p.supporters||1200)+200
   recordCommitment(s,{id:pet.id,status:'En négociation',quote:pet.resultNote})
   log(s,'Pétition remise · '+pet.target,pet.resultNote,'société')
   setFeedback(s,'Pétition remise au destinataire','Immédiat : '+pet.resultNote,'À suivre : augmentez le nombre de signatures ou négociez avec un groupe allié pour la faire porter au Parlement.','Carrière → Campagne')
  }
 }
}

// --- Commande 4 : Actions d'influence sur un voisin pour 0 siège / Opposition (JAMAIS ratification d'État !) ---
function neighborInfluenceCmd(s,payload){
 ensureV6(s)
 const {nbId,kind}=payload||{}
 const nb=NEIGHBORS.find(x=>x.id===nbId)
 check(nb&&['resolution','associations','contest'].includes(kind),'Action d’influence frontalière invalide.')
 const p=s.parties[s.me]
 spend(s,s.me,1,0)
 const borderReg={lydor:1,valmont:4,marea:2,severie:5}[nbId]??0
 if(kind==='resolution'){
  const sponsor=by(s.parties.filter(q=>q.id!==s.me&&q.seats>=5),q=>closeness(p,q)+(q.trust[s.me]??50)*.5)[0]
  p.cred=limit(p.cred+1.6);p.local[borderReg]+=1.6
  const txt=sponsor?sponsor.tag+' accepte de relayer votre demande de résolution sur '+nb.name+' en commission (sans engagement du Trésor).':'Votre projet de résolution sur '+nb.name+' est transmis aux groupes parlementaires.'
  recordCommitment(s,{id:'res_'+nbId+'_'+s.t,source:'local',kind:'moyen',dueT:s.t+2,label:'Demande de résolution · '+nb.name,quote:txt,status:'En négociation'})
  log(s,'Initiative publique · '+nb.name,txt,'pays')
  setFeedback(s,'Résolution portée devant les élus','Immédiat : '+txt+' Aucun traité d’État n’a été signé (compétence du gouvernement).','À suivre : renforce votre crédibilité sur les dossiers frontaliers.','Atlas → '+nb.name)
 }else if(kind==='associations'){
  p.local[borderReg]+=2.4;p.supporters=(p.supporters||1200)+240;p.org=limit((p.org||14)+1.5,8,85)
  addRegionHistory(s,borderReg,p.leader+' rencontre les associations et élus frontaliers face à '+nb.name+'.')
  log(s,'Rencontre frontalière · '+REGION_DATA[borderReg].name,p.tag+' consulte les acteurs locaux concernés par la frontière avec '+nb.name+'.','société')
  setFeedback(s,'Associations frontalières rencontrées','Immédiat : ancrage +2,4 en '+REGION_DATA[borderReg].name+', +240 sympathisants (sans acte d’État).','À suivre : documente vos propositions pour le prochain scrutin.','Atlas → '+REGION_DATA[borderReg].name)
 }else{
  p.pop=limit(p.pop+1.4);p.drive=(p.drive||0)+1.8;p.local[borderReg]+=1.4
  log(s,'Prise de position publique · '+nb.name,p.tag+' conteste publiquement l’accord frontalier avec '+nb.name+' et interpelle le gouvernement.','parti')
  setFeedback(s,'Accord contesté publiquement','Immédiat : popularité +1,4, dynamique +1,8. Seul le gouvernement peut modifier ou suspendre le traité officiel.','À suivre : le sujet remonte dans le débat public.','Médias → L’Agora')
 }
}

// --- Commande 5 : Arbitrage enrichi « Une prime de risque » (5 options) ---
function primeChoiceCmd(s,choiceIdx){
 ensureV6(s)
 check(s.crisis&&s.crisis.id==='prime'&&s.crisis.answer===null,'Le dossier « Une prime de risque » n’est pas ouvert.')
 check(int(choiceIdx,0,4),'Option invalide.')
 const gov=inPower(s),me=s.parties[s.me]
 spend(s,s.me,1)
 s.crisis.answer=choiceIdx;s.v6.primeChoiceDone=true
 const opts=[
  {title:'Publier une fourchette de recettes avec clause de correction',fx:{trust:1.8,confidence:.6},note:'Transparence saluée : la prime de risque sur les nouveaux emprunts recule sans couper dans les services.'},
  {title:'Renégocier la maturité des échéances',fx:{confidence:1.4,calm:-.4},note:'Soulage la trésorerie immédiate, mais le coupon moyen du stock restera légèrement plus haut à moyen terme.',couponDelta:.08},
  {title:'Geler un chantier identifié sur l’exercice',fx:{confidence:1.8,service:-1.2,calm:-1.1},note:'Réduit l’emprunt nouveau dès ce trimestre ; le territoire concerné demande un nouveau calendrier.'},
  {title:'Proposer une contribution temporaire soumise au vote',fx:{trust:1.1,calm:.6,prod:-.4},note:'Aucune recette n’est encaissée sans vote parlementaire : déposez une contribution pour la concrétiser.'},
  {title:'Maintenir la trajectoire et expliquer le risque',fx:{calm:.8,confidence:-1.2},note:'Vous protégez vos priorités au prix d’un taux de marché plus exigeant sur les nouvelles émissions.',rateDelta:.15}
 ]
 const pick=opts[choiceIdx]
 const mult=gov?1:.5
 for(const [k,v] of Object.entries(pick.fx))s.shock[k]=(s.shock[k]||0)+v*mult
 if(gov&&pick.couponDelta)s.m.coupon=round(limit(s.m.coupon+pick.couponDelta,.5,9))
 if(gov&&pick.rateDelta)s.m.rate=round(limit(s.m.rate+pick.rateDelta,.5,9))
 if(!gov)me.cred=limit(me.cred+1.5)
 recordCommitment(s,{id:'prime_'+s.t,source:'budget',kind:'moyen',dueT:s.t+2,label:'Prime de risque : '+pick.title,quote:pick.note,status:'En application'})
 log(s,'Prime de risque · '+me.tag,pick.title+' — '+pick.note,'pays')
 setFeedback(s,'Arbitrage « Prime de risque » enregistré','Immédiat : '+pick.note,'À suivre : le taux des nouveaux emprunts et le coupon moyen du stock évoluent selon des calendriers distincts.','Atlas → Économie')
}

// --- Commande 6 : Séquence interne du défi « Cent jours pour convaincre » (sans triple calcul économique !) ---
function hundredDaysStepCmd(s,choiceIdx){
 ensureV6(s)
 check(s.v6.challenge==='cent_jours'&&s.v6.hundredStep<3,'Défi « Cent jours » déjà achevé ou inactif.')
 check(int(choiceIdx,0,2),'Choix invalide.')
 const steps=[
  {title:'Rendez-vous 1 · Consolider l’assise parlementaire',
   opts:[
    {lbl:'Conclure un pacte de non-censure ciblé (3 engagements)',cred:2,pop:1,trust:6,note:'Vous obtenez un répit parlementaire en verrouillant 3 priorités datées.'},
    {lbl:'Gouverner texte par texte sans accord formel',cred:1,pop:1.5,trust:-2,note:'Liberté maximale sur le fond, mais chaque vote devient une épreuve de majorité.'},
    {lbl:'Engager immédiatement une épreuve de confiance sur un budget strict',cred:2.5,pop:-1,trust:-4,note:'Clarification rapide mais risque élevé de basculer en affaires courantes.'}
   ]},
  {title:'Rendez-vous 2 · Compromis sur le texte emblématique',
   opts:[
    {lbl:'Accepter un amendement de financement et une clause d’évaluation',cred:2.5,pop:1.5,trust:5,note:'La majorité se rassemble autour d’un compromis vérifiable.'},
    {lbl:'Maintenir le texte intégral pour tenir parole auprès de votre base',cred:1,pop:2,trust:-5,note:'Votre électorat salue la fermeté ; les alliés modérés s’éloignent.'},
    {lbl:'Scinder le projet en mesure d’urgence + chantier pluriannuel',cred:2,pop:1,trust:3,note:'Une première aide passe vite ; la seconde tranche reste à financer.'}
   ]},
  {title:'Rendez-vous 3 · Défense publique du bilan des 100 jours',
   opts:[
    {lbl:'Présenter les faits vérifiés, les retards et le calendrier suivant',cred:3,pop:1.5,trust:4,note:'La presse reconnaît la précision du bilan sans triomphalisme.'},
    {lbl:'Mettre en avant la mobilisation territoriale et interpeller les oppositions',cred:0,pop:2.8,trust:-3,note:'Forte dynamique électorale au prix d’une polarisation accrue.'},
    {lbl:'Annoncer une conférence des maires et des partenaires sociaux',cred:2,pop:1,trust:5,note:'Apaise le climat social pour ouvrir la suite du mandat en Carrière.'}
   ]}
 ]
 const cur=steps[s.v6.hundredStep],pick=cur.opts[choiceIdx],me=s.parties[s.me]
 me.cred=limit(me.cred+pick.cred);me.pop=limit(me.pop+pick.pop)
 if(s.gov)for(const id of allies(s.gov))if(id!==s.me)memory(s,id,s.me,pick.trust,'Cent jours : '+cur.title)
 s.v6.hundredLog.push({step:s.v6.hundredStep+1,title:cur.title,choice:pick.lbl,note:pick.note})
 s.v6.hundredStep++
 log(s,'Cent jours · Rendez-vous '+s.v6.hundredStep+'/3',pick.lbl+' — '+pick.note,'accord')
 setFeedback(s,cur.title,'Immédiat : '+pick.note+(s.v6.hundredStep===3?' Les 3 rendez-vous des Cent jours sont achevés : vous pouvez clore le trimestre pour votre bilan !':''),'Aucun calcul économique supplémentaire n’est déclenché entre les rendez-vous internes.','Bureau')
}

// --- Tick V6 trimestriel (clauses d'expiration, pétitions échues, réconciliation sans fuite) ---
function tickV6Quarter(s){
 ensureV6(s)
 // 1. Réexaminer les clauses d'expiration budgétaires arrivées à échéance
 for(const sc of s.v6.sunsetClauses){
  if(sc.status==='active'&&s.t>=sc.dueT){
   sc.status='a_reexaminer'
   log(s,'Clause d’expiration échue · '+sc.title,'Les crédits temporaires négociés avec '+tag(s,sc.partnerId)+' arrivent au terme prévu : un nouveau vote et un bilan public sont attendus.','accord')
  }
 }
 // 2. Mettre à jour les pétitions arrivées à échéance
 for(const pt of s.v6.petitions){
  if(pt.status==='ouverte'&&s.t>=pt.answerT){
   pt.status='remise'
   pt.resultNote='Délai de réponse atteint ('+fmtInt(pt.signatures)+' signatures) : '+pt.target+' publie une réponse officielle et un suivi de terrain.'
   log(s,'Suite de pétition · '+pt.causeLabel,pt.resultNote,'société')
  }
 }
 // 3. Effacer le projet redéployé après son délai de retard
 if(s.v6.redeployedProject&&s.t>=s.v6.redeployedProject.t+s.v6.redeployedProject.delayQuarters){
  s.v6.redeployedProject=null
 }
}
