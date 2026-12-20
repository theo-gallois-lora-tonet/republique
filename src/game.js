function log(s,title,body,type='pays'){
 s.news.unshift({title,body,t:s.t,type});s.news.length=Math.min(220,s.news.length)
}
function setFeedback(s,title,immediate,pending,where){
 s.feedback={t:s.t,title,immediate,pending,where}
}

const defaults={mode:2,me:0,scenario:-1,diff:'standard',personal:0,seed:1234,founder:false,homeRegion:0}

function makeParty(p,i,seatsVal,isHuman){
 return {
  ...clone(p),
  id:i,
  controller:isHuman?'human':'bot',
  seats:seatsVal,
  ap:3,
  money:round(5+seatsVal*.23),
  spent:0,
  pop:50,
  cred:55,
  coh:76,
  rupture:0,
  org:seatsVal>0?limit(24+seatsVal*1.2,18,72):14,
  supporters:seatsVal>0?Math.round(1400+seatsVal*220):1100,
  homeRegion:REGION_IDS.find(r=>REGION_DATA[r].stronghold.includes(i))??(i%6),
  image:[...p.x],
  mem:[],
  trust:[],
  local:REGION_IDS.map(()=>0),
  record:GROUP_IDS.map(()=>0),
  drive:0,
  tenure:0,
  passed:0,
  wait:0,
  promises:[],
  postedAgora:false
 }
}

