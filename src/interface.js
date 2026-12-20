const $=q=>document.querySelector(q),root=$('#root'),modal=$('#modal'),helpPop=$('#helpPop'),helpBackdrop=$('#helpBackdrop')
let s=null,page='home',sub=0,edit=null,options=null,setupStep=1,quizAnswers=[1,1,1,1,1,0],settings={volume:25,sound:false,size:1,reduced:false,fast:false,tips:true}
let picking=0,guide=0,activeGroup=0,localError='',mapMode='poll',mapLayer='party',mapDisplayMode='map',mapHighlightLaw='',mSearch='',mArea=-1,mTag='',pickerTarget=null,foundDraft=null,feedbackPage='bureau',portraitFilter='all',figureFilter='all',figureView='grid',pressTone='pedagogique',studioFormat='conference',studioTheme=0,studioAngle=0,studioRegion=0,studioRival=-1,simSelected=[],journalCat=0,govSub=0,journalArchiveIdx=0,pendingChallenge=null,quickSearchQuery=''
let setupCustomize=false,setupQuizMode=false,setupQuizStep=0,setupQuizSet=null,setupManualAxes=[],setupCompareParty=-1,setupShowScenarios=false
let budgetChoiceKey='maintain',primeChoiceKey='range',coalStep=1,coalDraftA=null,coalDraftB=null,coalCompare=false
let lawSub='mine',lawPage=0,lawRegion=-1,lawCompare=[],lockFund=false,medTopic=-1,medShowFormats=false,electionTab=0,lastScrollY=0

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

function resumeStake(st){
 if(!st)return ''
 if(st.phase==='formation')return 'Consultations pour former un gouvernement'
 if(st.phase==='vote')return 'Séance parlementaire en cours'
 if(st.phase==='résultat')return 'Résultat d’un scrutin à suivre'
 if(st.phase==='bilan')return 'Résultats législatifs'
 if(st.phase==='rapport')return 'Bilan du trimestre'
 if(typeof detectBudgetConflict==='function'){const cf=detectBudgetConflict(st);if(cf&&cf.hasConflict&&cf.mainDissenter)return 'Budget contesté par '+cf.mainDissenter.tag}
 if(st.terr?.breval?.stage>=1&&!st.terr.breval.resolved&&st.terr.breval.stance===null)return 'Dossier Aciéries de Bréval'
 if(st.crisis&&st.crisis.answer===null){const ev=events.find(e=>e.id===st.crisis.id);if(ev)return ev.title}
 return st.parties[st.me]?.seats===0?'Implantation hors Assemblée':'Session '+quarterSeason(st.t).short.toLowerCase()
}

function toolsUI(home=false){
 const sndLbl=settings.sound?'Couper le son':'Activer le son'
 return `<div class="tools">${home?'':iconBtn('openSearch','search','Recherche rapide (⌘K / Ctrl+K)')}<button type="button" class="icon ${settings.sound?'soundOn ':''}${home?'':'hideMobTool'}" data-a="toggleSound" aria-label="${sndLbl}" aria-pressed="${settings.sound?'true':'false'}" title="${sndLbl}">${ic(settings.sound?'volOn':'volOff')}</button>${home?'':iconBtn('saves','save','Sauvegardes')}${iconBtn('help','help','Encyclopédie et règles')}${iconBtn('settings','settings','Réglages et accessibilité')}</div>`
}
function homeScreen(){
 const chalBox=pendingChallenge?`<div class="challengeBanner">
  <div class="eyebrow">Défi partagé · Graine #${pendingChallenge.seed}</div>
  <p><b>${esc(profiles[pendingChallenge.party]?.name||'Parti')}</b> · Format ${esc(modes[pendingChallenge.mode]||'Mandat')} (${esc(DIFFS[diffKey(pendingChallenge.diff)].name)})</p>
  ${actionsBar(btn('acceptChallenge',ic('play')+'Relever ce défi','primary'),btn('dismissChallenge','Ignorer','soft'))}
 </div>`:''
 const activeStake=s?resumeStake(s):''
 return `<div class="home"><div class="homeTop">${toolsUI(true)}</div><div class="titleblock">
 <div class="seal"><span></span>${crest(83)}<span></span></div>
 <h1>République</h1>
 <div class="motto">Stratégie politique</div>
 ${chalBox}
 <div class="menu">${s
  ?btn('resume',ic('play')+'Reprendre la partie','primary large')+'<div class="resumeMeta">'+esc(you().name)+' · '+date(s.t)+'<small style="font-weight:400;color:#2e4861">'+esc(activeStake)+'</small></div>'+btn('quickStart',ic('star')+'Partie rapide','paper large')+btn('setup',ic('plus')+'Configurer une partie','paper large')
  :btn('quickStart',ic('play')+'Partie rapide','primary large')+btn('setup',ic('plus')+'Configurer une partie','paper large')}
 ${btn('tutorial',ic('book')+'Initiation guidée','paper large')}
 ${btn('saves',ic('folder')+'Charger une sauvegarde','text large')}
 </div>
 <div class="homeExplain">
  <b>Partie rapide</b> : une législature de 16 trimestres (15–25 min) en Standard.<br>
  <b>Initiation guidée</b> : premiers pas accompagnés, sans jamais écraser une carrière en cours.<br>
  <span style="color:var(--ink-muted)">Sauvegarde automatique dans votre navigateur (export JSON possible à tout moment).</span>
 </div></div><div class="stamp">Astrée &nbsp; ◆ &nbsp; Simulation politique</div></div>`
}

