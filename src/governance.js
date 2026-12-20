// V5 Jalon 4 : Réalisme gouvernemental profond
// 7 Portefeuilles ministériels (compétence, loyauté, remaniement), Décrets & bilans ex-post,
// Cycle budgétaire PLF (7 enveloppes), 5 Corps intermédiaires vivants, 4 Traités bilatéraux & Stratégie d'Opposition.

const MINISTRIES_V5=[
 {id:'eco',name:'Économie & Finances',effect:'Confiance économique & taux',area:1,names:['Laurent Delacroix','Hélène Mercier','Victor Garnier'],portraits:['p11','p03','p14']},
 {id:'sante',name:'Santé',effect:'Hôpitaux & accès aux soins',area:3,names:['Nadia Mansouri','Béatrice Laurent','Antoine Giraud'],portraits:['p02','p07','p13']},
 {id:'travail',name:'Travail & Industrie',effect:'Emploi, Bréval & dialogue social',area:2,names:['Karim Belkacem','Sonia Diallo','Moussa Traoré'],portraits:['p10','p04','p12']},
 {id:'ecologie',name:'Écologie & Énergie',effect:'Transition, rail & capacité électrique',area:6,names:['Margaux Vasseur','Clara Moreau','Julien Mercier'],portraits:['p05','p01','p09']},
 {id:'interieur',name:'Intérieur & Justice',effect:'Sécurité, libertés & institutions',area:9,names:['Romain Chevalier','Aïcha Benali','Éric Takahashi'],portraits:['p15','p06','p16']},
 {id:'education',name:'Éducation & Recherche',effect:'Écoles, universités & qualifications',area:4,names:['Lin Mei-Ling','David Kowalski','Hélène Delvaux'],portraits:['p08','p14','p03']},
 {id:'etranger',name:'Affaires étrangères',effect:'Diplomatie, voisins & traités',area:11,names:['Éric Takahashi','Clara Moreau','Philippe Renaud'],portraits:['p16','p01','p11']}
]

const SOCIAL_GROUPS_V5=[
 {id:'syndicats',name:'Confédération syndicale (CSIA)',leader:'Kamel Haddad',portrait:'fig_syndicat',baseMood:52,axis:0,dir:-1,desc:'Salaires, retraites, hôpitaux et garanties industrielles (Bréval).'},
 {id:'patronat',name:'Fédération patronale d’Astrée',leader:'Valérie Deschamps',portrait:'fig_patronat',baseMood:54,axis:0,dir:1,desc:'Compétitivité des PME, fiscalité, énergie et visibilité budgétaire.'},
 {id:'maires',name:'Association des maires d’Astrée',leader:'Claire-Lise Garnier',portrait:'fig_valroyal',baseMood:56,axis:4,dir:-1,desc:'Dotations communales, logement, transports locaux et répartition de l’accueil.'},
 {id:'hopital',name:'Collectif hospitalier',leader:'Dr Nadia Mansouri',portrait:'p02',baseMood:48,axis:0,dir:-1,desc:'Effectifs aux urgences, lits ouverts et gardes dans les Hautes-Terres.'},
 {id:'agricole',name:'Coordination agricole',leader:'Philippe Renaud',portrait:'p11',baseMood:50,axis:3,dir:1,desc:'Eau dans les Plaines, récoltes, coûts du carburant et accords commerciaux.'}
]

const TREATIES_V5=[
 {id:'lydor_energy',nb:'lydor',title:'Accord énergétique & gazier',desc:'Sécurise les volumes de gaz et plafonne les surtaxes douanières industrielles.',
  bonus:'Inflation −0,25 pt · Énergie +1,2 / trim.',fx:{power:1.2,price:-.25,trade:.25},defaultActive:true},
 {id:'valmont_rail',nb:'valmont',title:'Corridor ferroviaire & coopération santé',desc:'Liaisons transfrontalières rapides et échanges de praticiens hospitaliers.',
  bonus:'Services +0,9 · Croissance +0,15 / trim.',fx:{service:.9,prod:.35},defaultActive:true},
 {id:'marea_research',nb:'marea',title:'Pacte portuaire, recherche & défense',desc:'Interconnexion maritime Port-Azurine–Maréa, brevets ouverts et sûreté maritime.',
  bonus:'Commerce +0,55 · Productivité +0,5 / trim.',fx:{trade:.55,prod:.5},defaultActive:false},
 {id:'severie_mig',nb:'severie',title:'Pacte frontalier & réadmission migratoire',desc:'Coordination des contrôles à l’est et traitement conjoint des dossiers d’asile.',
  bonus:'Contrôle frontières +2 · Apaisement +0,8 / trim.',fx:{migrationBorder:.9,calm:.8},defaultActive:false}
]

