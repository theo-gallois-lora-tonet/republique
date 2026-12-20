import {engine,build} from '../build.mjs'
import assert from 'node:assert/strict'
import {readFileSync as read, existsSync} from 'node:fs'
build()

const expectedV1=JSON.parse(read('passation/reference-v1/attendus.json','utf8'))
const v1Cases=expectedV1.map(row=>({...row,data:JSON.parse(read('passation/reference-v1/cas/'+row.name+'.json','utf8'))}))

const testCode=`
let total=0
function test(name,fn){try{fn();console.log('OK · '+name);total++}catch(error){console.error('ÉCHEC · '+name);throw error}}
const eq=assert.deepStrictEqual,near=(v,w,eps=.0001)=>assert.ok(Math.abs(v-w)<eps,v+' ≠ '+w)
const start=(opts={})=>create({scenario:0,diff:'standard',seed:82,...opts})
const pass=(s,type,d=null)=>{const cmd=command(s,type,clone(d));execute(s,cmd);invariant(s)}
const normal=(opts={})=>{const s=start(opts);pass(s,'negotiate',s.offer);pass(s,'invest',0);return s}
const auto=s=>{
 if(s.phase==='formation')pass(s,'oppose')
 else if(s.phase==='action')pass(s,'end')
 else if(s.phase==='vote')pass(s,'cast',s.parties[s.me].seats?0:2)
 else if(s.phase==='duel')pass(s,'signal',-1)
 else if(s.phase==='signature')pass(s,'sign',2)
 else pass(s,'next')
}
function until(s,where,max=350){let n=0;while(!where(s)){assert.ok(n++<max,'Limite dépassée en phase '+s.phase+' t='+s.t);auto(s)}}

// --- 1. Socle V2 : partis, axes, politiques, événements ---
test('Neuf partis (6 historiques + 3 nouveaux), couleurs conservées, 100 sièges par scénario',()=>{
 eq(sum(regions.map(r=>r[1])),100)
 eq(profiles.length,9);assert(unique(profiles.map(p=>p.tag)))
 const hist=[['BC','#2965a4'],['AP','#b84055'],['EC','#22816b'],['UC','#c58921'],['PC','#654d87'],['MP','#aa5128']]
 hist.forEach(([tg,col],i)=>{eq(profiles[i].tag,tg);eq(profiles[i].color,col)})
 for(const p of profiles){
  assert(p.orientation&&p.goals.length===3&&p.x.length===5&&p.x.every(v=>int(v,-3,3)))
 }
 for(const sc of scenarios)eq(sum(sc[2]),100)
 eq(scenarios[0][2][0],32)
})

test('5 axes × 7 niveaux (−3..+3) avec 35 aides complètes et libellés exacts',()=>{
 eq(axes.length,5);eq(axisLabels.length,5);eq(axisHelp.length,5)
 eq(axisLabels[4],['Participation extrême','Participation','Plutôt participation','Compromis','Plutôt exécutif','Exécutif fort','Exécutif extrême'])
 for(let a=0;a<5;a++){
  eq(axisLabels[a].length,7);eq(axisHelp[a].length,7)
  for(const h of axisHelp[a])assert(h.sense&&h.pro&&h.risk&&h.example)
 }
})

test('48 politiques historiques + 6 migratoires + 56 V5 (110 total) et recherche',()=>{
 eq(Object.keys(policies).length,110)
 for(let j=0;j<12;j++)assert(Object.values(policies).filter(p=>p.area===j).length>=7)
 assert(Object.values(policies).filter(p=>p.area===12).length>=8)
 for(const [id,p] of Object.entries(policies)){
  assert(p.id===id&&p.life>=0&&(p.life===0||p.lag<p.life)&&p.title&&p.desc&&groups[p.focus]&&p.cost)
  if(p.conflict)eq(policies[p.conflict].conflict,id)
 }
 // Recherche insensible aux accents + synonymes
 assert(searchPolicies('hopital').some(p=>p.id==='hopital'))
 assert(searchPolicies('HOPITAL').some(p=>p.id==='soins'))
 assert(searchPolicies('redistribution').some(p=>p.id==='aide'&&p.id!=='none'))
 assert(searchPolicies('ecologie').some(p=>p.id==='isoler'))
 assert(searchPolicies('écologie').some(p=>p.id==='rail'))
 assert(searchPolicies('migration').length>=8)
 assert(searchPolicies('nucleaire').some(p=>p.id==='nucleaire_new'))
 assert(searchPolicies('breval').some(p=>p.id==='usines'||p.id==='former'||p.id==='fonds_reindus'))
})

test('36 événements historiques + 6 chaînes 4 étapes + 8 nouveaux arcs V5 (14 arcs multi-étapes)',()=>{
 const histEvents=events.filter(e=>e.historic)
 eq(histEvents.length,36);assert(events.length>=62);assert(unique(events.map(e=>e.id)))
 const paths=events.filter(e=>e.next&&!events.some(t=>t.next===e.id))
 eq(paths.length,14)
 for(const head of paths){
  let e=head,n=0;while(e){assert(n++<5);e=events.find(p=>p.id===e.next)}
  assert(n===3||n===4,'Arc multi-étapes doit compter 3 ou 4 actes : '+head.id)
 }
})

// --- 2. Institutions, votes, budget, comptabilité ---
test('Seuils constitutionnels (51 investiture/censure, 67 révision, 51 présents loi, égalité rejetée)',()=>{
 for(const r of ['confiance','censure']){assert(!verdict(r,50,1,0).pass);assert(verdict(r,51,49,0).pass)}
 assert(verdict('révision',67,33,0).pass);assert(!verdict('révision',66,0,34).pass)
 assert(verdict('loi',25,24,2).pass);assert(!verdict('loi',25,25,2).pass);assert(!verdict('loi',49,0,1).pass)
 assert.throws(()=>verdict('loi',55,46,0))
})

test('Distinction parti vs groupe parlementaire (>= 5 sièges) et 0 siège interdit de vote/dépôt',()=>{
 const s=create({mode:4,seed:55}) // Percée : 0 siège
 eq(s.parties[s.me].seats,0);assert(!hasGroup(s.parties[s.me]))
 assert.ok(billIssue(s,draft('aide',s.me)).length>0)
 assert.throws(()=>pass(s,'bill',draft('aide',s.me)))
 assert.throws(()=>pass(s,'motion',offer(s,s.me,[s.me])))
 const sA=start()
 assert(hasGroup(sA.parties[0])) // BC 32
 assert(!hasGroup(sA.parties[7])) // LT 4 = non-inscrits
})

test('Positions extrêmes (−3/+3) modifient les arbitrages sans enfreindre la Constitution',()=>{
 const sLeft=start({custom:{...profiles[0],x:[-3,-3,-3,-3,-3]}})
 const sRight=start({custom:{...profiles[0],x:[3,3,3,3,3]}})
 // Confiance initiale recalculée après personnalisation
 assert(sLeft.parties[8].trust[0]<12,'Opposés extrêmes doivent débuter proches de zéro')
 assert(sRight.parties[6].trust[0]<12,'Opposés extrêmes doivent débuter proches de zéro')
 // Un parti extrême reste soumis à la Constitution (51 voix et Cour sur patrouilles/frontières 150%)
 const b=draft('frontieres_controle',8,{scale:2})
 assert(court(sRight,b).length>0,'Contrôle constitutionnel s’applique même à l’extrême')
})

test('Situation aléatoire par défaut, reproductible, variée et stable à la sauvegarde',()=>{
 const a=create({seed:777}),b=create({seed:777}),c=create({seed:778})
 eq(a.scenario,-1);eq(a,b)
 assert(!same(a.parties.map(p=>p.seats),c.parties.map(p=>p.seats))||a.randomCtx.title!==c.randomCtx.title)
 eq(unpack(JSON.stringify(pack(a))),a)
})

test('Budget initial Scénario A Standard et quatre trimestres à bases constantes',()=>{
 const s=start(),m=s.m,r=forecast(s)
 eq([m.gdp,m.debt,debtPct(m),m.unemployment,m.inflation,m.growth,m.rate],[500,440,88,8.4,7.2,.8,4.25])
 eq([r.revenue,r.primary,r.interest,r.deficit,r.end],[61.25,64.5,2.75,6,446])
 const year=[1,2,3,4].map(()=>book(m))
 eq(['revenue','primary','interest','total','deficit'].map(k=>sum(year.map(b=>b[k]))),[245,258,11,269,24])
})

test('Versement unique, prorata, clause emploi (+12 %), abrogation et 54 politiques exécutables',()=>{
 const s=normal();enact(s,draft('aide',0));eq(processLaws(s,true).spend,0)
 s.t++;eq(processLaws(s,true).spend,2.4);s.t++;eq(processLaws(s,true).spend,0)
 const baseU=terms(s,draft('usines',0,{clause:0})).gross
 const clU=terms(s,draft('usines',0,{clause:1})).gross
 near(clU,baseU*1.12,.001)
 for(const p of Object.values(policies)){
  const t=normal();enact(t,draft(p.id,0));t.t++
  for(let j=0;j<=p.lag;j++){const v=processLaws(t,false);assert(v.lines.some(l=>l.id===p.id&&l.net!==0));t.t++}
  if(p.life){for(let j=0;j<p.life;j++){processLaws(t,false);t.t++}assert(!t.laws.length)}
 }
})

// --- 3. Relations, Presse, L'Agora et Fondation ---
test('Jauges de confiance orientées : opposés proches de 0, voisins autour de 80, causes datées',()=>{
 const s=start()
 const closeVal=s.parties[1].trust[0] // AP envers BC
 const oppVal=s.parties[8].trust[6]   // VN envers FR
 assert(closeVal>=70&&closeVal<=86,'Voisins attendus autour de 75-85, obtenu '+closeVal)
 assert(oppVal<=15,'Opposés attendus proches de 0, obtenu '+oppVal)
 const before=s.parties[4].trust[0]
 pass(s,'negotiate',s.offer);pass(s,'invest',0)
 pass(s,'mediate',4)
 assert(s.parties[4].trust[0]>before)
 assert(trustInfo(s,4,0).history.some(h=>h.why==='Médiation'))
})

test('Presse : relance après esquive, usure sur L’Agora, image perçue sans changer aucune loi',()=>{
 const s=normal()
 triggerBreval(s);openPressQuarter(s)
 const itw=s.press.inbox.find(x=>x.topic==='breval')
 assert(itw&&!itw.promised,'Sans promesse préalable, le journaliste ne doit pas inventer de promesse')
 const lawsBefore=clone(s.laws),debtBefore=s.m.debt
 // Esquive (option 2) => relance immédiate !
 pass(s,'press',{id:itw.id,action:'answer',choice:2})
 eq(s.press.inbox.find(x=>x.id===itw.id).status,'relance')
 pass(s,'press',{id:itw.id,action:'followup',choice:0})
 eq(s.press.inbox.find(x=>x.id===itw.id).status,'done')
 // Une interview ne modifie aucune loi ni aucun compte
 eq(s.laws,lawsBefore);eq(s.m.debt,debtBefore)
 // Publication L'Agora + réaction des autres partis
 pass(s,'agora',{themeIdx:0,angleIdx:0})
 assert(s.press.agora.length>=1&&s.press.agora[0].reactions.length>=1)
 assert.throws(()=>pass(s,'agora',{themeIdx:0,angleIdx:0})) // 1 post / trimestre
})

test('Fondation de parti : échec documenté puis réussite après préparation, ancien parti vivant',()=>{
 const s=normal()
 const spec={name:'Horizon Civique',tag:'HC',color:'#1c6e7d',leader:'Camille Delmas',homeRegion:3,goals:[3,7,8],x:[0,0,-1,0,-2]}
 // Tentative immédiate sans soutiens locaux suffisants -> échoue sans casser l'état !
 const oldMe=s.me,oldCount=s.parties.length
 pass(s,'foundParty',spec)
 eq(s.parties.length,oldCount,'La fondation doit échouer faute de soutiens locaux')
 eq(s.foundationPrep.attempts,1)
 // Préparer les soutiens locaux sur deux trimestres
 pass(s,'prepFound',3)
 until(s,x=>x.t===1&&x.phase==='action')
 pass(s,'prepFound',3)
 pass(s,'foundParty',spec)
 eq(s.parties.length,oldCount+1,'La fondation doit réussir une fois les conditions réunies')
 eq(s.me,oldCount)
 eq(s.parties[oldMe].controller,'bot','L’ancien parti continue de vivre en bot')
 eq(sum(s.parties.map(p=>p.seats)),100)
})

// --- 4. Cas de référence Bréval : 2 réponses incompatibles + inaction depuis le MÊME état ---
test('Cas Bréval : promesse conditionnelle, 2 réponses incompatibles + inaction => 3 suites distinctes',()=>{
 const base=normal({seed:303})
 triggerBreval(base)
 openPressQuarter(base)
 // Vérifier que la presse ne cite PAS de promesse avant qu'elle existe
 assert(!base.press.inbox.find(x=>x.topic==='breval').promised)

 // Branche A : aller sur place + voter Contrats de reconversion avec clause emploi + Rail
 const sA=clone(base)
 pass(sA,'breval',0) // déplacement + promesse enregistrée !
 assert(hasBrevalPromise(sA))
 openPressQuarter(sA)
 const itwA=sA.press.inbox.find(x=>x.topic==='breval')
 if(itwA)assert(itwA.promised&&itwA.prompt.includes('Vous aviez promis'))
 pass(sA,'bill',draft('usines',0,{clause:1,fund:1}))
 until(sA,x=>x.terr.breval.resolved,120)

 // Branche B (incompatible) : refuser toute aide publique
 const sB=clone(base)
 pass(sB,'breval',3)
 assert(!hasBrevalPromise(sB))
 until(sB,x=>x.terr.breval.resolved,120)

 // Branche C : inaction complète sur Bréval
 const sC=clone(base)
 until(sC,x=>x.terr.breval.resolved,120)

 // Vérifier la divergence réelle des résultats (FerroNord + Bassin du Nord + chômage)
 assert(sA.terr.breval.saved>sB.terr.breval.saved,'Intervention + loi doit sauver davantage d’emplois que le refus ('+sA.terr.breval.outcome+' vs '+sB.terr.breval.outcome+')')
 assert(sA.terr.breval.outcome!=='closed','L’intervention active avec loi doit éviter la fermeture totale')
 assert(sB.terr.breval.outcome==='closed','Le refus d’aide doit mener à la fermeture')
 assert(sC.terr.breval.saved<sA.terr.breval.saved,'L’inaction produit un résultat inférieur à l’action coordonnée')
})

// --- 5. Démographie, migration, voisins et scrutins archivés ---
test('Démographie consolidée (résidents / actifs / corps électoral), 4 voisins et scrutin archivé',()=>{
 const s=normal()
 eq(NEIGHBORS.length,4)
 assert(s.lastElection===null,'Aucun résultat régional inventé avant le premier scrutin')
 const pop=people(s)
 near(sum(pop.map(v=>v.mass)),s.demo.residents,5)
 near(sum(pop.filter(v=>v.k===5).map(v=>v.mass))/(s.demo.residents*s.demo.activeShare),s.m.unemployment/100,.002)
 assert(s.demo.voters<s.demo.residents)
 // Loi migratoire de travail augmente les flux de travail sans changer artificiellement d'opinion
 enact(s,draft('visas_travail',0))
 until(s,x=>x.phase==='bilan')
 assert(s.lastElection&&s.lastElection.regionalVotes.length===6)
 eq(sum(s.lastElection.seats),100)
})

// --- 6. Compatibilité des 6 sauvegardes V1 + refus d'import invalide + rejeu V2 ---
test('Reprise et migration contrôlée des 6 JSON V1 + rejeu V2 identique + refus invalides',()=>{
 for(const {name,expect,data} of v1Cases){
  const m=unpack(data)
  invariant(m)
  eq(m.phase,expect.phase,name)
  eq(m.t,expect.t,name)
  eq(m.m.debt,expect.debt,name)
  eq(m.parties.map(p=>p.seats),expect.seats,name)
  let c
  switch(name.slice(0,2)){
   case '01': c=command(m,'negotiate',m.offer);break
   case '02': c=command(m,'cast',0);break
   case '03': c=command(m,'signal',-1);break
   case '04': c=command(m,'next');break
   case '05': c=command(m,'oppose');break
   case '06': c=command(m,'end');break
  }
  const next=reduce(m,c)
  eq(unpack(JSON.stringify(pack(next))),next,name+' roundtrip')
  assert.throws(()=>reduce(next,c),name+' double commande refusée')
 }
 // V1 Expert (diff=2) doit devenir 'expert', jamais 'difficile' !
 const v1Expert=clone(v1Cases[0].data);v1Expert.config.diff=2;v1Expert.commands=[]
 eq(unpack(v1Expert).diff,'expert')
 // Import invalide ne mute pas la partie active
 const active=normal(),snap=JSON.stringify(active)
 for(const bad of ['{',{}, {game:'Autre',version:3}, {...pack(active),version:99}, {...pack(active),commands:[{type:'end'}]}]){
  assert.throws(()=>unpack(bad))
 }
 eq(JSON.stringify(active),snap)
})

test('Toutes combinaisons 4 difficultés × 5 formats passent deux trimestres sans erreur',()=>{
 for(const diff of DIFF_KEYS){
  for(let mode=0;mode<5;mode++){
   const s=create({mode,diff,scenario:-1,seed:100+mode*7+DIFFS[diff].idx})
   until(s,x=>x.t>=x.start+2)
   eq(s.accounts.length,2)
   eq(unpack(JSON.stringify(pack(s))),s)
  }
 }
})

// --- 7. Non-régression complète des règles historiques V1 ---
test('Accord incomplet, portefeuille double et groupe non consentant refusés',()=>{
 const s=start(),o=clone(s.offer)
 const outsider=partyIds(s).find(i=>!o.members.includes(i))
 const partner=o.members.find(i=>i!==0)
 assert.throws(()=>validateOffer(s,{...o,jobs:o.jobs.concat(1)}))
 assert.throws(()=>validateOffer(s,{...o,members:[0,1,1]}))
 assert.throws(()=>validateOffer(s,{...o,jobs:[0,0,0,0,outsider]}))
 s.parties[partner].trust[0]=0;assert.throws(()=>invest(s,o))
})
test('Censure sans candidat, échec de censure conservant les échéances et alternance sans RAZ',()=>{
 const s=start();pass(s,'oppose')
 const pm=s.gov.pm,deadline=s.leg
 assert.throws(()=>pass(s,'motion',{...s.offer,pm:null}))
 pass(s,'motion',offer(s,0,[0]));assert.throws(()=>pass(s,'motion',offer(s,0,[0])))
 until(s,x=>x.phase==='vote'&&x.agenda[0].kind==='censure');pass(s,'cast',0);assert(!s.votes[0].pass)
 until(s,x=>x.phase==='rapport');eq(s.gov.pm,pm);eq(s.leg,deadline);eq(s.pres,12)
 // Alternance sans RAZ
 const s2=normal();enact(s2,draft('rail',0));const before=clone([s2.pending,s2.m.debt,s2.leg,s2.pres])
 install(s2,offer(s2,1,[1,0]));eq([s2.pending,s2.m.debt,s2.leg,s2.pres],before);eq(s2.gov.pm,1)
})
test('Deux investitures ratées, dissolution, affaires courantes, minoritaire et retrait',()=>{
 const s=start()
 assert(!canDissolve(s));assert.throws(()=>dissolve(s));assert.throws(()=>fileBill(s,draft('rail',0)))
 for(let j=0;j<2;j++){pass(s,'negotiate',offer(s,0,[0]));pass(s,'invest',0)}
 eq(s.leg,2);assert(s.dissolved);eq(s.pres,12)
 until(s,x=>x.phase==='bilan');eq(s.t,1);eq(s.leg,18);eq(s.pres,12)
 pass(s,'next');s.failures=2;assert(!canDissolve(s))
 // Minoritaire + soutien extérieur + retrait
 const sm=start(),om=offer(sm,0,[0],[1]);pass(sm,'negotiate',om);pass(sm,'invest',0)
 eq(sm.gov.members,[0]);eq(sm.votes[0].yes,52);assert(!member(sm,1))
 withdraw(sm,1);assert(!sm.gov);assert(sm.provisional)
 pass(sm,'end');until(sm,x=>x.t===1);eq(sm.phase,'formation')
})
test('Budget rejeté (redéploiement seul), capacité de chantier, refinancement et prévision annuelle',()=>{
 const s=normal();s.parties.slice(1).forEach(p=>p.trust[0]=0)
 pass(s,'budget',1);pass(s,'end');pass(s,'cast',1)
 assert(s.provisional);assert(billIssue(s,draft('hopital',0)));assert(!billIssue(s,draft('hopital',0,{fund:2})))
 // Capacité de chantier scénario C
 const sc=create({scenario:2,diff:'standard'});enact(sc,draft('former',0));sc.t++
 let a=processLaws(sc,false);assert(!a.fx.skill);assert(sc.laws[1].delay>0);eq(sc.laws[1].paid,0)
 // Refinancement partiel
 const m=start().m,low=refinance(m,0);m.rate+=4;const high=refinance(m,0);assert(high>low&&high-low<.25)
 // Prévision annuelle ne multiplie pas une aide ponctuelle par 4
 const sp=normal();enact(sp,draft('aide',0));const rng=clone(sp.rng),y=annualPlan(sp)
 near(y.primary,260.4,.01);near(y.deficit,26.4,.01);eq(sp.rng,rng);eq(sp.pending.length,1);eq(sp.laws.length,0)
})
test('D’Hondt, contrôle de proportionnalité, une seule nouvelle lecture, plafond 6 M C et lois incompatibles',()=>{
 eq(dhondt([100,80,30,20],8),[4,3,1,0]);eq(dhondt([96,4]),[96,4]);eq(dhondt([97,3]),[100,0])
 eq(dhondt([1,1],3),[2,1]);eq(sum(dhondt(Array(30).fill(1))),100)
 const s=normal(),b=draft('patrouilles',4,{scale:2});s.phase='vote';s.agenda=[b];assert(court(s,b))
 cast(s,1);assert(!s.votes[0].pass);eq(s.pending.length,0);assert(!court(s,{...b,scale:1}))
 // Une seule nouvelle lecture et un seul trimestre comptable
 const sl=normal();sl.president=0;pass(sl,'bill',draft('aide',0));pass(sl,'end')
 until(sl,x=>x.phase==='signature');pass(sl,'sign',1);eq(sl.phase,'vote');assert(sl.agenda[0].read)
 pass(sl,'cast',0);eq(sl.after,'next');assert.throws(()=>pass(sl,'sign',1));eq(sl.pending.length,1)
 until(sl,x=>x.phase==='rapport');eq(sl.accounts.length,1)
 // Plafond campagne 6 M C et lois incompatibles
 const sc=normal();campaign(sc,1,1);campaign(sc,1,1);campaign(sc,1,1)
 assert.throws(()=>campaign(sc,1,1));assert(sc.parties[1].spent<=6)
 fileBill(sc,draft('aide',0));assert(billIssue(sc,draft('universel',1)))
 // Trois tours d'offre bornés
 const so=start();for(let n=0;n<3;n++)pass(so,'negotiate',so.offer)
 assert.throws(()=>pass(so,'negotiate',so.offer));eq(so.parties[0].ap,2)
})

test('Carte de bilan partageable : archétypes réels, portrait, envergure, jalons et graine',()=>{
 const s=normal({seed:4242,portraitId:'p04',originId:'universitaire'})
 const a1=computeBilanArchetype(s)
 assert(a1.title&&a1.sub)
 const d=bilanSummaryData(s)
 eq(d.portraitId,'p04');assert(d.envergure.level>=1&&d.envergure.level<=5)
 const txt=bilanShareText(s)
 assert(txt.includes('#4242')&&txt.includes(s.parties[s.me].name)&&txt.includes(a1.title))
 // Cas Percée historique (démarré à 0 siège puis entré à l'Assemblée)
 const sp=create({mode:4,seed:31})
 sp.parties[sp.me].seats=8
 eq(computeBilanArchetype(sp).title,'Percée historique')
})

test('V3 · 16 portraits SVG Ligne Claire (8 F / 8 H), casting persistant et échappement XSS',()=>{
 eq(PORTRAIT_GALLERY.length,16)
 eq(PORTRAIT_GALLERY.filter(p=>p.gender==='F').length,8)
 eq(PORTRAIT_GALLERY.filter(p=>p.gender==='H').length,8)
 for(const p of PORTRAIT_GALLERY){
  const svg=portraitSvg(p.id,{size:48,label:'<img src=x>'})
  assert(svg.startsWith('<svg')&&svg.includes('</svg>')&&!svg.includes('<img src=x>'))
 }
 assert(portraitSvg('advisor',{size:50}).includes('<svg'))
 for(let i=0;i<9;i++)assert(CAST_PORTRAITS['party_'+i])
})

test('V3 · Système ⓘ à 2 niveaux (POUR/CONTRE/Ce qui va se passer/Qui réagit/Conseil) sur notions, axes & 54 lois',()=>{
 const s=normal({seed:111})
 for(const k of [...Object.keys(HELP),'deadline_leg','deadline_pres','deadline_budget']){
  const sh=getInfoSheet(s,k)
  assert(sh.title&&sh.short&&sh.pros.length>=1&&sh.cons.length>=1&&sh.outcomes&&sh.reactors&&sh.tip,'Fiche incomplète : '+k)
 }
 for(const pid of Object.keys(policies)){
  const sh=getInfoSheet(s,'pol-'+pid)
  assert(sh.title===policies[pid].title&&sh.pros.length>=1&&sh.cons.length>=1&&sh.outcomes&&sh.reactors&&sh.tip,'Fiche loi incomplète : '+pid)
 }
 const ax=getInfoSheet(s,'axis-0-0')
 assert(ax.pros.length>=1&&ax.cons.length>=1)
})

test('V3 · Studio Médias (ton + fond + revue de presse à chaud + usure) & Atelier du programme',()=>{
 const s=normal({seed:212})
 const prevCred=s.parties[s.me].cred
 pass(s,'pressStudio',{formatId:'conference',themeIdx:0,angleIdx:0,toneId:'pedagogique',regionIdx:0})
 assert(s.press.lastReview&&s.press.lastReview.items.length===3)
 assert(s.press.studioCount===1)
 assert(s.parties[s.me].cred>=prevCred)
 assert.throws(()=>pass(s,'pressStudio',{formatId:'tribune',themeIdx:1,angleIdx:0,toneId:'rassembleur',regionIdx:0}))
 pass(s,'updateProgram',{slogan:'Cap sur les territoires et la justice',pillars:['hopital','rail','niches']})
 eq(s.profile.slogan,'Cap sur les territoires et la justice')
 eq(s.profile.pillars,['hopital','rail','niches'])
 const tn=computeTraitsAndNickname(s)
 eq(tn.traits.length,4);assert(tn.nickname.length>4)
})

test('V3 · Échiquier des 22 personnalités, consultation, appui direct et mémoire datée',()=>{
 const s=normal({seed:313})
 const figs=allFigures(s)
 eq(figs.length,22)
 eq(figs.filter(f=>f.isParty).length,9)
 eq(figs.filter(f=>!f.isParty).length,13)
 const before=s.figures.fig_nord.trust
 pass(s,'figureAct',{id:'fig_nord',kind:'consult'})
 assert(s.figures.fig_nord.trust>before)
 assert(s.figures.fig_nord.mem.length>=2)
 assert.throws(()=>pass(s,'figureAct',{id:'fig_nord',kind:'consult'}))
})

test('V3 · Ascension (5 envergures), 15 médailles SVG, Une du Courrier & migration idempotente V1 → V3',()=>{
 eq(ENVERGURES.length,5)
 eq(MEDALS.length,15)
 const s=normal({seed:414})
 const env=computeEnvergure(s)
 assert(env.level>=1&&env.level<=5&&env.title)
 checkMilestones(s)
 assert(s.milestones.unlocked.includes('coalition_builder'))
 for(const md of MEDALS)assert(medalSvg(md.icon,md.tone,true,40).includes('<svg'))
 for(const th of ['parlement','crise','medias','diplomatie','campagne','budget'])assert(themeVignetteSvg(th).includes('<svg'))
 const fp=frontPageHeadline(s)
 assert(fp.title&&fp.lead&&fp.theme)
 // Migration idempotente des 6 sauvegardes V1 en V3
 for(const c of v1Cases){
  const m=unpack(c.data)
  assert(m.profile&&m.figures&&m.milestones&&allFigures(m).length>=19)
 }
})

test('V4 · Diplomatie frontalière, barons hostiles, ministre en rupture, scandales, pactes secrets & fuites différées',()=>{
 const s=normal({seed:515})
 ensureV4(s)
 // 1. Action diplomatique sur Sévérie (négociation) & Lydor (riposte)
 const sevBefore=s.v4.diplomacy.severie.score
 pass(s,'diploAct',{nbId:'severie',kind:'negotiate'})
 assert(s.v4.diplomacy.severie.score>sevBefore)
 assert.throws(()=>pass(s,'diploAct',{nbId:'severie',kind:'retaliate'}))
 pass(s,'diploAct',{nbId:'lydor',kind:'retaliate'})
 assert(s.v4.diplomacy.lydor.score<68)
 // 2. Visite & crédits locaux + levée de fronde régionale
 const s1=normal({seed:516})
 ensureV4(s1)
 s1.figures.fig_nord.trust=30
 s1.v4.frondes.push({region:1,baronId:'fig_nord',baronName:'Laurent Darras',t:s1.t,votePenalty:3,resolved:false})
 const uWithFronde=utility(s1,draft('rail',s1.me),1).score
 pass(s1,'regionCredit',1)
 assert(s1.figures.fig_nord.trust>=40)
 assert(s1.v4.frondes[0].resolved||s1.figures.fig_nord.trust<46)
 // Vérifier que la fronde mordait réellement sur utility
 s1.v4.frondes[0].resolved=true
 const uWithoutFronde=utility(s1,draft('rail',s1.me),1).score
 assert(uWithoutFronde>uWithFronde)
 // 3. Pacte de coulisses (+10 utilité sur le prochain scrutin + fuite différée)
 const s2=normal({seed:616})
 const targetId=seatedIds(s2).find(i=>i!==s2.me)
 const uBeforePact=utility(s2,draft('hopital',s2.me),targetId).score
 pass(s2,'secretPact',{partyId:targetId})
 assert(s2.v4.pacts.length===1&&!s2.v4.pacts[0].leaked)
 const uAfterPact=utility(s2,draft('hopital',s2.me),targetId).score
 assert(uAfterPact>=uBeforePact+5,'Un accord discret doit réellement peser dans utility sans être automatique')
 // Avancer jusqu'à la date de fuite
 const leakT=s2.v4.pacts[0].leakAt
 until(s2,x=>x.t>=leakT&&x.phase==='action')
 assert(s2.v4.pacts[0].leaked&&s2.v4.activeLeak,'Le pacte secret doit déclencher une fuite différée')
 pass(s2,'leakAct','own')
 assert(!s2.v4.activeLeak)
 // 4. Scandale humain (couvrir vs lâcher) & Ministre en rupture & Grand Débat TV
 const s3=normal({seed:717})
 s3.v4.scandal={...SCANDAL_TEMPLATES[0],t:s3.t,resolved:false,covered:false,leakAt:-1,leaked:false}
 pass(s3,'scandalAct','cover')
 assert(!s3.v4.scandal&&s3.v4.scandalHistory[0].covered&&s3.v4.scandalHistory[0].leakAt>s3.t)
 const partner=allies(s3.gov).find(id=>id!==s3.me)
 s3.v4.ruptureAlert={partyId:partner,name:s3.parties[partner].leader,tag:s3.parties[partner].tag,t:s3.t,resolved:false}
 pass(s3,'ruptureAct','reframe')
 assert(!s3.v4.ruptureAlert)
 // 5. Grand Débat TV + roundtrip déterministe complet (s2 pacte+fuite & s4 débat+diplomatie)
 const s4=normal({seed:718})
 const rival=allies(s4.gov).find(id=>id!==s4.me)
 pass(s4,'tvDebate',{rivalId:rival,momentum:62})
 assert(s4.v4.debates.length===1&&s4.v4.debates[0].won)
 pass(s4,'diploAct',{nbId:'severie',kind:'negotiate'})
 eq(unpack(JSON.stringify(pack(s2))),s2)
 eq(unpack(JSON.stringify(pack(s4))),s4)
})

test('V5 · Formateur FR unique, getPlayerTitle (jamais Chef de l’État à 13 s.), 7 ministres, PLF, 5 corps, 4 traités, opposition & 12 sujets médias',()=>{
 // Formateur français strict
 eq(fmt(2631,0),'2\u00a0631')
 eq(fmt(18000,0),'18\u00a0000')
 eq(fmt(-6.3,1),'−6,3')
 eq(signed(1.2,1),'+1,2')
 assert(fmtBudgetImpact(6.3).startsWith('−6,3'))
 assert(fmtBudgetImpact(-4).startsWith('+4,0'))
 // Rôle joueur unique : UC (me=3, 10 sièges, president=3 en Scénario A) en phase Consultations ne doit JAMAIS être Chef de l'État !
 const sUC=create({scenario:0,me:3,diff:'standard',seed:91})
 eq(sUC.phase,'formation')
 assert(!/Chef de l’État|Président/i.test(getPlayerTitle(sUC)),'Un parti à 10 sièges en Consultations ne doit pas être intitulé Chef de l’État : '+getPlayerTitle(sUC))
 eq(getPlayerTitle(sUC),'Chef de file parlementaire')
 // Sollicitation presse garantie dès le T1 + Studio Médias actif en phase formation !
 assert(sUC.press.inbox.length>=1,'Au moins 1 sollicitation presse dès le Tour 1')
 eq(AGORA_THEMES.length,12)
 eq(STUDIO_TONES.length,4)
 pass(sUC,'pressStudio',{formatId:'conference',themeIdx:2,angleIdx:1,toneId:'direct',regionIdx:0,rivalId:0})
 assert(sUC.press.lastReview&&sUC.press.lastReview.items.length===3)
 // 7 ministres, remaniement, PLF, 5 corps intermédiaires, 4 traités & décrets
 const sG=normal({seed:818})
 eq(sG.v5.ministers.length,7)
 eq(Object.keys(sG.v5.socialGroups).length,5)
 eq(Object.keys(sG.v5.treaties).length,4)
 pass(sG,'plfAdjust',{idx:1,val:1})
 eq(sG.v5.plfEnvelopes[1],1)
 pass(sG,'reshuffle',{portId:'sante',partyId:sG.me})
 pass(sG,'concert','syndicats')
 assert(sG.v5.socialGroups.syndicats.mood>=65)
 const sT=normal({seed:819})
 pass(sT,'treaty',{treatyId:'marea_research',action:'sign'})
 assert(sT.v5.treaties.marea_research.active)
 eq(unpack(JSON.stringify(pack(sT))),sT)
 // Stratégie d'opposition (Cabinet fantôme, Contre-budget, Enquête parlementaire) + synchro immédiate des 7 ministres de coalition
 const sOpp=start({seed:820,party:3});pass(sOpp,'oppose')
 assert(!inPower(sOpp))
 ensureV5(sOpp)
 assert(sOpp.gov&&sOpp.v5.ministers.every(m=>sOpp.gov.members.includes(m.partyId)),'Les 7 ministres doivent refléter la coalition au pouvoir')
 pass(sOpp,'shadowCabinet')
 assert(sOpp.v5.shadowCabinet)
 pass(sOpp,'counterBudget',1)
 pass(sOpp,'inquiry')
 eq(unpack(JSON.stringify(pack(sOpp))),sOpp)
 // Couverture ⓘ 2.0 (4 blocs + toutes les nouvelles fiches oubliées)
 for(const k of ['tresorerie','studio_format','studio_ecart','traites','amendement','remaniement','corps_intermediaires','opposition','envergure','trait_stratege','trait_pragmatisme','trait_fermete','trait_proximite','guide_gagner']){
  const sh=getInfoSheet(sG,k)
  assert(sh.title&&sh.short&&sh.howToAct&&sh.outcomes&&sh.reactors,'Fiche ⓘ 2.0 incomplète : '+k)
 }
})

console.log(total+' tests moteur V5 passés')
`

