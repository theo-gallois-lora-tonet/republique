// V4 Chantier 5 : Les « Grands Soirs » — Soirée Électorale 20h00, Grand Débat Télévisé en 3 manches & Votes à suspense.

// 1. GRAND DÉBAT TÉLÉVISÉ (3 manches portrait vs portrait + piège sur vraie contradiction passée)
let tvDebateState=null

function pickMainRival(s){
 const seated=s.parties.filter(p=>p.id!==s.me&&p.seats>0)
 if(!seated.length)return s.parties.find(p=>p.id!==s.me)||s.parties[0]
 if(s.gov&&s.gov.pm!==s.me)return s.parties[s.gov.pm]
 return by(seated,p=>p.seats+(100-closeness(s.parties[s.me],p))*.4)[0]
}

function findRealContradiction(s,rival){
 // Cherche une vraie contradiction / promesse en retard / esquive dans l'historique réel
 const broken=s.gov?.pledges?.find(q=>q.status==='rompu')
 if(broken&&s.gov&&allies(s.gov).includes(rival.id)){
  return {label:'Piège : citer leur promesse rompue (« '+policies[broken.id].title+' »)',
   quote:'« Vous aviez promis « '+policies[broken.id].title+' » à vos électeurs : pourquoi le texte n’a-t-il jamais été voté à temps ? »',
   bonus:14,reason:'Contradiction vérifiée dans les comptes parlementaires : '+rival.leader+' est mis en difficulté !'}
 }
 if(s.terr?.breval?.stage>=1&&s.terr.breval.outcome==='closed'){
  return {label:'Piège : interpeller sur la fermeture des aciéries de Bréval',
   quote:'« 1 450 familles du Bassin du Nord ont perdu leur emploi à Bréval : où étaient vos garanties ? »',
   bonus:12,reason:'Le rappel des faits de Bréval marque fortement l’audience.'}
 }
 const recentVote=s.votes.find(v=>v.author===rival.id&&!v.pass)
 if(recentVote){
  return {label:'Piège : rappeler leur échec sur « '+recentVote.title+' »',
   quote:'« Votre propre texte « '+recentVote.title+' » a été rejeté par l’Assemblée : qui peut croire à votre majorité ? »',
   bonus:11,reason:'Attaque précise fondée sur le registre réel des scrutins.'}
 }
 return {label:'Piège : confronter leurs chiffres à l’inflation ('+pct(s.m.inflation)+') et la dette ('+pct(debtPct(s.m))+')',
  quote:'« Avec une inflation à '+pct(s.m.inflation)+' et une dette à '+pct(debtPct(s.m))+', vos promesses ne sont pas financées ! »',
  bonus:9,reason:'Confrontation chiffrée efficace en direct.'}
}

function startTvDebate(s){
 const rival=pickMainRival(s),trap=findRealContradiction(s,rival)
 tvDebateState={
  rivalId:rival.id,
  round:0,
  momentum:50, // 0..100 (> 50 avantage joueur)
  trapUsed:false,
  trap,
  log:[],
  done:false,
  rounds:[
   {title:'Manche 1 · Pouvoir d’achat & finances',prompt:`Inflation à ${pct(s.m.inflation)}, chômage à ${pct(s.m.unemployment)} : comment défendez-vous votre cap économique face à ${rival.leader} ?`},
   {title:'Manche 2 · Territoires & services publics',prompt:`Services à ${fmt(s.m.services,0)}/100 et tensions locales : quelle réponse concrète proposez-vous aux régions d’Astrée ?`},
   {title:'Manche 3 · Crédibilité & gouvernance',prompt:`Dernière prise de parole face aux électeurs : pourquoi vous faire confiance plutôt qu’à ${rival.name} ?`}
  ]
 }
}

function stepTvDebate(s,choice){
 if(!tvDebateState||tvDebateState.done)return
 const st=tvDebateState,rival=s.parties[st.rivalId],me=s.parties[s.me]
 let delta=0,summary=''
 if(choice==='trap'&&!st.trapUsed){
  st.trapUsed=true
  delta=st.trap.bonus
  summary=st.trap.reason
 }else if(choice==='facts'){
  delta=me.cred>=55?8:4
  summary='Argumentaire chiffré et posé : l’audience salue votre maîtrise des dossiers (+'+delta+').'
 }else if(choice==='vision'){
  delta=me.pop>=48?9:5
  summary='Cap clair autour de votre slogan « '+s.profile.slogan.slice(0,48)+' » (+'+delta+').'
 }else{
  // attack
  const rivalStrong=rival.cred>me.cred+6
  delta=rivalStrong?-5:10
  summary=rivalStrong?rival.leader+' retourne votre attaque avec sang-froid ('+delta+').':'Échange vif qui galvanise votre camp (+'+delta+').'
 }
 // Riposte du rival (équilibrée)
 const rivalCounter=Math.round((rival.cred-50)/12)+3
 const net=delta-rivalCounter
 st.momentum=Math.round(limit(st.momentum+net,12,88))
 st.log.push({round:st.round+1,summary,net})
 st.round++
 if(st.round>=3)st.done=true
}

