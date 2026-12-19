const seats=(s,team)=>sum(team.map(i=>s.parties[i]?.seats||0)),allies=o=>[...o.members,...o.outside]
const member=(s,i)=>!!s.gov?.members.includes(i),inPower=s=>member(s,s.me)
const tag=(s,i)=>s.parties[i]?.tag??'?'
const closeness=(a,b)=>Math.round(limit(100-distance(a.x,b.x)*(100/5.2),0,100))
const initialTrust=(a,b)=>a.id===b.id?100:Math.round(limit(88-distance(a.x,b.x)*18.5,2,86))

function memory(s,i,j,delta,why){
 if(i===j||!s.parties[i]||!s.parties[j])return
 const p=s.parties[i]
 p.trust[j]=limit((p.trust[j]??50)+delta)
 p.mem.unshift({t:s.t,j,delta,why});p.mem.length=Math.min(18,p.mem.length)
}

function trustInfo(s,fromId,toId){
 const from=s.parties[fromId],to=s.parties[toId]
 const value=Math.round(from?.trust?.[toId]??50)
 const tone=value>=65?'green':value>=35?'amber':'red'
 const word=value>=78?'Solide':value>=65?'Favorable':value>=48?'Prudente':value>=30?'Tendue':'Hostile'
 const recent=(from?.mem||[]).filter(m=>m.j===toId&&s.t-m.t<=4)
 const trend=Math.round(sum(recent.map(m=>m.delta)))
 const close=from&&to?closeness(from,to):50
 const history=(from?.mem||[]).filter(m=>m.j===toId).slice(0,6)
 const tips=[]
 if(value<65)tips.push('Engager une médiation (1 PA) pour apaiser les griefs.')
 if(close>=45)tips.push('Proposer un soutien ponctuel sur un texte correspondant à leurs priorités ('+from.goals.map(g=>areas[g]).join(', ')+').')
 else tips.push('Ligne éloignée ('+close+'/100) : privilégiez des accords texte par texte plutôt qu’une entrée au cabinet.')
 if(s.gov?.broken)tips.push('Tenir les engagements de coalition en retard avant de solliciter leur vote.')
 return {value,tone,word,trend,closeness:close,history,tips}
}

function validateOffer(s,o){
 const pids=partyIds(s)
 check(o&&Array.isArray(o.members)&&o.members.includes(o.pm)&&Array.isArray(o.outside),'Candidat requis parmi les membres.')
 check(unique(allies(o))&&allies(o).every(i=>pids.includes(i)&&s.parties[i].seats>0),'Groupes distincts et représentés requis.')
 check(o.jobs.length===5&&o.jobs[0]===o.pm&&o.jobs.every(i=>o.members.includes(i)),'Un titulaire par ministère, issu du gouvernement.')
 check(o.program.length===3&&unique(o.program)&&o.program.every(id=>Object.hasOwn(policies,id)),'Trois engagements distincts requis.')
 check(int(o.frame,0,2)&&[4,6,8].includes(o.term)&&int(o.method,0,1))
}

function offer(s,pm,members,outside=[]){
 const sorted=[pm,...members.filter(i=>i!==pm)],all=[...sorted,...outside]
 const wishes=all.map(i=>s.parties[i].goals)
 const plan=[]
 for(let a=0;a<3;a++)for(const g of wishes){
  const cand=Object.values(policies).find(p=>p.area===g[a]&&!plan.includes(p.id)&&!p.revision&&!p.risky&&!s.laws.some(l=>l.id===p.id))
  if(cand)plan.push(cand.id)
 }
 const program=[...new Set([...plan,'aide','hopital','isoler'])].slice(0,3)
 const jobs=[pm,...[1,2,3,4].map(j=>sorted[j%sorted.length])]
 const frame=s.parties[pm].x[0]>0?2:s.parties[pm].x[0]<-1?1:0
 const method=all.some(i=>s.parties[i].x[4]<=-2)?1:0
 return {pm,members:sorted,outside,jobs,program,frame,term:6,method}
}

