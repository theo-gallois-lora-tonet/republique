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

function inboxBlock(){
 const all=(s.press?.inbox||[]).filter(x=>x.status==='open'||x.status==='relance')
 const calmFirstTurn=s.t===s.start&&(s.mode===0||s.diff==='decouverte')
 const items=calmFirstTurn?all.slice(0,1):all
 const count=all.length
 return `<section class="panel inboxPanel"><div class="panelHelp">${infoBtn('inbox','Boîte de réception politique')}</div>
  ${small('Dépêches & sollicitations · 0\u00a0PA')}
  <div class="inboxHead"><h2>Dépêches & presse</h2>${chip(count?count+' en attente':'Trimestre calme',count?'warn':'yes')}</div>
  ${items.length?items.map(it=>`<div class="dispatchItem ${it.status==='relance'?'urgent':''}">
   <div class="partyHero" style="margin:0;flex:1;min-width:0">
    <span class="waxSeal" aria-hidden="true">${it.status==='relance'?'!':'§'}</span>
    ${portraitSvg(it.media.includes('Radio')?'fig_radio':'fig_courrier',{size:38,accent:'#b89143',label:it.media})}
    <div style="min-width:0"><div class="inboxMeta">${chip(it.status==='relance'?'Relance immédiate':it.kind==='interview'?'Interview':it.kind==='question'?'Question surprise':it.kind==='conference'?'Conférence':'Invitation',it.status==='relance'?'no':'')} <small>${esc(it.media)}</small></div>
    <b>${esc(it.title)}</b><small>${esc(it.context)}</small></div>
   </div>
   ${btn('openPress '+it.id,it.status==='relance'?'Répondre':'Ouvrir','primary')}
  </div>`).join(''):'<p class="muted">Aucune dépêche presse urgente. Vous pouvez lancer une conférence dans Studio Médias ou publier sur L’Agora.</p>'}
  ${calmFirstTurn&&count>1?`<small class="muted">+ ${count-1} autre(s) sollicitation(s) dans Médias → Studio & L’Agora.</small>`:''}
  ${actionsBar(btn('page medias 0',ic('mic')+'Studio Médias & L’Agora','soft'),btn('page medias 2',ic('star')+'Grand Débat TV','soft'))}
 </section>`
}

function v4UrgentCards(){
 ensureV4(s)
 const cards=[]
 const lk=s.v4.activeLeak
 if(lk&&!lk.handled){
  cards.push(`<section class="v4AlertCard">
   <div class="panelHelp">${infoBtn('press','Crise de fuite médiatique')}</div>
   ${small('Alerte Le Courrier d’Astrée · Fuite révélée')}
   <h3>${esc(lk.title)}</h3>
   <p>${esc(lk.text)}</p>
   ${impactPreview({ap:0,up:['Assumer limite la perte (−1 créd.)'],down:['Nier fragilise la crédibilité (−5)'],risk:'Contre-attaquer mobilise mais crispe'})}
   ${actionsBar(btn('leakChoice own','Assumer en transparence','primary'),btn('leakChoice counter','Contre-attaquer sur L’Agora','soft'),btn('leakChoice deny','Démentir formellement','red'))}
  </section>`)
 }
 const sc=s.v4.scandal
 if(sc&&!sc.resolved){
  cards.push(`<section class="v4AlertCard">
   <div class="panelHelp">${infoBtn('dossier','Gérer un scandale interne')}</div>
   <div class="partyHero" style="margin-bottom:6px">${portraitSvg(sc.portrait,{size:52,accent:'#b23b3b',label:sc.role})}<div>${small('Dilemme humain · Affaire sensible')}<h3>${esc(sc.title)}</h3><small>${esc(sc.role)}</small></div></div>
   <p>${esc(sc.text)}</p>
   ${impactPreview({ap:0,up:['Couvrir : cohésion +5','Lâcher : crédibilité +4'],down:['Couvrir : crédibilité −3','Lâcher : cohésion −7'],risk:'Couvrir expose à une révélation dans 1 à 3 trimestres'})}
   ${actionsBar(btn('scandalChoice drop','Lâcher et sanctionner','primary'),btn('scandalChoice cover','Couvrir votre proche (risque de fuite)','red'))}
  </section>`)
 }
 const rp=s.v4.ruptureAlert
 if(rp&&!rp.resolved){
  const q=s.parties[rp.partyId]
  cards.push(`<section class="v4AlertCard">
   <div class="partyHero" style="margin-bottom:6px">${partyPortrait(s,rp.partyId,52)}<div>${small('Crise au sein du cabinet')}<h3>${esc(q.leader)} (${esc(q.tag)}) menace de démissionner</h3></div></div>
   <p>Mécontent de la ligne suivie (confiance ${Math.round(q.trust[s.me]??40)}/100), le partenaire menace de claquer la porte du gouvernement en direct.</p>
   ${actionsBar(btn('ruptureChoice concede','Céder pour stabiliser (+14 conf.)','primary'),btn('ruptureChoice reframe','Recadrer fermement (+2 créd.)','soft'),btn('ruptureChoice replace','Remanier et reprendre le portefeuille','red'))}
  </section>`)
 }
 return cards.join('')
}

