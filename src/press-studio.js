// V3 Jalon 3 : Studio Médias (ton + fond + revue de presse à chaud), Atelier du Programme & Personnalité,
// et Frise chronologique des échéances structurantes.

function deadlinesTimeline(s){
 const p=you(),g=s.gov
 const items=[]
 if(s.phase==='formation'){
  items.push({when:date(s.t),tag:'En cours',urgent:true,title:'Investiture du gouvernement',sub:'51\u00a0voix requises · 3 offres max',help:'coalition',action:'deal',cta:'Négocier'})
 }
 if(g&&(s.provisional||s.budgetYear<Math.floor(s.t/4))){
  items.push({when:date(s.t),tag:g.pm===s.me?'Obligatoire':'Session',urgent:g.pm===s.me&&!s.budget,title:'Budget annuel '+(2027+Math.floor(s.t/4)),sub:s.budget?'Proposé : '+frames[s.budget.frame]:'Orientation à arbitrer avant clôture',help:'deadline_budget',action:'page gov 1',cta:'Budget'})
 }
 const nextPledge=g?.pledges?.find(q=>q.status==='ouvert')
 if(nextPledge){
  const rem=nextPledge.due-s.t
  items.push({when:date(nextPledge.due),tag:rem<=0?'Dernier délai':'Dans '+rem+'\u00a0trim.',urgent:rem<=1,title:'Engagement : '+policies[nextPledge.id].title,sub:'Accord de coalition (−13 confiance si rompu)',help:'coalition',action:'law '+nextPledge.id,cta:'Préparer'})
 }
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved){
  const rem=Math.max(0,s.terr.breval.resolveAt-s.t)
  items.push({when:date(s.terr.breval.resolveAt),tag:'Dans '+rem+'\u00a0trim.',urgent:rem<=1,title:'Décision FerroNord (Bréval)',sub:'1 450 emplois · clause emploi & rail',help:'dossier',action:'openBreval',cta:'Dossier'})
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
 const totalCost=round(sum(pols.map(x=>x.once?x.cost/4:x.cost)))
 const alignScore=pols.length?sum(pols.map(x=>limit(65+p.x[x.axis]*x.side*12,18,98)))/pols.length:70
 const coherence=Math.round(limit(alignScore,18,98))
 const coveredZones=new Set(pols.flatMap(x=>x.zones)).size
 const partnerFit=s.parties.filter(q=>q.id!==s.me&&q.seats>0).filter(q=>pols.every(x=>q.x[x.axis]*x.side>=-1)).map(q=>q.tag)
 return {totalCost,coherence,coveredZones,partnerFit}
}

