// V4 Chantier 5 : Les « Grands Soirs » — Soirée Électorale 20h00, Grand Débat Télévisé en 3 manches & Votes à suspense.

// 1. GRAND DÉBAT TÉLÉVISÉ (Préparation réelle, 3 manches parlées, anti-répétition, post-direct honnête)
let tvDebateState=null

function pickMainRival(s){
 const seated=s.parties.filter(p=>p.id!==s.me&&p.seats>0)
 if(!seated.length)return s.parties.find(p=>p.id!==s.me)||s.parties[0]
 if(s.gov&&s.gov.pm!==s.me)return s.parties[s.gov.pm]
 return by(seated,p=>p.seats+(100-closeness(s.parties[s.me],p))*.4)[0]
}

function buildDebateEvidence(s,rival){
 const items=[]
 items.push({id:'data',kind:'Chiffre daté',label:`Inflation ${pct(s.m.inflation)}, chômage ${pct(s.m.unemployment)}, dette ${pct(debtPct(s.m))}`,
  quote:`« Au ${date(s.t)}, l’inflation atteint ${pct(s.m.inflation)} et le chômage ${pct(s.m.unemployment)} : c’est sur ces faits que nous arbitrons. »`,bestOn:'facts'})
 const broken=s.gov?.pledges?.find(q=>q.status==='rompu')
 const failVote=s.votes.find(v=>v.author===rival.id&&!v.pass)
 if(broken&&s.gov&&allies(s.gov).includes(rival.id)){
  items.push({id:'rival',kind:'Bilan adverse vérifié',label:`Promesse non tenue : ${policies[broken.id].title}`,
   quote:`« Vous aviez inscrit « ${policies[broken.id].title} » dans votre pacte : le délai est passé sans vote. »`,bestOn:'trap'})
 }else if(failVote){
  items.push({id:'rival',kind:'Vote adverse vérifié',label:`Échec en séance sur « ${failVote.title} »`,
   quote:`« Votre propre proposition « ${failVote.title} » a été écartée par l’Assemblée (${failVote.no} contre). »`,bestOn:'trap'})
 }else{
  items.push({id:'rival',kind:'Citation adverse',label:`Position de ${rival.tag} sur ${areas[rival.goals[0]]}`,
   quote:`« ${rival.leader} défend « ${rival.line} », mais ses votes laissent de côté l’équilibre des territoires. »`,bestOn:'trap'})
 }
 const fieldLoc=s.terr?.breval?.stage>=1?`Aciéries de Bréval (1 450 emplois menacés dans le Nord)`:`Accès aux soins dans les Hautes-Terres (${fmt(s.m.services,0)}/100)`
 items.push({id:'field',kind:'Témoignage de terrain',label:fieldLoc,
  quote:`« Sur le terrain, à ${s.terr?.breval?.stage>=1?'Bréval':'Rochefort-Haut'}, les habitants veulent des actes vérifiables, pas des slogans. »`,bestOn:'vision'})
 items.push({id:'concession',kind:'Concession chiffrée',label:`Clause d’évaluation publique à 4 trimestres`,
  quote:`« Je suis prêt à inscrire une clause d’évaluation publique : si l’effet n’est pas là dans quatre trimestres, nous corrigeons. »`,bestOn:'concession'})
 return items
}

function findRealContradiction(s,rival){
 const ev=buildDebateEvidence(s,rival).find(x=>x.id==='rival')
 return {label:'Citer un fait vérifié : '+(ev?.label||rival.line),quote:ev?.quote||'',bonus:10,reason:'Rappel factuel précis qui oblige '+rival.leader+' à se justifier.'}
}

function startTvDebate(s,mode='prep'){
 const rival=pickMainRival(s),evidence=buildDebateEvidence(s,rival),trap=findRealContradiction(s,rival)
 const me=s.parties[s.me]
 tvDebateState={
  mode, // 'prep' | 'rehearsal' | 'live'
  rivalId:rival.id,
  objective:'cred', // 'cred' | 'field' | 'challenge'
  prepIds:['data','field'],
  evidence,
  round:0,
  momentum:50,
  trapUsed:false,
  trap,
  usedStyles:{},
  lastChoice:'',
  bestQuote:'',
  promiseLabel:'',
  log:[],
  done:false,
  rounds:[
   {title:'Manche 1 · Vos engagements devant le pays',
    prompt:`Modératrice : « ${me.leader}, face à une inflation à ${pct(s.m.inflation)} et une dette à ${pct(debtPct(s.m))}, que répondez-vous aux citoyens qui doutent de vos engagements ? »`},
   {title:'Manche 2 · Contradiction directe de '+rival.leader,
    prompt:`${rival.leader} (${rival.tag}) vous coupe : « Vos priorités ne sont pas financées au ${date(s.t)}. Qu’acceptez-vous concrètement de reporter ou de réviser ? »`},
   {title:'Manche 3 · Dernière relance avant conclusion',
    prompt:`Modératrice : « Pour conclure devant les téléspectateurs, quel engagement précis et vérifiable prenez-vous pour le trimestre à venir ? »`}
  ]
 }
}

