function spend(s,i,ap,cost=0){
 const p=s.parties[i]
 check(p&&p.ap>=ap&&ap>=0,'Points d’action insuffisants.')
 check(cost>=0&&p.money>=cost&&p.spent+cost<=6,'Trésorerie ou plafond de campagne insuffisant.')
 p.ap-=ap;p.money=round(p.money-cost);p.spent=round(p.spent+cost)
}
const grants=p=>round(.35+p.seats*.028+p.coh*.005+(p.seats===0?Math.min(.45,(p.supporters||0)/4000):0))
function campaign(s,i,j){
 check(REGION_IDS.includes(j),'Région inconnue.');const p=s.parties[i]
 spend(s,i,1,1.8)
 p.local[j]+=10/(1+p.local[j]/10);p.drive+=1.3/(1+Math.max(0,p.drive)/5)
 p.org=limit((p.org||20)+1.6,8,85)
 log(s,'Réunion de '+p.tag,REGION_DATA[j].name+' · campagne de terrain à 1,8 M C.','parti')
 if(i===s.me)setFeedback(s,'Réunion en '+REGION_DATA[j].name,'Immédiat : implantation locale renforcée (1,8 M C dépensés sur le plafond de 6 M C).','En attente : la progression locale se reflète au prochain sondage régional et dans la dynamique de campagne.','Pays → Régions → '+REGION_DATA[j].name)
}
function recruit(s,i,j){
 check(REGION_IDS.includes(j),'Région inconnue.');const p=s.parties[i]
 spend(s,i,1,.6)
 p.supporters=(p.supporters||800)+550
 p.org=limit((p.org||14)+3.4,8,85)
 p.local[j]+=3.6/(1+p.local[j]/14)
 p.drive+=1.4/(1+Math.max(0,p.drive)/5)
 if(s.terr?.regions?.[j])s.terr.regions[j].anchor=(s.terr.regions[j].anchor||0)+1.2
 log(s,'Antenne locale · '+p.tag,REGION_DATA[j].name+' · recrutement d’adhérents et structuration locale (0,6 M C).','parti')
 if(i===s.me)setFeedback(s,'Recrutement en '+REGION_DATA[j].name,'Immédiat : +550 adhérents, ancrage local renforcé (0,6 M C).','En attente : votre socle organisationnel progresse vers le seuil national de 4 % sans inventer de députés.','Mon parti → Direction & Campagne')
}
function petition(s,i,regionId){
 check(REGION_IDS.includes(regionId),'Région inconnue.');const p=s.parties[i]
 spend(s,i,1,0)
 p.pop=limit(p.pop+1.4,14,92)
 p.org=limit((p.org||14)+1.8,8,85)
 p.local[regionId]+=2.1/(1+p.local[regionId]/12)
 p.drive+=1.6/(1+Math.max(0,p.drive)/5)
 log(s,'Campagne citoyenne · '+p.tag,REGION_DATA[regionId].name+' · pétition publique et interpellation des élus.','parti')
 if(i===s.me)setFeedback(s,'Pétition publique lancée','Immédiat : visibilité et popularité en hausse dans '+REGION_DATA[regionId].name+' (1 PA, 0 M C).','En attente : renforce votre dynamique électorale hors Assemblée.','Mon parti → Sondages')
}
function gather(s,i){
 spend(s,i,1);const p=s.parties[i]
 p.coh=limit(p.coh+8);p.rupture*=.66;p.org=limit((p.org||20)+1.2,8,85)
}
function mediate(s,i,j){
 check(partyIds(s).includes(j)&&i!==j,'Parti cible invalide.');spend(s,i,1)
 const gain=Math.max(2,Math.round((86-(s.parties[j].trust[i]??50))/5.5))
 memory(s,j,i,gain,'Médiation')
 memory(s,i,j,3,'Médiation')
 log(s,'Médiation',tag(s,i)+' et '+tag(s,j)+' rouvrent le dialogue (+'+gain+' pts de confiance).','accord')
 if(i===s.me)setFeedback(s,'Médiation avec '+s.parties[j].name,'Immédiat : leur confiance envers vous progresse de +'+gain+' pts (désormais '+Math.round(s.parties[j].trust[i])+'/100).','En attente : facilite les négociations de textes ou de coalition, sans garantir un soutien automatique.','Mon parti → Relations')
}
function prepare(s){
 for(const p of s.parties){
  const i=p.id
  if(p.controller==='human')continue
  p.plan=p.seats===0?'Préparer l’entrée à l’Assemblée':p.coh<53?'Resserrer les rangs':s.leg-s.t<=3||s.pres-s.t<=2?'Préparer le scrutin':s.m.tension>64?'Négocier la sortie de crise':member(s,i)?'Appliquer le programme':'Défendre sa base'
 }
}
function aiDraft(s,i){
 const p=s.parties[i],gov=member(s,i),pids=partyIds(s),ds=diffSpec(s)
 if(s.queue.some(x=>x.actor===i)||!p.seats||!p.ap)return
 const pool=Object.values(policies).filter(l=>!s.laws.some(b=>b.id===l.id)&&!s.queue.some(b=>b.id===l.id))
 const options=[]
 for(const l of pool){
  const due=s.gov?.pledges.some(c=>c.id===l.id&&c.status!=='tenu')
  if(!p.goals.includes(l.area)&&!(gov&&due)&&!(l.emergency&&s.m.inflation>5))continue
  const scale=p.traits[2]>=7||debtPct(s.m)>94?0:1
  const funding=l.cost>0?s.provisional||!s.gov?2:p.x[0]<0?1:debtPct(s.m)>84?2:0:0
  const clause=CLAUSE_ELIGIBLE.includes(l.id)&&p.x[0]<=-1?1:0
  const b=draft(l.id,i,{scale,fund:funding,clause})
  if(billIssue(s,b))continue
  const u=utility(s,b,i).score
  const vote=pids.filter(j=>j!==s.me&&s.parties[j].seats>0&&utility(s,b,j).choice===0)
  const viable=seats(s,vote)+s.parties[s.me].seats*.45>=50
  const score=u+(gov&&due?13:0)+(gov&&s.gov.jobs[l.port]===i?4:0)+(viable?3:-3)+noise(s,'ai')*ds.aiNoise+(l.emergency&&s.m.inflation>4?2:0)
  if(u>=3)options.push({b,score})
 }
 const best=by(options,a=>a.score)[0]
 if(!best)return
 const b=best.b
 // Un autre groupe peut obtenir une correction de financement ou de clause avant le dépôt.
 const variants=[b,...[0,1,2].filter(f=>f!==b.fund).map(fund=>({...b,fund})).filter(v=>!billIssue(s,v)&&utility(s,v,i).score>3)]
 if(CLAUSE_ELIGIBLE.includes(b.id)&&!b.clause){
  const vc={...b,clause:1}
  if(!billIssue(s,vc)&&utility(s,vc,i).score>2.5)variants.push(vc)
 }
 const support=v=>sum(pids.filter(j=>j!==s.me&&s.parties[j].seats>0&&utility(s,v,j).choice===0).map(j=>s.parties[j].seats))
 const mod=by(variants,support)[0]
 if(mod!==b&&support(mod)>support(b)){
  const turn=pids.find(j=>j!==s.me&&s.parties[j].seats>0&&utility(s,mod,j).choice===0&&utility(s,b,j).choice!==0)
  if(turn!==undefined)log(s,'Concession à '+tag(s,turn),tag(s,i)+' ajuste « '+policies[b.id].title+' »'+(mod.clause&&!b.clause?' en ajoutant une clause de maintien de l’emploi':' sur le financement')+'.','accord')
 }
 fileBill(s,mod)
}
function bots(s){
 const order=by(s.parties.filter(p=>p.controller==='bot').map(p=>p.id),i=>s.parties[i].wait*30+s.parties[i].seats)
 const g=s.gov
 if(g&&(Math.floor(s.t/4)>s.budgetYear||s.provisional)&&!s.budget)s.budget={kind:'budget',frame:g.frame,actor:g.pm}
 for(const i of order){
  const p=s.parties[i]
  if(p.seats===0){
   // Activité réelle des formations hors Assemblée (mêmes 3 PA et 6 M C)
   const home=p.homeRegion??REGION_IDS.find(r=>REGION_DATA[r].stronghold.includes(i))??(i%6)
   if(p.ap&&p.money>=.6&&p.spent<=5.4)recruit(s,i,home)
   if(p.ap&&p.money>=1.8&&p.spent<=4.2&&(s.leg-s.t<=4||random(s,'ai')<.35))campaign(s,i,home)
   if(p.ap)petition(s,i,home)
   p.wait++
   continue
  }
  if(p.coh<56&&p.ap)gather(s,i)
  if(p.ap&&p.money>=1.8&&p.spent<=4.2&&(s.leg-s.t<=4||s.pres-s.t<=3||random(s,'ai')<.32)){
   const j=by(REGION_IDS,k=>(s.poll.regional[k][i]||0)-(p.local[k]||0)+(REGION_DATA[k].stronghold.includes(i)?5:0))[0]
   campaign(s,i,j)
  }
  if(s.t%4===0&&p.ap&&!member(s,i)&&g&&(p.trust[g.pm]??50)<55&&p.seats>=(s.laws.some(l=>l.id==='controle')?5:10))inspect(s,i)
  const slot=s.queue.filter(b=>member(s,b.actor)===member(s,i)).length
  if(slot<(member(s,i)?1:2)&&p.ap&&(g||s.m.inflation>=4)&&(s.t>s.start||!member(s,s.me)&&member(s,i)||member(s,s.me)&&!member(s,i))){
   aiDraft(s,i)
  }
  if(p.ap&&member(s,i)&&i!==g.pm&&(p.trust[g.pm]??50)<50)mediate(s,i,g.pm)
  if(p.ap&&p.coh<70)gather(s,i)
  if(s.queue.some(x=>x.actor===i))p.wait=0;else p.wait++
 }
 if(g&&g.broken>=2&&(g.grace??-1)<s.t&&!s.motion){
  const a=order.find(i=>!member(s,i)&&s.parties[i].ap>0&&s.parties[i].seats>=5)
  if(a!==undefined){
   const o=combinations(s,[a],[g.pm,s.me],a)[0]
   if(o&&endorsement(s,o).ok){spend(s,a,1);s.motion={kind:'censure',actor:a,o};log(s,'Motion de censure',tag(s,a)+' propose une nouvelle majorité.','vote')}
  }
 }
}
function inspect(s,i){
 const p=s.parties[i]
 const minSeats=s.laws.some(l=>l.id==='controle')?5:10
 check(p.seats>=minSeats,'Il faut '+minSeats+' sièges ('+(minSeats===10?'ou 5 avec le droit de contrôle renforcé':'seuil réduit actif')+').')
 check(!p.checked,'Commission déjà réunie ce trimestre.')
 spend(s,i,1);p.checked=true
 const finding=s.accounts.at(-1)?.lines.find(l=>l.net-l.forecast>.1)
 const issue=finding?'Surcoût constaté pour « '+policies[finding.id].title+' ».':s.gov?.broken?'Une échéance de la coalition a été dépassée.':'Aucun dépassement significatif établi.'
 s.m.institutions=limit(s.m.institutions+.7)
 p.cred=limit(p.cred+(finding||s.gov?.broken?2:.5))
 log(s,'Commission de '+p.tag,issue,'parti')
}
function partyUpdate(s){
 const g=s.gov
 if(g){
  for(const c of g.pledges)if(c.status==='ouvert'&&c.due<=s.t)breakDeal(s,c)
  for(const i of allies(g)){
   const p=s.parties[i]
   if(i!==g.pm&&i!==s.me&&g.broken>=2&&(g.grace??-1)<s.t&&(p.trust[g.pm]??50)+p.traits[4]*2+s.m.approval*.18+g.jobs.filter(j=>j===i).length*3<47){
    withdraw(s,i);break
   }
  }
 }
 for(const p of s.parties){
  p.money=round(p.money+grants(p));p.local=p.local.map(x=>x*.82);p.drive*=.8;p.record=p.record.map(x=>x*.82)
  const accountable=member(s,p.id);p.tenure=accountable?p.tenure+1:Math.max(0,p.tenure-3)
  const visibility=accountable?s.gov.jobs.filter(j=>j===p.id).length:0
  p.pop=limit(p.pop+(50-p.pop)*.115+(accountable?(s.m.approval-50)*.048:.08)+visibility*.28+noise(s,'ai')*.85,14,92)
  p.cred=limit(p.cred+(55-p.cred)*.045,15,93)
  p.coh=limit(p.coh+(73-p.coh)*.073-p.rupture*2.35+(p.pop-53)*.065+(accountable?visibility*.45-s.gov.broken:0),12,96)
  p.rupture*=.88
  p.org=limit((p.org||20)+(24-(p.org||20))*.04+(p.seats>0?.2:-.15),6,88)
  if(p.image)p.image=p.image.map((v,k)=>round(v*.88+p.x[k]*.12))
  p.trust=p.trust.map((x,j)=>j===p.id?100:x+(50-x)*.035)
  if(p.controller==='bot'&&s.leg-s.t===4&&!p.promises.length){
   p.promises=p.goals.map(a=>Object.values(policies).find(b=>b.area===a)).filter(Boolean).map(b=>({id:b.id,done:false}))
  }
  if(p.controller==='bot'&&s.leg-s.t===3&&p.ap&&(s.poll.pct[p.id]||0)<p.seats-2){
   const axis=p.x.findIndex((x,k)=>Math.abs(x)>=1&&k!==4)
   if(axis>=0){
    spend(s,p.id,1)
    const old=p.x[axis];p.x[axis]=limit(old+(accountable?-1:1)*Math.sign(old),-3,3)
    if(old!==p.x[axis]){p.coh-=2;p.rupture+=.4;log(s,'Congrès de '+p.tag,'Nouvelle ligne sur l’axe '+axes[axis].join(' / ')+'.','parti')}
   }
  }
 }
}
