function trustGauge(otherId,compact=false){
 if(otherId===s.me||!s.parties[otherId])return ''
 const info=trustInfo(s,otherId,s.me)
 const arrow=info.trend>0?'↗ +'+info.trend:info.trend<0?'↘ '+info.trend:'→ 0'
 return `<button type="button" class="tgauge ${compact?'compact':''} tone-${info.tone}" data-a="relDetails ${otherId}" title="Cliquer pour séparer proximité idéologique, confiance et causes datées">
  <span class="tgTop"><span class="tgLbl">Leur confiance envers vous</span><span class="tgMeta"><b>${info.value}/100</b> · ${info.word} · <em class="tgTrend">${arrow}</em></span></span>
  <span class="tgBar"><i style="width:${info.value}%"></i></span>
 </button>`
}

// L'hémicycle SVG vivant (chamber, seatPanel) est centralisé dans src/hemicycle.js.

// Évaluation sémantique d'un indicateur (Zéro « Réf. » — toujours une micro-barre + une pastille d'état lisible)
function kpiStatus(key,val){
 if(key==='infl')return val<=2.8?{t:'Maîtrisée',c:'good',p:limit(val*12,10,100)}:val<=4.6?{t:'Élevée',c:'warn',p:limit(val*12,10,100)}:{t:'Critique',c:'bad',p:limit(val*12,10,100)}
 if(key==='unemp')return val<=6.5?{t:'Bas',c:'good',p:limit(val*8.5,10,100)}:val<=8.6?{t:'Tendu',c:'warn',p:limit(val*8.5,10,100)}:{t:'Élevé',c:'bad',p:limit(val*8.5,10,100)}
 if(key==='growth')return val>=1.6?{t:'Solide',c:'good',p:limit((val+1)*24,8,100)}:val>=.5?{t:'Modérée',c:'warn',p:limit((val+1)*24,8,100)}:{t:'Atone',c:'bad',p:limit((val+1)*24,8,100)}
 if(key==='debt')return val<=82?{t:'Saine',c:'good',p:limit(val*.8,10,100)}:val<=95?{t:'Surveillée',c:'warn',p:limit(val*.8,10,100)}:{t:'Sous pression',c:'bad',p:limit(val*.8,10,100)}
 if(key==='serv')return val>=62?{t:'Solides',c:'good',p:val}:val>=46?{t:'Fragiles',c:'warn',p:val}:{t:'Critiques',c:'bad',p:val}
 return val<=42?{t:'Apaisée',c:'good',p:val}:val<=58?{t:'Tendue',c:'warn',p:val}:{t:'Critique',c:'bad',p:val}
}

function compactMetrics(){
 const m=s.m,last=s.last?.old,dPct=debtPct(m)
 const items=[
  ['infl','Inflation',pct(m.inflation),m.inflation,last?m.inflation-last.inflation:null,0],
  ['unemp','Chômage',pct(m.unemployment),m.unemployment,last?m.unemployment-last.unemployment:null,0],
  ['growth','Croissance',pct(m.growth),m.growth,last?m.growth-last.growth:null,1],
  ['debt','Dette\u00a0/\u00a0PIB',pct(dPct),dPct,last?dPct-debtPct(last):null,0],
  ['serv','Services',fmt(m.services,0)+'/100',m.services,last?m.services-last.services:null,1],
  ['tens','Tension',fmt(m.tension,0)+'/100',m.tension,last?m.tension-last.tension:null,0]
 ]
 return `<section class="panel metricsPanel"><div class="panelHelp">${infoBtn('indicators','Indicateurs nationaux')}</div>${small('Tableau de bord · '+date(s.t))}
  <div class="kpiGrid twoByThree">${items.map(([id,k,v,raw,d,pos])=>{
   const st=kpiStatus(id,raw)
   const deltaHtml=d!==null?`<em class="${d*(pos?1:-1)>=0?'good':'bad'} nowrap">${d>0?'↗':'↘'}\u00a0${signed(d)}</em>`:''
   return `<div class="kpiTile tone-${st.c}"><div class="kpiTop"><span>${k}</span>${deltaHtml}</div><strong>${v}</strong><div class="microTrack"><i style="width:${Math.round(st.p)}%"></i></div><div class="kpiFoot"><span class="semPill is-${st.c}">${st.t}</span></div></div>`
  }).join('')}</div>
  ${btn('page country 1','Ouvrir économie & indicateurs','soft wide')}</section>`
}

// --- Projection Hémicycle 100 sièges compacte (style Palais d'Astrée) ---
function projHemicycleSvg(yes,abstain,no,label='Projection des 100 sièges'){
 const rows=[14,17,20,23,26],radii=[76,97,118,139,160],cx=190,cy=184
 const pts=[]
 rows.forEach((n,ri)=>{
  const r=radii[ri]
  for(let k=0;k<n;k++){
   const ang=Math.PI-(k/(n-1))*Math.PI
   pts.push({ang,x:cx+r*Math.cos(ang),y:cy-r*Math.sin(ang)})
  }
 })
 pts.sort((a,b)=>b.ang-a.ang)
 const dots=pts.map((pt,idx)=>{
  const col=idx<yes?'#146658':idx<yes+abstain?'#b7b3a8':'#96374a'
  return `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.9" fill="${col}"/>`
 }).join('')
 return `<svg class="projSvg" viewBox="0 0 380 198" role="img" aria-label="${esc(label)}">
  <line x1="190" y1="14" x2="190" y2="188" stroke="#b9934b" stroke-width="1.2" stroke-dasharray="3 3"/>
  ${dots}
  <text x="190" y="13" text-anchor="middle" font-size="10.5" font-weight="700" fill="#80571e">50</text>
 </svg>`
}

function previewBudgetStrategy(st,strategyKey){
 const sim=clone(st)
 ensureV6(sim)
 const conf=detectBudgetConflict(sim)
 if(!conf||!conf.hasConflict)return null
 const bud=conf.draftBudget
 if(!bud)return null
 const copyBud=clone(bud)
 const dissId=conf.mainDissenter?.id??-1
 if(strategyKey==='sunset'&&dissId>=0){
  sim.v6.budgetTalk={t:sim.t,frame:copyBud.frame,targetId:dissId,strategy:'sunset',roundsUsed:1,maxRounds:2,accepted:true,refused:false,sunsetFor:dissId,redeployMinistry:-1,splitHalf:false,outsideAlly:-1}
 }else if(strategyKey==='redeploy'){
  sim.v5.plfEnvelopes[5]=-1
  sim.v6.budgetTalk={t:sim.t,frame:copyBud.frame,targetId:dissId,strategy:'redeploy',roundsUsed:1,maxRounds:2,accepted:true,refused:false,sunsetFor:null,redeployMinistry:5,splitHalf:false,outsideAlly:-1}
 }else if(strategyKey==='split'){
  copyBud.frame=0
  sim.v6.budgetTalk={t:sim.t,frame:0,targetId:dissId,strategy:'split',roundsUsed:1,maxRounds:2,accepted:true,refused:false,sunsetFor:null,redeployMinistry:-1,splitHalf:true,outsideAlly:-1}
 }else if(strategyKey==='outside'){
  const outId=seatedIds(sim).find(id=>id!==sim.me&&!allies(sim.gov).includes(id)&&sim.parties[id].seats>=4)??-1
  sim.v6.budgetTalk={t:sim.t,frame:copyBud.frame,targetId:dissId,strategy:'outside',roundsUsed:1,maxRounds:2,accepted:outId>=0,refused:outId<0,sunsetFor:null,redeployMinistry:-1,splitHalf:false,outsideAlly:outId}
 }else{
  sim.v6.budgetTalk=null
 }
 const div=division(sim,copyBud,0)
 const vm=voteMath(sim,div,copyBud)
 return {div,vm,bud:copyBud,conf}
}

// Source unique des échéances et actions restantes (identique sur Bureau et dans Clore le trimestre)
function unifiedNextItems(st){
 ensureV6(st)
 const items=[],g=st.gov,p=st.parties[st.me]
 const budDue=st.phase==='action'&&g&&g.pm===st.me&&(st.provisional||st.budgetYear<Math.floor(st.t/4))
 const confRaw=detectBudgetConflict(st)
 const conf=confRaw&&confRaw.hasConflict&&confRaw.mainDissenter?confRaw:null
 if(st.phase==='formation'){
  items.push({tier:'mand',label:'Arrêter votre position sur la majorité',sub:'Négocier un accord (51 voix) ou choisir l’opposition.',act:'deal',cta:'Négocier un accord'})
 }
 if(budDue&&!st.budget){
  items.push({tier:'mand',label:'Arrêter le projet de budget annuel',sub:'Obligatoire en tant que Premier ministre avant la séance.',act:'page gov 1',cta:'Ouvrir le budget'})
 }else if(conf){
  items.push({tier:'mand',label:'Projet de budget contesté par '+conf.mainDissenter.tag,sub:'Vote ce soir : '+conf.projection.yes+' pour, '+conf.projection.no+' contre sans compromis.',act:'page gov 1',cta:'Voir le détail du budget'})
 }
 if(g){
  for(const q of g.pledges.filter(x=>x.status==='ouvert')){
   const pol=policies[q.id]
   const isDueNow=q.due<=st.t
   items.push({
    tier:isDueNow?'mand':'exp',
    label:pol.title+(isDueNow?' (dernier délai)':''),
    sub:(isDueNow?'Promesse de coalition exigible avant clôture':'Engagement de coalition à voter avant '+date(q.due))+'.',
    act:'law '+q.id,cta:'Étudier le texte'
   })
  }
 }
 const br=st.terr?.breval
 if(br&&br.stage>=1&&!br.resolved&&br.stance===null){
  items.push({tier:'exp',label:'Aciéries de Bréval · 1 450 emplois menacés',sub:'FerroNord SA attend la position publique avant le '+date(br.resolveAt)+'.',act:'openBreval',cta:'Arbitrer Bréval'})
 }else if(st.crisis&&st.crisis.answer===null){
  const ev=events.find(e=>e.id===st.crisis.id)
  if(ev)items.push({tier:'exp',label:ev.title,sub:ev.actor+' · expire à la clôture de '+date(st.t)+'.',act:'crisis',cta:'Traiter le dossier'})
 }
 if(st.terr?.localChoice&&!st.terr.localChoice.done){
  items.push({tier:'exp',label:st.terr.localChoice.title,sub:REGION_DATA[st.terr.localChoice.region].name+' · arbitrage local disponible ce trimestre.',act:'openLocal',cta:'Voir le projet'})
 }
 const pressOpen=(st.press?.inbox||[]).filter(x=>x.status==='open'||x.status==='relance')
 for(const it of pressOpen.slice(0,2)){
  const who=it.media.includes('Radio')?'Thomas Lefèvre':'Élodie Chassagne'
  items.push({
   tier:it.status==='relance'?'exp':'opt',
   label:who+' · '+it.title,
   sub:it.media+(it.status==='relance'?' · relance en attente':' · 0 PA'),
   act:'openPress '+it.id,
   cta:it.status==='relance'?'Répondre à '+who.split(' ')[0]:'Répondre à '+who.split(' ')[0]
  })
 }
 if(st.leg===st.t+1)items.push({tier:'exp',label:'Législatives après les votes',sub:'Les textes non votés ce trimestre seront caducs.',act:'page carriere 1',cta:'Préparer le scrutin'})
 if(st.pres===st.t+1)items.push({tier:'exp',label:'Élection présidentielle à l’issue du trimestre',sub:'Le premier tour suit la séance parlementaire.',act:'page carriere 2',cta:'Voir les sondages'})
 return items
}