function create(settings={}){
 const raw={...defaults,...settings}
 raw.diff=diffKey(raw.diff)
 const c=clone(raw)
 const {mode,scenario,diff,seed}=c
 const founder=!!c.founder||mode===4
 check(int(mode,0,4)&&int(scenario,-1,2)&&Object.hasOwn(DIFFS,diff)&&int(seed,1,4294967295)&&int(c.personal,0,4),'Configuration invalide.')
 check(int(c.homeRegion??0,0,5),'Région d’ancrage invalide.')

 const ctx=scenario===-1?generateContext(seed,mode,diff):null
 const sc=scenario>=0?scenarios[scenario]:null
 const seatDist=ctx?ctx.seats:sc[2]
 check(founder||int(c.me,0,profiles.length-1),'Parti de départ invalide.')

 const t=ctx?ctx.startT:(mode===1||scenario===1?10:0)
 const leg=ctx?ctx.leg:(mode===4?12:16)
 const pres=ctx?ctx.pres:(t+(mode===1?10:sc[8]))
 const president=ctx?ctx.president:3

 const parties=profiles.map((p,i)=>makeParty(p,i,seatDist[i],!founder&&c.me===i))
 // Initialisation des matrices de confiance réalistes (voisins ~75-84, opposés ~2-10)
 for(const p of parties){
  p.trust=parties.map(q=>initialTrust(p,q))
 }
 if(ctx?.trustOffsets){
  for(let i=0;i<parties.length;i++)for(let j=0;j<parties.length;j++){
   if(i!==j)parties[i].trust[j]=limit(parties[i].trust[j]+ctx.trustOffsets[i][j],2,92)
  }
 }

 const s={
  config:c,me:founder?parties.length:c.me,mode,scenario,diff,randomCtx:ctx,
  start:t,t,initial:seatDist.slice(),leg,pres,president,
  rng:{world:seed,ai:seed^0x54357,poll:seed^0x51abb,election:seed^0x65655},
  revision:0,phase:'action',commands:[],parties,
  m:economy(scenario,diff,ctx),
  demo:initDemo(),
  regional:ctx?ctx.regional.slice():REGION_IDS.map(()=>0),
  climate:axes.map(()=>0),
  gov:null,failures:0,lastDissolve:-10,dissolved:false,
  budgetYear:t?Math.floor(t/4):-1,frame:0,provisional:false,
  accounts:[],laws:[],pending:[],queue:[],news:[],votes:[],archive:[],history:[],
  lastElection:null,seen:{},follow:[],organisation:3,learn:mode===0?1:0,
  terr:null,press:initPress(),feedback:null,v1Base:null,
  foundationPrep:{local:0,supporters:0,attempts:0}
 }
 s.terr=initTerritories(s)

 if(founder){
  const spec=c.custom||{name:'Nouveau Mouvement',tag:'NM',color:'#1c6e7d',leader:'Alex Mercier',goals:[0,3,7],x:[0,-1,-1,0,-1],line:'Mouvement citoyen émergent'}
  check([spec.name,spec.tag,spec.leader].every(y=>typeof y==='string'&&y.trim().length>0&&y.length<=35)&&spec.tag.length<=5&&!profiles.some(a=>a.tag===spec.tag)&&/^#[0-9a-f]{6}$/i.test(spec.color),'Nom, sigle unique et dirigeant requis pour fonder un mouvement.')
  check(spec.goals.length===3&&unique(spec.goals)&&spec.goals.every(g=>int(g,0,areas.length-1))&&spec.x.length===5&&spec.x.every(a=>int(a,-3,3)),'Trois priorités distinctes et cinq axes valides requis.')
  addPartyToState(s,{...spec,controller:'human',seats:0,money:4.2,org:17,supporters:1400,homeRegion:c.homeRegion??0,localBoost:7})
 }else if(c.custom){
  const p=s.parties[s.me]
  const {name,tag:tg,color,leader,goals,x}=c.custom
  check([name,tg,leader].every(y=>typeof y==='string'&&y.trim().length>0&&y.length<=35)&&tg.length<=5&&!profiles.some(a=>a.id!==s.me&&a.tag===tg)&&/^#[0-9a-f]{6}$/i.test(color),'Nom, sigle unique et dirigeant requis.')
  check(goals.length===3&&unique(goals)&&goals.every(g=>int(g,0,areas.length-1))&&x.length===5&&x.every(a=>int(a,-3,3)),'Trois priorités distinctes requises.')
  p.rupture=distance(x,p.x)+goals.filter(g=>!p.goals.includes(g)).length*.35
  Object.assign(p,{name,tag:tg,color,leader,goals:[...goals],x:[...x],image:[...x],orientation:inferOrientation(x)})
  // Recalculer la confiance initiale bilatérale après personnalisation de la ligne !
  for(const q of s.parties){
   if(q.id===p.id)continue
   q.trust[p.id]=initialTrust(q,p)
   p.trust[q.id]=initialTrust(p,q)
  }
 }

 if(scenario===2){
  s.laws=[{...draft('isoler',2),age:1,work:1,dur:6,start:t-1,paid:1,delay:0}]
  s.regional[5]=4;s.parties[2].trust[3]=74
 }
 if(ctx?.preLaws?.length){
  for(const lid of ctx.preLaws){
   const l=policies[lid]
   if(l&&!s.laws.some(x=>x.id===lid))s.laws.push({...draft(lid,0),age:1,work:Math.min(1,l.lag),dur:l.life,start:t-1,paid:Math.max(0,l.cost/4),delay:0})
  }
 }

 // Installation initiale d'un cabinet si Express, Scénario B, mode Percée (0 siège) ou tirage aléatoire en cours de mandat
 if(t||(ctx?.installedGov)||founder){
  const cand=combinations(s,[],founder?[s.me]:[])[0]
  if(scenario===1||(!ctx&&t&&!founder)){
   const o=offer(s,0,[0,2,3])
   o.program=['hopital','rail','former'];install(s,o)
   s.gov.since=0
   if(scenario===1){
    s.gov.grace=t+1
    s.gov.pledges[0].due=t-2;s.gov.pledges[1].due=t-1
    for(const q of s.gov.pledges.slice(0,2))breakDeal(s,q)
    s.regional[4]=-8;s.m.services=41
    log(s,'Accord fragilisé','Le cabinet sortant doit encore livrer le rail et les équipes hospitalières.','accord')
   }
  }else if(cand){
   install(s,counter(s,cand))
   s.gov.since=Math.max(0,t-2)
  }
 }

 log(s,'Ouverture de la session',ctx?ctx.title+' · '+ctx.desc:sc[1])
 // Paysage politique élargi facultatif (+2 formations : Libertés publiques & Coopératives et métiers, sans inventer de sièges)
 if(c.expandedLandscape&&typeof EXTRA_PARTIES_V6!=='undefined'){
  for(const ep of EXTRA_PARTIES_V6){
   if(!s.parties.some(q=>q.tag===ep.tag)){
    const donor=by(s.parties.filter(q=>q.seats>=8&&q.id!==s.me),q=>q.seats)[0]
    const transfer=donor&&!founder?4:0
    if(donor&&transfer)donor.seats-=transfer
    addPartyToState(s,{...ep,controller:'bot',seats:transfer,homeRegion:ep.tag==='LP'?0:1,localBoost:4})
   }
  }
 }
 // Défis facultatifs (La voix décisive · Cent jours · Du bassin à l'Assemblée)
 if(c.challenge==='voix_decisive'){
  s.leg=s.start+4
  const pMe=s.parties[s.me]
  if(pMe&&pMe.seats>15){
   const diffS=pMe.seats-13;pMe.seats=13
   const rx=s.parties.find(q=>q.id!==s.me&&q.seats>5);if(rx)rx.seats+=diffS
  }
  s.gov=null
 }else if(c.challenge==='cent_jours'){
  s.leg=s.start+1
  if(!s.gov&&s.parties[s.me].seats>0){
   const team=combinations(s,[s.me],[],s.me)[0]
   if(team)install(s,counter(s,team))
  }
 }else if(c.challenge==='bassin_assemblee'){
  s.leg=s.start+8
  triggerBreval(s)
 }
 s.origin=clone(s.m);s.initialSeats=s.parties[s.me].seats
 ensureV3(s)
 if(typeof ensureV6==='function')ensureV6(s)
 open(s)
 checkMilestones(s)
 return s
}

function open(s){
 s.shock={};s.budget=null;s.motion=null;s.round=0;s.phase='action';s.locked=false
 if(typeof ensureV6==='function'){ensureV6(s);s.v6.budgetTalk=null;s.v6.lastWithdrawnInSession=[]}
 for(const p of s.parties){p.ap=3;p.spent=0;p.checked=false;p.debated=false;p.censure=false;p.postedAgora=false}
 s.forecast=forecast(s);s.plan=s.forecast.deficit
 opinions(s);s.poll=ballot(s);s.poll.seats=dhondt(s.poll.votes)
 s.history.push({t:s.t,pct:s.poll.pct.slice(),gap:s.m.inflation,u:s.m.unemployment,debt:debtPct(s.m),approval:s.m.approval})
 if(s.history.length>40)s.history.shift()
 if(!s.gov&&!s.dissolved){consultations(s)}
 openCrisis(s)
 openTerritoriesQuarter(s)
 openPressQuarter(s)
 if(typeof tickV4Quarter==='function')tickV4Quarter(s)
 if(typeof tickV5Quarter==='function')tickV5Quarter(s)
 if(typeof tickV6Quarter==='function')tickV6Quarter(s)
 prepare(s)
}

function finish(s){
 s.feedback=null
 tickTerritories(s)
 const rec=settle(s)
 partyUpdate(s);updateClimate(s);opinions(s)
 const m=s.m,d=s.last.old
 const inflDiff=m.inflation-d.inflation
 const inflSentence=Math.abs(inflDiff)<0.05
  ?'Inflation quasi stable · '+fmt(m.inflation)+'\u00a0% sur un an (variation inférieure à 0,1\u00a0pt).'
  :(inflDiff<0?'Inflation en recul (les prix montent moins vite)':'Accélération des prix')+' · '+fmt(m.inflation)+'\u00a0% sur un an ('+signed(inflDiff)+'\u00a0pt).'
 const uDiff=m.unemployment-d.unemployment
 const uSentence=Math.abs(uDiff)<0.05
  ?'Chômage quasi stable · '+fmt(m.unemployment)+'\u00a0% de la population active.'
  :(uDiff<0?'Recul du chômage':'Hausse du chômage')+' · '+fmt(m.unemployment)+'\u00a0% ('+signed(uDiff)+'\u00a0pt).'
 s.summary=[
  inflSentence,
  uSentence,
  (rec.deficit>=0?'Déficit':'Excédent')+' de '+fmt(Math.abs(rec.deficit),2)+'\u00a0Md\u00a0C. Dette à '+fmt(debtPct(m))+'\u00a0% du PIB.',
  ...rec.notes.slice(0,2)
 ]
 // Ne jamais masquer un texte retiré dans le bilan du trimestre !
 const wdThisT=(s.v6?.withdrawnBills||[]).filter(w=>w.t===s.t)
 for(const w of wdThisT)s.summary.push('Texte retiré : '+w.title+' ('+w.reason+').')
 const important=s.votes.find(v=>v.t===s.t&&v.pass&&!v.title.startsWith('Budget'))
 if(important)s.summary.push(important.title+' · adopté avec '+important.yes+' voix.')
 log(s,'Bilan du '+date(s.t),s.summary.slice(0,3).join(' '),'pays')
 if(s.t+1===s.pres)presidential(s)
 else afterPresident(s)
}

function afterPresident(s){
 if(s.t+1===s.leg){
  for(const p of s.parties)for(const g of p.promises)if(!g.done)p.cred=limit(p.cred-3)
  legislative(s)
  s.archive.unshift({t:s.t,seats:s.result.seats,gdp:s.m.gdp,debt:s.m.debt,pct:s.result.pct});s.archive.length=Math.min(24,s.archive.length)
 }else s.phase='rapport'
}

function nextQuarter(s){
 if(s.phase==='bilan'){
  s.mode=3;s.gov=null;s.failures=0;s.consultStart=null;s.initialSeats=s.parties[s.me].seats;s.origin=clone(s.m)
  for(const p of s.parties){p.promises=[];p.passed=0;p.wins=[]}
 }
 s.feedback=null
 s.t++;open(s)
}

function personal(s){
 const p=s.parties[s.me]
 return [null,s.gov?.pm===s.me,s.president===s.me,p.passed>=2,p.seats>=1][s.config.personal]
}

function consultCommand(s,type,d){
 const i=s.me
 if(type==='editOffer'||type==='negotiate'){
  validateOffer(s,d);check(d.pm===i&&s.round<3,'Trois offres au maximum.')
  s.offer=clone(d);s.drafted=false
  if(type==='negotiate'){
   if(!s.round)spend(s,i,1)
   s.round++;s.drafted=true
   s.draftOffer=counter(s,d)
   const e=endorsement(s,d)
   log(s,'Offre de '+tag(s,i),allies(d).map(j=>tag(s,j)).join(' · ')+' · '+e.n+' voix favorables.','accord')
   setFeedback(s,'Offre transmise ('+s.round+'/3)','Immédiat : '+e.n+' voix favorables sur 100 ('+(e.ok?'accord complet':'des partenaires demandent des ajustements')+').','En attente : vous pouvez soumettre l’offre à l’investiture ou étudier la contre-offre.','Bureau → Accord de gouvernement')
   if(s.learn)s.learn=5
  }
 }else if(type==='invest'){
  const o=d===1?s.invite:d===2?s.rival:s.offer
  check(o&&(d===1||d===2||d===0&&s.drafted),'Adressez une offre avant l’investiture.')
  invest(s,o)
  if(s.phase==='action'){
   if(s.learn)s.learn=3
   if(s.gov)setFeedback(s,'Gouvernement investi','Immédiat : majorité constituée ('+seats(s,allies(s.gov))+' voix) avec '+allies(s.gov).map(j=>tag(s,j)).join(', ')+'.','En attente : les trois engagements du pacte devront être votés avant leurs échéances.','Pouvoir → Gouvernement & Budget')
  }
 }else if(type==='oppose'){
  if(s.rival&&endorsement(s,s.rival).ok)invest(s,s.rival)
  else{
   const team=by(seatedIds(s).filter(x=>x!==s.me),j=>s.parties[j].seats)
   if(team.length){
    const o=offer(s,team[0],[team[0]])
    if(endorsement(s,o).ok)invest(s,o)
   }
   s.phase='action'
  }
  s.learn=0
  setFeedback(s,'Choix de l’opposition','Immédiat : vous siégez dans l’opposition. Vous pouvez déposer des alternatives, critiquer les votes et préparer une censure constructive.','En attente : aucun budget ne relève de votre signature, mais vos votes pèsent en séance.','Pouvoir → Hémicycle & Votes')
 }else if(type==='delay'){
  s.phase='action';s.learn=0
  log(s,'Consultations suspendues','Les affaires courantes restent en place.','accord')
 }else check(false)
}

function attemptFoundationCmd(s,d){
 const cur=s.parties[s.me]
 check(s.parties.length<12,'Nombre maximal de formations atteint.')
 check(d&&[d.name,d.tag,d.leader].every(y=>typeof y==='string'&&y.trim().length>0&&y.length<=35)&&d.tag.length<=5&&/^#[0-9a-f]{6}$/i.test(d.color),'Nom, sigle (5 car. max), couleur et dirigeant requis.')
 check(!s.parties.some(q=>q.tag.toLowerCase()===d.tag.trim().toLowerCase()),'Ce sigle existe déjà.')
 check(Array.isArray(d.goals)&&d.goals.length===3&&unique(d.goals)&&d.goals.every(g=>int(g,0,areas.length-1)),'Trois priorités distinctes requises.')
 check(Array.isArray(d.x)&&d.x.length===5&&d.x.every(a=>int(a,-3,3)),'Positions sur 5 axes (−3 à +3) requises.')
 check(int(d.homeRegion,0,5),'Région d’ancrage invalide.')
 const ev=evaluateFoundation(s,d)
 if(!ev.ready){
  spend(s,s.me,1,Math.min(.5,cur.money))
  s.foundationPrep.attempts++
  log(s,'Fondation refusée · '+d.name,'Le projet n’a pas réuni les conditions nécessaires : '+ev.reasons[0],'parti')
  setFeedback(s,'Échec de la fondation','Immédiat : tentative rejetée ('+ev.reasons.length+' condition(s) manquante(s) : '+ev.reasons[0]+').','Pour retenter : '+ev.actionsToRetry[0],'Carrière → Mon parti & Programme')
  return
 }
 spend(s,s.me,1,ev.neededFunds)
 const oldId=s.me,oldParty=s.parties[oldId],followed=ev.followSeats
 const splitMoney=round(Math.min(oldParty.money,Math.max(Math.min(oldParty.money,1.2),Math.min(oldParty.money*.45,2.4+followed*.15))))
 oldParty.money=round(Math.max(0,oldParty.money-splitMoney))
 oldParty.seats-=followed
 oldParty.controller='bot'
 oldParty.coh=limit(oldParty.coh-8,15,96)
 // Si l'ancien parti était dans le gouvernement et perd des sièges, vérifier la majorité
 if(s.gov&&allies(s.gov).includes(oldId)&&seats(s,allies(s.gov))<51){
  s.gov=null;s.provisional=true;s.failures=0;s.consultStart=null
  log(s,'Majorité rompue par la scission','Le départ de '+followed+' député(s) fait tomber la coalition sous 51 sièges.','accord')
 }
 const np=addPartyToState(s,{
  name:d.name.trim(),tag:d.tag.trim().toUpperCase(),color:d.color,leader:d.leader.trim(),
  goals:d.goals,x:d.x,homeRegion:d.homeRegion,seats:followed,
  controller:'human',ap:Math.max(0,oldParty.ap),money:splitMoney,
  org:limit(18+Math.round(ev.supporters/180),16,45),supporters:ev.supporters,localBoost:Math.max(5,ev.localSupport)
 })
 s.me=np.id
 s.foundationPrep={local:0,supporters:0,attempts:0}
 log(s,'Fondation de '+np.name+' ('+np.tag+')',np.leader+' lance un nouveau mouvement ancré en '+REGION_DATA[d.homeRegion].name+' avec '+followed+' député(s) rallié(s) et '+fmt(np.money,2)+'\u00a0M\u00a0C transférés (sans doublon). '+oldParty.name+' conserve '+oldParty.seats+' siège(s), '+fmt(oldParty.money,2)+'\u00a0M\u00a0C et poursuit son activité.','parti')
 setFeedback(s,'Nouveau mouvement fondé : '+np.name,'Immédiat : vous dirigez '+np.tag+' ('+followed+' siège(s), '+fmt(np.money,2)+'\u00a0M\u00a0C). '+oldParty.name+' conserve '+oldParty.seats+' siège(s) et ses engagements passés.',followed===0?'À 0 siège, recrutez, répondez à la presse et menez campagne pour franchir le seuil de 4 % aux législatives.':'Vous pouvez siéger, négocier et bâtir votre propre programme.','Carrière → Mon parti & Programme')
}

function actions(s,type,d){
 const i=s.me,p=s.parties[i],g=s.gov
 if(type==='critique'){
  const v=s.votes.find(v=>v.code===d&&v.pass&&v.author!==i&&s.t-v.t<=4)
  check(v&&!p.attacks?.includes(d),'Sélectionnez un vote récent encore inédit en campagne.')
  spend(s,i,1,.65)
  const contested=v.no+v.abstain>=30||s.m.approval<42
  p.drive+=contested?3:-1;p.cred=limit(p.cred+(contested?1:-2))
  ;(p.attacks??=[]).push(d);p.attacks=p.attacks.slice(-20)
  if(v.author!==undefined)memory(s,v.author,i,-6,'Attaque publique')
  log(s,'Critique de '+p.tag,v.title+' · '+(contested?'La contestation trouve un écho.':'Le large consensus affaiblit la critique.'),'parti')
 }else if(type==='bill'){
  const b=draft(d.id,i,{...params(d),repeal:!!d.repeal})
  fileBill(s,b)
  setFeedback(s,'Texte déposé : '+billTitle(b),'Immédiat : 1 PA consommé, texte inscrit en file parlementaire (aucun crédit engagé avant le vote).','En attente : vote en séance '+(policies[b.id].lag>1?'après 1 trimestre de préparation (éligible au '+date(s.t+1)+')':'à la clôture de ce trimestre')+'.','Pouvoir → Lois & Mesures')
  if(s.learn)s.learn=6
 }else if(type==='withdrawBill'){
  check(s.queue.some(b=>b.actor===i&&b.id===d));s.queue=s.queue.filter(b=>b.actor!==i||b.id!==d)
 }else if(type==='campaign')campaign(s,i,d)
 else if(type==='recruit')recruit(s,i,d)
 else if(type==='petition')petitionV6Cmd(s,d)
 else if(type==='rally')gather(s,i)
 else if(type==='inspect')inspect(s,i)
 else if(type==='mediate')mediate(s,i,d)
 else if(type==='answer')respond(s,i,d)
 else if(type==='press')answerPress(s,d)
 else if(type==='agora')postAgora(s,d)
 else if(type==='pressStudio')pressStudioCmd(s,d)
 else if(type==='figureAct')figureAction(s,d)
 else if(type==='updateProgram')updateProgramCmd(s,d)
 else if(type==='diploAct')diploActCmd(s,d)
 else if(type==='regionCredit')regionCreditCmd(s,d)
 else if(type==='ruptureAct')ruptureActCmd(s,d)
 else if(type==='scandalAct')scandalActCmd(s,d)
 else if(type==='secretPact')secretPactCmd(s,d)
 else if(type==='leakAct')leakActCmd(s,d)
 else if(type==='tvDebate')tvDebateCmd(s,d)
 else if(type==='reshuffle')reshuffleCmd(s,d)
 else if(type==='plfAdjust')plfAdjustCmd(s,d)
 else if(type==='concert')concertCmd(s,d)
 else if(type==='treaty')treatyCmd(s,d)
 else if(type==='shadowCabinet')shadowCabinetCmd(s)
 else if(type==='counterBudget')counterBudgetCmd(s,d)
 else if(type==='inquiry')inquiryCmd(s)
 else if(type==='budgetStrategy')budgetStrategyCmd(s,d)
 else if(type==='withdrawnAct')withdrawnBillActionCmd(s,d)
 else if(type==='neighborInfluence')neighborInfluenceCmd(s,d)
 else if(type==='primeChoice')primeChoiceCmd(s,d)
 else if(type==='hundredStep')hundredDaysStepCmd(s,d)
 else if(type==='breval')brevalAction(s,d)
 else if(type==='localChoice')resolveLocalChoice(s,d)
 else if(type==='prepFound'){
  check(int(d,0,5),'Région invalide.')
  spend(s,i,1,.5)
  s.foundationPrep.local=round((s.foundationPrep.local||0)+2.5)
  s.foundationPrep.supporters=(s.foundationPrep.supporters||0)+650
  p.local[d]+=2.2
  log(s,'Comité de fondation · '+REGION_DATA[d].name,p.leader+' rassemble des soutiens locaux en vue d’un nouveau mouvement.','parti')
  setFeedback(s,'Comité de soutien renforcé','Immédiat : +650 adhérents et +2,5 soutiens locaux en '+REGION_DATA[d].name+' (0,5 M C).','En attente : vérifiez l’état de faisabilité avant de lancer officiellement la fondation.','Carrière → Mon parti & Programme')
 }else if(type==='foundParty')attemptFoundationCmd(s,d)
 else if(type==='debate'){
  check(!p.debated&&int(d,0,2));spend(s,i,1,.8);p.debated=true
  const boost=[s.m.growth>1&&s.m.approval>=45,s.m.inflation>4||s.gov?.broken,s.m.tension>=48][d]
  p.pop=limit(p.pop+(boost?3:-2));p.drive+=boost?3:-1
  log(s,'Débat · '+p.tag,boost?'Le diagnostic convainc le public.':'Les chiffres contredisent la prise de position.','parti')
 }else if(type==='programme'){
  check(!p.promises.length&&Array.isArray(d)&&d.length===3&&unique(d)&&d.every(id=>typeof id==='string'&&Object.hasOwn(policies,id)),'Trois engagements distincts requis.')
  spend(s,i,1);p.promises=d.map(id=>({id,done:false}));p.drive+=3
  log(s,'Programme de '+p.tag,d.map(id=>policies[id].title).join(' · '),'parti')
  setFeedback(s,'Programme électoral publié','Immédiat : vos 3 engagements sont publics (+3 de dynamique).','En attente : chaque promesse tenue avant les législatives renforce votre crédibilité (+3) ; un manquement la réduit (−3).','Carrière → Engagements')
 }else if(type==='congress'){
  check(d.length===5&&d.every(x=>int(x,-3,3))&&!same(d,p.x),'Aucun changement de position.')
  spend(s,i,1)
  const shift=distance(p.x,d)
  p.cred=limit(p.cred-4*shift);p.rupture+=shift;p.x=[...d];p.orientation=inferOrientation(d)
  if(p.image)p.image=p.image.map((v,k)=>round(v*.4+d[k]*.6))
  log(s,'Congrès de '+p.tag,'Nouvelle ligne ('+p.orientation+'). Crédibilité '+signed(-4*shift)+' points.','parti')
  setFeedback(s,'Congrès terminé','Immédiat : nouvelle orientation « '+p.orientation+' », image perçue réalignée, crédibilité '+signed(-4*shift)+' pts.','En attente : vos partenaires et électeurs ajustent progressivement leur lecture de votre parti.','Carrière → Mon parti & Programme')
 }else if(type==='budget'){
  check(g&&g.pm===i&&int(d,0,2)&&(s.provisional||s.budgetYear<Math.floor(s.t/4)),'Le chef du gouvernement propose le budget à l’ouverture de l’exercice.')
  s.budget={kind:'budget',frame:d,actor:i}
 }else if(type==='motion'){
  check(g&&!inPower(s)&&!p.censure&&!s.motion&&p.seats>0,'Une seule motion par trimestre dans l’opposition avec au moins un député.')
  validateOffer(s,d);check(d.pm!==g.pm&&allies(d).includes(i)&&endorsement(s,d).ok,'Désignez un remplaçant avec l’accord de chaque partenaire.')
  spend(s,i,1);p.censure=true;s.motion={actor:i,kind:'censure',o:clone(d)}
 }else if(type==='leave'){
  check(g&&allies(g).includes(i));withdraw(s,i);s.budget=null
 }else if(type==='dissolve'){
  check(s.president===i);dissolve(s)
 }else if(type==='pact'){
  const b=s.queue.find(b=>b.actor===i&&b.id===d.id)
  check(b&&partyIds(s).includes(d.i)&&i!==d.i&&s.parties[d.i].seats>0&&!b.deal?.includes(d.i))
  const u=utility(s,b,d.i)
  check(u.score>=-3&&(s.parties[d.i].trust[i]??50)>=44,'Le partenaire demande une modification du texte ou une médiation préalable.')
  spend(s,i,1);(b.deal??=[]).push(d.i);memory(s,d.i,i,2,'Soutien ponctuel')
  log(s,'Accord de vote',tag(s,d.i)+' soutient '+billTitle(b)+' dans sa rédaction actuelle.','accord')
 }else if(type==='end'){
  s.feedback=null
  if(!s.gov)s.provisional=true
  closeCrisis(s);bots(s);agenda(s)
 }else check(false)
}

function execute(s,c){
 check(c&&c.actor===s.me&&c.phase===s.phase&&c.revision===s.revision&&c.id===s.config.seed+'-'+s.revision,'Ordre périmé, répété ou envoyé par un autre groupe.')
 const {type,data:d}=c
 if(type==='skip'&&s.learn)s.learn=0
 else if(type==='toggleAdvisor'){ensureV3(s);s.profile.advisorOn=!s.profile.advisorOn}
 else if(type==='withdrawnAct'&&(s.phase==='résultat'||stagePhase(s.phase)))withdrawnBillActionCmd(s,d)
 else if(type==='updateProgram'&&stagePhase(s.phase))updateProgramCmd(s,d)
 else if(type==='ruptureAct'&&stagePhase(s.phase))ruptureActCmd(s,d)
 else if(type==='scandalAct'&&stagePhase(s.phase))scandalActCmd(s,d)
 else if(type==='leakAct'&&stagePhase(s.phase))leakActCmd(s,d)
 else if(type==='press'&&stagePhase(s.phase))answerPress(s,d)
 else if(type==='pressStudio'&&stagePhase(s.phase))pressStudioCmd(s,d)
 else if(type==='agora'&&stagePhase(s.phase))postAgora(s,d)
 else if(s.phase==='formation')consultCommand(s,type,d)
 else if(s.phase==='action')actions(s,type,d)
 else if(s.phase==='vote'&&type==='amend')proposeAmendment(s,d)
 else if(s.phase==='vote'&&type==='cast')cast(s,d)
 else if(s.phase==='résultat'&&type==='next'){s.feedback=null;advanceVote(s)}
 else if(s.phase==='signature'&&type==='sign'){
  check(int(d,0,2)&&s.president===s.me)
  const b=s.agenda[0];s.after='next';s.feedback=null
  if(d===1){check(!b.read);b.read=true;s.after='vote'}
  else if(court(s,b))log(s,'Censure de la Cour',court(s,b),'vote')
  else{enact(s,b);if(d===2)log(s,'Décision de la Cour','Compétence, procédure et garanties conformes.','vote')}
  advanceVote(s)
 }else if(s.phase==='duel'&&type==='signal'){
  const a=s.race;check(d===-1||a.duo.includes(d)&&!a.duo.includes(s.me))
  if(!a.duo.includes(s.me))a.signals[s.me]=d
  s.feedback=null
  a.final=ballot(s,'pres',a.duo,a.signals);electPresident(s,by(a.duo,j=>a.final.votes[j])[0])
 }else if(s.phase==='présidence'&&type==='next'){s.feedback=null;afterPresident(s)}
 else if(['rapport','bilan'].includes(s.phase)&&type==='next'){s.learn=0;s.feedback=null;nextQuarter(s)}
 else check(false,'Cette procédure est fermée.')
 s.revision++;s.commands.push(c)
 checkMilestones(s)
}
const stagePhase=ph=>ph==='action'||ph==='formation'
function command(s,type,data=null){return {type,data,actor:s.me,phase:s.phase,revision:s.revision,id:s.config.seed+'-'+s.revision}}
function reduce(s,c){
 const next=clone({...s,commands:[]});next.commands=s.commands.slice()
 execute(next,clone(c));invariant(next);return next
}
function invariant(s){
 check(s.parties.length>=6&&sum(s.parties.map(p=>p.seats))===100&&s.parties.every(p=>int(p.seats,0,100)&&int(p.ap,0,3)&&p.money>=0&&p.spent<=6),'Ressources incohérentes.')
 check(s.parties.every(p=>p.local.length===REGION_IDS.length&&p.record.length===GROUP_IDS.length&&p.trust.length===s.parties.length),'Dimensions partis/territoires incohérentes.')
 check(Object.values(s.m).every(v=>Array.isArray(v)?v.flat().every(Number.isFinite):Number.isFinite(v))&&s.m.debt>=0&&s.m.gdp>0,'Comptes incohérents.')
 const a=s.accounts.at(-1)
 if(a)check(Math.abs(a.start+a.total-a.revenue-a.end)<1e-6&&Math.abs(a.end-s.m.debt)<1e-6,'Écart comptable.')
 check(unique(s.laws.map(b=>b.id))&&unique(s.pending.map(b=>b.id)))
}

// Migration contrôlée d'une sauvegarde V1 (format 2) vers V2 (format 3) après rejeu bit-à-bit V1
function migrateV1(v1,rawV1){
 const s=clone(v1)
 // Mapper explicitement la difficulté V1 (0=Découverte, 1=Standard, 2=Expert -> JAMAIS Difficile !)
 const v1DiffMap=['decouverte','standard','expert']
 s.diff=v1DiffMap[s.diff]||'standard'
 s.config={...s.config,diff:s.diff,founder:false,homeRegion:0}
 s.demo=initDemo()
 s.lastElection=null
 s.feedback={t:s.t,title:'Partie V1 importée en V2',immediate:'Votre partie historique (6 partis, comptes, lois et calendrier exacts) a été migrée sans perte.',pending:'Les nouveautés V2 (carte enrichie, boîte de réception, recherche, aides ⓘ) sont actives dès maintenant.',where:'Bureau'}
 s.v1Base=clone(rawV1)
 s.commands=[]
 s.foundationPrep={local:0,supporters:0,attempts:0}
 s.parties=s.parties.map((p,i)=>{
  const ref=profiles[i]||profiles[0]
  return {
   ...p,
   orientation:ref.orientation,
   pattern:ref.pattern,
   electorate:ref.electorate,
   alliesHint:ref.alliesHint,
   redLines:ref.redLines,
   atypical:ref.atypical,
   org:p.seats>0?limit(24+p.seats*1.2,18,72):14,
   supporters:Math.round(1400+p.seats*220),
   homeRegion:REGION_IDS.find(r=>REGION_DATA[r].stronghold.includes(i))??0,
   image:[...p.x],
   postedAgora:false
  }
 })
 if(s.poll&&!s.poll.regionalTurnout){
  s.poll.regionalTurnout=REGION_IDS.map(()=>s.poll.turnout||72)
  s.poll.regionalVotes=s.poll.regional.map(r=>r.map(v=>Math.round(v*35000)))
 }
 for(const l of [...s.laws,...s.pending,...s.queue])if(l.clause===undefined)l.clause=0
 s.terr=initTerritories(s)
 if(s.crisis?.id?.startsWith('forge'))triggerBreval(s)
 s.press=initPress()
 openPressQuarter(s)
 ensureV3(s)
 if(typeof ensureV6==='function')ensureV6(s)
 checkMilestones(s)
 invariant(s)
 return s
}

const version=3
function pack(s){return {game:'République',version,config:s.config,base:s.v1Base||null,commands:s.commands}}
function unpack(data){
 const x=typeof data==='string'?JSON.parse(data):data
 check(x&&x.game==='République','Format de fichier non reconnu. La partie en cours est préservée.')
 if(x.version===2){
  // Rejeu déterministe V1 puis migration contrôlée V2
  const v1=V1Engine.unpack(x)
  return migrateV1(v1,x)
 }
 check(x.version===version,'Version incompatible ('+x.version+'). La partie en cours est préservée.')
 check(Array.isArray(x.commands)&&x.commands.length<=40000&&x.config,'Historique invalide ou trop long.')
 let s
 if(x.base){
  const v1=V1Engine.unpack(x.base)
  s=migrateV1(v1,x.base)
 }else{
  check(['mode','me','scenario','diff','personal','seed'].every(k=>Object.hasOwn(x.config,k)),'Configuration incomplète.')
  s=create(x.config)
 }
 for(const c of x.commands){execute(s,c);invariant(s)}
 ensureV3(s)
 if(typeof ensureV6==='function')ensureV6(s)
 return s
}
