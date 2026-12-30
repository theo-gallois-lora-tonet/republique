// V4 Chantier 6 : Le « Livre d'Histoire d'Astrée » — biographie encyclopédique, chronologie, carte bilan & épitaphe des historiens.

function computeHistoriansEpitaph(s){
 ensureV3(s);ensureV4(s)
 const p=s.parties[s.me],m=s.m
 const startSeats=s.initialSeats??s.initial[s.me]??0
 const delta=p.seats-startSeats
 const leaks=(s.v4.pacts||[]).filter(x=>x.leaked).length+(s.v4.scandalHistory||[]).filter(x=>x.leaked).length
 const keptPledges=(inPower(s)?(s.gov?.pledges||[]).filter(q=>q.status==='tenu').length:0)+(p.promises||[]).filter(q=>q.done).length
 if(s.president===s.me&&p.passed>=3){
  return `« Figure tutélaire de la décennie, ${p.leader} aura durablement imprimé sa marque sur les institutions d’Astrée, conjuguant autorité présidentielle et réformes structurelles. »`
 }
 if(startSeats===0&&p.seats>=1){
  return `« Parti de rien hors de l’Assemblée, ${p.leader} a bousculé l’échiquier politique d’Astrée en transformant un mouvement local en force parlementaire reconnue. »`
 }
 if(leaks>=1){
  return `« Stratège habile mais rattrapé par les coulisses du pouvoir, ${p.leader} laisse le souvenir d’un mandat où l’efficacité tactique s’est heurtée à l’exigence de transparence. »`
 }
 if(s.terr?.breval?.outcome==='saved_all'){
  return `« L’histoire retiendra avant tout le sauvetage des aciéries de Bréval : un moment charnière où ${p.leader} sut lier politique industrielle, vote parlementaire et défense de l’emploi. »`
 }
 if(debtPct(m)<=82&&m.inflation<=3.6){
  return `« Gestionnaire rigoureux dans une période incertaine, ${p.leader} aura préservé la solvabilité d’Astrée et stabilisé les prix, au risque parfois de frustrer les attentes immédiates. »`
 }
 if(p.passed>=3||keptPledges>=2){
  return `« Réformateur méthodique, ${p.leader} a su transformer ses engagements en lois promulguées, laissant un héritage législatif tangible malgré une Assemblée fragmentée. »`
 }
 if(delta>=5){
  return `« Bâtisseur d’une dynamique électorale nette (${signed(delta,0)} sièges), ${p.leader} a redessiné durablement les équilibres partisans d’Astrée. »`
 }
 return `« Au cœur des arbitrages d’une République plurielle, ${p.leader} aura incarné la voix de ${p.name}, entre compromis institutionnels et fidélité à son cap. »`
}

function legacyMapSvg(s){
 const src=s.lastElection||s.poll
 const regs=ATLAS_REGIONS.map(ar=>{
  const j=ar.id,pctMe=src.regional[j]?.[s.me]||0
  const fill=`color-mix(in srgb, ${s.parties[s.me].color} ${Math.round(limit(pctMe*3.2,14,88))}%, #efe8da)`
  const [lx,ly]=ar.label
  return `<g><path d="${ar.path}" fill="${fill}" stroke="#1b2d3e" stroke-width="2.2"/>
   <rect x="${lx-52}" y="${ly-14}" width="104" height="29" rx="5" fill="#13263ae0"/>
   <text x="${lx}" y="${ly-1}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">${esc(REGION_DATA[j].short)}</text>
   <text x="${lx}" y="${ly+11}" text-anchor="middle" fill="#e8c384" font-size="10.5" font-weight="700">${fmt(pctMe)}\u00a0%</text></g>`
 }).join('')
 return `<svg viewBox="220 95 750 535" class="legacyMapSvg" role="img" aria-label="Carte du bilan régional de ${esc(s.parties[s.me].name)}">
  <rect x="220" y="95" width="750" height="535" rx="10" fill="#efe8da"/>
  <path d="M220,455 C320,425 430,562 510,566 C600,562 660,502 720,505 C795,520 818,592 810,630 L220,630 Z" fill="#2c506f" opacity=".7"/>
  ${regs}
  <rect x="226" y="101" width="738" height="523" rx="8" fill="none" stroke="#b89143" stroke-width="2"/>
 </svg>`
}