function termsOfDeal(s,o,i){
 if(i===s.me)return {ok:true,score:0,why:'Votre signature vaut accord.'}
 const p=s.parties[i],pm=s.parties[o.pm],outer=o.outside.includes(i),[prag,amb,risk,loyal,pat]=p.traits
 const posts=o.jobs.filter(a=>a===i).length
 const hit=o.program.filter(k=>p.goals.includes(policies[k].area)).length
 const fav=Object.values(policies).find(a=>p.goals.includes(a.area)&&!o.program.includes(a.id)&&!a.risky)
 const posture=[0,-1,1][o.frame]*p.x[0],aff=closeness(pm,p),trustVal=p.trust[o.pm]??50
 const distrust=trustVal<24&&i!==o.pm
 const redLine=p.x.some((v,d)=>v*pm.x[d]<=-6)&&!outer
 const extremeMethod=(p.x[4]<=-3&&o.method===0?-5:0)+(p.x[4]>=3&&o.method===1?-3:0)
 const extremeBudget=(p.x[0]<=-3&&o.frame===2?-8:0)+(p.x[0]>=3&&o.frame===1?-7:0)
 const urgency=Math.min(10,Math.max(0,s.t-(s.consultStart??s.t))*2.6)
 const score=urgency+(aff-55)*.30+(trustVal-50)*.42+hit*6+(outer?3.5:posts*3.2-amb*.85)+(i===o.pm?13:0)
  +posture*2.1+prag*.68+pat*.24+o.method*1.6+extremeMethod+extremeBudget-(redLine?12:0)
  -risk*Math.max(0,debtPct(s.m)-88)*.018-Math.max(0,(s.poll?.pct?.[i]??p.seats)-p.seats)*.65
  -5.4+diffSpec(s).dealShift-(o.term===8?1.5:0)
 const ok=!distrust&&score>=0
 const why=distrust?'Confiance trop basse ('+Math.round(trustVal)+'/100). Ouvrez une médiation avant tout accord.':
  redLine&&!ok?'Ligne rouge idéologique avec '+pm.tag+' : un soutien extérieur reste plus réaliste qu’une entrée au cabinet.':
  ok?(hit?'Le programme reprend '+hit+' de nos priorités.':outer?'Liberté de vote préservée sur les lois ordinaires.':posts?'Les responsabilités obtenues justifient ce compromis.':'La proximité et la confiance suffisent.'):
  !hit&&fav?'Nous demandons l’inscription de « '+fav.title+' ».':
  extremeMethod<0?'Notre ligne participative exige la médiation en cas de désaccord.':
  extremeBudget<0?'Cette ligne budgétaire heurte notre programme de fond.':
  !posts&&!outer?'Un portefeuille ministériel ou un soutien extérieur sans entrer au cabinet.':
  posture<0?'Revenez à un budget équilibré.':
  aff<46?'La ligne du candidat est trop éloignée de notre électorat.':
  'Il manque des garanties sur le programme ou une médiation préalable.'
 return {ok,score,why,trust:Math.round(trustVal),closeness:aff}
}

function endorsement(s,o){
 const responses=allies(o).map(i=>({i,...termsOfDeal(s,o,i)})),yes=responses.filter(r=>r.ok).map(r=>r.i)
 return {responses,yes,n:seats(s,yes),ok:yes.length===allies(o).length}
}

function counter(s,o){
 let best=clone(o)
 for(const i of allies(o)){
  if(termsOfDeal(s,best,i).ok)continue
  const candidates=[{...best,frame:0,method:1}]
  for(const p of Object.values(policies).filter(p=>s.parties[i].goals.includes(p.area)&&!best.program.includes(p.id)&&!p.risky).slice(0,3)){
   for(const j of [2,1,0]){const v=clone(best);v.program[j]=p.id;v.method=1;v.frame=0;candidates.push(v)}
  }
  if(!best.outside.includes(i)){
   const v=clone(best);v.jobs[4]=i;v.method=1;candidates.push(v)
   const v2=clone(best);v2.members=v2.members.filter(x=>x!==i);v2.outside=[...v2.outside,i];v2.jobs=v2.jobs.map(x=>x===i?v2.pm:x);candidates.push(v2)
  }
  const merit=x=>sum(allies(x).map(j=>{const r=termsOfDeal(s,x,j);return r.ok?50:Math.max(-35,r.score)}))
  best=by([best,...candidates],merit)[0]
 }
 return best
}

