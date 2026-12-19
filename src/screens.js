function voteHistory(v){
 return chamber(v)+supportTable(v)+row('Absents',v.away)+note(v.why)
}

function procedure(){
 const b=s.agenda?.[0],v=s.votes[0],a=s.race,p=you()
 if(s.phase==='vote'){
  const t=s.amendment||b,pol=policies[t.id],d=division(s,t,p.seats?0:2,s.amendment?b:null)
  const change=s.amendment
  return pairs(stack(panel(billTitle(t),`<p>${pol?esc(pol.desc):t.kind==='budget'?'Autoriser le budget annuel. Un rejet reconduit provisoirement les crédits précédents.':'Remplacer le gouvernement sans modifier les échéances.'}</p>
   ${change?note('Le vote porte sur l’amendement. Le texte définitif sera voté ensuite.'):''}
   ${pol?`${row('Intensité',pct(factors[t.scale]*100,0))}${row('Prise d’effet',date(terms(s,t).start))}${row('Coût net initial',money(terms(s,t).net))}${row('Financement',funds[t.fund])}${row('Durée',terms(s,t).dur?terms(s,t).dur+' trim.':'Pérenne')}${t.clause?row('Clause','Maintien de l’emploi (+12 % coût)'):''}
   <p>${t.repeal?'Les versements et effets futurs prendront fin.':effectWords(pol,t)}</p>`:b.o?proposalDetails(b.o):row('Ajustement annuel',money([0,4,-5][t.frame]*s.m.gdp/500))}
   ${pol&&p.seats>0&&!change&&!b.amended&&!b.read&&!b.repeal?btn('openAmend',ic('file')+'Proposer un amendement','soft wide'):''}`,(change?'Amendement':b.read?'Seconde lecture':'Proposé par '+esc(tag(s,b.actor)))+' · '+s.agenda.length+' dossier(s) restant(s)','','voteRule')+
   panel(p.seats>0?'Votre consigne':'Séance parlementaire (0 siège)',p.seats>0
    ?actionsBar(btn('cast 0','Pour','green'),btn('cast 1','Contre','red'),btn('cast 2','Abstention'))+`<p class="muted">${esc(d.why)}. Voter ne coûte aucun point.</p>`
    :note('Votre mouvement compte 0 siège à l’Assemblée : vous ne pouvez pas voter en séance. Suivez le scrutin pour réagir dans la presse.')+btn('cast 2','Suivre le scrutin','primary wide'),'','','voteRule')),
   panel('Rapport de force',chamber(d,!!pol?.revision)+supportTable(d),p.seats>0?'Si votre groupe vote pour':'Projection des groupes siégeant','','hemicycle'))
 }
 if(s.phase==='résultat')return pairs(panel(esc(v.title),`<h2 class="${v.pass?'good':'bad'}">${v.pass?'Adopté':'Rejeté'}</h2><p>${esc(s.message)}</p>${btn('next',s.after==='vote'?'Revenir au texte':s.after==='signature'?'Passer à la présidence':s.agenda.length>1?'Scrutin suivant':'Résoudre le trimestre','primary wide')}`,date(s.t)),panel('Détail du vote',voteHistory(v),'','','voteRule'))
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
  return panel(esc(s.parties[s.president].leader)+' remporte la présidence',bars(r.pct)+row('Participation',pct(r.turnout))+note('Mandat de vingt trimestres. La présidence peut demander une nouvelle lecture et saisir la Cour. Le budget reste au gouvernement.')+btn('next','Poursuivre','primary'),a.final?'Second tour':'Majorité absolue au premier tour')
 }
 if(s.phase==='bilan'){
  const r=s.result,i=s.me,m=s.m,arch=computeBilanArchetype(s)
  const avgPartnerTrust=s.parties.length>1?sum(s.parties.filter(q=>q.id!==i).map(q=>q.trust[i]??50))/(s.parties.length-1):50
  const bestReg=by(REGION_IDS,j=>r.regional[j][i]||0)[0]
  return stack(`<div class="banner"><div>${small('Résultats définitifs · « '+esc(arch.title)+' »')}<h2>${esc(s.parties[r.winner].name)} en tête</h2><p>${esc(p.name)} recueille ${pct(r.pct[i])} des voix et obtient <b>${p.seats} sièges</b> (${signed(p.seats-r.previous[i],0)}). ${p.seats>=51?'Vous détenez la majorité absolue.':p.seats>=5?'Vous formez un groupe parlementaire ; une coalition reste nécessaire pour gouverner.':p.seats>0?'Vous obtenez des élus non-inscrits (< 5 sièges).':'Sous le seuil national de 4 %, vous poursuivez l’action hors Assemblée.'}</p>${actionsBar(btn('next','Continuer en carrière','primary'),btn('openShare',ic('share')+'Carte de bilan & partage','paper'),btn('home','Menu principal','soft'))}</div></div>`+
  pairs(panel('Assemblée renouvelée',bars(r.pct,r.seats)+row('Participation (corps électoral)',pct(r.turnout))+regionTable(r)+note('Proportionnelle nationale. Seuil inclusif de 4 % des suffrages exprimés, attribution par D’Hondt. Les voix régionales sont agrégées en suffrages nationaux.'),'','','hemicycle'),
  panel('Bilan · « '+esc(arch.title)+' »',`
   <p class="muted">${esc(arch.sub)}</p>
   ${small('Faits mesurés sur la période')}
   ${row('Lois portées et adoptées',p.passed)}
   ${row('Engagements de campagne',p.promises.length?p.promises.filter(y=>y.done).length+' / '+p.promises.length:'Aucun annoncé')}
   ${goalSummary()}
   ${row('Variation dette / PIB',signed(debtPct(m)-debtPct(s.origin))+' pt')}
   ${row('Chômage',signed(m.unemployment-s.origin.unemployment)+' pt')}
   ${row('Institutions',fmt(m.institutions,0)+' / 100')}
   ${row('Confiance moyenne des autres partis',fmt(avgPartnerTrust,0)+' / 100')}
   ${small('Interprétations (facteurs multiples)')}
   <p>Votre meilleur territoire est <b>${REGION_DATA[bestReg].name}</b> (${pct(r.regional[bestReg][i]||0)}). Le dernier sondage vous créditait de ${pct(s.poll.pct[i])} : l’écart combine marge d’erreur (± ${fmt(diffSpec(s).pollErr)} pt), participation différentielle, usure gouvernementale et mobilisation locale.</p>
   ${btn('openShare',ic('download')+'Générer ma carte de bilan (PNG)','primary wide')}
  `,'','','indicators')))
 }
 const r=s.last.rec
 return stack(pairs(panel('Les faits marquants',s.summary.map(t=>'<p class="fact">'+esc(t)+'</p>').join('')+actionsBar(btn('next','Ouvrir le '+date(s.t+1),'primary wide'),btn('openShare',ic('share')+'Carte de bilan','soft wide')),date(s.t)),
 panel('Comptes du trimestre',accounts(r)+row('Écart au plan d’ouverture',signed(r.deficit-r.plan,2)+' Md C')+`<p class="muted">${esc(r.explain)}</p>`,'','','budget'))+
 pairs(
  panel('Effets certains (comptes & textes)',(r.certain||[]).map(t=>'<p class="fact">'+esc(t)+'</p>').join('')+execution(r)+r.notes.map(t=>'<p class="muted">'+esc(t)+'</p>').join(''),'Vérifiés dans les comptes et le journal officiel'),
  panel('Interprétations et facteurs multiples',(r.interpretations||r.causes||[]).map(t=>'<p>'+esc(t)+'</p>').join('')+row('Revenu réel travailleurs modestes',signed(s.m.variation[0])+' %')+row('Approbation du gouvernement',pct(s.m.approval)),'Lectures économiques et d’opinion · plusieurs causes agissent ensemble','','indicators')
 ))
}