function dossierBrief(){
 const g=s.gov,p=you(),form=s.phase==='formation',c=s.crisis,e=c?events.find(x=>x.id===c.id):null
 const br=s.terr?.breval,loc=s.terr?.localChoice
 const reachable=by(seatedIds(s).filter(i=>i!==s.me),i=>closeness(p,s.parties[i])+(s.parties[i].trust[s.me]??50)/2+s.parties[i].seats*.4).slice(0,3)

 if(form){
  const need=Math.max(0,51-p.seats)
  const partnerChipsHtml=p.seats>0&&reachable.length
   ?`<div class="partnerPills">${reachable.map(i=>`<button type="button" class="partnerChip" style="--party-color:${esc(s.parties[i].color)};min-height:36px" data-a="profile ${i}">${partyPortrait(s,i,26)}<span>${esc(s.parties[i].tag)} · ${s.parties[i].seats}\u00a0s. · ${Math.round(s.parties[i].trust[s.me])}/100</span></button>`).join('')}</div>`
   :'<p>Construisez votre base électorale pour atteindre 4\u00a0% aux législatives.</p>'
  return `<section class="dossierCard">
   <div class="panelHelp">${infoBtn('coalition','Négocier une majorité')}</div>
   <div class="dossierHead">${themeVignetteSvg('parlement',96,60)}<div>${small('Dossier prioritaire · Consultations présidentielles')}
   <h2>${p.seats>=51?'Former votre gouvernement majoritaire':p.seats>0?`Bâtir une majorité (${need}\u00a0voix à trouver)`:'Hors Assemblée : préparer la percée'}</h2></div></div>
   <div class="q4Grid">
    <div><span class="qLbl">Situation & compétence</span><p>${p.seats>=51?`Avec ${p.seats}\u00a0sièges, vous pouvez gouverner seul ou ouvrir un pacte.`:p.seats>0?`<b>${esc(p.name)}</b> (${p.seats}\u00a0sièges · ${partyStatus(p)}). L’investiture exige <b>51\u00a0oui</b>.`:`0\u00a0siège : vous agissez hors Assemblée sur le terrain.`}</p></div>
    <div><span class="qLbl">Partenaires accessibles</span>${partnerChipsHtml}</div>
    <div><span class="qLbl">Coût & échéance</span><p>1<sup>re</sup> offre : <b>1\u00a0PA</b> (3 tours max). Contre-offres et vote sont <b>gratuits</b>.</p></div>
    <div><span class="qLbl">En cas de refus</span><p>${s.rival?`${esc(s.parties[s.rival.pm].leader)} (${esc(s.parties[s.rival.pm].tag)}) tente une coalition (${seats(s,allies(s.rival))}\u00a0voix).`:'Affaires courantes (urgences par redéploiement seul).'}</p></div>
   </div>
   ${p.seats>0?actionsBar(btn('deal',ic('vote')+'Négocier un accord','primary'),btn('oppose','Passer dans l’opposition','paper'),reachable.length?btn('profile '+reachable[0],'Examiner '+s.parties[reachable[0]].tag,'soft'):''):actionsBar(btn('oppose','Entrer en action hors Assemblée','primary'))}
  </section>`
 }

 // Si le dossier Bréval est actif et non arbitré, le mettre en avant ou relié au dossier
 if(br&&br.stage>=1&&!br.resolved&&br.stance===null){
  const promised=hasBrevalPromise(s)
  return `<section class="dossierCard">
   <div class="panelHelp">${infoBtn('dossier','Comprendre ce dossier')}</div>
   <div class="dossierHead">${themeVignetteSvg('crise',116,72)}<div>${small('Dossier prioritaire · Bassin du Nord · Bréval · Étape '+br.stage+'/4')}
   <h2>Aciéries de Bréval · 1 450 emplois menacés</h2></div></div>
   <div class="q4Grid">
    <div><span class="qLbl">Qui demande quoi & compétence</span><p><b>FerroNord SA</b> envisage la fermeture de deux lignes à <b>Bréval</b> (aucun licenciement effectif à ce stade). Les salariés réclament des garanties ; toute aide budgétaire exige une loi votée par l’Assemblée.</p></div>
    <div><span class="qLbl">Origine & promesse</span><p>Dossier territorial et industriel. ${promised?'<b>Attention :</b> vous avez pris un engagement public sur ces emplois ; la presse vous demandera des comptes.':'Aucune promesse préalable enregistrée sur Bréval.'}</p></div>
    <div><span class="qLbl">Actions & coût</span><p>Se déplacer, défendre une commande rail, proposer une reconversion ou refuser l’aide : <b>1 PA</b>. En opposition, vous faites pression sans engager directement le Trésor. Résultat FerroNord au <b>${date(br.resolveAt)}</b>.</p></div>
    <div><span class="qLbl">Réactions & inaction</span><p>Le refus d’aide ou l’inaction renforcent la mobilisation syndicale et exposent les 2 lignes à la fermeture ; une loi avec clause emploi consolide le maintien mais coûte des crédits.</p></div>
   </div>
   ${actionsBar(btn('openBreval',ic('map')+'Arbitrer le dossier de Bréval','primary'),btn('jumpRegion 1','Voir Bréval sur la carte','paper'),e&&c.answer===null?btn('crisis','Voir aussi : '+e.title,'soft'):'')}
  </section>`
 }

 if(e){
  const regName=e.region>=0?REGION_DATA[e.region].name:'Tout le pays'
  const compTxt=e.competence==='locale'?'Compétence communale (subvention, norme ou médiation)':e.competence==='mixte'?'Compétence partagée État / collectivités':'Compétence nationale'
  const vigTheme=e.id.includes('gaz')||e.id.includes('frontiere')?'diplomatie':e.id.includes('prime')||e.id.includes('panier')?'budget':'crise'
  return `<section class="dossierCard">
   <div class="panelHelp">${infoBtn('dossier','Lire un dossier')}</div>
   <div class="dossierHead">${themeVignetteSvg(vigTheme,116,72)}<div>${small('Dossier du trimestre · '+esc(e.actor)+(e.step?' · Étape '+e.step:'')+' · '+regName)}
   <h2>${esc(e.title)}</h2></div></div>
   <p class="dossierLead">${esc(e.text)} ${c.extra?'<b>'+esc(c.extra)+'</b>':''}</p>
   <div class="q4Grid">
    <div><span class="qLbl">Compétence & rôle</span><p>${compTxt}. Vous agissez comme <b>${s.gov?.pm===s.me?'Premier ministre':inPower(s)?'membre de la majorité':p.seats>0?'opposition parlementaire (influence publique)':'mouvement hors Assemblée'}</b>.</p></div>
    <div><span class="qLbl">Statut & échéance</span><p>${c.answer!==null?'<b>Réponse enregistrée :</b> '+esc(e.actions[c.answer][0]):'En attente d’arbitrage avant la clôture de '+date(s.t)+'.'}</p></div>
    <div><span class="qLbl">Coût & options</span><p>Arbitrer ce dossier coûte <b>1 PA</b> (0 M C du parti). Vous pouvez aussi préparer une loi pérenne ou laisser passer.</p></div>
    <div><span class="qLbl">Si vous ne répondez pas</span><p>${inPower(s)?'Sans réponse, la tension sociale augmente (+1,5 pt) et le dossier évolue sans votre arbitrage.':'Le gouvernement peut trancher seul à la clôture ; votre silence laisse l’initiative à la majorité.'}</p></div>
   </div>
   ${actionsBar(
    btn('crisis',c.answer!==null?'Relire votre arbitrage':'Ouvrir et arbitrer le dossier','primary'),
    e.region>=0?btn('jumpRegion '+e.region,ic('map')+'Voir '+regName,'paper'):'',
    p.seats>0?btn('page parliament 1','Rechercher une loi','soft'):btn('page party 1','Actions hors Assemblée','soft')
   )}
  </section>`
 }

 if(loc&&!loc.done){
  return `<section class="dossierCard">
   <div class="panelHelp">${infoBtn('dossier','Arbitrage territorial')}</div>
   ${small('Opportunité territoriale · '+esc(loc.actor)+' · '+REGION_DATA[loc.region].name)}
   <h2>${esc(loc.title)}</h2>
   <p class="dossierLead">${esc(loc.text)}</p>
   ${actionsBar(btn('openLocal',ic('map')+'Arbitrer ce projet territorial','primary'),btn('jumpRegion '+loc.region,'Voir la carte','paper'))}
  </section>`
 }

 return `<section class="dossierCard calm">
  <div class="panelHelp">${infoBtn('bureau','Trimestre d’initiative')}</div>
  ${small('Trimestre ordinaire · '+date(s.t))}
  <h2>${inPower(s)?'Conduire le programme de la majorité':p.seats>0?'Construire l’alternance':'Développer votre mouvement hors Assemblée'}</h2>
  <p class="dossierLead">${inPower(s)?'Aucune urgence immédiate ne bloque le trimestre : c’est le moment d’avancer sur vos engagements de coalition, le budget ou un chantier territorial.':p.seats>0?'Déposez une contre-proposition, ouvrez une commission de contrôle, contestez un vote ou nouez des médiations.':'Recrutez dans vos régions prioritaires, publiez votre programme et intervenez sur L’Agora pour préparer les législatives.'}</p>
  ${actionsBar(p.seats>0?btn('page pouvoir 1','Rechercher une mesure','primary'):btn('page carriere 1','Recruter & faire campagne','primary'),btn('page country 0',ic('map')+'Explorer l’Atlas d’Astrée','paper'))}
 </section>`
}

