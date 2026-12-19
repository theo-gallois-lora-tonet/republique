import {engine,build} from '../build.mjs'
import assert from 'node:assert/strict'
import {readFileSync as read} from 'node:fs'
build()
const testCode=`
let total=0
function test(name,fn){try{fn();console.log('OK · '+name);total++}catch(error){console.error('ÉCHEC · '+name);throw error}}
const eq=assert.deepStrictEqual,near=(v,w)=>assert.ok(Math.abs(v-w)<.00001,v+' ≠ '+w)
const start=()=>create({seed:82})
const pass=(s,type,d=null)=>{const cmd=command(s,type,clone(d));execute(s,cmd);invariant(s)}
const normal=()=>{const s=start();pass(s,'negotiate',s.offer);pass(s,'invest',0);return s}
const auto=s=>{
 if(s.phase==='formation')pass(s,'oppose')
 else if(s.phase==='action')pass(s,'end')
 else if(s.phase==='vote')pass(s,'cast',0)
 else if(s.phase==='duel')pass(s,'signal',-1)
 else if(s.phase==='signature')pass(s,'sign',2)
 else pass(s,'next')
}
function until(s,where,max=300){let n=0;while(!where(s)){assert.ok(n++<max);auto(s)}}
test('Six partis, population, identifiants, domaines et 100 sièges par scénario',()=>{
 eq(sum(regions.map(r=>r[1])),100);eq(profiles.length,6);assert(unique(profiles.map(p=>p.tag)))
 for(const sc of scenarios)eq(sum(sc[2]),100)
 for(const p of profiles)assert(p.goals.every(a=>areas[a])&&p.x.length===5&&p.traits.length===6)
 eq(Object.keys(policies).length,48)
 for(let j=0;j<12;j++)eq(Object.values(policies).filter(p=>p.area===j).length,4)
 for(const [id,p] of Object.entries(policies)){
   assert(p.id===id&&p.life>=0&&(p.life===0||p.lag<p.life)&&p.title&&p.desc&&groups[p.focus]&&p.cost)
   assert(Object.keys(p.fx).length&&Object.keys(p.fx).every(k=>Object.hasOwn(effects,k)))
   if(p.conflict)eq(policies[p.conflict].conflict,id)
 }
})
test('36 événements, six séquences, deux choix effectifs par dossier',()=>{
 eq(events.length,36);assert(unique(events.map(e=>e.id)))
 const paths=events.filter(e=>e.next&&!events.some(t=>t.next===e.id))
 eq(paths.length,6)
 for(let e of paths){let n=0;while(e){assert(n++<5);e=events.find(p=>p.id===e.next)}eq(n,4)}
 for(const e of events){
   if(e.next)assert(events.some(p=>p.id===e.next))
   assert(e.actor&&e.text&&e.delay>0&&e.actions.length===2&&!same(e.actions[0][1],e.actions[1][1]))
   for(const a of e.actions)assert(Object.entries(a[1]).every(([k,v])=>v&&Number.isFinite(v)&&(effects[k]||['growth','unemployment','confidence'].includes(k))))
 }
})
test('Seuils de confiance, de censure et de révision',()=>{
 for(const r of ['confiance','censure']){assert(!verdict(r,50,1,0).pass);assert(verdict(r,51,49,0).pass)}
 assert(verdict('révision',67,33,0).pass);assert(!verdict('révision',66,0,34).pass)
})
test('Abstentions, quorum, égalité et absents',()=>{
 assert(verdict('loi',12,11,28).pass);eq(verdict('loi',12,11,28).away,49)
 assert(!verdict('loi',25,25,50).pass);assert(!verdict('loi',49,0,1).pass)
 assert.throws(()=>verdict('loi',55,46,0))
})
test('Accord incomplet, portefeuille double et groupe non consentant',()=>{
 const s=start(),o=clone(s.offer)
 assert.throws(()=>validateOffer(s,{...o,jobs:o.jobs.concat(1)}))
 assert.throws(()=>validateOffer(s,{...o,members:[0,1,1]}))
 assert.throws(()=>validateOffer(s,{...o,jobs:[0,0,0,0,2]}))
 s.parties[1].trust[0]=0;assert.throws(()=>invest(s,o))
})
test('Censure sans candidat et seuil de 51',()=>{
 const s=start();pass(s,'oppose')
 assert.throws(()=>pass(s,'motion',{...s.offer,pm:null}))
 pass(s,'motion',offer(s,0,[0]));assert.throws(()=>pass(s,'motion',offer(s,0,[0])))
 until(s,x=>x.phase==='vote'&&x.agenda[0].kind==='censure');pass(s,'cast',0);assert(!s.votes[0].pass)
})
test('Alternance sans remise à zéro',()=>{
 const s=normal();enact(s,draft('rail',0));const before=clone([s.pending,s.m.debt,s.leg,s.pres])
 install(s,offer(s,1,[1,0]));eq([s.pending,s.m.debt,s.leg,s.pres],before);eq(s.gov.pm,1)
})
test('Deux investitures ratées, dissolution, affaires courantes et dates',()=>{
 const s=start()
 assert(!canDissolve(s));assert.throws(()=>dissolve(s));assert.throws(()=>fileBill(s,draft('rail',0)))
 for(let j=0;j<2;j++){pass(s,'negotiate',offer(s,0,[0]));pass(s,'invest',0)}
 eq(s.leg,2);assert(s.dissolved);eq(s.pres,12)
 until(s,x=>x.phase==='bilan');eq(s.t,1);eq(s.leg,18);eq(s.pres,12)
 pass(s,'next');s.failures=2;assert(!canDissolve(s))
})
test('Gouvernement minoritaire et soutien extérieur',()=>{
 const s=start(),o=offer(s,0,[0],[1]);pass(s,'negotiate',o);pass(s,'invest',0)
 eq(s.gov.members,[0]);eq(s.votes[0].yes,58);assert(!member(s,1))
})
test('Retrait, nouvelle consultation et perte de majorité',()=>{
 const s=normal();withdraw(s,1);assert(!s.gov);assert(s.provisional)
 pass(s,'end');until(s,x=>x.t===1);eq(s.phase,'formation')
})
test('Budget initial et quatre trimestres à bases constantes',()=>{
 const s=start(),m=s.m,r=forecast(s)
 eq([m.gdp,m.debt,debtPct(m),m.unemployment,m.inflation,m.growth,m.rate],[500,440,88,8.4,7.2,.8,4.25])
 eq([r.revenue,r.primary,r.interest,r.deficit,r.end],[61.25,64.5,2.75,6,446])
 const year=[1,2,3,4].map(()=>book(m))
 eq(['revenue','primary','interest','total','deficit'].map(k=>sum(year.map(b=>b[k]))),[245,258,11,269,24])
})
test('Budget rejeté et redéploiement seul',()=>{
 const s=normal();s.parties.slice(1).forEach(p=>p.trust[0]=0)
 pass(s,'budget',1);pass(s,'end');pass(s,'cast',1)
 assert(s.provisional);assert(billIssue(s,draft('hopital',0)));assert(!billIssue(s,draft('hopital',0,{fund:2})))
})
test('Versement unique de 2,4 Md C et entrée différée',()=>{
 const s=normal();enact(s,draft('aide',0));eq(processLaws(s,true).spend,0)
 s.t++;eq(processLaws(s,true).spend,2.4);s.t++;eq(processLaws(s,true).spend,0)
})
test('Prorata trimestriel et extinction par abrogation',()=>{
 const s=normal();enact(s,draft('tva',0,{wait:1}));s.t++;eq(processLaws(s,false).tax,0)
 s.t++;eq(processLaws(s,false).tax,-1);const paid=s.laws[0].paid
 enact(s,draft('tva',0,{repeal:true}));s.t++;eq(processLaws(s,false).tax,0);eq(paid,1)
})
test('Projet retardé par la capacité, formation et effets différés',()=>{
 const s=create({scenario:2});enact(s,draft('former',0));s.t++
 let a=processLaws(s,false);assert(!a.fx.skill);assert(s.laws[1].delay>0);eq(s.laws[1].paid,0)
 for(let i=0;i<6;i++){s.t++;a=processLaws(s,false);if(a.fx.skill)break}assert(a.fx.skill)
})
test('Refinancement partiel après choc de taux',()=>{
 const m=start().m,low=refinance(m,0);m.rate+=4;const high=refinance(m,0);assert(high>low&&high-low<.25)
})
test('Les 48 programmes entrent en vigueur, ont un coût et un calendrier',()=>{
 for(const p of Object.values(policies)){
   const s=normal();enact(s,draft(p.id,0));s.t++
   for(let j=0;j<=p.lag;j++){const v=processLaws(s,false);assert(v.lines.some(l=>l.id===p.id&&l.net!==0));s.t++}
   if(p.life){for(let j=0;j<p.life;j++){processLaws(s,false);s.t++}assert(!s.laws.length)}
 }
})
test('Loi rejetée sans effet et contrôle de proportionnalité',()=>{
 const s=normal(),b=draft('patrouilles',4,{scale:2});s.phase='vote';s.agenda=[b];assert(court(s,b))
 cast(s,1);assert(!s.votes[0].pass);eq(s.pending.length,0);assert(!court(s,{...b,scale:1}))
})
test('D’Hondt, seuil inclus, égalités et aucun parti éligible',()=>{
 eq(dhondt([100,80,30,20],8),[4,3,1,0]);eq(dhondt([96,4]),[96,4]);eq(dhondt([97,3]),[100,0])
 eq(dhondt([1,1],3),[2,1]);eq(sum(dhondt(Array(30).fill(1))),100)
})
test('Masses régionales et participation pondérée, chômage des actifs',()=>{
 const s=start(),c=people(s)
 near(sum(c.map(v=>v.mass)),32000000);near(sum(c.filter(v=>v.k===5).map(v=>v.mass))/(.64*32000000),.084)
 s.cells=c.map(({j})=>ids.map(k=>k===j?100:0));const v=ballot(s,'leg')
 assert(v.pct[0]>v.pct[5]*1.8);assert(v.turnout<100&&v.turnout>40);near(sum(v.pct),100)
})
test('Signal présidentiel partiel, sondage différent du vote',()=>{
 const s=normal();assert(!same(s.poll.pct,ballot(s,'leg').pct))
 const a=clone(s),b=clone(s),c=clone(s),first=ballot(a,'pres',[0,1],ids.map(()=>0)),second=ballot(b,'pres',[0,1],ids.map(()=>1))
 assert(first.pct[0]>second.pct[0]&&first.pct[0]<90&&second.pct[0]>10)
})
test('Le financement inverse le choix du centre et les partis divergent',()=>{
 const s=start(),b=draft('aide',0)
 eq(utility(s,b,3).choice,1);eq(utility(s,{...b,fund:2},3).choice,0);eq(utility(s,b,1).choice,0)
 assert(utility(s,b,3).why.includes('Soutenabilité'))
})
test('Amélioration d’offre et sanction de confiance',()=>{
 const s=start(),o=offer(s,0,[0,3]);o.jobs=[0,0,0,0,0];o.program=['aide','salaires','hopital'];o.frame=1;o.term=8
 const before=termsOfDeal(s,o,3),after=termsOfDeal(s,counter(s,o),3)
 assert(!before.ok&&after.ok)
 const g=normal(),old=g.parties[1].trust[0];breakDeal(g,g.gov.pledges[0]);assert(g.parties[1].trust[0]<old)
})
test('Contrôle des actions et des fonds, y compris les robots',()=>{
 const s=normal();assert.throws(()=>spend(s,3,4));assert.throws(()=>spend(s,1,1,8));assert.throws(()=>spend(s,1,-1))
 for(const p of s.parties)assert(p.ap<=3&&p.spent<=6&&p.money>=0)
})
test('Double application, acteur, révision, date, charge malformée',()=>{
 const s=normal(),c=command(s,'bill',draft('aide',0)),b=reduce(s,c)
 assert.throws(()=>reduce(b,c));assert.throws(()=>reduce(s,{...c,actor:1}))
 assert.throws(()=>reduce(s,{...c,phase:'vote'}));assert.throws(()=>reduce(s,command(s,'bill',draft('tva',0,{scale:-2}))))
 const end=command(s,'end'),next=reduce(s,end);assert.throws(()=>reduce(next,end))
})
test('Refus d’import invalide sans mutation de la partie existante',()=>{
 const s=normal(),before=JSON.stringify(s)
 for(const x of ['{',{}, {...pack(s),version:0},{...pack(s),commands:[{type:'end'}]}])assert.throws(()=>unpack(x))
 eq(JSON.stringify(s),before)
})
test('Négociation, amendement, vote, sauvegarde et reprise identique',()=>{
 let s=start();pass(s,'negotiate',s.offer);eq(unpack(JSON.stringify(pack(s))),s)
 pass(s,'invest',0);pass(s,'bill',draft('aide',0));pass(s,'end');pass(s,'cast',0);pass(s,'next')
 pass(s,'amend',{scale:1,fund:1,extra:0,wait:0});let copy=unpack(JSON.stringify(pack(s)));eq(copy,s)
 for(let k=0;k<24&&s.accounts.length<2;k++){auto(s);auto(copy);eq(s,copy)}
 assert(s.accounts[1].lines.some(l=>l.id==='aide'&&l.rec>0&&l.exp===2.4))
})
test('Mandat complet, reprise entre les tours, calendrier et carrière',()=>{
 const s=normal();until(s,x=>x.phase==='duel');eq(s.t,11)
 const other=unpack(JSON.stringify(pack(s)));eq(s,other)
 pass(s,'signal',-1);pass(other,'signal',-1);eq(s,other);eq(s.pres,32)
 until(s,x=>x.phase==='bilan');eq(s.accounts.length,16);eq(s.leg,32)
 const debt=s.m.debt;pass(s,'next');eq(s.t,16);eq(s.phase,'formation');eq(s.m.debt,debt)
})
test('Express, opposition et changement de législature',()=>{
 const s=create({mode:1,me:4});assert(!inPower(s));pass(s,'campaign',3);pass(s,'bill',draft('pme',4))
 until(s,x=>x.phase==='bilan');eq(s.accounts.length,6);eq(s.queue.length,0)
})
test('Toutes les combinaisons de scénario, groupe et difficulté passent deux trimestres',()=>{
 for(let scenario=0;scenario<3;scenario++)for(let diff=0;diff<3;diff++)for(const me of ids){
   const s=create({scenario,diff,me});until(s,x=>x.t>=x.start+2);eq(s.accounts.length,2)
 }
})
test('La prévision annuelle ne multiplie pas une aide ponctuelle par quatre',()=>{
 const s=normal();enact(s,draft('aide',0));const rng=clone(s.rng),y=annualPlan(s)
 near(y.primary,260.4);near(y.deficit,26.4);eq(s.rng,rng);eq(s.pending.length,1);eq(s.laws.length,0)
})
test('Les trois tours d’offre sont bornés et le choix d’opposition reste possible',()=>{
 const s=start()
 for(let n=0;n<3;n++)pass(s,'negotiate',s.offer)
 assert.throws(()=>pass(s,'negotiate',s.offer));eq(s.parties[0].ap,2)
 pass(s,'oppose');eq(s.phase,'action');assert(!inPower(s))
})
test('Une sélection de contreparties reste intacte après l’import',()=>{
 const s=start();const o=clone(s.offer);o.frame=1;o.term=8
 pass(s,'editOffer',o);const restored=unpack(JSON.stringify(pack(s)))
 eq(restored.offer,o);assert(!restored.drafted);eq(restored.rng,s.rng)
})
test('Une seule nouvelle lecture et un seul trimestre comptable',()=>{
 const s=normal();s.president=0;pass(s,'bill',draft('aide',0));pass(s,'end')
 until(s,x=>x.phase==='signature');pass(s,'sign',1);eq(s.phase,'vote');assert(s.agenda[0].read)
 pass(s,'cast',0);eq(s.after,'next');assert.throws(()=>pass(s,'sign',1));eq(s.pending.length,1)
 until(s,x=>x.phase==='rapport');eq(s.accounts.length,1)
})
test('Aucune loi incompatible, pas de rendement fiscal gratuit',()=>{
 const s=normal();fileBill(s,draft('aide',0));assert(billIssue(s,draft('universel',1)))
 enact(s,draft('fraude',0));s.t++;let r=processLaws(s,true);assert(r.spend>0&&r.tax===0)
 s.t++;processLaws(s,true);s.t++;r=processLaws(s,true);assert(r.spend>0&&r.tax>0)
})
test('Un échec de censure ne renouvelle pas la législature',()=>{
 const s=start();pass(s,'oppose');const pm=s.gov.pm,deadline=s.leg
 pass(s,'motion',offer(s,0,[0]));until(s,x=>x.phase==='rapport')
 eq(s.gov.pm,pm);eq(s.leg,deadline);eq(s.pres,12)
})
test('Une coalition investie ne peut pas réserver deux fois un poste',()=>{
 const s=start(),o=clone(s.offer)
 assert.throws(()=>pass(s,'negotiate',{...o,jobs:[0,1,[1,0],1,0]}))
 assert.throws(()=>pass(s,'negotiate',{...o,program:['aide','aide','former']}))
})
test('Aucune exemption du plafond publicitaire et aucune action gratuite de campagne',()=>{
 const s=normal();campaign(s,1,1);campaign(s,1,1);campaign(s,1,1)
 assert.throws(()=>campaign(s,1,1));assert(s.parties[1].local[1]<30)
 assert(s.parties[1].spent<=6);assert.throws(()=>pass(s,'campaign',7))
})
console.log(total+' tests moteur passés')
`
new Function('assert',engine+testCode)(assert)
const output=read('dist/index.html','utf8')
assert.ok(!/https?:\/\/|<script src=/.test(output.replace(/\/\*[\s\S]*?\*\//g,"")))
console.log('Fichier autonome vérifié, sans dépendance distante')
