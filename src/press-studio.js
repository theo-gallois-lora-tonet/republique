// Studio Médias & L'Agora (V5 : 2 colonnes équilibrées, aperçu live, usure par thème, bouton toujours expliqué),
// Atelier du Programme & Personnalité (coût brut vs déficit, traits colorés + ⓘ, objectifs 0 % + lien direct)
// et Frise chronologique des échéances structurantes.

function deadlinesTimeline(s){
 const p=you(),g=s.gov
 const items=[]
 if(s.phase==='formation'){
  items.push({when:date(s.t),tag:'En cours',urgent:true,title:'Investiture du gouvernement',sub:'51\u00a0voix requises · 3 offres max',help:'coalition',action:'deal',cta:'Négocier'})
 }
 if(g&&(s.provisional||s.budgetYear<Math.floor(s.t/4))){
  items.push({when:date(s.t),tag:g.pm===s.me?'Obligatoire':'Session',urgent:g.pm===s.me&&!s.budget,title:'Budget annuel '+(2027+Math.floor(s.t/4)),sub:s.budget?'Proposé : '+frames[s.budget.frame]:'Orientation à arbitrer avant clôture',help:'deadline_budget',action:'page pouvoir 2',cta:'Budget'})
 }
 const nextPledge=g?.pledges?.find(q=>q.status==='ouvert')
 if(nextPledge){
  const rem=nextPledge.due-s.t
  items.push({when:date(nextPledge.due),tag:rem<=0?'Dernier délai':'Dans '+rem+'\u00a0trim.',urgent:rem<=1,title:'Engagement : '+policies[nextPledge.id].title,sub:'Accord de coalition (−13 confiance si rompu)',help:'coalition',action:'law '+nextPledge.id,cta:'Préparer'})
 }
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved){
  const rem=Math.max(0,s.terr.breval.resolveAt-s.t)
  items.push({when:date(s.terr.breval.resolveAt),tag:'Dans '+rem+'\u00a0trim.',urgent:rem<=1,title:'Décision FerroNord (Bréval)',sub:'1\u00a0450 emplois · clause emploi & rail',help:'dossier',action:'openBreval',cta:'Dossier'})
 }
 const legRem=Math.max(0,s.leg-s.t),presRem=Math.max(0,s.pres-s.t)
 items.push({when:date(s.pres-1),tag:'Dans '+presRem+'\u00a0trim.',urgent:presRem<=2,title:'Présidentielle',sub:'Mandat 20\u00a0trim. · duel si <\u00a050\u00a0%',help:'deadline_pres',action:'page carriere 1',cta:'Préparer'})
 items.push({when:date(s.leg-1),tag:'Dans '+legRem+'\u00a0trim.',urgent:legRem<=2,title:'Législatives (100\u00a0sièges)',sub:p.seats===0?'Objectif seuil 4\u00a0%':'Proportionnelle · D’Hondt',help:'deadline_leg',action:'page carriere 1',cta:'Campagne'})

 const shown=items.slice(0,3)
 const pctTime=Math.round(limit(((s.t-s.start)/Math.max(1,s.leg-s.start))*100,6,100))
 return `<section class="panel frisePanel">
  <div class="panelHelp">${infoBtn('deadline_leg','Comprendre les échéances')}</div>
  ${small('Frise chronologique · Échéances structurantes')}
  <div class="friseProgress"><span>${date(s.start)}</span><div class="friseBar"><i style="width:${pctTime}%"></i></div><span>${date(s.leg-1)}</span></div>
  <div class="friseGrid">${shown.map(it=>`<div class="friseNode ${it.urgent?'isUrgent':''}">
   <div class="friseTop"><span class="friseDate">${esc(it.when)}</span>${chip(esc(it.tag),it.urgent?'no':'')}${infoBtn(it.help,'Détail · '+it.title)}</div>
   <b>${esc(it.title)}</b>
   <small>${esc(it.sub)}</small>
   ${btn(it.action,esc(it.cta),'soft friseCta')}
  </div>`).join('')}</div>
 </section>`
}

