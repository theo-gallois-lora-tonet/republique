// V4 Chantiers 4 & 6 : Personnalités & voisins qui « mordent », Dilemmes humains / Scandales & Coulisses (Pactes secrets & fuites).
// 100 % isolé de src/legacy-v1.js ; état stocké dans s.v4 (migré idempotemment par ensureV4).

const SCANDAL_TEMPLATES=[
 {id:'marches_publics',title:'Marché attribué sans appel d’offres',role:'Conseiller proche du cabinet',portrait:'fig_patronat',
  text:'Une enquête du Courrier d’Astrée relie l’un de vos proches collaborateurs à un marché d’équipement attribué à une société amie sans mise en concurrence complète.'},
 {id:'frais_campagne',title:'Notes de frais de campagne contestées',role:'Trésorier adjoint du parti',portrait:'fig_valroyal',
  text:'Des factures de déplacements régionaux de votre trésorier adjoint suscitent une pré-enquête administrative. La presse attend votre réaction.'},
 {id:'conflit_interet',title:'Conflit d’intérêts industriel révélé',role:'Délégué sectoriel',portrait:'fig_ferronord',
  text:'Un cadre de votre majorité siégeait encore au conseil consultatif d’un fournisseur énergétique au moment de la préparation d’un décret.'},
 {id:'fuite_note',title:'Note interne brutale sur les partenaires',role:'Cadre parlementaire',portrait:'fig_assemblee',
  text:'Une note confidentielle méprisant ouvertement les élus d’un groupe allié a fuité sur L’Agora. Le responsable est identifié dans votre entourage.'}
]

function initV4(s){
 return {
  diplomacy:{
   lydor:{status:'allie',score:68,lastAct:-10,crisisText:''},
   valmont:{status:'allie',score:74,lastAct:-10,crisisText:''},
   marea:{status:'neutre',score:60,lastAct:-10,crisisText:''},
   severie:{status:'tendue',score:42,lastAct:-10,crisisText:'Tensions frontalières et contrôles renforcés à l’est.'}
  },
  frondes:[],         // Barons régionaux hostiles : {region, baronId, baronName, t, votePenalty, resolved}
  ruptureAlert:null,  // Ministre/allié menaçant de démissionner : {partyId, name, t, resolved}
  scandal:null,       // Scandale actif : {id, title, role, portrait, text, t, resolved, covered, leakAt, leaked}
  scandalHistory:[],
  pacts:[],           // Coulisses : {id, partyId, partyTag, partyName, concession, t, leakAt, leaked, handled, used}
  activeLeak:null,    // Fuite médiatique en cours sur un pacte secret ou un scandale couvert
  debates:[],         // Historique des Grands Débats TV
  chronicle:[{t:s.t,kind:'ouverture',title:'Ouverture de la législature',text:'Entrée en fonction de '+s.parties[s.me].leader+' ('+s.parties[s.me].name+') en '+date(s.t)+'.'}]
 }
}

function ensureV4(s){
 if(!s)return s
 if(!s.v4)s.v4=initV4(s)
 if(!s.v4.diplomacy)s.v4.diplomacy=initV4(s).diplomacy
 if(!s.v4.frondes)s.v4.frondes=[]
 if(!s.v4.pacts)s.v4.pacts=[]
 if(!s.v4.scandalHistory)s.v4.scandalHistory=[]
 if(!s.v4.debates)s.v4.debates=[]
 if(!s.v4.chronicle)s.v4.chronicle=initV4(s).chronicle
 if(typeof ensureV5==='function')ensureV5(s)
 return s
}

function addChronicle(s,kind,title,text){
 ensureV4(s)
 s.v4.chronicle.push({t:s.t,kind,title,text})
 if(s.v4.chronicle.length>80)s.v4.chronicle.shift()
}

function updateDiploStatus(d){
 d.score=Math.round(limit(d.score,8,96))
 if(d.score>=65)d.status='allie'
 else if(d.score>=48)d.status='neutre'
 else if(d.score>30)d.status='tendue'
 else d.status='crise'
}