function debateRoundOptions(s,st){
 const rival=s.parties[st.rivalId],me=s.parties[s.me]
 const hasEv=id=>(st.prepIds||[]).includes(id)
 const evData=st.evidence.find(x=>x.id==='data')
 const evField=st.evidence.find(x=>x.id==='field')
 const evConc=st.evidence.find(x=>x.id==='concession')
 const opts=[
  {id:'facts',
   label:st.round===0?'« Voici nos chiffres vérifiés : nous ne promettons rien au-delà des recettes votées. »':st.round===1?'« Nos comptes sont publics : chaque crédit supplémentaire est gagé ou redéployé. »':'« Nous publierons un bilan chiffré trimestre par trimestre devant l’Assemblée. »',
   note:(hasEv('data')?'Appuyé par votre fiche chiffrée · ':'')+(st.usedStyles.facts?'Attention : argument déjà utilisé (risque de répétition)':'Pertinent sur le budget et la crédibilité'),
   quote:evData?.quote||'« Les chiffres de '+date(s.t)+' guident nos arbitrages. »'},
  {id:'vision',
   label:st.round===0?'« Derrière les ratios, il y a la vie quotidienne : nous protégeons d’abord les territoires fragiles. »':st.round===1?'« Ce que je refuse de sacrifier, ce sont les services essentiels sur le terrain. »':'« Je m’engage à porter nos priorités sur le terrain et à revenir rendre compte. »',
   note:(hasEv('field')?'Appuyé par votre témoignage de terrain · ':'')+(st.usedStyles.vision?'Attention : registre déjà utilisé':'Parle aux électeurs des bassins et régions'),
   quote:evField?.quote||'« Notre cap : '+s.profile.slogan+' »'},
  {id:'concession',
   label:st.round===0?'« Nous acceptons une clause d’évaluation publique pour corriger le tir si les effets tardent. »':st.round===1?'« Je suis prêt à séquencer nos mesures et à négocier les modalités avec les groupes modérés. »':'« Je propose une clause d’évaluation à 4 trimestres vérifiable par tous les groupes. »',
   note:(hasEv('concession')?'Appuyé par votre concession préparée · ':'')+'Rassure les modérés, peut décevoir les plus radicaux',
   quote:evConc?.quote||'« Une clause d’évaluation publique garantit le sérieux de l’engagement. »',
   promise:'Inscrire une clause d’évaluation publique sur nos mesures phares'},
  {id:'attack',
   label:`« ${rival.leader}, votre propre camp a contribué aux blocages que vous dénoncez aujourd’hui. »`,
   note:'Offensif : efficace seulement si votre crédibilité tient face au rival',
   quote:`« Les électeurs savent comparer vos discours de plateau et vos votes en séance, ${rival.leader}. »`}
 ]
 if(!st.trapUsed&&st.round>=1){
  opts.push({id:'trap',label:st.trap.quote||st.trap.label,note:(hasEv('rival')?'Dossier adverse préparé · ':'')+'Contradiction vérifiée dans les archives du jeu',quote:st.trap.quote||st.trap.label})
 }
 return opts
}

