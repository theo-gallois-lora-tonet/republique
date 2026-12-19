// Cohortes exclusives par région et statut, avec distinction résidents / actifs / corps électoral.
const normalize=xs=>{const n=sum(xs);return xs.map(x=>n?100*x/n:100/xs.length)}
const distance=(a,b)=>sum(a.map((x,j)=>Math.abs(x-b[j])))/5
const effectiveX=p=>p.image?p.x.map((v,j)=>v*.65+p.image[j]*.35):p.x

function people(s){
 const m=s.m,d=s.demo||initDemo(),parts=[.31,.45,.24],pop=[]
 const rel=[1.22,1.56,1.12,.94,.91,.74],mean=sum(regions.map((r,j)=>r[1]*rel[j]))/100
 const voterRatio=d.voters/Math.max(1,d.residents)
 regions.forEach((r,j)=>{
  // Impact local modéré sur le chômage régional tout en préservant exactement la moyenne nationale sur les actifs
  const regAdj=1-(s.regional[j]||0)*.008
  const uRaw=m.unemployment/100*rel[j]/mean*regAdj
  pop.push({j,uRaw})
 })
 // Normalisation stricte du chômage régional pour retrouver exactement m.unemployment sur la population active nationale
 const uMean=sum(pop.map(x=>regions[x.j][1]*x.uRaw))/100
 const scaleU=uMean>0?(m.unemployment/100)/uMean:1
 const out=[]
 regions.forEach((r,j)=>{
  const u=limit(pop[j].uRaw*scaleU,.015,.35)
  const weights=[...parts.map(v=>d.activeShare*(1-u)*v),.22*(1-d.activeShare)/.36,.14*(1-d.activeShare)/.36,d.activeShare*u]
  const wSum=sum(weights)
  weights.forEach((w,k)=>{
   const nw=w/wSum
   const turn=limit([.69,.75,.81,.84,.59,.56][k]+(m.institutions-60)*.002+(m.tension-45)*.0008,.3,.95)
   const mass=d.residents*r[1]/100*nw
   const votingMass=mass*voterRatio
   out.push({j,k,mass,votingMass,turn,u})
  })
 })
 return out
}

// Idéaux sur 7 niveaux (−3 à +3) répartis pour éviter toute domination structurelle d'un seul camp
const ideals=[[-2,0,1,1,-1],[0,0,0,0,0],[2,1,1,-1,1],[0,2,1,1,1],[-2,-2,-2,-2,-2],[-2,1,1,1,-1]]

function opinions(s){
 const m=s.m,pids=partyIds(s),pop=people(s)
 const legacyAnchor=Math.max(0,.22-Math.max(0,s.t-s.start)*.018)
 s.cells=pop.map(({j,k},n)=>{
  const weights=s.parties.map((p,i)=>{
   const ex=effectiveX(p)
   const fit=distance(ex,ideals[k]),gov=s.gov?.members.includes(i),pm=s.gov?.pm===i
   const quality=(m.approval-50)*.017+(m.services-54)*[.008,.005,0,.013,.008,.006][k]+(m.housing-46)*(k===4?.013:.003)
    +(7.6-m.unemployment)*(k===5?.058:.018)+m.variation[k]*.034+(s.regional[j]||0)*.032-(55-m.energy)*regions[j][6]*.005
   const performance=gov?quality*(pm?.55:.38)-Math.min(.88,p.tenure*(pm?.042:.028)):-quality*.25
   const cycle=s.climate.reduce((q,x,d)=>q+ex[d]*x,0)*.058
   const extremity=sum(ex.map(v=>Math.max(0,Math.abs(v)-1.8)))
   // Les positions marquées mobilisent fortement les électeurs proches et polarisent les plus éloignés
   const polar=(fit<1.38?.25*extremity:fit>2.35?-.12*extremity:0)
   const exposure=limit((p.traits[5]-5)*.038,0,.16)
   const core=k===p.base?exposure:0
   const strong=REGION_DATA[j].stronghold.includes(i)?.28:(p.homeRegion===j?.32:0)
   const rooted=strong+(k===p.base?.22:0)
   // Incohérence entre ligne officielle et image perçue
   const gapPenalty=p.image?distance(p.x,p.image)*.12:0
   const score=rooted+performance+cycle+core+polar-fit*.225+(p.pop-50)*.011+(p.cred-55)*.012+(p.coh-70)*.009+
    (p.local[j]||0)*.046+(p.record[k]||0)*.026+(p.drive||0)*.022-p.rupture*.14-gapPenalty
   // Base organisationnelle mesurable (0 siège démarre sous les 4 % et doit convaincre pour franchir le seuil)
   const orgFloor=p.seats>0?Math.max(4,p.seats*.56+(p.org||24)*.34):Math.max(.55,(p.org||8)*.15+(p.local[j]||0)*.22)
   const initRef=s.initial[i]??0
   const base=(initRef>0?Math.pow(initRef,.50)*legacyAnchor:0)+Math.pow(orgFloor,.68)*(1-legacyAnchor)
   return Math.max(.04,base*Math.exp(limit(score,-3.5,3.5)))
  })
  const raw=normalize(weights)
  if(s.cells?.[n]&&s.cells[n].length===pids.length){
   return raw.map((v,i)=>s.cells[n][i]*.68+v*.32)
  }
  return raw
 })
}