// Déclenchement déterministe en début de trimestre (sans bloquer aucune partie)
function tickV4Quarter(s){
 ensureV4(s)
 if(s.t<=s.start)return
 const me=s.parties[s.me]

 // 1. Barons régionaux hostiles (confiance < 36 -> fronde locale réelle qui mord sur les votes & tension)
 const baronMap=[['fig_valroyal',0],['fig_nord',1],['fig_azurine',2],['fig_hautes',4]]
 for(const [fid,reg] of baronMap){
  const st=s.figures?.[fid]
  const active=s.v4.frondes.find(f=>f.baronId===fid&&!f.resolved)
  if(st&&st.trust<36&&!active){
   const spec=NON_PARTY_FIGURES.find(x=>x.id===fid)
   s.v4.frondes.push({region:reg,baronId:fid,baronName:spec.name,t:s.t,votePenalty:3,resolved:false})
   s.terr.regions[reg].mob=limit((s.terr.regions[reg].mob||0)+10,0,45)
   s.shock.calm=(s.shock.calm||0)-1.4
   log(s,'Fronde régionale · '+spec.name,spec.name+' ('+REGION_DATA[reg].name+') appelle publiquement les députés à rejeter vos textes territoriaux.','société')
   addChronicle(s,'fronde','Fronde de '+spec.name,spec.name+' ouvre un bras de fer régional en '+REGION_DATA[reg].name+'.')
  }else if(st&&st.trust>=48&&active){
   active.resolved=true
   log(s,'Apaisement régional · '+active.baronName,'La fronde en '+REGION_DATA[active.region].name+' est levée après reprise du dialogue.','société')
  }
 }

 // 2. Ministre / allié en rupture (si en gouvernement et un partenaire < 42 confiance)
 if(s.gov&&inPower(s)&&!s.v4.ruptureAlert){
  const shaky=allies(s.gov).find(id=>id!==s.me&&(s.parties[id].trust[s.me]??60)<42)
  if(shaky!==undefined&&s.t-(s.seen['v4_rupture']??-10)>=3){
   s.seen['v4_rupture']=s.t
   s.v4.ruptureAlert={partyId:shaky,name:s.parties[shaky].leader,tag:s.parties[shaky].tag,t:s.t,resolved:false}
   log(s,'Menace de démission · '+s.parties[shaky].tag,s.parties[shaky].leader+' menace de quitter le cabinet si sa ligne n’est pas entendue.','accord')
  }
 }else if(s.v4.ruptureAlert&&(!s.gov||!allies(s.gov).includes(s.v4.ruptureAlert.partyId))){
  s.v4.ruptureAlert=null
 }

 // 3. Pays voisins : dérive réaliste selon l'axe Souveraineté / Coopération et événements frontaliers
 const sov=me.x[3]||0
 for(const nb of NEIGHBORS){
  const d=s.v4.diplomacy[nb.id]
  let drift=0
  if(nb.id==='lydor'&&sov>=2)drift=-5
  if(nb.id==='marea'&&sov<=-1)drift=2
  if(nb.id==='severie'&&s.demo&&s.demo.borderControl<45)drift=-4
  if(s.terr?.neighborEvent?.neighbor===nb.id&&s.terr.neighborEvent.t===s.t){
   drift+=nb.id==='severie'?-10:nb.id==='lydor'?-8:4
  }
  if(drift){
   d.score+=drift
   updateDiploStatus(d)
  }
  // Effet économique/inflation réel si un voisin est en crise / embargo
  if(d.status==='crise'){
   d.crisisText=nb.id==='lydor'?'Surtaxe gazière et droits de douane du Lydor (+inflation, −activité).'
    :nb.id==='severie'?'Crise frontalière orientale avec Sévérie (pression d’accueil et tensions).'
    :nb.id==='marea'?'Blocus partiel des échanges maritimes avec Maréa (−commerce).'
    :'Suspension des conventions frontalières avec Valmont (−services).'
   if(nb.id==='lydor'){s.shock.power=(s.shock.power||0)-1.1;s.shock.trade=(s.shock.trade||0)-.5}
   else if(nb.id==='marea'){s.shock.trade=(s.shock.trade||0)-.65}
   else if(nb.id==='valmont'){s.shock.service=(s.shock.service||0)-.5}
   else{s.shock.calm=(s.shock.calm||0)-1.2}
  }else if(d.status==='tendue'){
   d.crisisText='Frictions diplomatiques avec '+nb.name+' : vigilance commerciale et frontalière.'
  }else{
   d.crisisText=''
  }
 }

 // 4. Fuites différées (1 à 3 trimestres après un pacte secret ou un scandale couvert)
 if(!s.v4.activeLeak){
  const leakedPact=s.v4.pacts.find(p=>!p.leaked&&s.t>=p.leakAt)
  if(leakedPact){
   leakedPact.leaked=true
   s.v4.activeLeak={kind:'pact',refId:leakedPact.id,title:'Fuite dans Le Courrier : pacte secret avec '+leakedPact.partyTag,
    text:'Le Courrier d’Astrée révèle votre accord de coulisses passé en '+date(leakedPact.t)+' avec '+leakedPact.partyName+' ('+leakedPact.concession+'). Les oppositions exigent des explications.',
    t:s.t,handled:false}
   log(s,'FUITE · Pacte secret révélé',s.v4.activeLeak.text,'parti')
   addChronicle(s,'scandale','Pacte secret révélé ('+leakedPact.partyTag+')','Le Courrier d’Astrée dévoile un accord de coulisses conclu avec '+leakedPact.partyName+'.')
  }else{
   const coveredScandal=s.v4.scandalHistory.find(sc=>sc.covered&&!sc.leaked&&s.t>=sc.leakAt)
   if(coveredScandal){
    coveredScandal.leaked=true
    s.v4.activeLeak={kind:'scandal',refId:coveredScandal.id,title:'Révélation : affaire étouffée (« '+coveredScandal.title+' »)',
     text:'Des documents confirment que vous aviez couvert l’affaire « '+coveredScandal.title+' » en '+date(coveredScandal.t)+'. La rédaction exige une réponse publique.',
     t:s.t,handled:false}
    log(s,'SCANDALE · Affaire couverte révélée',s.v4.activeLeak.text,'parti')
    addChronicle(s,'scandale','Affaire couverte révélée',coveredScandal.title+' éclate au grand jour dans Le Courrier d’Astrée.')
   }
  }
 }

 // 5. Déclenchement occasionnel d'un dilemme humain / scandale (à partir du trimestre start+2, max 1 tous les 5 trimestres)
 if(!s.v4.scandal&&s.t>=s.start+2&&s.t-(s.seen['v4_scandal']??-10)>=5){
  const roll=((s.config.seed^(s.t*2654435761))>>>0)%100
  if(roll<38){
   s.seen['v4_scandal']=s.t
   const tpl=SCANDAL_TEMPLATES[(s.t+s.config.seed)%SCANDAL_TEMPLATES.length]
   s.v4.scandal={...tpl,t:s.t,resolved:false,covered:false,leakAt:-1,leaked:false}
   log(s,'Affaire sensible · '+tpl.title,tpl.text,'parti')
  }
 }
}