function startSettings(tutorial=false){
 const sd=seed()
 options={...defaults,seed:sd,mode:tutorial?0:2,scenario:-1,diff:tutorial?'decouverte':'standard',founder:false,homeRegion:0,portraitId:'party_0',originId:'maire',challenge:null,expandedLandscape:false,custom:clone(profiles[0])}
 setupStep=1
 setupCustomize=false
 setupQuizMode=false
 setupQuizStep=0
 setupQuizSet=pickQuizSet(sd)
 setupManualAxes=[]
 setupCompareParty=-1
 setupShowScenarios=false
 quizAnswers=[null,null,null,null,null,null]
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
 const qSet=setupQuizSet||pickQuizSet(o.seed)
 const stepper=`<div class="stepper" role="tablist" aria-label="Étapes de création">
  ${[['1','Format et contexte'],['2','Parti ou fondation'],['3','Identité et programme']].map(([num,lbl],idx)=>
   `<button type="button" class="stepbtn ${setupStep===idx+1?'on':setupStep>idx+1?'done':''}" data-a="setupStep ${idx+1}"><i>${num}</i><span>${lbl}</span></button>`
  ).join('')}
 </div>`

 let body=''
 if(setupStep===1){
  body=pairs(
   stack(
    panel('Format et difficulté',`
     <div class="modeGrid">${modeMeta.map(m=>`<button type="button" class="modeCard ${o.mode===m.id&&!o.challenge?'chosen':''}" data-a="pickMode ${m.id}">
      <strong>${esc(m.name)}</strong><small>${esc(m.desc)}</small>
      <div class="modeMeta">
       <span><b>Objectif :</b> ${esc(m.objective)}</span>
       <span><b>Durée :</b> ${esc(m.length)}</span>
       <span><b>Rôle initial :</b> ${esc(m.role)}</span>
       <span><b>Fin :</b> ${esc(m.endCondition)}</span>
      </div>
     </button>`).join('')}</div>
     <div class="eyebrow" style="margin-top:14px">Défis ciblés (optionnel)</div>
     <div class="challengeGrid">${CHALLENGES_V6.map(ch=>`<button type="button" class="challengeCard ${o.challenge===ch.id?'chosen':''}" data-a="pickChallenge ${ch.id}">
      <strong>${esc(ch.name)}</strong>
      <small>${esc(ch.duration)} · ${esc(ch.role)}</small>
      <small style="margin-top:4px;color:var(--ink)">${esc(ch.desc)}</small>
     </button>`).join('')}</div>
     <div class="diffRow"><div class="eyebrow">Niveau de difficulté (3 points d’action et 6\u00a0M\u00a0C de plafond pour tous)</div>
     <div class="diffGrid">${DIFF_KEYS.map(dk=>{const d=DIFFS[dk];return `<button type="button" class="diffBtn ${o.diff===dk?'chosen':''}" data-a="pickDiff ${dk}"><b>${esc(d.name)}</b></button>`}).join('')}</div>
     <p class="note"><b>${esc(dInfo.name)} :</b> ${esc(dInfo.desc)}<br><small style="margin-top:4px">${esc(dInfo.contrast)}</small></p></div>
    `,'Étape 1 / 3','','formats')
   ),
   stack(
    panel('Contexte d’Astrée',`
     <div class="briefing" style="margin-top:0">
      <div class="briefHead"><h3>${esc(prev.title)}</h3>${chip(remainingQuarters+'\u00a0trimestres avant législatives',prev.earlyElection?'no':'')}</div>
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
     <div class="contextToggle" style="margin:10px 0">
      ${btn('pickScene -1','Situation aléatoire (défaut)',o.scenario===-1?'primary':'soft')}
      ${btn('toggleScenes','Choisir un contexte',o.scenario>=0||setupShowScenarios?'primary':'soft')}
     </div>
     ${(setupShowScenarios||o.scenario>=0)?`<div style="margin:8px 0">${field('scenario','Scénario de référence',scenarios.map((x,i)=>(['A','B','C'][i])+' · '+x[0]),Math.max(0,o.scenario))}</div>`:''}
     ${o.scenario===-1?`<details><summary>Options avancées (tirage et graine)</summary><div class="seedBar" style="margin-top:8px">${input('seed','Numéro de tirage (graine)',o.seed,12,'number')}${btn('rerollSeed','Nouveau tirage','soft')}</div><small class="muted">À décisions égales, un même numéro reproduit exactement la situation de départ.</small></details>`:''}
     ${actionsBar(btn('setupStep 2','Choisir mon parti →','primary wide large'))}
    `,'Le contexte reste le même si vous revenez en arrière')
   ),'setupgrid'
  )
 }else if(setupStep===2){
  const sel=profiles[o.me]||profiles[0]
  const cmp=setupCompareParty>=0&&setupCompareParty!==o.me?profiles[setupCompareParty]:null
  const startDiffLabel=seatsN=>seatsN>=20?'Position de tête':seatsN>=10?'Groupe pivot':seatsN>=5?'Petit groupe parlementaire':seatsN>0?'Non-inscrits (< 5 sièges)':'Hors Assemblée (0 siège)'
  body=pairs(
   panel('Choisissez une formation ou fondez un mouvement',`
    <div class="contextToggle">
     ${btn('founderMode 0','Reprendre un parti existant',!isFounder?'primary':'soft',o.mode===4?'Le format Percée démarre par une fondation à 0 siège.':'')}
     ${btn('founderMode 1','Fonder un nouveau mouvement (0 siège)',isFounder?'primary':'soft')}
    </div>
    <p class="muted" style="margin-top:6px"><b>Reprendre</b> hérite des sièges et alliances d’un parti. <b>Fonder</b> démarre à 0 siège avec une antenne régionale. <b>Scinder</b> reste possible en cours de partie.</p>
    ${isFounder?`<div class="briefing"><h3>Mouvement émergent · 0 siège au départ</h3>
     <p>Vous démarrez hors Assemblée avec une implantation locale, <b>1\u00a0400 sympathisants</b> et <b>4,20\u00a0M\u00a0C</b>. Recrutez, portez des pétitions et répondez à la presse pour franchir le seuil national de 4\u00a0% aux législatives (${remainingQuarters}\u00a0trimestres).</p>
     ${row('Ancrage initial',REGION_DATA[o.homeRegion].name)}
     ${row('Soutiens et fonds','1\u00a0400 sympathisants · 4,20\u00a0M\u00a0C')}
     ${row('Faisabilité','Accessible · sans vote en séance avant 4\u00a0%')}
     ${field('homeRegion','Changer de région d’ancrage',REGION_DATA.map(r=>r.name+' · '+r.summary),o.homeRegion)}</div>`:
    `<p class="muted">Les 100 sièges proviennent du dernier scrutin. Il faut <b>51 voix</b> pour investir un gouvernement et au moins <b>5 députés</b> pour former un groupe parlementaire.</p>
    <div class="parties">${profiles.map((p,i)=>{
     const st=prev.seats[i]
     return `<button type="button" class="pick partyTint ${o.me===i?'chosen':''}" style="--party-color:${esc(p.color)}" data-a="pick ${i}">${portraitSvg('party_'+i,{size:46,accent:p.color,label:p.leader})}<span><b>${esc(p.name)}</b> <span class="orient">(${esc(p.orientation)})</span><small>${esc(p.leader)} · ${esc(p.distinctive||p.atypical)}</small></span><strong>${st}\u00a0siège${st>1?'s':''}</strong></button>`
    }).join('')}</div>
    <label style="display:flex;align-items:center;gap:10px;margin-top:12px;font-weight:600;cursor:pointer"><input type="checkbox" data-k="expandedLandscape" ${o.expandedLandscape?'checked':''} style="width:20px;min-height:20px;margin:0"> <span>Paysage élargi (11 partis : ajouter Libertés publiques et Coopératives et métiers sans inventer de sièges)</span></label>`}
   `,'Étape 2 / 3','','hemicycle'),
   stack(
    panel(isFounder?'Votre futur mouvement':sel.name+' ('+sel.orientation+')',isFounder?`
     <p>À l’étape suivante, vérifiez votre cap et ajustez si vous le souhaitez votre nom, vos trois priorités et vos cinq axes (ou utilisez le questionnaire d’arbitrages).</p>
     ${row('Sièges au départ','0 / 100 (hors Assemblée)')}
     ${row('Région d’ancrage',REGION_DATA[o.homeRegion].name)}
     ${row('Objectif','Franchir les 4\u00a0% nationaux')}
     ${actionsBar(btn('setupStep 3','Définir identité et programme →','primary wide large'),btn('setupStep 1','← Retour au contexte','soft wide'))}
    `:`
     <div class="dossierHero partyTint" style="--party-color:${esc(sel.color)}">
      ${portraitSvg('party_'+o.me,{size:82,accent:sel.color,label:sel.leader})}
      <div style="flex:1;min-width:0">
       <span class="chip">${esc(startDiffLabel(prev.seats[o.me]))}</span>
       <h3>${esc(sel.leader)}</h3>
       <small>${prev.seats[o.me]}\u00a0siège${prev.seats[o.me]>1?'s':''} sur 100 · ${esc(sel.line)}</small>
       <div class="track" style="height:7px;margin-top:6px"><i style="width:${prev.seats[o.me]}%;--c:${esc(sel.color)}"></i></div>
      </div>
     </div>
     <p style="margin:8px 0;font-size:.93rem">${esc(sel.distinctive||sel.atypical)}</p>
     <div class="strongholdWrap">
      <div>
       <small><b>Électorat :</b> ${esc(sel.electorate)}</small>
       <small><b>Priorités :</b> ${sel.goals.map(g=>areas[g]).join(' · ')}</small>
       <small><b>Alliés possibles :</b> ${esc(sel.alliesHint)}</small>
       <small><b>Lignes rouges :</b> ${esc(sel.redLines)}</small>
      </div>
      <div>${strongholdMiniMap(o.me)}<small style="text-align:center">Bastions régionaux</small></div>
     </div>
     <div class="bipolarList">${sel.x.map((v,j)=>bipolarBar(j,v,null,sel.color,false)).join('')}</div>
     <details ${cmp?'open':''}><summary>Comparer avec un autre parti</summary>
      ${field('compareParty','Second parti à comparer',['— Choisir —',...profiles.map((q,idx)=>q.name+' ('+prev.seats[idx]+' sièges)')],setupCompareParty+1)}
      ${cmp?`<div class="partyCompareGrid">
       <div class="coalAbCard"><b>${esc(sel.name)}</b><small>${prev.seats[o.me]}\u00a0sièges · ${esc(startDiffLabel(prev.seats[o.me]))}</small><small>Priorités : ${sel.goals.map(g=>areas[g]).join(', ')}</small><small>Lignes rouges : ${esc(sel.redLines)}</small></div>
       <div class="coalAbCard"><b>${esc(cmp.name)}</b><small>${prev.seats[setupCompareParty]}\u00a0sièges · ${esc(startDiffLabel(prev.seats[setupCompareParty]))}</small><small>Priorités : ${cmp.goals.map(g=>areas[g]).join(', ')}</small><small>Lignes rouges : ${esc(cmp.redLines)}</small></div>
      </div>`:''}
     </details>
     ${actionsBar(btn('setupStep 3','Identité et programme →','primary wide large'),btn('beginKeep',ic('play')+'Garder cette ligne et jouer','soft wide'),btn('setupStep 1','← Retour au contexte','text wide'))}
    `,'Fiche du parti')
   ),'setupgrid'
  )
 }else{
  const curPid=o.portraitId||(isFounder?'p01':'party_'+o.me)
  const curOrig=o.originId||'maire'
  const shownPortraits=PORTRAIT_GALLERY.filter(pt=>portraitFilter==='all'||pt.gender===portraitFilter)
  const origSpec=ORIGINS.find(x=>x.id===curOrig)||ORIGINS[0]
  const at=atypicalProfileNote(curOrig,c.x)
  const showEditor=setupCustomize||isFounder

  // Synthèse immédiate d'abord (Section 04.3 : Garder cette ligne et jouer / Personnaliser)
  const summaryPanel=panel(isFounder?'Votre mouvement avant le départ':'Votre ligne de départ · '+esc(c.name),`
   <div class="dossierHero partyTint" style="--party-color:${esc(c.color)}">
    ${portraitSvg(curPid,{size:72,accent:c.color,label:c.leader})}
    <div style="flex:1;min-width:0">
     <h3 style="margin:0">${esc(c.leader)}</h3>
     <small>${esc(c.name)} (${esc(c.tag)}) · ${esc(inferOrientation(c.x))}</small>
     <small><b>Priorités :</b> ${c.goals.map(g=>areas[g]).join(' · ')}</small>
    </div>
   </div>
   ${!isFounder?note(rupture>0?`<b>Écart avec la ligne héritée : ${fmt(rupture)}</b> · S’écarter du programme d’origine réduit la cohésion initiale et recalcule la confiance des autres partis.`:'<b>Fidèle à la ligne héritée (0,0 d’écart)</b> · Vous démarrez sans coût de rupture interne.',rupture>=1.8):note('Mouvement fondé à 0 siège en '+REGION_DATA[o.homeRegion].name+' · 1\u00a0400 sympathisants · 4,20\u00a0M\u00a0C.')}
   ${at?`<div class="note atypicalNote"><span class="semPill is-warn">${esc(at.badge)}</span> ${esc(at.text)}</div>`:''}
   ${actionsBar(
    btn('begin',ic('play')+(isFounder?'Fonder et commencer':'Garder cette ligne et jouer'),'primary large'),
    !isFounder?btn('toggleCustomize',showEditor?'Fermer la personnalisation':'Personnaliser','paper large'):'',
    btn('setupStep 2','← Changer de parti','text')
   )}
   ${s?'<small style="margin-top:8px">Votre partie en cours sera protégée avant tout remplacement.</small>':''}
  `,'Étape 3 / 3 · Identité et programme','','axes')

  // Questionnaire 1 dilemme à la fois (banque de 12 cas) avec protection des axes manuels
  let quizHtml=''
  if(setupQuizMode){
   const doneAll=setupQuizStep>=qSet.length
   if(!doneAll){
    const q=qSet[setupQuizStep],ans=quizAnswers[setupQuizStep]
    quizHtml=`<div class="quizStepCard">
     <div class="eyebrow">Question ${setupQuizStep+1} sur ${qSet.length} · ${q.axis>=0?axes[q.axis].join(' / '):'Priorité de session'}</div>
     <h3 style="margin-top:2px">${esc(q.title)}</h3>
     <p>${esc(q.prompt)}</p>
     <div class="optList">${q.options.map((opt,oi)=>`<button type="button" class="optCard ${ans===oi?'on':''}" data-a="quiz ${setupQuizStep} ${oi}">
      <span class="optRadio" aria-hidden="true"></span>
      <div><div class="optTop"><strong>${esc(opt.label)}</strong></div><p class="optDesc">${esc(opt.explain)}</p></div>
     </button>`).join('')}</div>
     ${actionsBar(
      setupQuizStep>0?btn('quizNav -1','← Précédent','soft'):'',
      btn('quizNav 1',setupQuizStep===qSet.length-1?'Voir la synthèse →':'Suivant →','primary'),
      btn('quizSkip','Passer cette question','text')
     )}
    </div>`
   }else{
    const previewX=[...c.x],answeredCount=quizAnswers.filter(a=>a!==null).length
    qSet.forEach((q,qi)=>{
     const aIdx=quizAnswers[qi]
     if(aIdx!==null&&q.axis>=0&&!setupManualAxes.includes(q.axis))previewX[q.axis]=q.options[aIdx].delta
    })
    quizHtml=`<div class="quizStepCard">
     <div class="eyebrow">Synthèse de vos arbitrages (${answeredCount} / ${qSet.length} réponses)</div>
     <p>${setupManualAxes.length?'Vos réglages manuels sur '+setupManualAxes.map(a=>axes[a].join('/')).join(', ')+' sont protégés et ne seront pas écrasés sans votre accord.':'Voici la traduction proposée sur vos cinq axes. Rien n’est appliqué tant que vous ne validez pas.'}</p>
     ${previewX.map((v,j)=>row(axes[j].join(' / ')+(setupManualAxes.includes(j)?' (réglage manuel conservé)':''),axisLabel(j,v))).join('')}
     ${actionsBar(
      btn('applyQuiz keep','Appliquer sans toucher mes réglages manuels','primary'),
      setupManualAxes.length?btn('applyQuiz all','Tout remplacer par le questionnaire','soft'):'',
      btn('quizNav -1','← Revenir aux questions','text')
     )}
    </div>`
   }
  }

  const customizePanel=showEditor?panel('Personnalisation du mouvement et du programme',`
   <div class="contextToggle" style="margin-bottom:12px">
    ${btn('setQuizMode 0','Réglage direct',!setupQuizMode?'primary':'soft')}
    ${btn('setQuizMode 1','Questionnaire pas à pas ('+qSet.length+' dilemmes)',setupQuizMode?'primary':'soft')}
   </div>
   ${setupQuizMode?quizHtml:`
    <div class="form two">
     ${input('name','Nom du parti',c.name)}
     ${input('tag','Sigle (5 car. max)',c.tag,5)}
     ${input('leader','Dirigeant',c.leader)}
     ${field('personal','Objectif personnel',['Aucun objectif fixe','Diriger le gouvernement','Remporter la présidence','Faire adopter deux textes','Obtenir mes premiers sièges (≥ 4 %)'],o.personal)}
    </div>
    ${isFounder?field('homeRegion','Région d’ancrage',REGION_DATA.map(r=>r.name),o.homeRegion):''}
    <div class="form three">${c.goals.map((v,i)=>field('g'+i,'Priorité '+(i+1),areas,v)).join('')}</div>
    <div class="eyebrow" style="margin-top:12px">Parcours d’origine</div>
    <div class="originGrid">${ORIGINS.map(og=>`<button type="button" class="originBtn ${curOrig===og.id?'chosen':''}" data-a="pickOrigin ${og.id}"><b>${esc(og.name)}</b><small>${esc(og.tag)}</small></button>`).join('')}</div>
    <p class="note" style="margin-top:6px"><b>${esc(origSpec.name)} :</b> ${esc(origSpec.desc)} <i>${esc(origSpec.bonus)}</i></p>
    <details style="margin:10px 0"><summary>Portrait et couleur du parti</summary>
     <div style="padding:10px 0">
      <div class="form two" style="margin-bottom:8px">${input('color','Couleur du parti',c.color,7,'color')}</div>
      <div class="chipRow chipRail" style="margin-bottom:8px">
       ${btn('portraitFilter all','Tous (16)','chipBtn '+(portraitFilter==='all'?'on':''))}
       ${btn('portraitFilter F','Femmes (8)','chipBtn '+(portraitFilter==='F'?'on':''))}
       ${btn('portraitFilter H','Hommes (8)','chipBtn '+(portraitFilter==='H'?'on':''))}
      </div>
      <div class="portraitGrid">${shownPortraits.map(pt=>`<button type="button" class="portraitTile ${curPid===pt.id?'chosen':''}" data-a="pickPortrait ${pt.id}" aria-label="${esc(pt.name)}">${portraitSvg(pt.id,{size:50,accent:curPid===pt.id?c.color:'#80571e',label:pt.name})}<span>${esc(pt.name.split(' ')[0])}</span><small>${esc(pt.age)}</small></button>`).join('')}</div>
     </div>
    </details>
    <div class="eyebrow" style="margin-top:14px">Positions sur les 5 axes (7 niveaux)</div>
    <div class="axisStack">${axisInputs(c,'x',true)}</div>
    ${actionsBar(btn('begin',ic('play')+'Commencer la partie','primary large'),!isFounder?btn('resetLine','Revenir à la ligne héritée','soft'):'')}
   `}
  `,'Personnalisation facultative'):''

  body=stack(summaryPanel,customizePanel)
 }

 return `<div class="setup"><header class="simple">${btn('home',crest()+'République','brand')}${toolsUI(true)}</header>
 <div class="wrap"><div class="heading"><div>${small('République d’Astrée · '+mInfo.name+' · '+dInfo.name)}<h1>Nouvelle partie</h1></div>${btn('home','Retour au menu','soft')}</div>
 ${stepper}${body}</div></div>`
}