function stepTvDebate(s,choice){
 if(!tvDebateState)startTvDebate(s,'live')
 if(tvDebateState.done)return
 const st=tvDebateState,rival=s.parties[st.rivalId],me=s.parties[s.me]
 if(st.mode==='prep')st.mode='live'
 const usedBefore=st.usedStyles[choice]||0
 st.usedStyles[choice]=usedBefore+1
 const hasEv=id=>(st.prepIds||[]).includes(id)
 const opts=debateRoundOptions(s,st)
 const chosenOpt=opts.find(o=>o.id===choice)||opts[0]
 if(chosenOpt?.quote&&(!st.bestQuote||st.round===2))st.bestQuote=chosenOpt.quote
 if(chosenOpt?.promise)st.promiseLabel=chosenOpt.promise

 // Évaluation multi-facteurs (pertinence de la manche + preuve préparée + cohérence + pénalité de répétition !)
 let delta=0,summary='',rivalReply=''
 if(choice==='trap'&&!st.trapUsed){
  st.trapUsed=true
  delta=(hasEv('rival')?11:7)+(st.round===1?2:0)
  summary=st.trap.reason
  rivalReply=`${rival.leader} tente de recentrer le débat sur la conjoncture actuelle.`
 }else if(choice==='facts'){
  const base=(me.cred>=55?7:4)+(hasEv('data')?2:0)+(st.round===0?2:0)
  if(usedBefore>=2){
   delta=-5
   summary='Répétition relevée sur le plateau : réciter les mêmes chiffres pour la troisième fois lasse le public et offre une ouverture au rival.'
   rivalReply=`${rival.leader} : « Vous répétez le même tableau depuis vingt minutes sans répondre à la question ! »`
  }else if(usedBefore===1){
   delta=Math.round(base*.45)
   summary='Réponse chiffrée solide, mais l’effet de surprise retombe à la seconde reprise.'
   rivalReply=`${rival.leader} conteste vos hypothèses de recettes.`
  }else{
   delta=base
   summary='Argumentaire chiffré et daté : la modératrice souligne la précision de votre réponse.'
   rivalReply=`${rival.leader} reconnaît le constat tout en contestant la méthode.`
  }
 }else if(choice==='vision'){
  const base=(me.pop>=46?7:4)+(hasEv('field')?3:0)+(st.round===2?2:0)
  if(usedBefore>=2){
   delta=-4
   summary='Discours général trop répété : le public attend une réponse précise aux objections.'
   rivalReply=`${rival.leader} : « De belles formules, mais rien de concret sur le calendrier ! »`
  }else{
   delta=usedBefore===1?Math.round(base*.5):base
   summary='Ancrage de terrain apprécié par les téléspectateurs attentifs aux réalités locales.'
   rivalReply=`${rival.leader} oppose la contrainte budgétaire à vos engagements locaux.`
  }
 }else if(choice==='concession'){
  const base=6+(hasEv('concession')?3:0)+(st.round===1?2:0)
  delta=usedBefore>=1?Math.round(base*.4):base
  summary='Ouverture maîtrisée : votre proposition d’évaluation publique désamorce une partie de l’attaque.'
  rivalReply=`${rival.leader} : « Nous jugerons sur pièces si cet engagement est vraiment tenu. »`
 }else{
  const rivalStrong=rival.cred>me.cred+5
  delta=usedBefore>=1?-4:rivalStrong?-5:8
  summary=usedBefore>=1?'L’agressivité répétée fatigue les téléspectateurs indécis.':rivalStrong?rival.leader+' retourne votre attaque avec sang-froid.':'Contre-attaque vive qui mobilise votre électorat.'
  rivalReply=rivalStrong?`${rival.leader} cite votre bilan avec calme et reprend la main.`:`${rival.leader} hausse le ton sur la défensive.`
 }
 // Conditionner la manche 3 à la réponse précédente
 if(st.round===1&&st.rounds[2]){
  st.rounds[2].prompt=choice==='concession'
   ?`Modératrice : « Vous venez d’accepter une ouverture : ${rival.leader} doute qu’elle survive à votre propre camp. Quel engagement précis prenez-vous ? »`
   :choice==='attack'
   ?`Modératrice : « Après cet échange tendu, les électeurs veulent savoir ce que vous ferez concrètement dès le ${date(s.t+1)} : quelle est votre priorité ? »`
   :`Modératrice : « Dernière minute : face aux réserves de ${rival.leader}, quel engagement vérifiable défendez-vous ? »`
 }
 const rivalCounter=Math.round((rival.cred-48)/11)+3+(st.mode==='rehearsal'?1:0)
 const net=delta-rivalCounter
 st.momentum=Math.round(limit(st.momentum+net,14,86))
 st.lastChoice=choice
 st.log.push({round:st.round+1,summary,rivalReply,net})
 st.round++
 if(st.round>=3)st.done=true
}

