import {engine} from '../build.mjs'
import {writeFileSync} from 'node:fs'
const trials=Number(process.argv[2]||100)
const results=new Function('trials',engine+`
const styles=['Soutien ciblé','Investissement progressif','Austérité immédiate','Compromis de coalition','Opposition constructive']
const prefs=[['aide','social','salaires','chomage'],['isoler','former','labo','rail','solaire'],['niches','vacants','fraude','deport'],['hopital','aide','isoler','controle'],['former','publicite','soins','audiences']]
function run(seed,style,count){
 const me=count===80?Math.floor(seed/4)%6:0
 const s=create({me,seed,scenario:seed%3,diff:Math.floor(seed/3)%3,mode:3})
 const go=(type,d=null)=>{execute(s,command(s,type,clone(d)));invariant(s);if(s.revision>count*24)throw Error('boucle')}
 let quarters=0,passed=0,botBills=0,gov=0,crises=0,defeat=0,blocked=0
 const winners=[],scores=[],seen=new Set()
 while(quarters<count){
   if(s.phase==='formation'){
     if(style===4||!s.offer)go('oppose')
     else {
       const o=counter(s,s.offer)
       if(endorsement(s,o).ok){go('negotiate',o);go('invest',0)}
       else if(s.invite&&endorsement(s,s.invite).ok)go('invest',1)
       else go('oppose')
     }
   }else if(s.phase==='action'){
     if(s.gov?.pm===me&&style===4)go('leave')
     if(s.gov?.pm===me&&(s.provisional||s.budgetYear<Math.floor(s.t/4)))go('budget',style===2?2:style===0?1:0)
     if(!s.gov)blocked++
     if(inPower(s))gov++
     const p=s.parties[me]
     const priorities=style===3&&s.gov?[...s.gov.pledges.filter(c=>c.status!=='tenu').map(c=>c.id),...prefs[style]]:prefs[style]
     for(const id of priorities){
       if(!p.ap||s.laws.some(l=>l.id===id))continue
       const b=draft(id,me,{scale:style===2?0:1,fund:policies[id].cost<=0?0:style===2||s.provisional?2:style===3?1:0})
       if(!billIssue(s,b)){go('bill',b);break}
     }
     if(s.crisis){seen.add(s.crisis.id);crises++;if(p.ap)go('answer',style===2?1:0)}
     if(p.ap&&s.leg-s.t<=3&&p.money>=1.8)go('campaign',(s.t+seed)%6)
     if(p.ap&&style===4&&p.seats>=10)go('inspect')
     go('end')
   }else if(s.phase==='vote'){
     const b=s.agenda[0]
     if(!b.kind&&b.actor!==me)botBills++
     const vote=b.actor===me?0:style===2&&!b.kind&&terms(s,b).net>.35?1:utility(s,b,me).choice
     go('cast',vote);if(s.votes[0].pass)passed++
   }else if(s.phase==='duel')go('signal',-1)
   else if(s.phase==='signature')go('sign',2)
   else{
     if(s.phase==='bilan'){
       winners.push(s.result.winner);scores.push(s.result.seats[me]);if(s.result.winner!==me)defeat++
       check(sum(s.result.seats)===100&&s.result.turnout<=100)
     }
     if(s.phase==='bilan'||s.phase==='rapport')quarters++
     go('next')
   }
 }
 return {seed,me,style:styles[style],quarters,gov,blocked,defeat,botBills,passed,crises,winners,scores,ratio:debtPct(s.m),u:s.m.unemployment,inflation:s.m.inflation,services:s.m.services,seen:[...seen]}
}
const long=[],short=[]
for(let j=1;j<=trials;j++)long.push(run(j,j%5,80))
for(let j=1;j<=Math.min(trials,20);j++)for(let st=0;st<5;st++)short.push(run(j,st,16))
const average=a=>Number((sum(a)/a.length).toFixed(2))
const summary={runs:trials,quarters:sum(long.map(a=>a.quarters)),winners:ids.map(i=>[profiles[i].tag,sum(long.map(r=>r.winners.filter(x=>x===i).length))]),events:[...new Set(long.flatMap(r=>r.seen))].length}
for(const k of ['ratio','u','inflation','services','blocked','botBills','passed','crises']){
 const all=long.map(r=>r[k]);summary[k]=[Math.min(...all),average(all),Math.max(...all)].map(x=>+x.toFixed(2))
}
summary.strategies=styles.map(name=>{const x=short.filter(r=>r.style===name);return {name,firstSeats:average(x.map(a=>a.scores[0])),ratio:average(x.map(a=>a.ratio)),u:average(x.map(a=>a.u)),services:average(x.map(a=>a.services))}})
return {summary,long,short}
`)(trials)
console.log(JSON.stringify(results.summary,null,2))
if(trials===100)writeFileSync('tests/simulations.json',JSON.stringify(results,null,2))
