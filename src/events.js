const events=[]
function event(id,title,actor,text,a,fa,b,fb,gate='any',next='',delay=1,meta={}){
 events.push({id,title,actor,text,actions:[[a,fa],[b,fb]],gate,next,delay,region:meta.region??-1,competence:meta.competence||'nationale',step:meta.step||'',historic:meta.historic!==false})
}
event('panier','Le panier de la semaine','Union des salariés','À Val-Royal et dans les métropoles, les prix de première nécessité grignotent les salaires. Les syndicats veulent une réponse avant la fin du trimestre.','Réunir les partenaires',{calm:3,confidence:1},'Publier les marges des enseignes',{trust:1,calm:1},'prices','table',1,{region:0,step:'1/4'})
event('table','Salaires sous tension','Confédération patronale','Les enseignes acceptent de discuter des bas salaires, mais refusent une hausse générale.','Négocier un calendrier',{wage:.6,price:.15},'Cibler les petites entreprises',{job:.4,calm:-1},'any','rue',1,{region:0,step:'2/4'})
event('rue','L’appel à la mobilisation','Union des salariés','Les délégués consultent leur base. Le niveau de tension et les mesures déjà exécutées déterminent la mobilisation.','Ouvrir une médiation',{calm:4},'Garantir un droit de réponse',{trust:2},'any','bilanPrix',1,{region:0,step:'3/4'})
event('bilanPrix','Le test du ticket de caisse','Observatoire des prix','Les associations comparent les derniers revenus réels des ménages modestes avec les prix observés.','Publier les écarts',{trust:1.6},'Accompagner les ménages',{calm:2},'any','',1,{region:0,step:'4/4'})

function risk(s,key){
 const m=s.m
 return ({
  housing:s.t%4===2&&m.housing<65?1.7:0,
  summer:s.t%4===2?2:0,
  school:s.t%4===2&&m.services<65?1.65:0,
  any:1,
  prices:Math.max(0,m.inflation-3),
  plant:Math.max(0,m.unemployment-6),
  care:Math.max(0,59-m.services)/5,
  energy:Math.max(0,60-m.energy)/5,
  probity:Math.max(.15,(85-m.institutions)/14),
  alliance:s.gov?.broken?5:0,
  flood:Math.max(.2,2-m.energy/40),
  strike:Math.max(0,m.tension-54)/4,
  debt:Math.max(0,debtPct(m)-90)/5,
  project:s.laws.some(l=>l.work<policies[l.id].lag)?3:0,
  innovation:m.skills/35,
  trade:m.confidence/45,
  migration:Math.max(.25,(s.demo?.asylumDelayMonths||14-10)/4+(60-m.housing)/22)
 })[key]||0
}

function openCrisis(s){
 s.crisis=null
 const entry=s.follow.find(x=>x.t<=s.t)
 let pick
 if(entry){
  s.follow=s.follow.filter(x=>x!==entry)
  pick=events.find(e=>e.id===entry.id)
  if(pick?.id.startsWith('coal')&&(!s.gov||entry.since!==s.gov.since))pick=null
 }else if(s.t===s.start){
  const startId=s.scenario===-1?(s.randomCtx?.crisisId||'panier'):['panier','coal1','invent'][s.scenario]
  pick=events.find(e=>e.id===startId)
 }else{
  const roots=events.filter(e=>!events.some(a=>a.next===e.id)&&s.t-(s.seen[e.id]??-20)>=9&&risk(s,e.gate))
  const total=sum(roots.map(e=>risk(s,e.gate)))
  if(random(s)<Math.min(.72,.09+total*.022)){
   let r=random(s)*total;pick=roots.find(e=>(r-=risk(s,e.gate))<0)
  }
 }
 if(!pick)return
 s.seen[pick.id]=s.t;s.crisis={id:pick.id,answer:null,extra:'',since:s.gov?.since??-1}
 crisisFacts(s,pick);storyStart(s,pick)
 log(s,pick.title,pick.text+(s.crisis.extra?' '+s.crisis.extra:''),'société')
}
function crisisFacts(s,e){
 const m=s.m,c=s.crisis
 if(e.id==='rue'){
  if(m.tension>57&&s.organisation>=2){s.organisation-=2;m.tension=limit(m.tension+3);c.extra='Les syndicats mobilisent leurs sections locales.'}
  else c.extra='Faute de soutien suffisant, le rassemblement est suspendu.'
 }
 if(e.id==='bilanPrix')c.extra='Revenu réel du dernier trimestre, ménages modestes · '+signed(m.variation[0])+' %.'
}
function respond(s,i,n){
 const c=s.crisis,e=events.find(x=>x.id===c?.id)
 check(e&&c.answer===null&&int(n,0,1),'Dossier déjà traité.')
 spend(s,i,1);c.answer=n
 c.advocacy=!member(s,i)
 if(!c.advocacy)storyResponse(s,c,i)
 let answer=e.actions[n]
 for(const [k,amount] of Object.entries(answer[1])){
  const v=c.advocacy?amount*.35:amount
  if(k==='confidence')s.m.confidence=limit(s.m.confidence+v)
  else s.shock[k]=(s.shock[k]||0)+v
 }
 if(e.region>=0&&s.terr)addRegionHistory(s,e.region,tag(s,i)+' · '+answer[0]+(c.advocacy?' (proposition publique)':'')+'.')
 log(s,tag(s,i)+' · '+e.title,(c.advocacy?'Proposition publique · ':'')+answer[0],'société')
 if(i===s.me){
  setFeedback(s,e.title,'Immédiat : choix « '+answer[0]+' » enregistré'+(c.advocacy?' (influence de pression publique hors gouvernement)':'')+'.',e.next?'En attente : une suite du dossier reviendra dans '+e.delay+' trimestre(s).':'En attente : les effets macroéconomiques s’appliquent à la clôture du trimestre.','Journal → Le Courrier d’Astrée')
 }
}
function closeCrisis(s){
 const c=s.crisis,e=events.find(x=>x.id===c?.id)
 if(!e)return
 if(c.answer===null){
  const pm=s.gov?.pm
  if(pm!==undefined&&pm!==s.me&&s.parties[pm].ap){
   const x=s.parties[pm].x
   respond(s,pm,e.id.startsWith('coal')?0:(x[0]>0||s.m.institutions<50)?1:0)
  }else{s.shock.calm=(s.shock.calm||0)-1.5;log(s,e.title,'Sans réponse, la tension augmente.','société')}
 }
 if((c.answer===null||c.advocacy)&&/\d$/.test(c.id))s.track[c.id.slice(0,-1)]?.push(null)
 if(e.next)s.follow.push({id:e.next,t:s.t+e.delay,since:c.since})
 s.organisation=limit(s.organisation+.25,0,4)
}