function bars(values,seatsArr=null,snap=null){
 const list=snap||s.parties
 const pids=list.map((_,i)=>i)
 return '<div class="bars">'+by(pids,i=>values[i]||0).filter(i=>(values[i]||0)>.05||(seatsArr&&seatsArr[i]>0)).map(i=>{
  const p=list[i]
  return `<div><div class="line"><span>${dot(p)}${esc(p.name)}${p.orientation?` <em class="orient">(${esc(p.orientation)})</em>`:''}</span><strong>${pct(values[i]||0)}${seatsArr?' · '+seatsArr[i]+' s.':''}</strong></div><div class="track"><i style="width:${limit(values[i]||0,0,100)}%;--c:${esc(p.color)}"></i></div></div>`
 }).join('')+'</div>'
}
function regionTable(r){
 return '<details><summary>Votre score par région</summary>'+REGION_DATA.map((reg,i)=>row(reg.name,pct(r.regional[i][s.me]||0))).join('')+'</details>'
}
function spark(key){
 const vs=s.history.map(t=>key==='pct'?(t.pct[s.me]??0):t[key])
 if(vs.length<2)return '<p class="muted">Première vague de la législature</p>'
 const low=Math.min(...vs)-.5,high=Math.max(...vs)+.5
 const line=vs.map((v,i)=>[i*300/(vs.length-1),57-53*(v-low)/(high-low)].join(',')).join(' ')
 return `<svg class="trend" viewBox="0 0 300 60" aria-label="Évolution"><path fill="#407dbe12" d="M0 60 L${line} L300 60z"/><polyline fill="none" stroke="#2965a4" stroke-width="2.5" points="${line}"/></svg>
 <details><summary>${date(s.history[0].t)} – ${date(s.t)}</summary>${vs.map((v,j)=>row(date(s.history[j].t),pct(v))).join('')}</details>`
}
function accounts(r,d=1){
 return row('Recettes',money(r.revenue*d))+row('Dépenses primaires',money(r.primary*d))+row('Intérêts',money(r.interest*d))+row('Dépenses totales',money(r.total*d))+row('Déficit (− si excédent)',money(r.deficit*d))+(d===1&&r.start!==undefined?row('Dette d’ouverture',money(r.start))+row('Dette de clôture',money(r.end)):'')
}
function execution(r){
 return r.lines.map(l=>row(policies[l.id].title+(l.clause?' (clause emploi)':'')+(l.building?' · chantier':''),money(l.net))).join('')||'<p class="muted">Aucune mesure nouvelle en exécution.</p>'
}