function programDiagnostic(s){
 ensureV3(s)
 const p=you(),pillars=s.profile.pillars||[]
 const pols=pillars.map(id=>policies[id]).filter(Boolean)
 const grossCost=round(sum(pols.filter(x=>x.cost>0).map(x=>x.once?x.cost/4:x.cost)))
 const receipts=round(sum(pols.filter(x=>x.cost<0).map(x=>Math.abs(x.once?x.cost/4:x.cost))))
 const netDeficitEffect=round(receipts-grossCost) // Négatif = creuse le déficit (−X Md C), Positif = réduit le déficit (+X Md C)
 const alignScore=pols.length?sum(pols.map(x=>limit(65+p.x[x.axis]*x.side*12,18,98)))/pols.length:70
 const coherence=Math.round(limit(alignScore,18,98))
 const coveredZones=new Set(pols.flatMap(x=>x.zones)).size
 const partnerFit=s.parties.filter(q=>q.id!==s.me&&q.seats>0).filter(q=>pols.every(x=>q.x[x.axis]*x.side>=-1)).map(q=>q.tag)
 return {grossCost,receipts,netDeficitEffect,coherence,coveredZones,partnerFit}
}

const TRAIT_GUIDE={
 stratege:{bonus:'Facilite les majorités serrées et les accords de coalition.',how:'Faites voter vos lois, bâtissez une majorité et soignez votre crédibilité.'},
 pragmatisme:{bonus:'Réduit les frictions de coalition et augmente l’écoute des modérés.',how:'Tenez vos engagements de pacte et menez des médiations.'},
 fermete:{bonus:'Renforce la mobilisation de votre base électorale en campagne.',how:'Votez selon vos axes sans esquiver les questions de la presse.'},
 proximite:{bonus:'Amplifie l’effet des meetings et l’adhésion en région.',how:'Débloquez des crédits locaux, visitez les bassins (Bréval) et recrutez.'}
}