function v4UrgentCards(){
 ensureV4(s);ensureV6(s)
 const cards=[]
 const lk=s.v4.activeLeak
 if(lk&&!lk.handled){
  cards.push(`<section class="v4AlertCard">
   <div class="panelHelp">${infoBtn('press','Crise de fuite médiatique')}</div>
   ${small('Le Courrier d’Astrée · Accord discret révélé')}
   <h3>${esc(lk.title)}</h3>
   <p>${esc(lk.text)}</p>
   ${actionsBar(btn('leakChoice own','Assumer publiquement','primary'),btn('leakChoice counter','Contre-attaquer','soft'),btn('leakChoice deny','Démentir formellement','red'))}
  </section>`)
 }
 const sc=s.v4.scandal
 if(sc&&!sc.resolved){
  const statusTag=sc.status==='etablie'?'Faute établie':'Affaire ouverte · faits non encore établis'
  cards.push(`<section class="v4AlertCard">
   <div class="panelHelp">${infoBtn('dossier','Gérer une affaire sensible')}</div>
   <div class="partyHero" style="margin-bottom:6px">${portraitSvg(sc.portrait,{size:50,accent:'#96374a',label:sc.role})}<div>${small(statusTag)}<h3>${esc(sc.title)}</h3><small>${esc(sc.role)}</small></div></div>
   <p>${esc(sc.text)}</p>
   <div class="btns">
    ${btn('scandalChoice audit','Suspendre et saisir un contrôle indépendant','primary')}
    ${btn('scandalChoice publish','Publier les justificatifs','soft')}
    ${btn('scandalChoice conditional','Maintenir sous condition de remboursement','soft')}
    ${btn('scandalChoice drop','Écarter immédiatement','soft')}
    ${btn('scandalChoice cover','Couvrir sans communiquer','red')}
   </div>
  </section>`)
 }
 const rp=s.v4.ruptureAlert
 if(rp&&!rp.resolved){
  const q=s.parties[rp.partyId]
  cards.push(`<section class="v4AlertCard">
   <div class="partyHero" style="margin-bottom:6px">${partyPortrait(s,rp.partyId,50)}<div>${small('Tension au sein du cabinet')}<h3>${esc(q.leader)} (${esc(q.tag)}) menace de démissionner</h3></div></div>
   <p>La confiance de ${esc(q.name)} envers vous est tombée à ${Math.round(q.trust[s.me]??40)}/100.</p>
   ${actionsBar(btn('ruptureChoice concede','Céder sur sa demande','primary'),btn('ruptureChoice reframe','Recadrer fermement','soft'),btn('ruptureChoice replace','Remanier le portefeuille','red'))}
  </section>`)
 }
 return cards.join('')
}

function deParty(name){
 if(!name)return ''
 if(/^(Union|Alliance)\b/i.test(name))return 'de l’'+name
 if(/^(Écologie|Avenir)\b/i.test(name))return 'd’'+name
 if(/^(Bloc|Pacte|Mouvement|Front|Rassemblement)\b/i.test(name))return 'du '+name
 if(/^(Ligue|Voix)\b/i.test(name))return 'de la '+name
 return 'de '+name
}

function bureauHeroBand(){
 ensureV6(s)
 const p=you(),g=s.gov,roleLabel=getPlayerTitle(s),season=quarterSeason(s.t)
 const confRaw=detectBudgetConflict(s)
 const conf=confRaw&&confRaw.hasConflict&&confRaw.mainDissenter?confRaw:null
 const br=s.terr?.breval,c=s.crisis,ev=c?events.find(x=>x.id===c.id):null
 const paStr=s.t===s.start?`${p.ap}\u00a0point${p.ap>1?'s':''} d’action (PA)`:`${p.ap}\u00a0PA`
 let kicker=`${date(s.t)} · ${season.short} · ${roleLabel}`
 let title='',lead=''
 if(s.v6.challenge==='cent_jours'&&s.v6.hundredStep<3){
  const seq=['1/3 · Consolider la majorité d’ouverture','2/3 · Bâtir un compromis législatif','3/3 · Défendre le cap devant le pays'][s.v6.hundredStep]
  kicker=`Cent jours pour convaincre · Séquence ${seq}`
  title='Trois rendez-vous pour installer votre gouvernement'
  lead='Votre cabinet démarre avec une assise étroite. Chaque séquence fait évoluer soutiens, calendrier et crédibilité sans triple clôture économique.'
 }else if(s.phase==='formation'){
  const need=Math.max(0,51-p.seats)
  title=p.seats>=51?'Former votre gouvernement majoritaire':p.seats>0?`Bâtir une majorité pour gouverner`:'Préparer votre entrée à l’Assemblée'
  lead=p.seats>=51?`Avec ${p.seats}\u00a0sièges, ${p.name} détient la majorité absolue et peut investir seul ou élargir son accord.`:p.seats>0?`${p.name} dispose de ${p.seats}\u00a0sièges. Il faut 51 voix favorables pour l’investiture : négociez un accord de coalition ou choisissez l’opposition.`:`Votre mouvement part de 0 siège en ${REGION_DATA[p.homeRegion||0].name}. Recrutez, portez des causes locales et répondez à la presse pour franchir le seuil national de 4\u00a0%.`
 }else if(conf){
  const dis=conf.mainDissenter
  const depBill=conf.threatenedBills?.[0]
  title=`Votre budget dépend ${deParty(dis.name)}`
  lead=`${dis.tag} soutient votre gouvernement, mais refuse ce projet budgétaire (${conf.expDelta}). Ses ${dis.seats}\u00a0sièges peuvent décider du vote de ce soir.${depBill?' Si le budget échoue, « '+policies[depBill.id].title+' » risque d’être retiré.':''}`
 }else if(br&&br.stage>=1&&!br.resolved&&br.stance===null){
  title='Aciéries de Bréval · 1\u00a0450 emplois menacés'
  lead=`FerroNord SA envisage la fermeture de deux lignes dans le Bassin du Nord (décision prévue au ${date(br.resolveAt)}). Choisissez votre ligne avant la clôture : toute aide publique devra ensuite être votée par l’Assemblée.`
 }else if(ev&&c.answer===null){
  title=ev.title
  lead=`${ev.actor} saisit le débat public : ${ev.text}`
 }else if(s.terr?.localChoice&&!s.terr.localChoice.done){
  title=s.terr.localChoice.title
  lead=`${s.terr.localChoice.actor} (${REGION_DATA[s.terr.localChoice.region].name}) : ${s.terr.localChoice.text}`
 }else{
  title=inPower(s)?'Conduire le programme du trimestre':p.seats>0?'Construire l’alternance parlementaire':'Développer votre mouvement hors Assemblée'
  lead=inPower(s)?'Aucune crise immédiate ne bloque la session : avancez sur vos engagements communs, préparez vos textes ou consolidez vos soutiens.':p.seats>0?'Déposez une alternative, contestez un scrutin, ouvrez une enquête parlementaire ou bâtissez un contre-budget.':'Renforcez votre ancrage régional, portez une pétition suivie et répondez à la presse avant les législatives.'
 }
 return `<section class="bureauHero">
  <div class="bureauHeroIn">
   <div class="bureauHeroTxt">
    <div class="eyebrow">${esc(kicker)}</div>
    <h1>${esc(title)}</h1>
    <p>${esc(lead)}</p>
   </div>
   <div class="bureauHeroSide deskRight">
    <div class="bureauHeroRole">${partyName(s.me,true)} · <b>${p.seats}\u00a0siège${p.seats>1?'s':''}</b> · Trésorerie ${fmt(p.money,2)}\u00a0M\u00a0C</div>
    <div style="display:flex;align-items:center;gap:10px">
     <span class="actioncount" title="Points d’action restants ce trimestre"><span>${[0,1,2].map(j=>'<i class="'+(p.ap>j?'full':'')+'"></i>').join('')}</span>${paStr}</span>
     ${turnButton()}
    </div>
   </div>
  </div>
 </section>`
}

function countryPulseBlock(){
 const m=s.m,last=s.last?.old,dPct=debtPct(m)
 const candidates=[
  {k:'Inflation',v:pct(m.inflation),d:last?m.inflation-last.inflation:null,pos:0,st:kpiStatus('infl',m.inflation)},
  {k:'Chômage',v:pct(m.unemployment),d:last?m.unemployment-last.unemployment:null,pos:0,st:kpiStatus('unemp',m.unemployment)},
  {k:'Dette / PIB',v:pct(dPct),d:last?dPct-debtPct(last):null,pos:0,st:kpiStatus('debt',dPct)},
  {k:'Tension sociale',v:fmt(m.tension,0)+'/100',d:last?m.tension-last.tension:null,pos:0,st:kpiStatus('tens',m.tension)},
  {k:'Services publics',v:fmt(m.services,0)+'/100',d:last?m.services-last.services:null,pos:1,st:kpiStatus('serv',m.services)}
 ]
 // Choisir les 2 indicateurs les plus parlants (plus forte variation ou plus tendus au T1)
 const picked=last
  ?by(candidates,x=>Math.abs(x.d||0)*(x.k==='Inflation'||x.k==='Chômage'?10:1)).slice(0,2)
  :candidates.slice(0,2)
 return `<section class="secRule">
  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
   <span class="secKicker" style="margin:0">État du pays · ${date(s.t)}</span>
   <div style="display:flex;gap:12px">
    ${btn('page country 1','Tous les indicateurs →','projLink')}
    ${btn('page country 0','Ouvrir l’Atlas →','projLink')}
   </div>
  </div>
  <div class="countryPulse">${picked.map(x=>`<div class="pulseItem">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span>${x.k}</span><span class="semPill is-${x.st.c}">${x.st.t}</span></div>
   <strong>${x.v}</strong>
   ${x.d!==null&&Math.abs(x.d)>=.05?`<small class="${x.d*(x.pos?1:-1)>=0?'good':'bad'}">${signed(x.d)}\u00a0pt depuis ${date(s.t-1)}</small>`:`<small class="muted">Niveau d’ouverture</small>`}
  </div>`).join('')}</div>
 </section>`
}