function tvDebatePanel(){
 ensureV4(s)
 const me=you(),rival=pickMainRival(s),a=s.phase==='action'
 if(!tvDebateState)startTvDebate(s)
 const st=tvDebateState,curRival=s.parties[st.rivalId]||rival
 const curRound=st.rounds[st.round]

 if(me.debated){
  const last=s.v4.debates[0]
  return panel('Grand Débat Télévisé · Terminé ce trimestre',`
   ${last?`<div class="debateScoreBanner ${last.won?'isWin':'isLoss'}">
    <strong>Sondage express « Qui a convaincu ? »</strong>
    <b>${esc(me.leader)} : ${last.score}\u00a0% · ${esc(last.rivalName)} : ${100-last.score}\u00a0%</b>
   </div>`:''}
   <p class="muted">Un Grand Débat télévisé peut être disputé une fois par trimestre (1\u00a0PA · 0,5\u00a0M\u00a0C).</p>
   ${s.v4.debates.length?`<h3>Historique des duels télévisés</h3>${s.v4.debates.map(d=>row(date(d.t)+' · vs '+esc(d.rivalName)+' ('+esc(d.rivalTag)+')',d.score+'\u00a0% · '+(d.won?'Convaincant':'Battu'))).join('')}`:''}
  `,'Plateau TV en direct · Radio & Télévision d’Astrée','','press')
 }

 return panel('Grand Débat Télévisé · Face-à-face en 3 manches',`
  <div class="tvBanner"><span>EN DIRECT · 20H30</span><b>FACE-À-FACE D’ASTRÉE</b><span>${st.done?'SONDAGE EXPRESS':'MANCHE '+(st.round+1)+' / 3'}</span></div>
  <div class="debateStage">
   <div class="debater" style="--party-color:${esc(me.color)}">${partyPortrait(s,s.me,72)}<b>${esc(me.leader)}</b><small>${esc(me.name)} (${esc(me.tag)})</small></div>
   <div class="debateMeter">
    <span class="eyebrow">Dynamique en direct</span>
    <div class="debateBar"><i style="width:${st.momentum}%;background:${esc(me.color)}"></i><i style="width:${100-st.momentum}%;background:${esc(curRival.color)}"></i></div>
    <div class="debateNums"><b>${st.momentum}\u00a0%</b><span>vs</span><b>${100-st.momentum}\u00a0%</b></div>
   </div>
   <div class="debater" style="--party-color:${esc(curRival.color)}">${partyPortrait(s,curRival.id,72)}<b>${esc(curRival.leader)}</b><small>${esc(curRival.name)} (${esc(curRival.tag)})</small></div>
  </div>
  ${st.log.length?`<div class="debateLog">${st.log.map(l=>`<p><b>Manche ${l.round} :</b> ${esc(l.summary)}</p>`).join('')}</div>`:''}
  ${!st.done?`<div class="briefing"><h3>${esc(curRound.title)}</h3><p>${esc(curRound.prompt)}</p></div>
   <div class="debateChoices">
    ${btn('debateStep facts','Argumenter par les chiffres (Crédibilité)','primary wide')}
    ${btn('debateStep vision','Défendre votre cap & slogan (Rassemblement)','soft wide')}
    ${btn('debateStep attack','Offensif : pousser '+esc(curRival.leader)+' dans ses retranchements','soft wide')}
    ${!st.trapUsed?btn('debateStep trap',ic('warning')+esc(st.trap.label),'paper wide'):''}
   </div>`
  :`<div class="debateScoreBanner ${st.momentum>=52?'isWin':'isLoss'}">
    <span class="eyebrow">Sondage express « Qui a convaincu ? »</span>
    <h3>${st.momentum>=52?esc(me.leader)+' remporte le débat ('+st.momentum+'\u00a0%)':esc(curRival.leader)+' devance de peu ('+(100-st.momentum)+'\u00a0%)'}</h3>
    ${impactPreview({ap:1,money:'0,5\u00a0M\u00a0C',up:st.momentum>=52?['Popularité +3,2','Crédibilité +2,4','Dynamique +3,6']:[],down:st.momentum<52?['Popularité −1,6','Crédibilité −1,2']:[]})}
    ${a?actionsBar(pa('finishDebate','Valider l’impact du débat · 1\u00a0PA · 0,5\u00a0M\u00a0C',1,'primary',campaignError(.5)),btn('resetDebate','Relancer la répétition','text')):note('Attendez la phase d’action pour enregistrer l’impact du débat.')}
   </div>`}
 `,'3 manches · piège sur contradiction réelle · sondage express','','press')
}

// 2. SOIRÉE ÉLECTORALE 20H00 EN DIRECT (séquence ~4s avec bouton Passer, Hémicycle progressif & bascule des 6 régions)
let electionNightPlayedFor=-1,electionNightTimer=null