function programWorkshopView(){
 ensureV3(s)
 const p=you(),a=stage()
 const diag=programDiagnostic(s)
 const tn=computeTraitsAndNickname(s)
 const orig=ORIGINS.find(o=>o.id===s.profile.originId)||ORIGINS[0]
 const atyp=atypicalProfileNote(orig.id,p.x)
 const env=computeEnvergure(s)
 const imgGap=p.image?round(distance(p.x,p.image)):0
 const alignPct=Math.round(limit(100-imgGap*26,20,100))
 const alignCls=alignPct>=80?'is-good':alignPct>=55?'is-warn':'is-bad'

 const goalCardsHtml=`<div class="goalGrid">${p.goals.map(g=>{
  const won=p.wins?.includes(g)
  const queued=s.queue.some(b=>b.actor===s.me&&policies[b.id]?.area===g)
  const prog=won?100:queued?50:0
  return `<div class="goalCard ${won?'done':''}">
   <span class="goalIcon">${ic(won?'check':'star',18)}</span>
   <div style="flex:1;min-width:0">
    <div class="line" style="border:0;padding:0"><b>${esc(areas[g])}</b><span class="semPill ${won?'is-good':queued?'is-warn':'is-muted'}">${won?'Adoptée · 100\u00a0%':queued?'En file · 50\u00a0%':'Ouverte · 0\u00a0%'}</span></div>
    <small>${won?'Objectif de mandat validé (+crédibilité & envergure).':'Faites voter une loi dans ce domaine pour valider ce pilier.'}</small>
    <div class="microTrack" style="margin:5px 0 6px"><i style="width:${prog}%;background:${won?'var(--sem-good)':queued?'var(--sem-warn)':'var(--navy)'}"></i></div>
    ${!won?btn('jumpArea '+g,'Voir les lois '+areas[g]+' →','soft'):''}
   </div>
  </div>`
 }).join('')}</div>`

 const defTone=diag.netDeficitEffect>=0?'good':diag.netDeficitEffect>=-3.5?'warn':'bad'

 return pairs(
  stack(
   panel('Atelier du programme & cap politique',`
    <div class="atelierSlogan">
     ${input('sloganEdit','Votre slogan / cap public (modifiable librement)',s.profile.slogan,90)}
     ${btn('saveSlogan','Enregistrer (0\u00a0PA)','primary')}
    </div>
    <div class="eyebrow" style="margin-top:14px">Vos 3 piliers phares</div>
    <div class="pillarGrid">${s.profile.pillars.map((pid,idx)=>{
     const pol=policies[pid]
     return `<div class="pillarCard">
      <div class="pillarTop"><small>Pilier #${idx+1}</small>${pol?infoBtn('pol-'+pol.id,'Fiche · '+pol.title):''}</div>
      <b>${pol?esc(pol.title):'—'}</b>
      <small>${pol?esc(areas[pol.area])+' · '+measureCostLabel(pol):''}</small>
      ${btn('pickPillar '+idx,'Changer','soft')}
     </div>`
    }).join('')}</div>
    <div class="diagBox">
     <div class="eyebrow">Diagnostic en direct · Cohérence piliers / axes & impact finances</div>
     <div class="kpiGrid smallKpi">
      <div class="kpiTile tone-${diag.coherence>=70?'good':diag.coherence>=50?'warn':'bad'}"><span>Cohérence piliers / axes</span><strong>${diag.coherence}/100</strong></div>
      <div class="kpiTile"><span>Coût brut / an</span><strong>${fmt(diag.grossCost,1)}\u00a0Md\u00a0C</strong></div>
      <div class="kpiTile tone-${defTone}"><span>Effet déficit / an</span><strong>${signed(diag.netDeficitEffect,1)}\u00a0Md\u00a0C</strong></div>
      <div class="kpiTile"><span>Alliés naturels</span><strong style="font-size:.84rem">${diag.partnerFit.length?diag.partnerFit.slice(0,3).join(', '):'Ciblé'}</strong></div>
     </div>
     <small class="muted">${diag.coherence>=70?'Vos trois piliers reflètent fidèlement vos cinq axes idéologiques (couverture : '+diag.coveredZones+'/6 régions).':'Écart notable entre vos trois piliers phares et vos cinq axes : remplacez un pilier ci-dessus ou tenez un Congrès pour recaler votre ligne.'}</small>
    </div>
    ${impactPreview({ap:1,up:['Réaligne ligne & image'],risk:'Coût crédibilité proportionnel au revirement'})}
    ${s.phase==='action'?pa('congress','Tenir un congrès (réviser les 5 axes)',1,'soft wide'):`<small class="block">Congrès disponible après l’ouverture de la phase d’action.</small>`}
   `,'Atelier du programme','','axes'),
   panel('Alignement officiel / image perçue',`
    <div class="bipolarLegend">
     <span><i class="legSolid"></i>Ligne officielle</span>
     <span><i class="legRing"></i>Image perçue</span>
     <span class="semPill ${alignCls}">Alignement officiel / image : ${alignPct}\u00a0%</span>
    </div>
    <p class="muted" style="margin:0 0 8px;font-size:.84rem">Distinct de la cohérence de vos 3 piliers : mesure si vos <b>discours médias</b> correspondent à votre <b>ligne officielle</b>. Un point cerclé d’or signifie qu’officiel et image coïncident.</p>
    <div class="bipolarList">${p.x.map((v,i)=>bipolarBar(i,v,p.image?p.image[i]:v,p.color,true)).join('')}</div>
    ${imgGap>=.8?note('Écart programme / image perçue ('+fmt(imgGap)+') : vos sorties médiatiques déplacent la perception publique. Un Congrès permet de réaligner la ligne.'):''}
   `,'5 jauges bipolaires −3 à +3 · ⓘ → En savoir plus','','axes')
  ),
  stack(
   panel('Personnalité, origine & traits dynamiques',`
    <div class="dossierHero partyTint" style="--party-color:${esc(p.color)}">${partyPortrait(s,s.me,76)}<div>
     <div class="eyebrow">Envergure niveau ${env.level}/5 · ${esc(env.title)} ${infoBtn('envergure','Comprendre l’envergure')}</div>
     <h3>${esc(p.leader)}</h3>
     <small>Surnom : <b>« ${esc(tn.nickname)} »</b> · Origine : <b>${esc(orig.name)}</b></small>
     ${atyp?`<div style="margin-top:5px"><span class="semPill is-warn">${esc(atyp.badge)}</span></div>`:''}
    </div></div>
    <p class="muted">${esc(orig.desc)} <i>${esc(orig.bonus)}</i></p>
    ${atyp?note('<b>Regard de la presse :</b> '+esc(atyp.text)):''}
    <div class="traitList">${tn.traits.map(tr=>{
     const tTone=tr.value>=55?'good':tr.value>=42?'warn':'bad'
     const tLbl=tr.value>=70?'Fort':tr.value>=55?'Solide':tr.value>=42?'Moyen':'À bâtir'
     const tg=TRAIT_GUIDE[tr.id]||{bonus:tr.desc,how:''}
     return `<div class="traitRow">
      <div class="line" style="border:0;padding:4px 0">
       <span style="display:inline-flex;align-items:center;gap:4px"><b>${esc(tr.label)}</b> ${infoBtn('trait_'+tr.id,'Conseil · '+tr.label)}</span>
       <span style="display:inline-flex;align-items:center;gap:7px"><span class="semPill is-${tTone}">${tLbl}</span><strong>${tr.value}/100</strong></span>
      </div>
      <div class="track"><i style="width:${tr.value}%;--c:var(--sem-${tTone})"></i></div>
      <small class="muted" style="margin-top:3px"><b>Bonus :</b> ${esc(tg.bonus)} <i>Pour progresser : ${esc(tg.how)}</i></small>
     </div>`
    }).join('')}</div>
    ${actionsBar(s.phase==='action'?pa('rally','Réunir les adhérents',1,'soft'):'',s.phase==='action'?btn('openFoundation','Fonder / scission','soft'):'',btn('openShare',ic('share')+'Carte de bilan','primary'))}
   `,'Identité vivante · évolue selon vos actes','','press'),
   panel('Objectifs de mandat & Trésorerie partisane',`
    ${goalCardsHtml}
    <div class="kpiGrid twoByThree" style="margin-top:10px">
     <div class="kpiTile">
      <div class="kpiTop"><span>Trésorerie du parti</span>${infoBtn('tresorerie','Budget de l’État vs Trésorerie du parti')}</div>
      <strong>${fmt(p.money,2)}\u00a0M\u00a0C</strong>
      <small>Campagne, médias & coulisses</small>
     </div>
     <div class="kpiTile tone-good">
      <div class="kpiTop"><span>Dotation trimestrielle</span></div>
      <strong>+${fmt(grants(p),2)}\u00a0M\u00a0C</strong>
      <small>Versée au ${date(s.t+1)}</small>
     </div>
    </div>
   `,'Priorités de législature & finances du mouvement','','tresorerie')
  )
 )
}