function cabinet(){
 const g=s.gov,r=forecast(s),y=annualPlan(s),last=s.accounts.at(-1),due=s.phase==='action'&&g&&s.budgetYear<Math.floor(s.t/4)||s.phase==='action'&&g&&s.provisional
 const t=tabs(['Coalition','Budget','Lois et projets'])
 if(sub===2)return t+panel('Projets et lois',projectList()+note('Capacité de chantier · '+capacity(s)+' unités par trimestre. Les anciens chantiers passent en premier. Les autres sont décalés sans facturation.'),'','','budget')
 if(sub===1){
  const f=s.m.gdp/500
  return t+pairs(stack(panel('Exercice '+(2027+Math.floor(s.t/4)),(s.provisional?note('Budget rejeté. Trois douzièmes des crédits précédents et aucun financement nouveau.',true):'')+
  row('Orientation',frames[s.frame])+row('Taux moyen de la dette',pct(s.m.coupon,2))+row('Ajustement des crédits',money(r.adjust*4))+
  (due?`<h3>Budget à voter</h3><p>Le texte est inscrit d’office. Une hausse soutient les services. Une coupe les fragilise et réduit le déficit.</p>${g.pm===s.me?frames.map((x,j)=>btn('budget '+j,x+' · '+signed([0,4,-5][j]*f)+' Md C / an',(s.budget?.frame??g.frame)===j?'primary wide':'soft wide')).join(''):''}${row('Proposé',frames[s.budget?.frame??g.frame])}`:'<p>Les autorisations sont reconduites jusqu’au prochain exercice ou au prochain vote.</p>'),'','','budget')+
  panel('Exercice · réalisé et prévision',accounts(y)+`<details><summary>Détail des recettes</summary>${y.sources.map((v,j)=>row(incomeLabels[j],money(v))).join('')}${row('Mesures fiscales',money(y.tax))}</details>
  <details><summary>Crédits primaires</summary>${y.uses.map((v,j)=>row(outLabels[j],money(v))).join('')}${row('Mesures et arbitrages',money(y.adjust+y.spend))}</details>`,y.known+' trim. réalisés · reste à bases constantes')),
  stack(panel('Comptes trimestriels',accounts(last||r)+(last?execution(last):''),last?'Réalisé · '+date(last.t):'Prévision d’ouverture')+
  panel('Historique annuel',annual()+note('Le déficit augmente la dette. Les intérêts portent sur le stock d’ouverture. Environ 1/24 de la dette est refinancé chaque trimestre.'))))
 }
 return t+deadlinesTimeline(s)+pairs(stack(panel(g?'Gouvernement en fonction':'Affaires courantes',g?`${g.jobs.map((j,i)=>row(ministries[i],partyName(j,true))).join('')}
 ${row('Soutiens extérieurs',g.outside.map(i=>partyName(i,true)).join(' ')||'Aucun')+row('Voix de confiance',seats(s,allies(g))+' / 100')}
 ${s.phase==='action'&&allies(g).includes(s.me)?btn('leave','Quitter l’accord','red wide'):''}`:'<p>Les réformes structurelles sont suspendues. Les urgences nécessitent un financement par redéploiement.</p>'+(s.phase==='formation'?btn('deal','Négocier','primary'):''),'','','coalition')+
 panel('Présidence',row(esc(s.parties[s.president].leader),partyName(s.president,true))+row('Élection',date(s.pres-1))+(s.president===s.me&&canDissolve(s)?btn('dissolve','Dissoudre l’Assemblée','red'):''))),
 stack(panel('Programme commun',g?g.pledges.map(q=>row(policies[q.id].title,q.status==='ouvert'?date(q.due):q.status)).join('')+note('Les échéances non tenues coûtent 13 points de confiance. Deux ruptures peuvent provoquer un retrait.'):note('À définir après investiture.'),'','','coalition')+
 panel('Contrôle parlementaire',(s.phase==='action'?pa('inspect','Commission de contrôle',1,'soft wide',you().checked?'Déjà réunie.':you().seats<(s.laws.some(l=>l.id==='controle')?5:10)?'Seuil de sièges non atteint.':''):'')+`<p>Seuil de 10 sièges, réduit à 5 avec la révision du droit de contrôle. Une motion constructive exige un successeur et 51 voix.</p>${g&&!inPower(s)&&s.phase==='action'?pa('motion','Proposer une censure',1,'primary wide',you().censure?'Motion déjà déposée.':!you().seats?'Aucun élu (0 siège).':''):''}`,'','','hemicycle')))
}
function annual(){
 const years=[...new Set(s.accounts.map(a=>Math.floor(a.t/4)))]
 return years.reverse().map(y=>{
  const a=s.accounts.filter(v=>Math.floor(v.t/4)===y)
  return row((2027+y)+' · '+a.length+' trim.',money(sum(a.map(v=>v.deficit)))+' de déficit')
 }).join('')||'Aucun trimestre réalisé.'
}
function projectList(){
 return [...s.pending,...s.laws].map(b=>{
  const p=policies[b.id]
  return `<div class="project"><strong>${esc(billTitle(b))}</strong><small>${s.pending.includes(b)?'En attente · '+date(b.start):b.work<p.lag?'Travaux · '+b.work+' / '+p.lag+' trim. · '+p.admin+' unités':'En service'} · ${b.dur?b.dur-b.age+' trim. restants':'Pérenne'}</small>
  <div class="track"><i style="width:${s.pending.includes(b)?0:p.lag?100*b.work/p.lag:100}%;--c:#217766"></i></div>${row('Coût net cumulé',money(b.paid))}${actionsBar(btn('law '+b.id,'Consulter'),p.zones.length<6?btn('showZones '+b.id,ic('map')+'Zones','soft'):'')}</div>`
 }).join('')||'<p class="muted">Aucune loi ou opération en cours.</p>'
}

