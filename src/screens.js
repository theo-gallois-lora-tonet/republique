function voteHistory(v){
 return chamber(v,v.need===67,'Résultat du scrutin')+supportTable(v)+row('Absents',v.away)+note(v.why)
}

function procedure(){
 ensureV6(s)
 const b=s.agenda?.[0],v=s.votes[0],a=s.race,p=you()
 if(s.phase==='vote'){
  const t=s.amendment||b,pol=policies[t.id],d=division(s,t,p.seats?0:2,s.amendment?b:null)
  const vm=voteMath(s,d,t)
  const change=s.amendment
  const tight=vm.tight
  const swingHint=!vm.pass&&vm.toYes>0
   ?`À ce stade (${d.yes} pour, ${d.no} contre, ${d.abstain} abst.), il manque ${vm.toYes} passage${vm.toYes>1?'s':''} du contre au pour${vm.toAbst?' ou '+vm.toAbst+' abstention'+(vm.toAbst>1?'s':''):''}.${vm.swingGroups.length?' Groupes capables de faire basculer seuls le vote : '+vm.swingGroups.map(x=>tag(s,x.id)+' ('+x.seats+' sièges)').join(', ')+'.':''}`
   :`Marge projetée : ${vm.margin}\u00a0voix (${d.yes} pour, ${d.no} contre, ${d.abstain} abstentions).`
  const voteQuestion=change?'Adopter cet amendement avant le vote sur le texte complet ?':t.kind==='budget'?'Adopter le projet de budget annuel ?':t.kind==='motion'?'Adopter la motion de censure constructive ?':'Adopter cette proposition de loi ?'
  const authorLabel=b.actor===s.me?'Votre groupe ('+p.tag+')':s.parties[b.actor]?.name+' ('+tag(s,b.actor)+')'
  return pairs(stack(panel(billTitle(t),`${tight?`<div class="note danger"><b>Scrutin serré :</b> écart projeté de ${vm.margin}\u00a0voix (${d.yes}\u00a0pour, ${d.no}\u00a0contre). Chaque groupe peut faire basculer l’issue.</div>`:''}
   <p>${pol?esc(pol.desc):t.kind==='budget'?'Autoriser le budget annuel. Un rejet reconduit provisoirement les crédits précédents (3/12es) et retire les textes dépendant de nouvelles recettes ou dépenses.':'Remplacer le gouvernement sans modifier les échéances.'}</p>
   ${change?note('Le vote porte sur l’amendement. Le texte définitif sera voté ensuite.'):''}
   ${row('Auteur du texte',esc(authorLabel))}
   ${row('Votre position',`${esc(p.name)} · ${p.seats}\u00a0siège${p.seats>1?'s':''} (${esc(resumeRoleShort(s))})`)}
   ${pol?`${row('Intensité',pct(factors[t.scale]*100,0))}${row('Prise d’effet',date(terms(s,t).start))}${row('Coût net initial',money(terms(s,t).net))}${row('Financement',funds[t.fund])}${row('Durée',terms(s,t).dur?terms(s,t).dur+'\u00a0trim.':'Pérenne')}${t.clause?row('Clause','Maintien de l’emploi (+12\u00a0% coût)'):''}
   <p>${t.repeal?'Les versements et effets futurs prendront fin.':effectWords(pol,t)}</p>`:b.o?proposalDetails(b.o):row('Ajustement annuel proposé',signed([0,4,-5][t.frame]*s.m.gdp/500,1)+'\u00a0Md\u00a0C/an ('+signed([0,4,-5][t.frame]*s.m.gdp/2000,2)+'\u00a0Md\u00a0C/trim.)')}
   ${pol&&p.seats>0&&!change&&!b.amended&&!b.read&&!b.repeal?btn('openAmend',ic('file')+'Proposer un amendement','soft wide'):''}`,(change?'Amendement':b.read?'Seconde lecture':'Proposé par '+esc(tag(s,b.actor)))+' · '+s.agenda.length+' dossier(s) restant(s)','','voteRule')+
   panel(p.seats>0?'Votre consigne de vote':'Séance parlementaire (0 siège)',p.seats>0
    ?`<p style="margin-top:0"><b>${esc(voteQuestion)}</b></p><div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:10px">${btn('cast 0','<i class="uxPip" style="--dot:#146658"></i>Pour','soft')}${btn('cast 1','<i class="uxPip" style="--dot:#98394a"></i>Contre','soft')}${btn('cast 2','<i class="uxPip" style="--dot:#7c8b96"></i>Abstention','soft')}</div><p class="muted" style="margin:0">${esc(vm.ruleTitle||vm.rule)}. Voter ne coûte aucun point d’action.</p>`
    :note('Votre mouvement compte 0 siège à l’Assemblée : vous ne pouvez pas voter en séance. Suivez le scrutin pour réagir dans la presse.')+btn('cast 2','Suivre le scrutin','primary wide'),'','','voteRule')),
   panel('Rapport de force',`<p class="projRule">${esc(vm.ruleTitle||vm.rule)}</p>`+chamber(d,!!pol?.revision,'Projection de vote')+`<p class="muted" style="margin:6px 0 8px">${esc(swingHint)}</p>`+supportTable(d),p.seats>0?'Projection si votre groupe vote pour':'Projection des groupes siégeant','','hemicycle'))
 }
 if(s.phase==='résultat'){
  const vm=voteMath(s,v,null)
  const tight=vm.tight
  const withdrawn=s.v6.lastWithdrawnInSession||[]
  const withdrawnHtml=withdrawn.length?withdrawn.map(wb=>`<div class="withdrawBox">
   <h3>${esc(v.title)} rejeté · ${v.yes} pour, ${v.no} contre${v.abstain?', '+v.abstain+' abst.':''}</h3>
   <p>${esc(wb.reason)} Votre texte <b>« ${esc(wb.title)} »</b> ne peut plus être examiné sous cette forme.</p>
   ${wb.choice?note('Suite retenue : <b>'+(wb.choice==='redeploy'?'brouillon par redéploiement préparé pour le prochain trimestre':wb.choice==='hold'?'texte conservé pour le prochain budget':'proposition abandonnée')+'</b>.'):`
    <div class="btns" style="margin-top:10px">
     ${btn('withdrawnAct '+wb.id+' redeploy','Préparer une version par redéploiement','primary')}
     ${btn('withdrawnAct '+wb.id+' hold','Conserver le texte pour le prochain budget','soft')}
     ${btn('withdrawnAct '+wb.id+' abandon','Abandonner la proposition','text')}
    </div>
    <small style="margin-top:6px">La séance ne permet plus d’amender ce texte aujourd’hui : la première action prépare un brouillon recevable pour la prochaine fenêtre parlementaire.</small>`}
  </div>`).join(''):''
  const remainCount=Math.max(0,s.agenda.length-1)
  return pairs(
   panel(esc(v.title),`${tight?chip('Scrutin serré · '+vm.margin+' voix d’écart','warn'):''}<h2 class="${v.pass?'good':'bad'}">${v.pass?'Adopté':'Rejeté'} · ${v.yes} pour, ${v.no} contre${v.abstain?', '+v.abstain+' abst.':''}</h2><p>${esc(s.message)}</p>${withdrawnHtml}${btn('next',s.after==='vote'?'Revenir au texte':s.after==='signature'?'Passer à la présidence':remainCount>0?'Scrutin suivant ('+remainCount+' restant'+(remainCount>1?'s':'')+')':'Clore la séance et voir le bilan','primary wide')}`,date(s.t)),
   panel('Détail du vote',`<p class="projRule">${esc(vm.ruleTitle)} · Écart : ${signed(vm.margin,0)}\u00a0voix.</p>`+voteHistory(v),'','','voteRule')
  )
 }
 if(s.phase==='signature')return panel(billTitle(b),`<p>Vous occupez la présidence. La Cour contrôle la procédure, la compétence et les garanties de liberté. Une seule nouvelle lecture est permise.</p>${court(s,b)?note(court(s,b),true):''}${actionsBar(btn('sign 0','Promulguer','primary',court(s,b)),btn('sign 1','Nouvelle lecture'),btn('sign 2','Saisir la Cour'))}`)
 if(s.phase==='duel'){
  const me=a.duo.includes(s.me)
  return pairs(panel('Premier tour',bars(a.result.pct)+row('Participation',pct(a.result.turnout))),panel('Le choix du second tour',`<p>${me?'Vous êtes qualifié. Les électeurs des autres candidats restent libres de leur choix.':'Une consigne influence vos électeurs sans garantir leur ralliement.'}</p>
  ${partyIds(s).filter(i=>!a.duo.includes(i)&&i!==s.me).map(i=>row(partyName(i,true),a.signals[i]===-1?'Aucune consigne':partyName(a.signals[i],true))).join('')}
  ${me?'':a.duo.map(i=>btn('signal '+i,'Soutenir '+esc(s.parties[i].leader),'soft wide')).join('')}
  ${btn('signal -1',me?'Dépouiller le second tour':'Ne pas donner de consigne','primary wide')}`))
 }
 if(s.phase==='présidence'){
  const r=a.final||a.result
  return panel(esc(s.parties[s.president].leader)+' remporte la présidence',`<div class="partyHero">${partyPortrait(s,s.president,64)}<div><b>${esc(s.parties[s.president].leader)}</b><small>${esc(s.parties[s.president].name)}</small></div></div>`+bars(r.pct)+row('Participation',pct(r.turnout))+note('Mandat de vingt trimestres. La présidence peut demander une nouvelle lecture et saisir la Cour. Le budget reste au gouvernement.')+btn('next','Poursuivre','primary'),a.final?'Second tour':'Majorité absolue au premier tour')
 }
 if(s.phase==='bilan'){
  const r=s.result,i=s.me,m=s.m,arch=computeBilanArchetype(s)
  const avgPartnerTrust=s.parties.length>1?sum(s.parties.filter(q=>q.id!==i).map(q=>q.trust[i]??50))/(s.parties.length-1):50
  const bestReg=by(REGION_IDS,j=>r.regional[j][i]||0)[0]
  const bestPct=r.regional[bestReg]?.[i]||0
  const natPct=r.pct[i]||0
  const epitaph=typeof computeHistoriansEpitaph==='function'?computeHistoriansEpitaph(s):''
  const regAll=typeof getCommitmentRegistry==='function'?getCommitmentRegistry(s):[]
  const otherComms=regAll.filter(x=>x.source!=='Promesse électorale')
  const brevalPending=s.terr?.breval?.stage>=1&&!s.terr.breval.resolved
  const seatVerdict=p.seats>=51?'Majorité absolue atteinte.':p.seats>=5?'Groupe parlementaire constitué (coalition requise pour gouverner).':p.seats>0?'Élus non-inscrits (< 5 sièges).':'Sous le seuil national de 4\u00a0% : aucun siège à l’Assemblée.'
  const localScale=Math.max(10,Math.ceil(Math.max(bestPct,natPct,5)/5)*5)
  const barComp=`<div style="margin:10px 0 12px;padding:10px 12px;background:var(--surface-context);border-radius:8px">
   <div class="eyebrow" style="margin-bottom:6px">Score national vs meilleur territoire (seuil national : 4\u00a0%)</div>
   <div class="semBarRow" style="margin:4px 0"><div class="semBarHead"><span>National</span><strong>${pct(natPct)}</strong></div><div class="semTrack"><i style="width:${Math.round(limit(natPct/localScale*100,4,100))}%;background:${esc(p.color)}"></i></div></div>
   <div class="semBarRow" style="margin:4px 0"><div class="semBarHead"><span>${esc(REGION_DATA[bestReg].name)}</span><strong>${pct(bestPct)}</strong></div><div class="semTrack"><i style="width:${Math.round(limit(bestPct/localScale*100,4,100))}%;background:var(--gold)"></i></div></div>
  </div>`
  return stack(`<div class="banner"><div>${small('Résultats définitifs · « '+esc(arch.title)+' »')}<h2>${esc(r.previous[i]===0&&p.seats>0?p.name+' entre à l’Assemblée':s.parties[r.winner].name+' en tête')}</h2>
   <div class="uxStat2" style="max-width:460px">
    <div><small class="muted">Résultat national</small><b>${pct(natPct)}</b><small class="muted">Seuil national : 4\u00a0%</small></div>
    <div><small class="muted">Sièges obtenus</small><b>${p.seats}</b><small class="muted">${signed(p.seats-r.previous[i],0)} par rapport au mandat précédent</small></div>
   </div>
   <p>${esc(seatVerdict)}${brevalPending?' Le dossier de Bréval se poursuit jusqu’au '+date(s.terr.breval.resolveAt)+' si vous continuez en carrière.':''}</p>
   ${actionsBar(btn('next','Continuer en carrière','primary'),btn('replayElectionNight',ic('play')+'Soirée 20h00 (3 temps)','soft'),btn('openShare',ic('share')+'Carte de bilan PNG','paper'),btn('replaySameSeed','Rejouer ce départ','soft'),btn('home','Menu principal','text'))}</div></div>`+
  pairs(panel('Assemblée renouvelée',bars(r.pct,r.seats)+row('Participation (corps électoral)',pct(r.turnout))+barComp+regionTable(r)+note('Proportionnelle nationale. Seuil inclusif de 4\u00a0% des suffrages exprimés, attribution par D’Hondt. Les voix régionales sont agrégées en suffrages nationaux.'),'','','hemicycle'),
  panel('Bilan & Livre d’Histoire · « '+esc(arch.title)+' »',`
   <p class="muted">${esc(arch.sub)}</p>
   ${epitaph?`<blockquote class="chronEpitaph"><span class="eyebrow">Épitaphe des historiens</span><p>${esc(epitaph)}</p></blockquote>`:''}
   ${small('Faits mesurés sur la période')}
   ${row('Lois portées et adoptées',p.passed)}
   ${row('Engagements de campagne',p.promises.length?p.promises.filter(y=>y.done).length+'\u00a0/\u00a0'+p.promises.length:'Aucun annoncé')}
   ${row('Autres engagements publics (presse, terrain, pacte)',otherComms.length?otherComms.length+' suivi(s) · '+otherComms.filter(x=>['Voté','En application','Résultat vérifié'].includes(x.status)).length+' concrétisé(s)':'Aucun enregistré')}
   ${goalSummary()}
   ${row('Variation dette / PIB',signed(debtPct(m)-debtPct(s.origin))+'\u00a0pt')}
   ${row('Chômage',signed(m.unemployment-s.origin.unemployment)+'\u00a0pt')}
   ${row('Institutions',fmt(m.institutions,0)+'\u00a0/\u00a0100')}
   ${row('Confiance moyenne des autres partis',fmt(avgPartnerTrust,0)+'\u00a0/\u00a0100')}
   ${small('Interprétations (facteurs multiples)')}
   <p>Votre meilleur territoire est <b>${REGION_DATA[bestReg].name}</b> (${pct(bestPct)}). Le dernier sondage vous créditait de ${pct(s.poll.pct[i])} : l’écart (${signed(natPct-s.poll.pct[i])}\u00a0pt) combine marge d’erreur (±\u00a0${fmt(diffSpec(s).pollErr)}\u00a0pt), participation différentielle (${pct(r.turnout)}), usure gouvernementale et mobilisation locale.</p>
   ${actionsBar(btn('openShare',ic('download')+'Carte de bilan (PNG)','primary'),btn('page carriere 4',ic('book')+'Ouvrir le Livre d’Histoire','paper'),btn('page carriere 5','Registre des engagements','soft'))}
  `,'','','indicators')))
 }
 const r=s.last.rec
 return stack(pairs(panel('Les faits marquants',s.summary.map(t=>'<p class="fact">'+esc(t)+'</p>').join('')+actionsBar(btn('next','Ouvrir le '+date(s.t+1),'primary wide'),btn('openShare',ic('share')+'Carte de bilan','soft wide')),date(s.t)),
 panel('Comptes du trimestre',accounts(r)+row('Écart au plan d’ouverture',signed(r.deficit-r.plan,2)+'\u00a0Md\u00a0C')+`<p class="muted">${esc(r.explain)}</p>`,'','','budget'))+
 pairs(
  panel('Effets certains (comptes & textes)',(r.certain||[]).map(t=>'<p class="fact">'+esc(t)+'</p>').join('')+execution(r)+r.notes.map(t=>'<p class="muted">'+esc(t)+'</p>').join(''),'Vérifiés dans les comptes et le journal officiel'),
  panel('Interprétations et facteurs multiples',(r.interpretations||r.causes||[]).map(t=>'<p>'+esc(t)+'</p>').join('')+row('Revenu réel travailleurs modestes',signed(s.m.variation[0])+'\u00a0%')+row('Approbation du gouvernement',pct(s.m.approval)),'Lectures économiques et d’opinion · plusieurs causes agissent ensemble','','indicators')
 ))
}