function buildMinisters(s){
 const g=s.gov
 const members=g&&g.members?.length?g.members:[s.me]
 // Respecter les titulaires réels des 5 portefeuilles de coalition + répartir les 2 supplémentaires sur les partenaires membres
 const slotParty=idx=>{
  if(g&&Array.isArray(g.jobs)&&g.jobs.length>=5){
   const map=[g.jobs[1],g.jobs[2],g.jobs[2],g.jobs[3],g.jobs[4],members[Math.min(1,members.length-1)],members[Math.min(2,members.length-1)]]
   const pId=map[idx]
   if(members.includes(pId))return pId
  }
  return members[idx%members.length]??s.me
 }
 return MINISTRIES_V5.map((m,idx)=>{
  const partyId=slotParty(idx)
  const p=s.parties[partyId]||s.parties[s.me]
  const pickIdx=(partyId+idx)%m.names.length
  const trustToPm=g&&partyId!==g.pm?(p.trust[g.pm]??60):82
  return {
   id:m.id,name:m.name,holder:m.names[pickIdx],portrait:m.portraits[pickIdx],
   partyId,competence:limit(58+((partyId*13+idx*7)%26),46,88),
   loyalty:Math.round(limit(trustToPm,34,92)),lastReshuffle:-10
  }
 })
}

function initV5(s){
 const groupsState={}
 for(const sg of SOCIAL_GROUPS_V5){
  groupsState[sg.id]={mood:sg.baseMood,lastAct:-10,strike:false}
 }
 const treaties={}
 for(const tr of TREATIES_V5){
  treaties[tr.id]={active:tr.defaultActive,since:tr.defaultActive?s.start:-1,lastAct:-10}
 }
 return {
  ministers:buildMinisters(s),
  plfEnvelopes:MINISTRIES_V5.map(()=>0), // -1 (Économies), 0 (Stable), +1 (Priorité)
  plfSubmittedT:-1,
  socialGroups:groupsState,
  treaties,
  decrees:[],          // {id, title, enactedT, status:'decrets'|'montee'|'evaluee', verdict:''}
  shadowCabinet:false, // Cabinet fantôme activé en opposition
  counterBudgetT:-10,
  inquiryT:-10,
  frontPages:[]        // Archives des Unes du Courrier d'Astrée
 }
}

function ensureV5(s){
 if(!s)return s
 if(!s.v5)s.v5=initV5(s)
 if(!s.v5.ministers||s.v5.ministers.length!==7)s.v5.ministers=buildMinisters(s)
 const govSig=s.gov?(s.gov.pm+':'+s.gov.members.join(',')+':'+(s.gov.jobs||[]).join(',')):''
 if(s.gov&&(s.v5.ministerGovSig!==govSig||s.v5.ministers.some(m=>!s.gov.members.includes(m.partyId)))){
  syncCabinetMinisters(s,true,s.v5.ministerGovSig!==govSig)
  s.v5.ministerGovSig=govSig
 }
 if(!s.v5.plfEnvelopes||s.v5.plfEnvelopes.length!==7)s.v5.plfEnvelopes=MINISTRIES_V5.map(()=>0)
 if(!s.v5.socialGroups)s.v5.socialGroups=initV5(s).socialGroups
 if(!s.v5.treaties)s.v5.treaties=initV5(s).treaties
 if(!s.v5.decrees)s.v5.decrees=[]
 if(!s.v5.frontPages)s.v5.frontPages=[]
 return s
}

function syncCabinetMinisters(s,skipEnsure=false,govChanged=false){
 if(!skipEnsure)ensureV5(s)
 if(!s.gov||!s.gov.members?.length)return
 const rebuilt=buildMinisters(s)
 const wasAllSame=s.gov.members.length>1&&s.v5.ministers.every(x=>x.partyId===s.gov.pm)
 s.v5.ministers.forEach((m,idx)=>{
  const target=rebuilt[idx]
  const reshuffledHere=m.lastReshuffle>=s.gov.since
  if(!s.gov.members.includes(m.partyId)||wasAllSame||(govChanged&&!reshuffledHere)){
   m.partyId=target.partyId
   m.holder=target.holder
   m.portrait=target.portrait
   m.loyalty=target.loyalty
  }
 })
}

