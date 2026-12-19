const $=q=>document.querySelector(q),root=$('#root'),modal=$('#modal'),helpPop=$('#helpPop'),helpBackdrop=$('#helpBackdrop')
let s=null,page='home',sub=0,edit=null,options=null,setupStep=1,quizAnswers=[1,1,1,1,1,0],settings={volume:25,sound:false,size:1,reduced:false,fast:false,tips:true}
let picking=0,guide=0,activeGroup=0,localError='',mapMode='poll',mapLayer='party',mapDisplayMode='map',mapHighlightLaw='',mSearch='',mArea=-1,mTag='',pickerTarget=null,foundDraft=null,feedbackPage='bureau',portraitFilter='all',figureFilter='all',figureView='grid',pressTone='pedagogique',studioFormat='conference',studioTheme=0,studioAngle=0,studioRegion=0,studioRival=-1,simSelected=[],journalCat=0,govSub=0,journalArchiveIdx=0,pendingChallenge=null,quickSearchQuery=''

let seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1
const icons={
 bureau:'M3 8h18v13H3z M9 8V4h6v4 M3 13q9 4 18 0 M12 14v3',
 parliament:'M2 9l10-6 10 6H2z M5 12v6m4-6v6m6-6v6m4-6v6M2 21h20',
 pouvoir:'M2 9l10-6 10 6H2z M5 12v6m4-6v6m6-6v6m4-6v6M2 21h20',
 gov:'M3 21h18M6 18v-6m12 6v-6M3 11h18M5 11a7 7 0 0 1 14 0M12 4V1m-2 17v-6m4 6v-6',
 country:'M3 5l6-3 6 3 6-3v17l-6 3-6-3-6 3z M9 2v17m6-14v17',
 party:'M13 21v-2a5 5 0 0 0-5-5H7a5 5 0 0 0-5 5v2 M11 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0 M15 4a3.5 3.5 0 0 1 0 7m1 3q6 0 6 7',
 carriere:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 medias:'M5 4h16v15q0 2-2 2H4q-2 0-2-2V9h3M5 4v15M9 8h8M9 12h8M9 16h4',
 journal:'M5 4h16v15q0 2-2 2H4q-2 0-2-2V9h3M5 4v15M9 8h8M9 12h8M9 16h4',
 volOn:'M11 5L6 9H2v6h4l5 4V5z M15.5 8.5a5 5 0 0 1 0 7 M19 5a9.5 9.5 0 0 1 0 14',
 volOff:'M11 5L6 9H2v6h4l5 4V5z M23 9l-6 6 M17 9l6 6',
 save:'M4 3h12l5 5v13H3V3z M8 3v6h8V3M7 21v-7h10v7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',
 settings:'M3 6h4m4 0h10M3 12h11m4 0h3M3 18h6m4 0h8M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M13 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 close:'M5 5l14 14M5 19L19 5',plus:'M12 4v16M4 12h16',check:'M3 13l6 6L21 5',
 folder:'M2 6V4h8l2 3h10v13H2zM2 10h20',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 play:'M7 4l13 8-13 8z',flag:'M5 22V3q4 3 8 0t8 0v11q-4-3-8 0t-8 0',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 2',
 file:'M6 2h8l5 5v15H5V2zM14 2v6h5M9 12h6m-6 4h6',
 price:'M3 19V5m0 14h18M6 15l4-5 4 2 6-7',
 vote:'M2 16h20v5H2z M6 16l-3-5L14 2l7 8-7 6M10 10l3 1 2-5',
 star:'M12 2l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',
 warning:'M12 2l10 19H2z M12 9v5m0 3h.1',coin:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M15 8a5 5 0 1 0 0 8',
 search:'M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16zM21 21l-4.3-4.3',
 mail:'M4 6h16v12H4z M4 7l8 6 8-6',
 mic:'M12 2a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V5a3 3 0 0 1 3-3z M19 10a7 7 0 0 1-14 0 M12 17v4m-4 0h8',
 map:'M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z M12 9h.01',
 share:'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8 M16 6l-4-4-4 4 M12 2v13',
 download:'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4 M7 10l5 5 5-5 M12 15V3',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01'
}
function ic(k,n=20){return `<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]||icons.file}"/></svg>`}
function crest(w=42){
 const leaves=[0,1,2,3,4,5].map(i=>`<path transform="rotate(${i*15} 40 38)" d="M12 38Q3 32 6 25Q13 30 12 38M12 38Q13 28 20 26Q19 35 12 38"/>`).join('')
 return `<svg aria-hidden="true" width="${w}" height="${w*.85}" viewBox="0 0 80 68" fill="currentColor"><g transform="rotate(-73 40 38)">${leaves}</g><g transform="translate(80 0) scale(-1 1) rotate(-73 40 38)">${leaves}</g><path d="M40 1l2.4 6.7h7L44 12l2 7-6-4.1-6 4.1 2-7-5.4-4.3h7zM20 33l20-11 20 11zM21 50h38v3H21zM24 35h5v13h-5zm9 0h5v13h-5zm9 0h5v13h-5zm9 0h5v13h-5z"/><path d="M12 32q1 23 30 30m26-30Q67 55 38 62" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`
}
const btn=(a,label,cls='soft',disabled='')=>`<button type="button" class="${cls}" data-a="${esc(a)}" ${disabled?'disabled title="'+esc(disabled)+'"':''}>${label}</button>`
const iconBtn=(a,k,title)=>`<button type="button" class="icon" data-a="${a}" aria-label="${title}" title="${title}">${ic(k)}</button>`
const infoBtn=(key,label='Aide contextuelle')=>`<button type="button" class="ibtn" data-a="info ${esc(key)}" aria-label="${esc(label)}" title="${esc(label)}"><span>ⓘ</span></button>`
const field=(key,label,values,current,keys=null)=>`<label>${label}<select data-k="${key}">${values.map((v,i)=>`<option value="${esc(keys?keys[i]:i)}" ${(keys?keys[i]:i)==current?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
const input=(k,name,v,len=35,type='text',ph='')=>`<label>${name}<input type="${type}" data-k="${k}" value="${esc(v)}" maxlength="${len}" ${ph?'placeholder="'+esc(ph)+'"':''}></label>`
const note=(body,danger=false)=>`<div class="note ${danger?'danger':''}">${body}</div>`
const chip=(v,c='')=>`<span class="chip ${c}">${v}</span>`
const small=t=>`<div class="eyebrow">${t}</div>`
const row=(k,v,c='')=>`<div class="line ${c}"><span>${k}</span><strong>${v}</strong></div>`
const stack=(...v)=>'<div class="stack">'+v.filter(Boolean).join('')+'</div>'
const actionsBar=(...v)=>'<div class="btns">'+v.filter(Boolean).join('')+'</div>'
const panel=(title,body,sup='',cls='',helpKey='')=>`<section class="panel ${cls}">${helpKey?`<div class="panelHelp">${infoBtn(helpKey,'Explication · '+(HELP[helpKey]?.title||title))}</div>`:''}${sup?small(sup):''}${title?'<h2>'+title+'</h2>':''}${body}</section>`
const pairs=(a,b,c='')=>`<div class="cols ${c}">${a}${b}</div>`
const dot=p=>`<i class="dot" style="--c:${esc(p.color)}"></i>`
const partyName=(i,short=false,withOrient=false)=>{
 const p=s.parties[i]
 if(!p)return ''
 const base=dot(p)+esc(short?p.tag:p.name)
 return withOrient&&p.orientation?`${base} <span class="orient">(${esc(p.orientation)})</span>`:base
}
const pct=(v,d=1)=>fmt(v,d)+'\u00a0%',money=(n,d=2)=>fmt(n,d)+'\u00a0Md\u00a0C'
const you=()=>s.parties[s.me],stage=()=>['action','formation'].includes(s.phase)
const pa=(a,l,n=1,cls='primary',err='')=>{
 const why=err||(!stage()&&a!=='amend'?'Attendez la phase d’action.':you().ap<n?'Points d’action insuffisants.':'')
 return btn(a,l+(n?' · '+n+'\u00a0PA':''),cls,why)+(why?'<small class="block">'+esc(why)+'</small>':'')
}
// Navigation unifiée en 5 pôles respirants (Desktop & Dock mobile)
const nav=[['bureau','Bureau','Bureau'],['country','Atlas','Atlas'],['pouvoir','Pouvoir','Pouvoir'],['medias','Médias','Médias'],['carriere','Carrière','Carrière']]

// Jauge bipolaire -3..+3 (pastille pleine = ligne officielle, anneau creux = image perçue ; fusion concentrique si confondus)
function bipolarBar(axisIdx,val,perceived=null,partyColor='#13263a',showHelp=true){
 const pos=round(((limit(val,-3,3)+3)/6)*100)
 const pPos=perceived!==null?round(((limit(perceived,-3,3)+3)/6)*100):null
 const lbl=axisLabel(axisIdx,val)
 const pLbl=perceived!==null?axisLabel(axisIdx,perceived):''
 const merged=perceived!==null&&Math.abs(perceived-val)<.18
 const gap=perceived!==null&&Math.abs(perceived-val)>=.45
 return `<div class="bipolarRow" style="--party-color:${esc(partyColor)}">
  <div class="bipolarHead"><span>${esc(axes[axisIdx][0])}</span>${showHelp?infoBtn(`axis-${axisIdx}-${limit(Math.round(val),-3,3)+3}`,'Détail '+lbl):''}<span>${esc(axes[axisIdx][1])}</span></div>
  <div class="bipolarTrack" role="img" aria-label="${esc(axes[axisIdx].join(' / '))} : ${esc(lbl)}">
   <span class="bipolarMid"></span>
   ${merged
    ?`<span class="bipolarMerged" style="left:${pos}%" title="Ligne officielle et image perçue alignées : ${esc(lbl)}"></span>`
    :`${pPos!==null?`<span class="bipolarRing" style="left:${pPos}%" title="Image perçue : ${esc(pLbl)}"></span>`:''}<span class="bipolarDot" style="left:${pos}%" title="Ligne officielle : ${esc(lbl)}"></span>`}
  </div>
  <div class="bipolarMeta"><span>Officiel : <b>${esc(lbl)}</b></span>${merged?'<span class="good">Image alignée ●</span>':gap?`<span>Image perçue : <b>${esc(pLbl)}</b></span>`:''}</div>
 </div>`
}

function dynamicHelpContent(key){
 if(key.startsWith('axis-')){
  const [,ai,li]=key.split('-').map(Number)
  const h=axisHelp[ai]?.[li]
  if(h)return {
   title:axes[ai].join(' / ')+' · '+axisLabels[ai][li],
   short:h.sense,
   example:'Exemple concret : '+h.example,
   detail:`<b>Avantage :</b> ${h.pro}<br><b>Risque :</b> ${h.risk}<br><i>Les positions extrêmes modifient les arbitrages et la mobilisation, sans jamais conférer de pouvoir contraire à la Constitution (51 voix pour gouverner, 67 pour réviser).</i>`
  }
 }
 const h=HELP[key]||{title:'Information',short:'Explication contextuelle.',detail:''}
 let example=''
 if(s){
  const p=you()
  if(key==='hemicycle')example=p.seats>=51?`Avec ${p.seats} sièges, votre groupe détient la majorité absolue.`:p.seats>0?`Avec ${p.seats} sièges (${partyStatus(p)}), il vous manque ${51-p.seats} voix pour atteindre 51.`:`Avec 0 siège, vous êtes hors Assemblée : visez le seuil national de 4 % aux prochaines législatives (${date(s.leg-1)}).`
  else if(key==='voteRule')example='Exemple en cours : 25 Pour, 24 Contre et 2 abstentions = 51 présents → la loi passe. Avec 25 Pour et 25 Contre → rejetée.'
  else if(key==='budget')example=`Dette actuelle : ${money(s.m.debt)} (${pct(debtPct(s.m))} du PIB). Coupon moyen : ${pct(s.m.coupon,2)}.`
  else if(key==='dossier')example=s.gov?`Gouvernement en place : ${s.parties[s.gov.pm].leader} (${seats(s,allies(s.gov))} voix). Vous êtes ${inPower(s)?'dans la majorité':'dans l’opposition'}.`:'Le pays est actuellement en affaires courantes.'
  else if(key==='migration')example=`Astrée compte ${fmt(s.demo.residents/1e6,2)} M de résidents, dont ${fmt(s.demo.residents*s.demo.activeShare/1e6,2)} M d’actifs et ${fmt(s.demo.voters/1e6,2)} M d’électeurs inscrits.`
 }
 return {...h,example}
}

function toolsUI(home=false){return `<div class="tools">${home?'':iconBtn('openSearch','search','Recherche rapide (⌘K)')}${btn('toggleSound',ic(settings.sound?'volOn':'volOff'),'icon '+(settings.sound?'soundOn ':'')+(home?'':'hideMobTool'))}${home?'':iconBtn('saves','save','Sauvegardes')}${iconBtn('help','help','Encyclopédie & Conseiller')}${iconBtn('settings','settings','Réglages')}</div>`}
function homeScreen(){
 const chalBox=pendingChallenge?`<div class="challengeBanner">
  <div class="eyebrow">Défi partagé détecté · Graine #${pendingChallenge.seed}</div>
  <p><b>${esc(profiles[pendingChallenge.party]?.name||'Parti')}</b> · Format ${esc(modes[pendingChallenge.mode]||'Mandat')} (${esc(DIFFS[diffKey(pendingChallenge.diff)].name)})</p>
  ${actionsBar(btn('acceptChallenge',ic('play')+'Relever ce défi','primary'),btn('dismissChallenge','Ignorer','soft'))}
 </div>`:''
 return `<div class="home"><div class="homeTop">${toolsUI(true)}</div><div class="titleblock">
 <div class="seal"><span></span>${crest(83)}<span></span></div>
 <h1>République</h1>
 <div class="motto">Stratégie politique</div>
 ${chalBox}
 <div class="menu">${s
  ?btn('resume',ic('play')+'Reprendre la partie','primary large')+'<div class="resumeMeta">'+esc(you().name)+' · '+date(s.t)+'</div>'+btn('quickStart',ic('star')+'Partie rapide','paper large')+btn('setup',ic('plus')+'Configurer une partie','paper large')
  :btn('quickStart',ic('play')+'Jouer maintenant','primary large')+btn('setup',ic('plus')+'Configurer ma partie','paper large')}
 ${btn('tutorial',ic('book')+'Initiation guidée','paper large')}
 ${btn('saves',ic('folder')+'Charger une sauvegarde','text large')}
 </div></div><div class="stamp">Astrée &nbsp; ◆ &nbsp; Simulation politique</div></div>`
}

function startSettings(tutorial=false){
 const sd=seed()
 options={...defaults,seed:sd,mode:tutorial?0:2,scenario:-1,diff:tutorial?'decouverte':'standard',founder:false,homeRegion:0,portraitId:'p01',originId:'maire',custom:clone(profiles[0])}
 setupStep=1
 quizAnswers=[1,1,1,1,1,0]
 page='setup';render()
}

function setupPreview(o){
 if(o.scenario===-1)return generateContext(o.seed,o.mode,o.diff)
 const sc=scenarios[o.scenario],ds=DIFFS[diffKey(o.diff)]
 return {
  random:false,title:sc[0],desc:sc[1],seats:sc[2],
  debt:sc[3],inflation:round(Math.max(.5,sc[4]+ds.infl)),unemployment:round(Math.max(3.5,sc[5]+ds.unemp)),
  growth:round(sc[6]+ds.growth),startT:o.mode===1||o.scenario===1?10:0,leg:o.mode===4?12:16,
  earlyElection:o.mode===1||o.scenario===1
 }
}

function axisInputs(p,prefix='x',showHelp=true){
 return axes.map((a,j)=>{
  const val=limit(Math.round(p.x[j]),-3,3)
  const h=axisHelp[j][val+3]
  return `<div class="axisControl">
   <div class="axisHead"><span><b>${a.join(' / ')}</b></span>${showHelp?infoBtn(`axis-${j}-${val+3}`,'Détail de la position : '+axisLabels[j][val+3]):''}</div>
   <select data-k="${prefix}${j}" aria-label="${a.join(' / ')}">${AXIS_LEVELS.map((lv,k)=>`<option value="${lv}" ${lv===val?'selected':''}>${esc(axisLabels[j][k])}</option>`).join('')}</select>
   <small class="axisHint">${esc(h.sense)}</small>
  </div>`
 }).join('')
}

function setupScreen(){
 const o=options,c=o.custom,prev=setupPreview(o),isFounder=o.founder||o.mode===4
 const baseProfile=profiles[o.me]||profiles[0]
 const rupture=isFounder?0:round(distance(c.x,baseProfile.x)+c.goals.filter(g=>!baseProfile.goals.includes(g)).length*.35)
 const mInfo=modeMeta[o.mode],dInfo=DIFFS[diffKey(o.diff)]
 const remainingQuarters=prev.leg-prev.startT
 const stepper=`<div class="stepper" role="tablist" aria-label="Étapes de création">
  ${[['1','Format & contexte'],['2','Parti ou fondation'],['3','Identité & programme']].map(([num,lbl],idx)=>
   `<button type="button" class="stepbtn ${setupStep===idx+1?'on':setupStep>idx+1?'done':''}" data-a="setupStep ${idx+1}"><i>${num}</i><span>${lbl}</span></button>`
  ).join('')}
 </div>`

 let body=''
 if(setupStep===1){
  body=pairs(
   stack(
    panel('Format et difficulté',`
     <div class="modeGrid">${modeMeta.map(m=>`<button type="button" class="modeCard ${o.mode===m.id?'chosen':''}" data-a="pickMode ${m.id}">
      <strong>${esc(m.name)}</strong><small>${esc(m.desc)}</small>
      <div class="modeMeta"><span><b>Objectif :</b> ${esc(m.objective)}</span><span><b>Échéance :</b> ${esc(m.length)}</span></div>
     </button>`).join('')}</div>
     <div class="diffRow"><div class="eyebrow">Difficulté (mêmes 3 PA et 6 M C pour tous les partis)</div>
     <div class="diffGrid">${DIFF_KEYS.map(dk=>{const d=DIFFS[dk];return `<button type="button" class="diffBtn ${o.diff===dk?'chosen':''}" data-a="pickDiff ${dk}"><b>${esc(d.name)}</b></button>`}).join('')}</div>
     <p class="note">${esc(dInfo.desc)}</p></div>
    `,'Étape 1 / 3','','axes')
   ),
   stack(
    panel('Contexte d’Astrée',`
     <div class="contextToggle">
      ${btn('pickScene -1','Situation aléatoire (défaut)',o.scenario===-1?'primary':'soft')}
      ${btn('pickScene 0','Scénarios historiques',o.scenario>=0?'primary':'soft')}
     </div>
     ${o.scenario===-1?`<div class="seedBar">${input('seed','Graine reproductible',o.seed,12,'number')}${btn('rerollSeed','Nouveau tirage','soft')}</div>`
     :field('scenario','Scénario de référence',scenarios.map((x,i)=>(['A','B','C'][i])+' · '+x[0]),o.scenario)}
     <div class="briefing">
      <div class="briefHead"><h3>${esc(prev.title)}</h3>${chip(remainingQuarters+' trimestres avant législatives',prev.earlyElection?'no':'')}</div>
      <p>${esc(prev.desc)}</p>
      ${prev.earlyElection?note('Élection rapprochée : les objectifs et délais sont adaptés aux '+remainingQuarters+' trimestres disponibles.',true):''}
      <div class="miniStats">
       <span><small>Inflation</small><b>${pct(prev.inflation)}</b></span>
       <span><small>Chômage</small><b>${pct(prev.unemployment)}</b></span>
       <span><small>Croissance</small><b>${pct(prev.growth)}</b></span>
       <span><small>Dette / PIB</small><b>${pct(prev.debt/5)}</b></span>
      </div>
      <div class="eyebrow" style="margin-top:12px">Parlement issu du contexte · 100 sièges</div>
      <div class="seatChips">${profiles.map((p,i)=>prev.seats[i]>0?`<span class="seatChip">${dot(p)}${p.tag} <b>${prev.seats[i]}</b></span>`:`<span class="seatChip muted">${dot(p)}${p.tag} 0</span>`).join('')}</div>
     </div>
     ${actionsBar(btn('setupStep 2','Choisir mon parti →','primary wide large'))}
    `,'Tirage reproductible · conservé au retour arrière')
   ),'setupgrid'
  )
 }else if(setupStep===2){
  const sel=profiles[o.me]||profiles[0]
  body=pairs(
   panel('Choisissez une formation ou fondez un mouvement',`
    <div class="contextToggle">
     ${btn('founderMode 0','Reprendre un parti existant',!isFounder?'primary':'soft',o.mode===4?'Le format Percée démarre par une fondation à 0 siège.':'')}
     ${btn('founderMode 1','Fonder un nouveau mouvement (0 siège)',isFounder?'primary':'soft')}
    </div>
    ${isFounder?`<div class="briefing"><h3>Mouvement émergent · 0 siège au départ</h3>
     <p>Vous démarrez hors de l’Assemblée avec une antenne locale, 1 400 sympathisants et 4,2 M C. Recrutez, répondez à la presse et menez campagne pour franchir le seuil national de 4 % aux législatives (${remainingQuarters} trimestres).</p>
     ${field('homeRegion','Région d’ancrage initial',REGION_DATA.map(r=>r.name+' · '+r.summary),o.homeRegion)}</div>`:
    `<p class="muted">Les sièges sont hérités du dernier scrutin. Il faut <b>51 voix</b> pour gouverner et au moins <b>5 députés</b> pour former un groupe parlementaire.</p>
    <div class="parties">${profiles.map((p,i)=>{
     const st=prev.seats[i]
     const grpTag=st>=5?'Groupe':st>0?'Non-inscrits':'Hors Assemblée'
     return `<button type="button" class="pick partyTint ${o.me===i?'chosen':''}" style="--party-color:${esc(p.color)}" data-a="pick ${i}">${portraitSvg('party_'+i,{size:48,accent:p.color,label:p.leader})}<span><b>${esc(p.name)}</b> <span class="chip">${esc(p.orientation)}</span><small>${esc(p.leader)} · ${esc(p.line)} · ${grpTag}</small></span><strong>${st}\u00a0s.</strong></button>`
    }).join('')}</div>`}
   `,'9 formations distinctes · de l’extrême gauche à l’extrême droite','','hemicycle'),
   stack(
    panel(isFounder?'Votre futur mouvement':'Dossier de campagne · '+sel.name,isFounder?`
     <p>À l’étape suivante, choisissez votre portrait, votre parcours d’origine, le nom, le sigle, la couleur, les trois priorités et les cinq axes de votre mouvement ou répondez au questionnaire d’arbitrages.</p>
     ${row('Sièges au départ','0 / 100 (hors Assemblée)')}
     ${row('Région d’ancrage',REGION_DATA[o.homeRegion].name)}
     ${row('Objectif','Franchir les 4\u00a0% nationaux')}
     ${actionsBar(btn('setupStep 3','Configurer identité et programme →','primary wide large'),btn('setupStep 1','← Retour au contexte','soft wide'))}
    `:`
     <div class="dossierHero partyTint" style="--party-color:${esc(sel.color)}">
      ${portraitSvg('party_'+o.me,{size:88,accent:sel.color,label:sel.leader})}
      <div style="flex:1;min-width:0">
       <span class="chip">${esc(sel.orientation)}</span>
       <h3>${esc(sel.leader)}</h3>
       <small>${esc(sel.line)} · ${prev.seats[o.me]}\u00a0/\u00a0100 sièges (${prev.seats[o.me]>=5?'Groupe parlementaire':prev.seats[o.me]>0?'Non-inscrits':'Hors Assemblée'})</small>
       <div class="track" style="height:8px;margin-top:6px"><i style="width:${prev.seats[o.me]}%;--c:${esc(sel.color)}"></i></div>
      </div>
     </div>
     <div class="strongholdWrap">
      <div>
       <p style="margin:0 0 6px;font-size:.9rem">${esc(sel.atypical)}</p>
       <small><b>Électorat :</b> ${esc(sel.electorate)}</small>
       <small><b>Priorités :</b> ${sel.goals.map(g=>areas[g]).join(' · ')}</small>
      </div>
      <div>${strongholdMiniMap(o.me)}<small style="text-align:center">Bastions régionaux</small></div>
     </div>
     <div class="eyebrow">Alliés naturels & lignes rouges</div>
     <div class="partnerBadgeRow">${profiles.filter(q=>sel.alliesHint.includes(q.tag)).map(q=>`<span class="partnerChip" style="--party-color:${esc(q.color)}">${portraitSvg('party_'+q.id,{size:24,accent:q.color,label:q.leader})}${esc(q.tag)} · ${esc(q.leader.split(' ')[0])}</span>`).join('')}</div>
     <div class="partnerBadgeRow">${sel.redLines.split(/ ou |, /).map(rl=>`<span class="redLineChip">✕ ${esc(rl.trim())}</span>`).join('')}</div>
     <div class="eyebrow" style="margin-top:10px">Positionnement sur les 5 axes (−3 à +3)</div>
     <div class="bipolarList">${sel.x.map((v,j)=>bipolarBar(j,v,null,sel.color,false)).join('')}</div>
     ${actionsBar(btn('beginKeep',ic('play')+'Garder la ligne du parti et commencer','primary wide large'),btn('setupStep 3','Personnaliser identité & programme →','soft wide'),btn('setupStep 1','← Retour au contexte','text wide'))}
    `,'Dossier de campagne')
   ),'setupgrid'
  )
 }else{
  const curPid=o.portraitId||'p01'
  const curOrig=o.originId||'maire'
  const shownPortraits=PORTRAIT_GALLERY.filter(pt=>portraitFilter==='all'||pt.gender===portraitFilter)
  const origSpec=ORIGINS.find(x=>x.id===curOrig)||ORIGINS[0]
  body=pairs(
   stack(
    panel('Identité, portrait et programme',`
     <p class="muted">${isFounder?'Définissez votre nouveau mouvement (0 siège). Vos choix sont conservés si vous revenez en arrière.':'Ligne héritée : <b>'+esc(baseProfile.name)+' ('+esc(baseProfile.orientation)+')</b>. Choisissez votre portrait, votre origine politique, vos priorités et vos cinq axes.'}</p>
     <div class="eyebrow">Portrait du dirigeant (16 portraits Ligne Claire)</div>
     <div class="chipRow chipRail" style="margin-bottom:8px">
      ${btn('portraitFilter all','Tous (16)','chipBtn '+(portraitFilter==='all'?'on':''))}
      ${btn('portraitFilter F','Femmes (8)','chipBtn '+(portraitFilter==='F'?'on':''))}
      ${btn('portraitFilter H','Hommes (8)','chipBtn '+(portraitFilter==='H'?'on':''))}
     </div>
     <div class="portraitGrid">${shownPortraits.map(pt=>`<button type="button" class="portraitTile ${curPid===pt.id?'chosen':''}" data-a="pickPortrait ${pt.id}" aria-label="${esc(pt.name)} · ${esc(pt.style)}">${portraitSvg(pt.id,{size:54,accent:curPid===pt.id?c.color:'#9c6d27',label:pt.name})}<span>${esc(pt.name.split(' ')[0])}</span><small>${esc(pt.age)}</small></button>`).join('')}</div>
     <div class="eyebrow" style="margin-top:14px">Parcours d’origine</div>
     <div class="originGrid">${ORIGINS.map(og=>`<button type="button" class="originBtn ${curOrig===og.id?'chosen':''}" data-a="pickOrigin ${og.id}"><b>${esc(og.name)}</b><small>${esc(og.tag)}</small></button>`).join('')}</div>
     <p class="note"><b>${esc(origSpec.name)} :</b> ${esc(origSpec.desc)} <i>${esc(origSpec.bonus)}</i></p>
     ${(()=>{const at=atypicalProfileNote(curOrig,c.x);return at?`<div class="note atypicalNote"><span class="semPill is-warn">${esc(at.badge)}</span> ${esc(at.text)}</div>`:''})()}
     <div class="form two">
      ${input('name','Nom du parti',c.name)}
      ${input('tag','Sigle (5 car. max)',c.tag,5)}
      ${input('leader','Dirigeant',c.leader)}
      ${input('color','Couleur',c.color,7,'color')}
     </div>
     ${field('personal','Objectif personnel',['Aucun objectif fixe','Diriger le gouvernement','Remporter la présidence','Faire adopter deux textes','Obtenir mes premiers sièges (≥ 4 %)'],o.personal)}
     ${isFounder?field('homeRegion','Région d’ancrage',REGION_DATA.map(r=>r.name),o.homeRegion):''}
     <div class="form three">${c.goals.map((v,i)=>field('g'+i,'Priorité '+(i+1),areas,v)).join('')}</div>
     <div class="eyebrow" style="margin-top:14px">Positions sur les 5 axes (7 niveaux)</div>
     <div class="axisStack">${axisInputs(c,'x',true)}</div>
     ${!isFounder?note(rupture>0?`<b>Coût de rupture politique : ${fmt(rupture)}</b> · S’écarter de la ligne héritée réduit la cohésion initiale et recalcule la confiance des partenaires.`:'<b>Aucune rupture politique (0,0)</b> · Vous restez fidèle à la ligne héritée du parti.',rupture>=1.8):note('Orientation estimée de votre mouvement : <b>'+esc(inferOrientation(c.x))+'</b>.')}
     ${actionsBar(btn('begin',ic('play')+'Commencer la partie','primary wide large'),!isFounder?btn('resetLine','Garder la ligne du parti','soft wide'):'',btn('setupStep 2','← Changer de parti','text wide'))}
     ${s?'<small>La partie actuelle sera conservée dans « Partie précédente ».</small>':''}
    `,'Étape 3 / 3 · Visible et conservée','','axes')
   ),
   stack(
    panel('Questionnaire d’arbitrages',`
     <p class="muted">Six dilemmes concrets traduisent vos choix en positions sur les cinq axes et en priorités. Appliquez ensuite le résultat et ajustez librement.</p>
     ${QUIZ.map((q,qi)=>`<div class="quizItem">
      <strong>${qi+1}. ${esc(q.title)}</strong>
      <p>${esc(q.prompt)}</p>
      <div class="quizOpts">${q.options.map((opt,oi)=>`<button type="button" class="quizOpt ${quizAnswers[qi]===oi?'chosen':''}" data-a="quiz ${qi} ${oi}">
       <span>${esc(opt.label)}</span><small>${esc(opt.explain)}</small>
      </button>`).join('')}</div>
     </div>`).join('')}
     ${btn('applyQuiz','Traduire mes réponses sur les axes et priorités','primary wide')}
    `,'Aide au positionnement')
   ),'setupgrid'
  )
 }

 return `<div class="setup"><header class="simple">${btn('home',crest()+'République','brand')}${toolsUI(true)}</header>
 <div class="wrap"><div class="heading"><div>${small('République d’Astrée · '+mInfo.name+' · '+dInfo.name)}<h1>Nouvelle partie</h1></div>${btn('home','Retour au menu','soft')}</div>
 ${stepper}${body}</div></div>`
}

function turnButton(compact=false){
 const labels=compact
  ?{formation:'Former',action:'Clore',vote:you().seats?'Voter':'Séance',résultat:'Résultat',signature:'Signer',duel:'Duel',présidence:'Résultat',bilan:'Bilan',rapport:'Bilan'}
  :{formation:'Former un gouvernement',action:'Clore le trimestre',vote:you().seats?'Rejoindre le vote':'Observer la séance',résultat:'Voir le résultat',signature:'Promulgation',duel:'Second tour',présidence:'Présidentielle',bilan:'Bilan électoral',rapport:'Bilan trimestriel'}
 return btn(s.phase==='formation'?'deal':s.phase==='action'?'closeTurn':'page bureau',ic(s.phase==='action'?'time':'vote',compact?16:18)+labels[s.phase],compact?'primary compactTurn':'primary')
}

function header(){
 const p=you()
 return `<header class="gamebar"><div class="inside">
  ${btn('home',crest(34)+'<span class="brandTxt">République</span>','brand')}
  <nav class="deskNav" aria-label="Navigation principale">${nav.map(([key,n])=>btn('page '+key,ic(key,18)+n,'navbtn '+(page===key?'on':''))).join('')}</nav>
  <div class="mobQuick">${stage()?`<span class="mobAp" aria-label="${p.ap} points d’action">${p.ap} PA</span>`:''}${stage()||page!=='bureau'?turnButton(true):''}</div>
  ${toolsUI()}
 </div></header>`
}

function mobileDock(){
 return `<nav class="mobileDock" aria-label="Navigation mobile">${nav.map(([key,full,short])=>`<button type="button" class="dockBtn ${page===key?'on':''}" data-a="page ${key}" aria-label="${full}">${ic(key,19)}<span>${short}</span></button>`).join('')}</nav>`
}

function feedbackStrip(){
 const f=s.feedback
 if(!f||f.t!==s.t)return ''
 const samePage=feedbackPage===page
 if(!samePage){
  return `<div class="feedbackMini" role="status"><span><b>${esc(f.title)}</b> · ${esc(f.immediate)}</span>${btn('dismissFeedback','×','icon smallIcon')}</div>`
 }
 return `<div class="feedbackStrip" role="status">
  <div class="fbHead"><strong>${ic('check',18)}<span>${esc(f.title)}</span></strong>${btn('dismissFeedback','×','icon smallIcon')}</div>
  <div class="fbGrid">
   <div><span class="fbTag now">Immédiat</span><p>${esc(f.immediate)}</p></div>
   <div><span class="fbTag wait">À suivre</span><p>${esc(f.pending)}</p></div>
   <div><span class="fbTag where">Où suivre</span><p>${esc(f.where)}</p></div>
  </div>
 </div>`
}

function layout(){
 const navHit=nav.find(a=>a[0]===page)||nav[0]
 const title=page==='bureau'&&!stage()?({duel:'Présidentielle',présidence:'Résultats présidentiels',bilan:'Législatives',rapport:'Fin du trimestre',vote:you().seats?'Séance publique':'Séance (observateur)',signature:'Présidence',résultat:'Résultat du vote'})[s.phase]:navHit[1]
 const p=you()
 const roleLabel=getPlayerTitle(s)
 const season=quarterSeason(s.t)
 const mainHtml=page==='bureau'?(stage()?desk():procedure())
  :page==='country'?country()
  :page==='pouvoir'?pouvoirView()
  :page==='medias'?mediasView()
  :carriereView()
 return header()+`<div class="wrap viewEnter"><div class="heading"><div><div class="meta">${date(s.t)} · <span class="seasonTag">${esc(season.short)}</span><i></i>${modes[s.mode]} (${esc(DIFFS[diffKey(s.diff)].name)})<i></i>${partyName(s.me,true)} · ${p.seats}\u00a0siège${p.seats>1?'s':''} · <b>${esc(roleLabel)}</b></div><h1>${title}</h1></div><div class="right deskRight">${stage()?`<span class="actioncount" title="Points d’action restants ce trimestre"><span>${[0,1,2].map(j=>'<i class="'+(p.ap>j?'full':'')+'"></i>').join('')}</span>${p.ap}\u00a0PA</span>`:''}${stage()||page!=='bureau'?turnButton():''}</div></div>
 ${localError?note(localError,true):''}
 ${s.learn?lesson():''}
 ${feedbackStrip()}
 ${mainHtml}
 <footer><span>Astrée · ${fmt((s.demo?.residents||32000000)/1e6,2)}\u00a0M résidents (${fmt((s.demo?.voters||29800000)/1e6,2)}\u00a0M électeurs)</span><span>République · Graine #${s.config.seed}</span></footer></div>${mobileDock()}`
}

function lesson(){
 const p=you(),need=Math.max(0,51-p.seats)
 let text='',cta=''
 if(!stage()){
  text=s.phase==='rapport'?'Lisez le bilan en distinguant les effets comptables certains des interprétations politiques.':'Comparez les voix et la règle (51 présents et plus de Pour que de Contre). Voter ne coûte aucun PA.'
 }else if(p.seats===0){
  text=`Vous dirigez un mouvement hors Assemblée (0 siège). Recrutez en ${REGION_DATA[p.homeRegion||0].name}, répondez à la presse et menez campagne pour franchir les 4 % avant le ${date(s.leg-1)}.`
  cta=btn('page party 1','Actions de terrain')
 }else if(s.phase==='formation'){
  const partner=by(seatedIds(s).filter(i=>i!==s.me),i=>closeness(p,s.parties[i])+s.parties[i].seats)[0]
  const pName=partner!==undefined?s.parties[partner].name+' ('+s.parties[partner].seats+' sièges)':'un partenaire'
  text=p.seats>=51?`Vous disposez déjà de ${p.seats} sièges (majorité absolue). Ouvrez l’accord pour investir votre gouvernement.`:`Vous avez ${p.seats} sièges : il vous manque ${need} voix pour obtenir la confiance. Examinez ${pName} ou choisissez l’opposition.`
  cta=btn('deal','Ouvrir les négociations')
 }else if(guide===2||(!s.queue.some(b=>b.actor===s.me)&&s.crisis&&s.crisis.answer===null)){
  text=`Le dossier prioritaire (« ${events.find(e=>e.id===s.crisis.id).title} ») attend votre décision. Vous pouvez aussi rechercher une mesure au Parlement et déposer un texte (1 PA).`
  cta=btn('page parliament 1','Rechercher une mesure')
 }else{
  text='Quand vos arbitrages sont prêts, cliquez sur « Clore le trimestre » : les autres partis jouent à leur tour, puis les textes viennent au vote.'
  cta=btn('closeTurn','Clore le trimestre')
 }
 return `<div class="lesson"><div><b>Initiation guidée</b> · ${text}</div>${actionsBar(cta,btn('skip','Quitter le guide','text'))}</div>`
}