function programWorkshopView(){
 ensureV3(s)
 const p=you(),a=s.phase==='action'
 const diag=programDiagnostic(s)
 const tn=computeTraitsAndNickname(s)
 const orig=ORIGINS.find(o=>o.id===s.profile.originId)||ORIGINS[0]
 const env=computeEnvergure(s)
 const imgGap=p.image?round(distance(p.x,p.image)):0
 const alignPct=Math.round(limit(100-imgGap*26,20,100))
 const alignCls=alignPct>=80?'is-good':alignPct>=55?'is-warn':'is-bad'
 const goalCardsHtml=`<div class="goalGrid">${p.goals.map(g=>{
  const won=p.wins?.includes(g)
  const queued=s.queue.some(b=>b.actor===s.me&&policies[b.id]?.area===g)
  const prog=won?100:queued?55:10
  return `<div class="goalCard ${won?'done':''}">
   <span class="goalIcon">${ic(won?'check':'star',18)}</span>
   <div style="flex:1;min-width:0">
    <div class="line" style="border:0;padding:0"><b>${esc(areas[g])}</b><span class="semPill ${won?'is-good':queued?'is-warn':'is-muted'}">${won?'Loi adoptée':queued?'Texte en file':'Priorité ouverte'}</span></div>
    <small>${won?'Objectif de mandat validé (+crédibilité & envergure).':'Faites voter une loi dans ce domaine pour valider ce pilier.'}</small>
    <div class="microTrack" style="margin:5px 0 0"><i style="width:${prog}%;background:${won?'var(--sem-good)':queued?'var(--sem-warn)':'var(--navy)'}"></i></div>
   </div>
  </div>`
 }).join('')}</div>`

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
     <div class="eyebrow">Diagnostic en direct du programme</div>
     <div class="kpiGrid smallKpi">
      <div class="kpiTile"><span>Cohérence axes</span><strong class="${diag.coherence>=70?'good':diag.coherence<45?'bad':''}">${diag.coherence}/100</strong></div>
      <div class="kpiTile"><span>Impact budg.</span><strong>${signed(diag.totalCost,1)}\u00a0Md/an</strong></div>
      <div class="kpiTile"><span>Portée carte</span><strong>${diag.coveredZones}/6\u00a0rég.</strong></div>
      <div class="kpiTile"><span>Alliés naturels</span><strong style="font-size:.84rem">${diag.partnerFit.length?diag.partnerFit.slice(0,3).join(', '):'Ciblé'}</strong></div>
     </div>
     <small class="muted">${diag.coherence>=70?'Vos trois piliers sont solidement alignés avec votre ligne officielle : vos interventions médias gagnent en crédibilité.':'Écart notable entre vos piliers et vos cinq axes : ajustez un pilier ou tenez un Congrès.'}</small>
    </div>
    ${impactPreview({ap:1,up:['Réaligne ligne & image'],risk:'Coût crédibilité proportionnel au revirement'})}
    ${a?pa('congress','Tenir un congrès (réviser les 5 axes)',1,'soft wide'):''}
   `,'Atelier du programme','','axes')+
   panel('Ligne officielle vs Image perçue',`
    <div class="bipolarLegend"><span><i class="legSolid"></i>Ligne officielle</span><span><i class="legRing"></i>Image perçue</span><span class="semPill ${alignCls}">${alignPct}\u00a0% d’alignement</span></div>
    <div class="bipolarList">${p.x.map((v,i)=>bipolarBar(i,v,p.image?p.image[i]:v,p.color,true)).join('')}</div>
    ${imgGap>=.8?note('Écart programme / image perçue ('+fmt(imgGap)+') : vos sorties médiatiques déplacent la perception publique. Un Congrès permet de réaligner la ligne.'):''}
   `,'5 jauges bipolaires −3 à +3 · ⓘ → En savoir plus','','axes')
  ),
  stack(
   panel('Personnalité, origine & traits dynamiques',`
    <div class="dossierHero partyTint" style="--party-color:${esc(p.color)}">${partyPortrait(s,s.me,76)}<div>
     <div class="eyebrow">Envergure niveau ${env.level}/5 · ${esc(env.title)}</div>
     <h3>${esc(p.leader)}</h3>
     <small>Surnom : <b>« ${esc(tn.nickname)} »</b> · Origine : <b>${esc(orig.name)}</b></small>
    </div></div>
    <p class="muted">${esc(orig.desc)} <i>${esc(orig.bonus)}</i></p>
    <div class="traitList">${tn.traits.map(tr=>`<div class="traitRow">
     <div class="line"><span><b>${esc(tr.label)}</b> <small>${esc(tr.desc)}</small></span><strong>${tr.value}/100</strong></div>
     <div class="track"><i style="width:${tr.value}%;--c:${tr.value>=65?'var(--sem-good)':tr.value>=45?'var(--navy)':'var(--sem-warn)'}"></i></div>
    </div>`).join('')}</div>
    ${actionsBar(a?pa('rally','Réunir les adhérents',1,'soft'):'',a?btn('openFoundation','Fonder / scission','soft'):'',btn('openShare',ic('share')+'Carte de bilan','primary'))}
   `,'Identité vivante · évolue selon vos actes','','press')+
   panel('Objectifs de mandat & Trésorerie',`
    ${goalCardsHtml}
    <div class="kpiGrid twoByThree" style="margin-top:10px">
     <div class="kpiTile"><span>Solde partisan</span><strong>${fmt(p.money,2)}\u00a0M\u00a0C</strong></div>
     <div class="kpiTile"><span>Prochain versement</span><strong>+${fmt(grants(p),2)}\u00a0M\u00a0C</strong></div>
    </div>
   `)
  )
 )
}

function pressStudioView(){
 ensureV3(s)
 const p=you(),a=s.phase==='action'
 const inbox=s.press?.inbox||[],agora=s.press?.agora||[],rev=s.press?.lastReview
 const curFmt=STUDIO_FORMATS.find(f=>f.id===studioFormat)||STUDIO_FORMATS[0]
 const curTone=STUDIO_TONES.find(t=>t.id===pressTone)||STUDIO_TONES[0]
 const curTheme=AGORA_THEMES[studioTheme]||AGORA_THEMES[0]
 const curAngle=curTheme.angles[studioAngle]||curTheme.angles[0]
 const wear=s.press?.lastTopics?.['st_'+curTheme.id]||0
 const alreadyStudio=(s.press?.lastStudioT??-10)>=s.t
 const studioErr=!a?'Attendez la phase d’action.':alreadyStudio?'Déjà une sortie Studio Médias ce trimestre.':p.ap<curFmt.ap?'PA insuffisants.':p.money<curFmt.cost?'Fonds insuffisants.':p.spent+curFmt.cost>6?'Plafond trimestriel atteint.':''

 return pairs(
  stack(
   panel('Studio Médias · Conférence, entretien, tribune & terrain',`
    <div class="studioHeader">${themeVignetteSvg('medias',120,74)}<div>
     <p style="margin:0">Choisissez un <b>format</b>, un <b>sujet</b> et un <b>ton</b> pour peser sur l’opinion. Les rédactions publient une revue de presse à chaud juste après.</p>
    </div></div>
    <div class="eyebrow" style="margin-top:10px">1. Format d’intervention</div>
    <div class="chipRow chipRail">${STUDIO_FORMATS.map(f=>btn('studioFmt '+f.id,f.label+(f.ap?' · 1 PA':' · 0 PA'),'chipBtn '+(studioFormat===f.id?'on':''))).join('')}</div>
    <small class="muted" style="margin:4px 0 10px">${esc(curFmt.desc)}</small>
    <div class="eyebrow">2. Thème & position (fond)</div>
    <div class="chipRow chipRail">${AGORA_THEMES.map((th,ti)=>btn('studioTheme '+ti,th.label,'chipBtn '+(studioTheme===ti?'on':''))).join('')}</div>
    ${wear>=2?note('Thème déjà très répété récemment : usure médiatique active (portée réduite).',true):''}
    <div class="quizOpts" style="margin:8px 0 12px">${curTheme.angles.map((ang,ai)=>`<button type="button" class="quizOpt ${studioAngle===ai?'chosen':''}" data-a="studioAngle ${ai}"><span>${esc(ang.label)}</span><small>« ${esc(ang.text)} »</small></button>`).join('')}</div>
    ${studioFormat==='terrain'?`<div class="eyebrow">Région du discours</div><div class="chipRow chipRail" style="margin-bottom:10px">${REGION_DATA.map((rg,ri)=>btn('studioReg '+ri,rg.short,'chipBtn '+(studioRegion===ri?'on':''))).join('')}</div>`:''}
    <div class="eyebrow">3. Ton de l’intervention</div>
    <div class="toneGrid">${STUDIO_TONES.map(tn=>`<button type="button" class="toneBtn ${pressTone===tn.id?'chosen':''}" data-a="setTone ${tn.id}"><b>${esc(tn.label)}</b><small>${esc(tn.desc)}</small></button>`).join('')}</div>
    ${impactPreview({
     ap:curFmt.ap,
     money:curFmt.cost?fmt(curFmt.cost,2)+' M C':'',
     up:[curTone.cred>0?'Crédibilité':'Dynamique',studioFormat==='terrain'?'Ancrage '+REGION_DATA[studioRegion].short:'Image perçue'],
     down:curTone.cred<0?['Crédibilité / Adversaires']:[],
     risk:wear>=2?'Usure thématique active':Math.sign(p.x[curTheme.axis])&&Math.sign(p.x[curTheme.axis])!==curAngle.dir?'Écart avec votre ligne officielle':''
    })}
    ${btn('launchStudio',ic('mic')+'Lancer : '+curFmt.label+' ('+curTone.label+')','primary wide',studioErr)}
   `,'Studio Médias · 1 sortie / trimestre','','press')+
   panel('Sollicitations presse & invitations (0 PA)',inbox.length?inbox.map(it=>`<div class="item">
    <div class="partyHero" style="margin:0">${portraitSvg(it.media.includes('Radio')?'fig_radio':'fig_courrier',{size:42,accent:'#9c6d27',label:it.media})}<div><b>${esc(it.title)}</b><small>${esc(it.media)} · ${it.status==='open'?'En attente':it.status==='relance'?'Relance immédiate':it.status==='done'?'Traité':'Clos'}</small></div></div>
    ${it.status==='open'||it.status==='relance'?btn('openPress '+it.id,'Répondre','primary'):chip('Clos')}
   </div>`).join(''):'<p class="muted">Aucune sollicitation presse en attente ce trimestre.</p>','Interviews et questions surprises · choix du fond + du ton','','press')
  ),
  stack(
   rev?panel('Revue de presse à chaud · '+esc(rev.format),`
    <p class="briefing"><b>${esc(rev.theme)}</b> · Ton ${esc(rev.tone)}<br>${esc(rev.quote)}</p>
    <div class="reviewList">${rev.items.map(r=>`<div class="reviewCard">${portraitSvg(r.portrait,{size:44,accent:'#10283f',label:r.author})}<div><b>${esc(r.author)}</b> <small>${esc(r.media)}</small><p>${esc(r.text)}</p></div></div>`).join('')}</div>
   `,date(rev.t)+' · Réactions immédiates des rédactions'):'',
   panel('Publier sur L’Agora (0 PA · 1/trim.)',`
    <p class="muted">Prise de position gratuite sur le réseau fictif local. Déplace votre image perçue et déclenche des réactions partisanes.</p>
    ${p.postedAgora?note('Vous avez déjà publié sur L’Agora ce trimestre.'):AGORA_THEMES.map((th,ti)=>{
     const w=s.press?.lastTopics?.['ag_'+th.id]||0
     return `<div class="agoraTheme"><b>${esc(th.label)}</b> ${w>=2?chip('Thème usé','no'):w>=1?chip('Déjà abordé'):''}
     <div class="btns">${th.angles.map((ang,ai)=>btn(`postAgora ${ti} ${ai}`,esc(ang.label),'soft')).join('')}</div></div>`
    }).join('')}
   `,'Réseau public local','','press'),
   panel('Fil de L’Agora',agora.length?agora.map(post=>`<article class="agoraPost">
    <div class="agoraHead"><span class="agoraWho">${partyPortrait(s,post.actor,32)}<b>${esc(post.name)}</b> (${esc(post.tag)})</span><small>${date(post.t)} · ${esc(post.tone)}</small></div>
    <p>${esc(post.text)}</p>
    ${post.reactions?.length?`<div class="agoraReplies">${post.reactions.map(r=>`<div class="agoraReply"><i class="dot" style="--c:${esc(r.color)}"></i><span>${esc(r.text)}</span></div>`).join('')}</div>`:''}
   </article>`).join(''):'<p class="muted">Aucune publication sur L’Agora pour le moment.</p>','Réactions en Astrée')
  )
 )
}