function bars(values,seatsArr=null,snap=null){
 const list=snap||s.parties
 const pids=list.map((_,i)=>i)
 return '<div class="bars">'+by(pids,i=>values[i]||0).filter(i=>(values[i]||0)>.05||(seatsArr&&seatsArr[i]>0)).map(i=>{
  const p=list[i]
  return `<div><div class="line"><span>${dot(p)}${esc(p.name)}${p.orientation?` <em class="orient">(${esc(p.orientation)})</em>`:''}</span><strong>${pct(values[i]||0)}${seatsArr?' · '+seatsArr[i]+'\u00a0siège'+(seatsArr[i]>1?'s':''):''}</strong></div><div class="track"><i style="width:${limit(values[i]||0,0,100)}%;--c:${esc(p.color)}"></i></div></div>`
 }).join('')+'</div>'
}
function regionTable(r){
 const p=you()
 const maxV=Math.max(25,...REGION_DATA.map((_,i)=>r.regional[i]?.[s.me]||0))
 return `<div class="eyebrow" style="margin:10px 0 6px">Votre score par région (cliquez pour ouvrir l’Atlas)</div>`+REGION_DATA.map((reg,i)=>{
  const val=r.regional[i]?.[s.me]||0
  return `<div class="semBarRow" style="margin:5px 0">
   <div class="semBarHead"><span><b>${esc(reg.name)}</b></span><span style="display:inline-flex;align-items:center;gap:8px"><strong>${pct(val)}</strong>${btn('jumpRegion '+i,'Atlas →','text tinyLink')}</span></div>
   <div class="semTrack"><i style="width:${Math.round(limit(val/maxV*100,8,100))}%;background:${esc(p.color)}"></i></div>
  </div>`
 }).join('')
}
function spark(key,quietFirst=false){
 const vs=s.history.map(t=>key==='pct'?(t.pct[s.me]??0):t[key])
 if(vs.length<2)return quietFirst?'':'<p class="muted" style="margin:6px 0">Tendance disponible dès le '+date(s.t+1)+'.</p>'
 const low=Math.min(...vs)-.5,high=Math.max(...vs)+.5
 const line=vs.map((v,i)=>[i*300/(vs.length-1),57-53*(v-low)/(high-low)].join(',')).join(' ')
 return `<svg class="trend" viewBox="0 0 300 60" aria-label="Évolution"><path fill="#2965a418" d="M0 60 L${line} L300 60z"/><polyline fill="none" stroke="#13263a" stroke-width="2.5" points="${line}"/></svg>
 <details><summary>${date(s.history[0].t)} – ${date(s.t)}</summary>${vs.map((v,j)=>row(date(s.history[j].t),pct(v))).join('')}</details>`
}
function accounts(r,d=1){
 return row('Recettes',money(r.revenue*d))+row('Dépenses primaires',money(r.primary*d))+row('Intérêts',money(r.interest*d))+row('Dépenses totales',money(r.total*d))+row('Déficit (− si excédent)',money(r.deficit*d))+(d===1&&r.start!==undefined?row('Dette d’ouverture',money(r.start))+row('Dette de clôture',money(r.end)):'')
}
function execution(r){
 return r.lines.map(l=>row(policies[l.id].title+(l.clause?' (clause emploi)':'')+(l.building?' · chantier':''),money(l.net))).join('')||'<p class="muted">Aucune mesure nouvelle en exécution.</p>'
}

// --- POLE 3 : POUVOIR (5 pôles clairs : Hémicycle & Votes, Lois & Mesures, Gouvernement & Budget, Personnalités, Coulisses) ---
function pouvoirView(){
 const t=tabs(['Hémicycle & Votes','Lois & Mesures','Gouvernement & Budget','Personnalités (22)','Coulisses'])
 if(sub===0)return t+parliamentView(0)
 if(sub===1)return t+parliamentView(1)
 if(sub===2)return t+cabinet(govSub)
 if(sub===3)return t+figuresBoardView()
 return t+coulissesView()
}