function tvDebatePanel(){
 ensureV4(s);if(typeof ensureV6==='function')ensureV6(s)
 const me=you(),rival=pickMainRival(s),a=s.phase==='action'
 const doneLive=me.debated||(s.v6?.liveDebate?.t===s.t&&s.v6.liveDebate.done)
 if(doneLive){
  const last=s.v6?.liveDebate?.t===s.t?s.v6.liveDebate:s.v4.debates[0]
  return panel('Grand Débat Télévisé · Terminé ce trimestre',`
   ${last?`<div class="debateScoreBanner ${last.won?'isWin':'isLoss'}">
    <span class="eyebrow">Jauge de plateau (ne constitue ni un sondage national ni un résultat électoral)</span>
    <h3 style="margin:4px 0">${esc(me.leader)} : ${last.score}\u00a0% · ${esc(last.rivalName)} : ${100-last.score}\u00a0%</h3>
    ${last.quote?`<blockquote class="quoteCard" style="margin:8px 0 4px">${esc(last.quote)}</blockquote>`:''}
    <div class="cols" style="margin-top:10px">
     <div class="note" style="margin:0"><b>Public favorable :</b> les électeurs sensibles à la clarté budgétaire et aux dossiers locaux saluent la tenue du débat.</div>
     <div class="note" style="margin:0"><b>Public sceptique :</b> les partisans de ${esc(last.rivalName)} jugent que les réponses restent à vérifier dans les votes.</div>
    </div>
   </div>`:''}
   <p class="muted">Un seul Grand Débat télévisé en direct est possible par trimestre (1\u00a0PA · 0,50\u00a0M\u00a0C). La sauvegarde empêche de rejouer le direct pour cumuler des gains.</p>
   ${s.v4.debates.length?`<h3>Archives des débats</h3>${s.v4.debates.map(d=>row(date(d.t)+' · vs '+esc(d.rivalName)+' ('+esc(d.rivalTag)+')',d.score+'\u00a0% · '+(d.won?'Convaincant':'Disputé'))).join('')}`:''}
  `,'Radio et Télévision d’Astrée','','press')
 }

 if(!tvDebateState)startTvDebate(s,'prep')
 const st=tvDebateState,curRival=s.parties[st.rivalId]||rival

 // PHASE 0 : PRÉPARATION
 if(st.mode==='prep'){
  const canLive=a&&me.ap>=1&&!campaignError(.5)
  const liveErr=!a?'Disponible pendant la phase d’action.':me.ap<1?'Points d’action insuffisants (1 PA requis).':campaignError(.5)
  return panel('Grand Débat Télévisé · Préparation du direct',`
   <div class="tvBanner"><span>PRÉPARATION</span><b>FACE-À-FACE CONTRE ${esc(curRival.leader.toUpperCase())} (${esc(curRival.tag)})</b><span>3 MANCHES</span></div>
   <p class="muted">Choisissez votre objectif et <b>deux éléments de dossier</b> issus de la partie en cours. La répétition gratuite n’engage ni PA ni argent, n’attribue aucun gain et ne dévoile pas le résultat exact du direct.</p>
   <div class="eyebrow">1. Objectif du débat</div>
   <div class="chipRow" style="margin-bottom:12px">
    ${[['cred','Consolider ma crédibilité'],['field','Parler aux territoires'],['challenge','Mettre '+curRival.tag+' face à son bilan']].map(([k,l])=>btn('debateObj '+k,l,'chipBtn '+(st.objective===k?'on':''))).join('')}
   </div>
   <div class="eyebrow">2. Deux éléments de préparation issus de la partie (${st.prepIds.length} / 2)</div>
   <div class="optList">${st.evidence.map(ev=>{
    const on=st.prepIds.includes(ev.id)
    return `<button type="button" class="optCard ${on?'on':''}" data-a="debatePrep ${ev.id}">
     <span class="optRadio" aria-hidden="true"></span>
     <div><div class="optTop"><strong>${esc(ev.kind)} · ${esc(ev.label)}</strong><span class="optTag">${on?'Retenu':'Optionnel'}</span></div><p class="optDesc">${esc(ev.quote)}</p></div>
    </button>`
   }).join('')}</div>
   ${actionsBar(
    btn('startLiveDebate',ic('mic')+'Entrer en direct · 1\u00a0PA · 0,50\u00a0M\u00a0C','primary large',canLive?'':liveErr),
    btn('startRehearsalDebate','Faire une répétition gratuite (0\u00a0PA · 0 gain)','soft')
   )}
   ${liveErr?`<small class="block">${esc(liveErr)}</small>`:''}
  `,'Préparation avant entrée en plateau','','press')
 }

 // PHASE 1 & 2 : EN DIRECT OU RÉPÉTITION
 const curRound=st.rounds[st.round]
 const isRehearsal=st.mode==='rehearsal'
 const opts=!st.done?debateRoundOptions(s,st):[]
 return panel(isRehearsal?'Répétition du débat (entraînement · 0 gain)':'Grand Débat Télévisé · En direct',`
  <div class="tvBanner ${isRehearsal?'':'isLive'}"><span>${isRehearsal?'RÉPÉTITION GRATUITE':'EN DIRECT · 20H30'}</span><b>FACE-À-FACE D’ASTRÉE</b><span>${st.done?'APRÈS LE DIRECT':'MANCHE '+(st.round+1)+' / 3'}</span></div>
  <div class="debateStage">
   <div class="debater" style="--party-color:${esc(me.color)}">${partyPortrait(s,s.me,68)}<b>${esc(me.leader)}</b><small>${esc(me.name)} (${esc(me.tag)})</small></div>
   <div class="debateMeter">
    <span class="eyebrow">Jauge de plateau (non électorale)</span>
    <div class="debateBar"><i style="width:${st.momentum}%;background:${esc(me.color)}"></i><i style="width:${100-st.momentum}%;background:${esc(curRival.color)}"></i></div>
    <div class="debateNums"><b>${st.momentum}\u00a0%</b><span>vs</span><b>${100-st.momentum}\u00a0%</b></div>
   </div>
   <div class="debater" style="--party-color:${esc(curRival.color)}">${partyPortrait(s,curRival.id,68)}<b>${esc(curRival.leader)}</b><small>${esc(curRival.name)} (${esc(curRival.tag)})</small></div>
  </div>
  ${st.log.length?`<div class="debateLog">${st.log.map(l=>`<p><b>Manche ${l.round} :</b> ${esc(l.summary)} <span class="muted">${esc(l.rivalReply||'')}</span></p>`).join('')}</div>`:''}
  ${!st.done?`<div class="briefing"><h3>${esc(curRound.title)}</h3><p>${esc(curRound.prompt)}</p></div>
   <div class="optList">${opts.map(op=>`<button type="button" class="optCard" data-a="debateStep ${op.id}">
    <span class="optRadio" aria-hidden="true"></span>
    <div><div class="optTop"><strong>${esc(op.label)}</strong></div><p class="optDesc">${esc(op.note)}</p></div>
   </button>`).join('')}</div>`
  :`<div class="debateScoreBanner ${st.momentum>=52?'isWin':'isLoss'}">
    <span class="eyebrow">Après le direct · Jauge de plateau</span>
    <h3>${st.momentum>=52?esc(me.leader)+' convainc davantage sur le plateau ('+st.momentum+'\u00a0%)':esc(curRival.leader)+' prend l’avantage sur le plateau ('+(100-st.momentum)+'\u00a0%)'}</h3>
    ${st.bestQuote?`<blockquote class="quoteCard" style="margin:8px 0">${esc(st.bestQuote)}</blockquote>`:''}
    <div class="cols" style="margin:8px 0">
     <div class="note" style="margin:0"><b>Public convaincu :</b> les électeurs attentifs au dossier retiennent votre constance sur les faits.</div>
     <div class="note" style="margin:0"><b>Public critique :</b> les proches de ${esc(curRival.leader)} estiment que les contradictions de fond demeurent.</div>
    </div>
    ${st.promiseLabel?`<p class="fact"><b>Engagement pris en direct :</b> ${esc(st.promiseLabel)} (sera inscrit dans Carrière → Engagements).</p>`:''}
    <small class="muted" style="margin-bottom:10px">Prochain rendez-vous : revue de presse et suivi de vos votes au ${date(s.t+1)}. La jauge de plateau n’est ni un sondage national ni un résultat électoral.</small>
    ${isRehearsal
     ?actionsBar(btn('startLiveDebate','Passer au vrai direct · 1\u00a0PA · 0,50\u00a0M\u00a0C','primary',!a||me.ap<1||campaignError(.5)?'Indisponible':''),btn('resetDebate','Revenir à la préparation','soft'))
     :actionsBar(btn('finishDebate','Voir les réactions · 1\u00a0PA · 0,50\u00a0M\u00a0C','primary large',!a||me.ap<1||campaignError(.5)?'Conditions non réunies':''))}
   </div>`}
 `,isRehearsal?'Répétition sans effet':'Direct unique du trimestre · 1 PA et 0,50 M C débités une seule fois','','press')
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
