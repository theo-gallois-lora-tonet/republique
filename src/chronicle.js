// V4 Chantier 6 : Le « Livre d'Histoire d'Astrée » — biographie encyclopédique, chronologie, carte bilan & épitaphe des historiens.

function computeHistoriansEpitaph(s){
 ensureV3(s);ensureV4(s)
 const p=s.parties[s.me],m=s.m
 const startSeats=s.initialSeats??s.initial[s.me]??0
 const delta=p.seats-startSeats
 const leaks=(s.v4.pacts||[]).filter(x=>x.leaked).length+(s.v4.scandalHistory||[]).filter(x=>x.leaked).length
 const keptPledges=(s.gov?.pledges||[]).filter(q=>q.status==='tenu').length+(p.promises||[]).filter(q=>q.done).length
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

function chronicleView(s){
 ensureV3(s);ensureV4(s)
 const p=s.parties[s.me],env=computeEnvergure(s),tn=computeTraitsAndNickname(s)
 const epitaph=computeHistoriansEpitaph(s)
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
     <p class="chronSub">${esc(p.name)} (${esc(p.orientation||'')}) · Période ${date(s.start)} – ${date(s.t)} · Envergure ${env.level}/5 (${esc(env.title)})</p>
     <p class="chronNick">Surnommé par la presse : <b>« ${esc(tn.nickname)} »</b> · Cap : <i>« ${esc(s.profile.slogan)} »</i></p>
    </div>
   </div>
   <blockquote class="chronEpitaph">
    <span class="eyebrow">Épitaphe des historiens</span>
    <p>${esc(epitaph)}</p>
   </blockquote>
  </header>

  <div class="cols">
   <div class="stack">
    <section class="panel contextCard">
     ${small('Œuvre législative & coulisses')}
     <h3>Lois, crises et affaires marquantes</h3>
     <div class="kpiGrid smallKpi">
      <div class="kpiTile"><span>Lois adoptées</span><strong class="good">${passedVotes.length}</strong></div>
      <div class="kpiTile"><span>Textes battus</span><strong class="${failedVotes.length?'bad':''}">${failedVotes.length}</strong></div>
      <div class="kpiTile"><span>Jalons</span><strong>${s.milestones.unlocked.length}/15</strong></div>
      <div class="kpiTile"><span>Fuites</span><strong class="${leakedPacts.length?'bad':'good'}">${leakedPacts.length}</strong></div>
     </div>
     ${passedVotes.length?`<div class="eyebrow">Lois adoptées sous votre impulsion</div><ul class="chronList">${passedVotes.slice(0,6).map(v=>`<li><b>${date(v.t)}</b> — ${esc(v.title)} (${v.yes} pour, ${v.no} contre)</li>`).join('')}</ul>`:'<p class="muted">Aucune loi promulguée à votre nom pour le moment.</p>'}
     ${s.v4.scandalHistory.length||leakedPacts.length?`<div class="eyebrow" style="margin-top:10px">Scandales & pactes révélés</div><ul class="chronList">${[...s.v4.scandalHistory.map(sc=>`<li><b>${date(sc.t)}</b> — ${esc(sc.title)} (${sc.covered?(sc.leaked?'couvert puis révélé':'couvert'):'sanctionné'})</li>`),...leakedPacts.map(pk=>`<li><b>${date(pk.t)}</b> — Pacte secret avec ${esc(pk.partyName)} révélé dans Le Courrier</li>`)].join('')}</ul>`:''}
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
     ${actionsBar(btn('openShare',ic('download')+'Télécharger la carte de bilan PNG','primary wide'))}
    </section>
   </div>
  </div>
 </article>`
}
