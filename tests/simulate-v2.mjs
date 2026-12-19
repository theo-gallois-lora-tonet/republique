import {engine} from '../build.mjs'
import {writeFileSync} from 'node:fs'

const trials=Number(process.argv[2]||100)
const results=new Function('trials',engine+`
const styles=['Soutien ciblé','Investissement progressif','Austérité immédiate','Compromis de coalition','Opposition constructive']
const prefs=[['aide','social','salaires','chomage'],['isoler','former','labo','rail','solaire'],['niches','vacants','fraude','deport'],['hopital','aide','isoler','controle'],['former','publicite','soins','audiences']]

function run(seed,style,count,override={}){
 const me=override.me??(count===80?(seed%9):0)
 const diff=override.diff??DIFF_KEYS[Math.floor(seed/3)%4]
 const scenario=override.scenario??(count===80?(seed%4===0?seed%3:-1):0)
 const s=create({me,seed,scenario,diff,mode:3})
 const go=(type,d=null)=>{execute(s,command(s,type,clone(d)));invariant(s);if(s.revision>count*28)throw Error('boucle')}
 let quarters=0,passed=0,botBills=0,gov=0,crises=0,blocked=0,zeroQ=0,coalChanges=0,lastGovSince=-1
 const winners=[],scores=[],seen=new Set(),regCrises=[0,0,0,0,0,0]
 while(quarters<count){
  if(s.phase==='formation'){
   if(style===4||!s.offer)go('oppose')
   else{
    const o=counter(s,s.offer)
    if(endorsement(s,o).ok){go('negotiate',o);go('invest',0)}
    else if(s.invite&&endorsement(s,s.invite).ok)go('invest',1)
    else go('oppose')
   }
  }else if(s.phase==='action'){
   if(s.gov&&s.gov.since!==lastGovSince){coalChanges++;lastGovSince=s.gov.since}
   if(s.gov?.pm===me&&style===4)go('leave')
   if(s.gov?.pm===me&&(s.provisional||s.budgetYear<Math.floor(s.t/4)))go('budget',style===2?2:style===0?1:0)
   if(!s.gov)blocked++
   if(inPower(s))gov++
   const p=s.parties[me]
   if(p.seats===0){
    zeroQ++
    if(p.ap&&p.money>=.6)go('recruit',p.homeRegion??0)
    if(p.ap)go('petition',p.homeRegion??0)
   }else{
    const priorities=style===3&&s.gov?[...s.gov.pledges.filter(c=>c.status!=='tenu').map(c=>c.id),...prefs[style]]:prefs[style]
    for(const id of priorities){
     if(!p.ap||s.laws.some(l=>l.id===id))continue
     const b=draft(id,me,{scale:style===2?0:1,fund:policies[id].cost<=0?0:style===2||s.provisional?2:style===3?1:0})
     if(!billIssue(s,b)){go('bill',b);break}
    }
   }
   if(s.crisis){
    seen.add(s.crisis.id);crises++
    const ev=events.find(e=>e.id===s.crisis.id)
    if(ev&&ev.region>=0)regCrises[ev.region]++
    if(p.ap&&s.crisis.answer===null)go('answer',style===2?1:0)
   }
   if(p.ap&&s.leg-s.t<=3&&p.money>=1.8)go('campaign',(s.t+seed)%6)
   if(p.ap&&style===4&&p.seats>=10&&!p.checked)go('inspect')
   go('end')
  }else if(s.phase==='vote'){
   const b=s.agenda[0]
   if(!b.kind&&b.actor!==me)botBills++
   const vote=s.parties[me].seats===0?2:b.actor===me?0:style===2&&!b.kind&&terms(s,b).net>.35?1:utility(s,b,me).choice
   go('cast',vote);if(s.votes[0].pass)passed++
  }else if(s.phase==='duel')go('signal',-1)
  else if(s.phase==='signature')go('sign',2)
  else{
   if(s.phase==='bilan'){
    winners.push(s.result.winner);scores.push(s.result.seats[me])
    check(sum(s.result.seats)===100&&s.result.turnout<=100)
   }
   if(s.phase==='bilan'||s.phase==='rapport')quarters++
   go('next')
  }
 }
 return {seed,me,diff,style:styles[style],quarters,gov,blocked,zeroQ,coalChanges,botBills,passed,crises,winners,scores,
  finalSeats:s.parties.map(p=>p.seats),regCrises,
  ratio:debtPct(s.m),u:s.m.unemployment,inflation:s.m.inflation,services:s.m.services,seen:[...seen]}
}

const long=[],short=[],diffCmp=[]
for(let j=1;j<=trials;j++)long.push(run(j,j%5,80))
const cmpCount=Math.min(trials,20)
for(let j=1;j<=cmpCount;j++)for(let st=0;st<5;st++)short.push(run(j,st,16,{me:0,scenario:0,diff:'standard'}))
for(let j=1;j<=cmpCount;j++)for(const dk of DIFF_KEYS)diffCmp.push(run(j,3,16,{me:0,scenario:0,diff:dk}))

// Viabilité des partis à 0 siège (Percée) : actif vs passif sur 12 graines
let perceeActive=0,perceePassive=0
for(let j=1;j<=12;j++){
 for(const active of [true,false]){
  const s=create({mode:4,seed:j*29+7,diff:'standard',homeRegion:j%6})
  while(s.phase!=='bilan'){
   if(s.phase==='action'){
    const p=s.parties[s.me]
    if(active){
     if(p.ap&&p.money>=.6)execute(s,command(s,'recruit',p.homeRegion))
     if(p.ap&&p.money>=1.8)execute(s,command(s,'campaign',p.homeRegion))
     if(p.ap)execute(s,command(s,'petition',p.homeRegion))
     if(!p.postedAgora)execute(s,command(s,'agora',{themeIdx:s.t%4,angleIdx:0}))
    }
    execute(s,command(s,'end'))
   }else if(s.phase==='vote')execute(s,command(s,'cast',2))
   else if(s.phase==='duel')execute(s,command(s,'signal',-1))
   else if(s.phase==='signature')execute(s,command(s,'sign',2))
   else if(s.phase==='formation')execute(s,command(s,'oppose'))
   else execute(s,command(s,'next'))
  }
  if(active&&s.parties[s.me].seats>0)perceeActive++
  if(!active&&s.parties[s.me].seats>0)perceePassive++
 }
}

const average=a=>Number((sum(a)/Math.max(1,a.length)).toFixed(2))
const summary={
 runs:trials,quarters:sum(long.map(a=>a.quarters)),
 elections:sum(long.map(a=>a.winners.length)),
 winners:profiles.map((p,i)=>[p.tag,sum(long.map(r=>r.winners.filter(x=>x===i).length))]),
 avgFinalSeats:profiles.map((p,i)=>[p.tag,average(long.map(r=>r.finalSeats[i]))]),
 eventsSeen:[...new Set(long.flatMap(r=>r.seen))].length,
 regionalCrisesAvg:REGION_DATA.map((r,j)=>[r.short,average(long.map(x=>x.regCrises[j]))]),
 percee:{activeEntry:perceeActive+'/12',passiveEntry:perceePassive+'/12'}
}
for(const k of ['ratio','u','inflation','services','blocked','coalChanges','botBills','passed','crises']){
 const all=long.map(r=>r[k]);summary[k]=[Math.min(...all),average(all),Math.max(...all)].map(x=>+x.toFixed(2))
}
summary.strategies=styles.map(name=>{
 const x=short.filter(r=>r.style===name)
 return {name,firstSeats:average(x.map(a=>a.scores[0])),ratio:average(x.map(a=>a.ratio)),u:average(x.map(a=>a.u)),services:average(x.map(a=>a.services))}
})
summary.difficulties=DIFF_KEYS.map(dk=>{
 const x=diffCmp.filter(r=>r.diff===dk)
 return {diff:dk,govQuarters:average(x.map(a=>a.gov)),firstSeats:average(x.map(a=>a.scores[0])),inflation:average(x.map(a=>a.inflation)),u:average(x.map(a=>a.u)),ratio:average(x.map(a=>a.ratio))}
})
return {summary,long,short,diffCmp}
`)(trials)

console.log(JSON.stringify(results.summary,null,2))
if(trials>=100){
 writeFileSync('tests/synthese-v2.json',JSON.stringify(results.summary,null,2))
 writeFileSync('tests/simulations-v2.json',JSON.stringify({summary:results.summary,long:results.long},null,2))
}