function advisorWidget(){
 ensureV3(s)
 if(!s.profile?.advisorOn)return ''
 const adv=advisorAdvice(s)
 return `<section class="advisorCard" aria-label="Note de cabinet">
  ${portraitSvg('advisor',{size:46,accent:'#80571e',label:'Maëlys Laurent · Conseillère de cabinet'})}
  <div class="advBody">
   <div class="advTop"><span class="eyebrow">Note de cabinet · Maëlys Laurent</span></div>
   <p>${esc(adv.text)}</p>
  </div>
  ${btn('toggleAdvisor','Masquer','text advHide')}
 </section>`
}

function desk(){
 ensureV6(s)
 const g=s.gov,p=you(),form=s.phase==='formation'
 const confRaw=detectBudgetConflict(s)
 const conf=confRaw&&confRaw.hasConflict&&confRaw.mainDissenter?confRaw:null
 const br=s.terr?.breval,c=s.crisis,ev=c?events.find(x=>x.id===c.id):null
 const nextItems=unifiedNextItems(s)
 let leftMain='',rightCard=''

 // 1) CAS PRIORITAIRE A : CONFLIT BUDGÉTAIRE EN COALITION (scène de référence Section 03 & 08)
 if(conf){
  const dis=conf.mainDissenter
  const talk=s.v6.budgetTalk&&s.v6.budgetTalk.t===s.t?s.v6.budgetTalk:null
  const roundsLeft=talk?Math.max(0,(talk.maxRounds||2)-(talk.roundsUsed||0)):2
  const outAlly=seatedIds(s).find(id=>id!==s.me&&!allies(g).includes(id)&&s.parties[id].seats>=4)
  const opts=[
   {key:'maintain',title:'Maintenir le projet et compter les voix',tag:'Rejet probable',tagCls:'is-bad',
    desc:'Je protège les crédits promis aux services, mais je risque le rejet du budget et le régime provisoire.',
    meta:'Coût : 0\u00a0PA · Risque : retrait des textes dépendants de recettes nouvelles'},
   {key:'sunset',title:'Demander l’abstention de '+dis.tag+' contre une clause d’expiration',tag:'Compromis ciblé',tagCls:'is-good',
    desc:'Je conserve une partie de l’effort cette année avec une date de fin et une évaluation publique au '+date(s.t+4)+'.',
    meta:'Coût : '+(p.ap>0&&!talk?.roundsUsed?'1\u00a0PA':'0\u00a0PA')+' · Si '+dis.tag+' s’abstient, la loi ordinaire peut passer'},
   {key:'redeploy',title:'Redéployer une enveloppe existante',tag:'Effort redéployé',tagCls:'is-warn',
    desc:'Je limite la hausse nette en désignant une enveloppe à reporter (visible sur l’Atlas).',
    meta:'Coût : '+(p.ap>0&&!talk?.roundsUsed?'1\u00a0PA':'0\u00a0PA')+' · Les élus du territoire reporté réagiront'},
   {key:'split',title:'Fractionner la réforme et garantir la première tranche',tag:'Tranche réduite',tagCls:'is-warn',
    desc:'Je protège les besoins urgents maintenant ; la seconde tranche dépendra du prochain budget.',
    meta:'Coût : '+(p.ap>0&&!talk?.roundsUsed?'1\u00a0PA':'0\u00a0PA')+' · Élargit la majorité parlementaire'},
   {key:'outside',title:'Chercher un autre appui pour ce seul vote'+(outAlly?' ('+s.parties[outAlly].tag+')':''),tag:'Appui externe',tagCls:'is-warn',
    desc:'Je garde davantage de liberté sur le contenu, au prix d’une concession ponctuelle et d’une tension avec '+dis.tag+'.',
    meta:'Coût : '+(p.ap>0&&!talk?.roundsUsed?'1\u00a0PA':'0\u00a0PA')+' · Le partenaire n’entre pas au gouvernement'}
  ]
  const selOpt=opts.find(o=>o.key===budgetChoiceKey)||opts[0]
  const prev=previewBudgetStrategy(s,budgetChoiceKey)
  const div=prev?.div||conf.projection,vm=prev?.vm||conf.math

  leftMain=`<section>
   <div class="secKicker">Entretien avec ${esc(dis.name)} · ${roundsLeft} échange${roundsLeft>1?'s':''} restant${roundsLeft>1?'s':''}</div>
   <blockquote class="quoteCard">${esc(conf.quote)}<cite>${esc(dis.leader)} · ${esc(dis.name)} (${dis.seats}\u00a0sièges)</cite></blockquote>
   ${talk?.outcomeNote?note(esc(talk.outcomeNote),talk.refused):''}
   <div class="optList" role="radiogroup" aria-label="Options sur le projet de budget">${opts.map(o=>`<button type="button" class="optCard ${budgetChoiceKey===o.key?'on':''}" role="radio" aria-checked="${budgetChoiceKey===o.key?'true':'false'}" data-a="pickBudgetOpt ${o.key}">
    <span class="optRadio" aria-hidden="true"></span>
    <div>
     <div class="optTop"><strong>${esc(o.title)}</strong><span class="optTag ${o.tagCls}">${esc(o.tag)}</span></div>
     <p class="optDesc">${esc(o.desc)}</p>
     <div class="optMeta">${esc(o.meta)}</div>
    </div>
   </button>`).join('')}</div>
   <a class="mobSkip" href="#projCard">Voir la projection du vote (${div.yes} pour · ${div.no} contre) ↓</a>
  </section>`

  const swingTxt=!vm.pass&&vm.toYes>0
   ?`Il manque <b>${vm.toYes} passage${vm.toYes>1?'s':''}</b> du contre au pour (ou <b>${vm.toAbst} abstention${vm.toAbst>1?'s':''}</b>).`
   :vm.pass?`Majorité relative atteinte (${vm.margin}\u00a0voix d’écart).`:'Quorum ou majorité non atteints.'
  rightCard=`<aside id="projCard" class="projPaper">
   <div class="panelHelp">${infoBtn('voteRule','Règle du scrutin budgétaire')}</div>
   <div class="secKicker">Projection si vous choisissez cette voie</div>
   <h2>${vm.pass?'Adoption plausible':'Rejet probable'}</h2>
   <p class="projRule">${esc(vm.ruleTitle)}</p>
   ${projHemicycleSvg(div.yes,div.abstain,div.no,'Projection : '+div.yes+' pour, '+div.abstain+' abstentions, '+div.no+' contre')}
   <div class="projNums">
    <span class="cYes"><b>${div.yes}</b>Pour</span>
    <span class="cAbs"><b>${div.abstain}</b>Abst.</span>
    <span class="cNo"><b>${div.no}</b>Contre</span>
   </div>
   <div class="projKeyRows">
    <div class="projKeyRow"><span>Mon parti</span><strong>${esc(p.tag)} · ${p.seats}\u00a0sièges</strong></div>
    <div class="projKeyRow"><span>Investiture</span><strong>${seats(s,allies(g))}\u00a0soutiens (${seats(s,allies(g))-51>=0?'+'+(seats(s,allies(g))-51)+' au-dessus du seuil':'minoritaire'})</strong></div>
    <div class="projKeyRow"><span>Confiance de ${esc(dis.tag)}</span><strong>${dis.trust}/100 · désaccord budgétaire</strong></div>
   </div>
   <p class="muted" style="margin:0 0 14px">${swingTxt}</p>
   ${btn('applyBudgetOpt '+budgetChoiceKey,selOpt.key==='maintain'?'Maintenir et passer au budget':selOpt.key==='sunset'?'Proposer la clause à '+dis.tag:selOpt.key==='redeploy'?'Appliquer le redéploiement':selOpt.key==='split'?'Fractionner le projet':'Solliciter cet appui','primary wide large')}
   <div style="text-align:center;margin-top:4px">${btn('page gov 1','Voir le détail du budget (4 colonnes)','projLink')}</div>
  </aside>`
 }else if(s.v6.challenge==='cent_jours'&&s.v6.hundredStep<3){
  // DÉFI : CENT JOURS POUR CONVAINCRE (3 séquences dans 1 trimestre)
  const stepData=[
   {title:'Séquence 1/3 · Consolider votre assise parlementaire',opts:['Proposer une charte de transparence budgétaire aux modérés','S’appuyer sur une déclaration de politique générale ferme','Ouvrir des discussions sur une mesure d’urgence ciblée']},
   {title:'Séquence 2/3 · Bâtir un compromis sur un texte emblématique',opts:['Accepter un amendement de portée ciblée (soutien élargi)','Défendre le texte intégral financé par contribution','Reculer l’entrée en vigueur d’un trimestre pour rassurer']},
   {title:'Séquence 3/3 · Défendre vos cent jours devant le pays',opts:['Présenter un bilan chiffré transparent des réussites et limites','Mettre l’accent sur les prochains chantiers territoriaux','Appeler à la mobilisation contre les blocages']}
  ][s.v6.hundredStep]
  leftMain=`<section>
   <div class="secKicker">${esc(stepData.title)}</div>
   <div class="optList">${stepData.opts.map((lbl,idx)=>`<button type="button" class="optCard" data-a="hundredStep ${idx}">
    <span class="optRadio" aria-hidden="true"></span>
    <div><div class="optTop"><strong>${esc(lbl)}</strong><span class="optTag">0\u00a0PA · séquence ${s.v6.hundredStep+1}/3</span></div></div>
   </button>`).join('')}</div>
  </section>`
  rightCard=`<aside class="projPaper">
   <div class="secKicker">Journal des Cent jours</div>
   <h2>Assise du cabinet</h2>
   <div class="projKeyRows">
    <div class="projKeyRow"><span>Mon parti</span><strong>${esc(p.tag)} · ${p.seats}\u00a0sièges</strong></div>
    <div class="projKeyRow"><span>Soutiens investis</span><strong>${g?seats(s,allies(g))+'\u00a0voix':'Affaires courantes'}</strong></div>
    <div class="projKeyRow"><span>Crédibilité</span><strong>${fmt(p.cred,0)}/100</strong></div>
   </div>
   ${(s.v6.hundredLog||[]).map(x=>`<p class="fact">${esc(x)}</p>`).join('')||'<p class="muted">Chaque choix pèse sur la séquence suivante sans déclencher trois clôtures économiques.</p>'}
  </aside>`
 }else if(form){
  // CONSULTATIONS D'INVESTITURE
  const reachable=by(seatedIds(s).filter(i=>i!==s.me),i=>closeness(p,s.parties[i])+(s.parties[i].trust[s.me]??50)/2+s.parties[i].seats*.4).slice(0,4)
  leftMain=`<section class="panel" style="padding:20px 22px">
   <div class="panelHelp">${infoBtn('coalition','Négocier une majorité')}</div>
   <div class="secKicker">Consultations d’ouverture · Investiture à 51 oui</div>
   <h2>${p.seats>=51?'Former votre gouvernement':p.seats>0?'Construire une majorité ou choisir l’opposition':'Démarrer votre mouvement hors Assemblée'}</h2>
   <p>${p.seats>0?'La première offre coûte 1 point d’action (3 tours maximum). Comparer, ajuster ou voter l’investiture reste gratuit.':'Avec 0 siège, votre mouvement agit dans les régions, les médias et les pétitions pour franchir 4\u00a0% aux prochaines législatives.'}</p>
   ${s.rival?note('Initiative concurrente : <b>'+esc(s.parties[s.rival.pm].leader)+' ('+esc(s.parties[s.rival.pm].tag)+')</b> explore une coalition à '+seats(s,allies(s.rival))+' voix.'):''}
   ${p.seats>0?actionsBar(btn('deal',ic('vote')+'Négocier un accord de gouvernement','primary large'),btn('oppose','Passer dans l’opposition','soft')):actionsBar(btn('oppose','Entrer en action hors Assemblée','primary large'))}
  </section>`
  rightCard=`<aside class="projPaper">
   <div class="secKicker">Partenaires accessibles</div>
   <h2>Rapport de force</h2>
   <p class="projRule">Investiture : 51 voix pour obligatoires. Mon parti : ${p.seats}\u00a0siège${p.seats>1?'s':''}.</p>
   <div class="legend">${reachable.map(i=>{
    const q=s.parties[i],ti=trustInfo(s,i,s.me)
    return `<button type="button" class="seat partyTint" style="--party-color:${esc(q.color)}" data-a="profile ${i}">
     <span class="seatWho">${partyPortrait(s,i,34)}<span><b>${esc(q.name)}</b><small class="seatSub">${esc(q.leader)} · confiance ${ti.value}/100 (${ti.word})</small></span></span>
     <strong>${q.seats}\u00a0sièges</strong>
    </button>`
   }).join('')||'<p class="muted">Aucun partenaire siégeant requis pour votre rôle.</p>'}</div>
  </aside>`
 }else if(s.crisis?.id==='prime'&&s.crisis.answer===null){
  // UNE PRIME DE RISQUE (5 options réelles, Section 08)
  const primeOpts=[
   {key:'range',title:'Publier une fourchette de recettes avec clause de correction',tag:'Transparence',tagCls:'is-good',desc:'Apaise la prime de marché (−0,20\u00a0pt) et engage un réexamen si les rentrées déçoivent.'},
   {key:'maturity',title:'Renégocier la maturité des échéances',tag:'Souplesse immédiate',tagCls:'is-warn',desc:'Allège le refinancement de court terme mais relève légèrement le coupon moyen du stock à terme.'},
   {key:'freeze',title:'Geler un chantier identifié (Fibre des Hautes-Terres)',tag:'Économie ciblée',tagCls:'is-warn',desc:'Montre une économie immédiate aux créanciers, au prix d’une tension dans les Hautes-Terres.'},
   {key:'contrib',title:'Annoncer une contribution temporaire soumise au vote',tag:'Recette votée',tagCls:'is-warn',desc:'Toute hausse fiscale devra être adoptée par l’Assemblée ; les créanciers saluent la prudence.'},
   {key:'hold',title:'Maintenir le projet tel quel et expliquer le risque',tag:'Cap maintenu',tagCls:'is-bad',desc:'Préserve les services mais laisse le taux des nouveaux emprunts monter (+0,25\u00a0pt).'}
  ]
  const selP=primeOpts.find(x=>x.key===primeChoiceKey)||primeOpts[0]
  leftMain=`<section>
   <div class="secKicker">Arbitrage dette et services · Une prime de risque</div>
   <div class="optList" role="radiogroup" aria-label="Options sur la prime de risque">${primeOpts.map(o=>`<button type="button" class="optCard ${primeChoiceKey===o.key?'on':''}" role="radio" aria-checked="${primeChoiceKey===o.key?'true':'false'}" data-a="pickPrimeOpt ${o.key}">
    <span class="optRadio" aria-hidden="true"></span>
    <div><div class="optTop"><strong>${esc(o.title)}</strong><span class="optTag ${o.tagCls}">${esc(o.tag)}</span></div><p class="optDesc">${esc(o.desc)}</p></div>
   </button>`).join('')}</div>
   ${pa('applyPrimeOpt '+selP.key,'Valider cet arbitrage',1,'primary large')}
  </section>`
  rightCard=`<aside class="projPaper">
   <div class="panelHelp">${infoBtn('budget','Dette, taux de marché et coupon moyen')}</div>
   <div class="secKicker">Comptes publics · ${date(s.t)}</div>
   <h2>Taux de marché vs stock existant</h2>
   <div class="projKeyRows">
    <div class="projKeyRow"><span>Dette / PIB</span><strong>${pct(debtPct(s.m))}</strong></div>
    <div class="projKeyRow"><span>Taux nouveaux emprunts</span><strong>${pct(s.m.rate,2)}</strong></div>
    <div class="projKeyRow"><span>Coupon moyen du stock</span><strong>${pct(s.m.coupon,2)}</strong></div>
   </div>
   <p class="muted">Le taux des nouveaux emprunts réagit dès la clôture ; le coupon moyen du stock n’évolue que progressivement au fil du refinancement (~1/24 par trimestre).</p>
   ${btn('page gov 1','Ouvrir le budget complet','projLink')}
  </aside>`
 }else if(br&&br.stage>=1&&!br.resolved&&br.stance===null){
  // DOSSIER BRÉVAL UNIFIÉ
  leftMain=`<section class="panel" style="padding:20px 22px">
   <div class="panelHelp">${infoBtn('dossier','Dossier Aciéries de Bréval')}</div>
   <div class="secKicker">Bassin du Nord · FerroNord SA · Décision au ${date(br.resolveAt)}</div>
   <h2>1\u00a0450 emplois menacés sur deux lignes</h2>
   <p>${inPower(s)?'En majorité, votre choix oriente le dialogue industriel ; toute aide ou commande publique exigera ensuite un texte voté par l’Assemblée.':'Hors gouvernement, vous exercez une pression publique et pouvez déposer une alternative sans engager directement le Trésor.'}</p>
   ${actionsBar(btn('openBreval',ic('map')+'Arbitrer le dossier de Bréval','primary large'),btn('jumpRegion 1','Voir Bréval sur l’Atlas','soft'))}
  </section>`
  rightCard=`<aside class="projPaper">
   <div class="secKicker">Territoire concerné</div>
   <h2>Bassin du Nord</h2>
   <div class="projKeyRows">
    <div class="projKeyRow"><span>Entreprise</span><strong>FerroNord SA (Bréval)</strong></div>
    <div class="projKeyRow"><span>Emplois directs</span><strong>4\u00a0200 (1\u00a0450 menacés)</strong></div>
    <div class="projKeyRow"><span>Promesse publique</span><strong>${hasBrevalPromise(s)?'Engagée':'Aucune à ce stade'}</strong></div>
   </div>
   <p class="muted">Toute promesse d’emplois garantis fera l’objet d’une question de suivi dans la presse.</p>
   ${btn('jumpRegion 1','Ouvrir le Bassin du Nord dans l’Atlas →','projLink')}
  </aside>`
 }else if(ev&&c.answer===null){
  leftMain=`<section class="panel" style="padding:20px 22px">
   <div class="panelHelp">${infoBtn('dossier','Lire un dossier')}</div>
   <div class="secKicker">Dossier du trimestre · ${esc(ev.actor)}${ev.region>=0?' · '+REGION_DATA[ev.region].name:''}</div>
   <h2>${esc(ev.title)}</h2>
   <p>${esc(ev.text)}${c.extra?' <b>'+esc(c.extra)+'</b>':''}</p>
   <p class="muted">Compétence : ${ev.competence==='locale'?'locale (collectivité)':ev.competence==='mixte'?'partagée État / territoires':'nationale'}. Arbitrer coûte 1 point d’action.</p>
   ${actionsBar(btn('crisis','Examiner les options','primary large'),ev.region>=0?btn('jumpRegion '+ev.region,'Voir sur l’Atlas','soft'):'',p.seats>0?btn('page pouvoir 1','Explorer les mesures','soft'):'')}
  </section>`
  rightCard=bureauContextCard()
 }else{
  leftMain=`<section class="panel" style="padding:20px 22px">
   <div class="secKicker">Initiative libre · ${p.ap}\u00a0point${p.ap>1?'s':''} d’action disponible${p.ap>1?'s':''}</div>
   <h2>${inPower(s)?'Faire avancer vos priorités':p.seats>0?'Construire une alternative crédible':'Développer votre implantation'}</h2>
   <p>${inPower(s)?'Préparez un texte, rencontrez un partenaire ou vérifiez les chantiers régionaux avant la clôture.':p.seats>0?'Déposez une contre-proposition, ouvrez une enquête parlementaire ou intervenez dans les médias.':'Recrutez dans votre région d’ancrage, lancez une pétition suivie ou prenez la parole dans les médias.'}</p>
   ${actionsBar(
    p.seats>0?btn('page pouvoir 1','Explorer les lois et mesures','primary'):btn('page carriere 1','Recruter et porter une pétition','primary'),
    btn('page medias 0','Prendre la parole','soft'),
    btn('page country 0','Consulter l’Atlas','soft')
   )}
  </section>`
  rightCard=bureauContextCard()
 }

 const nextHtml=`<section class="secRule">
  <div class="secKicker">Ensuite</div>
  ${nextItems.length?`<div class="nextList">${nextItems.slice(0,5).map(it=>`<div class="nextRow">
   <div class="nextRowBody">
    <div class="nextRowTop"><span class="nextBadge ${it.tier}">${it.tier==='mand'?'Obligatoire':it.tier==='exp'?'Expire ce trimestre':'Facultatif'}</span><b>${esc(it.label)}</b></div>
    <small>${esc(it.sub)}</small>
   </div>
   ${btn(it.act,esc(it.cta),'soft')}
  </div>`).join('')}</div>`:'<p class="muted">Aucune autre obligation avant la clôture du trimestre.</p>'}
 </section>`

 return `<div class="deskStack">
  ${v4UrgentCards()}
  ${advisorWidget()}
  <div class="bureauGrid">
   <div class="bureauCol">
    ${leftMain}
    ${nextHtml}
    ${countryPulseBlock()}
   </div>
   <div class="bureauCol">
    ${rightCard}
    ${!s.profile?.advisorOn?`<div style="text-align:right">${btn('toggleAdvisor','Afficher la note de cabinet','text')}</div>`:''}
   </div>
  </div>
 </div>`
}