function turnButton(compact=false){
 const labels=compact
  ?{formation:'Former',action:'Clore',vote:you().seats?'Voter':'Séance',résultat:'Résultat',signature:'Signer',duel:'Duel',présidence:'Résultat',bilan:'Bilan',rapport:'Bilan'}
  :{formation:'Former un gouvernement',action:'Clore le trimestre',vote:you().seats?'Rejoindre le vote':'Observer la séance',résultat:'Voir le résultat',signature:'Promulgation',duel:'Second tour',présidence:'Présidentielle',bilan:'Bilan électoral',rapport:'Bilan trimestriel'}
 return btn(s.phase==='formation'?'deal':s.phase==='action'?'closeTurn':'page bureau',ic(s.phase==='action'?'time':'vote',compact?16:18)+labels[s.phase],compact?'primary compactTurn':'soft')
}

function header(){
 const p=you()
 const hasActiveBureauChoice=page==='bureau'&&(s.phase==='formation'||(typeof detectBudgetConflict==='function'&&!!detectBudgetConflict(s)?.hasConflict))
 return `<header class="gamebar"><div class="inside">
  ${btn('home',crest(34)+'<span class="brandTxt">République</span>','brand')}
  <nav class="deskNav" aria-label="Navigation principale">${nav.map(([key,n])=>btn('page '+key,ic(key,18)+n,'navbtn '+(page===key?'on':''))).join('')}</nav>
  <div class="mobQuick">${stage()?`<span class="mobAp" aria-label="${p.ap} points d’action">${p.ap}\u00a0PA</span>`:''}${(stage()&&!hasActiveBureauChoice)||page!=='bureau'?turnButton(true):''}</div>
  ${toolsUI()}
 </div></header>`
}