function buildThreeScenes(s){
 ensureV3(s);ensureV4(s);if(typeof ensureV6==='function')ensureV6(s)
 const p=s.parties[s.me],passed=s.votes.filter(v=>v.author===s.me&&v.pass)
 const failed=s.votes.filter(v=>v.author===s.me&&!v.pass)
 const pets=s.v6?.petitions||[]
 const reg=typeof getCommitmentRegistry==='function'?getCommitmentRegistry(s):[]
 const startSeats=s.initialSeats??s.initial[s.me]??0

 // Scène 1 : Une réussite datée (valorise majorité, opposition ET mouvement à 0 siège)
 let success={t:s.t,kicker:'Une réussite',title:'Un ancrage préservé',text:`À la tête de ${p.name}, ${p.leader} a maintenu sa présence publique de ${date(s.start)} à ${date(s.t)} (${fmtInt(p.supporters)} adhérents).`}
 if(passed.length){
  const v=passed[0]
  success={t:v.t,kicker:'Une réussite parlementaire',title:`Adoption de « ${v.title} »`,text:`Le ${date(v.t)}, votre texte a rassemblé ${v.yes} voix pour (${v.no} contre${v.abstain?', '+v.abstain+' abst.':''}), inscrivant une marque durable dans la législation d’Astrée.`}
 }else if(s.terr?.breval?.outcome==='saved_all'){
  success={t:s.terr.breval.resolveAt,kicker:'Une victoire de terrain',title:'Les aciéries de Bréval maintenues',text:`Au ${date(s.terr.breval.resolveAt)}, les deux lignes de FerroNord ont été préservées dans le Bassin du Nord (1\u00a0450 emplois maintenus).`}
 }else if(startSeats===0&&p.seats>0){
  success={t:s.t,kicker:'Une percée électorale',title:`Entrée à l’Assemblée (${p.seats} siège${p.seats>1?'s':''})`,text:`Parti hors Assemblée, ${p.name} a franchi le seuil national de 4\u00a0% et fait élire ${p.seats} député${p.seats>1?'s':''}.`}
 }else if(pets.some(x=>x.delivered)){
  const pt=pets.find(x=>x.delivered)
  success={t:pt.createdT,kicker:'Une victoire citoyenne hors séance',title:`Pétition portée : ${pt.title}`,text:`Malgré l’absence de majorité, ${fmtInt(pt.signatures)} signatures ont permis de remettre le dossier (${pt.recipient}) et d’obtenir une réponse publique.`}
 }else if(s.v5?.shadowCabinet||s.v5?.inquiryT>=0){
  success={t:Math.max(s.start,s.v5.inquiryT??s.start),kicker:'Un contre-pouvoir actif',title:'Opposition structurée',text:`Dans l’opposition (${p.seats} siège${p.seats>1?'s':''}), ${p.name} a imposé ses contre-propositions et contrôlé l’action du cabinet.`}
 }

 // Scène 2 : Un coût ou une épreuve datée
 let cost={t:s.t,kicker:'Un coût assumé',title:'Pression budgétaire et sociale',text:`Entre ${date(s.start)} et ${date(s.t)}, la dette publique est passée à ${pct(debtPct(s.m))} du PIB pour une tension sociale mesurée à ${fmt(s.m.tension,0)}/100.`}
 const wd=(s.v6?.withdrawnBills||[])[0]
 const lk=(s.v4.pacts||[]).find(x=>x.leaked)
 const sc=(s.v4.scandalHistory||[])[0]
 if(wd){
  cost={t:wd.t,kicker:'Un revers de procédure',title:`Retrait de « ${wd.title} »`,text:`Au ${date(wd.t)}, le rejet budgétaire a empêché l’examen du texte sous sa forme initiale (${wd.reason}).`}
 }else if(lk){
  cost={t:lk.leakAt||lk.t,kicker:'Un coût politique',title:`Accord discret révélé (${lk.partyTag})`,text:`La publication dans Le Courrier d’Astrée de vos tractations avec ${lk.partyName} a pesé sur la confiance de vos partenaires.`}
 }else if(sc){
  cost={t:sc.t,kicker:'Une épreuve interne',title:sc.title,text:`Affaire ${sc.status==='etablie'?'établie':sc.status==='blanchie'?'classée après contrôle':'restée ouverte'} : la gestion de ce dossier a directement testé la cohésion de ${p.name}.`}
 }else if(failed.length){
  const v=failed[0]
  cost={t:v.t,kicker:'Un échec en séance',title:`Rejet de « ${v.title} »`,text:`Au ${date(v.t)}, l’Assemblée a écarté le texte (${v.yes} pour, ${v.no} contre), rappelant la fragilité des majorités.`}
 }

 // Scène 3 : Un dossier transmis ou encore ouvert
 let handed={t:s.t,kicker:'Un dossier transmis',title:'Cap vers le cycle suivant',text:`Le prochain cycle s’ouvre avec ${s.laws.length} loi${s.laws.length>1?'s':''} en vigueur et une inflation à ${pct(s.m.inflation)}.`}
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved){
  handed={t:s.terr.breval.resolveAt,kicker:'Un dossier encore ouvert',title:'Résultat de Bréval en attente',text:`La décision finale de FerroNord sur les deux lignes de Bréval est attendue au ${date(s.terr.breval.resolveAt)} : le résultat reste inconnu à la fin de cette période et se poursuit en Carrière.`}
 }else if((s.v6?.sunsetClauses||[]).some(c=>c.status==='active')){
  const cl=s.v6.sunsetClauses.find(c=>c.status==='active')
  handed={t:cl.dueT,kicker:'Une clause à réexaminer',title:cl.title,text:`Les crédits votés sous clause d’expiration reviendront obligatoirement devant l’Assemblée au ${date(cl.dueT)}.`}
 }else if(reg.some(x=>['Promis','En négociation','Déposé'].includes(x.status))){
  const op=reg.find(x=>['Promis','En négociation','Déposé'].includes(x.status))
  handed={t:op.dueT||s.t+1,kicker:'Un engagement transmis',title:op.label,text:`Issu de « ${op.source} » (${op.status}), cet engagement reste ouvert pour la législature suivante.`}
 }
 return [success,cost,handed]
}