function bureauContextCard(){
 const p=you(),g=s.gov
 if(p.seats===0){
  const reg=REGION_DATA[p.homeRegion||0]
  return `<aside class="projPaper">
   <div class="secKicker">Mouvement hors Assemblée</div>
   <h2>Cap vers le seuil de 4\u00a0%</h2>
   <div class="projKeyRows">
    <div class="projKeyRow"><span>Intentions actuelles</span><strong>${pct(s.poll.pct[s.me])} (±\u00a0${fmt(diffSpec(s).pollErr)}\u00a0pt)</strong></div>
    <div class="projKeyRow"><span>Sympathisants</span><strong>${fmtInt(p.supporters)}</strong></div>
    <div class="projKeyRow"><span>Région d’ancrage</span><strong>${esc(reg.name)}</strong></div>
    <div class="projKeyRow"><span>Législatives</span><strong>${date(s.leg-1)} (${s.leg-s.t}\u00a0trim.)</strong></div>
   </div>
   ${btn('page carriere 1','Actions de terrain et pétitions →','primary wide')}
  </aside>`
 }
 const coalSeats=g?seats(s,allies(g)):0
 return `<aside class="projPaper">
  <div class="secKicker">Situation institutionnelle</div>
  <h2>${g?esc(s.parties[g.pm].leader)+' ('+esc(s.parties[g.pm].tag)+')':'Affaires courantes'}</h2>
  <div class="projKeyRows">
   <div class="projKeyRow"><span>Mon parti</span><strong>${esc(p.tag)} · ${p.seats}\u00a0sièges</strong></div>
   <div class="projKeyRow"><span>Investiture</span><strong>${g?coalSeats+'\u00a0soutiens ('+(coalSeats>=51?'+'+(coalSeats-51)+' au-dessus du seuil':'minoritaire')+')':'Aucune majorité'}</strong></div>
   <div class="projKeyRow"><span>Intentions de vote</span><strong>${pct(s.poll.pct[s.me])} (±\u00a0${fmt(diffSpec(s).pollErr)}\u00a0pt)</strong></div>
   <div class="projKeyRow"><span>Crédibilité</span><strong>${fmt(p.cred,0)}/100</strong></div>
  </div>
  ${btn('page pouvoir 0','Ouvrir l’Hémicycle et les votes →','projLink')}
 </aside>`
}