// La carte géopolitique interactive d'Astrée et de ses 4 voisins est centralisée dans src/atlas.js (mapView, MAP_LAYERS, neighborInspectorHtml).

function country(){
 const m=s.m,d=s.demo||initDemo(),t=tabs(['Économie','Population & Migration','Atlas & Régions','Voisins (4)'])
 if(!sub)return t+pairs(stack(panel('Activité',row('PIB nominal annualisé',money(m.gdp))+row('PIB réel annualisé',money(m.real))+row('Croissance réelle',pct(m.growth))+row('Inflation',pct(m.inflation))+spark('gap')+row('Taux directeur',pct(m.rate,2))+row('Chômage (actifs)',pct(m.unemployment))+spark('u'),'Glissement annuel des prix et du PIB réel','','indicators')+
 panel('Comptes publics',row('Dette',money(m.debt))+row('Ratio dette / PIB',pct(debtPct(m)))+spark('debt')+btn('page gov 1','Ouvrir le budget','primary'),'','','budget')),
 stack(panel('Conditions de vie',[['services','Services publics'],['housing','Logement'],['energy','Capacité énergétique'],['confidence','Confiance économique'],['skills','Qualifications'],['productivity','Productivité'],['tension','Tension sociale'],['institutions','Confiance institutionnelle'],['liberty','Libertés publiques']].map(([key,k])=>`${row(k,fmt(m[key],0)+' / 100')}<div class="track"><i style="width:${m[key]}%;--c:${key==='tension'?'#9b3b4b':'#396b91'}"></i></div>`).join(''))+panel('Investissements et chantiers',projectList())))

 if(sub===1){
  const pop=people(s)
  const migPolicies=Object.values(policies).filter(p=>p.area===12)
  return t+pairs(
   stack(
    panel('Démographie consolidée',`
     ${row('Résidents totaux',fmt(d.residents/1e6,2)+' millions')}
     ${row('Population active ('+fmt(d.activeShare*100)+' %)',fmt(d.residents*d.activeShare/1e6,2)+' millions')}
     ${row('Personnes ayant le droit de vote',fmt(d.voters/1e6,2)+' millions')}
     ${row('Résidents sans droit de vote (titres temp., études, asile)',fmt(d.nonVoters/1e6,2)+' millions')}
     ${note('Les trois ensembles sont distingués dans tous les calculs : le chômage porte sur la population active ; les scrutins et la participation portent sur le corps électoral. Aucune origine n’est associée à une opinion.')}
    `,'Distinction résidents / actifs / électeurs','','migration')+
    panel('Revenus disponibles par statut',groups.map((g,i)=>row(g+' · '+fmt(sum(pop.filter(a=>a.k===i).map(a=>a.mass))/1e6,2)+' M',fmt(m.incomes[i],0)+' C / mois · '+signed(m.variation[i])+' % réel')).join(''),'Variation réelle sur le trimestre')
   ),
   stack(
    panel('Politique migratoire et accueil',`
     ${row('Solde migratoire du dernier trimestre',signed(d.netMigrationQuarter,0)+' personnes')}
     ${row('Visas travail / métiers en tension',fmt(d.flows.work,0)+' / trim.')}
     ${row('Visas études et recherche',fmt(d.flows.study,0)+' / trim.')}
     ${row('Demandes d’asile enregistrées',fmt(d.flows.asylum,0)+' / trim.')}
     ${row('Délai moyen d’instruction asile',fmt(d.asylumDelayMonths)+' mois')}
     ${row('Indice d’intégration & emploi',fmt(d.integrationIndex,0)+' / 100')}
     ${row('Contrôle des frontières',fmt(d.borderControl,0)+' / 100')}
     <details><summary>Répartition territoriale de l’accueil (%)</summary>${REGION_DATA.map((r,j)=>row(r.name,pct(d.receptionSpread[j]))).join('')}</details>
     <div class="eyebrow" style="margin-top:14px">Mesures migratoires jouables (6)</div>
     <div class="btns">${migPolicies.map(p=>btn('law '+p.id,esc(p.title),'soft')).join('')}</div>
    `,'Travail, études, asile, frontières, intégration & répartition','','migration')
   )
  )
 }

 if(sub===3){
  // Quatre voisins fictifs discrets (uniquement nom, pop, PIB, parti au pouvoir, orientation, relations)
  return t+panel('Quatre voisins d’Astrée',`
   <p class="muted">Seuls les événements ayant un effet concret sur le commerce, l’énergie, les frontières ou l’accueil en Astrée interviennent dans la partie.</p>
   ${s.terr?.neighborEvent?note('<b>Actualité frontalière ('+date(s.terr.neighborEvent.t)+') :</b> '+esc(s.terr.neighborEvent.title)+' — '+esc(s.terr.neighborEvent.text)):''}
   <div class="cards twoCards">${NEIGHBORS.map(nb=>`<section class="panel neighborCard">
    ${small(nb.status)}
    <h3>${esc(nb.name)}</h3>
    ${row('Population',fmt(nb.pop)+' millions')}
    ${row('PIB indicatif',fmt(nb.gdp,0)+' Md C')}
    ${row('Parti au pouvoir',esc(nb.party)+' ('+esc(nb.orientation)+')')}
    <p class="muted">${esc(nb.relation)}</p>
    ${btn('pickNeighbor '+nb.id,ic('map')+'Voir sur l’atlas','soft wide')}
   </section>`).join('')}</div>
  `,'Relations extérieures sobres','','neighbors')
 }

 // sub === 2 : Atlas géopolitique interactif (Astrée + 4 voisins) & Tiroir d'inspection
 const j=activeGroup,r=REGION_DATA[j],st=regionStats(s,j),regMem=s.terr?.regions?.[j]
 const useElec=mapMode==='election'&&s.lastElection
 const viewData=useElec?s.lastElection:s.poll
 const viewSnap=useElec?s.lastElection.partySnap:s.parties
 const br=s.terr?.breval
 const hlPolicy=mapHighlightLaw?policies[mapHighlightLaw]:null
 const regionListHtml=`<div class="regList">${REGION_DATA.map((rg,idx)=>{
  const rs=regionStats(s,idx),sc=viewData.regional[idx]||[],top=by(sc.map((_,k)=>k),k=>sc[k]||0)[0]??0
  const tp=viewSnap[top]
  return btn('region '+idx,`<span><b>${esc(rg.name)}</b> <small>${esc(rg.cities[0].name)} · Chôm. ${pct(rs.unemployment)} · Soins ${rs.care}/100</small></span><strong>${tp?esc(tp.tag)+' '+fmt(sc[top]||0)+' %':''}</strong>`,'pick '+(!atlasNeighbor&&idx===activeGroup?'chosen':''))
 }).join('')}<div class="eyebrow" style="margin-top:8px">Pays voisins (4)</div>${NEIGHBORS.map(nb=>btn('pickNeighbor '+nb.id,`<span><b>${esc(nb.name)}</b> <small>${esc(nb.party)} · ${esc(nb.status)}</small></span><strong>${fmt(nb.pop)} M</strong>`,'pick '+(atlasNeighbor===nb.id?'chosen':''))).join('')}</div>`

 const inspector=atlasNeighbor?neighborInspectorHtml(atlasNeighbor):panel(r.name,`
    <p>${esc(r.summary)}</p>
    <p class="muted"><b>Villes :</b> ${r.cities.map(c=>esc(c.name)+' ('+esc(c.role)+')').join(' · ')}<br><b>Infrastructures :</b> ${esc(r.infra)}</p>
    ${regMem?.alert?note(`<b>Alerte locale · ${esc(regMem.alert.city)} :</b> ${esc(regMem.alert.title)}<br>${esc(regMem.alert.detail)}`,true):''}
    ${j===1&&br&&br.stage>=1?`<div class="brevalBox">
     <div class="partyHero">${portraitSvg('fig_ferronord',{size:48,accent:'#b84055',label:'Marc Verneuil · FerroNord'})}<div><strong>Dossier FerroNord · Aciéries de Bréval</strong><small>Dir. Marc Verneuil · Bassin du Nord</small></div></div>
     <p>${br.resolved?(br.outcome==='saved_all'?'2 lignes maintenues · 1 450 emplois sauvés.':br.outcome==='partial'?'1 ligne sauvée (850 postes) · 600 suppressions accompagnées.':'2 lignes fermées · 1 450 licenciements effectifs.'):`<b>${br.threatened} emplois menacés</b> (aucun licenciement effectif à ce stade) · décision industrielle au ${date(br.resolveAt)}.`}</p>
     ${!br.resolved&&br.stance===null&&s.phase==='action'?btn('openBreval','Arbitrer le dossier de Bréval (1 PA)','primary wide'):''}
     <details><summary>Chronologie de Bréval (${br.timeline.length})</summary>${br.timeline.map(x=>`<p class="muted">${date(x.t)} · ${esc(x.text)}</p>`).join('')}</details>
    </div>`:''}
    <div class="kpiGrid smallKpi">
     <div class="kpiTile"><span>Population</span><strong>${fmt(st.population/1e6,2)} M</strong></div>
     <div class="kpiTile"><span>Chômage</span><strong>${pct(st.unemployment)}</strong></div>
     <div class="kpiTile"><span>Revenu moy.</span><strong>${fmt(st.income,0)} C</strong></div>
     <div class="kpiTile"><span>Pauvreté</span><strong>${pct(st.poverty)}</strong></div>
     <div class="kpiTile"><span>Accès soins</span><strong>${st.care}/100</strong></div>
     <div class="kpiTile"><span>Logement</span><strong>${st.housingTension}/100</strong></div>
     <div class="kpiTile"><span>Mobilisation</span><strong>${st.mobilization}/100</strong></div>
     <div class="kpiTile"><span>Environnement</span><strong>${st.envScore}/100</strong></div>
    </div>
    ${st.companies.length?`<h3>Entreprise et site majeur</h3>${st.companies.map(c=>`<div class="companyCard">
     <div class="line"><b>${esc(c.name)}</b>${chip(c.status,c.status==='reprise'||c.status==='expansion'?'yes':c.status==='alerte'||c.status==='fermeture'?'no':'')}</div>
     <small>${esc(c.city)} · ${esc(c.sector)} · Dir. ${esc(c.ceo)} · ${fmt(c.jobs,0)} emplois (+ ${fmt(c.subcontractors,0)} sous-traitants)</small>
     <p>${esc(c.note)}</p>
    </div>`).join('')}`:''}
    <h3>${useElec?'Résultats archivés ('+s.lastElection.date+')':'Intentions de vote ('+date(s.t)+')'}</h3>
    ${row('Participation régionale',pct(viewData.regionalTurnout?.[j]??viewData.turnout))}
    ${bars(viewData.regional[j]||[],null,viewSnap)}
    ${st.activeProjects.length?`<h3>Projets actifs dans la région</h3>${st.activeProjects.map(b=>row(policies[b.id].title,b.work<policies[b.id].lag?'Travaux':'En service')).join('')}`:''}
    ${regMem?.history?.length?`<details><summary>Mémoire du territoire (${regMem.history.length})</summary>${regMem.history.map(h=>row(date(h.t),esc(h.text))).join('')}</details>`:''}
    ${s.phase==='action'?actionsBar(
     pa('campaign '+j,'Meeting · 1,8 M C',1,'primary',campaignError(1.8)),
     pa('recruit '+j,'Recruter · 0,6 M C',1,'soft',campaignError(.6))
    ):''}
   `,'Tiroir d’inspection · '+r.weight+' % de la population')

 return t+pairs(
  stack(
   panel('Atlas d’Astrée & voisins',`
    <div class="mapToolbar">
     <div class="segSwitch" role="group" aria-label="Affichage atlas ou liste">
      ${btn('mapDisplay map',ic('map',16)+'Atlas',mapDisplayMode==='map'?'primary':'soft')}
      ${btn('mapDisplay list',ic('list',16)+'Liste (6 rég. + 4 voisins)',mapDisplayMode==='list'?'primary':'soft')}
     </div>
     <div class="btns mapDates">
      ${btn('mapMode poll','Intentions ('+date(s.t)+')',mapMode==='poll'?'primary':'soft')}
      ${btn('mapMode election',s.lastElection?'Élections ('+s.lastElection.date+')':'Élections (non archivées)',mapMode==='election'?'primary':'soft')}
     </div>
     ${mapMode==='election'&&!s.lastElection?note('Aucun scrutin régional n’est encore archivé : les sièges de départ sont hérités au niveau national. Les résultats régionaux seront archivés dès les prochaines législatives ('+date(s.leg-1)+').'):''}
     ${hlPolicy?`<div class="hlBanner"><span>Zones d’effet : <b>${esc(hlPolicy.title)}</b> (${hlPolicy.zones.map(z=>REGION_DATA[z].short).join(', ')})</span>${btn('clearZones','Effacer','text')}</div>`:''}
    </div>
    <div class="chipRow chipRail">${MAP_LAYERS.map(l=>btn('mapLayer '+l.id,l.label,'chipBtn '+(mapLayer===l.id?'on':''))).join('')}</div>
    <p class="muted mapLegendNote">Couche : <b>${MAP_LAYERS.find(l=>l.id===mapLayer)?.label}</b> (${MAP_LAYERS.find(l=>l.id===mapLayer)?.unit}) · ${useElec?'Scrutin '+s.lastElection.date:'Sondage '+date(s.t)}</p>
    ${mapDisplayMode==='list'?regionListHtml:mapView()+`<details class="deskRegList"><summary>Liste accessible des six régions et quatre voisins</summary>${regionListHtml}</details>`}
   `,'Atlas éditorial interactif · zoom & pan','','map')
  ),
  stack(inspector)
 )
}