function combinations(s,include,exclude=[],leader=-1){
 const res=[],pool=seatedIds(s).filter(i=>!exclude.includes(i))
 const n=pool.length
 if(n===0)return res
 const maxMask=1<<n
 for(let mask=1;mask<maxMask;mask++){
  let count=0,support=0
  const team=[]
  for(let k=0;k<n;k++)if(mask&(1<<k)){count++;if(count>5)break;const id=pool[k];team.push(id);support+=s.parties[id].seats}
  if(count>5||support<51||!include.every(i=>team.includes(i)))continue
  const pm=leader>=0?leader:by(team,i=>s.parties[i].seats+(i===s.president?1:0))[0]
  if(!team.includes(pm))continue
  // Filtrer les attelages totalement incohérents avant le calcul fin
  const avgClose=sum(team.map(i=>closeness(s.parties[pm],s.parties[i])))/team.length
  if(team.length>1&&avgClose<34)continue
  const o=offer(s,pm,team);o.method=1
  const z=endorcementScore(s,o)
  res.push({o,z:z+Math.min(support,62)*.18-team.length*3.6+s.parties[pm].seats*.28})
 }
 return by(res,a=>a.z).map(x=>x.o)
}

function endorcementScore(s,o){
 return sum(endorsement(s,o).responses.map(v=>v.ok?Math.min(15,v.score)*.25:-60+Math.min(0,v.score)))
}

function consultations(s){
 s.phase='formation';s.consultStart??=s.t;s.round=0;s.draftOffer=null;s.drafted=false
 const everyone=s.parties[s.me].seats>0
 const choice=everyone?combinations(s,[s.me],[],s.me)[0]:null
 s.offer=choice||null
 s.rival=combinations(s,[],[s.me])[0]||null
 if(s.rival){
  s.rival=counter(s,s.rival)
  if(!endorsement(s,s.rival).ok){
   const choices=combinations(s,[],[s.me]).slice(0,8)
   for(const alt of choices){
    const refusing=alt.members.filter(i=>i!==alt.pm&&!termsOfDeal(s,alt,i).ok)
    const cabinet=alt.members.filter(i=>!refusing.includes(i))
    if(!cabinet.includes(alt.pm))continue
    const offer2=counter(s,{...offer(s,alt.pm,cabinet,refusing),method:1})
    if(endorsement(s,offer2).ok){s.rival=offer2;break}
   }
  }
 }
 s.invite=everyone?combinations(s,[s.me]).find(o=>o.pm!==s.me)||null:null
 if(!s.invite&&everyone){
  const alt=by(seatedIds(s).filter(i=>i!==s.me),i=>s.parties[i].seats)[0]
  if(alt!==undefined)s.invite=combinations(s,[s.me],[],alt)[0]||null
 }
 if(s.invite)s.invite=counter(s,s.invite)
 if(s.rival)log(s,'Consultations',tag(s,s.rival.pm)+' explore une alliance avec '+allies(s.rival).filter(i=>i!==s.rival.pm).map(i=>tag(s,i)).join(', ')+'.','accord')
}

function install(s,o){
 s.gov={...clone(o),since:s.t,broken:0,pledges:o.program.map((id,j)=>({id,due:s.t+o.term-3+j,status:'ouvert'}))}
 s.failures=0;s.dissolved=false;s.consultStart=null
 for(const i of allies(o))for(const j of allies(o))memory(s,i,j,3,'Accord signé')
 log(s,'Gouvernement '+s.parties[o.pm].leader,allies(o).map(i=>tag(s,i)).join(' · ')+' réunissent '+seats(s,allies(o))+' voix.','accord')
}

function invest(s,o){
 validateOffer(s,o)
 const e=endorsement(s,o)
 check(e.ok,'Des partenaires refusent encore. Modifiez l’offre.')
 if(o.pm!==s.me)spend(s,o.pm,1)
 const v=verdict('confiance',e.n,100-e.n,0)
 saveVote(s,'Investiture de '+s.parties[o.pm].leader,v,partyIds(s).map(i=>allies(o).includes(i)?0:1))
 if(v.pass){install(s,o);s.phase='action';s.offer=null;s.drafted=false}
 else{s.drafted=false;failed(s);s.phase=s.failures>=2?'action':'formation'}
}

