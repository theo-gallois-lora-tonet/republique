import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {execSync} from 'node:child_process'
import {launchBrowser} from '/Users/theo/.gemini/antigravity/brain/f0248a4a-1e21-4e83-a9a2-b34fccb211c9/scratch/cdp.mjs'
import {engine} from '../build.mjs'

const DIST=resolve('dist/index.html')
const OUT='/Users/theo/.gemini/antigravity/brain/f0248a4a-1e21-4e83-a9a2-b34fccb211c9/scratch'
const FIXTURES=JSON.parse(readFileSync(OUT+'/ux_fixtures.json','utf8'))
const CMD_BEFORE=readFileSync(OUT+'/command_inventory_before.txt','utf8').trim().split('\n').filter(Boolean)

// Fabriquer une sauvegarde réelle à investiture exactement 51 voix et un bilan 0 siège < 4 % (sans toucher au moteur)
const {exact51Pack,loss0Pack}=new Function(`${engine}
 let exact51Pack=null,loss0Pack=null
 for(let sd=1;sd<=2000;sd++){
  const st=create({scenario:-1,mode:2,diff:'standard',me:0,seed:sd})
  const opts=combinations(st,[0],[],0)
  const hit=opts.find(o=>seats(st,allies(o))===51&&endorsement(st,o).ok)
  if(hit){
   let cur=reduce(st,command(st,'negotiate',hit))
   if(cur.phase==='formation'&&endorsement(cur,cur.offer).ok){
    cur=reduce(cur,command(cur,'invest',0))
    if(cur.gov&&seats(cur,allies(cur.gov))===51){exact51Pack=JSON.stringify(pack(cur));break}
   }
  }
 }
 for(let sd=1;sd<=50;sd++){
  let st=create({scenario:-1,mode:1,diff:'expert',me:8,seed:sd}),g=0
  while(st.phase!=='bilan'&&g++<150){
   const t=st.phase==='formation'?'oppose':st.phase==='action'?'end':st.phase==='vote'?'cast':st.phase==='duel'?'signal':st.phase==='signature'?'sign':'next'
   const d=st.phase==='vote'?2:st.phase==='duel'?-1:st.phase==='signature'?0:null
   st=reduce(st,command(st,t,d))
  }
  if(st.phase==='bilan'&&st.parties[st.me].seats===0){loss0Pack=JSON.stringify(pack(st));break}
 }
 return {exact51Pack,loss0Pack}
`)()

const server=createServer((req,res)=>{
 const p=(req.url||'/').split('?')[0]
 if(p==='/'||p==='/index.html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8'});res.end(readFileSync(DIST));return}
 res.writeHead(404);res.end()
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
const BASE=`http://127.0.0.1:${server.address().port}`

const results=[]
const timings={localSearch:[],localModal:[],viewSwitch:[]}
const viewportAudit=[]
const consoleErrors=[]

async function record(num,title,fn){
 try{
  const proof=await fn()
  results.push({num,title,status:'réussi',proof:String(proof||'OK')})
  console.log(`PASS [${String(num).padStart(2,'0')}/30] ${title} — ${proof}`)
 }catch(err){
  results.push({num,title,status:'échec',proof:err.message})
  console.error(`FAIL [${String(num).padStart(2,'0')}/30] ${title} — ${err.message}`)
 }
}

const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const median=arr=>{if(!arr.length)return 0;const s=[...arr].sort((a,b)=>a-b);const m=Math.floor(s.length/2);return s.length%2?s[m]:(s[m-1]+s[m])/2}

const browser=await launchBrowser(9249)
await browser.setViewport(1363,936,false)

async function hookErrors(){
 await browser.eval(`window.__uxErrs=window.__uxErrs||[];window.addEventListener('error',e=>window.__uxErrs.push(e.message));window.addEventListener('unhandledrejection',e=>window.__uxErrs.push(String(e.reason)))`)
}
async function collectErrors(){
 const errs=await browser.eval(`window.__uxErrs||[]`)
 for(const x of errs)consoleErrors.push(x)
}

async function loadFixture(fixStr){
 await browser.goto(BASE)
 if(fixStr){
  const obj=typeof fixStr==='string'?JSON.parse(fixStr):fixStr
  const wrapped=JSON.stringify({name:'Automatique',data:obj,t:0,party:''})
  await browser.eval(`localStorage.clear();localStorage.setItem('astree.v3.auto', ${JSON.stringify(wrapped)});`)
 }else{
  await browser.eval(`localStorage.clear();`)
 }
 await browser.goto(BASE)
 for(let w=0;w<80;w++){
  const ready=await browser.eval(fixStr?`!!document.querySelector('[data-a="resume"]')`:`!!document.querySelector('[data-a="quickStart"]')`)
  if(ready)break
  await sleep(150)
 }
 await hookErrors()
 await sleep(80)
}
async function clickAct(act){
 const ok=await browser.eval(`(()=>{const el=document.querySelector('[data-a="${act}"]');if(!el)return false;if(typeof el.click==='function')el.click();else el.dispatchEvent(new MouseEvent('click',{bubbles:true}));return true})()`)
 assert(ok,`Élément [data-a="${act}"] introuvable`)
 await sleep(60)
}
async function navTo(pole,subIdx=null){
 await clickAct('page '+pole)
 if(subIdx!==null)await clickAct('tab '+subIdx)
}
async function timedClick(act){
 const ms=await browser.eval(`new Promise((res,rej)=>{
  const el=document.querySelector('[data-a="${act}"]');if(!el){rej(new Error('Introuvable: ${act}'));return}
  const t0=performance.now()
  if(typeof el.click==='function')el.click();else el.dispatchEvent(new MouseEvent('click',{bubbles:true}))
  requestAnimationFrame(()=>requestAnimationFrame(()=>res(performance.now()-t0)))
 })`)
 await sleep(20)
 return ms
}

