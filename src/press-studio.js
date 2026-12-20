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

let studioAllRivals=false

function pressStudioView(){
 ensureV3(s)
 const p=you(),a=stage()
 const inbox=s.press?.inbox||[],agora=s.press?.agora||[],rev=s.press?.lastReview
 const openReqs=inbox.filter(it=>it.status==='open'||it.status==='relance')
 const curFmt=STUDIO_FORMATS.find(f=>f.id===studioFormat)||STUDIO_FORMATS[0]
 const curTone=STUDIO_TONES.find(t=>t.id===pressTone)||STUDIO_TONES[0]
 const themesList=typeof getMediaThemes==='function'?getMediaThemes(s):AGORA_THEMES
 const curTheme=themesList[studioTheme]||themesList[0]
 const curAngle=curTheme.angles[studioAngle]||curTheme.angles[0]
 const wear=s.press?.lastTopics?.['st_'+curTheme.id]||0
 const alreadyStudio=(s.press?.lastStudioT??-10)>=s.t
 const studioErr=!a?'Disponible uniquement pendant la phase de consultations ou d’action.':alreadyStudio?'1 sortie Studio Médias maximum par trimestre (déjà utilisée).':p.ap<curFmt.ap?'Points d’action insuffisants ('+p.ap+'/'+curFmt.ap+'\u00a0PA).':p.money<curFmt.cost?'Trésorerie du parti insuffisante ('+fmt(p.money,2)+'/'+fmt(curFmt.cost,2)+'\u00a0M\u00a0C).':p.spent+curFmt.cost>6?'Plafond de dépenses trimestriel (6\u00a0M\u00a0C) atteint.':''
 const isDivergent=!!(Math.sign(p.x[curTheme.axis])&&Math.sign(p.x[curTheme.axis])!==curAngle.dir&&curAngle.dir!==0)

 // Effets probables honnêtes (sans fausse précision chiffrée du type « +3,0 crédibilité »)
 const probableCred=wear>=2?'Effet très atténué (thème répété)':isDivergent?'Risque de baisse (écart de ligne)':curTone.cred>0?'Tendance favorable':'Risque de critique'
 const probablePop=wear>=2?'Lassitude d’audience':curTone.pop>0?'Écho probable en hausse':'Effet mesuré'
 const expTone=isDivergent||wear>=2?'bad':curTone.cred>=1?'good':'warn'

 // 1. « ON VOUS DEMANDE DE RÉAGIR » (en premier : 2 demandes pertinentes max en tête)
 const reactPanel=panel('On vous demande de réagir',openReqs.length?openReqs.slice(0,2).map(it=>{
  const isLocal=it.media.includes('Invitation locale')||it.media.includes('Débat')
  const isRadio=it.media.includes('Radio')
  const who=isLocal?'Élus et habitants':isRadio?'Thomas Lefèvre':'Élodie Chassagne'
  const portId=isLocal?'fig_valroyal':isRadio?'fig_radio':'fig_courrier'
  const ctaLbl=isLocal?'Participer au débat':'Répondre à '+who.split(' ')[0]
  return `<div class="dispatchItem dispatchStack ${it.status==='relance'?'urgent':''}">
   <div class="partyHero" style="margin:0;width:100%;min-width:0">
    ${portraitSvg(portId,{size:44,accent:'#80571e',label:who})}
    <div style="min-width:0;flex:1">
     <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:2px"><span class="chip ${it.status==='relance'?'no':''}">${it.status==='relance'?'Relance':'Question'}</span><small>${esc(it.media)}</small></div>
     <b style="display:block;font-size:.98rem;line-height:1.3">${esc(it.title)}</b>
     <small style="margin-top:2px">${esc(it.context)}</small>
    </div>
   </div>
   <div class="btns" style="margin-top:4px">
    ${btn('openPress '+it.id,ctaLbl,'primary')}
    ${it.canDefer&&it.status==='open'?btn(`pressAct ${it.id} defer 0`,'Répondre plus tard','soft'):''}
   </div>
  </div>`
 }).join('')+(openReqs.length>2?`<small class="muted">+ ${openReqs.length-2} autre(s) sollicitation(s) en attente.</small>`:''):'<p class="muted">Aucune demande de presse en attente ce trimestre.</p>','1 · Réactions attendues (0\u00a0PA)','','inbox')

 // 2. « PRENDRE LA PAROLE » (Sujet d'abord -> Formats & coûts -> Position & Ton -> Lancer)
 const allOthers=s.parties.filter(q=>q.id!==s.me)
 const concernedRivals=by(allOthers,q=>q.seats+(Math.abs((q.x[curTheme.axis]||0)-curAngle.dir*2)*3)).slice(0,5)
 const shownRivals=studioAllRivals?allOthers:concernedRivals

 const speakPanel=panel('Prendre la parole',`
  <div class="form two" style="margin-bottom:8px">
   ${field('studioThemeSel','1. Choisir le sujet d’actualité',themesList.map(th=>th.label),studioTheme)}
   ${field('studioFmtSel','2. Format, public et coût',STUDIO_FORMATS.map(f=>f.label+' ('+(f.ap?f.ap+' PA':'0 PA')+(f.cost?' · '+fmt(f.cost,2)+' M C':' · gratuit')+')'),STUDIO_FORMATS.findIndex(f=>f.id===studioFormat))}
  </div>
  <small class="muted" style="margin-bottom:10px"><b>${esc(curFmt.label)} :</b> ${esc(curFmt.desc)}</small>
  ${wear>=2?note('Thème déjà abordé récemment : l’audience montre une lassitude et la portée sera réduite.',true):''}
  <div class="eyebrow">3. Position défendue sur « ${esc(curTheme.label)} »</div>
  <div class="optList">${curTheme.angles.map((ang,ai)=>`<button type="button" class="optCard ${studioAngle===ai?'on':''}" data-a="studioAngle ${ai}">
   <span class="optRadio" aria-hidden="true"></span>
   <div><div class="optTop"><strong>${esc(ang.label)}</strong></div><p class="optDesc">« ${esc(ang.text)} »</p></div>
  </button>`).join('')}</div>
  <div class="form two" style="margin-top:6px">
   ${field('pressToneSel','4. Ton de l’intervention',STUDIO_TONES.map(t=>t.label+' — '+t.desc),STUDIO_TONES.findIndex(t=>t.id===pressTone))}
   ${studioFormat==='terrain'?field('studioRegSel','Région du déplacement',REGION_DATA.map(rg=>rg.name),studioRegion):''}
  </div>
  ${studioFormat!=='terrain'?`<div style="margin:6px 0 10px">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px">
    <span class="eyebrow" style="margin:0">Interpeller un parti (${studioAllRivals?'Tous les partis ('+allOthers.length+')':'Les plus concernés (5)'})</span>
    ${btn('toggleAllRivals',studioAllRivals?'Voir les plus concernés':'Voir tous les partis ('+allOthers.length+')','text')}
   </div>
   <div class="chipRow chipRail">${btn('studioRival -1','Aucun','chipBtn '+(studioRival===-1?'on':''))}${shownRivals.map(q=>btn('studioRival '+q.id,esc(q.tag)+' · '+esc(q.leader.split(' ')[0]),'chipBtn '+(studioRival===q.id?'on':''))).join('')}</div>
  </div>`:''}
  <div class="previewBox tone-${expTone}" style="margin:10px 0">
   <div class="line" style="border:0;padding:0 0 4px"><span><b>Coût exact engagé :</b> ${curFmt.ap?curFmt.ap+'\u00a0PA':'0\u00a0PA'}${curFmt.cost?' · '+fmt(curFmt.cost,2)+'\u00a0M\u00a0C':' · gratuit'}</span><span class="semPill is-${expTone}">${wear>=2?'Lassitude active':isDivergent?'Écart de ligne':'Cohérent'}</span></div>
   <small><b>Effets probables :</b> Crédibilité : ${probableCred} · Opinion : ${probablePop}.</small>
   ${isDivergent?`<div class="note danger" style="margin:8px 0 0;display:flex;align-items:center;justify-content:space-between;gap:8px"><span><b>Écart avec votre ligne officielle :</b> contredit votre axe ${esc(axes[curTheme.axis].join(' / '))}.</span>${infoBtn('studio_ecart','Pourquoi cet écart ?')}</div>`:''}
  </div>
  ${actionsBar(
   btn('launchStudio',ic('mic')+'Diffuser : '+curFmt.label,'primary',studioErr),
   !p.postedAgora?btn(`postAgora ${studioTheme} ${studioAngle}`,'Publier sur L’Agora (0\u00a0PA)','soft'):`<small class="muted">L’Agora déjà utilisée ce trimestre.</small>`,
   btn('page medias 2',ic('star')+'Grand Débat TV','paper')
  )}
  ${studioErr?`<small class="block">${esc(studioErr)}</small>`:''}
 `,'2 · Initiative médiatique · 1 sortie Studio et 1 publication L’Agora par trimestre','','studio_format')

 // 3. « CE QUI A ÉTÉ PUBLIÉ » (Revue à chaud + Fil vivant L'Agora + Lien Courrier)
 const publishedPanel=stack(
  rev?panel('Revue de presse · '+esc(rev.format),`
   <blockquote class="quoteCard" style="margin:4px 0 10px">${esc(rev.quote)}<cite>${esc(rev.theme)} · Ton ${esc(rev.tone)}</cite></blockquote>
   <div class="reviewList">${rev.items.map(r=>`<div class="reviewCard">${portraitSvg(r.portrait,{size:42,accent:'#10283f',label:r.author})}<div><b>${esc(r.author)}</b> <small>${esc(r.media)}</small><p>${esc(r.text)}</p></div></div>`).join('')}</div>
  `,'3 · Réactions des rédactions · '+date(rev.t)):'',
  panel('Ce qui a été publié sur L’Agora',agora.length?agora.slice(0,8).map(post=>`<article class="agoraPost">
   <div class="agoraHead"><span class="agoraWho">${partyPortrait(s,post.actor,32)}<b>${esc(post.name)}</b> (${esc(post.tag)})</span><small>${date(post.t)} · ${esc(post.tone)}</small></div>
   <p>${esc(post.text)}</p>
   ${post.reactions?.length?`<div class="agoraReplies">${post.reactions.map(r=>`<div class="agoraReply"><i class="dot" style="--c:${esc(r.color)}"></i><span>${esc(r.text)}</span></div>`).join('')}</div>`:''}
  </article>`).join(''):`<div class="agoraPost"><div class="agoraHead"><span class="agoraWho">${portraitSvg('fig_agora',{size:32,accent:'#654d87',label:'Salomé Béranger'})}<b>Salomé Béranger</b> (L’Agora)</span><small>${date(s.t)}</small></div><p>« La session de ${date(s.t)} s’ouvre : inflation à ${pct(s.m.inflation)}, chômage à ${pct(s.m.unemployment)}. Les groupes sociaux attendent vos premières prises de position. »</p></div>`,'3 · Groupes concernés puis réponses des partis','','press'),
  `<div style="text-align:right">${btn('page medias 1','Lire Le Courrier d’Astrée →','projLink')}</div>`
 )

 return pairs(stack(reactPanel,speakPanel),publishedPanel)
}