function roleQuickActions(){
 const p=you(),g=s.gov,a=s.phase==='action'
 const items=[]
 if(g?.pm===s.me){
  if((s.budgetYear<Math.floor(s.t/4)||s.provisional)&&!s.budget)items.push(btn('page gov 1',ic('coin')+'Arbitrer le budget annuel','reminder urgentRem'))
  items.push(btn('page parliament 1',ic('search')+'Déposer un texte de majorité','soft'))
  items.push(btn('page gov',ic('gov')+'Suivre les engagements de coalition','soft'))
 }else if(inPower(s)){
  items.push(btn('page parliament 1',ic('search')+'Déposer un texte (1 PA)','soft'))
  items.push(btn('page gov',ic('gov')+'Vérifier les engagements communs','soft'))
  items.push(btn('page party 2',ic('party')+'Relations avec les partenaires','soft'))
 }else if(p.seats>0){
  items.push(btn('page parliament 1',ic('search')+'Déposer une alternative (1 PA)','soft'))
  if(g)items.push(btn('page gov',ic('parliament')+'Commission ou censure constructive','soft'))
  items.push(btn('page party 1',ic('flag')+'Campagne & critique de votes','soft'))
 }else{
  // 0 siège : actions hors Assemblée bien distinctes
  items.push(btn('recruit '+(p.homeRegion||0),ic('plus')+'Recruter en '+REGION_DATA[p.homeRegion||0].short+' · 0,6 M C · 1 PA','primary',!a||p.ap<1||p.money<.6?'Indisponible':''))
  items.push(btn('petition '+(p.homeRegion||0),ic('flag')+'Pétition citoyenne · 1 PA','soft',!a||p.ap<1?'Indisponible':''))
  items.push(btn('page party 3',ic('mic')+'Parler sur L’Agora','soft'))
  items.push(btn('page party 2',ic('party')+'Nouer des liens politiques','soft'))
 }
 if(s.crisis?.id==='panier')items.push(btn('compare',ic('price')+'Comparer Chèque vs TVA','reminder'))
 if(canDissolve(s)&&s.president===s.me)items.push(btn('dissolve','Convoquer des législatives anticipées','reminder urgentRem'))
 if(s.terr?.localChoice&&!s.terr.localChoice.done)items.push(btn('openLocal',ic('map')+'Projet : '+s.terr.localChoice.title,'reminder'))
 return `<div class="roleActions"><div class="eyebrow">Actions adaptées à votre rôle (${s.gov?.pm===s.me?'Premier ministre':inPower(s)?'Ministre':p.seats>0?partyStatus(p):'Fondateur · 0 siège'})</div><div class="btns">${items.join('')}</div></div>`
}