function cabinet(tabIdx=0){
 ensureV5(s)
 const g=s.gov,r=forecast(s),y=annualPlan(s),last=s.accounts.at(-1),due=s.phase==='action'&&g&&s.budgetYear<Math.floor(s.t/4)||s.phase==='action'&&g&&s.provisional
 const subBar=`<div class="subSwitchRow">${btn('govSub 0',ic('gov',16)+'Conseil des 7 ministres, Coalition & Opposition',tabIdx===0?'primary':'soft')}${btn('govSub 1',ic('coin',16)+'Cycle PLF, 7 Enveloppes & Finances'+(due?' · À arbitrer':''),tabIdx===1?'primary':'soft')}</div>`
 if(tabIdx===1){
  ensureV6(s)
  const f=s.m.gdp/500,envSum=sum(s.v5.plfEnvelopes),enactedSum=sum(s.v6.enactedEnvelopes)
  const chosenFrame=s.budget?.frame??g?.frame??s.frame
  const frameDelta=[0,4,-5][chosenFrame]*f
  const enactedFrameDelta=s.provisional?0:[0,4,-5][s.frame]*f
  const envBase=[18,50,18,15,25,45,12]
  const canEdit=s.phase==='action'&&g?.pm===s.me
  const plfTableHtml=`<div class="eyebrow" style="margin-top:12px">Sept enveloppes ministérielles (en Md\u00a0C / an) ${infoBtn('budget','Fonctionnement du PLF')}</div>
   <p class="muted" style="margin:2px 0 8px">
    <b>Budget de l’État en milliards (Md\u00a0C)</b> — distinct de la trésorerie de votre parti (${fmt(you().money,2)}\u00a0M\u00a0C).<br>
    Ajustement global proposé : <b>${signed(frameDelta,1)}\u00a0Md\u00a0C/an</b> (${signed(frameDelta/4,2)}\u00a0Md\u00a0C/trim.) · Arbitrages d’enveloppes (ajoutés avant compensation) : <b>${signed(envSum*.8,1)}\u00a0Md\u00a0C/an</b> · Total hors mesures nouvelles : <b>${signed(frameDelta+envSum*.8,1)}\u00a0Md\u00a0C/an</b>.
   </p>
   <div class="plfTableWrap"><table class="plfTable">
    <thead><tr><th>Enveloppe</th><th>En vigueur</th><th>Mon projet</th><th>Écart</th><th>Après le vote</th><th>Arbitrage</th></tr></thead>
    <tbody>${MINISTRIES_V5.map((m,idx)=>{
     const base=round(envBase[idx]*f,1)
     const curEnacted=s.provisional?0:(s.v6.enactedEnvelopes[idx]||0)
     const curDraft=s.v5.plfEnvelopes[idx]||0
     const vigVal=round(base+curEnacted*.8,1)
     const projVal=round(base+curDraft*.8,1)
     const diffVal=round(projVal-vigVal,1)
     const afterTxt=s.provisional&&!due?'3/12es ('+fmt(vigVal,1)+')':due?fmt(projVal,1)+' si adopté':fmt(vigVal,1)
     return `<tr>
      <td><b>${esc(m.name)}</b><small>${esc(m.effect)}</small></td>
      <td>${fmt(vigVal,1)}</td>
      <td><b>${fmt(projVal,1)}</b></td>
      <td class="${diffVal>0?'isPos':diffVal<0?'isNeg':''}">${diffVal===0?'0,0':signed(diffVal,1)}</td>
      <td>${afterTxt}</td>
      <td><div class="btns" style="justify-content:flex-end;gap:4px">${[[-1,'−0,8'],[0,'0'],[1,'+0,8']].map(([v,lbl])=>btn(`plfEnv ${idx} ${v}`,lbl,curDraft===v?'primary':'soft',canEdit?'':'Réservé au Premier ministre en phase d’action.')).join('')}</div></td>
     </tr>`
    }).join('')}</tbody>
   </table></div>
   <small class="muted">En cas de rejet du budget, aucune hausse du seul projet rejeté n’est exécutée : les crédits antérieurs en vigueur (${signed(enactedFrameDelta+enactedSum*.8,1)}\u00a0Md\u00a0C/an) s’appliquent par trois douzièmes provisoires et seul le redéploiement reste autorisé.</small>`
  const sunsetHtml=(s.v6.sunsetClauses||[]).length?`<div class="note" style="margin-top:8px"><b>Clauses d’expiration actives :</b> ${s.v6.sunsetClauses.map(c=>esc(c.label)+' (échéance '+date(c.due)+', '+esc(tag(s,c.partner))+')').join(' · ')}</div>`:''
  return subBar+pairs(stack(panel('PLF · Exercice '+(2027+Math.floor(s.t/4)),(s.provisional?note('Régime provisoire (3/12es) : le dernier budget a été rejeté. Les crédits antérieurs sont reconduits sans financement nouveau. Un nouveau budget peut être déposé dès ce trimestre.',true):'')+
  row('Orientation votée en vigueur',s.provisional?'Crédits provisoires (3/12es)':frames[s.frame])+row('Taux nouveaux emprunts / Coupon du stock',pct(s.m.rate,2)+' · '+pct(s.m.coupon,2))+row('Ajustement global en vigueur',money(r.adjust*4)+' / an ('+money(r.adjust)+' / trim.)')+
  (due?`<h3>Projet de budget annuel à soumettre</h3><p>Une hausse soutient les services (+4,0\u00a0Md\u00a0C/an = +1,0\u00a0Md\u00a0C/trim.) ; une coupe calme la dette mais fragilise les services.</p>${g.pm===s.me?frames.map((x,j)=>btn('budget '+j,x+' · '+signed([0,4,-5][j]*f)+'\u00a0Md\u00a0C/an',chosenFrame===j?'primary wide':'soft wide')).join(''):''}${row('Projet retenu pour la séance',frames[chosenFrame])}`:'<p class="muted">Le prochain vote annuel du budget interviendra à l’ouverture de l’exercice suivant.</p>')+plfTableHtml+sunsetHtml,'','','budget'),
  panel('Exercice · Recettes détaillées et crédits',accounts(y)+`<div class="eyebrow" style="margin-top:8px">Recettes (TVA, IR, IS, énergie et douanes)</div>${y.sources.map((v,j)=>row(incomeLabels[j],money(v))).join('')}${row('Mesures fiscales',money(y.tax))}
  <details><summary>Crédits primaires par mission</summary>${y.uses.map((v,j)=>row(outLabels[j],money(v))).join('')}${row('Mesures et arbitrages',money(y.adjust+y.spend))}</details>`,y.known+'\u00a0trim. réalisés · reste à bases constantes')),
  stack(panel('Comptes trimestriels',accounts(last||r)+(last?execution(last):''),last?'Réalisé · '+date(last.t):'Prévision d’ouverture'),
  panel('Historique annuel',annual()+note('Le déficit s’ajoute à la dette publique (en Md\u00a0C). Le taux des nouveaux emprunts réagit vite ; le coupon moyen du stock évolue au rythme du refinancement (~1/24 par trimestre).'))))
 }

 // tabIdx === 0 : Conseil des 7 ministres (portraits, compétence, loyauté, remaniement), Présidence, Programme commun, Décrets & Opposition
 const presP=s.parties[s.president]
 const presProg=Math.round(limit(((20-(s.pres-s.t))/20)*100,5,100))
 const ctrlReq=s.laws.some(l=>l.id==='controle')?5:10
 const ctrlPct=Math.round(limit((you().seats/ctrlReq)*100,0,100))
 const censureSeats=g?Math.max(0,100-seats(s,allies(g))):you().seats
 const pledgeHtml=g
  ?`<div class="pledgeSlots">${g.pledges.map((q,idx)=>{
    const cls=q.status==='tenu'?'filled':q.status==='rompu'?'broken':''
    const stPill=q.status==='tenu'?`<span class="semPill is-good">Tenu</span>`:q.status==='rompu'?`<span class="semPill is-bad">Rompu</span>`:`<span class="semPill is-warn">Avant ${date(q.due)}</span>`
    return `<div class="pledgeSlot ${cls}"><div><small>Pilier ${idx+1}</small><b>${esc(policies[q.id].title)}</b></div><div style="display:flex;align-items:center;gap:6px">${stPill}${infoBtn('pol-'+q.id,'Fiche · '+policies[q.id].title)}</div></div>`
   }).join('')}</div>${note('Les échéances non tenues coûtent 13\u00a0points de confiance. Deux ruptures peuvent provoquer un retrait.')}`
  :`<div class="pledgeSlots">${[1,2,3].map(n=>`<div class="pledgeSlot"><div><small>Emplacement ${n}\u00a0/\u00a03</small><b>Engagement commun à négocier</b></div>${s.phase==='formation'?btn('deal','Négocier','soft'):`<span class="semPill is-warn">En attente</span>`}</div>`).join('')}</div>`

 const ministersHtml=g?`<div class="legend" style="margin-bottom:10px">${s.v5.ministers.map((m,idx)=>{
  const mp=s.parties[m.partyId]||s.parties[g.pm]
  const canReshuf=s.phase==='action'&&inPower(s)&&(m.lastReshuffle??-10)<s.t
  return `<div class="ministerCard partyTint" style="--party-color:${esc(mp.color)}">
   <div class="seatWho">${portraitSvg(m.portrait,{size:40,accent:mp.color,label:m.holder})}<div>
    <b>${esc(m.name)}</b>
    <small class="seatSub">${esc(m.holder)} (${esc(mp.tag)}) · ${esc(MINISTRIES_V5[idx].effect)}</small>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:3px;font-size:.74rem">
     <span class="semPill ${m.competence>=68?'is-good':m.competence>=54?'is-warn':'is-bad'}">Comp. ${m.competence}/100</span>
     <span class="semPill ${m.loyalty>=65?'is-good':m.loyalty>=45?'is-warn':'is-bad'}">Loyauté ${m.loyalty}/100</span>
    </div>
   </div></div>
   ${canReshuf?pa(`reshuffle ${m.id} ${s.me}`,'Remanier',1,'soft'):''}
  </div>`
 }).join('')}</div>`:''

 const oppBlock=!inPower(s)?panel('Stratégie d’opposition active · Cabinet fantôme & Enquêtes',`
  <p style="margin-top:0">Hors gouvernement, menez l’offensive : nommez votre <b>Cabinet fantôme</b>, opposez un <b>contre-budget</b> chiffré au PLF et ouvrez des <b>commissions d’enquête</b> capables de révéler des affaires du cabinet.</p>
  <div class="kpiGrid smallKpi" style="grid-template-columns:repeat(2,minmax(0,1fr))">
   <div class="kpiTile tone-${s.v5.shadowCabinet?'good':'warn'}"><span>Cabinet fantôme (7 porte-parole)</span><strong>${s.v5.shadowCabinet?'Actif (+35\u00a0% impact)':'Non constitué'}</strong></div>
   <div class="kpiTile"><span>Voix d’opposition</span><strong>${censureSeats}\u00a0/\u00a051 (censure)</strong></div>
  </div>
  ${s.phase==='action'?actionsBar(
   !s.v5.shadowCabinet?pa('shadowCab','Constituer le Cabinet fantôme',1,'primary'):'',
   pa('counterBud '+(you().x[0]<0?1:you().x[0]>0?2:0),'Publier un contre-budget',1,'soft',s.t-(s.v5.counterBudgetT??-10)<2?'Déjà publié récemment.':''),
   g?pa('inquiry','Ouvrir une commission d’enquête',1,'soft',!you().seats?'0 siège.':s.t-(s.v5.inquiryT??-10)<3?'Enquête trop récente.':''):''
  ):note('Actions d’opposition disponibles dès l’ouverture de la phase d’action.')}
 `,'Contre-pouvoir vivant · 0 temps mort en opposition','','opposition'):''

 const decreesHtml=s.v5.decrees.length?panel('Fabrique de la loi · Décrets & bilans ex-post',s.v5.decrees.slice(0,5).map(dec=>{
  const stPill=dec.status==='evaluee'?`<span class="semPill is-good">Évaluée</span>`:dec.status==='montee'?`<span class="semPill is-warn">Montée en charge</span>`:`<span class="semPill is-muted">Décrets en cours</span>`
  return `<div class="item"><div><b>${esc(dec.title)}</b><small>Promulguée ${date(dec.enactedT)}${dec.verdict?' · '+esc(dec.verdict):''}</small></div>${stPill}</div>`
 }).join(''),'Suivi réel après promulgation','contextCard'):''

 return subBar+deadlinesTimeline(s)+pairs(
  stack(
   panel(g?'Conseil des 7 ministres en fonction':'Affaires courantes',g?`${ministersHtml}
   ${row('Soutiens extérieurs',g.outside.map(i=>partyName(i,true)).join(' ')||'Aucun')}
   ${row('Voix de confiance',`<b>${seats(s,allies(g))}\u00a0/\u00a0100</b>`)}
   ${s.phase==='action'&&allies(g).includes(s.me)?btn('leave','Quitter l’accord','red wide'):''}`
   :'<p>Les réformes structurelles sont suspendues. Les urgences nécessitent un financement par redéploiement budgétaire.</p>'+(s.phase==='formation'?btn('deal','Ouvrir les négociations de coalition','primary wide'):''),'Compétence, loyauté & remaniement','','remaniement'),
   oppBlock,
   `<section class="panel partyTint" style="--party-color:${esc(presP.color)}">
    ${small('Présidence de la République')}
    <div class="partyHero" style="margin-top:6px">${partyPortrait(s,s.president,58)}<div>
     <h2 style="margin:0 0 2px">${esc(presP.leader)}</h2>
     <small>${esc(presP.name)} (${esc(presP.tag)}) · ${esc(presP.orientation||'')}</small>
    </div></div>
    <div class="line" style="border:0;padding:4px 0"><span>Avancement du quinquennat</span><strong>Prochaine élection : ${date(s.pres-1)}</strong></div>
    <div class="microTrack" style="height:7px"><i style="width:${presProg}%;background:${esc(presP.color)}"></i></div>
    <p class="muted" style="margin:6px 0 8px">Peut demander une nouvelle lecture, saisir la Cour constitutionnelle ou dissoudre l’Assemblée après 4 trimestres.</p>
    ${s.president===s.me&&canDissolve(s)?btn('dissolve','Dissoudre l’Assemblée','red wide'):''}
   </section>`
  ),
  stack(
   panel('Programme commun',pledgeHtml,'Trois piliers contractuels de majorité','','coalition'),
   decreesHtml,
   panel('Contrôle parlementaire',`
    <div class="thresholdBox">
     <div class="line" style="border:0;padding:2px 0"><span>Seuil de commission de contrôle</span><strong>${you().seats}\u00a0/\u00a0${ctrlReq}\u00a0sièges · <span class="semPill ${you().seats>=ctrlReq?'is-good':'is-warn'}">${you().seats>=ctrlReq?'Éligible':'Insuffisant'}</span></strong></div>
     <div class="microTrack" style="height:7px"><i style="width:${ctrlPct}%;background:${you().seats>=ctrlReq?'var(--sem-good)':'var(--sem-warn)'}"></i></div>
     <small class="muted">Seuil de 10\u00a0sièges, abaissé à 5 avec la révision du droit de contrôle.</small>
    </div>
    <div class="thresholdBox">
     <div class="line" style="border:0;padding:2px 0"><span>Motion de censure constructive</span><strong>${censureSeats}\u00a0/\u00a051\u00a0voix d’opposition</strong></div>
     <div class="microTrack" style="height:7px"><i style="width:${limit(censureSeats,0,100)}%;background:${censureSeats>=51?'var(--sem-bad)':'var(--navy)'}"></i></div>
     <small class="muted">Exige un Premier ministre successeur et 51\u00a0voix favorables.</small>
    </div>
    ${s.phase==='action'?actionsBar(
     pa('inspect','Commission de contrôle',1,'soft',you().checked?'Déjà réunie.':you().seats<ctrlReq?'Seuil de sièges non atteint.':''),
     g&&!inPower(s)?pa('motion','Déposer une censure constructive',1,'primary',you().censure?'Motion déjà déposée.':!you().seats?'Aucun élu (0\u00a0siège).':''):''
    ):''}
   `,'Contre-pouvoirs de l’Assemblée','','hemicycle')
  )
 )
}