function goalSummary(){
 const p=you()
 return p.goals.map(j=>row(areas[j],p.wins?.includes(j)?'Loi adoptée':'À obtenir')).join('')+(s.config.personal?row('Objectif personnel',personal(s)?'Atteint':'Non atteint'):'')
}
function campaignError(cost){return you().money<cost?'Fonds insuffisants.':you().spent+cost>6?'Plafond trimestriel (6 M C) atteint.':''}

function figuresBoardView(){
 ensureV3(s)
 const a=s.phase==='action',figs=allFigures(s)
 const shown=figs.filter(f=>!f.isMe&&(figureFilter==='all'||f.circle===figureFilter))
 const alliesRing=shown.filter(f=>f.trust>=65)
 const pivotRing=shown.filter(f=>f.trust>=45&&f.trust<65)
 const rivalRing=shown.filter(f=>f.trust<45)

 // Vue « Cercle d'influence » (radar SVG concentrique + anneaux cliquables sans chevauchement)
 const renderRingNodes=(arr,r,offset)=>{
  if(!arr.length)return ''
  return arr.map((f,idx)=>{
   const ang=-Math.PI/2+offset+(2*Math.PI*idx)/arr.length
   const x=260+r*Math.cos(ang),y=210+r*Math.sin(ang)
   const act=f.isParty?'relDetails '+f.partyId:'openFigure '+f.id
   const shortName=f.name.split(' ').slice(-1)[0]
   return `<g class="ringNode" data-a="${act}" tabindex="0" role="button" aria-label="${esc(f.name)} · Confiance ${f.trust}/100">
    <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="19" fill="#fffdf7" stroke="${f.color}" stroke-width="3"/>
    <text x="${x.toFixed(1)}" y="${(y+4).toFixed(1)}" text-anchor="middle" fill="#10283f" font-size="10.5" font-weight="700">${esc(f.name.split(' ').map(w=>w[0]).join('').slice(0,2))}</text>
    <text x="${x.toFixed(1)}" y="${(y+30).toFixed(1)}" text-anchor="middle" fill="#233b54" font-size="9.5" font-weight="700" paint-order="stroke" stroke="#fffdf8" stroke-width="3">${esc(shortName)} (${f.trust})</text>
   </g>`
  }).join('')
 }

 const circleHtml=`<div class="circleLayout">
  <div class="circleSvgWrap">
   <svg viewBox="0 0 520 420" class="circleSvg" role="img" aria-label="Cercle d’influence des personnalités d’Astrée">
    <circle cx="260" cy="210" r="174" fill="#fdf5f6" stroke="#e4c5cb" stroke-dasharray="4 4"/>
    <circle cx="260" cy="210" r="122" fill="#fdfaf0" stroke="#e3d2ab" stroke-dasharray="4 4"/>
    <circle cx="260" cy="210" r="70" fill="#edf7f2" stroke="#b6dccb"/>
    <circle cx="260" cy="210" r="27" fill="#10283f" stroke="#e8c384" stroke-width="2.5"/>
    <text x="260" y="214" text-anchor="middle" fill="#f3d396" font-size="11" font-weight="700">${esc(you().tag)}</text>
    ${renderRingNodes(alliesRing.slice(0,6),70,.52)}
    ${renderRingNodes(pivotRing.slice(0,8),122,.26)}
    ${renderRingNodes(rivalRing.slice(0,8),174,.14)}
   </svg>
   <div class="hemiVoteLegend"><span><i style="background:#146653"></i>Proches ≥ 65</span><span><i style="background:#c58921"></i>Pivots 45–64</span><span><i style="background:#a63246"></i>Distants &lt; 45</span></div>
  </div>
  <div class="ringGroups">
   <div class="ringBox isPro"><b>Cercle proche · Confiance ≥ 65 (${alliesRing.length})</b><div class="btns">${alliesRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun allié solide dans ce filtre.</small>'}</div></div>
   <div class="ringBox isMid"><b>Cercle pivot · 45–64 (${pivotRing.length})</b><div class="btns">${pivotRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun pivot dans ce filtre.</small>'}</div></div>
   <div class="ringBox isFar"><b>Cercle distant · &lt; 45 (${rivalRing.length})</b><div class="btns">${rivalRing.map(f=>btn(f.isParty?'relDetails '+f.partyId:'openFigure '+f.id,esc(f.name)+' · '+f.trust,'soft')).join('')||'<small>Aucun rival dans ce filtre.</small>'}</div></div>
  </div>
 </div>`

 const gridHtml=`<div class="cards">${shown.map(f=>{
  const tone=f.trust>=65?'green':f.trust>=45?'amber':'red'
  const act=f.isParty?'relDetails '+f.partyId:'openFigure '+f.id
  return `<section class="panel figureCard">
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
     <div class="eyebrow">Niveau ${env.level} / 5</div>
     <h3 style="margin:0">${esc(env.title)}</h3>
     <small>Surnom de presse : <b>« ${esc(tn.nickname)} »</b> · Score d’envergure : ${env.score} pts</small>
    </div></div>
    <p>${esc(env.sub)}</p>
    <div class="track" style="height:10px;margin:10px 0"><i style="width:${env.progress}%;--c:${env.badge}"></i></div>
    <small class="muted">${env.next?`Prochain palier : ${env.next.title} (${env.next.minScore} pts requis)`:'Palier maximal atteint : Figure historique de la République d’Astrée.'}</small>
    <div class="envLadder">${ENVERGURES.map(lv=>`<div class="envStep ${env.level>=lv.level?'reached':''} ${env.level===lv.level?'current':''}">
     <span class="envNum" style="background:${env.level>=lv.level?lv.badge:'#cbd4dc'}">${lv.level}</span>
     <div><b>${esc(lv.title)}</b><small>${esc(lv.sub)}</small></div>
    </div>`).join('')}</div>
    ${btn('openShare',ic('download')+'Générer ma carte de bilan (PNG)','primary wide')}
   `,'5 niveaux d’envergure · adapte le bandeau du Bureau')
  ),
  stack(
   panel('Jalons & Médailles de carrière ('+unlocked.length+' / '+MEDALS.length+')',`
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

function partyView(){
 const p=you(),a=s.phase==='action',t=tabs(['Programme & Profil','Campagne','Personnalités (22)','Studio Médias & L’Agora','Sondages','Ascension & Jalons'])

 if(sub===5)return t+ascensionView()
 if(sub===4)return t+pairs(panel('Intentions de vote',bars(s.poll.pct)+row('Participation estimée (corps électoral)',pct(s.poll.turnout))+note('Parmi les suffrages exprimés, hors abstention. Incertitude indicative de ± '+fmt(diffSpec(s).pollErr)+' points ('+DIFFS[diffKey(s.diff)].name+'), sans garantie du résultat.'),date(s.t),'','indicators'),stack(panel('Votre trajectoire',spark('pct')+regionTable(s.poll))+panel('Débat public',climateDisplay())))

 if(sub===3)return t+pressStudioView()

 if(sub===2)return t+figuresBoardView()

 if(sub===1){
  return t+pairs(
   stack(
    panel(p.seats===0?'Développement hors Assemblée (0 siège)':'Campagne de terrain',`
     ${row('Solde partisan',fmt(p.money,2)+' M C')}
     ${row('Dépensé ce trimestre (plafond 6 M C)',fmt(p.spent)+' / 6 M C')}
     ${row('Adhérents estimés',fmt(p.supporters||1200,0))}
     ${p.seats===0?note('Sans député, recrutez, lancez des pétitions et tenez des réunions dans vos régions clés pour dépasser le seuil national de 4 %.'):''}
     ${REGION_DATA.map((r,j)=>`<div class="regCampRow">
      <div class="line"><span><b>${esc(r.name)}</b> <small>Implantation ${fmt(p.local[j]||0)}</small></span><strong>${pct(s.poll.regional[j][s.me]||0)}</strong></div>
      ${a?actionsBar(pa('recruit '+j,'Recruter · 0,6 M C',1,'soft',campaignError(.6)),pa('campaign '+j,'Meeting · 1,8 M C',1,'soft',campaignError(1.8)),pa('petition '+j,'Pétition · 0 M C',1,'soft')):''}
     </div>`).join('')}
    `)
   ),
   stack(
    panel('Critiquer un vote',s.votes.filter(v=>v.code!==undefined&&v.pass&&v.author!==s.me&&s.t-v.t<=4&&!p.attacks?.includes(v.code)).slice(0,3).map(v=>row(esc(v.title),v.yes+' pour')+(a?pa('critique '+v.code,'Contester · 0,65 M C',1,'soft wide',campaignError(.65)):'')).join('')||'<p class="muted">Pas de vote récent à contester.</p>','Une critique divise les alliés')+
    panel('Débat national',`<p>Le public compare vos déclarations à la croissance, aux prix, aux retards et aux tensions observées.</p>
     ${row('Croissance',pct(s.m.growth))+row('Inflation',pct(s.m.inflation))+row('Tension',fmt(s.m.tension,0)+' / 100')}
     ${a?['Défendre le bilan économique','Dénoncer les prix ou les retards','Appeler au compromis social'].map((l,i)=>pa('debate '+i,l,1,'soft wide',p.debated?'Débat déjà tenu.':campaignError(.8))).join(''):''}`,'Participation · 0,8 M C')+
    panel('Vos engagements électoraux',p.promises.length?p.promises.map(q=>row(policies[q.id].title,q.done?'Tenu':'En attente')).join(''):note('Annoncez trois lois à obtenir avant les législatives. Un engagement manqué coûte 3 points de crédibilité.')+(a?pa('program','Choisir le programme',1,'primary wide'):''))
   )
  )
 }

 // sub === 0 : Atelier du Programme & Profil vivant (slogan, 3 piliers, diagnostic en direct, origine, 4 traits, surnom)
 return t+programWorkshopView()
}

function positions(p,showImage=false){
 return p.x.map((v,i)=>{
  const lbl=axisLabel(i,v)
  const imgLbl=showImage&&p.image?axisLabel(i,p.image[i]):''
  const diffImg=showImage&&p.image&&Math.abs(p.image[i]-v)>=.5
  return `<div class="line"><span>${axes[i].join(' / ')} ${infoBtn(`axis-${i}-${limit(Math.round(v),-3,3)+3}`,'Détail '+lbl)}</span><strong>${esc(lbl)}${diffImg?`<small class="muted">Image : ${esc(imgLbl)}</small>`:''}</strong></div>`
 }).join('')
}
function newsList(items){
 return items.map(n=>`<article>${small(date(n.t)+' · '+n.type)}<h3>${esc(n.title)}</h3><p>${esc(n.body)}</p></article>`).join('')||'Aucune publication.'
}
function journal(){
 const ls=['Tout','accord','loi','vote','élection','société','parti','pays']
 const fp=frontPageHeadline(s)
 const frontPage=!sub?`<div class="frontPage">
  <div class="fpMasthead"><span>RÉPUBLIQUE D’ASTRÉE · ÉDITION DU ${date(s.t).toUpperCase()}</span><span>N° ${s.t+101}</span></div>
  <div class="fpGrid">
   <div class="fpMain">
    ${small(fp.kicker)}
    <h2>${esc(fp.title)}</h2>
    <p class="fpLead">${esc(fp.lead)}</p>
    <div class="fpByline">${portraitSvg('fig_courrier',{size:38,accent:'#9c6d27',label:'Élodie Chassagne'})}<span><b>Élodie Chassagne</b> · Rédactrice en chef</span></div>
   </div>
   <div class="fpSide">
    ${themeVignetteSvg(fp.theme,220,136)}
    <div class="fpBriefs"><div class="eyebrow">En bref ce trimestre</div>${fp.subNews.map(n=>`<p><b>${esc(n.title)}</b> — ${esc(n.body.slice(0,95))}${n.body.length>95?'…':''}</p>`).join('')}</div>
   </div>
  </div>
 </div>`:''
 return tabs(['Tout','Accords','Textes','Votes','Élections','Société','Partis','Pays'])+`<section class="gazette"><h1>Le Courrier d’Astrée</h1>${frontPage}${newsList(s.news.filter(n=>!sub||n.type===ls[sub]))}</section>`
}
function climateDisplay(){
 return '<p>La conjoncture et les débats de société déplacent les attentes des électeurs. Chaque groupe conserve aussi ses préférences.</p>'+s.climate.map((v,j)=>row(axes[j].join(' / '),Math.abs(v)<.45?'Partagé':(Math.abs(v)>1.65?'Fort · ':'')+axes[j][v>0?1:0])).join('')
}