function turnPaceStrip(){
 // Rythme progressif sur les 3 premiers trimestres (surtout Initiation / Découverte)
 if(s.t>=s.start+3)return ''
 if(s.t>s.start&&s.mode!==0&&s.diff!=='decouverte')return ''
 const p=you()
 const step1Done=s.phase!=='formation'&&(!s.crisis||s.crisis.answer!==null)
 const step2Done=p.ap<3||s.queue.some(b=>b.actor===s.me)
 const curStep=!step1Done?1:!step2Done?2:3
 return `<div class="paceStrip" aria-label="Rythme du trimestre">
  <span class="paceItem ${curStep===1?'now':step1Done?'done':''}"><i>1</i>${s.phase==='formation'?'Choisir majorité ou opposition':'Arbitrer le dossier prioritaire'}</span>
  <span class="paceItem ${curStep===2?'now':step2Done?'done':''}"><i>2</i>${p.seats>0?'Déposer un texte ou agir (PA)':'Recruter ou parler sur L’Agora'}</span>
  <span class="paceItem ${curStep===3?'now':''}"><i>3</i>Clore le trimestre & voir l’effet</span>
 </div>`
}

function advisorWidget(){
 ensureV3(s)
 if(!s.profile?.advisorOn)return ''
 const adv=advisorAdvice(s)
 return `<section class="advisorCard" aria-label="Conseillère de cabinet">
  ${portraitSvg('advisor',{size:54,accent:'#9c6d27',label:'Maëlys Laurent · Conseillère de cabinet'})}
  <div class="advBody">
   <div class="advTop"><span class="eyebrow">Conseillère de cabinet · Maëlys Laurent</span>${chip(esc(adv.step))}</div>
   <p>${esc(adv.text)}</p>
  </div>
  ${btn('toggleAdvisor','Masquer','text advHide')}
 </section>`
}

function checklistCard(){
 const items=quarterChecklist(s)
 if(!items.length)return ''
 const doneCount=items.filter(x=>x.done).length
 return `<section class="panel checkPanel">
  <div class="checkHead"><div>${small('Feuille de route · '+date(s.t))}<h3>Checklist du trimestre</h3></div>${chip(doneCount+'/'+items.length,doneCount===items.length?'yes':'')}</div>
  <div class="checkList">${items.map(it=>`<div class="checkRow ${it.done?'isDone':''} ${it.mandatory&&!it.done?'isMand':''}">
   <span class="checkDot" aria-hidden="true">${it.done?'✓':it.mandatory?'!':'·'}</span>
   <div class="checkTxt"><b>${esc(it.label)}</b>${it.mandatory&&!it.done?'<small class="bad">Action obligatoire avant clôture</small>':''}</div>
   ${!it.done?btn(it.action,esc(it.cta),'soft'):''}
  </div>`).join('')}</div>
 </section>`
}