function coulissesView(){
 ensureV4(s);ensureV5(s);ensureV6(s)
 const a=s.phase==='action'
 const seated=s.parties.filter(q=>q.id!==s.me&&q.seats>0)
 const pacts=s.v4.pacts||[]
 const scHist=s.v4.scandalHistory||[]
 const canPact=roleCapability(s,'secret_pact')
 const socialHtml=SOCIAL_GROUPS_V5.map(sg=>{
  const st=s.v5.socialGroups[sg.id]||{mood:sg.baseMood,lastAct:-10,strike:false}
  const neg=SOCIAL_NEGOTIATIONS_V6[sg.id]
  const tone=st.mood>=62?'good':st.mood>=40?'warn':'bad'
  const done=(st.lastAct??-10)>=s.t
  return `<div class="panel" style="padding:13px 15px;margin:0;background:var(--surface-context);border-color:#d5cab7">
   <div class="seatWho" style="margin-bottom:8px">${portraitSvg(sg.portrait,{size:44,accent:tone==='good'?'#146658':tone==='warn'?'#a1620e':'#96374a',label:sg.leader})}<div>
    <b>${esc(sg.name)} ${st.strike?'<span class="semPill is-bad">Mobilisation !</span>':''}</b>
    <small class="seatSub">${esc(sg.leader)} · Demande actuelle : <b>${esc(neg?.demand||sg.desc)}</b></small>
    <div style="display:flex;align-items:center;gap:8px;margin-top:4px">
     <div class="microTrack" style="width:110px;margin:0"><i style="width:${st.mood}%;background:var(--sem-${tone})"></i></div>
     <span class="semPill is-${tone}">Climat ${st.mood}/100</span>
    </div>
   </div></div>
   ${a?(done?'<small class="muted">Entretien déjà mené avec cet interlocuteur ce trimestre.</small>':`<div class="btns">${(neg?.options||[]).map((op,oi)=>pa(`concertOpt ${sg.id} ${oi}`,esc(op.label),1,oi===0?'primary':'soft')).join('')}</div>`):'<small class="muted">Entretiens disponibles pendant la phase d’action.</small>'}
  </div>`
 }).join('')

 return v4UrgentCards()+pairs(
  stack(
   panel('Corps intermédiaires et société civile (5)',`
    <p style="margin-top:0">Chaque interlocuteur porte une demande concrète (clause de reclassement, calendrier de versement, délai de mise aux normes…). Un entretien débouche sur un engagement réel, une information ou un refus.</p>
    <div class="legend">${socialHtml}</div>
   `,'Syndicats, patronat, maires, hôpitaux et agriculture','','corps_intermediaires')
  ),
  stack(
   panel('Accords discrets en coulisses',`
    <p style="margin-top:0">Négociez discrètement un aménagement de texte ou une priorité de calendrier contre un appui ponctuel. Aucun accord n’assure mécaniquement un vote (<b>1\u00a0PA · 0,60\u00a0M\u00a0C</b>).</p>
    ${note('<b>Risque de révélation :</b> tout accord discret peut fuiter dans <i>Le Courrier d’Astrée</i> 1 à 3 trimestres plus tard et provoquer une crise médiatique jouable.',true)}
    ${!canPact.ok?note(esc(canPact.why||canPact.reason||'Au moins un siège à l’Assemblée est requis.')):`<div class="legend" style="margin-top:10px">${seated.map(q=>{
     const hasActive=pacts.some(p=>p.partyId===q.id&&!p.used)
     return `<div class="partnerPick partyTint" style="--party-color:${esc(q.color)}">
      <div class="partyHero" style="margin-bottom:6px">${partyPortrait(s,q.id,42)}<div><b>${esc(q.name)} (${esc(q.tag)})</b><small>${esc(q.leader)} · ${q.seats}\u00a0sièges · Confiance ${Math.round(q.trust[s.me]??50)}/100</small></div></div>
      ${hasActive?chip('Accord discret actif sur le prochain scrutin','yes'):a?pa('makeSecretPact '+q.id,'Proposer un accord discret · 0,60\u00a0M\u00a0C',1,'soft wide',campaignError(.6)):note('Disponible en phase d’action.')}
     </div>`
    }).join('')||'<p class="muted">Aucun autre groupe siégeant.</p>'}</div>`}
   `,'Négociations parlementaires confidentielles','','trust'),
   panel('Accords conclus ('+pacts.length+')',pacts.length?pacts.map(pk=>`<div class="item"><div><b>${esc(pk.partyName)} (${esc(pk.partyTag)})</b><small>${date(pk.t)} · ${esc(pk.concession)}</small></div>${pk.leaked?chip('Révélé !','no'):pk.used?chip('Consommé','yes'):chip('Actif · secret','warn')}</div>`).join(''):'<p class="muted">Aucun accord discret conclu pour le moment.</p>','Suivi et fuites potentielles'),
   panel('Affaires et contrôles ('+scHist.length+')',scHist.length?scHist.map(sc=>`<div class="item"><div><b>${esc(sc.title)}</b><small>${date(sc.t)} · ${esc(sc.role)} · ${sc.status==='etablie'?'Faute établie':sc.status==='blanchie'?'Blanchi après contrôle':'Affaire ouverte'}</small></div>${sc.leaked?chip('Éclaté au grand jour','no'):sc.covered?chip('Couvert · risque actif','warn'):sc.status==='blanchie'?chip('Blanchi','yes'):chip('Traité','yes')}</div>`).join(''):'<p class="muted">Aucune affaire sensible enregistrée jusqu’ici.</p>','Mémoire médiatique et intégrité')
  )
 )
}

function annual(){
 const years=[...new Set(s.accounts.map(a=>Math.floor(a.t/4)))]
 return years.reverse().map(y=>{
  const a=s.accounts.filter(v=>Math.floor(v.t/4)===y)
  return row((2027+y)+' · '+a.length+'\u00a0trim.',money(sum(a.map(v=>v.deficit)))+' de déficit')
 }).join('')||'Aucun trimestre réalisé.'
}
function projectList(){
 return [...s.pending,...s.laws].map(b=>{
  const p=policies[b.id]
  return `<div class="project"><strong>${esc(billTitle(b))}</strong><small>${s.pending.includes(b)?'En attente · '+date(b.start):b.work<p.lag?'Travaux · '+b.work+' / '+p.lag+'\u00a0trim. · '+p.admin+'\u00a0unités':'En service'} · ${b.dur?b.dur-b.age+'\u00a0trim. restants':'Pérenne'}</small>
  <div class="track"><i style="width:${s.pending.includes(b)?0:p.lag?100*b.work/p.lag:100}%;--c:var(--sem-good)"></i></div>${row('Coût net cumulé',money(b.paid))}${actionsBar(btn('law '+b.id,'Consulter'),p.zones.length<6?btn('showZones '+b.id,ic('map')+'Zones','soft'):'')}</div>`
 }).join('')||'<p class="muted">Aucune loi ou opération en cours.</p>'
}