// --- Sélecteur unifié de mesures (Catalogue, Accords de coalition, Contre-offres, Programme électoral) ---
function measureCostLabel(p){
 const unit=p.once?'Md C · versement unique':'Md C / an'
 const dur=p.once?'':p.life?' · '+p.life+' trim.':' · pérenne'
 const sign=p.cost<0?'Recette +'+fmt(Math.abs(p.cost))+' Md C / an'+dur:fmt(p.cost)+' '+unit+dur
 return sign
}

function measureTimelineText(st,p,wait=0){
 const voteT=st.t+(p.lag>1?1:0)
 const startT=voteT+1+wait
 const firstEffectT=startT+(p.lag||0)
 const caduc=voteT>=st.leg?' · caduc avant législatives':''
 return `Vote possible au ${date(voteT)} · ${p.lag?'chantier '+p.lag+' trim., résultat au '+date(firstEffectT):'premier effet au '+date(startT)}${caduc}`
}

function contextualRecommendations(st){
 const recs=[],seen=new Set(),add=(id,why)=>{if(policies[id]&&!seen.has(id)){seen.add(id);recs.push({id,why})}}
 if(st.gov?.pledges){
  for(const q of st.gov.pledges.filter(x=>x.status==='ouvert'))add(q.id,'Débloque votre engagement de coalition avant '+date(q.due))
 }
 if(st.terr?.breval?.stage>=1&&!st.terr.breval.resolved){
  add('usines','Répond à la mobilisation de Bréval (FerroNord)')
  add('rail','Soutient la filière ferroviaire de Bréval')
 }
 if(st.m.inflation>=4.2){
  add('aide','Répond à l’inflation élevée ('+pct(st.m.inflation)+')')
  add('tva','Alternative pérenne face à la hausse des prix')
 }
 if(st.m.services<54)add('hopital','Répond à la tension sur les services publics ('+fmt(st.m.services,0)+'/100)')
 if(st.m.housing<48)add('hlm','Répond à la tension sur le logement ('+fmt(st.m.housing,0)+'/100)')
 if(debtPct(st.m)>=92)add('niches','Apporte des recettes nouvelles face à la dette ('+pct(debtPct(st.m))+')')
 for(const g of st.parties[st.me].goals){
  const f=Object.values(policies).find(x=>x.area===g&&!seen.has(x.id))
  if(f)add(f.id,'Correspond à votre priorité « '+areas[g]+' »')
 }
 return recs.slice(0,5)
}

