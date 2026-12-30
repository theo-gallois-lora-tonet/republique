const key='astree.v3.',legacyKey='astree.v2.',slots=['auto','a','b','c','prev']
let popup='',notifyTimer,lastInfoTrigger=null

function load(k,prefix=key){try{return JSON.parse(localStorage.getItem(prefix+k))}catch{return null}}
function storeLocal(k,obj){
 try{localStorage.setItem(key+k,JSON.stringify(obj));return true}
 catch{localError='Stockage local indisponible ou plein. Exportez votre partie dans Sauvegardes.';return false}
}
function save(k='auto',name='Automatique'){
 if(!s)return false
 const p=you()
 const savedAt=new Date().toLocaleString('fr-FR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
 return storeLocal(k,{name,party:p.name,tag:p.tag,color:p.color,portraitId:partyPortraitId(s,s.me),t:s.t,phase:s.phase,savedAt,data:pack(s)})
}
function notify(text){
 const t=$('#toast');if(!t)return;t.textContent=text;t.classList.add('show');clearTimeout(notifyTimer);notifyTimer=setTimeout(()=>t.classList.remove('show'),3800)
}
function sound(kind='paper'){
 if(!settings.sound)return
 if(typeof AudioFX!=='undefined'&&AudioFX[kind]){AudioFX[kind]();return}
 if(typeof AudioFX!=='undefined')AudioFX.paper()
}
function showDelta(text,tone=''){
 if(settings.reduced||(typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion:reduce)').matches))return
 const layer=$('#deltaLayer')
 if(!layer)return
 const el=document.createElement('div')
 el.className='deltaBadge'+(tone?' is-'+tone:'')
 el.textContent=text
 layer.appendChild(el)
 setTimeout(()=>el.remove(),1950)
}
function closeInfo(){
 if(!helpPop)return
 helpPop.hidden=true;helpPop.innerHTML=''
 if(helpBackdrop)helpBackdrop.hidden=true
 document.body.classList.remove('helpOpen')
 if(lastInfoTrigger&&document.contains(lastInfoTrigger))lastInfoTrigger.focus({preventScroll:true})
 lastInfoTrigger=null
}
let lastModalTrigger=null

function uiInfoSheet(helpKey){
 if(helpKey==='pa'){
  const ap=s?you().ap:3
  return {
   key:'pa',title:'Points d’action (PA)',
   short:'Vous disposez de 3\u00a0points d’action par trimestre pour les décisions engageantes : déposer un texte, arbitrer un dossier, négocier ou lancer une action de terrain.',
   whereNow:s?`Il vous reste ${ap}\u00a0point${ap>1?'s':''} d’action sur 3 pour ${date(s.t)}.`:'3 points d’action sont renouvelés à l’ouverture de chaque trimestre.',
   example:s?`Ici, il vous reste ${ap}\u00a0PA : lire, explorer les mesures, comparer, consulter l’Atlas, répondre aux sollicitations presse et voter en séance restent gratuits (0\u00a0PA).`:'Lire, simuler, comparer et voter en séance coûtent toujours 0 PA.',
   howToAct:'Réservez vos 3 PA aux arbitrages qui engagent votre parti ou l’Assemblée. Quand il reste 0 PA, les actions gratuites (presse 0 PA, simulation, lecture) restent ouvertes avant de clore le trimestre.',
   horizon:'Renouvelés chaque trimestre',
   outcomes:'Les PA non utilisés ne se reportent pas au trimestre suivant.',
   reactors:'Tous les partis disposent du même rythme de 3 PA par trimestre.',
   pros:['Lire, filtrer, simuler un vote et répondre aux invitations presse ne coûtent jamais de PA.','Les 3 PA sont intégralement rechargés au trimestre suivant.'],
   cons:['Une fois à 0 PA, il faut clore le trimestre pour passer aux votes puis ouvrir le suivant.'],
   tip:'Simulez toujours un texte gratuitement avant d’engager 1 PA pour le déposer.',
   links:s&&s.parties[s.me]?.seats>0?[{label:'Explorer les mesures →',action:'openExplore'}]:[]
  }
 }
 if(helpKey==='pledges'){
  const g=s?.gov,inP=s?inPower(s):false
  const pmParty=g?s.parties[g.pm]:null
  return {
   key:'pledges',title:'Engagements de la coalition',
   short:'Trois lois inscrites dans l’accord de gouvernement avec une date limite de vote.',
   whereNow:g?(inP?`Votre gouvernement (${pmParty.tag}) porte ces engagements. Un texte non voté à son échéance coûte 13 points de confiance entre alliés.`:`Ces engagements sont portés par la coalition au pouvoir (${pmParty.name}, ${seats(s,allies(g))}\u00a0sièges). Vous êtes dans l’opposition et n’êtes pas tenu de les voter.`):'Aucune coalition n’est actuellement investie.',
   example:g?(inP?'Cliquez sur un titre pour ouvrir directement sa simulation avant la date limite.':'Vous pouvez consulter ces textes pour préparer votre position ou vos amendements.'):'',
   howToAct:inP?'Préparez et déposez chaque texte avant sa date limite pour préserver la cohésion du gouvernement.':'Consultez les échéances de la majorité pour anticiper ses débats et vos contre-propositions.',
   horizon:'Échéance indiquée sur chaque ligne',
   outcomes:'Tenir un engagement renforce la confiance des partenaires ; le manquer fragilise la majorité (−13 points de confiance).',
   reactors:'Les groupes membres de la coalition et les groupes d’opposition lors du vote.',
   pros:['Clarifie le calendrier législatif de la majorité.'],
   cons:['Une rupture répétée ouvre la voie à une motion de censure ou à un départ d’allié.'],
   tip:'Un engagement dont la date limite est dans plusieurs trimestres n’expire pas ce trimestre.',
   links:[{label:'Gouvernement et coalition →',action:'page pouvoir 2'}]
  }
 }
 return typeof getInfoSheet==='function'?getInfoSheet(s,helpKey):dynamicHelpContent(helpKey)
}

function openInfo(helpKey,trigger=null){
 const h=uiInfoSheet(helpKey)
 if(!helpPop)return
 lastInfoTrigger=trigger||document.activeElement
 helpPop.innerHTML=`<div class="hpHead"><strong>${esc(h.title)}</strong>${btn('closeInfo','×','icon smallIcon','','aria-label="Fermer l’aide"')}</div>
  <p>${esc(h.short)}</p>
  ${h.example?`<p class="hpEx">${esc(h.example)}</p>`:''}
  <div class="hpFoot">${btn('infoDeep '+helpKey,'En savoir plus →','primary wide')}</div>`
 if(helpBackdrop)helpBackdrop.hidden=false
 document.body.classList.add('helpOpen')
 helpPop.hidden=false
 helpPop.querySelector('button')?.focus({preventScroll:true})
}
function openInfoDeep(helpKey){
 const h=uiInfoSheet(helpKey)
 closeInfo()
 popup='infoDeep'
 const linkBtns=(h.links||[]).map(l=>btn('closeAndAct '+l.action,esc(l.label),'soft')).join('')
 show(esc(h.title),`
  <p class="dossierLead">${esc(h.short)}</p>
  <div class="advisorGrid">
   <div class="advCard isNow"><span class="deepLbl">1. OÙ EN SUIS-JE ?</span><p>${esc(h.whereNow||h.example||h.short)}</p></div>
   <div class="advCard isAct"><span class="deepLbl">2. COMMENT AGIR DESSUS ?</span><p>${esc(h.howToAct||h.tip)}</p>${linkBtns?`<div class="btns" style="margin-top:8px">${linkBtns}</div>`:''}</div>
   <div class="advCard isOut"><span class="deepLbl">3. EFFETS EN CHAÎNE & DÉLAI ${h.horizon?'· '+esc(h.horizon):''}</span><p>${esc(h.outcomes||'')}</p></div>
   <div class="advCard isReact"><span class="deepLbl">4. QUI RÉAGIT ?</span><p>${esc(h.reactors||'')}</p></div>
  </div>
  <div class="deepGrid" style="margin-top:10px">
   <div class="deepCard isPro"><span class="deepLbl">POUR</span><ul>${(h.pros||[]).map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>
   <div class="deepCard isCon"><span class="deepLbl">CONTRE / RISQUES</span><ul>${(h.cons||[]).map(x=>'<li>'+esc(x)+'</li>').join('')}</ul></div>
  </div>
  ${h.tip?`<div class="deepTip"><b>Conseil tactique :</b> ${esc(h.tip)}</div>`:''}
  ${btn('close','Compris','primary wide')}
 `,true)
}
function render(reset=true){
 closeInfo()
 document.documentElement.style.fontSize=100*settings.size+'%'
 document.documentElement.classList.toggle('still',settings.reduced)
 document.documentElement.classList.toggle('fast',settings.fast)
 root.innerHTML=page==='home'?homeScreen():page==='setup'?setupScreen():layout()
 if(reset){window.scrollTo(0,0);const h=root.querySelector('h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}
}
function close(restoreContext=true){
 const prevPopup=popup
 closeInfo()
 if(modal.open)modal.close()
 modal.innerHTML='';popup='';pickerTarget=null
 if(!restoreContext){catalogReturn=null;localOrigin=null;lastModalTrigger=null;return}
 if(['law','amend'].includes(prevPopup)&&catalogReturn){
  const ret=catalogReturn;catalogReturn=null
  if(typeof window!=='undefined'&&ret.scrollY>0)window.scrollTo(0,ret.scrollY)
  const el=ret.act?document.querySelector(`[data-a="${CSS.escape(ret.act)}"]`):null
  if(el)el.focus({preventScroll:true})
  else if(lastModalTrigger&&document.contains(lastModalTrigger))lastModalTrigger.focus({preventScroll:true})
  lastModalTrigger=null
  return
 }
 if(prevPopup==='local'&&localOrigin){
  const orig=localOrigin;localOrigin=null
  if(typeof window!=='undefined'&&orig.scrollY>0)window.scrollTo(0,orig.scrollY)
  const el=orig.act?document.querySelector(`[data-a="${CSS.escape(orig.act)}"]`):null
  if(el)el.focus({preventScroll:true})
  else if(lastModalTrigger&&document.contains(lastModalTrigger))lastModalTrigger.focus({preventScroll:true})
  lastModalTrigger=null
  return
 }
 if(['law','amend'].includes(prevPopup)&&typeof window!=='undefined'&&lastScrollY>0){window.scrollTo(0,lastScrollY);lastScrollY=0}
 if(lastModalTrigger&&document.contains(lastModalTrigger))lastModalTrigger.focus({preventScroll:true})
 lastModalTrigger=null
}
function show(title,html,wide=false){
 closeInfo()
 if(!modal.open)lastModalTrigger=document.activeElement
 const prev=modal.open?modal.scrollTop:0
 modal.className=wide?'big':''
 modal.innerHTML=`<div class="modalhead"><h2 id="dlgTitle">${title}</h2>${iconBtn('close','close','Fermer')}</div><div class="modalbody">${html}</div><div id="msg" role="alert"></div>`
 modal.setAttribute('aria-labelledby','dlgTitle')
 if(!modal.open)modal.showModal()
 modal.scrollTop=prev
}
function shareModal(){
 if(!s)return
 popup='share'
 const d=bilanSummaryData(s)
 const text=bilanShareText(s)
 show('Carte de bilan · « '+esc(d.arch.title)+' »',`
  <p class="muted">${esc(d.arch.sub)}</p>
  <div class="shareCardWrap"><canvas id="bilanCanvas" class="bilanCanvas" width="1200" height="630" role="img" aria-label="Carte de bilan de ${esc(d.party)}"></canvas></div>
  ${actionsBar(
   btn('downloadCard',ic('download')+'Télécharger l’image (PNG)','primary'),
   btn('shareSummary',ic('share')+'Partager / Copier le résumé','paper'),
   btn('copyChallengeLink',ic('star')+'Copier le lien du défi (?seed=)','soft')
  )}
  <details><summary>Voir le résumé texte et la graine (#${d.seed})</summary><pre class="sharePre">${esc(text)}</pre></details>
 `,true)
 const canvas=$('#bilanCanvas')
 if(canvas)renderBilanCanvas(s,canvas)
}
async function doShareSummary(){
 const text=bilanShareText(s)
 const canvas=$('#bilanCanvas')
 if(navigator.share){
  try{
   if(canvas&&navigator.canShare){
    const blob=await new Promise(res=>canvas.toBlob(res,'image/png'))
    if(blob){
     const file=new File([blob],'Republique-Bilan-'+you().tag+'.png',{type:'image/png'})
     if(navigator.canShare({files:[file]})){
      await navigator.share({title:'République · '+computeBilanArchetype(s).title,text,files:[file]})
      notify('Bilan partagé !');return
     }
    }
   }
   await navigator.share({title:'République · '+computeBilanArchetype(s).title,text})
   notify('Résumé partagé !');return
  }catch(err){if(err?.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(text)
  notify('Résumé copié dans le presse-papiers !')
 }catch{
  const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.opacity='0'
  document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove()
  notify('Résumé copié dans le presse-papiers !')
 }
}
function doDownloadCard(){
 const canvas=$('#bilanCanvas')
 if(!canvas)return
 const url=canvas.toDataURL('image/png')
 const link=document.createElement('a')
 link.href=url
 link.download='Republique-Bilan-'+you().tag+'-T'+(s.t%4+1)+'-'+(2027+Math.floor(s.t/4))+'.png'
 link.click()
 notify('Carte de bilan PNG téléchargée !')
}
function savesScreen(){
 const v1Slots=['auto','a','b','c'].map((k,j)=>{const a=load(k,legacyKey);return a?{k,j,a}:null}).filter(Boolean)
 show('Sauvegardes & Défi entre amis',`<p>Vos parties restent stockées localement dans votre navigateur (sans compte requis). Exportez un fichier JSON pour transférer une partie, ou copiez un lien de défi sur la même graine.</p>
 ${s?actionsBar(btn('copyChallengeLink',ic('star')+'Copier le lien du défi (#'+s.config.seed+')','paper wide')):''}
 ${s?input('saveName','Nom de la sauvegarde',you().tag+' · '+date(s.t)):''}
 ${slots.map((k,j)=>{
  const a=load(k)
  return `<div class="item"><div class="partyHero" style="margin:0">${a?.portraitId?portraitSvg(a.portraitId,{size:38,accent:a.color||'#13263a',label:a.party}):''}<div><b>${['Automatique','Emplacement I','Emplacement II','Emplacement III','Partie précédente'][j]} · ${esc(a?.name||'Libre')}</b>${a?`<small>${esc(a.party)} · ${date(a.t)} · ${esc(a.phase)}${a.savedAt?' · '+esc(a.savedAt):''}</small>`:''}</div></div>${actionsBar(a?btn('load '+k,'Charger'):'',s&&j>0&&j<4?btn('save '+k,a?'Remplacer':'Enregistrer','primary'):'')}</div>`
 }).join('')}
 ${v1Slots.length?`<details><summary>Anciennes sauvegardes V1 détectées (${v1Slots.length}) · migration sans écrasement</summary>${v1Slots.map(({k,a})=>`<div class="item"><div><b>V1 · ${esc(a.name||k)}</b><small>${esc(a.party)} · ${date(a.t)} · ${esc(a.phase)}</small></div>${btn('loadV1 '+k,'Migrer vers V5','soft')}</div>`).join('')}</details>`:''}
 ${actionsBar(s?btn('export','Exporter en JSON','primary'):'',btn('import','Importer un fichier JSON (V1–V5)'))}<input type="file" id="importer" hidden accept=".json,application/json">
 ${localError?note(localError,true):''}`,true)
}
async function doCopyChallengeLink(){
 if(!s)return
 const base=(typeof window!=='undefined'&&window.__REPUBLIQUE_URL__)||'https://republique-kappa.vercel.app'
 const url=`${base}/?seed=${s.config.seed}&party=${s.me}&mode=${s.mode}&diff=${diffKey(s.diff)}`
 try{await navigator.clipboard.writeText(url);notify('Lien du défi copié ! Partagez-le à vos amis.')}
 catch{const ta=document.createElement('textarea');ta.value=url;ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();document.execCommand('copy');ta.remove();notify('Lien du défi copié !')}
}
function quickSearchModal(){
 if(!s)return
 popup='quickSearch'
 const q=normText(quickSearchQuery)
 const groups={Personne:[],Lieu:[],Mesure:[],Dossier:[]}
 // Personnes : partis + personnalités + journalistes + ministres + société civile
 s.parties.forEach(p=>groups.Personne.push({cat:'Parti',title:p.name+' ('+p.tag+')',sub:p.leader+' · '+p.seats+' siège'+(p.seats>1?'s':''),hay:p.name+' '+p.tag+' '+p.leader+' '+(p.orientation||''),act:'profile '+p.id}))
 allFigures(s).filter(f=>!f.isParty).forEach(f=>groups.Personne.push({cat:'Personnalité',title:f.name,sub:f.role,hay:f.name+' '+f.role+' '+f.bio,act:'openFigure '+f.id}))
 ensureV5(s)
 s.v5.ministers.forEach(m=>groups.Personne.push({cat:'Ministre',title:m.holder+' · '+m.name,sub:s.parties[m.partyId]?.name||'',hay:m.name+' '+m.holder,act:'page pouvoir 2'}))
 SOCIAL_GROUPS_V5.forEach(sg=>groups.Personne.push({cat:'Organisation',title:sg.leader+' · '+sg.name,sub:sg.desc,hay:sg.name+' '+sg.leader+' '+sg.desc,act:'page pouvoir 4'}))
 // Lieux : régions + sites + voisins
 REGION_DATA.forEach((r,j)=>groups.Lieu.push({cat:'Région',title:r.name,sub:r.summary,hay:r.name+' '+r.summary+' '+r.cities.map(c=>c.name).join(' '),act:'jumpRegion '+j}))
 ATLAS_POIS.forEach(pt=>groups.Lieu.push({cat:'Site',title:pt.name,sub:pt.desc,hay:pt.name+' '+pt.desc,act:'openPoi '+pt.id}))
 NEIGHBORS.forEach(nb=>groups.Lieu.push({cat:'Voisin',title:nb.name,sub:nb.relation,hay:nb.name+' '+nb.party+' '+nb.relation,act:'pickNeighbor '+nb.id}))
 // Mesures : 110 lois
 for(const p of Object.values(policies))groups.Mesure.push({cat:'Mesure',title:p.title,sub:areas[p.area]+' · '+fmtBudgetImpact(p.cost),hay:p.title+' '+p.desc+' '+areas[p.area]+' '+p.tags.join(' '),act:'law '+p.id})
 // Dossiers & presse
 if(s.terr?.breval?.stage>=1)groups.Dossier.push({cat:'Dossier',title:'Aciéries de Bréval (FerroNord)',sub:s.terr.breval.resolved?'Clos · archive consultable':'Bassin du Nord · 1 450 emplois menacés',hay:'breval acierie ferronord nord emplois',act:s.terr.breval.resolved?'jumpRegion 1':'openBreval'})
 if(s.crisis){const ev=events.find(e=>e.id===s.crisis.id);if(ev)groups.Dossier.push({cat:'Dossier',title:ev.title,sub:ev.actor,hay:ev.title+' '+ev.actor+' '+ev.text,act:'crisis'})}
 ;(s.press?.inbox||[]).forEach(it=>groups.Dossier.push({cat:'Presse',title:it.title,sub:it.media+(it.status==='answered'?' · clos':' · en attente'),hay:it.title+' '+it.media+' '+it.prompt+' elodie thomas',act:it.status==='answered'?'page medias 0':'openPress '+it.id}))
 AGORA_THEMES.forEach((th,ti)=>groups.Dossier.push({cat:'Médias',title:th.label,sub:'Prendre la parole dans Médias',hay:th.label+' '+th.angles.map(a=>a.label).join(' '),act:'jumpMediaTheme '+ti}))

 const sections=Object.entries(groups).map(([gName,arr])=>{
  const hits=q?arr.filter(it=>normText(it.hay).includes(q)).slice(0,6):arr.slice(0,3)
  if(!hits.length)return ''
  return `<div class="eyebrow" style="margin:10px 0 4px">${gName} (${hits.length})</div>`+hits.map(it=>`<button type="button" class="pick" style="min-height:46px;margin-bottom:5px" data-a="quickJump ${esc(it.act)}"><span><span class="chip">${esc(it.cat)}</span> <b>${esc(it.title)}</b><small>${esc(it.sub)}</small></span><strong>→</strong></button>`).join('')
 }).filter(Boolean).join('')

 show('Recherche rapide (⌘K / Ctrl+K)',`
  <label class="searchField" style="margin-bottom:10px">${ic('search',17)}<input type="search" data-k="quickSearch" value="${esc(quickSearchQuery)}" placeholder="Chercher Élodie, Bréval, UC, chèque, hôpital, Sévérie…" aria-label="Recherche rapide"></label>
  <div class="encyList">${sections||'<p class="muted">Aucun résultat pour « '+esc(quickSearchQuery)+' ».</p>'}</div>
 `,true)
}
function restore(source){
 const fresh=unpack(source)
 if(s&&!save('prev','Avant chargement')&&!confirm('Stockage local indisponible. Remplacer la partie en mémoire ?'))return
 s=fresh;save();goto('bureau');notify(fresh.v1Base?'Sauvegarde V1 migrée vers V2 avec succès.':'Partie restaurée.')
}
function dispatch(type,d=null,stay=false){
 const prevUnlocked=s.milestones?.unlocked?.length||0
 const prevMe=clone(you())
 const prevT=s.t
 const n=reduce(s,command(s,type,d))
 s=n;save();guide=0;close()
 if(n.t!==prevT){tvDebateState=null;simSelected=[]}
 if(!stay||!stage()){page='bureau';sub=0}
 feedbackPage=page
 render(!stay)
 // Sound design contextuel (Web Audio synthétisé, 0 fichier externe)
 const sfxMap={cast:'gavel',invest:'gavel',end:'paper',budget:'gavel',bill:'paper',pressStudio:'press',agora:'press',debate:'press',tvDebate:'gavel',scandalAct:'crisis',leakAct:'press',ruptureAct:'crisis',diploAct:'paper',secretPact:'paper',regionCredit:'paper'}
 sound(sfxMap[type]||'paper')
 // Badges delta flottants (Chantier 3)
 const curMe=you()
 const dPop=round(curMe.pop-prevMe.pop),dCred=round(curMe.cred-prevMe.cred),dMoney=round(curMe.money-prevMe.money,2),dSeats=curMe.seats-prevMe.seats
 if(Math.abs(dSeats)>=1)showDelta(signed(dSeats,0)+'\u00a0siège'+(Math.abs(dSeats)>1?'s':''),dSeats>0?'good':'bad')
 if(Math.abs(dPop)>=.5)showDelta(signed(dPop)+'\u00a0pt opinion',dPop>0?'good':'bad')
 if(Math.abs(dCred)>=.8)showDelta(signed(dCred)+'\u00a0pt crédibilité',dCred>0?'good':'bad')
 if(Math.abs(dMoney)>=.3)showDelta(signed(dMoney,2)+'\u00a0M\u00a0C trésorerie',dMoney>0?'good':'bad')
 // Grands Soirs (Chantier 5)
 if(s.phase==='bilan'&&typeof openElectionNight==='function'&&electionNightPlayedFor!==s.t){
  setTimeout(()=>openElectionNight(s),120)
 }else if(s.phase==='résultat'&&typeof runSuspenseReveal==='function'){
  runSuspenseReveal()
 }
 const messages={campaign:'Réunion organisée.',recruit:'Recrutement local effectué.',petition:'Campagne citoyenne lancée.',rally:'Adhérents réunis. Cohésion renforcée.',mediate:'Médiation terminée.',budget:'Orientation enregistrée.',inspect:s.news[0]?.body,debate:s.news[0]?.body,answer:'Réponse enregistrée.',bill:'Texte déposé au Parlement.',pact:'Accord enregistré.',motion:'Motion déposée.',withdrawBill:'Texte retiré.',breval:'Position sur Bréval enregistrée.',localChoice:'Arbitrage territorial enregistré.',agora:'Publication envoyée sur L’Agora.',prepFound:'Comité de soutien renforcé.',figureAct:'Entretien enregistré.',updateProgram:'Programme actualisé.',pressStudio:'Prise de parole Studio Médias publiée.',toggleAdvisor:s.profile?.advisorOn?'Conseillère activée.':'Conseillère masquée.',diploAct:'Mission diplomatique exécutée.',regionCredit:'Visite & crédits locaux débloqués.',ruptureAct:'Crise ministérielle arbitrée.',scandalAct:'Décision enregistrée sur l’affaire.',secretPact:'Pacte de coulisses scellé.',leakAct:'Réponse médiatique publiée.',tvDebate:'Grand Débat TV enregistré.'}
 if((n.milestones?.unlocked?.length||0)>prevUnlocked&&n.milestones?.recent?.length){
  const md=MEDALS.find(m=>m.id===n.milestones.recent[0])
  if(md){notify('★ Jalon débloqué : '+md.title);return}
 }
 if(type==='critique')notify(s.news[0].body)
 else if(messages[type])notify(messages[type])
}
function goto(p,j=0){
 // Aliasing rétrocompatible vers les 5 pôles unifiés (Bureau, Atlas, Pouvoir[5], Médias[3], Carrière[5])
 if(p==='parliament'){p='pouvoir';j=j===1?1:0}
 else if(p==='gov'){p='pouvoir';govSub=j===1?1:0;j=j===2?1:2}
 else if(p==='journal'){p='medias';j=1}
 else if(p==='party'){
  const map=[['carriere',0],['carriere',1],['pouvoir',3],['medias',0],['carriere',2],['carriere',3]]
  const m=map[j]||['carriere',0]
  p=m[0];j=m[1]
 }
 page=p;sub=j;close(false);render();sound('paper')
}
function deal(){
 check(s.phase==='formation');popup='deal'
 if(pickerTarget===null)pickerTarget=0
 show('Accord de gouvernement',dealForm(),true)
}
function editLaw(id,amend=false){
 if(typeof window!=='undefined'){
  lastScrollY=window.scrollY||0
  if(!amend&&page==='pouvoir'&&sub===1&&lawSub==='explore')catalogReturn={scrollY:lastScrollY,act:'law '+id}
 }
 popup=amend?'amend':'law'
 if(!amend)edit=draft(id,s.me,{fund:policies[id].cost<=0?0:s.provisional||!s.gov?2:0})
 else edit=clone(s.agenda[0])
 show((amend?'Amender · ':'')+policies[edit.id].title,policyEditor(amend),true)
}
function relDetailsView(i){
 const q=s.parties[i],info=trustInfo(s,i,s.me),rev=trustInfo(s,s.me,i)
 show('Relation avec '+esc(q.name),`
  <div class="partyHero">${partyPortrait(s,i,60)}<div><b>${esc(q.leader)}</b><small>${esc(q.orientation||'')} · ${q.seats} sièges (${partyStatus(q)})</small></div></div>
  <div class="cols">
   <div class="relBox">${small('Confiance réciproque')}
    ${row('Leur confiance envers vous',`<b>${info.value}/100</b> (${info.word})`)}
    <div class="tgBar wideBar tone-${info.tone}"><i style="width:${info.value}%"></i></div>
    ${row('Tendance récente',info.trend>0?'↗ +'+info.trend:info.trend<0?'↘ '+info.trend:'→ stable')}
    ${row('Votre confiance envers eux',rev.value+'/100')}
   </div>
   <div class="relBox">${small('Proximité idéologique')}
    ${row('Alignement sur les 5 axes',`<b>${info.closeness}/100</b>`)}
    <div class="tgBar wideBar tone-${info.closeness>=65?'green':info.closeness>=40?'amber':'red'}"><i style="width:${info.closeness}%"></i></div>
    <p class="muted">Distinction importante : une confiance à 80/100 ne garantit pas 80 % de chances de soutien. Un adversaire peut soutenir un texte précis tout en refusant d’entrer au gouvernement.</p>
   </div>
  </div>
  <h3>Causes datées des variations</h3>
  ${info.history.length?info.history.map(m=>row(date(m.t)+' · '+esc(m.why),signed(m.delta,0)+' pts')).join(''):'<p class="muted">Aucun événement bilatéral marquant depuis l’ouverture : la jauge reflète la distance initiale sur les cinq axes.</p>'}
  <h3>Comment renouer ou consolider le dialogue</h3>
  <ul class="tipsList">${info.tips.map(t=>'<li>'+esc(t)+'</li>').join('')}</ul>
  ${s.phase==='action'?pa('mediate '+i,'Engager une médiation',1,'primary wide'):''}
 `,true)
}
function figureModal(id){
 ensureV3(s)
 const f=allFigures(s).find(x=>x.id===id)
 if(!f)return
 if(f.isParty){relDetailsView(f.partyId);return}
 popup='figure'
 const st=s.figures[f.id],used=st.lastAct>=s.t,a=s.phase==='action'
 const tone=f.trust>=65?'green':f.trust>=45?'amber':'red'
 show(esc(f.name)+' · '+esc(f.role),`
  <div class="partyHero">${portraitSvg(f.portrait,{size:68,accent:f.color,label:f.name})}<div>
   <b>${esc(f.name)}</b><small>${esc(f.role)} · ${REGION_DATA[f.region].name}</small>
   <p style="margin:4px 0 0">${esc(f.bio)}</p>
  </div></div>
  <p class="fact"><b>Zone d’influence :</b> ${esc(f.influence)}</p>
  <div class="cols">
   <div class="relBox">${small('Confiance envers vous')}
    ${row('Niveau actuel',`<b>${f.trust}/100</b>`)}
    <div class="tgBar wideBar tone-${tone}"><i style="width:${f.trust}%"></i></div>
   </div>
   <div class="relBox">${small('Proximité de valeurs')}
    ${row('Alignement estimé',`<b>${f.proximity}/100</b>`)}
    <div class="tgBar wideBar tone-${f.proximity>=65?'green':f.proximity>=45?'amber':'red'}"><i style="width:${f.proximity}%"></i></div>
   </div>
  </div>
  <h3>Actions directes</h3>
  ${used?note('Vous avez déjà sollicité '+esc(f.name)+' ce trimestre. Revenez au '+date(s.t+1)+'.'):a?`
   <div class="project">
    ${impactPreview({ap:1,up:['Confiance +2 à +10','Crédibilité +1,2']})}
    ${pa('actFigure '+f.id+' consult','Mener une consultation privée',1,'primary wide')}
   </div>
   <div class="project">
    ${impactPreview({ap:1,up:['Appui concret ('+f.circle+')','Confiance +4'],risk:f.trust<48?'Requiert confiance ≥ 48':''})}
    ${pa('actFigure '+f.id+' rallySupport','Solliciter un appui dans son cercle',1,'soft wide',f.trust<48?'Confiance ≥ 48 requise (consultez d’abord).':'')}
   </div>
   <div class="project">
    ${impactPreview({ap:1,up:['Dynamique +2'],risk:'Peut faire baisser sa confiance si divergence'})}
    ${pa('actFigure '+f.id+' pressBrief','Interpeller publiquement sur son dossier',1,'soft wide')}
   </div>`:note('Actions relationnelles ouvertes pendant la phase d’action.')}
  <h3>Mémoire des faits (${f.mem.length})</h3>
  ${f.mem.length?f.mem.map(m=>row(date(m.t)+' · '+esc(m.why),m.d?signed(m.d,0)+' pts':'Contact')).join(''):'<p class="muted">Aucun échange marquant encore enregistré.</p>'}
 `,true)
}
function inspectMember(i){
 const p=s.parties[i]
 show(partyName(i,false,true),`<div class="partyHero">${partyPortrait(s,i,62)}<div><b>${esc(p.leader)}</b><small><b>${p.seats} sièges</b> · ${partyStatus(p)}</small></div></div>
 <p>${esc(p.line)} · <span class="muted">${esc(p.wings)}</span></p>
 ${p.atypical?`<p class="note">${esc(p.atypical)}</p>`:''}
 ${p.electorate?row('Électorat principal',esc(p.electorate)):''}
 ${p.redLines?row('Lignes rouges',esc(p.redLines)):''}
 ${i!==s.me?trustGauge(i)+row('Proximité idéologique',closeness(you(),p)+' / 100'):''}
 ${positions(p)}
 ${p.mem.length?'<h3>Mémoire des accords</h3>'+p.mem.slice(0,5).map(n=>row(date(n.t)+' · '+esc(n.why),esc(tag(s,n.j))+' '+signed(n.delta,0))).join(''):''}
 ${s.phase==='formation'?btn('deal','Ouvrir les négociations','primary wide'):''}
 ${i!==s.me&&s.phase==='action'?actionsBar(pa('mediate '+i,'Médiation',1,'primary'),btn('relDetails '+i,'Détail confiance / proximité','soft')):''}`)
}
function pressModal(id){
 const it=s.press?.inbox?.find(x=>x.id===id)
 if(!it)return
 popup='press'
 const jPort=it.media.includes('Radio')?'fig_radio':'fig_courrier'
 const jName=it.media.includes('Radio')?'Thomas Lefèvre':'Élodie Chassagne'
 if(it.status==='relance'&&it.followup){
  show('Relance · '+esc(it.media),`
   <div class="partyHero">${portraitSvg(jPort,{size:52,accent:'#b84055',label:jName})}<div><b>${esc(jName)}</b><small>${esc(it.media)} · Relance directe</small></div></div>
   <p class="muted">Votre première réponse : <i>${esc(it.dodgeQuote)}</i></p>
   <div class="briefing"><h3>Relance du journaliste</h3><p>${esc(it.followup.prompt)}</p></div>
   ${it.followup.options.map((opt,oi)=>`<div class="project">${btn(`pressAct ${it.id} followup ${oi}`,esc(opt.label),'primary wide')}<small>${esc(opt.quote)}</small></div>`).join('')}
   ${btn(`pressAct ${it.id} silence 0`,'Couper court et garder le silence','text wide')}
  `)
  return
 }
 show(esc(it.title),`
  <div class="partyHero">${portraitSvg(jPort,{size:52,accent:'#9c6d27',label:jName})}<div><b>${esc(jName)}</b><small>${esc(it.media)} · ${esc(it.context)}</small></div></div>
  <div class="briefing"><p>${esc(it.prompt)}</p></div>
  <div class="eyebrow">Choisir le ton de votre réponse</div>
  <div class="toneGrid">${STUDIO_TONES.map(tn=>`<button type="button" class="toneBtn ${pressTone===tn.id?'chosen':''}" data-a="setModalTone ${tn.id} ${it.id}"><b>${esc(tn.label)}</b><small>${esc(tn.desc)}</small></button>`).join('')}</div>
  ${note('Répondre à la presse est gratuit (0 PA) et ne modifie aucune loi ni aucun budget. Le fond + le ton façonnent votre image perçue, votre crédibilité et la revue de presse à chaud.')}
  ${it.options.map((opt,oi)=>`<div class="project">${btn(`pressAct ${it.id} answer ${oi}`,esc(opt.label),opt.dodge?'soft wide':'primary wide')}<small>${esc(opt.quote)}${opt.dodge?' · <b>Risque de relance immédiate</b>':''}</small></div>`).join('')}
  ${actionsBar(it.canDefer?btn(`pressAct ${it.id} defer 0`,'Différer au trimestre suivant','soft'):'',btn(`pressAct ${it.id} decline 0`,'Décliner l’invitation','text'),btn(`pressAct ${it.id} silence 0`,'Garder le silence','text'))}
 `,true)
}
function brevalModal(){
 const b=s.terr?.breval
 if(!b||b.stage<1)return
 popup='breval'
 const gov=inPower(s),promised=hasBrevalPromise(s)
 show('Dossier territorial · Aciéries de Bréval',`
  ${small('Bassin du Nord · FerroNord SA · Décision industrielle au '+date(b.resolveAt))}
  <p><b>1 450 emplois menacés</b> sur deux lignes à Bréval (aucun licenciement effectif à ce stade). ${promised?'<b>Vous avez pris une promesse publique sur ces emplois.</b>':'Vous n’avez pris aucune promesse préalable sur ce site.'}</p>
  ${!gov?note('Vous êtes hors gouvernement : vous pouvez faire pression, aller sur place et préparer une proposition alternative sans engager directement le Trésor.'):note('Toute aide budgétaire ou commande publique exige un texte voté au Parlement (« Trains du quotidien », « Contrats de reconversion » ou « Reconversion industrielle » — une clause emploi renforce le maintien des lignes).')}
  ${b.stance!==null?note('Position déjà enregistrée ce cycle. Suivez l’évolution dans Atlas → Bassin du Nord.'):[
   ['Aller sur place à Bréval et exiger des garanties','Enregistre une promesse de protection des emplois ; renforce l’implantation dans le Nord (+3,2) ; la presse vous interrogera sur vos garanties.'],
   ['Défendre une commande ferroviaire pour FerroNord','Enregistre un engagement ferroviaire ; soutient la filière rail (à concrétiser via la loi « Trains du quotidien »).'],
   ['Proposer un contrat de reconversion industrielle','Enregistre un engagement de reconversion (+qualifications) ; à consolider par loi (« Contrats de reconversion » avec clause emploi).'],
   ['Refuser l’aide publique et laisser le marché arbitrer','Aucune promesse ni dépense publique ; confiance économique en hausse, mais mobilisation syndicale accrue à Bréval.']
  ].map(([lbl,desc],ci)=>`<div class="project">${pa('brevalAct '+ci,lbl,1,ci===3?'soft wide':'primary wide')}<small>${desc}</small></div>`).join('')}
  <details><summary>Chronologie de Bréval</summary>${b.timeline.map(x=>row(date(x.t),esc(x.text))).join('')}</details>
 `,true)
}
function deviationMiniMapSvg(){
 return `<div class="uxPlanBox"><svg viewBox="0 0 460 220" role="img" aria-label="Plan des deux emprises autour du bourg de Montclair, du bois communal et des terres agricoles">
  <rect width="460" height="220" fill="#f1eddf"/>
  <rect x="18" y="16" width="172" height="68" rx="12" fill="#dbe6d6" stroke="#146658" stroke-width="1.3" stroke-dasharray="4 3"/>
  <text x="104" y="42" text-anchor="middle" font-size="11.5" font-weight="700" fill="#146658">Bois communal</text>
  <text x="104" y="57" text-anchor="middle" font-size="10" fill="#2f6659">42\u00a0ha · espace boisé</text>
  <rect x="274" y="18" width="132" height="36" rx="8" fill="#e5dfd1" stroke="#5b6d79" stroke-width="1.2"/>
  <text x="340" y="40" text-anchor="middle" font-size="10.5" font-weight="700" fill="#415360">Ancienne friche</text>
  <g transform="translate(432,36)" fill="#4c6070">
   <path d="M0,-12 L4,-3 L0,-5 L-4,-3 Z"/>
   <text x="0" y="9" text-anchor="middle" font-size="10" font-weight="700">N</text>
  </g>
  <rect x="196" y="148" width="244" height="58" rx="12" fill="#efe2c3" stroke="#9d5a12" stroke-width="1.3" stroke-dasharray="4 3"/>
  <text x="318" y="181" text-anchor="middle" font-size="11.5" font-weight="700" fill="#80571e">Terres agricoles</text>
  <text x="318" y="196" text-anchor="middle" font-size="10" fill="#856330">Plaines centrales</text>
  <path d="M14,112 L164,112 M296,112 L446,112" stroke="#405663" stroke-width="2.4" stroke-dasharray="3 4" fill="none"/>
  <path d="M22,112 C62,112 78,74 142,74 C214,74 256,74 332,74 C386,74 414,104 440,112" stroke="#98394a" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <path d="M22,112 C62,126 88,162 152,162 C214,162 246,158 320,158 C382,158 412,132 440,112" stroke="#9d5a12" stroke-width="3.4" stroke-dasharray="8 5" fill="none" stroke-linecap="round"/>
  <rect x="164" y="96" width="132" height="32" rx="7" fill="#10283f"/>
  <text x="230" y="116" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fffef9">Bourg de Montclair</text>
 </svg></div>
 <div class="uxPlanLegend" aria-label="Légende des tracés">
  <div class="uxPlanLegRow"><span class="uxLegSample short" aria-hidden="true"></span><span><b>Tracé court</b> — coupe le bois communal (42\u00a0ha)</span></div>
  <div class="uxPlanLegRow"><span class="uxLegSample long" aria-hidden="true"></span><span><b>Tracé long</b> — emprise sur les terres agricoles</span></div>
  <div class="uxPlanLegRow"><span class="uxLegSample cur" aria-hidden="true"></span><span><b>Route actuelle</b> — traverse le bourg de Montclair</span></div>
 </div>`
}
function localChoiceModal(){
 const d=s.terr?.localChoice
 if(!d||d.done)return
 popup='local'
 const isWide=typeof window==='undefined'||window.innerWidth>760
 const noPa=s.phase!=='action'||you().ap<1
 const disWhy=s.phase!=='action'?'Attendez la phase d’action.':you().ap<1?'Points d’action insuffisants.':''
 const scopeTxt=!inPower(s)
  ?'Hors gouvernement : votre choix s’exprime comme une prise de position publique, une médiation ou une proposition de norme sans engager directement le Trésor.'
  :'En majorité : votre arbitrage oriente l’action de l’État et des services déconcentrés dans le respect des compétences de la collectivité.'
 const leftCol=`<div>
  <div class="eyebrow">${esc(d.actor)} · ${esc(REGION_DATA[d.region].name)}</div>
  <p style="margin-top:6px">${esc(d.text)}</p>
  ${d.hasMapSvg?`<details class="foldPlan" ${isWide?'open':''}><summary>Plan des deux emprises</summary><div style="padding:6px 0 10px">${deviationMiniMapSvg()}</div></details>`:''}
  <details><summary>Qui décide et quelle est votre portée ?</summary><div style="padding:6px 0 10px"><p class="muted" style="margin:0">Compétence : <b>${esc(d.competence)}</b>. ${esc(scopeTxt)}</p></div></details>
 </div>`
 const rightCol=`<div>
  <div class="eyebrow">Quelle position défendre ?</div>
  ${disWhy?`<small class="block" style="margin:4px 0 8px">${esc(disWhy)}</small>`:''}
  <div class="uxOptionList">${d.options.map((opt,oi)=>`<button type="button" class="uxOptionBtn" data-a="localAct ${oi}" ${noPa?'disabled title="'+esc(disWhy)+'"':''}>
   <span class="uxStepNum" aria-hidden="true">${oi+1}</span>
   <span><strong>${esc(opt.label)}</strong><small>${esc(opt.note)}</small></span>
   <span class="uxOptionCost">1\u00a0PA</span>
  </button>`).join('')}</div>
 </div>`
 show(esc(d.title),`<div class="uxDossierGrid">${leftCol}${rightCol}</div>`,true)
}
function foundationModal(){
 const cur=you()
 if(!foundDraft){
  foundDraft={name:'Mouvement d’Astrée',tag:'MA',color:'#1c6e7d',leader:cur.leader,homeRegion:cur.homeRegion??0,goals:[...cur.goals],x:[...cur.x]}
  if(s.parties.some(q=>q.tag===foundDraft.tag))foundDraft.tag='M'+(s.parties.length+1)
 }
 popup='foundation'
 const ev=evaluateFoundation(s,foundDraft)
 const remAfterCost=Math.max(0,round(cur.money-ev.neededFunds))
 const splitMoney=round(Math.min(remAfterCost,Math.max(Math.min(remAfterCost,1.2),Math.min(remAfterCost*.45,2.4+ev.followSeats*.15))))
 const keepMoney=round(Math.max(0,remAfterCost-splitMoney))
 show('Fonder un nouveau parti / Scission',`
  ${note(`<b>Partage exact sans doublon :</b> si la scission réussit, <b>${esc(cur.name)}</b> continue d’exister avec ses engagements passés, <b>${ev.keepSeats}\u00a0siège(s)</b> et <b>${fmt(keepMoney,2)}\u00a0M\u00a0C</b>. Votre nouveau mouvement emporte <b>${ev.followSeats}\u00a0député(s)</b> et <b>${fmt(splitMoney,2)}\u00a0M\u00a0C</b> (frais de lancement ${fmt(ev.neededFunds,2)}\u00a0M\u00a0C). En cas d’échec, vous pouvez préparer un comité local, poursuivre dans ${esc(cur.tag)} ou viser un lancement hors Assemblée.`,true)}
  <div class="dealgrid"><div>
   ${small('Identité du projet')}
   <div class="form two">${input('fname','Nom du parti',foundDraft.name)}${input('ftag','Sigle',foundDraft.tag,5)}${input('fleader','Dirigeant',foundDraft.leader)}${input('fcolor','Couleur',foundDraft.color,7,'color')}</div>
   ${field('fhome','Région d’ancrage',REGION_DATA.map(r=>r.name),foundDraft.homeRegion)}
   <div class="form three">${foundDraft.goals.map((v,i)=>field('fg'+i,'Priorité '+(i+1),areas,v)).join('')}</div>
   ${axisInputs(foundDraft,'fx',true)}
  </div><div>
   ${small('Faisabilité & conditions requises')}
   <div class="dealcount"><b>${ev.score} / 100</b> &nbsp; ${chip(ev.ready?'Conditions réunies':'Risque d’échec',ev.ready?'yes':'no')}</div>
   ${row('Soutiens locaux ('+REGION_DATA[foundDraft.homeRegion].short+')',fmt(ev.localSupport)+' / 4 min.')}
   ${row('Base d’adhérents',fmt(ev.supporters,0)+' / 1 400 min.')}
   ${row('Trésorerie disponible',fmt(cur.money,2)+' / 2,50 M C')}
   ${row('Crédibilité',ev.cred+' / 42 min.')}
   ${row('Distance idéologique min.',fmt(ev.minDist)+' / 0,35 min.')}
   ${row('Députés susceptibles de suivre',ev.followSeats+' sur '+cur.seats)}
   ${ev.reasons.length?`<div class="note danger"><b>Obstacles actuels :</b><ul class="tipsList">${ev.reasons.map(r=>'<li>'+esc(r)+'</li>').join('')}</ul></div>`:note('Toutes les conditions sont réunies pour lancer le mouvement.')}
   ${s.phase==='action'?actionsBar(
    pa('prepFound','Rassembler des soutiens locaux (0,5 M C)',1,'soft wide',campaignError(.5)),
    pa('tryFound',ev.ready?'Fonder officiellement le mouvement (2,5 M C)':'Tenter la fondation malgré les obstacles',1,ev.ready?'primary wide':'red wide')
   ):''}
  </div></div>
 `,true)
}
let helpQuery=''
function help(){
 popup='help'
 const quickKeys=[['guide_gagner','Comment gagner ?'],['tresorerie','Budget de l’État vs Trésorerie du parti'],['opposition','Majorité vs Opposition'],['voteRule','Comment fonctionnent les votes (51 / 67) ?']]
 const allKeys=[...new Set([...Object.keys(DEEP_SHEETS),...Object.keys(HELP)])]
 const q=normText(helpQuery)
 const matches=allKeys.map(k=>getInfoSheet(s,k)).filter(sh=>!q||normText(sh.title+' '+sh.short+' '+(sh.howToAct||'')+' '+(sh.outcomes||'')).includes(q))
 show('Encyclopédie & Conseiller · République V5',`
  <div class="eyebrow">Guides essentiels (en 1 clic)</div>
  <div class="btns" style="margin-bottom:12px">${quickKeys.map(([k,lbl])=>btn('infoDeep '+k,lbl,'soft')).join('')}</div>
  <label class="searchField" style="margin-bottom:10px">${ic('search',17)}<input type="search" data-k="helpSearch" value="${esc(helpQuery)}" placeholder="Rechercher une règle : budget, trésorerie, amendement, 51, traités, Bréval…" aria-label="Rechercher dans l’encyclopédie"></label>
  <div class="encyList">${matches.slice(0,18).map(sh=>`<div class="item">
   <div><b>${esc(sh.title)}</b><small>${esc(sh.short)}</small></div>
   ${btn('infoDeep '+sh.key,'Fiche complète →','soft')}
  </div>`).join('')||'<p class="muted">Aucune fiche ne correspond à cette recherche.</p>'}</div>
 `,true)
}
function prefs(){
 popup='settings'
 show('Réglages et accessibilité',field('sound','Son',['Coupé','Activé'],+settings.sound)+field('volume','Volume',['10 %','25 %','50 %','75 %','100 %'],settings.volume,[10,25,50,75,100])+field('size','Taille du texte',['Normale','Grande','Très grande'],settings.size,[1,1.12,1.24])+field('reduced','Animations',['Standard','Réduites'],+settings.reduced)+field('fast','Résultats',['Progressifs','Instantanés'],+settings.fast)+field('tips','Conseils',['Masqués','Visibles'],+settings.tips)+btn('close','Terminé','primary wide'))
}
function crisisView(){
 const c=s.crisis,e=events.find(y=>y.id===c.id)
 show(e.title,small(e.actor+(e.step?' · Étape '+e.step:'')+(e.region>=0?' · '+REGION_DATA[e.region].name:''))+(!inPower(s)?note('Hors gouvernement : vous pouvez défendre une proposition publique (influence réduite, sans engager directement le Trésor).'):'')+`<p>${esc(e.text)}</p>${c.extra?`<p><b>${esc(c.extra)}</b></p>`:''}${c.answer!==null?note('Votre choix · '+e.actions[c.answer][0]):s.phase==='action'?e.actions.map(([n,fx],j)=>`<div class="project">${pa('answer '+j,n,1,'soft wide')}<small>${Object.entries(fx).map(([k,v])=>(effects[k]||({confidence:'Confiance',cost:'Coût en Md C',unemployment:'Chômage',growth:'Activité'})[k]||k)+(v>0?' en hausse':' en baisse')).join(' · ')}</small></div>`).join('')+note('Si vous laissez le dossier ouvert, le gouvernement peut intervenir. Sans réponse, la tension augmente.'):btn('deal','Choisir une majorité','primary')}`)
}
let pendingLaunch=null
function launchNewGame(cfg,force=false){
 const isTutorial=cfg.mode===0
 if(s&&!force){
  pendingLaunch=cfg
  show('Protéger votre partie en cours',`
   <p>Une partie est déjà enregistrée : <b>${esc(you().name)} · ${date(s.t)}</b> (${esc(resumeStake(s))}).</p>
   <p class="muted">${isTutorial?'L’initiation guidée ne doit jamais écraser votre carrière : votre partie sera conservée dans « Partie précédente » (et vous pouvez l’exporter en JSON dès maintenant).':'Avant de lancer une nouvelle partie, vous pouvez exporter votre sauvegarde actuelle en fichier JSON ou la conserver dans « Partie précédente ».'}</p>
   ${actionsBar(
    btn('export','Exporter en JSON d’abord','paper'),
    btn('confirmLaunch','Conserver dans « Partie précédente » et lancer','primary'),
    btn('close','Annuler','text')
   )}
  `)
  return
 }
 const fresh=create(cfg)
 if(s){
  save('prev',isTutorial?'Carrière conservée avant initiation':'Partie précédente')
 }
 s=fresh
 if(!isTutorial||!load('auto'))save()
 else save('auto','Initiation · '+you().tag)
 pendingLaunch=null
 picking=0;guide=0;mSearch='';mArea=-1;mTag='';lawPage=0;lawRegion=-1;lawCompare=[];mapMode='poll';mapLayer='party';mapDisplayMode='map';mapHighlightLaw='';foundDraft=null;feedbackPage='bureau';simSelected=[];tvDebateState=null;electionNightPlayedFor=-1;coalStep=1;coalDraftA=null;coalDraftB=null;coalCompare=false;budgetChoiceKey='maintain';primeChoiceKey='range'
 goto('bureau');sound('paper')
}

function confirmTurn(){
 const items=typeof unifiedNextItems==='function'?unifiedNextItems(s):[]
 const mand=items.filter(x=>x.tier==='mand')
 const exp=items.filter(x=>x.tier==='exp')
 const opt=items.filter(x=>x.tier==='opt')
 const p=you()
 const queuedMine=s.queue.filter(b=>b.actor===s.me)
 const caducNote=s.leg===s.t+1&&queuedMine.some(b=>b.ready>s.t)?note('Attention : les législatives ont lieu dès la fin de ce trimestre. Tout texte encore en préparation sera caduc avant d’être voté.',true):''
 const renderTier=(title,cls,list)=>list.length?`<div class="eyebrow" style="margin-top:10px">${title}</div>`+list.map(it=>`<div class="nextRow"><div class="nextRowBody"><span class="nextBadge ${cls}">${title}</span> <b>${esc(it.label)}</b><small>${esc(it.sub)}</small></div>${btn('closeAndAct '+it.act,esc(it.cta),'soft')}</div>`).join(''):''
 if(!mand.length&&!exp.length&&!opt.length&&!p.ap&&!queuedMine.length)return dispatch('end')
 show('Clore la phase d’action · '+date(s.t),`
  ${renderTier('Obligatoire','mand',mand)}
  ${renderTier('Expire ce trimestre','exp',exp)}
  ${renderTier('Facultatif','opt',opt)}
  ${queuedMine.length?`<div class="eyebrow" style="margin-top:10px">Textes déposés par votre groupe</div>`+queuedMine.map(b=>`<p class="fact">${esc(billTitle(b))} · ${b.ready>s.t?'en préparation (vote au '+date(b.ready)+')':'inscrit à la séance de ce trimestre'}</p>`).join(''):''}
  ${caducNote}
  ${p.ap>0?note('Il vous reste <b>'+p.ap+' point'+(p.ap>1?'s':'')+' d’action (PA)</b>. À la clôture, les autres formations arbitrent leurs propres dossiers puis les textes passent en séance ; les dossiers laissés sans réponse suivent la décision de référence du gouvernement ou des collectivités.'):note('À la clôture, les autres formations prennent position puis les textes inscrits passent au vote.')}
  ${actionsBar(btn('end','Passer aux votes','primary'),btn('close','Revenir au bureau','soft'))}
 `,true)
}
function compare(){
 guide=s.learn&&s.phase==='formation'?4:0
 if(guide)render(false)
 compareLawsModal(['aide','tva'])
}
function confirmOpposition(){
 show('Choisir l’opposition',(s.rival?proposalDetails(s.rival):note('Aucune majorité alternative. Le cabinet restera en affaires courantes.'))+btn('invest 3','Confirmer mon choix','primary wide'))
}
function motionView(selected){
 const possible=seatedIds(s).filter(i=>i!==s.gov.pm)
 const opts=possible.map(i=>{
  const list=combinations(s,[s.me],[s.gov.pm],i).slice(0,4)
  return list.find(o=>endorsement(s,o).ok)||list.map(o=>counter(s,o)).find(o=>endorsement(s,o).ok)||list[0]||null
 })
 const current=selected===s.me&&!opts[possible.indexOf(selected)]?possible.find((i,k)=>opts[k])??selected:selected
 edit=opts[possible.indexOf(current)]
 const names=possible.map((i,k)=>s.parties[i].leader+' ('+s.parties[i].tag+') · '+(opts[k]?endorsement(s,opts[k]).n:0)+' soutiens')
 const reason=edit&&!endorsement(s,edit).ok?'Obtenez d’abord le consentement des groupes.':''
 show('Censure constructive',field('candidate','Premier ministre proposé',names,current,possible)+(edit?
  proposalDetails(edit)+pa('censure','Déposer la motion',1,'primary wide',reason):note('Aucun accord majoritaire envisageable avec ce candidat.'))+
  note('Les soutiens sont estimés. À défaut de 51 voix, le gouvernement en place reste investi.'))
}
function pactView(id){
 const b=s.queue.find(x=>x.id===id&&x.actor===s.me)
 show('Soutien à un texte',note('Une modification ultérieure libère le partenaire de son engagement.')+seatedIds(s).filter(i=>i!==s.me).map(i=>{
  const u=utility(s,b,i)
  return `<div class="project">${row(partyName(i,false,true),choices[u.choice])}${trustGauge(i,true)}${pa('support '+i+' '+id,'Solliciter le groupe',1,'soft wide',b.deal?.includes(i)?'Accord déjà obtenu.':u.score< -3?'Désaccord sur le fond.':(s.parties[i].trust[s.me]??50)<44?'Médiation préalable nécessaire.':'')}</div>`
 }).join(''))
}
function programModal(){
 popup='program'
 if(pickerTarget===null)pickerTarget=0
 show('Programme électoral · Choisir 3 engagements',measurePicker({mode:'program',selected:edit})+btn('promise','Publier le programme · 1 PA','primary wide',unique(edit)?'':'Choisissez trois mesures distinctes.'),true)
}
function pillarModal(){
 popup='pillar'
 if(pickerTarget===null)pickerTarget=0
 show('Atelier du programme · Choisir vos 3 piliers',measurePicker({mode:'program',selected:edit})+btn('savePillars','Enregistrer mes 3 piliers (0 PA)','primary wide',unique(edit)?'':'Choisissez trois mesures distinctes.'),true)
}
function activePickerCtx(){
 if(modal.open&&popup==='deal')return {mode:'deal',selected:edit?.program||[]}
 if(modal.open&&(popup==='program'||popup==='pillar'))return {mode:'program',selected:edit||[]}
 return {mode:'catalog'}
}
function updatePickerResultsInPlace(){
 const host=document.querySelector((modal.open?'#modal ':'#root ')+'#measureResultsWrap')
 if(host&&typeof measurePickerResults==='function'){
  host.innerHTML=measurePickerResults(activePickerCtx())
  return true
 }
 return false
}
function refreshActivePicker(){
 if(modal.open&&popup==='deal')deal()
 else if(modal.open&&popup==='program')programModal()
 else if(modal.open&&popup==='pillar')pillarModal()
 else render(false)
}
function applyQuizAnswers(mode='keep'){
 const qSet=setupQuizSet||pickQuizSet(options.seed)
 const nextX=[...options.custom.x],areaCounts={}
 qSet.forEach((q,qi)=>{
  const aIdx=quizAnswers[qi]
  if(aIdx===null||aIdx===undefined)return
  const opt=q.options[aIdx]
  if(!opt)return
  if(q.axis>=0&&(mode==='all'||!setupManualAxes.includes(q.axis)))nextX[q.axis]=opt.delta
  if(opt.area!==undefined)areaCounts[opt.area]=(areaCounts[opt.area]||0)+2
  if(opt.areas)opt.areas.forEach((a,idx)=>areaCounts[a]=(areaCounts[a]||0)+(3-idx))
 })
 const topAreas=by(Object.keys(areaCounts).map(Number),a=>areaCounts[a]).slice(0,3)
 while(topAreas.length<3){for(let k=0;k<areas.length;k++)if(!topAreas.includes(k)){topAreas.push(k);break}}
 options.custom.x=nextX
 if(Object.keys(areaCounts).length)options.custom.goals=topAreas
 if(mode==='all')setupManualAxes=[]
 setupQuizMode=false
 notify(mode==='keep'&&setupManualAxes.length?'Questionnaire appliqué en conservant vos réglages manuels.':'Vos arbitrages ont été traduits sur vos cinq axes et vos trois priorités.')
 render(false)
}

function click(a,trigger=null){
 const [k,v,w,z]=a.split(' '),j=Number(v)
 switch(k){
 case 'close':close();break
 case 'closeAndAct':{const rest=a.slice('closeAndAct '.length);close();click(rest);break}
 case 'closeInfo':closeInfo();break
 case 'info':openInfo(v,trigger);break
 case 'infoDeep':openInfoDeep(v);break
 case 'home':goto('home');break
 case 'quickStart':
  launchNewGame({...defaults,seed:seed(),mode:2,scenario:-1,diff:'standard',me:0,custom:clone(profiles[0])});break
 case 'confirmLaunch':
  if(pendingLaunch)launchNewGame(pendingLaunch,true);break
 case 'setup':startSettings();break
 case 'tutorial':startSettings(true);break
 case 'setupStep':setupStep=j;render(true);break
 case 'setupCat':setupCat=j;render(false);break
 case 'toggleScenes':setupShowScenarios=!setupShowScenarios;render(false);break
 case 'setCustomize':setupCustomize=!!j;render(false);break
 case 'openExplore':lawSub='explore';goto('pouvoir',1);break
 case 'pickChallenge':{
  if(options.challenge===v){options.challenge=null}
  else{
   options.challenge=v
   const ch=CHALLENGES_V6.find(x=>x.id===v)
   if(ch){
    options.mode=ch.mode
    options.founder=v==='bassin_assemblee'
    if(options.founder){options.homeRegion=1;options.custom={name:'Collectif du Bassin',tag:'CB',color:'#206378',leader:'Alex Mercier',goals:[8,2,7],x:[-2,-1,0,1,-2]}}
   }
  }
  render(false);break}
 case 'pickMode':
  options.mode=j;options.challenge=null
  if(j===4){options.founder=true;if(!options.custom||profiles.some(p=>p.tag===options.custom.tag))options.custom={name:'Mouvement Citoyen',tag:'MC',color:'#1c6e7d',leader:'Alex Mercier',goals:[0,3,7],x:[0,-1,-1,0,-1]}}
  else if(options.founder&&j===0){options.founder=false;options.custom=clone(profiles[options.me])}
  render(false);break
 case 'pickDiff':options.diff=v;render(false);break
 case 'pickScene':options.scenario=j;if(j===-1)setupShowScenarios=false;render(false);break
 case 'rerollSeed':options.seed=seed();setupQuizSet=pickQuizSet(options.seed);render(false);break
 case 'founderMode':
  options.founder=!!j
  if(options.founder)options.custom={name:'Mouvement Citoyen',tag:'MC',color:'#1c6e7d',leader:'Alex Mercier',goals:[0,3,7],x:[0,-1,-1,0,-1]}
  else options.custom=clone(profiles[options.me])
  render(false);break
 case 'pick':options.me=j;options.founder=false;options.custom=clone(profiles[j]);options.portraitId='party_'+j;setupManualAxes=[];render(false);break
 case 'pickPortrait':options.portraitId=v;render(false);break
 case 'portraitFilter':portraitFilter=v||'all';render(false);break
 case 'pickOrigin':options.originId=v;render(false);break
 case 'toggleCustomize':setupCustomize=!setupCustomize;render(false);break
 case 'setQuizMode':setupQuizMode=!!j;setupQuizStep=0;render(false);break
 case 'quiz':quizAnswers[j]=Number(w);render(false);break
 case 'quizNav':{const qLen=(setupQuizSet||QUIZ).length;setupQuizStep=limit(setupQuizStep+j,0,qLen);render(false);break}
 case 'quizSkip':{const qLen=(setupQuizSet||QUIZ).length;quizAnswers[setupQuizStep]=null;setupQuizStep=limit(setupQuizStep+1,0,qLen);render(false);break}
 case 'applyQuiz':applyQuizAnswers(v||'keep');break
 case 'resetLine':options.custom=clone(profiles[options.me]);setupManualAxes=[];notify('Ligne héritée du parti rétablie.');render(false);break
 case 'beginKeep':
  options.founder=false;options.custom=clone(profiles[options.me])
 case 'begin':
  launchNewGame(options);break
 case 'pickBudgetOpt':budgetChoiceKey=v||'maintain';render(false);break
 case 'applyBudgetOpt':dispatch('budgetStrategy',{choice:v||budgetChoiceKey},true);break
 case 'pickPrimeOpt':primeChoiceKey=v||'range';render(false);break
 case 'applyPrimeOpt':dispatch('primeChoice',v||primeChoiceKey,true);break
 case 'withdrawnAct':dispatch('withdrawnAct',{id:v,action:w},true);break
 case 'hundredStep':dispatch('hundredStep',j,true);break
 case 'coalStep':coalStep=limit(j,1,3);deal();break
 case 'saveCoalDraft':
  if(v==='A')coalDraftA=clone(edit);else coalDraftB=clone(edit)
  notify('Projet '+v+' enregistré pour comparaison.');deal();break
 case 'loadCoalDraft':
  if(v==='A'&&coalDraftA)edit=clone(coalDraftA)
  else if(v==='B'&&coalDraftB)edit=clone(coalDraftB)
  if(s.round<3&&unique(edit.program)){s=reduce(s,command(s,'editOffer',edit));save()}
  coalCompare=false;deal();break
 case 'toggleCoalCompare':coalCompare=!coalCompare;deal();break
 case 'resume':goto('bureau');break
 case 'saves':savesScreen();break
 case 'save':if(!load(v)||confirm('Remplacer cet emplacement ?')){check(save(v,$('[data-k="saveName"]')?.value||date(s.t)),localError);savesScreen();notify('Sauvegarde enregistrée.')}break
 case 'load':restore(load(v).data);break
 case 'loadV1':restore(load(v,legacyKey).data);break
 case 'import':$('#importer').click();break
 case 'export':{
  const url=URL.createObjectURL(new Blob([JSON.stringify(pack(s))],{type:'application/json'}))
  const link=document.createElement('a');link.href=url;link.download='Republique-V2-T'+(s.t%4+1)+'-'+(2027+Math.floor(s.t/4))+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);break}
 case 'settings':prefs();break
 case 'help':help();break
 case 'page':goto(v,+w||0);break
 case 'tab':goto(page,j);break
 case 'profile':inspectMember(j);break
 case 'relDetails':relDetailsView(j);break
 case 'openFigure':figureModal(v);break
 case 'figureCircle':figureFilter=v||'all';render(false);break
 case 'figureMode':figureView=v||'grid';render(false);break
 case 'actFigure':dispatch('figureAct',{id:v,kind:w},true);break
 case 'guide':guide=j;render(false);break
 case 'compare':compare();break
 case 'dismissFeedback':if(s)s.feedback=null;render(false);break
 case 'deal':edit=clone(s.offer);pickerTarget=0;deal();break
 case 'negotiate':dispatch('negotiate',edit);edit=clone(s.offer);deal();break
 case 'counter':edit=clone(s.draftOffer);deal();break
 case 'invite':show('Proposition concurrente',proposalDetails(s.invite)+(!endorsement(s,s.invite).ok?note('Certains groupes refusent. Revenez à votre offre pour obtenir leur accord.',true):'')+btn('invest 1','Accepter et investir','primary wide',endorsement(s,s.invite).ok?'':'Accord incomplet.')+btn('deal','Revoir mon offre','soft wide'));break
 case 'invest':j===3?dispatch('oppose'):dispatch('invest',j);if(!s.gov)notify(s.phase==='formation'?'Investiture refusée. Une nouvelle proposition est possible.':'Gouvernement non investi. Affaires courantes.');else notify('Gouvernement investi avec '+seats(s,allies(s.gov))+' voix.');break
 case 'oppose':confirmOpposition();break
 case 'pickSlot':pickerTarget=j;refreshActivePicker();break
 case 'chooseMeasure':{
  const slot=Number(w)||0
  if(popup==='deal'){
   edit.program[slot]=v
   if(s.round<3&&unique(edit.program)){s=reduce(s,command(s,'editOffer',edit));save()}
   pickerTarget=(slot+1)%3
   deal()
  }else if(popup==='program'){
   edit[slot]=v;pickerTarget=(slot+1)%3;programModal()
  }else if(popup==='pillar'){
   edit[slot]=v;pickerTarget=(slot+1)%3;pillarModal()
  }
  break}
 case 'mtag':mTag=v||'';lawPage=0;refreshActivePicker();break
 case 'marea':mArea=j;lawPage=0;refreshActivePicker();break
 case 'mclear':mSearch='';mArea=-1;mTag='';lawRegion=-1;lawPage=0;refreshActivePicker();break
 case 'mclearTightest':
  if(mSearch)mSearch=''
  else if(lawRegion>=0)lawRegion=-1
  else if(mArea>=0)mArea=-1
  else mTag=''
  lawPage=0;refreshActivePicker();break
 case 'lawSub':lawSub=v||'mine';render(false);break
 case 'lawPage':lawPage=Math.max(0,j);render(false);break
 case 'toggleCompareLaw':
  if(lawCompare.includes(v))lawCompare=lawCompare.filter(x=>x!==v)
  else if(lawCompare.length<3)lawCompare=[...lawCompare,v]
  render(false);break
 case 'openCompareLaws':compareLawsModal(lawCompare);break
 case 'clearCompareLaws':lawCompare=[];render(false);break
 case 'crisis':crisisView();break
 case 'openBreval':brevalModal();break
 case 'brevalAct':dispatch('breval',j,true);break
 case 'openLocal':
  localOrigin={page,sub,activeGroup,mapLayer,scrollY:typeof window!=='undefined'?window.scrollY||0:0,act:'openLocal'}
  localChoiceModal();break
 case 'localAct':dispatch('localChoice',j,true);break
 case 'openPress':pressModal(v);break
 case 'pressAct':{
  const next=reduce(s,command(s,'press',{id:v,action:w,choice:Number(z)||0,tone:pressTone}))
  s=next;save();sound()
  const updated=s.press?.inbox?.find(x=>x.id===v)
  if(updated&&updated.status==='relance'){pressModal(v);render(false)}
  else{close();render(false);notify(w==='defer'?'Sollicitation reportée.':w==='answer'||w==='followup'?'Prise de parole enregistrée (revue de presse disponible).':'Sollicitation close.')}
  break}
 case 'setModalTone':pressTone=v||'pedagogique';pressModal(w);break
 case 'setTone':pressTone=v||'pedagogique';render(false);break
 case 'studioFmt':studioFormat=v||'conference';render(false);break
 case 'studioTheme':studioTheme=j;studioAngle=0;render(false);break
 case 'studioAngle':studioAngle=j;render(false);break
 case 'studioReg':studioRegion=j;render(false);break
 case 'studioRival':studioRival=j;render(false);break
 case 'launchStudio':dispatch('pressStudio',{formatId:studioFormat,themeIdx:studioTheme,angleIdx:studioAngle,toneId:pressTone,regionIdx:studioRegion,rivalId:studioRival},true);break
 case 'saveSlogan':{
  const val=$('[data-k="sloganEdit"]')?.value||''
  dispatch('updateProgram',{slogan:val},true);break}
 case 'pickPillar':ensureV3(s);edit=s.profile.pillars.slice();pickerTarget=j;pillarModal();break
 case 'savePillars':dispatch('updateProgram',{pillars:edit},true);break
 case 'postAgora':dispatch('agora',{themeIdx:j,angleIdx:Number(w)},true);break
 case 'closeTurn':confirmTurn();break
 case 'law':editLaw(v);break
 case 'showZones':mapHighlightLaw=v;close();goto('country',0);break
 case 'clearZones':mapHighlightLaw='';render(false);break
 case 'file':dispatch('bill',edit);break
 case 'drop':dispatch('withdrawBill',v,true);break
 case 'voteDetails':show(esc(s.votes[j].title),voteHistory(s.votes[j]));break
 case 'pact':pactView(v);break
 case 'support':dispatch('pact',{id:w,i:j},true);break
 case 'openAmend':editLaw('',true);break
 case 'amend':dispatch('amend',edit);break
 case 'next':case 'end':case 'skip':case 'delay':case 'dissolve':dispatch(k);break
 case 'cast':case 'signal':case 'sign':dispatch(k,j);break
 case 'rally':case 'inspect':dispatch(k,null,true);break
 case 'critique':case 'campaign':case 'recruit':case 'petition':case 'debate':case 'answer':case 'mediate':case 'budget':dispatch(k,j,true);break
 case 'leave':show('Quitter la coalition',note('Si les soutiens tombent sous 51 voix ou si le Premier ministre se retire, le cabinet passe en affaires courantes.',true)+btn('exitDeal','Rompre l’accord','red wide'));break
 case 'exitDeal':dispatch('leave');break
 case 'motion':popup='motion';motionView(s.me);break
 case 'censure':dispatch('motion',edit);break
 case 'region':atlasNeighbor='';activeGroup=j;render(false);break
 case 'jumpRegion':atlasNeighbor='';activeGroup=j;mapDisplayMode='map';goto('country',0);break
 case 'pickNeighbor':atlasNeighbor=v||'lydor';mapDisplayMode='map';if(page!=='country'||sub!==0)goto('country',0);else render(false);break
 case 'toggleSound':
  settings.sound=!settings.sound;storeLocal('settings',settings);render(false)
  if(settings.sound)sound('tick')
  notify(settings.sound?'Effets sonores éditoriaux activés.':'Son coupé.')
  break
 case 'simToggle':{
  const base=(simSelected.length?simSelected:(s.gov?allies(s.gov):[s.me].filter(i=>s.parties[i]?.seats>0))).filter(x=>x>=0)
  simSelected=base.includes(j)?base.filter(x=>x!==j):[...base,j]
  if(!simSelected.length)simSelected=[-1]
  render(false);break}
 case 'simReset':simSelected=[];render(false);break
 case 'journalCat':journalCat=j;render(false);break
 case 'govSub':govSub=j;render(false);break
 case 'jumpArea':lawSub='explore';mArea=j;mSearch='';mTag='';lawPage=0;goto('pouvoir',1);break
 case 'diploAct':dispatch('diploAct',{nbId:v,kind:w},true);break
 case 'regionCredit':dispatch('regionCredit',j,true);break
 case 'ruptureChoice':dispatch('ruptureAct',v,true);break
 case 'scandalChoice':dispatch('scandalAct',v,true);break
 case 'leakChoice':dispatch('leakAct',v,true);break
 case 'makeSecretPact':dispatch('secretPact',{partyId:j},true);break
 case 'reshuffle':dispatch('reshuffle',{portId:v,partyId:Number(w)},true);break
 case 'plfEnv':dispatch('plfAdjust',{idx:j,val:Number(w)},true);break
 case 'concert':dispatch('concert',v,true);break
 case 'concertOpt':dispatch('concert',{groupId:v,choiceIdx:Number(w)||0},true);break
 case 'nbInfluence':dispatch('neighborInfluence',{nbId:v,kind:w},true);break
 case 'mapGroup':{
  const gr=MAP_GROUPS.find(g=>g.id===v)
  if(gr)mapLayer=gr.layers[0]
  render(false);break}
 case 'treaty':dispatch('treaty',{treatyId:v,action:w},true);break
 case 'shadowCab':dispatch('shadowCabinet',null,true);break
 case 'counterBud':dispatch('counterBudget',j,true);break
 case 'inquiry':dispatch('inquiry',null,true);break
 case 'quickAmend':{
  if(!edit)break
  const p=policies[edit.id],canCl=CLAUSE_ELIGIBLE.includes(edit.id)
  if(v==='light'){edit.scale=0;if(p.cost>0&&!lockFund)edit.fund=2}
  else if(v==='balanced'){edit.scale=1;if(p.cost>0&&!lockFund)edit.fund=1}
  else{edit.scale=2;if(canCl)edit.clause=1}
  show((popup==='amend'?'Amender · ':'')+p.title,policyEditor(popup==='amend'),true)
  break}
 case 'toggleAllRivals':studioAllRivals=!studioAllRivals;render(false);break
 case 'debateObj':if(tvDebateState)tvDebateState.objective=v||'cred';render(false);break
 case 'debatePrep':{
  if(!tvDebateState)break
  const cur=tvDebateState.prepIds||[]
  if(cur.includes(v))tvDebateState.prepIds=cur.filter(x=>x!==v)
  else if(cur.length<2)tvDebateState.prepIds=[...cur,v]
  else tvDebateState.prepIds=[cur[1],v]
  render(false);break}
 case 'startLiveDebate':
  if(!tvDebateState)startTvDebate(s,'live')
  else{tvDebateState.mode='live';tvDebateState.round=0;tvDebateState.momentum=50;tvDebateState.trapUsed=false;tvDebateState.usedStyles={};tvDebateState.log=[];tvDebateState.done=false;tvDebateState.bestQuote='';tvDebateState.promiseLabel=''}
  render(false);break
 case 'startRehearsalDebate':
  if(!tvDebateState)startTvDebate(s,'rehearsal')
  else{tvDebateState.mode='rehearsal';tvDebateState.round=0;tvDebateState.momentum=50;tvDebateState.trapUsed=false;tvDebateState.usedStyles={};tvDebateState.log=[];tvDebateState.done=false}
  render(false);break
 case 'debateStep':stepTvDebate(s,v);sound('press');render(false);break
 case 'finishDebate':
  if(tvDebateState)dispatch('tvDebate',{rivalId:tvDebateState.rivalId,momentum:tvDebateState.momentum,quote:tvDebateState.bestQuote,promiseLabel:tvDebateState.promiseLabel},true)
  tvDebateState=null;break
 case 'resetDebate':startTvDebate(s,'prep');render(false);break
 case 'replayElectionNight':if(typeof openElectionNight==='function')openElectionNight(s,0);break
 case 'electionStep':if(typeof openElectionNight==='function')openElectionNight(s,j);break
 case 'replaySameSeed':if(s)launchNewGame(clone(s.config));break
 case 'commitFilter':commitFilter=v||'all';render(false);break
 case 'petCreate':{
  const cause=PETITION_CAUSES[petCauseIdx]||PETITION_CAUSES[0]
  dispatch('petition',{action:'create',cause:cause.id,region:petRegionIdx,target:PET_RECIPS[petRecipIdx]||cause.target},true)
  break}
 case 'petRelay':dispatch('petition',{action:'relay',id:v},true);break
 case 'petDeliver':dispatch('petition',{action:'deliver',id:v},true);break
 case 'openPoi':{
  const pt=ATLAS_POIS.find(x=>x.id===v)
  const workLaw=v?.startsWith('work_')?policies[v.slice(5)]:null
  if(workLaw){editLaw(workLaw.id);break}
  if(!pt)break
  const rg=REGION_DATA[pt.reg],pol=policies[pt.law]
  show(esc(pt.name),`
   ${small(esc(rg.name)+' · Point d’intérêt territorial')}
   <p>${esc(pt.desc)}</p>
   ${pol?`<div class="briefing"><b>Mesure directement liée :</b> ${esc(pol.title)}<br><small>${esc(pol.desc)}</small></div>`:''}
   ${actionsBar(pol?btn('law '+pol.id,'Simuler « '+esc(pol.title)+' »','primary'):'',btn('region '+pt.reg,'Inspecter '+esc(rg.name),'soft'))}
  `)
  break}
 case 'speechRegion':studioFormat='terrain';studioRegion=j;goto('medias',0);break
 case 'jumpRegionLaws':lawSub='explore';lawRegion=j;mSearch='';mArea=-1;mTag='';lawPage=0;goto('pouvoir',1);break
 case 'atlasZoom':{
  if(v==='in')atlasZoom=limit(round(atlasZoom*1.25),.85,2.6)
  else if(v==='out')atlasZoom=limit(round(atlasZoom/1.25),.85,2.6)
  else{atlasZoom=1;atlasPan={x:0,y:0}}
  const vp=$('#atlasViewport');if(vp){
   vp.setAttribute('transform',atlasTransform())
   const lod=$('#atlasLod');if(lod)lod.classList.toggle('visible',atlasZoom>1.3)
   const h=$('.atlasHint');if(h&&typeof atlasHintHtml==='function')h.innerHTML=atlasHintHtml()
  }else render(false)
  break}
 case 'mapMode':mapMode=v;render(false);break
 case 'mapLayer':mapLayer=v;render(false);break
 case 'mapDisplay':mapDisplayMode=v;render(false);break
 case 'openShare':shareModal();break
 case 'copyChallengeLink':doCopyChallengeLink();break
 case 'openSearch':quickSearchQuery='';quickSearchModal();$('#modal [data-k="quickSearch"]')?.focus({preventScroll:true});break
 case 'quickJump':{const rest=a.slice('quickJump '.length);close();click(rest);break}
 case 'jumpMediaTheme':studioTheme=j;studioAngle=0;goto('medias',0);break
 case 'journalArchive':journalArchiveIdx=j;render(false);break
 case 'acceptChallenge':{
  if(!pendingChallenge)break
  const ch=pendingChallenge;pendingChallenge=null
  const isFounder=ch.mode===4||!!ch.founder
  const cfg={...defaults,seed:ch.seed,scenario:ch.scenario??-1,mode:ch.mode,diff:ch.diff,me:ch.party,founder:isFounder,homeRegion:ch.homeRegion??0}
  if(!isFounder)cfg.custom=clone(profiles[ch.party]||profiles[0])
  const fresh=create(cfg)
  if(s)save('prev','Partie précédente')
  s=fresh;save();goto('bureau');notify('Défi #'+ch.seed+' lancé !');break}
 case 'dismissChallenge':pendingChallenge=null;render(false);break
 case 'downloadCard':doDownloadCard();break
 case 'shareSummary':doShareSummary();break
 case 'toggleAdvisor':dispatch('toggleAdvisor',null,true);break
 case 'congress':popup='congress';edit=clone(you());congress();break
 case 'position':dispatch('congress',edit.x,true);break
 case 'program':edit=you().goals.map(v=>Object.values(policies).find(p=>p.area===v)?.id||'aide');pickerTarget=0;programModal();break
 case 'promise':dispatch('programme',edit,true);break
 case 'openFoundation':foundDraft=null;foundationModal();break
 case 'prepFound':dispatch('prepFound',foundDraft?.homeRegion??0,true);break
 case 'tryFound':dispatch('foundParty',clone(foundDraft),true);break
 default:throw Error('Action introuvable : '+k)
 }
}
function congress(){
 show('Congrès du parti',axisInputs(edit,'x',true)+note('Coût en crédibilité · '+fmt(4*distance(you().x,edit.x),0)+' points. Les revirements pèsent aussi sur la cohésion, mais réalignent votre image perçue.')+btn('position','Enregistrer les 5 axes · 1\u00a0PA','primary wide'))
}
function syncAxisSliderUI(el,ax,val,prefix){
 const lbl=axisLabels[ax]?.[val+3]||''
 const h=axisHelp[ax]?.[val+3]
 el.setAttribute('aria-valuetext',lbl)
 const wrap=el.closest('.uxAxis')
 if(!wrap)return
 const out=wrap.querySelector('[data-axis-out]')
 if(out)out.textContent=lbl
 const hint=wrap.querySelector('[data-axis-hint]')
 if(hint&&h)hint.textContent=h.sense
 const ib=wrap.querySelector('.ibtn')
 if(ib){ib.dataset.a=`info axis-${ax}-${val+3}`;ib.setAttribute('aria-label','Détail de la position : '+lbl);ib.title='Détail de la position : '+lbl}
}
function reportError(e){
 if(modal.open&&$('#msg'))$('#msg').textContent=e.message
 else notify(e.message)
}
let atlasDrag=null,atlasSuppressClick=false,atlasPinchDist=0
document.addEventListener('click',e=>{
 if(atlasSuppressClick){atlasSuppressClick=false;return}
 const target=e.target.closest('[data-a]')
 if(!target||target.disabled)return
 if(e.detail>1&&target.tagName==='BUTTON')return
 try{click(target.dataset.a,target)}catch(err){reportError(err)}
})
document.addEventListener('wheel',e=>{
 const svg=e.target.closest?.('#atlasSvg')
 if(!svg)return
 e.preventDefault()
 atlasZoom=limit(round(atlasZoom*(e.deltaY<0?1.14:0.88)),.85,2.6)
 const vp=$('#atlasViewport');if(vp)vp.setAttribute('transform',atlasTransform())
 const lod=$('#atlasLod');if(lod)lod.classList.toggle('visible',atlasZoom>1.3)
 const h=$('.atlasHint');if(h&&typeof atlasHintHtml==='function')h.innerHTML=atlasHintHtml()
},{passive:false})
document.addEventListener('pointerdown',e=>{
 const svg=e.target.closest?.('#atlasSvg')
 if(!svg||e.button>0)return
 atlasDrag={id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:atlasPan.x,oy:atlasPan.y,moved:false}
})
document.addEventListener('pointermove',e=>{
 if(!atlasDrag||atlasDrag.id!==e.pointerId)return
 const dx=e.clientX-atlasDrag.sx,dy=e.clientY-atlasDrag.sy
 if(Math.hypot(dx,dy)>6)atlasDrag.moved=true
 if(!atlasDrag.moved)return
 atlasPan.x=limit(atlasDrag.ox+dx*1.2,-320,320)
 atlasPan.y=limit(atlasDrag.oy+dy*1.2,-240,240)
 const vp=$('#atlasViewport');if(vp)vp.setAttribute('transform',atlasTransform())
})
document.addEventListener('pointerup',e=>{
 if(!atlasDrag||atlasDrag.id!==e.pointerId)return
 if(atlasDrag.moved){atlasSuppressClick=true;setTimeout(()=>{atlasSuppressClick=false},80)}
 atlasDrag=null
})
document.addEventListener('touchmove',e=>{
 if(e.touches.length===2&&e.target.closest?.('#atlasSvg')){
  e.preventDefault()
  const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
  if(atlasPinchDist>0){
   atlasZoom=limit(round(atlasZoom*(d/atlasPinchDist)),.85,2.6)
   const vp=$('#atlasViewport');if(vp)vp.setAttribute('transform',atlasTransform())
   const lod=$('#atlasLod');if(lod)lod.classList.toggle('visible',atlasZoom>1.3)
  }
  atlasPinchDist=d
 }
},{passive:false})
document.addEventListener('touchend',()=>{atlasPinchDist=0})
document.addEventListener('mouseover',e=>{
 const tipEl=e.target.closest?.('[data-tip]')
 if(tipEl){const box=$('#atlasTip');if(box){box.textContent=tipEl.dataset.tip;box.hidden=false}}
 const hEl=e.target.closest?.('[data-htip]')
 if(hEl){const hb=$('#hemiTip');if(hb)hb.textContent=hEl.dataset.htip}
})
document.addEventListener('mouseout',e=>{
 if(e.target.closest?.('[data-tip]')){const box=$('#atlasTip');if(box)box.hidden=true}
})
document.addEventListener('keydown',e=>{
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&s){e.preventDefault();quickSearchQuery='';quickSearchModal();$('#modal [data-k="quickSearch"]')?.focus({preventScroll:true});return}
 if(e.key==='Escape'&&helpPop&&!helpPop.hidden){e.preventDefault();closeInfo();return}
 if((e.key==='Enter'||e.key===' ')&&e.target?.matches?.('.mapReg[data-a], .mapNeighbor[data-a], .ringNode[data-a], .chamber circle[data-a]')){
  e.preventDefault();try{click(e.target.dataset.a,e.target)}catch(err){reportError(err)}
 }
})
document.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.k
 if(!k)return
 if(el.type==='range'){
  const val=Number(el.value)
  if(modal.open&&popup==='congress'&&/^x\d$/.test(k)){
   const ax=+k[1];edit.x[ax]=val;syncAxisSliderUI(el,ax,val,'x');return
  }
  if(modal.open&&popup==='foundation'&&foundDraft&&/^fx\d$/.test(k)){
   const ax=+k[2];foundDraft.x[ax]=val;syncAxisSliderUI(el,ax,val,'fx');return
  }
  if(page==='setup'&&!modal.open&&/^x\d$/.test(k)){
   const ax=+k[1];options.custom.x[ax]=val;if(!setupManualAxes.includes(ax))setupManualAxes.push(ax);syncAxisSliderUI(el,ax,val,'x');return
  }
 }
 if(k==='msearch'){
  mSearch=el.value
  lawPage=0
  if(updatePickerResultsInPlace())return
  const pos=el.selectionStart
  refreshActivePicker()
  const inp=document.querySelector((modal.open?'#modal ':'#root ')+'[data-k="msearch"]')
  if(inp){inp.focus({preventScroll:true});try{inp.setSelectionRange(pos,pos)}catch{}}
  return
 }
 if(k==='helpSearch'){
  helpQuery=el.value
  const pos=el.selectionStart
  help()
  const inp=document.querySelector('#modal [data-k="helpSearch"]')
  if(inp){inp.focus({preventScroll:true});try{inp.setSelectionRange(pos,pos)}catch{}}
  return
 }
 if(k==='quickSearch'){
  quickSearchQuery=el.value
  const pos=el.selectionStart
  quickSearchModal()
  const inp=document.querySelector('#modal [data-k="quickSearch"]')
  if(inp){inp.focus({preventScroll:true});try{inp.setSelectionRange(pos,pos)}catch{}}
  return
 }
 if(modal.open&&popup==='foundation'&&foundDraft){
  if(k==='fname')foundDraft.name=el.value
  else if(k==='ftag')foundDraft.tag=el.value.toUpperCase()
  else if(k==='fleader')foundDraft.leader=el.value
  else if(k==='fcolor')foundDraft.color=el.value
  return
 }
 if(page==='setup'&&!modal.open&&el.tagName==='INPUT'){
  if(k==='seed'){const n=Number(el.value);if(int(n,1,4294967295)){options.seed=n;render(false)}}
  else options.custom[k]=el.value
 }
})
modal.addEventListener('cancel',e=>{e.preventDefault();close()})
modal.addEventListener('click',e=>{if(e.target===modal)close()})
if(helpBackdrop)helpBackdrop.addEventListener('click',()=>closeInfo())
document.addEventListener('change',async e=>{
 const el=e.target,k=el.dataset.k,val=el.value,n=+val
 try{
  if(el.id==='importer'){
   if(!el.files.length)return
   check(el.files[0].size<12000000,'Fichier trop volumineux.')
   let data;try{data=JSON.parse(await el.files[0].text())}catch{throw Error('JSON illisible. Partie conservée.')}
   restore(data);return
  }
  if(k==='expandedLandscape'&&page==='setup'){options.expandedLandscape=!!el.checked;render(false);return}
  if(k==='lockFund'&&modal.open&&['law','amend'].includes(popup)){
   const dState=[...modal.querySelectorAll('details')].map(d=>d.open)
   lockFund=!!el.checked
   show((popup==='amend'?'Amender · ':'')+policies[edit.id].title,policyEditor(popup==='amend'),true)
   modal.querySelectorAll('details').forEach((d,i)=>{if(dState[i]!==undefined)d.open=dState[i]})
   return
  }
  if(k==='mAreaSel'){mArea=n;lawPage=0;if(!updatePickerResultsInPlace())refreshActivePicker();return}
  if(k==='mTagSel'){mTag=val||'';lawPage=0;if(!updatePickerResultsInPlace())refreshActivePicker();return}
  if(k==='lawRegion'&&!modal.open){lawRegion=n-1;lawPage=0;if(!updatePickerResultsInPlace())render(false);return}
  if(k==='studioThemeSel'&&!modal.open){studioTheme=n;studioAngle=0;render(false);return}
  if(k==='studioFmtSel'&&!modal.open){studioFormat=STUDIO_FORMATS[n]?.id||'conference';render(false);return}
  if(k==='pressToneSel'&&!modal.open){pressTone=STUDIO_TONES[n]?.id||'pedagogique';render(false);return}
  if(k==='studioRegSel'&&!modal.open){studioRegion=n;render(false);return}
  if(k==='petCause'&&!modal.open){petCauseIdx=n;render(false);return}
  if(k==='petRegion'&&!modal.open){petRegionIdx=n;render(false);return}
  if(k==='petRecip'&&!modal.open){petRecipIdx=n;render(false);return}
  if(el.type==='range'&&k){
   if(modal.open&&popup==='congress'&&/^x\d$/.test(k)){edit.x[+k[1]]=n;congress()}
   else if(modal.open&&popup==='foundation'&&foundDraft&&/^fx\d$/.test(k)){foundDraft.x[+k[2]]=n;foundationModal()}
   else if(page==='setup'&&!modal.open&&/^x\d$/.test(k)){const ax=+k[1];options.custom.x[ax]=n;if(!setupManualAxes.includes(ax))setupManualAxes.push(ax);render(false)}
   document.querySelector((modal.open?'#modal ':'#root ')+'[data-k="'+k+'"]')?.focus({preventScroll:true})
   return
  }
  if(!k||el.tagName!=='SELECT')return
  if(modal.open){
   if(popup==='settings'){settings[k]=['sound','tips','reduced','fast'].includes(k)?!!n:n;storeLocal('settings',settings);render(false);sound()}
   else if(popup==='motion'){motionView(n)}
   else if(popup==='deal'){
    if(k.startsWith('role')){
     const i=+k.slice(4),o=edit
     o.members=o.members.filter(x=>x!==i);o.outside=o.outside.filter(x=>x!==i)
     if(n===1)o.members.push(i);if(n===2)o.outside.push(i)
     o.jobs=o.jobs.map(j=>o.members.includes(j)?j:o.pm)
    }else if(k.startsWith('job'))edit.jobs[+k.slice(3)]=n
    else edit[k]=n
    if(s.round<3&&unique(edit.program)){s=reduce(s,command(s,'editOffer',edit));save()}
    const state=[...modal.querySelectorAll('details')].map(d=>d.open);deal();modal.querySelectorAll('details').forEach((d,i)=>d.open=state[i])
   }else if(['law','amend'].includes(popup)){
    const dState=[...modal.querySelectorAll('details')].map(d=>d.open)
    edit[k]=k==='repeal'?!!n:n;show((popup==='amend'?'Amender · ':'')+policies[edit.id].title,policyEditor(popup==='amend'),true)
    modal.querySelectorAll('details').forEach((d,i)=>{if(dState[i]!==undefined)d.open=dState[i]})
   }else if(popup==='congress'){edit.x[+k[1]]=n;congress()}
   else if(popup==='foundation'&&foundDraft){
    if(k==='fhome')foundDraft.homeRegion=n
    else if(k.startsWith('fg'))foundDraft.goals[+k.slice(2)]=n
    else if(k.startsWith('fx'))foundDraft.x[+k.slice(2)]=n
    foundationModal()
   }
  }else if(page==='setup'){
   if(k[0]==='x'){const ax=+k[1];options.custom.x[ax]=n;if(!setupManualAxes.includes(ax))setupManualAxes.push(ax);render(false)}
   else if(k[0]==='g'){options.custom.goals[+k[1]]=n;render(false)}
   else if(k==='homeRegion'){options.homeRegion=n;render(false)}
   else if(k==='compareParty'){setupCompareParty=n-1;render(false)}
   else{options[k]=n;render(false)}
  }
  document.querySelector((modal.open?'#modal ':'#root ')+'[data-k="'+k+'"]')?.focus({preventScroll:true})
 }catch(err){reportError(err)}
})
settings={...settings,...load('settings')}
try{
 const params=typeof location!=='undefined'?new URLSearchParams(location.search):null
 const sd=params?Number(params.get('seed')):0
 if(int(sd,1,4294967295)){
  const pRaw=params.get('party')
  const byTag=pRaw?profiles.findIndex(pr=>pr.tag.toLowerCase()===pRaw.toLowerCase()):-1
  const pt=byTag>=0?byTag:Number(pRaw??0)
  const md=Number(params.get('mode')??2),df=params.get('diff')||'standard'
  const scRaw=params.get('scenario'),scNum=scRaw!==null&&scRaw!==''?Number(scRaw):-1
  const hr=Number(params.get('region')??0)
  pendingChallenge={seed:sd,party:int(pt,0,profiles.length-1)?pt:0,mode:int(md,0,4)?md:2,diff:diffKey(df),scenario:int(scNum,-1,2)?scNum:-1,founder:params.get('founder')==='1'||md===4,homeRegion:int(hr,0,5)?hr:0}
 }
}catch{}
try{const current=load('auto');if(current)s=unpack(current.data)}catch{localError='La sauvegarde automatique est incompatible. Les autres emplacements restent disponibles.'}
render()