// --- POLE 2 : ATLAS (sub=0 Atlas & Voisins PAR DÉFAUT, sub=1 Économie sémantique, sub=2 Population & Migration) ---
function country(){
 ensureV4(s)
 const m=s.m,d=s.demo||initDemo(),t=tabs(['Atlas & Voisins','Économie','Population & Migration'])

 // sub === 0 (PAR DÉFAUT) : Atlas géopolitique interactif (Astrée + 4 voisins) & Tiroir d'inspection
 if(!sub){
  const j=activeGroup,r=REGION_DATA[j],st=regionStats(s,j),regMem=s.terr?.regions?.[j]
  const ar=ATLAS_REGIONS[j]
  const baronSpec=NON_PARTY_FIGURES.find(f=>f.id===ar.baron)
  const baronTrust=s.figures?.[ar.baron]?.trust??55
  const activeFronde=s.v4?.frondes?.find(f=>f.region===j&&!f.resolved)
  const useElec=mapMode==='election'&&s.lastElection
  const viewData=useElec?s.lastElection:s.poll
  const viewSnap=useElec?s.lastElection.partySnap:s.parties
  const br=s.terr?.breval
  const hlPolicy=mapHighlightLaw?policies[mapHighlightLaw]:null

  const regionListHtml=`<div class="regList">${REGION_DATA.map((rg,idx)=>{
   const rs=regionStats(s,idx),sc=viewData.regional[idx]||[],srt=by(sc.map((_,k)=>k),k=>sc[k]||0)
   const top=srt[0]??0,sec=srt[1],gap=sec!==undefined?(sc[top]||0)-(sc[sec]||0):10
   const exactTie=sec!==undefined&&Math.abs(gap)<1e-6,neck=!exactTie&&sec!==undefined&&gap<0.5
   const tp=viewSnap[top]
   const leadStr=exactTie?'Égalité exacte':tp?(neck?'≈ ':'')+esc(tp.tag)+' '+fmt(sc[top]||0)+'\u00a0%':''
   return btn('region '+idx,`<span><b>${esc(rg.name)}</b> <small>${esc(rg.cities[0].name)} · Chôm. ${pct(rs.unemployment)} · Accès soins ${rs.care}/100${neck?' · Au coude-à-coude':''}</small></span><strong>${leadStr}</strong>`,'pick '+(!atlasNeighbor&&idx===activeGroup?'chosen':''))
  }).join('')}<div class="eyebrow" style="margin-top:8px">Pays voisins (4)</div>${NEIGHBORS.map(nb=>{
   const nd=neighborDiplo(s,nb.id),dm=DIPLO_META[nd.status]||DIPLO_META.neutre
   return btn('pickNeighbor '+nb.id,`<span><b>${esc(nb.name)}</b> <small>${esc(nb.party)} · <span class="semPill" style="background:${dm.bg};color:${dm.txt}">${esc(dm.label)}</span></small></span><strong>${nd.score}/100</strong>`,'pick '+(atlasNeighbor===nb.id?'chosen':''))
  }).join('')}</div>`

  const regTile=(lbl,val,tone,sense='')=>`<div class="kpiTile tone-${tone}"><span>${lbl}</span><strong>${val}</strong>${sense?`<small>${esc(sense)}</small>`:''}</div>`
  const regScores=viewData.regional[j]||[],regSorted=by(regScores.map((_,k)=>k),k=>regScores[k]||0)
  const rLead=regSorted[0]??0,rSec=regSorted[1],rGap=rSec!==undefined?(regScores[rLead]||0)-(regScores[rSec]||0):10
  const rExactTie=rSec!==undefined&&Math.abs(rGap)<1e-6,rNeck=!rExactTie&&rSec!==undefined&&rGap<0.5
  const rLeadNote=rExactTie?`Égalité exacte entre ${viewSnap[rLead]?.tag} et ${viewSnap[rSec]?.tag} (${pct(regScores[rLead])}).`:rNeck?`Au coude-à-coude : ${viewSnap[rLead]?.tag} devance ${viewSnap[rSec]?.tag} de +${fmt(rGap,1)}\u00a0pt (marge d’incertitude ±\u00a0${fmt(diffSpec(s).pollErr)}\u00a0pt).`:`${viewSnap[rLead]?.name||''} en tête (+${fmt(rGap,1)}\u00a0pts sur ${viewSnap[rSec]?.tag||'le second'}).`
  const curLayerSpec=MAP_LAYERS.find(l=>l.id===mapLayer)||MAP_LAYERS[0]
  const curGroupId=curLayerSpec.group||'votes'
  const curGroup=MAP_GROUPS.find(g=>g.id===curGroupId)||MAP_GROUPS[0]

  const inspector=atlasNeighbor?neighborInspectorHtml(atlasNeighbor):panel(r.name,`
   ${baronSpec?`<div class="partyHero" style="background:var(--surface-context);padding:9px 11px;border-radius:10px;border:1px solid #d5cab7">
    ${portraitSvg(baronSpec.portrait,{size:48,accent:baronSpec.color,label:baronSpec.name})}
    <div style="flex:1"><b>${esc(baronSpec.name)}</b><small>${esc(baronSpec.role)} · Confiance <span class="semPill ${baronTrust>=62?'is-good':baronTrust>=42?'is-warn':'is-bad'}">${baronTrust}/100</span></small></div>
    ${btn('openFigure '+baronSpec.id,'Fiche','soft')}
   </div>`:''}
   ${activeFronde?note(`<b>Fronde régionale active :</b> ${esc(activeFronde.baronName)} appelle à bloquer vos textes territoriaux. Débloquez des crédits locaux ou consultez-le pour apaiser la région.`,true):''}
   <p>${esc(r.summary)}</p>
   <p class="muted"><b>Villes :</b> ${r.cities.map(c=>esc(c.name)+' ('+esc(c.role)+')').join(' · ')}<br><b>Infrastructures :</b> ${esc(r.infra)}</p>
   ${regMem?.alert?note(`<b>Alerte locale · ${esc(regMem.alert.city)} :</b> ${esc(regMem.alert.title)}<br>${esc(regMem.alert.detail)}`,true):''}
   ${j===1&&br&&br.stage>=1?`<div class="brevalBox">
    <div class="partyHero">${portraitSvg('fig_ferronord',{size:48,accent:'#96374a',label:'Marc Verneuil · FerroNord'})}<div><strong>Dossier FerroNord · Aciéries de Bréval</strong><small>Dir. Marc Verneuil · Bassin du Nord</small></div></div>
    <p>${br.resolved?(br.outcome==='saved_all'?'2 lignes maintenues · 1\u00a0450 emplois sauvés.':br.outcome==='partial'?'1 ligne sauvée (850 postes) · 600 suppressions accompagnées.':'2 lignes fermées · 1\u00a0450 licenciements effectifs.'):`<b>${br.threatened}\u00a0emplois menacés</b> (aucun licenciement effectif à ce stade) · décision industrielle au ${date(br.resolveAt)}.`}</p>
    ${!br.resolved&&br.stance===null&&s.phase==='action'?btn('openBreval','Arbitrer le dossier de Bréval (1\u00a0PA)','primary wide'):''}
    <details><summary>Chronologie de Bréval (${br.timeline.length})</summary>${br.timeline.map(x=>`<p class="muted">${date(x.t)} · ${esc(x.text)}</p>`).join('')}</details>
   </div>`:''}
   <div class="kpiGrid smallKpi">
    ${regTile('Population',fmt(st.population/1e6,2)+'\u00a0M','good')}
    ${regTile('Chômage',pct(st.unemployment),st.unemployment<=6.5?'good':st.unemployment<=9.5?'warn':'bad',st.unemployment<=6.5?'modéré':'tendu')}
    ${regTile('Revenu moy.',fmt(st.income,0)+'\u00a0C','good','par mois')}
    ${regTile('Pauvreté',pct(st.poverty),st.poverty<=12?'good':st.poverty<=17?'warn':'bad')}
    ${regTile('Accès aux soins',st.care+'/100',st.care>=62?'good':st.care>=44?'warn':'bad',st.care>=62?'bon':st.care>=44?'moyen':'insuffisant')}
    ${regTile('Tension logement',st.housingTension+'/100',st.housingTension<=45?'good':st.housingTension<=68?'warn':'bad',st.housingTension>=68?'forte':st.housingTension>=46?'modérée':'calme')}
    ${regTile('Mobilisation',st.mobilization+'/100',st.mobilization<=35?'good':st.mobilization<=58?'warn':'bad',st.mobilization>=59?'élevée':st.mobilization>=36?'modérée':'calme')}
    ${regTile('Environnement',st.envScore+'/100',st.envScore>=60?'good':st.envScore>=45?'warn':'bad',st.envScore>=60?'préservé':st.envScore>=45?'moyen':'fragilisé')}
   </div>
   ${st.companies.length?`<h3>Entreprise et site majeur</h3>${st.companies.map(c=>{
    const stLbl=c.status.charAt(0).toUpperCase()+c.status.slice(1)
    return `<div class="companyCard">
     <div class="companyHead"><b>${esc(c.name)}</b><span class="semPill ${c.status==='reprise'||c.status==='expansion'?'is-good':c.status==='alerte'||c.status==='fermeture'?'is-bad':'is-muted'}" style="flex-shrink:0">${esc(stLbl)}</span></div>
     <small>${esc(c.city)} · ${esc(c.sector)} · Dir. ${esc(c.ceo)} · ${fmtInt(c.jobs)}\u00a0emplois directs (+ ${fmtInt(c.subcontractors)}\u00a0sous-traitants)</small>
     <p>${esc(c.note)}</p>
    </div>`
   }).join('')}`:''}
   <h3>${useElec?'Dernier scrutin connu ('+s.lastElection.date+')':'Intentions actuelles ('+date(s.t)+')'}</h3>
   <p class="muted" style="margin:0 0 6px">${esc(rLeadNote)}</p>
   ${row('Participation électorale (distincte de l’axe Participation)',pct(viewData.regionalTurnout?.[j]??viewData.turnout))}
   ${bars(viewData.regional[j]||[],null,viewSnap)}
   ${st.activeProjects.length?`<h3>Projets actifs dans la région</h3>${st.activeProjects.map(b=>`<div class="item"><div><b>${esc(policies[b.id].title)}</b><small>${b.work<policies[b.id].lag?'Travaux ('+b.work+'/'+policies[b.id].lag+' trim.)':'En service'}${b.id==='fibre'?' · Dorsale optique Hautes-Terres ↔ Plaines centrales':''}</small></div>${btn('law '+b.id,'Voir le texte','soft')}</div>`).join('')}`:''}
   ${s.v6?.redeployedProject?.region===j?note('<b>Chantier reporté par arbitrage budgétaire :</b> '+esc(s.v6.redeployedProject.title)+' (+'+s.v6.redeployedProject.delayQuarters+' trimestres de délai).',true):''}
   ${regMem?.history?.length?`<details><summary>Mémoire du territoire (${regMem.history.length})</summary>${regMem.history.map(h=>row(date(h.t),esc(h.text))).join('')}</details>`:''}
   ${s.phase==='action'?actionsBar(
    inPower(s)?pa('regionCredit '+j,'Financer projet local · 1\u00a0M\u00a0C',1,'primary',campaignError(1)):btn('page carriere 1','Campagne dans '+r.short,'primary'),
    btn('speechRegion '+j,ic('mic',15)+'Discours régional','soft'),
    baronSpec?btn('openFigure '+baronSpec.id,'Entretien '+baronSpec.name.split(' ')[0],'soft'):'',
    btn('jumpRegionLaws '+j,'Lois '+r.short+' →','soft')
   ):actionsBar(
    btn('speechRegion '+j,ic('mic',15)+'Discours régional','soft'),
    btn('jumpRegionLaws '+j,'Lois '+r.short+' →','soft')
   )}
  `,'Fiche régionale · '+r.weight+'\u00a0% de la population')

  const subLayerBar=curGroup.layers.length>1?`<div class="chipRow chipRail" style="margin:6px 0 4px">${curGroup.layers.map(lid=>{const sp=MAP_LAYERS.find(x=>x.id===lid);return btn('mapLayer '+lid,sp.label,'chipBtn compactChip '+(mapLayer===lid?'on':''))}).join('')}</div>`:''

  return t+`<div class="atlasLayout">
   <div class="stack"><section class="panel atlasCard"><div class="panelHelp">${infoBtn('map','Aide sur l’Atlas')}</div>
    <div class="atlasOneBar">
     <div class="segSwitch compactSeg" role="group" aria-label="Affichage atlas ou liste">
      ${btn('mapDisplay map',ic('map',15)+'Atlas',mapDisplayMode==='map'?'primary':'soft','','aria-pressed="'+(mapDisplayMode==='map'?'true':'false')+'"')}
      ${btn('mapDisplay list',ic('list',15)+'Liste',mapDisplayMode==='list'?'primary':'soft','','aria-pressed="'+(mapDisplayMode==='list'?'true':'false')+'"')}
     </div>
     <div class="segSwitch compactSeg" role="group" aria-label="Source sondage ou dernier scrutin">
      ${btn('mapMode poll','Intentions',mapMode==='poll'?'primary':'soft','','aria-pressed="'+(mapMode==='poll'?'true':'false')+'"')}
      ${btn('mapMode election','Dernier scrutin',mapMode==='election'?'primary':'soft','','aria-pressed="'+(mapMode==='election'?'true':'false')+'"')}
     </div>
    </div>
    <div class="atlasGroupBar" role="group" aria-label="Couches cartographiques">${MAP_GROUPS.map(gr=>btn('mapGroup '+gr.id,gr.label,'chipBtn compactChip '+(curGroupId===gr.id?'on':''),'','aria-pressed="'+(curGroupId===gr.id?'true':'false')+'"')).join('')}</div>
    ${subLayerBar}
    ${mapMode==='election'&&!s.lastElection?`<div class="note" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><span>Aucun scrutin législatif n’est encore archivé dans cette partie (prochain scrutin : ${date(s.leg-1)}).</span>${btn('mapMode poll','Voir les intentions actuelles','soft')}</div>`:''}
    ${hlPolicy?`<div class="hlBanner"><span>Zones d’effet : <b>${esc(hlPolicy.title)}</b> (${hlPolicy.zones.map(z=>REGION_DATA[z].short).join(', ')})</span>${btn('clearZones','Effacer','text')}</div>`:''}
    ${mapDisplayMode==='list'?`<small class="muted" style="margin:2px 0 8px"><b>${esc(atlasLayerLegend())}</b></small>`+regionListHtml:mapView()+`<details class="deskRegList"><summary>Liste accessible des six régions et quatre voisins</summary>${regionListHtml}</details>`}
   </section></div>
   <div class="stack">${inspector}</div>
  </div>`
 }

 // sub === 1 : Économie (ZÉRO 3x « Première vague », 4 paliers, flèches tendance ▲/▼/= & lien clic-action sur chaque barre)
 if(sub===1){
  const refBadge=s.history.length<2?`Référence · ${date(s.t)}`:`Série ${date(s.history[0].t)} – ${date(s.t)}`
  const gSt=kpiStatus('growth',m.growth),iSt=kpiStatus('infl',m.inflation),uSt=kpiStatus('unemp',m.unemployment),dSt=kpiStatus('debt',debtPct(m))
  const prevM=s.last?.old
  const condMeta=[
   ['services','Services publics','budget',false,3],
   ['housing','Logement','indicators',false,5],
   ['energy','Capacité énergétique','indicators',false,6],
   ['confidence','Confiance économique','indicators',false,8],
   ['skills','Qualifications','indicators',false,4],
   ['productivity','Productivité','indicators',false,8],
   ['tension','Tension sociale','indicators',true,0],
   ['institutions','Confiance institutionnelle','indicators',false,10],
   ['liberty','Libertés publiques','indicators',false,9]
  ]
  const semBars=condMeta.map(([key,lbl,hKey,inv,areaIdx])=>{
   const val=Math.round(m[key])
   const prevVal=prevM?Math.round(prevM[key]):val
   const diff=val-prevVal
   const trSym=diff>0?'▲':diff<0?'▼':'='
   const trCls=diff===0?'muted':((diff>0)^inv)?'good':'bad'
   const tone=inv?(val>=60?'bad':val>=45?'warn':'good'):(val>=70?'good':val>=55?'good':val>=40?'warn':'bad')
   const word=inv?(val>=60?'Tendue':val>=45?'Vigilance':'Calme'):(val>=70?'Solide':val>=55?'Correct':val>=40?'Fragile':'Critique')
   const clr=tone==='good'?'var(--sem-good)':tone==='warn'?'var(--sem-warn)':'var(--sem-bad)'
   const cnt=Object.values(policies).filter(p=>p.area===areaIdx).length
   return `<div class="semBarRow">
    <div class="semBarHead">
     <span style="display:inline-flex;align-items:center;gap:4px"><b>${lbl}</b> ${infoBtn(hKey,'Explication · '+lbl)}</span>
     <span style="display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end">
      <em class="${trCls}" style="font-style:normal;font-weight:700;font-size:.82rem">${trSym}${diff?' '+signed(diff,0):''}</em>
      <span class="semPill is-${tone}">${word}</span>
      <strong>${val}/100</strong>
      ${btn('jumpArea '+areaIdx,cnt+' leviers →','text tinyLink')}
     </span>
    </div>
    <div class="semTrack"><i style="width:${limit(val,0,100)}%;background:${clr}"></i><span class="midTick" title="Repère médian 50"></span></div>
   </div>`
  }).join('')

  return t+pairs(
   stack(
    panel('Activité économique',`
     <div style="margin-bottom:8px">${chip(refBadge)}</div>
     ${row('PIB nominal annualisé',money(m.gdp))}
     ${row('PIB réel annualisé',money(m.real))}
     ${row('Croissance réelle',`${pct(m.growth)} <span class="semPill is-${gSt.c}">${gSt.t}</span>`)}
     ${row('Inflation annuelle',`${pct(m.inflation)} <span class="semPill is-${iSt.c}">${iSt.t}</span>`)}
     ${spark('gap',true)}
     ${row('Taux directeur',pct(m.rate,2))}
     ${row('Chômage (actifs)',`${pct(m.unemployment)} <span class="semPill is-${uSt.c}">${uSt.t}</span>`)}
     ${spark('u',true)}
    `,'Glissement annuel des prix et du PIB réel','','indicators'),
    panel('Comptes publics',`
     ${row('Dette publique',money(m.debt))}
     ${row('Ratio dette / PIB',`${pct(debtPct(m))} <span class="semPill is-${dSt.c}">${dSt.t}</span>`)}
     ${spark('debt',true)}
     ${btn('page pouvoir 2','Ouvrir le budget annuel','primary')}
    `,'Solvabilité et trajectoire budgétaire','','budget')
   ),
   stack(
    panel('Conditions de vie (0–100)',`<div class="tierLegend"><span class="semPill is-bad">Critique &lt; 40</span><span class="semPill is-warn">Fragile 40–54</span><span class="semPill is-good">Correct 55–69</span><span class="semPill is-good">Solide 70+</span><small class="muted">(Inversé pour Tension sociale)</small></div>${semBars}`,'Indicateurs nationaux d’Astrée · cliquez « leviers » pour agir','','indicators'),
    panel('Investissements et chantiers',projectList(),'','contextCard')
   )
  )
 }

 // sub === 2 : Population & Migration (barres revenus comparatives, répartition ouverte 6 régions, pastilles sémantiques, 6 mini-cartes d'action)
 const pop=people(s)
 const migPolicies=Object.values(policies).filter(p=>p.area===12)
 const intTone=d.integrationIndex>=62?'good':d.integrationIndex>=44?'warn':'bad'
 const intWord=d.integrationIndex>=62?'Solide':d.integrationIndex>=44?'Vigilance':'Critique'
 const brdTone=d.borderControl>=62?'good':d.borderControl>=44?'warn':'bad'
 const brdWord=d.borderControl>=62?'Maîtrisé':d.borderControl>=44?'Vigilance':'Sous tension'
 const maxInc=Math.max(4500,...m.incomes)

 const incomeBarsHtml=groups.map((g,i)=>{
  const mass=sum(pop.filter(a=>a.k===i).map(a=>a.mass))/1e6
  const inc=m.incomes[i],v=m.variation[i]||0
  const vCls=v>0.05?'good':v<-0.05?'bad':'muted'
  const vSym=v>0.05?'▲':v<-0.05?'▼':'='
  return `<div class="semBarRow">
   <div class="semBarHead">
    <span><b>${esc(g)}</b> <small class="muted">(${fmt(mass,2)}\u00a0M)</small></span>
    <span style="display:inline-flex;align-items:center;gap:8px"><strong>${fmtInt(inc)}\u00a0C/mois</strong><em class="${vCls}" style="font-style:normal;font-weight:700;font-size:.82rem">${vSym}\u00a0${signed(v)}\u00a0%</em></span>
   </div>
   <div class="semTrack"><i style="width:${Math.round(limit(inc/maxInc*100,12,100))}%;background:var(--navy)"></i></div>
  </div>`
 }).join('')

 const receptionBarsHtml=REGION_DATA.map((r,j)=>{
  const share=d.receptionSpread[j]||0
  const hTens=regionStats(s,j).housingTension
  const hTone=hTens>=72?'bad':hTens>=54?'warn':'good'
  return `<div class="semBarRow">
   <div class="semBarHead">
    <span><b>${esc(r.name)}</b></span>
    <span style="display:inline-flex;align-items:center;gap:7px">
     <span class="semPill is-${hTone}">Logement ${hTens}/100</span>
     <strong>${pct(share)}</strong>
     ${btn('jumpRegion '+j,'Atlas →','text tinyLink')}
    </span>
   </div>
   <div class="semTrack"><i style="width:${Math.round(limit(share*2.6,6,100))}%;background:${hTone==='bad'?'var(--sem-bad)':hTone==='warn'?'var(--sem-warn)':'var(--sem-good)'}"></i></div>
  </div>`
 }).join('')

 const migCardsHtml=`<div class="migCardGrid">${migPolicies.map(p=>{
  const active=s.laws.some(l=>l.id===p.id),pend=s.pending.some(l=>l.id===p.id)
  const fxList=Object.entries(p.fx).slice(0,2).map(([k,v])=>(v>0?'▲ ':'▼ ')+(effects[k]||k))
  return `<div class="migCard ${active?'isActive':''}">
   <div class="migCardTop"><b>${esc(p.title)}</b>${infoBtn('pol-'+p.id,'Fiche · '+p.title)}</div>
   <small>${esc(p.desc)}</small>
   <div class="impactRow" style="margin:6px 0"><span class="impTag impCost">1\u00a0PA · ${fmt(p.cost,2)}\u00a0Md/an</span>${fxList.map(x=>`<span class="impTag ${x.startsWith('▲')?'impUp':'impDown'}">${esc(x)}</span>`).join('')}</div>
   <div class="migCardFoot">${active?chip('En vigueur','yes'):pend?chip('Promulguée','warn'):chip('Inactif')}${btn('law '+p.id,active?'Modifier':'Étudier & voter','soft')}</div>
  </div>`
 }).join('')}</div>`

 return t+pairs(
  stack(
   panel('Démographie consolidée',`
    ${row('Résidents totaux',fmt(d.residents/1e6,2)+'\u00a0millions')}
    ${row('Population active ('+pct(d.activeShare*100)+')',fmt(d.residents*d.activeShare/1e6,2)+'\u00a0millions')}
    ${row('Personnes ayant le droit de vote',fmt(d.voters/1e6,2)+'\u00a0millions')}
    ${row('Résidents sans droit de vote (titres temp., études, asile)',fmt(d.nonVoters/1e6,2)+'\u00a0millions')}
    ${note('Les trois ensembles sont distingués dans tous les calculs : le chômage porte sur la population active ; les scrutins et la participation portent sur le corps électoral. Aucune origine n’est associée à une opinion.')}
   `,'Distinction résidents / actifs / électeurs','','migration'),
   panel('Revenus disponibles par statut',incomeBarsHtml,'Barres comparatives en C / mois · variation réelle sur le trimestre'),
   panel('Répartition territoriale de l’accueil (%)',`<p class="muted" style="margin-top:0">Part des nouveaux arrivants accueillis dans chaque région, croisée avec la tension locale du logement.</p>${receptionBarsHtml}`,'Comparatif des 6 régions · lien direct vers l’Atlas','','migration')
  ),
  stack(
   panel('Politique migratoire et accueil',`
    ${row('Solde migratoire du dernier trimestre',signed(d.netMigrationQuarter,0)+'\u00a0personnes')}
    ${row('Visas travail / métiers en tension',fmtInt(d.flows.work)+'\u00a0/\u00a0trim.')}
    ${row('Visas études et recherche',fmtInt(d.flows.study)+'\u00a0/\u00a0trim.')}
    ${row('Demandes d’asile enregistrées',fmtInt(d.flows.asylum)+'\u00a0/\u00a0trim.')}
    ${row('Délai moyen d’instruction asile',fmt(d.asylumDelayMonths)+'\u00a0mois')}
    <div class="semBarRow"><div class="semBarHead"><b>Indice d’intégration & emploi</b><span style="display:inline-flex;align-items:center;gap:7px"><span class="semPill is-${intTone}">${intWord}</span><strong>${fmtInt(d.integrationIndex)}/100</strong></span></div><div class="semTrack"><i style="width:${d.integrationIndex}%;background:var(--sem-${intTone})"></i><span class="midTick"></span></div></div>
    <div class="semBarRow"><div class="semBarHead"><b>Contrôle des frontières</b><span style="display:inline-flex;align-items:center;gap:7px"><span class="semPill is-${brdTone}">${brdWord}</span><strong>${fmtInt(d.borderControl)}/100</strong></span></div><div class="semTrack"><i style="width:${d.borderControl}%;background:var(--sem-${brdTone})"></i><span class="midTick"></span></div></div>
    <div class="eyebrow" style="margin-top:14px">Leviers migratoires jouables (${migPolicies.length})</div>
    ${migCardsHtml}
   `,'Travail, études, asile, frontières, intégration & répartition','','migration')
  )
 )
}