function recordDecreeLifecycle(s,b){
 ensureV5(s)
 if(b.repeal||!policies[b.id])return
 s.v5.decrees=s.v5.decrees.filter(d=>d.id!==b.id)
 s.v5.decrees.unshift({id:b.id,title:policies[b.id].title,enactedT:s.t,status:'decrets',verdict:''})
 s.v5.decrees.length=Math.min(18,s.v5.decrees.length)
}

function tickV5Quarter(s){
 ensureV5(s)
 // Archiver la Une du Courrier d'Astrée
 if(typeof frontPageHeadline==='function'){
  const fp=frontPageHeadline(s)
  if(!s.v5.frontPages.some(x=>x.t===s.t)){
   s.v5.frontPages.unshift({t:s.t,kicker:fp.kicker,title:fp.title,lead:fp.lead,theme:fp.theme})
   s.v5.frontPages.length=Math.min(16,s.v5.frontPages.length)
  }
 }
 if(s.t<=s.start)return
 syncCabinetMinisters(s)

 // 1. Effets réels des 7 ministres (compétence & loyauté)
 if(s.gov){
  let avgComp=0
  for(const m of s.v5.ministers){
   avgComp+=m.competence
   if(m.partyId!==s.gov.pm){
    const tr=s.parties[m.partyId]?.trust?.[s.gov.pm]??55
    m.loyalty=Math.round(limit(m.loyalty*.65+tr*.35,18,96))
   }
  }
  avgComp/=s.v5.ministers.length
  if(avgComp>=68)s.shock.service=(s.shock.service||0)+.35
  else if(avgComp<54)s.shock.service=(s.shock.service||0)-.35
 }

 // 2. Effets réels des 7 enveloppes PLF ADOPTÉES (jamais celles d'un brouillon rejeté ou provisoire !)
 if(!s.provisional&&s.v6?.enactedEnvelopes){
  const plfNet=sum(s.v6.enactedEnvelopes) // -7..+7
  if(plfNet>2){s.shock.service=(s.shock.service||0)+.4;s.m.rate=round(limit(s.m.rate+.06,1,8.5))}
  else if(plfNet<-2){s.shock.service=(s.shock.service||0)-.45;s.m.confidence=limit(s.m.confidence+1.2);s.m.rate=round(limit(s.m.rate-.06,1,8.5))}
 }

 // 3. Traités bilatéraux actifs (effets réels chaque trimestre)
 for(const tr of TREATIES_V5){
  const st=s.v5.treaties[tr.id]
  if(!st?.active)continue
  const dip=s.v4?.diplomacy?.[tr.nb]
  if(dip&&dip.status==='crise'){
   st.active=false
   log(s,'Traité suspendu · '+tr.title,'La crise frontalière avec '+NEIGHBORS.find(n=>n.id===tr.nb).name+' entraîne la suspension de l’accord.','pays')
   continue
  }
  for(const [k,v] of Object.entries(tr.fx)){
   if(k==='migrationBorder'&&s.demo)s.demo.borderControl=limit(s.demo.borderControl+v,10,95)
   else s.shock[k]=(s.shock[k]||0)+v*.55
  }
 }

 // 4. Évolution des 5 corps intermédiaires & risque réel de mobilisation
 for(const sg of SOCIAL_GROUPS_V5){
  const st=s.v5.socialGroups[sg.id]
  let delta=0
  if(sg.id==='syndicats')delta=s.m.inflation>4.5?-3:s.m.variation[0]>0.2?2:-.5
  if(sg.id==='patronat')delta=s.m.growth>1.4?2.5:debtPct(s.m)>94?-2.5:0
  if(sg.id==='maires')delta=s.m.housing<45?-2.5:s.m.services>58?2:0
  if(sg.id==='hopital')delta=s.m.services<48?-3.5:s.m.services>62?2.5:-.5
  if(sg.id==='agricole')delta=s.m.inflation>5?-2:1
  st.mood=Math.round(limit(st.mood+delta,12,95))
  if(st.mood<34&&!st.strike){
   st.strike=true
   s.shock.calm=(s.shock.calm||0)-1.8
   log(s,'Mobilisation · '+sg.name,sg.leader+' appelle à une journée d’action faute de concertation.','société')
  }else if(st.mood>=46&&st.strike){
   st.strike=false
  }
 }

 // 5. Suivi des décrets d'application & bilan ex-post (1 à 3 trimestres après promulgation)
 for(const dec of s.v5.decrees){
  const age=s.t-dec.enactedT
  if(dec.status==='decrets'&&age>=1){
   dec.status='montee'
   log(s,'Décrets publiés · '+dec.title,'Les décrets d’application de « '+dec.title+' » entrent en vigueur dans les territoires.','loi')
  }else if(dec.status==='montee'&&age>=3){
   dec.status='evaluee'
   const good=s.m.services>=52||s.m.growth>=1.0||s.m.tension<=55
   dec.verdict=good?'Succès mesuré : effets conformes aux objectifs dans les territoires.':'Effet mitigé : résultats freinés par la conjoncture ou la capacité de chantier.'
   log(s,'Bilan ex-post · '+dec.title,dec.verdict,'loi')
   addChronicle(s,'bilan','Évaluation : '+dec.title,dec.verdict)
  }
 }
}