function chronicleView(s){
 ensureV3(s);ensureV4(s)
 const p=s.parties[s.me],env=computeEnvergure(s),tn=computeTraitsAndNickname(s)
 const epitaph=computeHistoriansEpitaph(s)
 const scenes=buildThreeScenes(s)
 const passedVotes=s.votes.filter(v=>v.author===s.me&&v.pass)
 const failedVotes=s.votes.filter(v=>v.author===s.me&&!v.pass)
 const leakedPacts=(s.v4.pacts||[]).filter(x=>x.leaked)
 const timeline=[...(s.v4.chronicle||[])].reverse().slice(0,22)

 return `<article class="chronicleBook">
  <header class="chronHead">
   <div class="chronMeta">ENCYCLOPÉDIE POLITIQUE D’ASTRÉE · NOTICE BIOGRAPHIQUE</div>
   <div class="chronTitleRow">
    ${partyPortrait(s,s.me,86)}
    <div>
     <h2>${esc(p.leader)}</h2>
     <p class="chronSub">${esc(p.name)} (${esc(p.orientation||'')}) · ${esc(getPlayerTitle(s))} · Période ${date(s.start)} – ${date(s.t)} · Envergure ${env.level}/5 (${esc(env.title)})</p>
     <p class="chronNick">Surnom de presse : <b>« ${esc(tn.nickname)} »</b> · Cap : <i>« ${esc(s.profile.slogan)} »</i></p>
    </div>
   </div>
   <blockquote class="chronEpitaph">
    <span class="eyebrow">Épitaphe des historiens</span>
    <p>${esc(epitaph)}</p>
   </blockquote>
  </header>

  <div class="eyebrow" style="margin-bottom:8px">Trois scènes datées de votre parcours</div>
  <div class="cards" style="margin-bottom:18px">${scenes.map(sc=>`<section class="panel contextCard" style="padding:14px 16px">
   <div class="eyebrow">${esc(sc.kicker)} · ${date(sc.t)}</div>
   <h3 style="margin:2px 0 6px">${esc(sc.title)}</h3>
   <p style="margin:0;font-size:.9rem">${esc(sc.text)}</p>
  </section>`).join('')}</div>

  <div class="cols">
   <div class="stack">
    <section class="panel contextCard">
     ${small('Œuvre législative et coulisses')}
     <h3>Lois, crises et affaires marquantes</h3>
     <div class="kpiGrid smallKpi">
      <div class="kpiTile"><span>Lois adoptées</span><strong class="good">${passedVotes.length}</strong></div>
      <div class="kpiTile"><span>Textes battus</span><strong class="${failedVotes.length?'bad':''}">${failedVotes.length}</strong></div>
      <div class="kpiTile"><span>Jalons</span><strong>${s.milestones.unlocked.length}/15</strong></div>
      <div class="kpiTile"><span>Fuites</span><strong class="${leakedPacts.length?'bad':'good'}">${leakedPacts.length}</strong></div>
     </div>
     ${passedVotes.length?`<div class="eyebrow">Lois adoptées sous votre impulsion</div><ul class="chronList">${passedVotes.slice(0,6).map(v=>`<li><b>${date(v.t)}</b> — ${esc(v.title)} (${v.yes} pour, ${v.no} contre)</li>`).join('')}</ul>`:'<p class="muted">Aucune loi promulguée à votre nom pour le moment.</p>'}
     ${s.v4.scandalHistory.length||leakedPacts.length?`<div class="eyebrow" style="margin-top:10px">Affaires et accords révélés</div><ul class="chronList">${[...s.v4.scandalHistory.map(sc=>`<li><b>${date(sc.t)}</b> — ${esc(sc.title)} (${sc.status==='etablie'?'faute établie':sc.status==='blanchie'?'blanchi':'affaire ouverte'})</li>`),...leakedPacts.map(pk=>`<li><b>${date(pk.t)}</b> — Accord discret avec ${esc(pk.partyName)} révélé dans Le Courrier</li>`)].join('')}</ul>`:''}
    </section>
    <section class="panel">
     ${small('Chronologie datée')}
     <h3>Grandes dates du parcours</h3>
     <div class="chronTimeline">${timeline.map(ev=>`<div class="chronRow"><span class="chronDate">${date(ev.t)}</span><div><b>${esc(ev.title)}</b><small>${esc(ev.text)}</small></div></div>`).join('')}</div>
    </section>
   </div>
   <div class="stack">
    <section class="panel">
     ${small('Empreinte électorale')}
     <h3>Carte de votre bilan régional</h3>
     ${legacyMapSvg(s)}
     <p class="muted" style="margin-top:8px">Intensité proportionnelle à votre score dans chacune des 6 régions d’Astrée (${s.lastElection?'scrutin archivé '+s.lastElection.date:'intentions '+date(s.t)}).</p>
     ${actionsBar(
      s.phase==='bilan'?btn('next','Continuer en carrière','primary wide'):'',
      btn('openShare',ic('download')+'Carte de bilan PNG','primary wide'),
      btn('replaySameSeed','Rejouer ce départ (#'+s.config.seed+')','soft wide'),
      btn('setup','Nouvelle situation','text wide')
     )}
    </section>
   </div>
  </div>
 </article>`
}