function pressStudioView(){
 ensureV3(s)
 const p=you(),a=stage()
 const inbox=s.press?.inbox||[],agora=s.press?.agora||[],rev=s.press?.lastReview
 const curFmt=STUDIO_FORMATS.find(f=>f.id===studioFormat)||STUDIO_FORMATS[0]
 const curTone=STUDIO_TONES.find(t=>t.id===pressTone)||STUDIO_TONES[0]
 const themesList=typeof getMediaThemes==='function'?getMediaThemes(s):AGORA_THEMES
 const curTheme=themesList[studioTheme]||themesList[0]
 const curAngle=curTheme.angles[studioAngle]||curTheme.angles[0]
 const wear=s.press?.lastTopics?.['st_'+curTheme.id]||0
 const alreadyStudio=(s.press?.lastStudioT??-10)>=s.t
 const studioErr=!a?'Disponible uniquement pendant la phase de consultations ou d’action.':alreadyStudio?'1 sortie Studio Médias maximum par trimestre (déjà utilisée).':p.ap<curFmt.ap?'Points d’action insuffisants ('+p.ap+'/'+curFmt.ap+'\u00a0PA).':p.money<curFmt.cost?'Trésorerie du parti insuffisante ('+fmt(p.money,2)+'/'+fmt(curFmt.cost,2)+'\u00a0M\u00a0C).':p.spent+curFmt.cost>6?'Plafond de dépenses trimestriel (6\u00a0M\u00a0C) atteint.':''
 const isDivergent=!!(Math.sign(p.x[curTheme.axis])&&Math.sign(p.x[curTheme.axis])!==curAngle.dir&&curAngle.dir!==0)

 // Aperçu en direct de la couverture attendue + jauge d'exposition/usure
 const wf=wear>=2?.35:wear>=1?.7:1
 const expCred=round((curTone.cred+(isDivergent?-2:1))*wf)
 const expPop=round(curTone.pop*wf)
 const expTone=expCred>=1&&!wear?'good':isDivergent||wear>=2?'bad':'warn'

 const wearPanel=panel('Couverture attendue & Exposition médiatique',`
  <div class="previewBox tone-${expTone}">
   <div class="line" style="border:0;padding:0 0 6px"><span><b>${esc(curFmt.label)}</b> · Ton ${esc(curTone.label)}</span><span class="semPill is-${expTone}">${wear>=2?'Thème saturé':isDivergent?'Écart de ligne':'Écho favorable'}</span></div>
   <p style="margin:0 0 8px;font-size:.88rem"><i>« ${esc(curAngle.text)} »</i></p>
   <div class="kpiGrid smallKpi" style="grid-template-columns:repeat(3,minmax(0,1fr));margin:0">
    <div class="kpiTile tone-${expCred>=0?'good':'bad'}"><span>Crédibilité</span><strong>${signed(expCred,1)}\u00a0pt</strong></div>
    <div class="kpiTile tone-${expPop>=0?'good':'bad'}"><span>Opinion</span><strong>${signed(expPop,1)}\u00a0pt</strong></div>
    <div class="kpiTile tone-${wear>=2?'bad':wear>=1?'warn':'good'}"><span>Usure thème</span><strong>${wear>=2?'Forte':wear>=1?'Modérée':'Fraîche'}</strong></div>
   </div>
   ${isDivergent?`<div class="note danger" style="margin:8px 0 0;display:flex;align-items:center;justify-content:space-between;gap:8px"><span><b>⚠ Écart avec votre ligne officielle :</b> cette position contredit votre axe ${esc(axes[curTheme.axis].join(' / '))}.</span>${infoBtn('studio_ecart','Pourquoi cet écart ?')}</div>`:''}
  </div>
  <div class="eyebrow" style="margin-top:10px">Exposition & usure par thème</div>
  <div class="wearList">${themesList.slice(0,6).map(th=>{
   const w=Math.max(s.press?.lastTopics?.['st_'+th.id]||0,s.press?.lastTopics?.['ag_'+th.id]||0)
   const pctW=Math.round(limit(w*45,0,100))
   const tC=w>=2?'bad':w>=1?'warn':'good'
   return `<div class="wearRow"><span>${esc(th.label)}</span><div class="microTrack" style="flex:1;margin:0"><i style="width:${pctW||8}%;background:var(--sem-${tC})"></i></div><span class="semPill is-${tC}">${w>=2?'Usé':w>=1?'Exposé':'Frais'}</span></div>`
  }).join('')}</div>
 `,'Aperçu en direct avant diffusion','','studio_format')

 return pairs(
  stack(
   panel('Studio Médias · Conférence, entretien, tribune & terrain',`
    <div class="studioHeader">${themeVignetteSvg('medias',120,74)}<div>
     <p style="margin:0">Choisissez un <b>format</b>, un <b>sujet</b> et un <b>ton</b> pour peser sur l’opinion. Les 3 rédactions publient une revue de presse à chaud juste après.</p>
    </div></div>
    <div class="eyebrow" style="margin-top:10px">1. Format d’intervention ${infoBtn('studio_format','Comparer les 4 formats')}</div>
    <div class="chipRow studioFmtRow">${STUDIO_FORMATS.map(f=>btn('studioFmt '+f.id,f.label+(f.ap?' · 1\u00a0PA':' · 0\u00a0PA'),'chipBtn '+(studioFormat===f.id?'on':''))).join('')}</div>
    <small class="muted" style="margin:4px 0 10px">${esc(curFmt.desc)}</small>
    <div class="eyebrow">2. Sujet d’actualité & angle (fond)</div>
    <div class="chipRow chipRail">${themesList.map((th,ti)=>btn('studioTheme '+ti,th.label,'chipBtn '+(studioTheme===ti?'on':''))).join('')}</div>
    ${wear>=2?note('Thème déjà très répété récemment : usure médiatique active (portée réduite).',true):''}
    <div class="quizOpts" style="margin:8px 0 12px">${curTheme.angles.map((ang,ai)=>`<button type="button" class="quizOpt ${studioAngle===ai?'chosen':''}" data-a="studioAngle ${ai}"><span>${esc(ang.label)}</span><small>« ${esc(ang.text)} »</small></button>`).join('')}</div>
    ${studioFormat==='terrain'?`<div class="eyebrow">Région du discours</div><div class="chipRow chipRail" style="margin-bottom:10px">${REGION_DATA.map((rg,ri)=>btn('studioReg '+ri,rg.short,'chipBtn '+(studioRegion===ri?'on':''))).join('')}</div>`:`<div class="eyebrow">Rival interpellé (optionnel)</div><div class="chipRow chipRail" style="margin-bottom:10px">${btn('studioRival -1','Aucun','chipBtn '+(studioRival===-1?'on':''))}${s.parties.filter(q=>q.id!==s.me&&q.seats>0).slice(0,5).map(q=>btn('studioRival '+q.id,esc(q.tag)+' · '+esc(q.leader.split(' ')[0]),'chipBtn '+(studioRival===q.id?'on':''))).join('')}</div>`}
    <div class="eyebrow">3. Ton de l’intervention (4 tons)</div>
    <div class="toneGrid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${STUDIO_TONES.map(tn=>`<button type="button" class="toneBtn ${pressTone===tn.id?'chosen':''}" data-a="setTone ${tn.id}"><b>${esc(tn.label)}</b><small>${esc(tn.desc)}</small></button>`).join('')}</div>
    ${impactPreview({
     ap:curFmt.ap,
     money:curFmt.cost?fmt(curFmt.cost,2)+'\u00a0M\u00a0C':'',
     up:[curTone.cred>0?'Crédibilité':'Dynamique',studioFormat==='terrain'?'Ancrage '+REGION_DATA[studioRegion].short:'Image perçue'],
     down:curTone.cred<0?['Crédibilité / Adversaires']:[],
     risk:wear>=2?'Usure thématique active':isDivergent?'Écart avec votre ligne officielle':''
    })}
    ${btn('launchStudio',ic('mic')+'Lancer : '+curFmt.label+' ('+curTone.label+')','primary wide',studioErr)}
    ${studioErr?`<small class="block">${esc(studioErr)}</small>`:''}
   `,'Studio Médias · 1 sortie / trimestre','','press'),
   panel('Sollicitations presse & invitations (0\u00a0PA)',inbox.length?inbox.map(it=>`<div class="item">
    <div class="partyHero" style="margin:0">${portraitSvg(it.media.includes('Radio')?'fig_radio':'fig_courrier',{size:42,accent:'#b89143',label:it.media})}<div><b>${esc(it.title)}</b><small>${esc(it.media)} · ${it.status==='open'?'En attente':it.status==='relance'?'Relance immédiate':it.status==='done'?'Traité':'Clos'}</small></div></div>
    ${it.status==='open'||it.status==='relance'?btn('openPress '+it.id,'Répondre','primary'):chip('Clos')}
   </div>`).join(''):'<p class="muted">Toutes les sollicitations du trimestre ont été traitées.</p>','Interviews et questions surprises · choix du fond + du ton','','inbox')
  ),
  stack(
   wearPanel,
   rev?panel('Revue de presse à chaud · '+esc(rev.format),`
    <p class="briefing"><b>${esc(rev.theme)}</b> · Ton ${esc(rev.tone)}<br>${esc(rev.quote)}</p>
    <div class="reviewList">${rev.items.map(r=>`<div class="reviewCard">${portraitSvg(r.portrait,{size:44,accent:'#13263a',label:r.author})}<div><b>${esc(r.author)}</b> <small>${esc(r.media)}</small><p>${esc(r.text)}</p></div></div>`).join('')}</div>
   `,date(rev.t)+' · Réactions immédiates des rédactions'):'',
   panel('Publier sur L’Agora (0\u00a0PA · 1/trim.)',`
    <p class="muted">Prise de position gratuite sur le réseau civique d’Astrée. Déplace votre image perçue et déclenche des réactions immédiates des chefs de partis.</p>
    ${p.postedAgora?note('Vous avez déjà publié sur L’Agora ce trimestre. Prochaine publication gratuite au '+date(s.t+1)+'.'):themesList.slice(0,5).map((th,ti)=>{
     const w=s.press?.lastTopics?.['ag_'+th.id]||0
     return `<div class="agoraTheme"><b>${esc(th.label)}</b> ${w>=2?chip('Thème usé','no'):w>=1?chip('Déjà abordé'):''}
     <div class="btns">${th.angles.slice(0,2).map((ang,ai)=>btn(`postAgora ${ti} ${ai}`,esc(ang.label),'soft')).join('')}</div></div>`
    }).join('')}
   `,'Réseau public local','','press'),
   panel('Fil vivant de L’Agora',agora.length?agora.map(post=>`<article class="agoraPost">
    <div class="agoraHead"><span class="agoraWho">${partyPortrait(s,post.actor,32)}<b>${esc(post.name)}</b> (${esc(post.tag)})</span><small>${date(post.t)} · ${esc(post.tone)}</small></div>
    <p>${esc(post.text)}</p>
    ${post.reactions?.length?`<div class="agoraReplies">${post.reactions.map(r=>`<div class="agoraReply"><i class="dot" style="--c:${esc(r.color)}"></i><span>${esc(r.text)}</span></div>`).join('')}</div>`:''}
   </article>`).join(''):`<div class="agoraPost"><div class="agoraHead"><span class="agoraWho">${portraitSvg('fig_agora',{size:32,accent:'#654d87',label:'Salomé Béranger'})}<b>Salomé Béranger</b> (L’Agora)</span><small>${date(s.t)} · Ouverture</small></div><p>« La session de ${date(s.t)} s’ouvre sur un pays partagé : inflation à ${pct(s.m.inflation)}, chômage à ${pct(s.m.unemployment)}. Les électeurs attendent la première prise de parole de ${esc(p.leader)} (${esc(p.tag)}). »</p></div>`,'Réactions en Astrée')
  )
 )
}
