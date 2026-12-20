function initDemo(){
 return {
  residents:32000000,
  activeShare:.64,
  voters:29800000,
  nonVoters:2200000,
  netMigrationQuarter:0,
  flows:{work:18000,study:14000,asylum:6500,departures:28500},
  integrationIndex:54,
  borderControl:52,
  asylumDelayMonths:14,
  receptionSpread:[31,14,22,11,10,12] // % de l'accueil territorial par région (somme 100)
 }
}
function economy(scene,diff,ctx=null){
 const ds=DIFFS[diffKey(diff)]
 if(ctx&&ctx.random){
  const {debt,inflation,unemployment,growth,rate,services,housing,energy,tension}=ctx
  return {debt,inflation,growth,unemployment,rate,coupon:2.5,gdp:500,real:500,index:1,
   series:Array.from({length:5},(_,k)=>[500*(1+growth/100)**((k-4)/4),(1+inflation/100)**((k-4)/4)]),
   services,housing,energy,skills:50,productivity:50,confidence:limit(53+ds.conf,25,80),
   tension,institutions:68,liberty:80,approval:limit(50-(tension-55)*.35,30,68),
   incomes:[1560,2550,4450,1810,1060,1140],wageIndex:1,variation:[0,0,0,0,0,0],trade:0,deficit:24}
 }
 const [, , ,debt,i,u,g,r]=scenarios[scene]
 const inflation=round(Math.max(.5,i+ds.infl)),growth=round(g+ds.growth),unemployment=round(Math.max(3.5,u+ds.unemp))
 return {debt,inflation,growth,unemployment,rate:r,coupon:2.5,gdp:500,real:500,index:1,
  series:Array.from({length:5},(_,k)=>[500*(1+growth/100)**((k-4)/4),(1+inflation/100)**((k-4)/4)]),
  services:scene===1?41:55,housing:46,energy:scene===2?49:56,skills:50,productivity:50,confidence:limit(53+ds.conf,25,80),
  tension:limit((scene===0?62:scene===1?69:44)+ds.tension,20,88),institutions:68,liberty:80,approval:scene===1?36:50,
  incomes:[1560,2550,4450,1810,1060,1140],wageIndex:1,variation:[0,0,0,0,0,0],trade:0,deficit:24}
}
const debtPct=m=>m.debt/m.gdp*100, capacity=s=>s.scenario===2?3:5
function book(m,frame=0,spend=0,tax=0){
 const f=m.gdp/500,u=m.unemployment-8.4
 const sources=incomeBase.map((v,k)=>v*f*limit(1-u*[.006,.002,.009,.012,0][k]+(k===3?(m.growth-.8)*.015:0),.7,1.22)/4)
 const uses=outBase.map((v,k)=>v*f*(1+(k===0?u*.014:0))/4)
 const adjust=[0,4,-5][frame]*f/4
 const revenue=round(sum(sources)+tax),primary=round(sum(uses)+adjust+spend),interest=round(m.debt*m.coupon/400)
 const total=round(primary+interest),deficit=round(total-revenue),end=round(m.debt+deficit)
 return {sources,uses,adjust,spend,tax,revenue,primary,interest,total,deficit,start:m.debt,end}
}
function refinance(m,deficit){
 const fraction=limit(1/24+Math.max(0,deficit)/Math.max(1,m.debt),0,1)
 const market=limit(m.rate+.45+Math.max(0,debtPct(m)-90)*.018,.5,10)
 return m.coupon*(1-fraction)+market*fraction
}
const factors=[.5,1,1.5],funds=['Emprunt','Contribution des hauts revenus','Redéploiement de crédits']
const clauses=['Aucune clause spécifique','Clause de maintien de l’emploi']
function draft(id,actor,opts={}){return {id,actor,scale:1,fund:0,extra:0,wait:0,clause:0,repeal:false,...opts}}
function terms(s,b){
 const p=policies[b.id],mult=factors[b.scale],dur=p.life?p.life+b.extra:0
 const clauseMult=b.clause?1.12:1
 const gross=b.repeal?0:p.cost*mult*clauseMult*(p.once?1:s.m.gdp/500)/(p.once?1:4)
 const comp=b.fund===1?gross*limit(.92-(s.m.unemployment-8.4)*.009-.05*(mult-1),.6,.98):b.fund===2?gross*(s.provisional?1:.85):0
 return {gross,comp,net:gross-comp+Math.abs(gross)*(p.rebate||0),dur,start:s.t+1+b.wait,mult,full:gross*(p.once?1:4)}
}
function enact(s,b){
 const {dur,start}=terms(s,b)
 s.pending.push({...b,start,dur,age:0,paid:0,delay:0,work:0})
 log(s,b.repeal?'Abrogation votée':'Promulgation',policies[b.id].title+(b.clause?' (clause emploi)':'')+' · effet à partir de '+date(start),'loi')
 if(!b.repeal){credit(s,b.actor,b.id,b);if(typeof recordDecreeLifecycle==='function')recordDecreeLifecycle(s,b)}
}
function processLaws(s,run){
 const m=s.m,f=m.gdp/500
 let spend=0,tax=0,demand=0,available=capacity(s),lines=[],fx={},aid=GROUP_IDS.map(()=>0)
 const notes=[],ongoing=[]
 const add=(k,n)=>fx[k]=(fx[k]||0)+n
 // Entrée en vigueur à l’ouverture du trimestre budgétaire suivant la promulgation.
 for(const b of s.pending.filter(b=>b.start<=s.t)){
  const old=s.laws.find(l=>l.id===b.id)
  s.laws=s.laws.filter(l=>l.id!==b.id)
  if(b.repeal){notes.push('Fin de la mesure « '+policies[b.id].title+' ».');continue}
  if(old){b.work=old.work;b.paid=old.paid}
  s.laws.push(b)
 }
 s.pending=s.pending.filter(b=>b.start>s.t)
 for(const b of s.laws){
  const p=policies[b.id],{gross,comp,net,mult}=terms(s,b),building=b.work<p.lag
  if(building&&available<p.admin){
   b.delay++;notes.push(p.title+' en attente de personnel.');ongoing.push(b);continue
  }
  if(building)available-=p.admin
  let over=building&&run&&random(s)<.1?Math.max(0,gross)*.2:0
  if(over)notes.push(p.title+' dépasse le devis de '+fmt(over,2)+' Md C.')
  const yieldTax=run?1+noise(s)*.08:1
  let rec=p.tax?-gross*(gross<0?yieldTax*(1-.055*mult):1):0,exp=p.tax?0:gross+over
  if(p.rebate)exp+=Math.abs(gross)*p.rebate
  if(b.fund===1){rec+=comp*yieldTax;add('prod',-.23*comp/f)}
  if(b.fund===2){exp-=comp;add('service',-.65*comp/f)}
  if(b.fund===1||gross<0)aid[2]-=Math.abs(comp||rec)
  demand+=(exp*(p.fx.aid?.15:.52)-rec*.32)/f
  if(building){
   b.work++
   if(b.work===p.lag)notes.push(p.title+' entre en service au prochain trimestre.')
  }else{
   if(p.fx.wage&&b.settled===undefined){
    b.settled=m.confidence+(.4*m.tension)+m.growth*3+(run?noise(s)*9:0)>=72
    notes.push(b.settled?'Accord salarial signé pour les salariés couverts.':'Accord salarial en échec. Confiance et marges insuffisantes.')
   }
   for(const [k,v] of Object.entries(p.fx)){
    if(k==='aid'){
     const n=v*Math.abs(gross)
     if(p.all)GROUP_IDS.forEach(i=>aid[i]+=n/GROUP_IDS.length)
     else{aid[p.focus]+=n*.76;aid[5]+=n*.24}
     demand+=n*(p.focus===0?.85:.6)/f
    }else if(k==='audit'){
     const receipt=mult*v*f*limit(m.institutions/70,.3,1)*(run?1+noise(s)*.3:1)
     rec+=receipt
    }else if(k==='price'){
     add(k,!b.applied?v*mult*limit(.68+(m.confidence-50)*.005,.35,.85):0)
    }else if(k==='wage'){if(b.settled)add(k,v*mult)}
    else add(k,v*mult)
   }
   if(b.clause){add('job',.22*mult);add('calm',.45*mult)}
   if(!b.applied){
    // Ventilation territoriale sans double comptage : répartie entre les zones visées par la mesure
    const zones=p.zones?.length?p.zones:[p.region??[0,0,1,4,5,0,1,3,1,4,0,2,0][p.area]]
    const share=mult*2.7/Math.max(1,Math.min(zones.length,3))
    for(const z of zones)s.regional[z]+=share
    if(s.parties[b.actor])s.parties[b.actor].record[p.focus]+=mult*2.8
   }
   b.applied=true
  }
  b.age++;spend+=exp;tax+=rec;b.paid+=exp-rec
  lines.push({id:b.id,exp,rec,net:exp-rec,forecast:net,building,clause:!!b.clause})
  if(!b.dur||b.age<b.dur)ongoing.push(b)
  else {notes.push(p.title+' arrive à son terme.');if(p.fx.price)s.shock.price=(s.shock.price||0)-p.fx.price*mult*.58}
 }
 s.laws=ongoing
 return {spend,tax,lines,notes,aid,fx,demand,available}
}
function updateDemo(s,v){
 const d=s.demo
 const workIn=Math.max(5000,Math.round(18000+v('migrationWork')*6500-v('migrationBorder')*2800+(s.m.growth-1)*1800))
 const studyIn=Math.max(4000,Math.round(14000+v('migrationStudy')*5500-v('migrationBorder')*1600))
 const asylumIn=Math.max(2000,Math.round(6500-v('migrationBorder')*2200+(s.shock.asylumFlow||0)))
 const departures=Math.max(15000,Math.round(28500+v('migrationBorder')*2600-v('integration')*1200))
 const net=workIn+studyIn+asylumIn-departures
 d.flows={work:workIn,study:studyIn,asylum:asylumIn,departures}
 d.netMigrationQuarter=net
 d.residents=Math.max(30500000,Math.min(35000000,d.residents+net))
 d.integrationIndex=limit(d.integrationIndex+(54-d.integrationIndex)*.06+v('integration')*1.8+v('migrationAsylum')*.6,18,95)
 d.borderControl=limit(d.borderControl+(52-d.borderControl)*.06+v('migrationBorder')*3.2,15,96)
 d.asylumDelayMonths=round(limit(d.asylumDelayMonths+(14-d.asylumDelayMonths)*.08-v('migrationAsylum')*1.9+(asylumIn-6500)/3500,4,28))
 // Population active : les visas de travail et l'intégration renforcent le taux d'activité
 const activeDelta=(workIn-18000)/d.residents*.35+v('integration')*.0004
 d.activeShare=limit(d.activeShare+(0.64-d.activeShare)*.05+activeDelta,.615,.668)
 // Corps électoral distinct des résidents temporaires : évolue lentement via naturalisations & démographie citoyenne
 const naturalizations=Math.round(9500*(d.integrationIndex/54))
 const naturalGrowth=Math.round((d.voters-29800000)*.001)
 d.voters=limit(d.voters+naturalizations+naturalGrowth,28500000,d.residents-800000)
 d.nonVoters=Math.max(0,d.residents-d.voters)
 // Répartition de l'accueil : soulage Grand-Val/Azurine quand la loi repartition_accueil est active
 const spreadLaw=s.laws.some(l=>l.id==='repartition_accueil'&&l.applied)
 const targetSpread=spreadLaw?[21,15,17,17,15,15]:[31,14,22,11,10,12]
 d.receptionSpread=d.receptionSpread.map((val,j)=>round(val+(targetSpread[j]-val)*.25))
 // Effets territoriaux réalistes (capacité logement et services, sans jamais lier une origine à une opinion)
 if(d.netMigrationQuarter>18000&&s.m.housing<45){
  s.regional[0]-=.5;s.regional[2]-=.35
 }
 if(workIn<12000&&s.m.services<55){
  // Pénurie de main-d'œuvre soignante et saisonnière dans les territoires tendus
  s.shock.service=(s.shock.service||0)-.35
 }
}
function forecast(s){
 const temp={...s,laws:clone(s.laws),pending:clone(s.pending),regional:s.regional.slice(),shock:{...s.shock},parties:s.parties.map(p=>({...p,record:p.record.slice()}))}
 const a=processLaws(temp,false)
 return book(s.m,s.frame,a.spend+(s.shock.cost||0),a.tax)
}
function settle(s){
 const m=s.m,old=clone(m),f=m.gdp/500
 const a=processLaws(s,true),v=k=>(a.fx[k]||0)+(s.shock[k]||0)
 const entry=book(m,s.frame,a.spend+v('cost'),a.tax),budget=entry.adjust/f
 const shortage=Math.max(0,53-m.energy)/10,slack=limit(.46+(m.unemployment-6)*.06-shortage*.16,.18,.84)
 const impulse=limit(a.demand+budget*.7,-4,4)
 const cycle=noise(s)*.68+v('growth')+v('trade')*.28
 const target=1.65+(m.productivity-50)*.03+(m.confidence-50)*.024-(m.rate-2.5)*.24-shortage*.65
 const growth=limit(target+impulse*slack*.85+cycle+(m.growth-1.6)*.29,-6,7)
 const price=limit(2+(m.inflation-2)*.54+impulse*(1-slack)*.82+shortage+v('price')*2+v('wage')*.2+(growth-1.6)*.17+noise(s)*.55,-3,15)
 m.index*=Math.pow(1+price/100,.25);m.real*=Math.pow(1+growth/100,.25)
 m.series.push([m.real,m.index]);m.series.shift()
 m.gdp=m.real*m.index;m.growth=(m.real/m.series[0][0]-1)*100;m.inflation=(m.index/m.series[0][1]-1)*100
 m.coupon=refinance(m,entry.deficit);m.debt=entry.end
 m.rate=limit(m.rate*.74+.26*(2.25+.68*(m.inflation-2)+.32*(m.growth-1.6)),.25,10)
 m.deficit=entry.deficit*4
 const shift=(key,point,inertia,change)=>m[key]=limit(m[key]+(point-m[key])*inertia+change,4,96)
 shift('skills',50,.06,v('skill'));shift('productivity',50,.055,v('prod'))
 shift('services',54,.097,v('service')+budget*.83);shift('housing',46,.055,v('housing')-.035*(m.rate-3))
 shift('energy',55,.045,v('power'));shift('liberty',80,.04,v('freedom'))
 shift('institutions',67,.045,v('trust')+(s.provisional?-.9:0)+Math.min(0,(m.liberty-65)*.05))
 m.unemployment=limit(m.unemployment+.1*(7.6-m.unemployment)-.17*(growth-1.6)-.008*(old.skills-50)-.25*v('job')*limit((m.unemployment-3)/4,.1,1)+v('unemployment'),2,24)
 m.wageIndex*=Math.pow(1+(.74*old.inflation+.26*price+growth*.48)/100,.25)
 m.incomes=old.incomes.map((val,i)=>[1560,2550,4450,1810,1060,1140][i]*m.wageIndex*(1+([0,1].includes(i)?v('wage')*.012:0))+a.aid[i]*[65,35,60,45,30,65][i])
 m.variation=m.incomes.map((val,i)=>limit((val/old.incomes[i]*old.index/m.index-1)*100,-10,10))
 shift('confidence',52,.12,.75*(growth-1.4)-.45*Math.max(0,m.inflation-4)-Math.max(0,debtPct(m)-100)*.036+(s.provisional?-2:0))
 shift('tension',43,.13,(m.inflation-2)*.75+.48*(m.unemployment-7.5)-v('calm')-m.variation[0]*.43+(52-m.services)*.07)
 shift('approval',52,.18,(48-m.tension)*.14+(m.services-54)*.09+.35*m.variation[0]+(m.growth-1.5)*.65+(s.gov?0:-3))
 if(s.demo)updateDemo(s,v)
 s.regional=s.regional.map(x=>limit(x*.84,-16,16));s.shock={}
 const rec={t:s.t,...entry,lines:a.lines,notes:a.notes,plan:s.plan,gdp:m.gdp,inflation:m.inflation,growth:m.growth,u:m.unemployment,approval:m.approval}
 const delta=rec.deficit-rec.plan,plan=s.forecast||rec
 const drift=[['arbitrage des crédits',rec.adjust-plan.adjust],['dépenses et exécution',rec.spend-plan.spend],['rendement fiscal',plan.tax-rec.tax],['intérêts',rec.interest-plan.interest]]
 rec.explain=Math.abs(delta)<.005?'Le déficit correspond au plan d’ouverture à 0,01 Md C près.':'Écart de déficit · '+drift.filter(([,v])=>Math.abs(v)>.001).map(([k,v])=>k+' '+signed(v,2)+' Md C').join(', ')+'.'
 rec.certain=[
  'Comptes publics · recettes '+fmt(rec.revenue,2)+' Md C, dépenses '+fmt(rec.total,2)+' Md C, dette portée à '+fmt(rec.end,2)+' Md C ('+fmt(debtPct(m))+' % du PIB).',
  'Taux directeur fixé à '+fmt(m.rate,2)+' % ; coupon moyen de la dette '+fmt(old.coupon,2)+' % → '+fmt(m.coupon,2)+' %.',
  ...(a.lines.length?['Exécution législative · '+a.lines.map(l=>policies[l.id].title+(l.building?' (chantier)':'')+' '+signed(l.net,2)+' Md C').slice(0,3).join(', ')+'.']:['Aucune dépense nouvelle issue d’une loi n’a été décaissée ce trimestre.'])
 ]
 rec.interpretations=[
  'Demande et prix · '+(impulse>.1?'les dépenses soutiennent la consommation, avec un risque sur les prix si l’énergie reste tendue.':impulse<-.1?'la retenue budgétaire freine l’activité mais modère l’inflation.':'impulsion budgétaire neutre ; l’inflation reflète surtout les prix antérieurs et les chocs sectoriels.'),
  'Emploi et territoires · '+(growth>1.5?'l’activité soutient les embauches, avec des écarts régionaux selon les bassins industriels.':'la croissance faible pèse sur les recrutements ; les mesures de formation agissent avec délai.'),
  'Opinion et sondages · une variation d’intentions de vote combine conjoncture (prix, emploi), visibilité médiatique, crédibilité des promesses et mobilisation des adversaires : une seule décision explique rarement tout l’écart.'
 ]
 rec.causes=rec.interpretations
 s.accounts.push(rec)
 if(s.accounts.length>80)s.accounts.shift()
 s.last={old,rec}
 return rec
}

// Prévision de l’exercice. Les comptes clôturés restent figés, les mesures temporaires expirent normalement.
function annualPlan(s){
 const year=Math.floor(s.t/4),accounts=s.accounts.filter(a=>Math.floor(a.t/4)===year)
 const known=accounts.length,first=Math.max(s.t,(accounts.at(-1)?.t??(s.t-1))+1)
 const f={...s,m:clone(s.m),regional:s.regional.slice(),shock:clone(s.shock),parties:clone(s.parties),laws:clone(s.laws),pending:clone(s.pending)}
 for(f.t=first;f.t<4*year+4;f.t++){
  const line=processLaws(f,false)
  const rec=book(f.m,f.frame,line.spend+(f.shock.cost||0),line.tax)
  accounts.push(rec);f.shock={}
 }
 const keys=['revenue','primary','interest','total','deficit','adjust','spend','tax']
 const y=Object.fromEntries(keys.map(k=>[k,sum(accounts.map(r=>r[k]))]))
 for(const k of ['sources','uses'])y[k]=accounts[0][k].map((v,j)=>sum(accounts.map(r=>r[k][j])))
 return {...y,known}
}