function measurePicker(ctx){
 // ctx: { mode: 'catalog'|'deal'|'program', selected?: string[], replaceIdx?: number }
 const mode=ctx.mode||'catalog',sel=ctx.selected||[]
 const regF=mode==='catalog'?lawRegion:-1
 const ranked=searchPoliciesRanked(mSearch,mArea,mTag,regF)
 const directList=ranked.direct
 const indirectList=ranked.indirect
 const PAGE_SIZE=mode==='catalog'?10:8
 const totalPages=Math.max(1,Math.ceil(directList.length/PAGE_SIZE))
 const curPage=limit(lawPage,0,totalPages-1)
 const pageItems=directList.slice(curPage*PAGE_SIZE,(curPage+1)*PAGE_SIZE)
 const quickTags=[['','Tout'],['urgent','Urgences'],['recette','Recettes'],['chantier','Chantiers'],['territoire','Territoires'],['migration','Migration']]
 const selectedBar=mode!=='catalog'?`<div class="selectedBox">
  <div class="eyebrow">Engagements retenus (${sel.length} / 3) · filtrer et lire reste gratuit</div>
  <div class="selSlots">${sel.map((id,idx)=>{
   const p=policies[id]
   const dup=sel.indexOf(id)!==idx
   const conflict=p?.conflict&&sel.includes(p.conflict)
   return `<div class="selSlot ${pickerTarget===idx?'activeSlot':''} ${dup||conflict?'badSlot':''}">
    <div><small>Engagement ${idx+1}</small><b>${p?esc(p.title):'—'}</b>${dup?'<em class="bad">Doublon</em>':conflict?'<em class="bad">Incompatible avec '+esc(policies[p.conflict].title)+'</em>':''}</div>
    ${btn('pickSlot '+idx,pickerTarget===idx?'Remplacement actif':'Remplacer','soft')}
   </div>`
  }).join('')}</div>
 </div>`:''

 const compareBar=mode==='catalog'&&lawCompare.length?`<div class="selectedBox" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
  <div><b>Comparateur (${lawCompare.length} / 3) :</b> ${lawCompare.map(id=>esc(policies[id]?.title||id)).join(' · ')}</div>
  <div class="btns">${btn('openCompareLaws','Comparer ('+lawCompare.length+')','primary')}${btn('clearCompareLaws','Vider','text')}</div>
 </div>`:''

 const renderRow=({p,reason})=>{
  const inLaw=s.laws.some(l=>l.id===p.id),inPending=s.pending.some(l=>l.id===p.id),inQ=s.queue.some(l=>l.id===p.id)
  const isSel=sel.includes(p.id),isCmp=lawCompare.includes(p.id)
  const conflictSel=p.conflict&&sel.includes(p.conflict)
  const issue=mode==='catalog'?billIssue(s,draft(p.id,s.me,{fund:p.cost<=0?0:s.provisional||!s.gov?2:0})):''
  const zoneNames=p.zones.length===6?'National':p.zones.map(z=>REGION_DATA[z].short).join(', ')
  let actionHtml=''
  if(mode==='catalog'){
   actionHtml=actionsBar(
    btn('law '+p.id,inLaw?'Modifier / abroger':'Étudier et simuler','primary'),
    btn('toggleCompareLaw '+p.id,isCmp?'Comparé ✓':'+ Comparer',isCmp?'paper':'soft',!isCmp&&lawCompare.length>=3?'Maximum 3 textes comparés.':''),
    p.zones.length<6?btn('showZones '+p.id,ic('map')+'Atlas','soft'):''
   )
  }else{
   const slot=pickerTarget??0
   actionHtml=isSel?chip('Retenu','yes'):btn('chooseMeasure '+p.id+' '+slot,conflictSel?'Incompatible':'Choisir pour #'+(slot+1),'soft',conflictSel?'Incompatible avec '+policies[p.conflict].title:'')
  }
  return `<div class="measureRow ${isSel?'isSelected':''}">
   <div class="measureInfo">
    <div class="measureHead"><strong>${esc(p.title)}</strong>${chip(areas[p.area])}${mSearch&&reason?chip(esc(reason),'warn'):''}${inLaw?chip('En vigueur','yes'):inPending?chip('Promulguée'):inQ?chip('Déposé','warn'):''}${p.revision?chip('67 voix'):''}${p.risky?chip('Libertés / Cour','no'):''}${infoBtn('pol-'+p.id,'Fiche complète · '+p.title)}</div>
    <p>${esc(p.desc)}</p>
    <div class="measureFacts">
     <span><b>Coût :</b> ${measureCostLabel(p)}</span>
     <span><b>Bénéficiaires :</b> ${groups[p.focus]}</span>
     <span><b>Calendrier :</b> ${esc(measureTimelineText(s,p))}</span>
     <span><b>Zone :</b> ${zoneNames}</span>
    </div>
    ${issue?`<small class="block">Indisponible actuellement : ${esc(issue)}</small>`:''}
   </div>
   <div class="measureAct">${actionHtml}</div>
  </div>`
 }

 const activeFiltersCount=(mSearch?1:0)+(mArea>=0?1:0)+(mTag?1:0)+(regF>=0?1:0)
 const tightestFilterLabel=mSearch?'la recherche « '+mSearch+' »':regF>=0?'le filtre région ('+REGION_DATA[regF].short+')':mArea>=0?'la catégorie « '+areas[mArea]+' »':mTag?'le thème « '+mTag+' »':''
 const emptyHtml=`<div class="note">
  <b>Aucune mesure ne correspond à cette combinaison de filtres.</b>
  <div class="btns" style="margin-top:8px">
   ${tightestFilterLabel?btn('mclearTightest','Retirer '+tightestFilterLabel,'primary'):''}
   ${activeFiltersCount>1?btn('mclear','Tout réinitialiser','soft'):''}
  </div>
 </div>`

 const pagerHtml=totalPages>1?`<div class="pickerCount" style="padding:8px 0;border-top:1px solid var(--border)">
  <span>Affichage ${curPage*PAGE_SIZE+1}–${Math.min((curPage+1)*PAGE_SIZE,directList.length)} sur ${directList.length} mesure${directList.length>1?'s':''}</span>
  <div class="btns">
   ${btn('lawPage '+(curPage-1),'← Précédent','soft',curPage===0?'Première page':'')}
   <span style="padding:0 6px;font-weight:700">Page ${curPage+1} / ${totalPages}</span>
   ${btn('lawPage '+(curPage+1),'Suivant →','soft',curPage>=totalPages-1?'Dernière page':'')}
  </div>
 </div>`:''

 const recs=mode==='catalog'&&!activeFiltersCount?contextualRecommendations(s):[]
 return `<div class="pickerWrap ${mode==='catalog'?'isCatalog':''}">
  ${selectedBar}${compareBar}
  <div class="pickerBar" style="flex-wrap:wrap">
   <label class="searchField" style="min-width:220px">${ic('search',17)}<input type="search" data-k="msearch" value="${esc(mSearch)}" placeholder="Rechercher : hopital, acier, Bréval acier, train, redistribution, logement…" aria-label="Rechercher une mesure"></label>
   ${mode==='catalog'?`<div style="min-width:190px">${field('lawRegion','Filtrer par région',['Toutes les régions',...REGION_DATA.map(r=>r.name)],lawRegion+1)}</div>`:''}
   ${mode!=='catalog'?infoBtn('picker','Aide sur la recherche'):''}
  </div>
  <div class="chipRow chipRail">${quickTags.map(([k,lbl])=>btn('mtag '+k,lbl,'chipBtn '+(mTag===k?'on':''))).join('')}</div>
  <div class="chipRow chipRail areasRow">${btn('marea -1','Tous ('+Object.keys(policies).length+')','chipBtn '+(mArea===-1?'on':''))}${areas.map((a,i)=>btn('marea '+i,a,'chipBtn '+(mArea===i?'on':''))).join('')}</div>
  <div class="pickerCount"><span><b>${directList.length}</b> résultat${directList.length>1?'s':''} direct${directList.length>1?'s':''}${indirectList.length?' (+ '+indirectList.length+' nationaux indirects repliés)':''}</span>${activeFiltersCount?btn('mclear','Réinitialiser les filtres','text'):''}</div>
  ${recs.length?`<div class="recStrip">
   <div class="eyebrow">Recommandées pour votre situation actuelle</div>
   <div class="nextList">${recs.map(rc=>`<div class="nextRow" style="padding:8px 0">
    <div class="nextRowBody"><b>${esc(policies[rc.id].title)}</b><small>${esc(rc.why)}</small></div>
    ${actionsBar(btn('law '+rc.id,'Simuler','soft'),btn('toggleCompareLaw '+rc.id,lawCompare.includes(rc.id)?'Comparé ✓':'+ Comparer','text'))}
   </div>`).join('')}</div>
  </div>`:''}
  <div class="measureList">${pageItems.map(renderRow).join('')||emptyHtml}</div>
  ${pagerHtml}
  ${indirectList.length?`<details style="margin-top:8px"><summary>Mesures nationales à effet indirect (${indirectList.length})</summary><div class="measureList" style="margin-top:8px">${indirectList.slice(0,12).map(renderRow).join('')}</div>${indirectList.length>12?`<small class="muted">Affinez la recherche pour filtrer les ${indirectList.length-12} autres mesures nationales.</small>`:''}</details>`:''}
 </div>`
}

function proposalDetails(o){
 const e=endorsement(s,o)
 return `<div class="dealcount"><b>${e.n}</b> voix favorables sur 100 &nbsp; ${chip(e.n>=51&&e.ok?'Majorité atteinte':'Accord incomplet',e.n>=51&&e.ok?'yes':'no')}</div>
 ${row('Premier ministre',esc(s.parties[o.pm].leader))}${row('Cabinet',o.members.map(i=>partyName(i,true)).join(' '))}
 ${o.outside.length?row('Soutien extérieur',o.outside.map(i=>partyName(i,true)).join(' ')):''}
 <p><b>Engagements :</b> ${o.program.map(id=>policies[id].title).join(' · ')}</p>
 <p class="muted">${frames[o.frame]} · ${o.term} trimestres · ${o.method?'médiation':'vote interne'}</p>
 ${e.responses.map(r=>`<div class="response"><b>${partyName(r.i,true)} · ${r.ok?'Accord':'Refus'}</b><small>${esc(r.why)}</small>${r.i!==s.me?trustGauge(r.i,true):''}</div>`).join('')}`
}

function dealForm(){
 const o=edit
 if(!o)return '<p>Sans siège à l’Assemblée, votre mouvement prépare les prochaines législatives hors séance.</p>'+btn('oppose','Entrer en action hors Assemblée','primary')
 const e=endorsement(s,o),sameDeal=s.drafted&&same(o,s.offer)
 const members=o.members,valid=unique(o.program)
 const other=s.draftOffer&&sameDeal&&!same(s.draftOffer,o)
 const refusals=e.responses.filter(r=>!r.ok)
 const mainDisagree=refusals[0]?s.parties[refusals[0].i].tag+' : '+refusals[0].why:(e.n<51?'Il manque '+(51-e.n)+' voix pour atteindre 51.':'Aucun désaccord bloquant.')
 const costTxt=s.round?'0\u00a0PA (révision)':(sameDeal&&e.ok?'0\u00a0PA (investiture)':'1\u00a0PA à l’envoi')

 const stepper=`<div class="coalStepper" role="tablist" aria-label="Étapes de l’accord">
  ${[['1','Partenaires et statut'],['2','Priorités et concessions'],['3','Relire et envoyer']].map(([num,lbl],idx)=>
   `<button type="button" class="stepbtn ${coalStep===idx+1?'on':coalStep>idx+1?'done':''}" data-a="coalStep ${idx+1}"><i>${num}</i><span>${lbl}</span></button>`
  ).join('')}
 </div>`

 const abBar=`<div class="btns" style="margin-bottom:10px">
  ${btn('saveCoalDraft A',coalDraftA?'Mettre à jour Projet A':'Enregistrer Projet A','soft')}
  ${btn('saveCoalDraft B',coalDraftB?'Mettre à jour Projet B':'Enregistrer Projet B','soft')}
  ${coalDraftA&&coalDraftB?btn('toggleCoalCompare',coalCompare?'Fermer la comparaison A / B':'Comparer Projet A et Projet B','paper'):''}
 </div>`

 let abHtml=''
 if(coalCompare&&coalDraftA&&coalDraftB){
  const eA=endorsement(s,coalDraftA),eB=endorsement(s,coalDraftB)
  const card=(lbl,dr,ed,k)=>`<div class="coalAbCard">
   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px"><b>Projet ${lbl}</b>${chip(ed.n+'/100 · '+(ed.ok&&ed.n>=51?'Viable':'Incomplet'),ed.ok&&ed.n>=51?'yes':'no')}</div>
   <small><b>Cabinet :</b> ${dr.members.map(i=>tag(s,i)).join(', ')}</small>
   <small><b>Soutien extérieur :</b> ${dr.outside.length?dr.outside.map(i=>tag(s,i)).join(', '):'Aucun'}</small>
   <small><b>Budget :</b> ${frames[dr.frame]} · ${dr.term} trim.</small>
   <small><b>Priorités :</b> ${dr.program.map(id=>policies[id].title).join(' · ')}</small>
   <small><b>Désaccords :</b> ${ed.responses.filter(r=>!r.ok).map(r=>tag(s,r.i)).join(', ')||'Aucun'}</small>
   ${btn('loadCoalDraft '+k,'Reprendre le Projet '+lbl,'soft wide')}
  </div>`
  abHtml=`<div class="coalAbGrid">${card('A',coalDraftA,eA,'A')}${card('B',coalDraftB,eB,'B')}</div>`
 }

 let stepBody=''
 if(coalStep===1){
  stepBody=`<p class="muted" style="margin-top:0">Choisissez qui entre au cabinet (portefeuilles partagés) et qui apporte un soutien extérieur (confiance et budget uniquement, sans ministère). Tout réglage reste gratuit jusqu’à l’envoi.</p>
  <div class="parties">${s.parties.map((p,i)=>i===s.me||!p.seats?'':`<div class="partnerPick partyTint" style="--party-color:${esc(p.color)}">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
    <div class="partyHero" style="margin:0">${partyPortrait(s,i,38)}<div><b>${esc(p.name)} (${esc(p.tag)})</b><small>${esc(p.leader)} · ${p.seats}\u00a0sièges</small></div></div>
    <div style="min-width:210px;flex:1">${field('role'+i,'Statut',['Hors accord','Au gouvernement','Soutien extérieur'],members.includes(i)?1:o.outside.includes(i)?2:0)}</div>
   </div>
   ${trustGauge(i,true)}
  </div>`).join('')}</div>
  ${actionsBar(btn('coalStep 2','Priorités et concessions →','primary'),btn('oppose','Passer dans l’opposition','text'))}`
 }else if(coalStep===2){
  stepBody=`<div class="cols">
   <div>
    <div class="eyebrow">Cadre budgétaire et durée</div>
    ${field('frame','Ligne budgétaire',frames,o.frame)}
    ${field('term','Dernière échéance',['4 trimestres','6 trimestres','8 trimestres'],o.term,[4,6,8])}
    ${field('method','Règlement des désaccords',['Vote interne','Médiation'],o.method)}
   </div>
   <div>
    <div class="eyebrow">Répartition des 5 portefeuilles clés</div>
    ${ministries.map((m,i)=>i===0?row(m,partyName(o.pm,true)):field('job'+i,m,members.map(k=>s.parties[k].name),o.jobs[i],members)).join('')}
   </div>
  </div>
  <div class="dealPicker"><h3>Trois engagements du programme commun</h3>${measurePicker({mode:'deal',selected:o.program})}</div>
  ${actionsBar(btn('coalStep 1','← Partenaires','soft'),btn('coalStep 3','Relire et envoyer →','primary'))}`
 }else{
  stepBody=`${proposalDetails(o)}
  ${valid?'':note('Choisissez trois engagements différents avant d’envoyer.',true)}
  ${other?btn('counter','Étudier la contre-offre','soft wide'):''}
  ${sameDeal&&e.ok?btn('invest 0','Soumettre à l’investiture (gratuit)','primary wide large'):s.round<3?pa('negotiate','Transmettre l’offre aux partenaires',s.round?0:1,'primary wide large',valid?'':'Engagements en double.'):note('Les trois tours de négociation sont épuisés. Les autres candidatures restent ouvertes.')}
  ${actionsBar(btn('coalStep 2','← Ajuster priorités','soft'),s.invite?btn('invite','Étudier une autre coalition','soft'):'',btn('oppose','Passer dans l’opposition','text'),btn('delay','Reporter les consultations','text'))}`
 }

 const stickyBar=`<div class="coalSticky" aria-live="polite">
  <div><b>${e.n}\u00a0/\u00a0100\u00a0voix</b> · Seuil 51 · ${refusals.length?refusals.length+' refus':'Tous d’accord'}<small>${esc(mainDisagree)}</small></div>
  <div style="display:flex;align-items:center;gap:8px"><small>${costTxt} · ${s.round}/3 tours</small>${coalStep<3?btn('coalStep '+(coalStep+1),'Suivant →','paper'):''}</div>
 </div>`

 return stepper+abBar+abHtml+stepBody+stickyBar
}