function mobileDock(){
 return `<nav class="mobileDock" aria-label="Navigation mobile">${nav.map(([key,full,short])=>`<button type="button" class="dockBtn ${page===key?'on':''}" data-a="page ${key}" aria-label="${full}">${ic(key,19)}<span>${short}</span></button>`).join('')}</nav>`
}

function feedbackStrip(){
 if(!stage())return ''
 const f=s.feedback
 if(!f||f.t!==s.t)return ''
 const isBureauConflict=page==='bureau'&&typeof detectBudgetConflict==='function'&&!!detectBudgetConflict(s)?.hasConflict
 const samePage=feedbackPage===page&&!isBureauConflict
 if(!samePage){
  return `<div class="feedbackMini" role="status"><span><b>${esc(f.title)}</b> · ${esc(f.immediate)}</span>${btn('dismissFeedback','×','icon smallIcon')}</div>`
 }
 return `<div class="feedbackStrip" role="status">
  <div class="fbHead"><strong>${ic('check',18)}<span>${esc(f.title)}</span></strong>${btn('dismissFeedback','×','icon smallIcon')}</div>
  <div class="fbGrid">
   <div><span class="fbTag now">Fait</span><p>${esc(f.immediate)}</p></div>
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
 const isEditorialBureau=page==='bureau'&&stage()
 const paText=s.t===s.start?p.ap+'\u00a0point'+(p.ap>1?'s':'')+' d’action (PA)':p.ap+'\u00a0PA'
 const mainHtml=isEditorialBureau?desk()
  :page==='bureau'?procedure()
  :page==='country'?country()
  :page==='pouvoir'?pouvoirView()
  :page==='medias'?mediasView()
  :carriereView()
 const heroBand=isEditorialBureau&&typeof bureauHeroBand==='function'?bureauHeroBand():''
 const topHeading=isEditorialBureau?'':`<div class="heading"><div><div class="meta">${date(s.t)} · <span class="seasonTag">${esc(season.short)}</span><i></i>${modes[s.mode]} (${esc(DIFFS[diffKey(s.diff)].name)})<i></i>${partyName(s.me,true)} · ${p.seats}\u00a0siège${p.seats>1?'s':''} · <b>${esc(roleLabel)}</b></div><h1>${title}</h1></div><div class="right deskRight">${stage()?`<span class="actioncount" title="Points d’action restants ce trimestre"><span>${[0,1,2].map(j=>'<i class="'+(p.ap>j?'full':'')+'"></i>').join('')}</span>${paText}</span>`:''}${stage()||page!=='bureau'?turnButton():''}</div></div>`
 return header()+heroBand+`<div class="wrap ${heroBand?'hasHero':''} viewEnter">${topHeading}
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
  text=s.phase==='rapport'?'Lisez le bilan en distinguant les effets comptables certains des interprétations politiques.':'Comparez les voix et la règle active (51 présents et plus de Pour que de Contre pour une loi ordinaire). Voter ne coûte aucun point d’action.'
 }else if(p.seats===0){
  text=`Vous dirigez un mouvement hors Assemblée (0 siège). Recrutez en ${REGION_DATA[p.homeRegion||0].name}, portez une pétition et répondez à la presse pour franchir les 4\u00a0% avant le ${date(s.leg-1)}.`
  cta=btn('page carriere 1','Actions de terrain')
 }else if(s.phase==='formation'){
  const partner=by(seatedIds(s).filter(i=>i!==s.me),i=>closeness(p,s.parties[i])+s.parties[i].seats)[0]
  const pName=partner!==undefined?s.parties[partner].name+' ('+s.parties[partner].seats+' sièges)':'un partenaire'
  text=p.seats>=51?`Vous disposez déjà de ${p.seats} sièges (majorité absolue). Ouvrez l’accord pour investir votre gouvernement.`:`Vous avez ${p.seats} sièges : il vous manque ${need} voix pour l’investiture. Examinez ${pName} ou choisissez l’opposition.`
  cta=btn('deal','Négocier un accord')
 }else if(guide===2||(!s.queue.some(b=>b.actor===s.me)&&s.crisis&&s.crisis.answer===null)){
  text=`Le dossier prioritaire (« ${events.find(e=>e.id===s.crisis.id).title} ») attend votre décision. Vous pouvez aussi explorer les mesures au Parlement (1 point d’action).`
  cta=btn('page pouvoir 1','Explorer les mesures')
 }else{
  text='Quand vos arbitrages sont prêts, cliquez sur « Clore le trimestre » : les autres partis jouent à leur tour, puis les textes passent au vote.'
  cta=btn('closeTurn','Clore le trimestre')
 }
 return `<div class="lesson"><div><b>Initiation guidée</b> · ${text}</div>${actionsBar(cta,btn('skip','Quitter le guide','text'))}</div>`
}