function openElectionNight(s){
 if(!s||s.phase!=='bilan'||!s.result)return
 electionNightPlayedFor=s.t
 const r=s.result
 const topParties=by(s.parties.map(p=>p.id),i=>r.seats[i]||0).slice(0,4)
 popup='electionNight'
 show('20H00 — SOIRÉE ÉLECTORALE D’ASTRÉE',`
  <div class="tvBanner isLive"><span>20H00 — ESTIMATIONS EN DIRECT</span><b>LÉGISLATIVES · ${date(s.t).toUpperCase()}</b><span>100 SIÈGES</span></div>
  <div class="enGrid">
   <div class="enHemi">
    <div id="enHemiBox">${chamber()}</div>
    <div class="enStatus" id="enStatus">Dépouillement national en cours… Seuil de majorité : 51 sièges</div>
   </div>
   <div class="enSide">
    <div class="enLeaders">${topParties.map(id=>{
     const q=s.parties[id]
     return `<div class="enLeaderCard" style="--party-color:${esc(q.color)}">${partyPortrait(s,id,48)}<div><b>${esc(q.leader)}</b><small>${esc(q.tag)} · ${pct(r.pct[id])}</small></div><strong>${r.seats[id]}</strong></div>`
    }).join('')}</div>
    <div class="enRegions" id="enRegions">${REGION_DATA.map((rg,j)=>{
     const sc=r.regional[j]||[],lead=by(sc.map((_,k)=>k),k=>sc[k]||0)[0]??0,lp=s.parties[lead]
     return `<div class="enRegChip" data-reg="${j}" data-clr="${esc(lp?.color||'#566371')}"><span>${esc(rg.short)}</span><b>${lp?esc(lp.tag)+' '+fmt(sc[lead]||0)+'\u00a0%':''}</b></div>`
    }).join('')}</div>
   </div>
  </div>
  ${actionsBar(btn('close','Passer vers le bilan détaillé →','primary wide'))}
 `,true)

 // Animation progressive sur ~3,6 s (désactivée proprement si prefers-reduced-motion)
 const reduced=settings.reduced||(typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion:reduce)').matches)
 const circles=[...modal.querySelectorAll('#enHemiBox circle')]
 const regChips=[...modal.querySelectorAll('#enRegions .enRegChip')]
 if(reduced){
  regChips.forEach(c=>{c.style.background=c.dataset.clr;c.classList.add('flipped')})
  const st=$('#enStatus');if(st)st.textContent='Résultats définitifs : '+s.parties[r.winner].name+' en tête ('+r.seats[r.winner]+' sièges).'
  return
 }
 circles.forEach(c=>{c.style.opacity='0.12'})
 let step=0
 clearInterval(electionNightTimer)
 electionNightTimer=setInterval(()=>{
  if(!modal.open||popup!=='electionNight'){clearInterval(electionNightTimer);return}
  const chunk=Math.min(100,(step+1)*10)
  for(let k=step*10;k<chunk;k++)if(circles[k])circles[k].style.opacity='1'
  if(step<regChips.length){
   const rc=regChips[step];rc.style.background=rc.dataset.clr;rc.classList.add('flipped')
  }
  if(typeof AudioFX!=='undefined')AudioFX.tick(0.9+step*0.04)
  step++
  if(step>=10){
   clearInterval(electionNightTimer)
   if(typeof AudioFX!=='undefined')AudioFX.gavel()
   const st=$('#enStatus');if(st)st.textContent='20H00 · '+s.parties[r.winner].name+' arrive en tête ('+r.seats[r.winner]+' sièges · '+s.parties[s.me].tag+' : '+s.parties[s.me].seats+' siège'+(s.parties[s.me].seats>1?'s':'')+').'
  }
 },340)
}

// 3. VOTE À SUSPENSE (marge réelle serrée selon la règle active — jamais 53/26/21 !)
function isSuspenseVote(v){
 if(!v)return false
 if(typeof voteMath==='function')return voteMath(s,v).tight
 const need=v.rule==='révision'?67:['confiance','censure'].includes(v.rule)?51:0
 if(need)return Math.abs(v.yes-need)<=4
 return Math.abs(v.yes-v.no)<=6||(v.yes+v.no+v.abstain<=55)
}

function runSuspenseReveal(){
 const v=s.votes?.[0]
 if(!v||!isSuspenseVote(v)||settings.reduced||settings.fast)return
 const dots=[...document.querySelectorAll('.chamber.reveal circle')]
 if(!dots.length)return
 dots.forEach(d=>{d.style.opacity='0.15'})
 let idx=0
 const t=setInterval(()=>{
  if(idx>=dots.length){clearInterval(t);if(typeof AudioFX!=='undefined')AudioFX.gavel();return}
  for(let k=0;k<12&&idx<dots.length;k++,idx++)dots[idx].style.opacity='1'
  if(typeof AudioFX!=='undefined')AudioFX.tick(0.95+idx/200)
 },170)
}