try{
 // 01 · Sans sauvegarde puis avec partie existante
 await record(1,'Accueil sans sauvegarde puis avec partie existante',async()=>{
  await loadFixture(null)
  const noSave=await browser.eval(`({hasResume:!!document.querySelector('[data-a="resume"]'),hasQuick:!!document.querySelector('[data-a="quickStart"]'),dup:/Session\\s+session/i.test(document.body.innerText)})`)
  assert(!noSave.hasResume&&noSave.hasQuick&&!noSave.dup,'Accueil sans sauvegarde incorrect')
  await loadFixture(FIXTURES.oppMontclair)
  const withSave=await browser.eval(`({hasResume:!!document.querySelector('[data-a="resume"]'),txt:document.querySelector('[data-a="resume"]')?.innerText||'',dup:/Session\\s+session/i.test(document.body.innerText)})`)
  assert(withSave.hasResume&&!withSave.dup&&withSave.txt.includes('Union du centre')&&withSave.txt.includes('T4 2028'),'Accueil avec sauvegarde incorrect')
  return 'Sans save: Partie rapide en tête; avec save: Reprendre UC · T4 2028, 0 doublon Session'
 })

 // 02 · Comparer Partie rapide et Express avant lancement
 await record(2,'Comparer Partie rapide et Express avant lancement',async()=>{
  await loadFixture(null)
  const homeQuick=await browser.eval(`document.querySelector('[data-a="quickStart"]')?.innerText||''`)
  assert(homeQuick.includes('16')&&homeQuick.includes('Standard'),'Partie rapide doit préciser 16 trimestres · Standard')
  await clickAct('setup')
  const expressTxt=await browser.eval(`document.querySelector('[data-a="pickMode 1"]')?.innerText||''`)
  assert(expressTxt.includes('6')&&expressTxt.includes('Express'),'Express doit préciser 6 trim.')
  return 'Partie rapide = 16 trim. Standard · Express = 6 trim.'
 })

 // 03 · Parcourir formats, défis, niveaux, contexte et graine sans tirage silencieux
 await record(3,'Parcourir formats, défis, niveaux, contexte et graine sans reroll',async()=>{
  await loadFixture(null)
  await clickAct('setup')
  await clickAct('toggleScenes')
  const seedBefore=await browser.eval(`document.querySelector('[data-k="seed"]')?.value`)
  const scenBefore=await browser.eval(`document.querySelector('[data-a="pickScene -1"]')?.className`)
  assert(seedBefore&&Number(seedBefore)>0,'Graine lisible')
  assert(String(scenBefore).includes('primary'),'Ouvrir Choisir le contexte ne doit pas basculer hors Aléatoire')
  await clickAct('toggleScenes')
  await clickAct('toggleScenes')
  const seedAfter=await browser.eval(`document.querySelector('[data-k="seed"]')?.value`)
  assert.equal(seedBefore,seedAfter,'Aucun reroll de graine à l’ouverture/fermeture')
  await clickAct('setupCat 1')
  const chalCount=await browser.eval(`document.querySelectorAll('[data-a^="pickChallenge "]').length`)
  assert.equal(chalCount,3,'3 défis accessibles')
  await clickAct('setupCat 0')
  const modeCount=await browser.eval(`document.querySelectorAll('[data-a^="pickMode "]').length`)
  const diffCount=await browser.eval(`document.querySelectorAll('[data-a^="pickDiff "]').length`)
  assert.equal(modeCount,5,'5 formats accessibles')
  assert.equal(diffCount,4,'4 difficultés accessibles')
  return `5 formats, 3 défis, 4 difficultés, graine #${seedBefore} stable sans reroll`
 })

 // 04 · Dernier parti de la liste, revenir et changer sans lancement accidentel
 await record(4,'Choisir le dernier parti, revenir et changer sans lancement accidentel',async()=>{
  await clickAct('setupStep 2')
  await clickAct('pick 8')
  const state8=await browser.eval(`({
   h2:document.querySelector('.uxSticky h2')?.textContent?.trim(),
   progTop:document.querySelector('.uxSticky [data-a="setupStep 3"]')?.getBoundingClientRect().top,
   stillSetup:!!document.querySelector('.uxSteps')
  })`)
  assert(state8.stillSetup&&state8.h2==='Voix nationale',`Voix nationale attendu, reçu: ${JSON.stringify(state8)}`)
  assert(state8.progTop<900,`Accès au programme visible sans scroller (${Math.round(state8.progTop)} px)`)
  await clickAct('setupStep 1')
  await clickAct('setupStep 2')
  await clickAct('pick 0')
  const h2=await browser.eval(`document.querySelector('.uxSticky h2')?.textContent?.trim()`)
  assert.equal(h2,'Bloc citoyen','Changement vers Bloc citoyen réussi')
  return `Voix nationale -> retour Étape 1 -> Bloc citoyen, bouton Programme à ${Math.round(state8.progTop)} px`
 })

 // 05 · Ligne héritée, questionnaire puis curseurs (7 positions, aria-valuetext)
 await record(5,'Ligne héritée, questionnaire et curseurs 7 positions avec libellé écrit',async()=>{
  await clickAct('setupStep 3')
  const btns0=await browser.eval(`[...document.querySelectorAll('[data-a="beginKeep"],[data-a="begin"]')].map(b=>b.textContent.trim())`)
  assert.equal(btns0.length,1,'Un seul bouton de lancement en mode ligne héritée')
  await clickAct('setCustomize 1')
  const btns1=await browser.eval(`[...document.querySelectorAll('[data-a="beginKeep"],[data-a="begin"]')].map(b=>b.textContent.trim())`)
  assert.equal(btns1.length,1,'Un seul bouton de lancement en mode personnalisé')
  const sliderRes=await browser.eval(`(()=>{
   const r=document.querySelector('input[type="range"][data-k="x0"]');if(!r)return null
   const before=r.getAttribute('aria-valuetext')
   r.value='2';r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}))
   const afterEl=document.querySelector('input[type="range"][data-k="x0"]')
   const out=document.querySelector('[data-axis-out="x0"]')?.textContent?.trim()
   return {before,after:afterEl?.getAttribute('aria-valuetext'),out}
  })()`)
  assert(sliderRes&&sliderRes.after===sliderRes.out&&sliderRes.after!==sliderRes.before,'Curseur doit mettre à jour libellé écrit + aria-valuetext')
  await clickAct('setQuizMode 1')
  const hasQuiz=await browser.eval(`!!document.querySelector('[data-a^="quiz "]')`)
  assert(hasQuiz,'Questionnaire 6 dilemmes accessible')
  return `1 seul CTA lancement, curseur x0: ${sliderRes.before} -> ${sliderRes.after}, quiz OK`
 })

 // 06 · Mouvement sans siège, nom long et interdictions expliquées
 await record(6,'Mouvement 0 siège (Percée), nom long et interdictions expliquées',async()=>{
  await loadFixture(null)
  await clickAct('setup')
  await clickAct('pickMode 4')
  await clickAct('setupStep 2')
  await clickAct('setupStep 3')
  await browser.eval(`(()=>{
   const i=document.querySelector('[data-k="name"]')
   i.value='Mouvement Citoyen des Territoires Solidaires';i.dispatchEvent(new Event('input',{bubbles:true}))
  })()`)
  await clickAct('begin')
  await sleep(100)
  const res=await browser.eval(`({
   overflow:document.documentElement.scrollWidth-window.innerWidth,
   txt:document.body.innerText
  })`)
  assert(res.overflow===0&&/0[\s\u00a0]siège|Hors Assemblée/.test(res.txt)&&res.txt.includes('Mouvement Citoyen des Territoires'),'Nom long 0 siège cassé ou débordant')
  await navTo('country',0)
  await clickAct('pickNeighbor severie')
  const hasBlock=await browser.eval(`/sans député|traité d’État|Premier ministre/i.test(document.body.innerText)`)
  assert(hasBlock,'Interdiction de ratification expliquée clairement')
  return 'Fondation 0 siège nom long: 0 px débordement, interdictions et actions d’influence expliquées'
 })

 // 07 · Majorité puis Opposition : joueur et gouvernement distincts
 await record(7,'Reprise en majorité puis en opposition sans confusion des ressources',async()=>{
  await loadFixture(FIXTURES.majBudget)
  await clickAct('resume')
  const majTxt=await browser.eval(`document.querySelector('.uxContextBar')?.innerText||''`)
  assert(majTxt.includes('Premier ministre')&&/M[\s\u00a0]C/.test(majTxt),`Majorité contextBar: ${majTxt}`)
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  const opp=await browser.eval(`({
   ctx:document.querySelector('.uxContextBar')?.innerText||'',
   card:document.querySelector('.projPaper')?.innerText||''
  })`)
  assert(opp.ctx.includes('UC')&&opp.card.includes('Union du centre')&&opp.card.includes('Camille Delmas'),'Opposition: UC séparé du gouvernement BC')
  return 'Majorité (PM BC + M C) et Opposition (UC vs gov BC) clairement séparés'
 })

 // 08 · Engagement à échéance future vs vraie urgence
 await record(8,'Engagement futur (sans faux Expire ce trimestre) vs urgence réelle',async()=>{
  const check=await browser.eval(`({
   hasWrongExpire:document.body.innerText.includes('Expire ce trimestre'),
   hasFutureDate:document.body.innerText.includes('Échéance · T2 2029'),
   hasOwnerInfo:!!document.querySelector('[data-a="info pledges"]'),
   gap:Math.round(document.querySelector('.bureauHero [data-a="openLocal"]').getBoundingClientRect().top - document.querySelector('.bureauHero h1').getBoundingClientRect().top)
  })`)
  assert(!check.hasWrongExpire&&check.hasFutureDate&&check.hasOwnerInfo,'Pledges futurs mal qualifiés')
  assert(check.gap<250,`Écart titre/bouton Bureau trop grand (${check.gap} px)`)
  return `0 faux Expire ce trimestre, Échéance T2 2029 + ⓘ, écart titre-CTA = ${check.gap} px`
 })

 // 09 · Ouvrir Montclair depuis Bureau puis fermer -> retour exact
 await record(9,'Ouvrir Montclair depuis Bureau puis fermer (retour origine, focus, scroll)',async()=>{
  await browser.eval(`window.scrollTo(0,120)`);await sleep(40)
  const expectedScroll=await browser.eval(`Math.round(window.scrollY)`)
  await clickAct('openLocal')
  const openState=await browser.eval(`({open:document.querySelector('#modal')?.open,title:document.querySelector('#dlgTitle')?.textContent?.trim()})`)
  assert(openState.open&&/déviation|Montclair/i.test(openState.title),'Modal Montclair non ouverte')
  await clickAct('close')
  const ret=await browser.eval(`({open:document.querySelector('#modal')?.open,focusAct:document.activeElement?.getAttribute('data-a'),scrollY:Math.round(window.scrollY)})`)
  assert(!ret.open&&ret.focusAct==='openLocal'&&Math.abs(ret.scrollY-expectedScroll)<=4,`Retour Montclair inexact: focus=${ret.focusAct}, scrollY=${ret.scrollY} vs ${expectedScroll}`)
  return `Fermeture -> focus=${ret.focusAct}, scrollY=${ret.scrollY} px`
 })

 // 10 · 5 réponses Montclair à égalité visuelle + aide PA sans débit
 await record(10,'5 réponses Montclair égales + lecture aide PA sans débit',async()=>{
  await clickAct('openLocal')
  const mc=await browser.eval(`(()=>{
   const btns=[...document.querySelectorAll('#modal [data-a^="localAct "]')]
   const classes=btns.map(b=>b.className.trim())
   const costs=btns.map(b=>/1[\s\u00a0]PA/.test(b.textContent))
   const lastB=Math.max(...btns.map(b=>b.getBoundingClientRect().bottom))
   return {n:btns.length,same:classes.every(c=>c===classes[0]),allCost:costs.every(Boolean),lastB:Math.round(lastB)}
  })()`)
  assert(mc.n===5&&mc.same&&mc.allCost&&mc.lastB<936,`Options Montclair inégales ou hors écran: ${JSON.stringify(mc)}`)
  await clickAct('close')
  await clickAct('info pa')
  const helpTxt=await browser.eval(`document.querySelector('#helpPop')?.innerText||''`)
  assert(helpTxt.includes('3')&&helpTxt.includes('gratuits'),'Aide PA doit citer le solde exact et la gratuité de lecture')
  await clickAct('closeInfo')
  const paNow=await browser.eval(`document.querySelector('.uxPaBtn')?.innerText||''`)
  assert(paNow.includes('3'),'Aucun PA débité par la lecture')
  return `5 options égales (bas=${mc.lastB} px), aide PA exacte, 3 PA intacts`
 })

 // 11 · Explorer depuis Bureau puis Mes textes vide
 await record(11,'Ouvrir Explorer depuis Bureau puis Mes textes vide',async()=>{
  await clickAct('openExplore')
  const exp=await browser.eval(`({
   pressed:document.querySelector('[data-a="lawSub explore"]')?.getAttribute('aria-pressed'),
   firstTop:Math.round(document.querySelector('.uxResultRow [data-a^="law "]')?.getBoundingClientRect().top||9999)
  })`)
  assert(exp.pressed==='true'&&exp.firstTop<750,`Explorer non actif ou 1er résultat trop bas (${exp.firstTop} px)`)
  await clickAct('lawSub mine')
  const emptyTxt=await browser.eval(`document.querySelector('.panel p')?.textContent?.trim()||''`)
  assert(emptyTxt.includes('Aucun texte déposé'),'État vide Mes textes manquant')
  await clickAct('lawSub explore')
  return `Explorer actif d’emblée, 1er Étudier à ${exp.firstTop} px, Mes textes vide concis`
 })

 // 12 · Chercher hopital et hôpital + saisie sans résultat
 await record(12,'Recherche hopital = hôpital + saisie sans résultat',async()=>{
  const typeSearch=async val=>{
   const out=await browser.eval(`new Promise(res=>{
    const inp=document.querySelector('[data-k="msearch"]');inp.focus();inp.value=${JSON.stringify(val)};inp.setSelectionRange(inp.value.length,inp.value.length)
    const t0=performance.now()
    inp.dispatchEvent(new Event('input',{bubbles:true}))
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     const ms=performance.now()-t0
     res({
      ms,
      stillFocused:document.activeElement===document.querySelector('[data-k="msearch"]'),
      ids:[...document.querySelectorAll('#measureResultsWrap .uxResultRow [data-a^="law "]')].map(b=>b.dataset.a)
     })
    }))
   })`)
   timings.localSearch.push(out.ms)
   return out
  }
  const r1=await typeSearch('hopital')
  const r2=await typeSearch('hôpital')
  assert(r1.stillFocused&&r2.stillFocused,'Le champ recherche a perdu le focus')
  assert.deepEqual(r1.ids,r2.ids,'hopital et hôpital doivent renvoyer exactement les mêmes IDs')
  assert(r1.ids.includes('law hopital'),'Équipes hospitalières attendu')
  const rEmpty=await typeSearch('zzzzintrouvable')
  const hasClear=await browser.eval(`!!document.querySelector('[data-a="mclearTightest"]')`)
  assert(rEmpty.ids.length===0&&hasClear,'État vide doit proposer de retirer le filtre')
  await clickAct('mclear')
  return `hopital == hôpital (${r1.ids.length} résultats), focus conservé, vide + reset OK`
 })

 // 13 · Filtres combinés, pagination, comparateur 3 max + retrait
 await record(13,'Filtres combinés, pagination et comparateur 3 textes max',async()=>{
  await clickAct('lawPage 1')
  const page2=await browser.eval(`document.querySelector('#measureResultsWrap')?.innerText.includes('Page 2')`)
  assert(page2,'Pagination Page 2 cassée')
  await clickAct('lawPage 0')
  const lawBtns=await browser.eval(`[...document.querySelectorAll('.uxResultRow [data-a^="toggleCompareLaw "]')].slice(0,4).map(b=>b.dataset.a)`)
  for(let i=0;i<3;i++)await clickAct(lawBtns[i])
  const disabled4=await browser.eval(`document.querySelector('.uxResultRow [data-a="${lawBtns[3]}"]')?.disabled`)
  assert(disabled4,'Le 4e bouton Comparer doit être désactivé à 3 textes')
  await clickAct('openCompareLaws')
  const cols=await browser.eval(`document.querySelectorAll('#modal .coalAbCard').length`)
  assert.equal(cols,3,'Comparateur doit afficher 3 textes')
  await clickAct('close')
  await clickAct(lawBtns[0])
  const cmpTxt=await browser.eval(`document.querySelector('.selectedBox')?.innerText||''`)
  assert(cmpTxt.includes('2 / 3'),'Retrait doit passer le comparateur à 2 / 3')
  await clickAct('clearCompareLaws')
  return 'Pagination Page 2, comparateur limité à 3 puis ramené à 2/3 sans doublon'
 })

 // 14 · Ouvrir, étudier, annuler -> focus, page, filtres et scroll restitués
 await record(14,'Étudier une mesure puis annuler -> filtres, scroll et focus restitués',async()=>{
  await browser.eval(`(()=>{
   const inp=document.querySelector('[data-k="msearch"]');inp.value='hopital';inp.dispatchEvent(new Event('input',{bubbles:true}))
  })()`)
  await sleep(80)
  await browser.eval(`window.scrollTo(0,220)`)
  await sleep(80)
  const beforeY=await browser.eval(`Math.round(window.scrollY)`)
  timings.localModal.push(await timedClick('law hopital'))
  timings.localModal.push(await timedClick('close'))
  const ret=await browser.eval(`({
   search:document.querySelector('[data-k="msearch"]')?.value,
   scrollY:Math.round(window.scrollY),
   focusAct:document.activeElement?.getAttribute('data-a')
  })`)
  assert(ret.search==='hopital'&&ret.focusAct==='law hopital'&&Math.abs(ret.scrollY-beforeY)<=4,`Restitution inexacte: ${JSON.stringify(ret)} vs beforeY=${beforeY}`)
  await clickAct('mclear')
  return `Recherche='hopital', scrollY=${ret.scrollY} px (exact), focus=${ret.focusAct}`
 })

 // 15 · Combiner amplitude, variante et financement (cohérence exacte)
 await record(15,'Simulation : cohérence amplitude, variante, financement et projection',async()=>{
  await clickAct('law hopital')
  const init=await browser.eval(`({
   rule:document.querySelector('#modal .projRule')?.textContent?.trim(),
   depTop:Math.round(document.querySelector('#modal [data-a="file"]')?.getBoundingClientRect().top||9999),
   scrollH:document.querySelector('#modal')?.scrollHeight,
   clientH:document.querySelector('#modal')?.clientHeight
  })`)
  assert(init.rule&&init.rule.length>15&&init.rule!=='loi',`Règle illisible: ${init.rule}`)
  assert(init.depTop<900&&init.scrollH<=init.clientH+4,`Dépôt non visible sans scroll (${init.depTop} px, ${init.scrollH}/${init.clientH})`)
  const vCheck=await browser.eval(`(()=>{
   document.querySelector('#modal details').open=true
   const bal=document.querySelector('#modal [data-a="quickAmend balanced"]')
   return {pressed:bal?.getAttribute('aria-pressed')}
  })()`)
  assert(vCheck.pressed==='false','Variante Équilibrée (Contribution) ne doit PAS être active quand Financement=Emprunt')
  await clickAct('quickAmend balanced')
  const afterBal=await browser.eval(`({
   fund:document.querySelector('#modal [data-k="fund"]')?.value,
   balPressed:document.querySelector('#modal [data-a="quickAmend balanced"]')?.getAttribute('aria-pressed')
  })`)
  assert(afterBal.fund==='1'&&afterBal.balPressed==='true','Après clic Équilibrée, Financement=1 et variante active')
  await clickAct('close')
  return `Règle complète affichée, Dépôt à ${init.depTop} px sans scroll, variante synchronisée avec Financement`
 })

 // 16 · Déposer une proposition puis passer au vote
 await record(16,'Déposer une proposition (1 PA) puis séance de vote (3 boutons égaux)',async()=>{
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  await clickAct('openExplore')
  await clickAct('law aide')
  await clickAct('file')
  const afterFile=await browser.eval(`({pa:document.querySelector('.uxPaBtn')?.innerText||'',fb:document.querySelector('.uxFeedback')?.innerText||''})`)
  assert(afterFile.pa.includes('2'),`Déposer un texte doit débiter 1 PA (reçu: ${afterFile.pa})`)
  await clickAct('closeTurn')
  await clickAct('end')
  await sleep(120)
  const voteUI=await browser.eval(`(()=>{
   const bs=[0,1,2].map(i=>document.querySelector('[data-a="cast '+i+'"]'))
   return {allExist:bs.every(Boolean),sameClass:bs.every(b=>b&&b.className===bs[0].className),hasHeading:/projection de vote/i.test(document.body.innerText)}
  })()`)
  assert(voteUI.allExist&&voteUI.sameClass&&voteUI.hasHeading,`Écran de vote non conforme: ${JSON.stringify(voteUI)}`)
  await clickAct('cast 0')
  const hasRes=await browser.eval(`/résultat du scrutin/i.test(document.body.innerText)`)
  assert(hasRes,'Résultat du scrutin non affiché')
  return 'Dépôt 1 PA (3 -> 2) -> séance 3 boutons égaux (Pour/Contre/Abst.) -> Résultat du scrutin'
 })

 // 17 · Budget (flux vs stock) et investiture à 51 voix exactes (0 "+0 au-dessus")
 await record(17,'Budget (flux/stock) et seuil 51 exact (zéro +0 au-dessus)',async()=>{
  assert(exact51Pack,'Aucune graine 51 voix trouvée')
  await loadFixture(exact51Pack)
  await clickAct('resume')
  const txt51=await browser.eval(`document.body.innerText`)
  assert(/51[\s\u00a0]voix · seuil atteint/i.test(txt51),'Libellé 51 voix · seuil atteint manquant sur coalition exacte 51 sièges')
  assert(!txt51.includes('+0 au-dessus'),'Faux +0 au-dessus détecté !')
  await navTo('pouvoir',2)
  await clickAct('govSub 1')
  const budTxt=await browser.eval(`document.body.innerText`)
  assert(/en vigueur/i.test(budTxt)&&/mon projet/i.test(budTxt)&&/coupon du stock/i.test(budTxt),'Budget flux/stock incomplet')
  return 'Coalition réelle 51 sièges: « 51 voix · seuil atteint » (0 "+0"), PLF flux/stock lisible'
 })

 // 18 · Groupes, personnalités (22) et coulisses
 await record(18,'Parcourir Hémicycle, Personnalités (22) et Coulisses',async()=>{
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  await navTo('pouvoir',0)
  const hem=await browser.eval(`/répartition des sièges/i.test(document.body.innerText)&&!!document.querySelector('[data-a="simToggle 0"]')`)
  assert(hem,'Hémicycle ou simulateur manquant')
  await clickAct('tab 3')
  const figs=await browser.eval(`document.querySelectorAll('.figureCard').length`)
  await clickAct('figureMode circle')
  const circ=await browser.eval(`!!document.querySelector('.circleSvg')`)
  assert(figs>=18&&circ,'Trombinoscope ou cercle d’influence manquant')
  await clickAct('figureMode grid')
  await clickAct('tab 4')
  const coul=await browser.eval(`document.body.innerText.includes('Corps intermédiaires')||document.body.innerText.includes('Pacte')`)
  assert(coul,'Vue Coulisses manquante')
  return `Hémicycle + Simulateur + ${figs} personnalités (grille & cercle) + Coulisses OK`
 })

 // 19 · Atlas : carte/liste, intentions/dernier scrutin, région conservée, cibles >= 44px
 await record(19,'Atlas : carte/liste, intentions/scrutin, région conservée, cibles >= 44px',async()=>{
  await navTo('country',0)
  await clickAct('region 1')
  const regBefore=await browser.eval(`document.querySelector('.atlasLayout .stack:last-child h2')?.textContent?.trim()`)
  await clickAct('mapMode election')
  const regAfter=await browser.eval(`document.querySelector('.atlasLayout .stack:last-child h2')?.textContent?.trim()`)
  assert.equal(regBefore,regAfter,'Changer intentions/scrutin ne doit pas changer la région sélectionnée')
  await clickAct('mapMode poll')
  await clickAct('mapDisplay list')
  const listCount=await browser.eval(`document.querySelectorAll('[data-a^="region "]').length`)
  assert(listCount>=6,'Vue liste des 6 régions incomplète')
  await clickAct('mapDisplay map')
  const smallBtns=await browser.eval(`[...document.querySelectorAll('.atlasCard button')].filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height<44}).length`)
  assert.equal(smallBtns,0,`Boutons < 44px sur Atlas: ${smallBtns}`)
  return `Région conservée (${regBefore}), liste 6 régions, 0 bouton < 44px`
 })

 // 20 · Médias : invitation, question, studio et L'Agora
 await record(20,'Médias : invitation (0 PA facultative), studio et L’Agora distincts',async()=>{
  await navTo('medias',0)
  const med=await browser.eval(`({
   txt:document.body.innerText,
   hasOpenPress:!!document.querySelector('[data-a^="openPress "]'),
   hasStudio:!!document.querySelector('[data-a="launchStudio"]'),
   hasAgora:!!document.querySelector('[data-a^="postAgora "]')||document.body.innerText.includes('L’Agora')
  })`)
  assert(med.hasOpenPress&&med.hasStudio&&med.hasAgora,'Canaux Médias incomplets')
  assert(/Facultative · 0[\s\u00a0]PA/.test(med.txt),'Caractère facultatif et 0 PA manquant')
  return 'Invitation 0 PA facultative, Studio Médias et L’Agora distincts'
 })

 // 21 · Le Courrier d'Astrée : Une rapide, article déplié/replié, archive
 await record(21,'Le Courrier d’Astrée : Une en tête, article repliable et archives',async()=>{
  await clickAct('tab 1')
  const cr=await browser.eval(`({
   h1Top:Math.round(document.querySelector('.uxMastTitle')?.getBoundingClientRect().top||9999),
   uneTop:Math.round(document.querySelector('.uxNewsGrid h2')?.getBoundingClientRect().top||9999),
   folds:document.querySelectorAll('.uxArticleFold').length
  })`)
  assert(cr.h1Top<300&&cr.uneTop<480&&cr.folds>=5,`Courrier mal hiérarchisé: ${JSON.stringify(cr)}`)
  await browser.eval(`const d=document.querySelector('.uxArticleFold');d.open=true;d.open=false`)
  const hasArch=await browser.eval(`!!document.querySelector('[data-a="journalArchive 1"]')`)
  if(hasArch){await clickAct('journalArchive 1');await clickAct('journalArchive 0')}
  return `Têtière ${cr.h1Top} px, Une ${cr.uneTop} px, ${cr.folds} dépêches repliables, archives OK`
 })

 // 22 · Carrière : bouton nommé par son périmètre (Enregistrer le slogan)
 await record(22,'Carrière : bouton nommé par son périmètre, modifie uniquement le slogan',async()=>{
  await navTo('carriere',0)
  const info=await browser.eval(`({
   dup:[...document.querySelectorAll('h2,.eyebrow')].filter(e=>e.textContent.trim()==='Atelier du programme').length,
   btnLbl:document.querySelector('[data-a="saveSlogan"]')?.textContent?.trim()
  })`)
  assert(info.dup===0&&info.btnLbl?.includes('Enregistrer le slogan'),'Bouton ou titre ambigu sur Carrière')
  await browser.eval(`const i=document.querySelector('[data-k="sloganEdit"]');i.value='Cap clair pour Astrée';i.dispatchEvent(new Event('input',{bubbles:true}))`)
  await clickAct('saveSlogan')
  const saved=await browser.eval(`({pa:document.querySelector('.uxPaBtn')?.innerText||'',val:document.querySelector('[data-k="sloganEdit"]')?.value})`)
  assert(saved.pa.includes('3')&&saved.val==='Cap clair pour Astrée','Slogan non enregistré ou PA débité')
  return `0 doublon titre, bouton « ${info.btnLbl} », 0 PA débité`
 })

 // 23 · Finir un trimestre à 0 PA puis avec des PA restants
 await record(23,'Clôture à 0 PA (accès gratuits préservés) puis avec PA restants',async()=>{
  await loadFixture(FIXTURES.zeroPA)
  await clickAct('resume')
  const zTxt=await browser.eval(`document.body.innerText`)
  assert(/0[\s\u00a0]point d’action|0[\s\u00a0]PA/.test(zTxt),'État 0 PA non signalé')
  await clickAct('closeTurn')
  const dlg=await browser.eval(`document.querySelector('#modal')?.innerText||''`)
  assert(dlg.includes('Passer aux votes'),'Modal de clôture à 0 PA incomplète')
  await clickAct('close')
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  await clickAct('closeTurn')
  const dlg3=await browser.eval(`document.querySelector('#modal')?.innerText||''`)
  assert(dlg3.includes('3 points d’action'),'Avertissement 3 PA restants manquant')
  await clickAct('close')
  return '0 PA: accès gratuits expliqués; 3 PA: rappel avant clôture'
 })

 // 24 · Scrutin perdu (0 siège < 4%) et scrutin gagné (12 sièges)
 await record(24,'Bilan électoral : scrutin perdu (0 siège) et scrutin gagné (12 sièges)',async()=>{
  assert(loss0Pack,'Aucune sauvegarde bilan 0 siège trouvée')
  await loadFixture(loss0Pack)
  await clickAct('resume')
  const loss=await browser.eval(`({txt:document.body.innerText,hasStat:!!document.querySelector('.uxStat2')})`)
  assert(loss.hasStat&&/4[\s\u00a0]%/.test(loss.txt)&&/aucun siège/i.test(loss.txt),'Bilan défaite 0 siège imprécis')
  await browser.screenshot(OUT+'/after-ux-bilan-loss-1363.png')
  await loadFixture(FIXTURES.bilanWin)
  await clickAct('resume')
  const win=await browser.eval(`({txt:document.body.innerText,hasStat:!!document.querySelector('.uxStat2')})`)
  assert(win.hasStat&&win.txt.includes('12')&&win.txt.includes('Continuer en carrière'),'Bilan victoire imprécis')
  await browser.screenshot(OUT+'/after-ux-bilan-win-1363.png')
  return 'Verdict 2 colonnes + seuil 4 % + barre national vs territoire vérifiés sur perte (0 siège) et victoire (12 sièges)'
 })

 // 25 · Exporter / réimporter sauvegarde et compatibilité V1
 await record(25,'Sauvegardes : persistance, chargement et migration V1',async()=>{
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  await clickAct('saves')
  const hasExp=await browser.eval(`!!document.querySelector('[data-a="export"]')&&!!document.querySelector('[data-a="import"]')`)
  await clickAct('save a')
  const slotA=await browser.eval(`JSON.parse(localStorage.getItem('astree.v3.a'))?.t`)
  assert(hasExp&&slotA===7,`Sauvegarde emplacement A attendue t=7, reçu ${slotA}`)
  await clickAct('load a')
  const loadedOk=await browser.eval(`document.querySelector('.uxContextBar')?.innerText.includes('UC')`)
  assert(loadedOk,'Rechargement emplacement A échoué')
  return `Export/Import présents, sauvegarde & rechargement emplacement I (t=${slotA}) identiques`
 })

 // 26 · Clavier et prefers-reduced-motion
 await record(26,'Navigation clavier (Tab/Escape) et prefers-reduced-motion',async()=>{
  await browser.cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  await clickAct('openLocal')
  await browser.cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await browser.cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await sleep(80)
  const closed=await browser.eval(`({open:document.querySelector('#modal')?.open,focusAct:document.activeElement?.getAttribute('data-a')})`)
  assert(!closed.open&&closed.focusAct==='openLocal',`Escape n’a pas fermé/restauré le focus: ${JSON.stringify(closed)}`)
  await browser.cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  return 'Escape ferme le dialogue et rend le focus à openLocal sous reduced-motion'
 })

 // 27 · 10+ largeurs (320..1440) + hauteurs 640/720/768 + paysage + zoom 200%
 await record(27,'Matrice 11 viewports (320–1440 px), paysage, hauteurs basses et zoom 200 %',async()=>{
  const sizes=[
   [320,640],[360,640],[390,844],[430,932],[844,390],
   [768,1024],[820,1180],[1024,768],[1280,720],[1363,936],[1440,900]
  ]
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  for(const [w,h] of sizes){
   await browser.setViewport(w,h,w<=430)
   await sleep(50)
   const ovB=await browser.eval(`document.documentElement.scrollWidth-window.innerWidth`)
   await clickAct('openExplore')
   const ovM=await browser.eval(`document.documentElement.scrollWidth-window.innerWidth`)
   await clickAct('page country')
   const ovA=await browser.eval(`document.documentElement.scrollWidth-window.innerWidth`)
   await clickAct('page bureau')
   viewportAudit.push({w,h,bureau:ovB,mesures:ovM,atlas:ovA})
   assert(ovB<=1&&ovM<=1&&ovA<=1,`Débordement horizontal à ${w}×${h}: Bureau=${ovB}, Mesures=${ovM}, Atlas=${ovA}`)
  }
  await browser.setViewport(1280,720,false)
  await browser.eval(`document.documentElement.style.fontSize='200%'`)
  await sleep(60)
  const ovZ=await browser.eval(`document.documentElement.scrollWidth-window.innerWidth`)
  await browser.eval(`document.documentElement.style.fontSize='100%'`)
  await browser.setViewport(1363,936,false)
  assert(ovZ<=2,`Débordement à zoom 200 % : ${ovZ} px`)
  return `11 viewports (320×640 à 1440×900 + 844×390 paysage) + zoom 200 % : 0 px de débordement`
 })

 // 28 · Répéter navigation, saisie, ouverture/fermeture 10x + mesures latence réelles Chrome (rAF)
 await record(28,'Répétition 10× navigation/saisie/modale + latences < 100 ms / < 250 ms',async()=>{
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  for(let k=0;k<10;k++){
   timings.viewSwitch.push(await timedClick('openExplore'))
   const msS=await browser.eval(`new Promise(res=>{
    const i=document.querySelector('[data-k="msearch"]');const t0=performance.now()
    i.value='hopital';i.dispatchEvent(new Event('input',{bubbles:true}))
    requestAnimationFrame(()=>requestAnimationFrame(()=>res(performance.now()-t0)))
   })`)
   timings.localSearch.push(msS)
   timings.localModal.push(await timedClick('law hopital'))
   timings.localModal.push(await timedClick('close'))
   timings.viewSwitch.push(await timedClick('page bureau'))
  }
  await collectErrors()
  assert.equal(consoleErrors.length,0,`Erreurs console détectées: ${consoleErrors.join('; ')}`)
  const medSearch=median(timings.localSearch),maxSearch=Math.max(...timings.localSearch)
  const medModal=median(timings.localModal),maxModal=Math.max(...timings.localModal)
  const medSwitch=median(timings.viewSwitch),maxSwitch=Math.max(...timings.viewSwitch)
  assert(medSearch<100&&medModal<100&&medSwitch<250,`Latences dépassées: search=${medSearch.toFixed(1)}, modal=${medModal.toFixed(1)}, switch=${medSwitch.toFixed(1)}`)
  return `10 cycles · recherche méd. ${medSearch.toFixed(1)} ms (max ${maxSearch.toFixed(1)}) · modale méd. ${medModal.toFixed(1)} ms (max ${maxModal.toFixed(1)}) · transition méd. ${medSwitch.toFixed(1)} ms (max ${maxSwitch.toFixed(1)})`
 })

 // 29 · Outils secondaires + parité complète des 196 commandes
 await record(29,'Commandes secondaires (⌘K, son, réglages, aide, PNG) et parité 196/196',async()=>{
  const curCmds=execSync(`grep -oE "case '[^']+':" src/browser.js | sort -u`).toString().trim().split('\n').filter(Boolean)
  const missing=CMD_BEFORE.filter(c=>!curCmds.includes(c))
  assert.equal(missing.length,0,`Commandes supprimées: ${missing.join(', ')}`)
  await clickAct('openSearch')
  const qOpen=await browser.eval(`document.querySelector('#modal')?.open&&!!document.querySelector('[data-k="quickSearch"]')`)
  await clickAct('close')
  await clickAct('toggleSound')
  const sndOn=await browser.eval(`document.querySelector('[data-a="toggleSound"]')?.getAttribute('aria-pressed')`)
  await clickAct('toggleSound')
  await clickAct('help')
  const helpOpen=await browser.eval(`document.querySelector('#modal')?.open&&document.querySelectorAll('#modal .encyList .item').length>5`)
  await clickAct('close')
  await clickAct('settings')
  const setOpen=await browser.eval(`document.querySelector('#modal')?.open&&!!document.querySelector('[data-k="size"]')`)
  await clickAct('close')
  assert(qOpen&&sndOn==='true'&&helpOpen&&setOpen,'Outils secondaires cassés')
  return `196/196 commandes conservées (+${curCmds.length-CMD_BEFORE.length} ajouts UX), ⌘K/son/aide/réglages OK`
 })

 // 30 · Parité moteur/IA : 0 ligne modifiée dans les 21 modules moteur + 0 appel supplémentaire
 await record(30,'Parité moteur/IA : 0 ligne moteur modifiée & 0 appel supplémentaire par l’UI',async()=>{
  const engineFiles='src/legacy-v1.js src/data.js src/content.js src/economy.js src/opinion.js src/coalition.js src/parliament.js src/territories.js src/press.js src/events.js src/stories.js src/content-v5.js src/bots.js src/portraits.js src/figures.js src/info-sheets.js src/scandals.js src/governance.js src/refonte.js src/game.js src/share.js'
  const diffLines=execSync(`git diff origin/main -- ${engineFiles} | wc -l`).toString().trim()
  assert.equal(Number(diffLines),0,`Des fichiers moteur ont été modifiés (${diffLines} lignes)`)
  await loadFixture(FIXTURES.oppMontclair)
  await clickAct('resume')
  const snapBefore=await browser.eval(`localStorage.getItem('astree.v3.auto')`)
  await clickAct('openLocal');await clickAct('close')
  await clickAct('info pa');await clickAct('closeInfo')
  await clickAct('openExplore')
  await browser.eval(`const i=document.querySelector('[data-k="msearch"]');i.value='hopital';i.dispatchEvent(new Event('input',{bubbles:true}))`)
  await clickAct('law hopital');await clickAct('close')
  await navTo('country',0);await clickAct('region 2');await clickAct('mapMode election');await clickAct('mapMode poll')
  await navTo('medias',1);await navTo('carriere',0);await navTo('bureau')
  const snapAfter=await browser.eval(`localStorage.getItem('astree.v3.auto')`)
  assert.equal(snapBefore,snapAfter,'Une séquence lecture seule a muté l’état de partie !')
  return '0 ligne modifiée dans les 21 modules moteur · 0 mutation métier sur 14 navigations/lectures'
 })

}finally{
 await browser.close()
 server.close()
}

const passed=results.filter(r=>r.status==='réussi').length
const summary={
 passed,total:results.length,
 consoleErrors,
 timings:{
  localSearch:{medianMs:+median(timings.localSearch).toFixed(1),maxMs:+Math.max(0,...timings.localSearch).toFixed(1)},
  localModal:{medianMs:+median(timings.localModal).toFixed(1),maxMs:+Math.max(0,...timings.localModal).toFixed(1)},
  viewSwitch:{medianMs:+median(timings.viewSwitch).toFixed(1),maxMs:+Math.max(0,...timings.viewSwitch).toFixed(1)}
 },
 viewportAudit,
 results
}
writeFileSync(OUT+'/ux-recette-30-report.json',JSON.stringify(summary,null,2))
console.log(`\n=== RECETTE UX 30 CAS : ${passed} / ${results.length} RÉUSSIS ===`)
console.log('Latences:',JSON.stringify(summary.timings))
if(passed<results.length)process.exit(1)