function goalSummary(){
 const p=you()
 return p.goals.map(j=>row(areas[j],p.wins?.includes(j)?'Loi adoptée':'En cours')).join('')+(s.config.personal?row('Objectif personnel',personal(s)?'Atteint':'En cours'):'')
}
function campaignError(cost){return you().money<cost?'Fonds insuffisants.':you().spent+cost>6?'Plafond trimestriel (6\u00a0M\u00a0C) atteint.':''}

function figuresBoardView(){
 ensureV3(s)
 const a=s.phase==='action',figs=allFigures(s)
 const shown=figs.filter(f=>!f.isMe&&(figureFilter==='all'||f.circle===figureFilter))
 const alliesRing=shown.filter(f=>f.trust>=65)
 const pivotRing=shown.filter(f=>f.trust>=45&&f.trust<65)
 const rivalRing=shown.filter(f=>f.trust<45)

 const renderRingNodes=(arr,r,offset)=>{
  if(!arr.length)return ''
  return arr.map((f,idx)=>{
   const ang=-Math.PI/2+offset+(2*Math.PI*idx)/arr.length
   const x=260+r*Math.cos(ang),y=210+r*Math.sin(ang)
   const act=f.isParty?'relDetails '+f.partyId:'openFigure '+f.id
   const shortName=f.name.split(' ').slice(-1)[0]
   return `<g class="ringNode" data-a="${act}" tabindex="0" role="button" aria-label="${esc(f.name)} · Confiance ${f.trust}/100">
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="#fffdf7" stroke="${f.color}" stroke-width="3"/>
    <text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" fill="#13263a" font-size="10.5" font-weight="700">${esc(f.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</text>
    <text x="${x.toFixed(1)}" y="${(y+30).toFixed(1)}" text-anchor="middle" fill="#13263a" font-size="9.5" font-weight="700" paint-order="stroke" stroke="#fffdf8" stroke-width="3">${esc(shortName)} (${f.trust})</text>
   </g>`
  }).join('')
 }

 const circleHtml=`<div class="circleLayout">
  <div class="circleSvgWrap">
   <svg viewBox="0 0 520 420" class="circleSvg" role="img" aria-label="Cercle d’influence des personnalités d’Astrée">
    <circle cx="260" cy="210" r="174" fill="#f9e5e5" stroke="#e4c5cb" stroke-dasharray="4 4"/>
    <circle cx="260" cy="210" r="122" fill="#fbf0dc" stroke="#e3d2ab" stroke-dasharray="4 4"/>
    <circle cx="260" cy="210" r="70" fill="#e5f2eb" stroke="#b6dccb"/>
    <circle cx="260" cy="210" r="27" fill="#13263a" stroke="#e8c384" stroke-width="2.5"/>
    <text x="260" y="214" text-anchor="middle" fill="#e8c384" font-size="11" font-weight="700">${esc(you().tag)}</text>
    ${renderRingNodes(alliesRing.slice(0,6),70,.52)}
    ${renderRingNodes(pivotRing.slice(0,8),122,.26)}
    ${renderRingNodes(rivalRing.slice(0,8),174,.14)}
   </svg>
   <div class="hemiVoteLegend"><span><i style="background:#2d7a57"></i>Proches ≥\u00a065</span><span><i style="background:#b8761c"></i>Pivots 45–64</span><span><i style="background:#b23b3b"></i>Distants <\u00a045</span></div>
  </div>
  <div class="ringGroups">
   <div class="ringBox isPro"><b>Cercle proche · Confiance ≥\u00a065 (${alliesRing.length})</b><div class="btns">${alliesRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun allié solide dans ce filtre.</small>'}</div></div>
   <div class="ringBox isMid"><b>Cercle pivot · 45–64 (${pivotRing.length})</b><div class="btns">${pivotRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun pivot dans ce filtre.</small>'}</div></div>
   <div class="ringBox isFar"><b>Cercle distant · <\u00a045 (${rivalRing.length})</b><div class="btns">${rivalRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun rival dans ce filtre.</small>'}</div></div>
  </div>
 </div>`

 const gridHtml=`<div class="cards">${shown.map(f=>{
  const tone=f.trust>=65?'green':f.trust>=45?'amber':'red'
  const act=f.isParty?'relDetails '+f.partyId:'openFigure '+f.id
  return `<section class="panel figureCard ${f.isParty?'partyTint':''}" ${f.isParty?`style="--party-color:${esc(f.color)}"`:''}>
   <div class="partyHero">${portraitSvg(f.portrait,{size:54,accent:f.color,label:f.name})}<div><b>${esc(f.name)}</b><small>${esc(f.role)}</small></div></div>
   <p class="muted" style="margin:4px 0 8px">${esc(f.bio)}</p>
   <div class="tgTop"><span class="tgLbl">Confiance</span><span class="tgMeta"><b>${f.trust}/100</b> · Prox. ${f.proximity}/100</span></div>
   <div class="tgBar tone-${tone}"><i style="width:${f.trust}%"></i></div>
   <div class="btns" style="margin-top:10px">
    ${btn(act,'Fiche & actions','primary')}
    ${f.isParty?btn('profile '+f.partyId,'Parti','soft'):''}
    ${f.isParty&&a?pa('mediate '+f.partyId,'Médiation',1,'soft'):''}
   </div>
  </section>`
 }).join('')}</div>`

 return panel('Échiquier des 22 personnalités d’Astrée',`
  <div class="figToolbar">
   <div class="segSwitch" role="group" aria-label="Vue trombinoscope ou cercle d’influence">
    ${btn('figureMode grid',ic('list',16)+'Trombinoscope',figureView==='grid'?'primary':'soft')}
    ${btn('figureMode circle',ic('party',16)+'Cercle d’influence',figureView==='circle'?'primary':'soft')}
   </div>
   <div class="chipRow chipRail">${FIGURE_CIRCLES.map(c=>btn('figureCircle '+c.id,c.label,'chipBtn '+(figureFilter===c.id?'on':''))).join('')}</div>
  </div>
  ${figureView==='circle'?circleHtml:gridHtml}
 `,'9 chefs de partis · 3 institutions · 4 territoires · 3 syndicats/patronat · 3 médias','','trust')
}