const DIPLO_LABELS={allie:'Allié',neutre:'Neutre',tendue:'Tendue',crise:'Crise / Embargo'}
const BARON_BY_REGION=['fig_valroyal','fig_nord','fig_azurine','fig_hautes','fig_hautes','fig_azurine']

// --- Commandes V4 (toutes validées et déterministes) ---
function diploActCmd(s,payload){
 ensureV4(s)
 const cap=typeof roleCapability==='function'?roleCapability(s,'diplo_state'):{ok:inPower(s),why:'Seul un membre du gouvernement conduit une mission diplomatique officielle.'}
 check(cap.ok,cap.why)
 const {nbId,kind}=payload||{}
 const nb=NEIGHBORS.find(x=>x.id===nbId),d=s.v4.diplomacy[nbId]
 check(nb&&d&&['negotiate','retaliate'].includes(kind),'Action diplomatique invalide.')
 check((d.lastAct??-10)<s.t,'Mission déjà conduite avec '+nb.name+' ce trimestre.')
 spend(s,s.me,1)
 d.lastAct=s.t
 const me=s.parties[s.me]
 if(kind==='negotiate'){
  d.score+=15;updateDiploStatus(d)
  s.shock.trade=(s.shock.trade||0)+.45
  me.cred=limit(me.cred+1.5)
  log(s,'Diplomatie · '+nb.name,'Mission de dialogue réussie avec '+nb.name+' (statut : '+DIPLO_LABELS[d.status]+').','pays')
  addChronicle(s,'diplomatie','Accord diplomatique avec '+nb.name,'Apaisement des relations avec '+nb.name+' ('+DIPLO_LABELS[d.status]+').')
  setFeedback(s,'Négociation avec '+nb.name,'Immédiat : relations +15 ('+DIPLO_LABELS[d.status]+'), échanges soutenus (+0,45), crédibilité +1,5.','À suivre : la frontière s’apaise sur l’Atlas dès maintenant.','Atlas → '+nb.name)
 }else{
  d.score-=12;updateDiploStatus(d)
  me.pop=limit(me.pop+1.6);me.drive=(me.drive||0)+2
  s.shock.trade=(s.shock.trade||0)-.35
  log(s,'Riposte diplomatique · '+nb.name,me.tag+' durcit la ligne commerciale et frontalière face à '+nb.name+'.','pays')
  addChronicle(s,'diplomatie','Bras de fer avec '+nb.name,'Mesures de rétorsion prises face à '+nb.name+'.')
  setFeedback(s,'Riposte face à '+nb.name,'Immédiat : popularité +1,6 et dynamique +2, mais relations −12 ('+DIPLO_LABELS[d.status]+') et commerce sous tension.','À suivre : surveillez les hachures frontalières sur l’Atlas.','Atlas → '+nb.name)
 }
}