function policyEditor(amend=false){
 const b=edit,p=policies[b.id],z=terms(s,b),old=s.laws.find(l=>l.id===b.id),a=division(s,b),vm=voteMath(s,a,b),reason=billIssue(s,b,amend)
 const base=amend?s.agenda[0]:null
 const ds=amend?division(s,b,0,base):null
 const canClause=CLAUSE_ELIGIBLE.includes(b.id)
 const voteT=s.t+(p.lag>1&&!amend?1:0)
 const startT=z.start+(p.lag>1&&!amend?1:0)
 const firstResT=startT+(p.lag||0)
 const caducWarn=!amend&&voteT>=s.leg?note('Attention : les législatives auront lieu avant le vote de ce texte ('+date(s.leg-1)+'). En le déposant maintenant, vous consommez 1 point d’action sur une proposition qui deviendra caduque.',true):''

 const fields=b.repeal?'':`
  <div class="amendQuickBox">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
    <div class="eyebrow" style="margin:0">Variantes d’ambition ${infoBtn('amendement','Comprendre les amendements')}</div>
    ${p.cost>0?`<label style="display:inline-flex;align-items:center;gap:6px;margin:0;font-size:.82rem;cursor:pointer"><input type="checkbox" data-k="lockFund" ${lockFund?'checked':''} style="width:18px;min-height:18px;margin:0"> Verrouiller le financement (${esc(funds[b.fund])})</label>`:''}
   </div>
   <div class="btns">${[
    {id:'light',lbl:'Légère (50\u00a0%)',opt:{scale:0,fund:lockFund||p.cost<=0?b.fund:2}},
    {id:'balanced',lbl:'Équilibrée (100\u00a0%)',opt:{scale:1,fund:lockFund||p.cost<=0?b.fund:1}},
    {id:'ambitious',lbl:'Ambitieuse (150\u00a0%)'+(canClause?' + Clause':''),opt:{scale:2,fund:b.fund,clause:canClause?1:0}}
   ].map(pr=>{
    const sim=division(s,{...b,...pr.opt}),diffY=sim.yes-a.yes
    const simCost=terms(s,{...b,...pr.opt}).full
    const fundChanged=p.cost>0&&pr.opt.fund!==b.fund
    const diffLabel=diffY===0?'aucune voix gagnée':signed(diffY,0)+'\u00a0voix'
    return btn('quickAmend '+pr.id,`${pr.lbl}<small>${sim.yes}\u00a0pour (${diffLabel}) · ${money(simCost,1)}${fundChanged?' · change le financement':''}</small>`,b.scale===pr.opt.scale?'primary':'soft')
   }).join('')}</div>
  </div>
  <div class="form two">${field('scale',b.id==='tva'?'Baisse en points':'Ampleur',b.id==='tva'?['1 point','2 points','3 points']:['Légère · 50\u00a0%','Équilibrée · 100\u00a0%','Ambitieuse · 150\u00a0%'],b.scale)}
  ${p.cost>0?field('fund','Financement',funds,b.fund):''}
  ${field('wait','Prise d’effet',['Trimestre suivant','Dans deux trimestres'],b.wait)}
  ${p.life&&!p.once?field('extra','Durée',[p.life+'\u00a0trimestres',(p.life+2)+'\u00a0trimestres'],b.extra,[0,2]):''}
  ${canClause?field('clause','Garantie sociale / emploi',clauses,b.clause||0):''}</div>`
 const remQ=Math.max(1,s.leg-startT)
 const cumulMandat=p.once?z.net:round(z.net*Math.min(remQ,z.dur||remQ))
 return `<p>${esc(p.desc)}</p>${caducWarn}${p.lag>1&&!amend?note('Un trimestre de préparation avant le vote. Le délai des travaux commence ensuite à la date d’effet.'):''}<div class="dealgrid"><div>
 ${old&&!amend?field('repeal','Procédure',['Modifier ou prolonger','Abroger'],+b.repeal):''}${fields}
 ${row('Calendrier réel',`Vote possible au ${date(voteT)} · ${p.lag?'résultat au '+date(firstResT):'premier versement au '+date(startT)}`)}
 ${row('Zones concernées',p.zones.length===6?'Tout le pays':p.zones.map(k=>REGION_DATA[k].name).join(', '))}
 ${b.repeal?note('Arrêt des flux futurs. Le passé budgétaire reste acquis.'):`${row('Ce trimestre (au dépôt)',money(0))}${row(p.once?'Versement unique (brut)':'Coût brut par trimestre',money(z.gross))}${!p.once?row('Coût brut en année pleine',money(z.full)):''}${row('Solde net par versement',money(z.net))}${row('Cumul estimé d’ici '+date(s.leg-1),money(cumulMandat))}
 <p class="muted">${p.rebate?'Le remboursement représente 58\u00a0% du prélèvement brut. ':''}${b.clause?'La clause de maintien de l’emploi majore le coût de 12\u00a0% mais sécurise les postes (notamment à Bréval). ':''}${b.fund===1?'Contribution temporaire alignée sur la durée du texte.':b.fund===2?'Redéploiement de crédits de services. Le solde éventuel est emprunté.':z.net>0?'Le Trésor emprunte le coût net.':'Le rendement dépend de l’assiette fiscale.'}</p>`}
 ${p.zones.length<6?btn('showZones '+p.id,ic('map')+'Voir les zones d’effet sur l’Atlas','soft wide'):''}
 </div><div>
 <div class="eyebrow">Projection de vote (votre voix pour) ${infoBtn('voteRule','Règle du vote')}</div>
 <p class="projRule">${esc(vm.rule)} · Total projeté : <b>${a.yes} pour, ${a.no} contre, ${a.abstain} abst.</b></p>
 ${supportTable(a)}
 ${ds?note('Vote sur l’amendement estimé · '+ds.yes+' pour, '+ds.no+' contre.'):''}
 </div></div>
 ${note(b.repeal?'Les bénéficiaires actuels perdent le dispositif.':`Bénéficiaires : ${groups[p.focus]}. ${p.lag?'Travaux pendant '+p.lag+' trimestres avant les premiers résultats. Capacité mobilisée : '+p.admin+' unités.':'Effets dès la prise d’effet.'} ${effectWords(p,b)} ${p.life?'Extinction après '+z.dur+' trim.':'En vigueur jusqu’à abrogation.'} ${p.risky?'Contrôle indépendant requis à pleine intensité.':''}`)}
 ${p.conflict?'<p>Incompatible avec '+policies[p.conflict].title+'.</p>':''}
 ${amend?pa('amend','Soumettre l’amendement',0,'primary wide',reason||same(params(b),params(base))&&'Modifiez un paramètre.'):s.phase==='formation'?btn('deal','Former le gouvernement','primary wide'):s.phase==='action'?pa('file',b.repeal?'Déposer l’abrogation':'Déposer le texte',1,'primary wide',reason):''}`
}