function ascensionView(){
 ensureV3(s)
 const env=computeEnvergure(s),unlocked=s.milestones?.unlocked||[],tn=computeTraitsAndNickname(s)
 return pairs(
  stack(
   panel('Ascension & Envergure politique',`
    <div class="partyHero">${partyPortrait(s,s.me,72)}<div>
     <div class="eyebrow">Niveau ${env.level}\u00a0/\u00a05</div>
     <h3 style="margin:0">${esc(env.title)}</h3>
     <small>Surnom de presse : <b>« ${esc(tn.nickname)} »</b> · Score d’envergure : ${env.score}\u00a0pts</small>
    </div></div>
    <p>${esc(env.sub)}</p>
    <div class="track" style="height:10px;margin:10px 0"><i style="width:${env.progress}%;--c:${env.badge}"></i></div>
    <small class="muted">${env.next?`Prochain palier : ${env.next.title} (${env.next.minScore}\u00a0pts requis)`:'Palier maximal atteint : Figure historique de la République d’Astrée.'}</small>
    <div class="envLadder">${ENVERGURES.map(lv=>`<div class="envStep ${env.level>=lv.level?'reached':''} ${env.level===lv.level?'current':''}">
     <span class="envNum" style="background:${env.level>=lv.level?lv.badge:'#b5ad9c'}">${lv.level}</span>
     <div><b>${esc(lv.title)}</b><small>${esc(lv.sub)}</small></div>
    </div>`).join('')}</div>
    ${actionsBar(btn('openShare',ic('download')+'Carte de bilan (PNG)','primary'),btn('page carriere 4',ic('book')+'Livre d’Histoire','paper'))}
   `,'Cinq paliers de notoriété politique')
  ),
  stack(
   panel('Jalons & Médailles de carrière ('+unlocked.length+'\u00a0/\u00a0'+MEDALS.length+')',`
    <p class="muted">Chaque médaille se débloque automatiquement sur des faits réels de votre partie et s’affiche sur votre carte de bilan partageable.</p>
    <div class="medalGrid">${MEDALS.map(m=>{
     const ok=unlocked.includes(m.id)
     return `<div class="medalCard ${ok?'unlocked':''}">
      ${medalSvg(m.icon,m.tone,ok,44)}
      <div><b>${esc(m.title)}</b><small>${esc(m.desc)}</small></div>
     </div>`
    }).join('')}</div>
   `,'15 médailles SVG · progression permanente de la partie')
  )
 )
}

// --- POLE 4 : MÉDIAS (Studio & L'Agora, Le Courrier d'Astrée, Grand Débat TV) ---
function mediasView(){
 const t=tabs(['Studio Médias & L’Agora','Le Courrier d’Astrée','Grand Débat TV'])
 if(sub===1)return t+journal()
 if(sub===2)return t+tvDebatePanel()
 return t+pressStudioView()
}

let commitFilter='all',petCauseIdx=0,petRegionIdx=0,petRecipIdx=0
const PET_RECIPS=['Maire / Conseil régional','Ministre compétent','Président de groupe parlementaire']

function commitmentsView(){
 ensureV6(s)
 const all=getCommitmentRegistry(s)
 const shown=all.filter(c=>{
  if(commitFilter==='active')return ['Promis','Déposé','En négociation'].includes(c.status)
  if(commitFilter==='done')return ['Voté','En application','Résultat vérifié','Renégocié'].includes(c.status)
  if(commitFilter==='blocked')return ['Bloqué','Abandonné'].includes(c.status)
  if(commitFilter==='moyen')return c.kind==='moyen'
  if(commitFilter==='resultat')return c.kind==='résultat'
  return true
 })
 const pillCls=st=>['Voté','En application','Résultat vérifié','Renégocié'].includes(st)?'is-good':['Bloqué','Abandonné'].includes(st)?'is-bad':'is-warn'
 return panel('Registre daté des engagements ('+all.length+')',`
  <p class="muted" style="margin-top:0">Regroupe vos engagements de coalition, promesses électorales, déclarations presse, clauses budgétaires, entretiens sociaux et pétitions. Distingue un <b>engagement de moyen</b> (ex. demander une audition) d’un <b>engagement de résultat</b> (ex. faire voter une loi ou sauvegarder des emplois).</p>
  <div class="chipRow chipRail" style="margin-bottom:12px">
   ${[['all','Tous ('+all.length+')'],['active','En cours'],['done','Concrétisés'],['blocked','Bloqués / abandonnés'],['moyen','De moyen'],['resultat','De résultat']].map(([k,l])=>btn('commitFilter '+k,l,'chipBtn '+(commitFilter===k?'on':''))).join('')}
  </div>
  ${shown.length?`<div class="nextList">${shown.map(c=>`<div class="nextRow">
   <div class="nextRowBody">
    <div class="nextRowTop">
     <span class="semPill ${pillCls(c.status)}">${esc(c.status)}</span>
     <span class="chip">${c.kind==='résultat'?'Résultat':'Moyen'}</span>
     <span class="chip">${esc(c.source)}</span>
     <b>${esc(c.label)}</b>
    </div>
    <small>${date(c.t)}${c.dueT!==undefined?' · Échéance '+date(c.dueT):''} — « ${esc(c.quote)} »</small>
   </div>
   ${c.lawId&&policies[c.lawId]?btn('law '+c.lawId,'Voir le texte','soft'):''}
  </div>`).join('')}</div>`:'<p class="muted">Aucun engagement enregistré dans ce filtre pour le moment.</p>'}
 `,'Mémoire unifiée de la législature','','press')
}