// --- Commandes V5 (100 % déterministes et validées) ---
function reshuffleCmd(s,payload){
 ensureV5(s)
 check(s.gov&&inPower(s),'Seul un membre du gouvernement peut conduire un remaniement.')
 const {portId,partyId}=payload||{}
 const idx=s.v5.ministers.findIndex(m=>m.id===portId)
 check(idx>=0&&s.gov.members.includes(partyId),'Portefeuille ou parti allié invalide.')
 const m=s.v5.ministers[idx]
 check((m.lastReshuffle??-10)<s.t,'Ce portefeuille a déjà été remanié ce trimestre.')
 spend(s,s.me,1)
 const prevParty=m.partyId
 const spec=MINISTRIES_V5[idx]
 const nextIdx=(spec.names.indexOf(m.holder)+1)%spec.names.length
 m.partyId=partyId;m.holder=spec.names[nextIdx];m.portrait=spec.portraits[nextIdx]
 m.competence=limit(m.competence+10,62,92);m.loyalty=partyId===s.me?90:76;m.lastReshuffle=s.t
 const me=s.parties[s.me]
 if(prevParty!==partyId&&prevParty!==s.me){
  s.parties[prevParty].trust[s.me]=limit((s.parties[prevParty].trust[s.me]??50)-10,4,96)
  memory(s,prevParty,s.me,-10,'Portefeuille retiré lors du remaniement')
 }
 if(partyId!==s.me&&partyId!==prevParty){
  s.parties[partyId].trust[s.me]=limit((s.parties[partyId].trust[s.me]??50)+8,4,96)
  memory(s,partyId,s.me,8,'Nouveau portefeuille attribué')
 }
 me.cred=limit(me.cred+1.5)
 log(s,'Remaniement · '+m.name,m.holder+' ('+s.parties[partyId].tag+') est nommé à la tête du ministère '+m.name+'.','accord')
 addChronicle(s,'gouvernement','Remaniement · '+m.name,m.holder+' remplace le titulaire précédent ('+s.parties[partyId].tag+').')
 setFeedback(s,'Remaniement · '+m.name,'Immédiat : '+m.holder+' ('+s.parties[partyId].tag+') nommé (compétence '+m.competence+'/100, loyauté '+m.loyalty+'/100).','À suivre : '+(prevParty!==partyId&&prevParty!==s.me?s.parties[prevParty].tag+' accuse le coup (−10 confiance).':'L’efficacité du ministère progresse dès ce trimestre.'),'Pouvoir → Gouvernement & Budget')
}

function plfAdjustCmd(s,payload){
 ensureV5(s)
 check(s.gov&&s.gov.pm===s.me,'Seul le Premier ministre arbitre les enveloppes du PLF.')
 const {idx,val}=payload||{}
 check(int(idx,0,6)&&int(val,-1,1),'Enveloppe PLF invalide.')
 s.v5.plfEnvelopes[idx]=val
 s.v5.plfSubmittedT=s.t
 // Synchronise l'orientation macro avec la somme des enveloppes
 const total=sum(s.v5.plfEnvelopes)
 const frame=total>=2?1:total<=-2?2:0
 if(s.provisional||s.budgetYear<Math.floor(s.t/4))s.budget={kind:'budget',frame,actor:s.me}
 setFeedback(s,'Enveloppe PLF ajustée · '+MINISTRIES_V5[idx].name,'Immédiat : arbitrage '+(val>0?'Priorité (+1)':val<0?'Économies (−1)':'Équilibre (0)')+' enregistré (0\u00a0PA).','À suivre : orientation globale du PLF = '+frames[frame]+'.','Pouvoir → Gouvernement & Budget')
}