function paGuideBlock(){
 const p=you()
 const pistes=[
  {pole:'Pouvoir',icon:'parliament',title:s.phase==='formation'?'Négocier la majorité ou préparer l’opposition':p.seats>0?'Déposer une loi ou simuler une majorité':'Rencontrer une personnalité d’influence',
   sub:s.phase==='formation'?'1\u00a0PA pour la 1re offre · gratuit pour explorer':'Consultez les '+Object.keys(policies).length+' mesures et le simulateur 51/67',
   act:s.phase==='formation'?'deal':p.seats>0?'page pouvoir 1':'page pouvoir 3',cta:s.phase==='formation'?'Négocier':'Ouvrir'},
  {pole:'Médias',icon:'mic',title:'Tenir une conférence de presse ou parler sur L’Agora',
   sub:'Façonnez votre image perçue (L’Agora gratuit · 0\u00a0PA) et lisez la revue à chaud',
   act:'page medias 0',cta:'Studio'},
  {pole:'Atlas & Terrain',icon:'map',title:'Inspecter les 6 régions et les 4 pays voisins',
   sub:'Débloquez des crédits locaux, apaisez une frontière ou visitez Bréval',
   act:'page country 0',cta:'Atlas'}
 ]
 return `<section class="panel paGuidePanel">${small('Guide d’action · '+p.ap+'\u00a0PA disponibles ce tour')}
  <h2 style="font-size:1.12rem;margin-bottom:8px">Que faire de vos PA ce tour ?</h2>
  <div class="paGuideGrid">${pistes.map(x=>`<div class="paGuideItem">
   <span class="paTag">${esc(x.pole)}</span>
   <b>${esc(x.title)}</b>
   <small>${esc(x.sub)}</small>
   ${btn(x.act,ic(x.icon,15)+x.cta,'soft wide')}
  </div>`).join('')}</div>
 </section>`
}

function desk(){
 const g=s.gov,p=you(),pm=g?.pm,need=Math.max(0,51-p.seats)
 const nextPledge=inPower(s)?g?.pledges?.find(q=>q.status==='ouvert'):null
 const env=computeEnvergure(s)
 const roleKey=getPlayerRoleKey(s)
 const roleBanner=getPlayerTitle(s)
 const ribbonRole=roleKey==='president'?'pres':roleKey==='pm'?'pm':roleKey==='gov'?'gov':roleKey==='out'?'out':'opp'
 const ribbon=`<section class="situationRibbon role-${ribbonRole}">
  <div class="ribCol ribParty">
   ${partyPortrait(s,s.me,44)}
   <div>
    <span class="ribK">${esc(roleBanner)} · Envergure ${env.level}/5 (${esc(env.title)})</span>
    <strong>${partyName(s.me,false,true)}</strong>
    <small>${p.seats}\u00a0/\u00a0100 sièges · ${partyStatus(p)} ${p.seats>0&&p.seats<51?`· <b>manque ${need}\u00a0voix</b>`:''}</small>
   </div>
  </div>
  <div class="ribCol">
   <span class="ribK">Gouvernement</span>
   <strong>${g?esc(s.parties[pm].leader)+' ('+esc(s.parties[pm].tag)+')':'Affaires courantes'}</strong>
   <small>${g?seats(s,allies(g))+'\u00a0soutiens · '+g.members.map(i=>s.parties[i].tag).join(', '):'Aucune majorité investie'}</small>
  </div>
  <div class="ribCol">
   <span class="ribK">Intention de vote</span>
   <strong>${pct(s.poll.pct[s.me])} <small class="muted">(±\u00a0${fmt(diffSpec(s).pollErr)}\u00a0pt)</small></strong>
   <small>Crédibilité ${fmt(p.cred,0)}/100 · Trésorerie ${fmt(p.money,2)}\u00a0M\u00a0C</small>
  </div>
  <div class="ribCol">
   <span class="ribK">Échéance prioritaire</span>
   <strong>${s.phase==='formation'?'Investiture':nextPledge?policies[nextPledge.id].title:p.seats===0?'Objectif 4\u00a0% · Législatives':'Législatives'}</strong>
   <small>${s.phase==='formation'?'Consultations ouvertes':nextPledge?'Avant '+date(nextPledge.due):date(s.leg-1)+' ('+(s.leg-s.t)+'\u00a0trim.)'}</small>
  </div>
 </section>`

 const miniAtlasPanel=`<section class="panel miniAtlasCard">
  <div class="miniAtlasHead"><div>${small('Atlas vivant · Astrée & 4 voisins')}</div>${btn('page country 0',ic('map',15)+'Grand Atlas','soft')}</div>
  ${miniAtlasSvg(s)}
  <div class="miniDiploBar">${NEIGHBORS.map(nb=>{
   const d=neighborDiplo(s,nb.id),dm=DIPLO_META[d.status]||DIPLO_META.neutre
   return `<button type="button" class="miniDiploBtn" data-a="pickNeighbor ${nb.id}">${esc(nb.name.replace(/^(République du |Confédération de |Royaume de |Union de )/,'') )} <span class="semPill" style="background:${dm.bg};color:${dm.txt}">${esc(dm.label)}</span></button>`
  }).join('')}</div>
 </section>`

 return `<div class="deskStack">${ribbon}${turnPaceStrip()}${advisorWidget()}<div class="deskLayout">
   <div class="deskMain">${v4UrgentCards()}${dossierBrief()}${roleQuickActions()}${inboxBlock()}${paGuideBlock()}</div>
   <div class="deskSide">${checklistCard()}${miniAtlasPanel}${compactMetrics()}${!s.profile?.advisorOn?btn('toggleAdvisor','Afficher la conseillère de cabinet','text wide'):''}</div>
  </div></div>`
}