function regionCreditCmd(s,regIdx){
 ensureV4(s)
 check(int(regIdx,0,5),'Région invalide.')
 const me=s.parties[s.me]
 spend(s,s.me,1,1.0)
 me.local[regIdx]+=3.2
 s.regional[regIdx]=limit((s.regional[regIdx]||0)+2.6,-16,16)
 s.terr.regions[regIdx].mob=Math.max(0,(s.terr.regions[regIdx].mob||0)-8)
 const baronId=BARON_BY_REGION[regIdx]
 if(baronId&&s.figures?.[baronId]){
  s.figures[baronId].trust=limit(s.figures[baronId].trust+10,5,98)
  s.figures[baronId].mem.unshift({t:s.t,d:10,why:'Crédits & déplacement en '+REGION_DATA[regIdx].name})
  const fr=s.v4.frondes.find(f=>f.region===regIdx&&!f.resolved)
  if(fr&&s.figures[baronId].trust>=46)fr.resolved=true
 }
 addRegionHistory(s,regIdx,me.leader+' engage un plan de soutien local en '+REGION_DATA[regIdx].name+'.')
 log(s,'Soutien territorial · '+REGION_DATA[regIdx].name,me.tag+' débloque un programme d’appui local et rencontre les élus.','société')
 setFeedback(s,'Appui territorial · '+REGION_DATA[regIdx].short,'Immédiat : implantation +3,2, climat local apaisé (−8 mobilisation), confiance du baron +10.','À suivre : renforce vos intentions dans cette région à la clôture.','Atlas → '+REGION_DATA[regIdx].name)
}

function ruptureActCmd(s,choice){
 ensureV4(s)
 const r=s.v4.ruptureAlert
 check(r&&!r.resolved&&['concede','reframe','replace'].includes(choice),'Aucune crise ministérielle ouverte.')
 const partner=s.parties[r.partyId],me=s.parties[s.me]
 r.resolved=true
 if(choice==='concede'){
  partner.trust[s.me]=limit((partner.trust[s.me]??40)+14,5,96)
  me.coh=limit(me.coh-4,15,98)
  log(s,'Crise ministérielle · Concession','Vous cédez aux demandes de '+partner.leader+' ('+partner.tag+') pour stabiliser la coalition.','accord')
  setFeedback(s,'Coalition stabilisée (concession)','Immédiat : confiance de '+partner.tag+' +14, mais cohésion interne −4.','À suivre : la majorité reste soudée pour les prochains scrutins.','Pouvoir → Gouvernement')
 }else if(choice==='reframe'){
  me.cred=limit(me.cred+2);me.coh=limit(me.coh+3,15,98)
  partner.trust[s.me]=limit((partner.trust[s.me]??40)-4,5,96)
  log(s,'Crise ministérielle · Recadrage','Vous recadrez fermement '+partner.leader+' ('+partner.tag+') en conseil des ministres.','accord')
  setFeedback(s,'Ministre recadré','Immédiat : crédibilité +2 et cohésion +3, confiance '+partner.tag+' −4.','À suivre : surveillez leur jauge de confiance avant la prochaine loi.','Pouvoir → Gouvernement')
 }else{
  me.cred=limit(me.cred+3)
  partner.trust[s.me]=limit((partner.trust[s.me]??40)-14,2,96)
  if(s.gov)s.gov.jobs=s.gov.jobs.map((j,idx)=>idx>0&&j===r.partyId?s.me:j)
  log(s,'Remaniement · '+partner.tag,'Vous remplacez le ministre de '+partner.tag+' : la tension monte dans la majorité.','accord')
  setFeedback(s,'Remaniement décidé','Immédiat : portefeuille repris, crédibilité +3, mais rupture vive avec '+partner.tag+' (−14 confiance).','À suivre : risque de retrait si la confiance reste trop basse.','Pouvoir → Gouvernement')
 }
 s.v4.ruptureAlert=null
}