function concertCmd(s,payload){
 ensureV5(s);if(typeof ensureV6==='function')ensureV6(s)
 const groupId=typeof payload==='string'?payload:payload?.groupId
 const choiceId=typeof payload==='string'?null:payload?.choiceId
 const spec=SOCIAL_GROUPS_V5.find(x=>x.id===groupId),st=s.v5.socialGroups[groupId]
 check(spec&&st,'Corps intermédiaire introuvable.')
 check((st.lastAct??-10)<s.t,'Entretien déjà mené avec '+spec.name+' ce trimestre.')
 const neg=typeof SOCIAL_NEGOTIATIONS_V6!=='undefined'?SOCIAL_NEGOTIATIONS_V6[groupId]:null
 const opt=neg?(neg.options.find(o=>o.id===choiceId)||neg.options[0]):null
 spend(s,s.me,1)
 st.lastAct=s.t
 const moodDelta=opt?opt.mood:14
 st.mood=Math.round(limit(st.mood+moodDelta,12,96))
 if(st.mood>=46)st.strike=false
 s.shock.calm=(s.shock.calm||0)+(opt?.calm??1.2)
 if(opt?.conf)s.m.confidence=limit(s.m.confidence+opt.conf)
 if(opt?.service)s.shock.service=(s.shock.service||0)+opt.service
 s.parties[s.me].cred=limit(s.parties[s.me].cred+(opt?.cred??1.2))
 if(opt?.commitment&&typeof recordCommitment==='function'){
  recordCommitment(s,{id:'soc_'+groupId+'_'+s.t,source:'social',kind:'moyen',dueT:s.t+3,label:opt.commitment,quote:spec.leader+' ('+spec.name+') : '+neg.demand,status:'En application'})
 }
 const summary=opt?opt.label+' ('+spec.leader+') · climat social : '+st.mood+'/100.':'Table ronde avec '+spec.leader+' : climat apaisé ('+st.mood+'/100).'
 log(s,'Dialogue social · '+spec.name,summary,'société')
 setFeedback(s,'Entretien · '+spec.name,'Immédiat : '+summary,'À suivre : '+(opt?.commitment?'engagement inscrit dans votre registre (Carrière → Engagements).':'échange documenté sans engagement budgétaire.'),'Pouvoir → Coulisses')
}

function treatyCmd(s,payload){
 ensureV5(s);if(typeof ensureV6==='function')ensureV6(s)
 const cap=typeof roleCapability==='function'?roleCapability(s,'treaty'):{ok:!!(s.gov&&s.gov.pm===s.me),why:'Seul le chef du gouvernement peut ratifier ou suspendre un traité au nom d’Astrée.'}
 check(cap.ok,cap.why)
 const {treatyId,action}=payload||{}
 const spec=TREATIES_V5.find(x=>x.id===treatyId),st=s.v5.treaties[treatyId]
 check(spec&&st&&['sign','suspend'].includes(action),'Traité bilatéral invalide.')
 check((st.lastAct??-10)<s.t,'Décision déjà prise sur ce traité ce trimestre.')
 spend(s,s.me,1)
 st.lastAct=s.t
 const dip=s.v4.diplomacy[spec.nb],nbName=NEIGHBORS.find(n=>n.id===spec.nb).name
 if(action==='sign'){
  st.active=true;st.since=s.t
  dip.score+=10;updateDiploStatus(dip)
  s.parties[s.me].cred=limit(s.parties[s.me].cred+1.8)
  log(s,'Traité signé · '+spec.title,'Astrée et '+nbName+' ratifient « '+spec.title+' » ('+spec.bonus+').','pays')
  addChronicle(s,'diplomatie','Traité : '+spec.title,'Accord bilatéral ratifié avec '+nbName+'.')
  setFeedback(s,'Traité ratifié · '+nbName,'Immédiat : '+spec.bonus+' et relations +10 avec '+nbName+'.','À suivre : effets actifs chaque trimestre tant que la frontière reste apaisée.','Atlas → '+nbName)
 }else{
  st.active=false
  dip.score-=14;updateDiploStatus(dip)
  s.parties[s.me].pop=limit(s.parties[s.me].pop+1.2)
  log(s,'Traité suspendu · '+spec.title,'Astrée suspend « '+spec.title+' » avec '+nbName+'.','pays')
  addChronicle(s,'diplomatie','Suspension : '+spec.title,'Suspension de l’accord bilatéral avec '+nbName+'.')
  setFeedback(s,'Traité suspendu · '+nbName,'Immédiat : accord rompu, relations −14 avec '+nbName+', popularité souverainiste +1,2.','À suivre : risque de tension frontalière sur l’Atlas.','Atlas → '+nbName)
 }
}