// --- POLE 5 : CARRIÈRE (Mon parti & Programme, Campagne, Sondages, Ascension & Jalons, Livre d'Histoire, Engagements) ---
function carriereView(){
 ensureV6(s)
 const p=you(),a=s.phase==='action'
 const t=tabs(['Mon parti & Programme','Campagne','Sondages','Ascension & Jalons','Livre d’Histoire','Engagements ('+getCommitmentRegistry(s).length+')'])
 if(sub===5)return t+commitmentsView()
 if(sub===4)return t+chronicleView(s)
 if(sub===3)return t+ascensionView()
 if(sub===2)return t+pairs(panel('Intentions de vote',bars(s.poll.pct)+row('Participation estimée (corps électoral)',pct(s.poll.turnout))+note('Parmi les suffrages exprimés, hors abstention. Incertitude indicative de ±\u00a0'+fmt(diffSpec(s).pollErr)+'\u00a0points ('+DIFFS[diffKey(s.diff)].name+'), sans garantie du résultat.'),date(s.t),'','indicators'),stack(panel('Votre trajectoire',spark('pct')+regionTable(s.poll))+panel('Débat public',climateDisplay(),'','contextCard')))
 if(sub===1){
  const pets=s.v6.petitions||[]
  const petCard=panel('Pétitions citoyennes suivies ('+pets.length+')',`
   <p class="muted" style="margin-top:0">Choisissez une cause, un territoire et un destinataire. Une pétition ouverte ne peut pas être dupliquée : vous pouvez la relayer puis la remettre officiellement pour obtenir une réponse (même à 0 siège).</p>
   ${a?`<div class="form three" style="margin-bottom:8px">
    ${field('petCause','Cause',PETITION_CAUSES.map(c=>c.label),petCauseIdx)}
    ${field('petRegion','Territoire',REGION_DATA.map(r=>r.name),petRegionIdx)}
    ${field('petRecip','Destinataire',PET_RECIPS,petRecipIdx)}
   </div>
   ${pa('petCreate','Ouvrir cette pétition · 0\u00a0M\u00a0C',1,'primary wide')}`:'<small class="muted">Ouverture disponible en phase d’action.</small>'}
   ${pets.length?`<div class="nextList" style="margin-top:12px">${pets.map(pt=>{
    const isOpen=pt.status==='ouverte'
    const stLbl=pt.status==='reprise'?'Reprise à l’Assemblée':pt.status==='remise'?'Remise':'En cours'
    return `<div class="nextRow">
     <div class="nextRowBody">
      <div class="nextRowTop"><span class="semPill ${isOpen?'is-warn':'is-good'}">${stLbl}</span><b>${esc(pt.causeLabel||pt.title||'Pétition')}</b></div>
      <small>${REGION_DATA[pt.region].name} · Destinataire : ${esc(pt.target||pt.recipient||'')} · <b>${fmtInt(pt.signatures)}\u00a0signatures</b> (${pt.relays}/2 relais)</small>
      ${pt.resultNote?`<small style="color:var(--ink)"><b>Suite :</b> ${esc(pt.resultNote)}</small>`:''}
     </div>
     ${isOpen&&a?`<div class="btns">
      ${pt.relays<2?pa('petRelay '+pt.id,'Relayer · 0,3\u00a0M\u00a0C',1,'soft',campaignError(.3)):''}
      ${pa('petDeliver '+pt.id,'Remettre au destinataire',1,'primary')}
     </div>`:''}
    </div>`
   }).join('')}</div>`:''}
  `,'Action citoyenne suivie dans le temps')
  return t+pairs(
   stack(
    panel(p.seats===0?'Développement hors Assemblée (0 siège)':'Campagne de terrain',`
     ${row('Solde partisan',fmt(p.money,2)+'\u00a0M\u00a0C')}
     ${row('Dépensé ce trimestre (plafond 6\u00a0M\u00a0C)',fmt(p.spent)+'\u00a0/\u00a06\u00a0M\u00a0C')}
     ${row('Adhérents estimés',fmt(p.supporters||1200,0))}
     ${p.seats===0?note('Sans député, recrutez, portez des pétitions suivies et tenez des réunions dans vos régions clés pour dépasser le seuil national de 4\u00a0%.'):''}
     ${REGION_DATA.map((r,j)=>`<div class="regCampRow">
      <div class="line"><span><b>${esc(r.name)}</b> <small>Implantation ${fmt(p.local[j]||0)}</small></span><strong>${pct(s.poll.regional[j][s.me]||0)}</strong></div>
      ${a?actionsBar(pa('recruit '+j,'Recruter · 0,6\u00a0M\u00a0C',1,'soft',campaignError(.6)),pa('campaign '+j,'Meeting · 1,8\u00a0M\u00a0C',1,'soft',campaignError(1.8))):''}
     </div>`).join('')}
    `),
    petCard
   ),
   stack(
    panel('Critiquer un vote',s.votes.filter(v=>v.code!==undefined&&v.pass&&v.author!==s.me&&s.t-v.t<=4&&!p.attacks?.includes(v.code)).slice(0,3).map(v=>row(esc(v.title),v.yes+'\u00a0pour')+(a?pa('critique '+v.code,'Contester · 0,65\u00a0M\u00a0C',1,'soft wide',campaignError(.65)):'')).join('')||'<p class="muted">Pas de vote récent à contester.</p>','Une critique divise les alliés','contextCard')+
    panel('Débat national rapide',`<p>Pour un face-à-face en 3 manches préparé avec preuves et réactions contrastées, utilisez le <b>Grand Débat TV</b> dans l’onglet Médias.</p>
     ${row('Croissance',pct(s.m.growth))+row('Inflation',pct(s.m.inflation))+row('Tension',fmt(s.m.tension,0)+'/100')}
     ${a?['Défendre le bilan économique','Dénoncer les prix ou les retards','Appeler au compromis social'].map((l,i)=>pa('debate '+i,l,1,'soft wide',p.debated?'Débat déjà tenu.':campaignError(.8))).join(''):''}`,'Participation · 0,8\u00a0M\u00a0C')+
    panel('Vos engagements électoraux',p.promises.length?p.promises.map(q=>row(policies[q.id].title,q.done?'Tenu':'En attente')).join(''):note('Annoncez trois lois à obtenir avant les législatives. Un engagement manqué coûte 3\u00a0points de crédibilité.')+(a?pa('program','Choisir le programme',1,'primary wide'):'')+'<div style="margin-top:8px">'+btn('page carriere 5','Ouvrir tout le registre des engagements →','projLink')+'</div>')
   )
  )
 }
 return t+programWorkshopView()
}

// Alias de compatibilité éventuel
function partyView(){return carriereView()}

function positions(p,showImage=false){
 return `<div class="bipolarList">${p.x.map((v,i)=>bipolarBar(i,v,showImage&&p.image?p.image[i]:null,p.color,true)).join('')}</div>`
}
function newsLink(n){
 const txt=normText(n.title+' '+n.body)
 if(txt.includes('breval')||txt.includes('ferronord'))return btn('jumpRegion 1','Voir Bréval dans l’Atlas →','projLink')
 if(n.type==='vote')return btn('page pouvoir 0','Voir les scrutins →','projLink')
 if(n.type==='loi')return btn('page pouvoir 1','Voir Lois et mesures →','projLink')
 if(txt.includes('budget')||txt.includes('plf'))return btn('page gov 1','Voir le budget →','projLink')
 if(txt.includes('severie')||txt.includes('lydor')||txt.includes('marea')||txt.includes('valmont'))return btn('page country 0','Voir les voisins dans l’Atlas →','projLink')
 return ''
}
function newsList(items){
 if(!items.length)return '<p class="muted">Aucune publication dans cette rubrique.</p>'
 // Regrouper les articles consécutifs portant sur le même sujet au même trimestre (sans rien supprimer)
 const grouped=[]
 for(const n of items){
  const topicKey=n.t+':'+n.type+':'+normText(n.title).split(' ').slice(0,2).join('_')
  const prev=grouped.at(-1)
  if(prev&&prev.key===topicKey){prev.extras.push(n)}
  else grouped.push({key:topicKey,main:n,extras:[]})
 }
 return `<div style="border-top:1px solid var(--border)">${grouped.map(g=>{
  const n=g.main,lnk=newsLink(n)
  const extraTag=g.extras.length?' · '+(g.extras.length+1)+' dépêches':''
  return `<details class="uxArticleFold">
   <summary><span>${esc(n.title)}</span><small>${date(n.t)} · ${esc(n.type)}${extraTag}</small></summary>
   <div class="uxArticleBody">
    <p style="margin:0 0 8px">${esc(n.body)}</p>
    ${g.extras.map(x=>`<p style="margin:6px 0;padding-left:10px;border-left:2px solid var(--border)"><b>${esc(x.title)} :</b> ${esc(x.body)}</p>`).join('')}
    ${lnk}
   </div>
  </details>`
 }).join('')}</div>`
}
function journal(){
 ensureV5(s)
 const ls=[['Tout',''],['Accords','accord'],['Textes','loi'],['Votes','vote'],['Élections','élection'],['Société','société'],['Partis','parti'],['Pays','pays']]
 const catKey=ls[journalCat]?.[1]||''
 const archives=s.v5.frontPages||[]
 const curFp=frontPageHeadline(s)
 const shownFp=journalArchiveIdx>0&&archives[journalArchiveIdx]?{...archives[journalArchiveIdx],subNews:curFp.subNews}:curFp
 const shownT=journalArchiveIdx>0&&archives[journalArchiveIdx]?archives[journalArchiveIdx].t:s.t
 const archiveBar=archives.length>1?`<div class="chipRow chipRail" style="margin-bottom:12px"><span class="eyebrow" style="align-self:center;margin-right:4px">Archives :</span>${archives.slice(0,8).map((ed,idx)=>btn('journalArchive '+idx,(idx===0?'Édition actuelle · ':'')+date(ed.t),'chipBtn '+(journalArchiveIdx===idx?'on':''))).join('')}</div>`:''
 const activeTreaties=TREATIES_V5.filter(tr=>s.v5.treaties?.[tr.id]?.active).map(tr=>tr.title)
 const recentDecrees=(s.v5.decrees||[]).slice(0,3).map(d=>d.title+' ('+(d.status==='evaluee'?'évaluée':d.status==='montee'?'en cours':'décrets')+')')
 const openInvite=(s.press?.inbox||[]).find(x=>x.status==='open'||x.status==='relance')
 const joCount=recentDecrees.length+activeTreaties.length
 const frontPage=!journalCat?`<div class="uxNewsGrid">
  <div>
   ${small(shownFp.kicker)}
   <h2 style="font-size:clamp(1.45rem,2.4vw,2.05rem);margin:4px 0 10px;line-height:1.18">${esc(shownFp.title)}</h2>
   <p class="uxNewsLead">${esc(shownFp.lead)}</p>
   <div class="fpByline">${portraitSvg('fig_courrier',{size:36,accent:'#80571e',label:'Élodie Chassagne'})}<span><b>Élodie Chassagne</b> · Rédactrice en chef</span></div>
  </div>
  <aside class="stack" style="gap:10px">
   ${openInvite?`<div class="uxShade" style="margin:0;border-left:3px solid var(--gold)">
    <div class="eyebrow">Dans le studio · 0\u00a0PA</div>
    <b style="display:block;margin:3px 0">${esc(openInvite.title)}</b>
    <small class="muted" style="display:block;margin-bottom:8px">${esc(openInvite.media)} · Facultative</small>
    ${btn('openPress '+openInvite.id,'Répondre au studio →','primary')}
   </div>`:''}
   <details style="border-top:1px solid var(--border)">
    <summary>Journal officiel et traités${joCount?' ('+joCount+')':''}</summary>
    <div style="padding:4px 0 10px;font-size:.87rem">
     ${recentDecrees.length?`<p style="margin:4px 0"><b>Décrets :</b> ${esc(recentDecrees.join(' · '))}</p>`:''}
     ${activeTreaties.length?`<p style="margin:4px 0"><b>Traités actifs :</b> ${esc(activeTreaties.join(' · '))}</p>`:''}
     ${!joCount?'<p class="muted" style="margin:4px 0">Aucun décret ou traité publié pour le moment.</p>':''}
    </div>
   </details>
   <details>
    <summary>En bref dans cette édition</summary>
    <div style="padding:4px 0 10px;font-size:.86rem">
     ${(shownFp.subNews||[]).slice(0,3).map(n=>`<p style="margin:5px 0"><b>${esc(n.title)}</b> — ${esc(n.body.slice(0,110))}${n.body.length>110?'…':''}</p>`).join('')||'<p class="muted">Consultez les dépêches classées ci-dessous.</p>'}
    </div>
   </details>
  </aside>
 </div>`:''
 const filteredNews=s.news.filter(n=>!catKey||n.type===catKey)
 const catBar=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin:6px 0 10px">
  <div class="eyebrow" style="margin:0">Dépêches et archives (${filteredNews.length})</div>
  <div class="chipRow chipRail">${ls.map(([lbl],idx)=>btn('journalCat '+idx,lbl,'chipBtn '+(journalCat===idx?'on':''))).join('')}</div>
 </div>`
 return `<section class="gazette">
  <header class="uxMasthead">
   <h1 class="uxMastTitle" tabindex="-1">Le Courrier d’Astrée</h1>
   <div style="text-align:right"><div class="eyebrow">République d’Astrée</div><small class="muted">Édition du ${date(shownT)} · N°\u00a0${shownT+101}</small></div>
  </header>
  ${archiveBar}
  ${frontPage}
  ${catBar}
  ${newsList(filteredNews)}
 </section>`
}
function climateDisplay(){
 return '<p>La conjoncture et les débats de société déplacent les attentes des électeurs. Chaque groupe conserve aussi ses préférences.</p>'+s.climate.map((v,j)=>row(axes[j].join(' / '),Math.abs(v)<.45?'Partagé':(Math.abs(v)>1.65?'Fort · ':'')+axes[j][v>0?1:0])).join('')
}