function failed(s){
 s.failures++
 log(s,'Investiture infructueuse','Faute de 51 voix, les affaires courantes continuent.','accord')
 if(canDissolve(s)&&s.president!==s.me)dissolve(s)
}
function canDissolve(s){return !s.gov&&!s.dissolved&&s.failures>=2&&s.t-s.lastDissolve>=4&&s.leg>s.t+2}
function dissolve(s){
 check(canDissolve(s),'Deux échecs et quatre trimestres depuis la dernière dissolution sont requis.')
 s.dissolved=true;s.leg=s.t+2;s.lastDissolve=s.t;s.phase='action'
 log(s,'Assemblée dissoute','Scrutin anticipé à la fin de '+date(s.t+1)+'.','élection')
}

function credit(s,i,id,bill=null){
 const p=s.parties[i],law=policies[id]
 if(!p)return
 p.pop=limit(p.pop+1);p.passed++;(p.wins??=[]).push(law.area)
 for(const q of s.parties)for(const goal of q.promises){
  if(goal.id===id&&!goal.done&&(q.id===i||member(s,q.id))){goal.done=true;q.cred=limit(q.cred+3)}
 }
 if(s.terr?.onLawEnacted)onLawEnacted(s,id,i,bill)
 if(!s.gov)return
 for(const c of s.gov.pledges)if(c.id===id&&c.status!=='tenu'){
  c.status='tenu'
  for(const j of allies(s.gov))memory(s,j,s.gov.pm,5,'Engagement tenu')
  log(s,'Engagement tenu',law.title+' entre dans le bilan commun.','accord')
 }
}

function breakDeal(s,q){
 const g=s.gov;q.status='rompu';g.broken++
 for(const j of allies(g))memory(s,j,g.pm,-13,'Promesse rompue')
 s.parties[g.pm].cred=limit(s.parties[g.pm].cred-6)
 log(s,'Promesse rompue',policies[q.id].title+' n’a pas été votée à temps.','accord')
}

function withdraw(s,i){
 const g=s.gov
 if(!g||!allies(g).includes(i))return
 log(s,'Retrait de '+tag(s,i),'L’accord perd '+s.parties[i].seats+' sièges.','accord')
 memory(s,g.pm,i,-9,'Retrait')
 g.members=g.members.filter(j=>j!==i);g.outside=g.outside.filter(j=>j!==i)
 g.jobs=g.jobs.map(j=>j===i?g.pm:j)
 if(i===g.pm||seats(s,allies(g))<51){s.gov=null;s.provisional=true;s.failures=0;s.consultStart=null;log(s,'Majorité perdue','Consultations au prochain trimestre. Les lois restent en vigueur.','accord')}
}

// --- Fondation d'un nouveau parti & scission en carrière ---
function addPartyToState(s,spec){
 const id=s.parties.length
 const p={
  id,tag:spec.tag,name:spec.name,orientation:spec.orientation||inferOrientation(spec.x),
  color:spec.color,pattern:'solid',leader:spec.leader,
  line:spec.line||'Mouvement fondé en cours de mandat',wings:spec.wings||'Fondateurs / militants locaux',
  x:[...spec.x],image:[...spec.x],goals:[...spec.goals],
  traits:[6,7,5,6,6,7],base:spec.base??1,
  electorate:'Sympathisants locaux et électeurs en quête d’alternative',
  alliesHint:'À bâtir par médiation et propositions locales',
  redLines:'Selon votre programme',atypical:'Mouvement fondé sur le terrain.',
  controller:spec.controller||'human',seats:spec.seats||0,
  ap:spec.ap??3,money:spec.money??3.2,spent:0,pop:spec.pop??46,cred:spec.cred??52,coh:spec.coh??78,
  rupture:0,org:spec.org??16,supporters:spec.supporters??1200,homeRegion:spec.homeRegion??0,
  fatigue:{},mem:[],trust:[],local:REGION_IDS.map(j=>j===(spec.homeRegion??0)?(spec.localBoost??6):0),
  record:GROUP_IDS.map(()=>0),drive:2,tenure:0,passed:0,wait:0,promises:[],foundedAt:s.t
 }
 // Mettre à jour les matrices de confiance dans les deux sens
 for(const q of s.parties){
  const tToNew=initialTrust(q,p)
  q.trust.push(tToNew)
  p.trust.push(initialTrust(p,q))
 }
 p.trust.push(100)
 s.parties.push(p)
 s.initial.push(p.seats)
 if(s.cells)s.cells=s.cells.map(row=>{const scaled=row.map(v=>v*.97);scaled.push(3);return scaled})
 if(s.poll){
  s.poll.votes.push(0);s.poll.pct.push(0);s.poll.seats.push(0)
  s.poll.regional=s.poll.regional.map(r=>[...r,0])
  if(s.poll.regionalVotes)s.poll.regionalVotes=s.poll.regionalVotes.map(r=>[...r,0])
 }
 for(const h of s.history)if(h.pct)h.pct.push(0)
 return p
}