function aggregate(s,rows){
 const pids=partyIds(s)
 const votes=pids.map(i=>sum(rows.map(r=>r.votes[i]||0)))
 const totalEligible=s.demo?s.demo.voters:32000000
 return {votes,pct:normalize(votes),turnout:limit(sum(votes)/Math.max(1,totalEligible)*100,0,100)}
}

function ballot(s,kind='poll',duo=null,signals=[]){
 const poll=kind==='poll',flow=poll?'poll':'election',pids=partyIds(s),ds=diffSpec(s)
 const swings=pids.map(()=>noise(s,flow)*(poll?ds.pollNoise:.165))
 const rows=REGION_IDS.map(()=>({votes:pids.map(()=>0),eligible:0}))
 people(s).forEach(({votingMass,j,k,turn},n)=>{
  rows[j].eligible+=votingMass
  const cell=s.cells[n]
  const raw=cell.map((v,i)=>{
   const p=s.parties[i]
   const leader=kind==='pres'?(p.pop-50)*.015+(i===s.president?.08:0):0
   return v*Math.exp(swings[i]+noise(s,flow)*.047+leader)
  })
  const votes=normalize(raw)
  const turnout=limit(turn+noise(s,flow)*.035,.25,.96)
  pids.forEach(i=>{
   const count=votingMass*turnout*votes[i]/100
   if(!duo||duo.includes(i)){rows[j].votes[i]+=count;return}
   const affinity=duo.map(c=>-distance(effectiveX(s.parties[c]),effectiveX(s.parties[i]))*.52-distance(effectiveX(s.parties[c]),ideals[k])*.35+
    (signals[i]===c?.58:0)+(s.parties[c].pop-50)*.014)
   const splits=normalize(affinity.map(a=>Math.exp(a)))
   duo.forEach((c,a)=>rows[j].votes[c]+=count*splits[a]/100*(signals[i]===-1?.69:.85))
  })
 })
 rows.forEach(r=>r.votes=r.votes.map(Math.round))
 const regionalTurnout=rows.map(r=>limit(sum(r.votes)/Math.max(1,r.eligible)*100,0,100))
 return {...aggregate(s,rows),regional:rows.map(r=>normalize(r.votes)),regionalVotes:rows.map(r=>r.votes),regionalTurnout,t:s.t}
}

function dhondt(votes,n=100){
 check(votes.length>0&&votes.every(x=>Number.isFinite(x)&&x>=0))
 let eligible=votes.map((x,i)=>i).filter(i=>votes[i]*100>=sum(votes)*4&&votes[i]>0)
 if(!eligible.length)eligible=votes.map((x,i)=>i)
 const seats=votes.map(()=>0)
 while(n-->0){
  const win=eligible.reduce((a,b)=>{
   const d=votes[b]*(seats[a]+1)-votes[a]*(seats[b]+1)
   return d>0||(d===0&&votes[b]>votes[a])?b:a
  })
  seats[win]++
 }
 return seats
}

function presidential(s){
 const pids=partyIds(s)
 const result=ballot(s,'pres'),duo=by(pids,i=>result.votes[i]).slice(0,2)
 const signals=s.parties.map((p,i)=>{
  if(duo.includes(i))return i
  const prefs=duo.map(c=>(p.trust[c]??50)-15*distance(p.x,s.parties[c].x))
  return Math.abs(prefs[0]-prefs[1])<7?-1:duo[Number(prefs[1]>prefs[0])]
 })
 s.race={result,duo,signals}
 if(result.pct[duo[0]]>50)electPresident(s,duo[0])
 else s.phase='duel'
}