function scandalActCmd(s,choice){
 ensureV4(s);if(typeof ensureV6==='function')ensureV6(s)
 const sc=s.v4.scandal
 check(sc&&!sc.resolved&&['cover','drop','audit','publish','conditional'].includes(choice),'Aucun scandale en cours.')
 const me=s.parties[s.me]
 // Les faits pré-existent de manière déterministe dans la simulation avant la réponse du joueur
 const truthHash=((s.config.seed^(sc.t*37+13))>>>0)%3 // 0: faute établie, 1: blanchi, 2: incertain
 const truth=sc.truth||(['guilty','cleared','unclear'][truthHash])
 sc.truth=truth
 sc.resolved=true
 sc.choice=choice
 if(choice==='cover'){
  sc.covered=true
  sc.leakAt=s.t+1+(((s.config.seed+s.t*17)>>>0)%3)
  sc.verdict=truth==='guilty'?'Affaire couverte (risque élevé si les pièces sortent)':'Affaire étouffée malgré des zones d’ombre'
  me.coh=limit(me.coh+5,15,98);me.cred=limit(me.cred-3)
  s.v4.scandalHistory.unshift({...sc})
  log(s,'Affaire étouffée · '+sc.title,'Vous choisissez de couvrir votre proche. La loyauté interne tient, mais la presse enquête.','parti')
  addChronicle(s,'scandale','Affaire couverte : '+sc.title,'Décision de protéger un proche malgré les questions de la presse.')
  setFeedback(s,'Affaire couverte','Immédiat : cohésion interne maintenue, crédibilité fragilisée (−3).','Risque actif : Le Courrier d’Astrée pourrait obtenir les justificatifs dans 1 à 3 trimestres.','Médias → Le Courrier d’Astrée')
 }else if(choice==='drop'){
  sc.covered=false
  sc.verdict=truth==='cleared'?'Sanction immédiate (l’intéressé a ensuite été blanchi par les pièces)':'Faute sanctionnée dès l’ouverture du dossier'
  me.cred=limit(me.cred+4);me.pop=limit(me.pop+1.2);me.coh=limit(me.coh-7,15,98)
  s.v4.scandalHistory.unshift({...sc})
  log(s,'Sanction publique · '+sc.title,'Vous écartez immédiatement le cadre mis en cause. La presse salue la fermeté, votre appareil gronde.','parti')
  addChronicle(s,'scandale','Cadre écarté : '+sc.title,'Sanction exemplaire saluée par les médias au prix d’une tension interne.')
  setFeedback(s,'Proche écarté publiquement','Immédiat : crédibilité renforcée, tension interne dans le mouvement.','À suivre : aucune fuite ultérieure sur ce dossier.','Carrière → Mon parti & Programme')
 }else if(choice==='audit'){
  sc.covered=false
  const established=truth==='guilty'
  sc.verdict=established?'Suspension conservatoire puis faute établie par l’audit':truth==='cleared'?'Suspension conservatoire puis mise hors de cause après audit':'Audit ouvert : incertitude non levée à ce stade'
  me.cred=limit(me.cred+3);me.coh=limit(me.coh-2,15,98)
  s.v4.scandalHistory.unshift({...sc})
  log(s,'Suspension conservatoire & audit · '+sc.title,sc.verdict+'.','parti')
  addChronicle(s,'scandale','Audit indépendant : '+sc.title,sc.verdict+'.')
  setFeedback(s,'Suspension conservatoire décidée','Immédiat : procédure régulière lancée ('+sc.verdict+').','À suivre : la presse respecte le cadre d’enquête et votre cohésion interne résiste.','Carrière → Engagements')
 }else if(choice==='publish'){
  sc.covered=false
  const clean=truth==='cleared'
  sc.verdict=clean?'Justificatifs publiés : aucune irrégularité constatée':truth==='guilty'?'Justificatifs publiés : dépenses contestées confirmées, remboursement exigé':'Justificatifs publiés : quelques zones grises commentées'
  me.cred=limit(me.cred+(clean?4:1));me.pop=limit(me.pop+(clean?1.5:-.6));me.money=round(Math.max(0,me.money-(clean?0:.3)))
  s.v4.scandalHistory.unshift({...sc})
  log(s,'Transparence volontaire · '+sc.title,sc.verdict+'.','parti')
  addChronicle(s,'scandale','Publication des justificatifs : '+sc.title,sc.verdict+'.')
  setFeedback(s,'Justificatifs publiés','Immédiat : '+sc.verdict+'.','À suivre : votre transparence protège durablement votre crédibilité médiatique.','Médias → Le Courrier d’Astrée')
 }else{
  // conditional : défense publique sous condition de contrôle
  sc.covered=truth==='guilty'
  if(truth==='guilty')sc.leakAt=s.t+2
  sc.verdict=truth==='guilty'?'Défense sous condition fragilisée par les vérifications':'Défense sous condition de contrôle : affaire classée sans faute établie'
  me.cred=limit(me.cred+(truth==='guilty'?-1.5:2));me.coh=limit(me.coh+2,15,98)
  s.v4.scandalHistory.unshift({...sc})
  log(s,'Défense sous contrôle · '+sc.title,'Vous maintenez votre confiance dans l’attente des vérifications comptables ('+sc.verdict+').','parti')
  addChronicle(s,'scandale','Défense conditionnelle : '+sc.title,sc.verdict+'.')
  setFeedback(s,'Défense sous condition de contrôle','Immédiat : '+sc.verdict+'.','À suivre : '+(truth==='guilty'?'si des pièces sortent, la presse vous rappellera votre parole.':'la procédure reste maîtrisée.'),'Pouvoir → Coulisses')
 }
 s.v4.scandal=null
}

