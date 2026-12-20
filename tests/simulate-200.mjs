import {readFileSync as read,writeFileSync as write} from 'node:fs'
import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {engine} from '../build.mjs'

const views=['audio','hemicycle','atlas','press-studio','drama','chronicle','interface','strategy','screens'].map(name=>read('src/'+name+'.js','utf8')).join('\n')

const script=`
function render(){}
const SEEDS=[204826334,4183174079,2770510675,101,202,303,404,505,606,707]
const FORMATS=[0,1,2,3,4] // Initiation, Express, Mandat, Carrière, Percée

let totalRuns=0,totalQuarters=0,failures=0,govFormed=0,budgetsAdopted=0,provisionalTurns=0,perceeEntries=0,perceeTotal=0
const turnTimes=[],byFormat={},byDiff={}
for(const f of FORMATS)byFormat[modes[f]]={runs:0,quarters:0,govFormed:0,avgSeats:0,avgDebt:0,failures:0}
for(const d of DIFF_KEYS)byDiff[d]={runs:0,quarters:0,govFormed:0,avgSeats:0,avgDebt:0,failures:0}

function playOne(cfg,strategy='active',maxQ=20){
 const tStart=performance.now()
 const st=create(cfg)
 const go=(type,d=null)=>{execute(st,command(st,type,clone(d)));invariant(st)}
 let q=0,formedHere=false,adoptedB=0,provQ=0,guard=0
 const capQ=cfg.mode===3?maxQ:40
 while(q<capQ&&guard++<800){
  if(st.phase==='bilan'){
   if(cfg.mode!==3||q>=capQ-1)break
   go('next');q++;continue
  }
  if(st.phase==='formation'){
   if(strategy==='passive'||st.parties[st.me].seats===0){go('oppose')}
   else if(st.offer){
    const o=counter(st,st.offer)
    if(endorsement(st,o).ok){go('negotiate',o);go('invest',0);if(st.gov?.pm===st.me)formedHere=true}
    else if(st.invite&&endorsement(st,st.invite).ok){go('invest',1);if(inPower(st))formedHere=true}
    else go('oppose')
   }else go('oppose')
  }else if(st.phase==='action'){
   if(st.provisional)provQ++
   const p=st.parties[st.me]
   // Défi Cent jours : dérouler les 3 séquences internes
   if(st.v6?.challenge==='cent_jours'&&st.v6.hundredStep<3){
    go('hundredStep',st.v6.hundredStep%3)
    continue
   }
   if(st.gov?.pm===st.me&&(st.provisional||st.budgetYear<Math.floor(st.t/4))){
    const fr=strategy==='rigid'?1:0
    go('budget',fr)
    const cf=detectBudgetConflict(st)
    if(cf&&cf.hasConflict&&cf.mainDissenter&&strategy==='active'){
     try{go('budgetStrategy',{choice:'sunset',targetId:cf.mainDissenter.id})}catch{}
    }
   }
   if(strategy!=='passive'){
    if(p.seats===0){
     if(p.ap&&p.money>=.6)go('recruit',p.homeRegion??0)
     const openPet=st.v6.petitions.find(x=>x.status==='ouverte')
     if(p.ap&&!openPet){
      try{go('petition',{action:'create',cause:PETITION_CAUSES[st.t%PETITION_CAUSES.length].id,region:p.homeRegion??0})}catch{}
     }else if(p.ap&&openPet&&openPet.lastRelayT<st.t&&openPet.relays<2&&p.money>=.3){
      try{go('petition',{action:'relay',id:openPet.id})}catch{}
     }else if(p.ap&&openPet&&openPet.signatures>=1400){
      try{go('petition',{action:'deliver',id:openPet.id})}catch{}
     }
     if(p.ap&&p.money>=1.8)go('campaign',p.homeRegion??0)
    }else{
     const list=st.gov?[...st.gov.pledges.filter(c=>c.status==='ouvert').map(c=>c.id),'hopital','aide','former','isoler']:['hopital','former','niches','rail']
     for(const id of list){
      if(!p.ap||st.laws.some(l=>l.id===id))continue
      const b=draft(id,st.me,{scale:1,fund:policies[id].cost<=0?0:st.provisional?2:1})
      if(!billIssue(st,b)){go('bill',b);break}
     }
    }
    if(st.terr?.breval?.stage>=1&&!st.terr.breval.resolved&&st.terr.breval.stance===null&&p.ap){
     try{go('breval',strategy==='rigid'?3:1)}catch{}
    }
    if(st.crisis&&st.crisis.answer===null&&p.ap){
     try{go('answer',strategy==='rigid'?1:0)}catch{}
    }
   }
   const tQ=performance.now()
   go('end')
   turnTimes.push(performance.now()-tQ)
  }else if(st.phase==='vote'){
   const b=st.agenda[0]
   const vote=st.parties[st.me].seats===0?2:b.actor===st.me?0:utility(st,b,st.me).choice
   go('cast',vote)
   if(b.kind==='budget'&&st.votes[0]?.pass)adoptedB++
  }else if(st.phase==='duel')go('signal',-1)
  else if(st.phase==='signature')go('sign',2)
  else{
   if(st.phase==='rapport')q++
   go('next')
  }
 }
 invariant(st)
 return {
  ok:true,quarters:q+(st.phase==='bilan'?1:0),phase:st.phase,
  seats:st.parties[st.me].seats,debt:debtPct(st.m),unemp:st.m.unemployment,infl:st.m.inflation,
  formedHere,adoptedB,provQ,ms:performance.now()-tStart
 }
}

// 1. Grille complète : 10 graines × 5 formats × 4 difficultés = 200 parties complètes
for(const seed of SEEDS){
 for(const mode of FORMATS){
  for(const diff of DIFF_KEYS){
   totalRuns++
   const founder=mode===4
   const me=founder?0:(seed+mode)%9
   const cfg={scenario:mode===0?0:-1,mode,diff,me,seed,founder,homeRegion:seed%6}
   try{
    const res=playOne(cfg,'active',16)
    totalQuarters+=res.quarters
    if(res.formedHere)govFormed++
    budgetsAdopted+=res.adoptedB
    provisionalTurns+=res.provQ
    if(founder){perceeTotal++;if(res.seats>0)perceeEntries++}
    const fm=byFormat[modes[mode]];fm.runs++;fm.quarters+=res.quarters;fm.govFormed+=res.formedHere?1:0;fm.avgSeats+=res.seats;fm.avgDebt+=res.debt
    const dm=byDiff[diff];dm.runs++;dm.quarters+=res.quarters;dm.govFormed+=res.formedHere?1:0;dm.avgSeats+=res.seats;dm.avgDebt+=res.debt
   }catch(err){
    failures++
    byFormat[modes[mode]].failures++
    byDiff[diff].failures++
    console.error('FAIL',seed,mode,diff,err.message)
   }
  }
 }
}
for(const k of Object.keys(byFormat)){const x=byFormat[k];x.avgSeats=+(x.avgSeats/Math.max(1,x.runs)).toFixed(1);x.avgDebt=+(x.avgDebt/Math.max(1,x.runs)).toFixed(1)}
for(const k of Object.keys(byDiff)){const x=byDiff[k];x.avgSeats=+(x.avgSeats/Math.max(1,x.runs)).toFixed(1);x.avgDebt=+(x.avgDebt/Math.max(1,x.runs)).toFixed(1)}

// 2. Défis facultatifs (3 défis × 4 graines = 12 parties) + Paysage élargi 11 partis (8 parties)
let challengePass=0,expandedPass=0
for(const ch of ['voix_decisive','cent_jours','bassin_assemblee']){
 for(const sd of [1001,2002,3003,4004]){
  const cfg={scenario:-1,mode:ch==='bassin_assemblee'?4:2,diff:'standard',me:0,seed:sd,founder:ch==='bassin_assemblee',homeRegion:1,challenge:ch}
  const r=playOne(cfg,'active',12)
  if(r.ok)challengePass++
 }
}
for(const sd of [111,222,333,444,555,666,777,888]){
 const r=playOne({scenario:-1,mode:2,diff:'standard',me:sd%9,seed:sd,expandedLandscape:true},'active',16)
 if(r.ok)expandedPass++
}

// 3. Comparaison de stratégies sur mêmes départs (5 graines × 3 stratégies : passive vs active vs rigid)
const stratCmp={passive:{seats:0,gov:0,debt:0},active:{seats:0,gov:0,debt:0},rigid:{seats:0,gov:0,debt:0}}
const cmpSeeds=[204826334,2770510675,101,202,303]
for(const sd of cmpSeeds){
 for(const stName of ['passive','active','rigid']){
  const r=playOne({scenario:-1,mode:2,diff:'standard',me:0,seed:sd},stName,16)
  stratCmp[stName].seats+=r.seats;stratCmp[stName].gov+=r.formedHere?1:0;stratCmp[stName].debt+=r.debt
 }
}
for(const k of Object.keys(stratCmp)){
 stratCmp[k].seats=+(stratCmp[k].seats/cmpSeeds.length).toFixed(1)
 stratCmp[k].debt=+(stratCmp[k].debt/cmpSeeds.length).toFixed(1)
}

// 4. Mesures de temps réels (recherche, rendu, clôture)
const searchTimes=[]
for(let i=0;i<50;i++){
 const t0=performance.now()
 searchPoliciesRanked('Bréval')
 searchPoliciesRanked('Bréval acier')
 searchPoliciesRanked('hopital')
 searchTimes.push((performance.now()-t0)/3)
}
const renderTimes=[]
s=create({scenario:-1,mode:2,diff:'standard',me:0,seed:204826334})
for(const [pName,sIdx] of [['bureau',0],['country',0],['pouvoir',1],['medias',0],['carriere',5]]){
 page=pName;sub=sIdx
 const t0=performance.now()
 layout()
 renderTimes.push(performance.now()-t0)
}
const avg=a=>+(a.reduce((x,y)=>x+y,0)/Math.max(1,a.length)).toFixed(2)
const max=a=>+Math.max(...a).toFixed(2)

const report={
 totalRuns,totalQuarters,failures,govFormed,budgetsAdopted,provisionalTurns,
 perceeEntryRate:perceeEntries+'/'+perceeTotal,
 challenges:challengePass+'/12',
 expanded11Parties:expandedPass+'/8',
 byFormat,byDiff,stratCmp,
 timingsMs:{
  searchAvg:avg(searchTimes),searchMax:max(searchTimes),
  renderAvg:avg(renderTimes),renderMax:max(renderTimes),
  turnAvg:avg(turnTimes),turnMax:max(turnTimes)
 }
}
console.log(JSON.stringify(report,null,2))
assert.equal(failures,0,'Toutes les 200 parties doivent terminer sans erreur ni blocage')
assert.equal(challengePass,12,'Les 12 parties Défis doivent passer')
assert.equal(expandedPass,8,'Les 8 parties Paysage élargi 11 partis doivent passer')
assert(report.timingsMs.searchMax<150,'Recherche doit rester < 150 ms')
`

new Function('assert','performance','document',engine+'\n'+views+'\n'+script)(assert,performance,{querySelector(){return null}})