function shadowCabinetCmd(s){
 ensureV5(s)
 check(!inPower(s),'Le Cabinet fantôme est réservé à l’opposition.')
 check(!s.v5.shadowCabinet,'Votre Cabinet fantôme est déjà constitué.')
 spend(s,s.me,1)
 s.v5.shadowCabinet=true
 s.parties[s.me].cred=limit(s.parties[s.me].cred+3.5)
 s.parties[s.me].drive=(s.parties[s.me].drive||0)+2.5
 log(s,'Cabinet fantôme · '+s.parties[s.me].tag,s.parties[s.me].leader+' présente ses 7 porte-parole thématiques face au gouvernement.','parti')
 addChronicle(s,'opposition','Création du Cabinet fantôme','Organisation d’une équipe d’alternance de 7 porte-parole.')
 setFeedback(s,'Cabinet fantôme constitué','Immédiat : crédibilité +3,5 et dynamique +2,5.','À suivre : renforce l’impact de vos contre-budgets et commissions d’enquête.','Pouvoir → Gouvernement & Budget')
}

function counterBudgetCmd(s,frame){
 ensureV5(s)
 check(!inPower(s)&&int(frame,0,2),'Le contre-budget est réservé à l’opposition.')
 check(s.t-(s.v5.counterBudgetT??-10)>=2,'Vous avez déjà présenté un contre-budget récemment.')
 spend(s,s.me,1)
 s.v5.counterBudgetT=s.t
 const boost=s.v5.shadowCabinet?1.35:1
 s.parties[s.me].cred=limit(s.parties[s.me].cred+2.8*boost)
 s.parties[s.me].pop=limit(s.parties[s.me].pop+1.4*boost)
 log(s,'Contre-budget · '+s.parties[s.me].tag,'L’opposition publie un contre-budget (« '+frames[frame]+' ») chiffré face à la majorité.','parti')
 setFeedback(s,'Contre-budget publié ('+frames[frame]+')','Immédiat : crédibilité '+signed(2.8*boost)+', popularité '+signed(1.4*boost)+'.','À suivre : repris par Le Courrier d’Astrée face aux comptes du gouvernement.','Médias → Le Courrier')
}

function inquiryCmd(s){
 ensureV5(s)
 check(!inPower(s)&&s.gov&&s.parties[s.me].seats>0,'Une commission d’enquête d’opposition exige un gouvernement en place et au moins un député.')
 check(s.t-(s.v5.inquiryT??-10)>=3,'Une commission d’enquête est déjà en cours ou trop récente.')
 spend(s,s.me,1)
 s.v5.inquiryT=s.t
 const found=(((s.config.seed+s.t*97)>>>0)%100)<(s.v5.shadowCabinet?68:52)
 const me=s.parties[s.me]
 if(found){
  s.m.approval=limit(s.m.approval-4.5)
  me.pop=limit(me.pop+2.4);me.cred=limit(me.cred+2.5);me.drive=(me.drive||0)+3
  log(s,'Commission d’enquête · Révélations !','La commission menée par '+me.tag+' révèle des irrégularités de gestion au sein du cabinet sortant !','parti')
  addChronicle(s,'opposition','Enquête parlementaire retentissante','Révélations affaiblissant l’approbation du gouvernement (−4,5 pts).')
  setFeedback(s,'Révélations en commission d’enquête !','Immédiat : approbation du cabinet −4,5 pts, popularité +2,4, crédibilité +2,5.','À suivre : moment propice pour préparer une motion de censure ou un débat TV.','Pouvoir → Hémicycle & Votes')
 }else{
  me.cred=limit(me.cred+1.2)
  log(s,'Commission d’enquête · Auditions publiées','Les auditions conduites par '+me.tag+' éclairent la dépense publique sans irrégularité majeure établie.','parti')
  setFeedback(s,'Auditions parlementaires publiées','Immédiat : crédibilité +1,2 (aucune irrégularité majeure découverte).','À suivre : renforce votre image de contrôle démocratique.','Pouvoir → Gouvernement & Budget')
 }
}