function secretPactCmd(s,payload){
 ensureV4(s)
 const {partyId,concession}=payload||{}
 const partner=s.parties[partyId],me=s.parties[s.me]
 check(me.seats>0,'Au moins un siège à l’Assemblée est requis pour négocier un accord parlementaire.')
 check(partner&&partyId!==s.me&&partner.seats>0,'Partenaire invalide pour un accord de coulisses.')
 check(!s.v4.pacts.some(p=>p.partyId===partyId&&!p.used),'Un accord discret est déjà en cours avec '+partner.tag+'.')
 spend(s,s.me,1,.6)
 const leakDelay=1+(((s.config.seed+s.t*31+partyId*7)>>>0)%3)
 const pact={
  id:'pact_'+s.t+'_'+partyId,partyId,partyTag:partner.tag,partyName:partner.name,
  concession:concession||('Contrepartie ciblée sur '+areas[partner.goals[0]]+' et calendrier territorial'),
  t:s.t,leakAt:s.t+leakDelay,leaked:false,handled:false,used:false
 }
 s.v4.pacts.unshift(pact)
 partner.trust[s.me]=limit((partner.trust[s.me]??50)+6,5,96)
 memory(s,partyId,s.me,5,'Entente discrète en coulisses')
 addChronicle(s,'coulisses','Accord discret avec '+partner.tag,'Entente négociée avec '+partner.name+' ('+pact.concession+').')
 setFeedback(s,'Accord discret conclu ('+partner.tag+')','Immédiat : '+partner.tag+' se montre favorable à votre prochain scrutin en échange d’une contrepartie ('+pact.concession+'), sans garantie mécanique.','Risque de fuite : Le Courrier d’Astrée pourrait révéler la démarche dans 1 à 3 trimestres.','Pouvoir → Coulisses')
}