function electPresident(s,id){
 s.president=id;s.pres=s.t+21;s.phase='présidence'
 log(s,'Présidence de la République',s.parties[id].leader+' ('+s.parties[id].tag+') remporte la présidentielle.','élection')
}

function legislative(s){
 const pids=partyIds(s)
 const result=ballot(s,'leg'),seats=dhondt(result.votes),previous=s.parties.map(p=>p.seats)
 const winner=by(pids,i=>result.votes[i])[0]
 const partySnap=s.parties.map(p=>({id:p.id,tag:p.tag,name:p.name,color:p.color,pattern:p.pattern||'solid',orientation:p.orientation||''}))
 s.result={...result,seats,previous,winner,partySnap}
 s.lastElection={t:s.t,date:date(s.t),votes:result.votes.slice(),pct:result.pct.slice(),turnout:result.turnout,seats:seats.slice(),regional:clone(result.regional),regionalVotes:clone(result.regionalVotes),regionalTurnout:result.regionalTurnout.slice(),partySnap}
 s.parties.forEach((p,i)=>{
  p.seats=seats[i]
  p.coh=limit(p.coh+limit(p.seats-previous[i],-9,9),15,96)
  p.wait=0
  if(p.seats>0)p.org=limit((p.org||24)+Math.min(8,(p.seats-previous[i])*.5),14,85)
 })
 s.leg=s.t+17;s.dissolved=false;s.phase='bilan';s.queue=[]
 log(s,'Nouvelle Assemblée',s.parties[winner].name+' arrive en tête avec '+seats[winner]+' sièges ('+fmt(result.pct[winner])+' %).','élection')
}

// Préférences conjoncturelles équilibrées, lentes et non déterministes.
function updateClimate(s){
 const m=s.m
 const demand=[
  (5.4-m.unemployment)*.14+(debtPct(m)-88)*.022,
  (m.tension-49)*.045+(62-m.institutions)*.02,
  (m.energy-56)*.035+(m.inflation-3.5)*.2,
  (53-m.confidence)*.025+(m.trade<0?.22:-.18),
  (m.institutions-67)*.035+(m.tension-52)*.015
 ]
 s.climate=s.climate.map((x,i)=>limit(x*.82+noise(s,'world')*1.05+limit(demand[i],-1,1)*.22,-3.6,3.6))
}

// Indicateurs territoriaux unifiés (carte, fiches régionales et alertes)
function regionStats(s,j){
 const r=REGION_DATA[j],m=s.m,d=s.demo||initDemo(),pop=people(s)
 const regPop=d.residents*r.weight/100
 const u=pop[j*6].u*100
 const regEffect=s.regional[j]||0
 const income=Math.round((m.incomes[1]*.55+m.incomes[0]*.45)*r.wealth*(1+regEffect*.004))
 const poverty=round(limit(r.poverty+(u-8.4)*.95+(m.inflation-3)*.45-regEffect*.22,5,36))
 const care=Math.round(limit(r.care+(m.services-55)*.75+regEffect*.7+(s.laws.some(l=>l.id==='soins'&&l.applied)&&j===4?10:0),15,96))
 const housingTension=Math.round(limit(r.housingTension-(m.housing-46)*.75+(d.receptionSpread[j]-16)*.45-regEffect*.4,15,96))
 const mobBase=s.terr?.regions?.[j]?.mob??0
 const mobilization=Math.round(limit((m.tension-25)*.85+(u-7)*3.2-regEffect*1.1+mobBase,5,98))
 const envScore=Math.round(limit(r.envScore+(m.energy-55)*.45+(s.laws.some(l=>['isoler','solaire','rail'].includes(l.id)&&l.applied)?6:0),15,96))
 const activeProjects=[...s.laws,...s.pending].filter(b=>policies[b.id].zones.includes(j))
 const companies=(s.terr?.companies||COMPANIES).filter(c=>c.region===j)
 return {id:j,name:r.name,short:r.short,weight:r.weight,population:regPop,unemployment:round(u),income,poverty,care,housingTension,mobilization,envScore,regEffect,activeProjects,companies}
}