function inferOrientation(x){
 const econ=x[0],soc=x[1],sov=x[3]
 if(econ<=-3)return 'Extrême gauche'
 if(econ>=1&&soc>=2&&sov>=2)return 'Extrême droite'
 if(econ<=-1&&x[2]<=-2)return 'Gauche écologiste'
 if(econ<=-2)return 'Gauche'
 if(econ===-1)return 'Centre gauche'
 if(econ===0&&x[4]<=-2)return 'Centre atypique'
 if(econ===0)return 'Centre'
 if(econ===1&&soc<=0)return 'Centre libéral'
 if(econ>=1&&sov>=2)return 'Droite souverainiste'
 return 'Droite'
}

function evaluateFoundation(s,spec){
 const cur=s.parties[s.me]
 const home=spec.homeRegion??0
 const localSupport=round((cur.local[home]||0)+(s.terr?.regions?.[home]?.anchor||0)+(s.foundationPrep?.local||0))
 const supporters=Math.round((s.foundationPrep?.supporters||0)+(cur.supporters||0)+cur.coh*12)
 const fundsAvail=round(cur.money)
 const neededFunds=2.5
 const cred=Math.round(cur.cred)
 const minDist=Math.min(...s.parties.map(q=>distance(spec.x,q.x)))
 const reasons=[]
 if(localSupport<4)reasons.push('Soutiens locaux insuffisants dans '+REGION_DATA[home].name+' ('+fmt(localSupport)+' / 4 requis : menez une réunion ou recrutez sur place).')
 if(supporters<1400)reasons.push('Base d’adhérents trop étroite ('+supporters+' / 1 400 requis : réunissez des soutiens locaux).')
 if(fundsAvail<neededFunds)reasons.push('Trésorerie insuffisante ('+fmt(fundsAvail,2)+' / '+fmt(neededFunds,2)+' M C requis).')
 if(cred<42)reasons.push('Crédibilité trop fragile ('+cred+' / 42 requis : tenez un cap cohérent).')
 if(minDist<0.35)reasons.push('Ligne quasi identique à un parti existant : démarquez au moins un axe.')
 const score=limit(
  Math.min(30,localSupport*6)+Math.min(25,supporters/65)+Math.min(20,cred*.38)+Math.min(15,minDist*12)+(fundsAvail>=neededFunds?10:0),
  5,98
 )
 const followRatio=cur.seats>0?limit((cur.pop-38)/100+(100-cur.coh)/220-distance(cur.x,spec.x)*.08,0,.42):0
 const followSeats=cur.seats>=3?Math.floor(cur.seats*followRatio):0
 const actionsToRetry=[
  'Recruter des adhérents ou préparer le projet de mouvement (1 PA · +600 soutiens locaux).',
  'Organiser une réunion dans '+REGION_DATA[home].name+' (1,8 M C) pour ancrer le mouvement.',
  'Clarifier la ligne politique afin de vous distinguer des formations existantes.'
 ]
 return {ready:reasons.length===0,score:Math.round(score),reasons,followSeats,keepSeats:Math.max(0,cur.seats-followSeats),neededFunds,localSupport,supporters,cred,minDist:round(minDist),actionsToRetry}
}