function leakActCmd(s,choice){
 ensureV4(s)
 const lk=s.v4.activeLeak
 check(lk&&!lk.handled&&['deny','own','counter'].includes(choice),'Aucune fuite médiatique active.')
 const me=s.parties[s.me]
 lk.handled=true
 if(choice==='deny'){
  me.cred=limit(me.cred-5);me.pop=limit(me.pop-1.5)
  log(s,'Fuite · Démenti fragile','Votre démenti face aux pièces du Courrier convainc difficilement les rédactions.','parti')
  setFeedback(s,'Démenti publié','Immédiat : crédibilité −5, popularité −1,5 (les pièces restent crédibles).','À suivre : la séquence se referme progressivement.','Médias → Le Courrier')
 }else if(choice==='own'){
  me.cred=limit(me.cred-1);me.pop=limit(me.pop+.5)
  log(s,'Fuite · Transparence assumée','Vous assumez publiquement la discussion politique au nom de l’efficacité parlementaire.','parti')
  setFeedback(s,'Choix assumé en transparence','Immédiat : crédibilité −1 seulement, popularité +0,5 grâce à la franchise.','À suivre : la crise retombe dès ce trimestre.','Médias → Le Courrier')
 }else{
  me.drive=(me.drive||0)+2.4;me.cred=limit(me.cred-2.5)
  for(const q of s.parties)if(q.id!==s.me&&closeness(me,q)<48)q.trust[s.me]=limit((q.trust[s.me]??40)-4,2,96)
  log(s,'Fuite · Contre-attaque médiatique','Vous dénoncez une manœuvre orchestrée par vos adversaires sur L’Agora.','parti')
  setFeedback(s,'Contre-attaque offensive','Immédiat : dynamique +2,4 auprès de votre base, crédibilité −2,5, adversaires crispés.','À suivre : la polémique alimente L’Agora.','Médias → Studio & L’Agora')
 }
 s.v4.activeLeak=null
}

function tvDebateCmd(s,payload){
 ensureV4(s);if(typeof ensureV6==='function')ensureV6(s)
 const {rivalId,momentum,quote,promiseLabel}=payload||{}
 const me=s.parties[s.me],rival=s.parties[rivalId]
 check(rival&&int(momentum,0,100),'Résultat de débat invalide.')
 check(!me.debated&&!(s.v6?.liveDebate?.t===s.t&&s.v6.liveDebate.done),'Vous avez déjà participé au Grand Débat télévisé ce trimestre.')
 spend(s,s.me,1,.5)
 me.debated=true
 const won=momentum>=52
 const margin=Math.abs(momentum-50)
 const popDelta=won?round(1.6+Math.min(2.0,margin*.08)):round(-1.2-Math.min(1.2,margin*.05))
 const credDelta=won?round(1.2+Math.min(1.4,margin*.06)):round(-0.9-Math.min(1.0,margin*.04))
 const driveDelta=won?round(1.8+Math.min(2.0,margin*.08)):round(-0.8)
 me.pop=limit(me.pop+popDelta)
 me.cred=limit(me.cred+credDelta)
 me.drive=(me.drive||0)+driveDelta
 const debRec={t:s.t,rivalName:rival.leader,rivalTag:rival.tag,score:momentum,won,quote:quote||'',done:true}
 s.v4.debates.unshift(debRec)
 if(s.v6)s.v6.liveDebate=debRec
 if(promiseLabel&&typeof recordCommitment==='function'){
  recordCommitment(s,{id:'debate_'+s.t,source:'Grand Débat TV',kind:'moyen',dueT:s.t+4,label:promiseLabel,quote:quote||promiseLabel,status:'Promis'})
 }
 log(s,'Grand Débat TV · '+me.tag+' vs '+rival.tag,won?`Jauge de plateau : ${momentum}\u00a0% jugent ${me.leader} plus convaincant que ${rival.leader} (ne constitue pas un sondage national).`:`Jauge de plateau : ${rival.leader} devance ${me.leader} (${100-momentum}\u00a0% contre ${momentum}\u00a0%).`,'parti')
 addChronicle(s,'debat','Grand Débat face à '+rival.leader,won?'Prestation télévisée convaincante ('+momentum+'\u00a0%) face à '+rival.name+'.':'Débat disputé ('+momentum+'\u00a0%) face à '+rival.name+'.')
 setFeedback(s,'Grand Débat TV · '+momentum+'\u00a0% sur le plateau','Immédiat : 1\u00a0PA et 0,50\u00a0M\u00a0C engagés ; écho médiatique '+(won?'favorable':'contrasté')+' (la jauge de plateau n’est ni un sondage national ni un scrutin).','À suivre : consultez les réactions contrastées des publics dans Médias.','Médias → Grand Débat TV')
}