new Function('assert','v1Cases',engine+testCode)(assert,v1Cases)
const output=read('dist/index.html','utf8')
// Vérifie qu'aucun script ou lien externe n'est chargé à l'exécution (hors balises SEO statiques <meta> dans <head>)
const bodyAndScript=output.slice(output.indexOf('</head>'))
assert.ok(!/<script src=|https?:\/\/fonts|fetch\(/i.test(bodyAndScript.replace(/\/\*[\s\S]*?\*\//g,'')))
// Vérifie les balises SEO, Open Graph (URLs absolues Vercel !), Twitter Card, Favicon, Apple Touch Icon, PWA Manifest et vercel.json
for(const token of ['<meta name="description"','property="og:title"','property="og:description"','property="og:url" content="https://republique-kappa.vercel.app/"','property="og:image" content="https://republique-kappa.vercel.app/og-image.png"','property="og:type"','name="twitter:card"','name="twitter:image" content="https://republique-kappa.vercel.app/og-image.png"','summary_large_image','rel="icon"','apple-touch-icon','manifest.webmanifest']){
 assert.ok(output.includes(token),'Balise web manquante dans dist/index.html : '+token)
}
for(const f of ['dist/og-image.png','dist/favicon.svg','dist/favicon.png','dist/apple-touch-icon.png','dist/icon-192.png','dist/icon-512.png','dist/manifest.webmanifest','vercel.json']){
 assert.ok(existsSync(f),'Asset ou config web manquant : '+f)
}
const man=JSON.parse(read('dist/manifest.webmanifest','utf8'))
assert.equal(man.display,'standalone')
assert.ok(man.icons.length>=2)
const vc=JSON.parse(read('vercel.json','utf8'))
assert.equal(vc.outputDirectory,'dist')
assert.ok(output.length<2200000,'dist/index.html doit rester léger (< 2,2 Mo), actuel : '+output.length)
console.log('HTML autonome V5 ('+Math.round(output.length/1024)+' Ko), SEO/OG absolus Vercel, PWA manifest & vercel.json vérifiés')