function compareLawsModal(ids){
 const list=(ids||[]).filter(id=>policies[id]).slice(0,3)
 if(!list.length)return
 const cols=list.map(id=>{
  const p=policies[id],b=draft(id,s.me,{fund:p.cost<=0?0:s.provisional||!s.gov?2:0})
  const z=terms(s,b),div=division(s,b)
  const voteT=s.t+(p.lag>1?1:0),startT=z.start+(p.lag>1?1:0)
  const remQ=Math.max(1,s.leg-startT)
  const cumul=p.once?z.net:round(z.net*Math.min(remQ,z.dur||remQ))
  const priceNote=p.fx.price?'Effet partiel et incertain sur les prix à la consommation.':p.fx.aid?'Peut alimenter une légère pression sur les prix en période d’inflation.':'Pas d’effet direct majeur sur les prix courants.'
  return `<div class="coalAbCard">
   <span class="chip">${esc(areas[p.area])}</span>
   <h3 style="margin:6px 0 4px">${esc(p.title)}</h3>
   <p class="muted" style="margin:0 0 8px">${esc(p.desc)}</p>
   ${row('Nature',p.once?'Versement ponctuel':p.cost<0?'Recette annuelle':'Dépense / baisse de recettes annuelle')}
   ${row('Coût brut',p.once?money(z.gross)+' (unique)':money(z.full)+' / an')}
   ${row('Financement par défaut',funds[b.fund])}
   ${row('Solde net',p.once?money(z.net)+' (unique)':money(z.net)+' / trim.')}
   ${row('Cumul d’ici '+date(s.leg-1),money(cumul))}
   ${row('Bénéficiaires',groups[p.focus])}
   ${row('Calendrier',`Vote au ${date(voteT)} · effet au ${date(startT+(p.lag||0))}`)}
   ${row('Vote estimé',`${div.yes} pour · ${div.no} contre · ${div.abstain} abst.`)}
   <small class="muted" style="margin-top:6px"><b>Incertitude prix :</b> ${priceNote}</small>
   ${btn('law '+id,'Simuler et ajuster','primary wide')}
  </div>`
 }).join('')
 show('Comparaison de mesures ('+list.length+' / 3)',`<p class="muted">Mêmes conventions comptables pour comparer versement ponctuel et flux annuel (fermer cette feuille ne coûte aucun PA).</p><div class="cards ${list.length===2?'twoCards':''}" style="grid-template-columns:repeat(${list.length},minmax(0,1fr))">${cols}</div>`,true)
}

function effectWords(p,b){
 const map={aid:'Revenu des bénéficiaires en hausse (risque de pression sur les prix).',price:'Répercussion partielle sur les prix.',wage:'Accord conditionné à la confiance et aux marges.',audit:'Recettes incertaines après contrôle.',migrationWork:'Renforce la population active sur les métiers en tension.',migrationStudy:'Attire étudiants et chercheurs.',migrationAsylum:'Accélère l’instruction des titres.',migrationBorder:'Renforce le contrôle frontalier.',integration:'Accélère l’accès à l’emploi et la cohésion.'}
 return Object.entries(p.fx).map(([k,v])=>map[k]||effects[k]+(v>0?' en hausse.':' en baisse.')).join(' ')
}

function supportTable(v){
 return `<div class="totals"><b>${v.yes} pour</b><b>${v.no} contre</b><b>${v.abstain} abst.</b></div>
 ${s.parties.filter(p=>p.seats>0).map(p=>{
  const ch=v.ballots[p.id],pillCls=ch===0?'is-good':ch===1?'is-bad':'is-muted'
  return `<details class="voteRow"><summary><span>${partyName(p.id,true)} · ${p.seats}\u00a0sièges</span><span class="semPill ${pillCls}">${choices[ch]}</span></summary><p>${esc(v.reasons[p.id]||'Vote du groupe')}${v.rebels?.[p.id]?' · '+v.rebels[p.id]+' dissidents s’abstiennent.':''}</p>${p.id!==s.me?trustGauge(p.id,true):''}</details>`
 }).join('')}`
}

function tabs(list){
 return '<div class="tabs" role="tablist">'+list.map((x,i)=>btn('tab '+i,x,'tab '+(sub===i?'on':''))).join('')+'</div>'
}

function parliamentView(tabIdx=0){
 const queue=s.queue.map(b=>`<div class="item"><div><b>${partyName(b.actor,true)} · ${esc(billTitle(b))}</b><small>Éligible dès ${date(b.ready)} · ${funds[b.fund]}</small></div>${b.actor===s.me&&s.phase==='action'?actionsBar(btn('pact '+b.id,'Négocier soutien'),btn('drop '+b.id,'Retirer','text')):''}</div>`).join('')
 const recentVotes=s.votes.slice(0,6).map((v,i)=>`<div class="item"><div><b>${esc(v.title)}</b><small>${date(v.t)} · ${v.yes}\u00a0pour · ${v.no}\u00a0contre · ${v.abstain}\u00a0abst.</small></div>${btn('voteDetails '+i,v.pass?'Adopté':'Rejeté',v.pass?'green':'red')}</div>`).join('')
 const nextWindows=`<div class="kpiGrid smallKpi" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:6px 0">
  <div class="kpiTile"><span>Scrutins tenus</span><strong>${s.votes.length}</strong></div>
  <div class="kpiTile"><span>Lois en vigueur</span><strong>${s.laws.length}</strong></div>
  <div class="kpiTile"><span>Législatives</span><strong>${date(s.leg-1)}</strong></div>
 </div>`
 if(tabIdx===0)return pairs(
  seatPanel(),
  stack(
   majoritySimPanel(),
   panel('Ordre du jour & Derniers scrutins',`
    ${queue||'<p class="muted" style="margin-top:0">Aucun texte en file d’attente : cliquez « Simuler » sur un projet recommandé ou explorez le catalogue des mesures.</p>'}
    <div class="eyebrow" style="margin-top:12px">Fenêtres parlementaires & registre des scrutins</div>
    ${nextWindows}
    ${recentVotes||'<p class="muted">Les votes en séance apparaîtront ici dès la clôture du premier trimestre.</p>'}
   `,'Session · '+date(s.t),'contextCard','voteRule'),
   s.parties.some(p=>rebels(p,{}))?panel('Discipline de groupe',s.parties.filter(p=>rebels(p,{})).map(p=>note(esc(p.tag)+' · '+rebels(p,{})+' députés pourraient s’abstenir sur un vote favorable.',true)).join(''),'Cohésion parlementaire','contextCard'):''
  )
 )
 // tabIdx === 1 : Lois & Mesures en 3 vues immédiates (Mes textes / Explorer / En application)
 ensureV6(s)
 const myQueue=s.queue.filter(b=>b.actor===s.me)
 const withdrawn=s.v6.withdrawnBills||[]
 const activeCount=s.pending.length+s.laws.length
 const subBar=`<div class="subSwitchRow" role="tablist" aria-label="Vues des lois et mesures">
  ${btn('lawSub mine','Mes textes ('+(myQueue.length+withdrawn.length)+')',lawSub==='mine'?'primary':'soft')}
  ${btn('lawSub explore','Explorer ('+Object.keys(policies).length+' mesures)',lawSub==='explore'?'primary':'soft')}
  ${btn('lawSub active','En application ('+activeCount+')',lawSub==='active'?'primary':'soft')}
 </div>`
 if(lawSub==='mine'){
  const pledges=s.gov?.pledges?.filter(q=>q.status==='ouvert')||[]
  return subBar+pairs(
   stack(
    panel('Propositions au calendrier ('+myQueue.length+')',myQueue.length?myQueue.map(b=>`<div class="item">
     <div><b>${esc(billTitle(b))}</b><small>${esc(measureTimelineText(s,policies[b.id],b.wait||0))} · ${funds[b.fund]}</small></div>
     ${s.phase==='action'?actionsBar(btn('pact '+b.id,'Négocier soutien','soft'),btn('drop '+b.id,'Retirer','text')):''}
    </div>`).join(''):'<p class="muted">Aucun texte déposé par votre groupe pour cette séance. Basculez sur « Explorer » pour en simuler et déposer un.</p>'+btn('lawSub explore','Explorer les mesures →','primary'),'File parlementaire'),
    panel('Textes retirés et suites possibles ('+withdrawn.length+')',withdrawn.length?withdrawn.map(wb=>`<div class="project">
     <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b>${esc(wb.title)}</b>${chip(wb.status==='redepose'?'Redéposé':wb.status==='reporte'?'Préparé':wb.status==='abandonne'?'Abandonné':'Retiré',wb.status==='redepose'?'yes':'warn')}</div>
     <small>${date(wb.t)} · ${esc(wb.reason)}</small>
     ${['retire','reporte'].includes(wb.status)?`<div class="btns" style="margin-top:8px">
      ${btn('withdrawnAct '+wb.id+' redeploy',wb.redraft&&s.phase==='action'?'Déposer le redéploiement · 1 PA':'Préparer par redéploiement','primary')}
      ${btn('withdrawnAct '+wb.id+' hold','Conserver pour le prochain budget','soft')}
      ${btn('withdrawnAct '+wb.id+' abandon','Abandonner','text')}
     </div>`:''}
    </div>`).join(''):'<p class="muted">Aucun texte retiré. En cas de rejet budgétaire, tout texte devenu irrecevable apparaît ici avec sa cause et son chemin de reprise.</p>','Continuité parlementaire')
   ),
   stack(
    panel('Engagements à traduire en loi',pledges.length?pledges.map(q=>`<div class="item"><div><b>${esc(policies[q.id].title)}</b><small>Engagement de coalition · avant ${date(q.due)}</small></div>${btn('law '+q.id,'Préparer le texte','primary')}</div>`).join(''):'<p class="muted">Aucun engagement de coalition en attente de dépôt.</p>','Pacte et programme'),
    panel('Raccourcis utiles',actionsBar(btn('lawSub active','Voir les '+activeCount+' textes en application','paper'),btn('compare','Comparer Chèque vs TVA','soft')),'Accès direct')
   )
  )
 }
 if(lawSub==='active'){
  return subBar+panel('Lois en vigueur et chantiers actifs ('+activeCount+')',projectList()+note('Capacité nationale de chantier : '+capacity(s)+'\u00a0unités par trimestre. Les chantiers lancés en premier avancent en priorité ; les suivants sont reportés sans facturation.'),'Suivi d’exécution, décrets et territoires','','budget')
 }
 return subBar+panel('Explorer le catalogue des mesures',measurePicker({mode:'catalog'}),Object.keys(policies).length+' mesures · recherche instantanée sans accent, pagination courte et comparateur (3 textes max)','','picker')
}