// --- Sélecteur unifié de mesures (Catalogue, Accords de coalition, Contre-offres, Programme électoral) ---
function measureCostLabel(p){
 const unit=p.once?'Md C · versement unique':'Md C / an'
 const dur=p.once?'':p.life?' · '+p.life+' trim.':' · pérenne'
 const sign=p.cost<0?'Recette +'+fmt(Math.abs(p.cost))+' Md C / an'+dur:fmt(p.cost)+' '+unit+dur
 return sign
}

function measurePicker(ctx){
 // ctx: { mode: 'catalog'|'deal'|'program', selected?: string[], replaceIdx?: number }
 const mode=ctx.mode||'catalog',sel=ctx.selected||[]
 const list=searchPolicies(mSearch,mArea,mTag)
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

 return `<div class="pickerWrap ${mode==='catalog'?'isCatalog':''}">
  ${selectedBar}
  <div class="pickerBar">
   <label class="searchField">${ic('search',17)}<input type="search" data-k="msearch" value="${esc(mSearch)}" placeholder="Rechercher : hopital, écologie, redistribution, migration, Bréval…" aria-label="Rechercher une mesure"></label>
   ${mode!=='catalog'?infoBtn('picker','Aide sur la recherche'):''}
  </div>
  <div class="chipRow chipRail">${quickTags.map(([k,lbl])=>btn('mtag '+k,lbl,'chipBtn '+(mTag===k?'on':''))).join('')}</div>
  <div class="chipRow chipRail areasRow">${btn('marea -1','Tous ('+Object.keys(policies).length+')','chipBtn '+(mArea===-1?'on':''))}${areas.map((a,i)=>btn('marea '+i,a,'chipBtn '+(mArea===i?'on':''))).join('')}</div>
  <div class="pickerCount"><span>${list.length} mesure${list.length>1?'s':''}</span>${mSearch||mArea>=0||mTag?btn('mclear','Effacer les filtres','text'):''}</div>
  ${mode==='catalog'&&!mSearch&&mArea===-1&&!mTag?`<div class="recStrip">
   <div class="eyebrow">Recommandées pour votre situation (5 pistes clés)</div>
   <div class="btns">${(()=>{
    const rec=[],meP=you()
    if(s.m.inflation>=4.2)rec.push('aide','superprofits')
    if(s.m.services<55)rec.push('hopital','urgences_lits')
    if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved)rec.push('rail','fonds_reindus')
    if(s.m.housing<52)rec.push('hlm','ptz_primo')
    for(const g of meP.goals){const f=Object.values(policies).find(x=>x.area===g&&!rec.includes(x.id));if(f)rec.push(f.id)}
    return [...new Set(rec)].filter(id=>policies[id]).slice(0,5).map(id=>btn('law '+id,esc(policies[id].title),'soft')).join('')
   })()}</div>
  </div>`:''}
  <div class="measureList">${list.map(p=>{
   const inLaw=s.laws.some(l=>l.id===p.id),inPending=s.pending.some(l=>l.id===p.id)
   const isSel=sel.includes(p.id)
   const conflictSel=p.conflict&&sel.includes(p.conflict)
   const issue=mode==='catalog'?billIssue(s,draft(p.id,s.me,{fund:p.cost<=0?0:s.provisional||!s.gov?2:0})):''
   const zoneNames=p.zones.length===6?'National':p.zones.map(z=>REGION_DATA[z].short).join(', ')
   let actionHtml=''
   if(mode==='catalog'){
    actionHtml=actionsBar(
     btn('law '+p.id,inLaw?'Modifier / abroger':'Étudier & simuler','primary'),
     p.zones.length<6?btn('showZones '+p.id,ic('map')+'Carte','soft'):''
    )
   }else{
    const slot=pickerTarget??0
    actionHtml=isSel?chip('Retenu','yes'):btn('chooseMeasure '+p.id+' '+slot,conflictSel?'Incompatible':'Choisir pour #'+(slot+1),'soft',conflictSel?'Incompatible avec '+policies[p.conflict].title:'')
   }
   return `<div class="measureRow ${isSel?'isSelected':''}">
    <div class="measureInfo">
     <div class="measureHead"><strong>${esc(p.title)}</strong>${chip(areas[p.area])}${inLaw?chip('En vigueur','yes'):inPending?chip('Promulguée'):''}${p.revision?chip('67 voix'):''}${p.risky?chip('Libertés / Cour','no'):''}${infoBtn('pol-'+p.id,'Fiche complète · '+p.title)}</div>
     <p>${esc(p.desc)}</p>
     ${impactPreview({ap:1,money:measureCostLabel(p),up:Object.entries(p.fx).filter(([,v])=>v>0).slice(0,2).map(([k])=>effects[k]||k),down:Object.entries(p.fx).filter(([,v])=>v<0).slice(0,1).map(([k])=>effects[k]||k),risk:p.risky?'Cour à 150 %':p.revision?'67 voix':''})}
     <div class="measureFacts">
      <span><b>Bénéficiaires :</b> ${groups[p.focus]}</span>
      <span><b>Délai :</b> ${p.lag?p.lag+' trim. travaux':'Immédiat'}${p.lag>1?' (+1 trim. prép.)':''}</span>
      <span><b>Zone :</b> ${zoneNames}</span>
     </div>
     ${issue?`<small class="block">Indisponible actuellement : ${esc(issue)}</small>`:''}
    </div>
    <div class="measureAct">${actionHtml}</div>
   </div>`
  }).join('')||note('Aucune mesure ne correspond à cette recherche. Essayez « hopital », « écologie », « redistribution » ou « migration ».')}</div>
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
 return `<div class="dealgrid"><div>
 ${small('Composition du cabinet · '+s.round+' / 3 offres envoyées')}
 ${s.parties.map((p,i)=>i===s.me||!p.seats?'':`<div class="partnerPick partyTint" style="--party-color:${esc(p.color)}">
  <div class="partyHero" style="margin-bottom:6px">${partyPortrait(s,i,38)}<div><b>${esc(p.name)} (${esc(p.tag)})</b><small>${esc(p.leader)} · ${p.seats}\u00a0sièges</small></div></div>
  ${field('role'+i,'Rôle dans l’accord',['Hors accord','Au gouvernement','Soutien extérieur (confiance & budget)'],members.includes(i)?1:o.outside.includes(i)?2:0)}
  ${trustGauge(i,true)}
 </div>`).join('')}
 <details><summary>Portefeuilles et méthode d’arbitrage</summary>
 ${ministries.map((m,i)=>i===0?row(m,partyName(o.pm,true)):field('job'+i,m,members.map(k=>s.parties[k].name),o.jobs[i],members)).join('')}
 ${field('method','Désaccord interne',['Vote interne','Médiation'],o.method)}</details>
 <details open><summary>Ligne budgétaire et durée du pacte</summary>
 ${field('frame','Ligne budgétaire',frames,o.frame)}${field('term','Dernière échéance',['4 trimestres','6 trimestres','8 trimestres'],o.term,[4,6,8])}</details>
 </div><div>${proposalDetails(o)}
 ${note('Chaque partenaire doit consentir. Un soutien extérieur reste libre sur les lois ordinaires. Filtrer ou modifier l’offre reste gratuit jusqu’à l’envoi.')}
 ${valid?'':note('Choisissez trois engagements différents.',true)}
 ${other?btn('counter','Étudier la contre-offre','soft wide'):''}
 ${sameDeal&&e.ok?btn('invest 0','Soumettre à l’investiture (gratuit)','primary wide'):s.round<3?pa('negotiate','Transmettre l’offre',s.round?0:1,'primary wide',valid?'':'Engagements en double.'):note('Les trois tours de négociation sont épuisés. Les autres candidatures restent ouvertes.')}
 ${s.invite?btn('invite','Étudier une autre coalition','soft wide'):''}${btn('oppose','Passer dans l’opposition','text wide')}
 ${btn('delay','Reporter les consultations','text wide')}
 </div></div>
 <div class="dealPicker"><h3>Choisir les trois engagements du programme commun</h3>${measurePicker({mode:'deal',selected:o.program})}</div>`
}

function policyEditor(amend=false){
 const b=edit,p=policies[b.id],z=terms(s,b),old=s.laws.find(l=>l.id===b.id),a=division(s,b),reason=billIssue(s,b,amend)
 const base=amend?s.agenda[0]:null
 const ds=amend?division(s,b,0,base):null
 const canClause=CLAUSE_ELIGIBLE.includes(b.id)
 const fields=b.repeal?'':`
  <div class="amendQuickBox">
   <div class="eyebrow">Atelier d’amendement rapide & variantes d’ambition ${infoBtn('amendement','Comprendre les amendements')}</div>
   <div class="btns">${[
    {id:'light',lbl:'Alléger · Légère (50\u00a0%)',opt:{scale:0,fund:p.cost>0?2:0}},
    {id:'balanced',lbl:'Équilibrée (100\u00a0%)',opt:{scale:1,fund:p.cost>0?1:0}},
    {id:'ambitious',lbl:'Ambitieuse (150\u00a0%)'+(canClause?' + Clause':''),opt:{scale:2,clause:canClause?1:0}}
   ].map(pr=>{
    const sim=division(s,{...b,...pr.opt}),diffY=sim.yes-a.yes
    const simCost=terms(s,{...b,...pr.opt}).full
    return btn('quickAmend '+pr.id,`${pr.lbl} <small>(${signed(diffY,0)}\u00a0voix · ${money(simCost,1)})</small>`,b.scale===pr.opt.scale?'primary':'soft')
   }).join('')}</div>
  </div>
  <div class="form two">${field('scale',b.id==='tva'?'Baisse en points':'Variante d’ambition',b.id==='tva'?['1 point','2 points','3 points']:['Légère · 50\u00a0%','Équilibrée · 100\u00a0%','Ambitieuse · 150\u00a0%'],b.scale)}
  ${p.cost>0?field('fund','Financement',funds,b.fund):''}
  ${field('wait','Prise d’effet',['Trimestre suivant','Dans deux trimestres'],b.wait)}
  ${p.life&&!p.once?field('extra','Durée',[p.life+'\u00a0trimestres',(p.life+2)+'\u00a0trimestres'],b.extra,[0,2]):''}
  ${canClause?field('clause','Garantie sociale / emploi',clauses,b.clause||0):''}</div>`
 return `<p>${esc(p.desc)}</p>${p.lag>1&&!amend?note('Un trimestre de préparation avant le vote. Le délai des travaux commence ensuite à la date d’effet.'):''}<div class="dealgrid"><div>
 ${old&&!amend?field('repeal','Procédure',['Modifier ou prolonger','Abroger'],+b.repeal):''}${fields}
 ${row('Effet au plus tôt',date(z.start+(p.lag>1&&!amend?1:0)))}
 ${row('Zones concernées',p.zones.length===6?'Tout le pays':p.zones.map(k=>REGION_DATA[k].name).join(', '))}
 ${b.repeal?note('Arrêt des flux futurs. Le passé budgétaire reste acquis.'):`${row('Ce trimestre',money(0))}${row(p.once?'Versement unique':'Coût brut par trimestre',money(z.gross))}${!p.once?row('Année pleine',money(z.full)):''}${row('Coût net estimé par versement',money(z.net))}
 <p class="muted">${p.rebate?'Le remboursement représente 58 % du prélèvement brut. ':''}${b.clause?'La clause de maintien de l’emploi majore le coût de 12 % mais sécurise les postes (notamment à Bréval). ':''}${b.fund===1?'Contribution temporaire alignée sur la durée du texte.':b.fund===2?'Réduction de crédits de services. Le solde éventuel est emprunté.':z.net>0?'Le Trésor emprunte le coût net.':'Le rendement dépend de l’assiette fiscale.'}</p>`}
 ${p.zones.length<6?btn('showZones '+p.id,ic('map')+'Voir les zones d’effet sur la carte','soft wide'):''}
 </div><div>
 <div class="eyebrow">Vote final estimé · votre voix pour ${infoBtn('voteRule','Règle du vote')}</div>
 ${supportTable(a)}
 ${ds?note('Amendement estimé · '+ds.yes+' pour, '+ds.no+' contre.'):''}
 </div></div>
 ${note(b.repeal?'Les bénéficiaires actuels perdent le dispositif.':`Priorité · ${groups[p.focus]}. ${p.lag?'Travaux pendant '+p.lag+' trimestres avant les premiers résultats. Capacité mobilisée · '+p.admin+' unités.':'Effets dès la prise d’effet.'} ${effectWords(p,b)} ${p.life?'Extinction après '+z.dur+' trim.':'En vigueur jusqu’à abrogation.'} ${p.risky?'Contrôle indépendant requis à pleine intensité.':''}`)}
 ${p.conflict?'<p>Incompatible avec '+policies[p.conflict].title+'.</p>':''}
 ${amend?pa('amend','Soumettre l’amendement',0,'primary wide',reason||same(params(b),params(base))&&'Modifiez un paramètre.'):s.phase==='formation'?btn('deal','Former le gouvernement','primary wide'):s.phase==='action'?pa('file',b.repeal?'Déposer l’abrogation':'Déposer le texte',1,'primary wide',reason):''}`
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
 // tabIdx === 1 : Lois & Mesures (Catalogue unifié + Projets & lois en cours d'exécution)
 return stack(
  panel('Catalogue et recherche de mesures',measurePicker({mode:'catalog'}),Object.keys(policies).length+' mesures · recherche gratuite par domaine, mot-clé ou synonyme','','picker'),
  panel('Lois en vigueur & chantiers actifs ('+(s.pending.length+s.laws.length)+')',projectList()+note('Capacité de chantier · '+capacity(s)+'\u00a0unités par trimestre. Les anciens chantiers passent en premier ; les autres sont décalés sans facturation.'),'Suivi d’exécution et décrets','contextCard','budget')
 )
}
