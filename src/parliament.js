const choices=['Pour','Contre','Abstention']
const CLAUSE_ELIGIBLE=['usines','former','pme','rail','societes']

function verdict(rule,yes,no,abstain){
 const present=yes+no+abstain
 check([yes,no,abstain].every(x=>int(x,0,100))&&present<=100,'Décompte invalide')
 const needed=rule==='révision'?67:['confiance','censure'].includes(rule)?51:0
 const pass=needed?yes>=needed:present>=51&&yes>no
 return {rule,yes,no,abstain,away:100-present,pass,why:needed?needed+' voix favorables requises':present<51?'Quorum de 51 non atteint':yes===no?'Égalité, texte rejeté':'51 présents (abstentions incluses) et plus de pour que de contre'}
}
function saveVote(s,title,v,ballots,reasons=[],rebels=[]){
 s.votes.unshift({title,t:s.t,...v,ballots,reasons,rebels});s.votes.length=Math.min(60,s.votes.length)
 log(s,title,(v.pass?'Adopté':'Rejeté')+' · '+v.yes+' pour, '+v.no+' contre, '+v.abstain+' abstentions.','vote')
}
function billIssue(s,b,editing=false){
 const p=policies[b.id],actor=s.parties[b.actor]
 if(!Object.hasOwn(policies,b.id)||typeof b.id!=='string'||!p||!actor||!actor.seats)return 'Un siège à l’Assemblée au moins est requis pour déposer un texte.'
 const cl=b.clause??0
 if(!int(b.scale,0,2)||!int(b.fund,0,2)||![0,2].includes(b.extra)||!int(b.wait,0,1)||!int(cl,0,1)||typeof b.repeal!=='boolean')return 'Paramètres incorrects.'
 if(cl&&!CLAUSE_ELIGIBLE.includes(b.id))return 'La clause de maintien de l’emploi s’applique aux mesures industrielles, ferroviaires ou d’entreprises.'
 if(b.fund&&p.cost<=0||b.extra&&(p.once||!p.life))return 'Option incompatible avec ce texte.'
 if(!s.gov&&!p.emergency)return 'Affaires courantes. Seules les mesures d’urgence sont admises.'
 if(!s.gov&&!b.repeal&&(b.scale>1||b.extra||b.fund!==2))return 'Affaires courantes. Redéploiement seul, montant normal au maximum et sans prolongation.'
 if(s.provisional&&!b.repeal&&p.cost>0&&b.fund!==2)return 'Budget provisoire. Seuls les crédits redéployés sont autorisés.'
 if(s.pending.some(x=>x.id===b.id))return 'Le texte attend déjà son entrée en vigueur.'
 if(!editing&&s.queue.some(x=>x.id===b.id||x.actor===b.actor&&!!policies[x.id].revision===!!p.revision))return 'Ce texte ou le créneau du groupe est déjà en attente.'
 const old=s.laws.find(l=>l.id===b.id)
 if(b.repeal&&!old)return 'Cette mesure a déjà expiré.'
 if(!b.repeal&&old&&!old.dur&&old.fund===b.fund&&old.scale===b.scale&&(old.clause||0)===cl)return 'Déjà en vigueur. Changez le financement, la clause ou le montant.'
 if(!b.repeal&&p.conflict&&[...s.laws,...s.pending,...s.queue].some(x=>x.id===p.conflict&&!x.repeal))return 'Abrogez d’abord « '+policies[p.conflict].title+' ».'
 return ''
}
function fileBill(s,b){
 const norm={clause:0,...b}
 const reason=billIssue(s,norm);check(!reason,reason)
 spend(s,norm.actor,1)
 s.queue.push({...norm,t:s.t,ready:s.t+(policies[norm.id].lag>1?1:0)})
 log(s,tag(s,norm.actor)+' dépose un texte',billTitle(norm),'loi')
}
function billTitle(b){
 if(b.kind==='budget')return 'Budget · '+frames[b.frame]
 if(b.kind==='censure')return 'Censure constructive'
 return (b.repeal?'Abrogation · ':'')+policies[b.id].title+(b.clause?' (clause emploi)':'')
}
function utility(s,b,i){
 const p=s.parties[i],[prag,amb,risk,loyal,pat]=p.traits
 if(b.kind==='budget'){
  const loyalist=s.gov&&allies(s.gov).includes(i)
  const termsMap={
   ['Orientation du budget']:p.x[0]*[0,-1,1][b.frame]*2.4,
   ['Pacte de majorité']:loyalist?(b.frame===s.gov.frame?8:1):-3,
   ['Pression de la dette']:b.frame===1?-risk*debtPct(s.m)/180:b.frame===2?risk*.6:1,
   ['Confiance']:((p.trust[b.actor]??50)-50)*.11
  }
  if(p.x[0]<=-3&&b.frame===2)termsMap['Ligne solidaire extrême']=-5
  if(p.x[0]>=3&&b.frame===1)termsMap['Ligne marché extrême']=-5
  if(i===b.actor)termsMap['Dépôt du budget']=12
  // Accords budgétaires réellement négociés ce trimestre (V6)
  const bt=s.v6?.budgetTalk
  if(bt&&bt.t===s.t&&bt.accepted){
   if(bt.strategy==='sunset'&&bt.sunsetFor===i){
    // Abstention négociée contre clause d'expiration (ramène l'utilité dans la zone d'abstention [-0.9, +0.9])
    const raw=sum(Object.values(termsMap))
    if(raw<-1)termsMap['Clause d’expiration négociée']=-raw
   }else if(bt.strategy==='redeploy'&&bt.targetId===i){
    termsMap['Redéploiement d’enveloppe']=4.5
   }else if(bt.strategy==='split'&&bt.targetId===i){
    termsMap['Étalement sur deux exercices']=5.5
   }else if(bt.strategy==='outside'&&bt.outsideAlly===i){
    termsMap['Appui ponctuel négocié']=9.5
   }
  }
  return weigh(termsMap)
 }
 if(b.kind==='censure'){
  const r=termsOfDeal(s,b.o,i)
  const g=s.gov,stay=member(s,i)?(g.broken>=2?-3:loyal):0
  return weigh({'Alternative acceptée':allies(b.o).includes(i)&&r.ok?9:-15,'Coût de la rupture':-stay,'Confiance dans le cabinet':g?(50-(p.trust[g.pm]??50))*.22:0})
 }
 const a=policies[b.id],{net,mult}=terms(s,b),dir=b.repeal?-1:1
 const cost=net/(s.m.gdp/500),promised=s.gov?.pledges.some(c=>c.id===b.id&&c.status!=='tenu')
 const strain=limit((debtPct(s.m)-60)/30,.4,2)
 const factorsVote={
  'Ligne du parti':p.x[a.axis]*a.side*1.38*dir,
  'Priorité du programme':p.goals.includes(a.area)?3.9*dir:0,
  'Intérêt de notre base':a.focus===p.base?2.45*dir:0,
  'Prix sous pression':a.emergency&&s.m.inflation>4?1.9*dir:0,
  'Soutenabilité':-risk*.34*cost*strain*(a.once?.68:1)*(b.extra?1.4:1),
  'Effets différés':a.lag>1?(pat-5)*.49+(s.leg-s.t<=a.lag?-amb*.16:0):0,
  'Coût du prélèvement':b.fund===1?-p.x[0]*1.35*mult:0,
  'Services exposés':b.fund===2?p.x[0]*1.45*mult:0,
  'Ciblage trop étroit':a.emergency&&b.scale===0&&p.x[0]<=-2?-6:0,
  'Protection des libertés':a.risky&&(b.scale===2||(p.x[1]<=-3&&b.scale>=1))?-6*dir:0,
  'Clause emploi':b.clause?(p.x[0]<=0?2.6:-1.1)*dir:0,
  'Pacte de majorité':member(s,i)&&member(s,b.actor)?(promised?loyal*.94*dir:1.55):0,
  'Confiance envers l’auteur':((p.trust[b.actor]??50)-50)*.072,
  'Texte du groupe':b.actor===i?6:0,
  'Disposition au compromis':(prag-5)*.33-.58
 }
 // Effets propres aux positions extrêmes (−3 et +3) sur les textes emblématiques
 if(p.x[3]>=3&&['accord','visas_travail','accueil_etudes'].includes(b.id))factorsVote['Ligne souverainiste extrême']=-4.5*dir
 if(p.x[3]>=3&&['frontieres_controle','reserve'].includes(b.id))factorsVote['Ligne souverainiste extrême']=3.8*dir
 if(p.x[4]<=-3&&['controle','jury','publicite'].includes(b.id))factorsVote['Exigence participative']=3.5*dir
 if(b.deal?.includes(i))factorsVote['Soutien négocié']=loyal+5
 if(b.actor===s.me&&i!==s.me&&s.v4?.pacts?.some(pk=>pk.partyId===i&&!pk.used))factorsVote['Entente discrète']=6
 if(b.actor===s.me&&i!==s.me&&s.v4?.frondes?.some(f=>!f.resolved&&a.zones.includes(f.region)))factorsVote['Fronde régionale']=-3.5
 return weigh(factorsVote)
}
function weigh(termsMap){
 const score=sum(Object.values(termsMap)),choice=score>1?0:score< -1?1:2
 const why=by(Object.entries(termsMap),a=>Math.abs(a[1])).filter(a=>Math.abs(a[1])>.1).slice(0,2).map(([k,v])=>k+(v<0?' (−)':' (+)')).join(' · ')
 return {score,choice,why:why||'Aucun intérêt décisif',terms:termsMap}
}
const rebels=(p,b)=>p.coh<42&&b.kind!=='censure'&&p.seats>=5?Math.floor(p.seats*.13):0
function division(s,b,vote=0,original=null){
 let totals=[0,0,0],ballots=[],reasons=[],splits=[]
 for(const p of s.parties){
  if(p.seats===0){
   ballots.push(2);splits.push(0);reasons.push('Hors Assemblée (0 siège)');continue
  }
  const u=utility(s,b,p.id),d=original?u.score-utility(s,original,p.id).score:0
  const c=p.id===s.me?vote:original?(d>.1?0:d<-.1?1:2):u.choice
  const split=c===0?rebels(p,b):0
  totals[c]+=p.seats-split;totals[2]+=split;ballots.push(c);splits.push(split)
  reasons.push(p.id===s.me?'Votre consigne':original?(d>0?'Le changement améliore le texte.':d<0?'Le changement dégrade le texte.':'Effet neutre pour le groupe.'):u.why)
 }
 const rule=original?'amendement':b.kind||(policies[b.id].revision?'révision':'loi')
 return {...verdict(rule,...totals),ballots,reasons,rebels:splits}
}
function selectAgenda(s){
 const ready=s.queue.filter(b=>b.ready<=s.t&&!billIssue(s,b,true))
 const ranked=(gov,revision=false)=>by(ready.filter(b=>!!policies[b.id].revision===revision&&(revision||member(s,b.actor)===gov)),b=>{
  const p=s.parties[b.actor]
  // Un groupe parlementaire constitué (>= 5 sièges) dispose d'une priorité d'inscription sur les non-inscrits
  const groupBonus=hasGroup(p)?12:0
  return (s.t-b.t)*40+p.seats+groupBonus+(gov&&s.gov?.jobs[policies[b.id].port]===b.actor?18:0)
 })[0]
 return [s.budget,ranked(true),ranked(false),ranked(false,true),s.motion].filter(Boolean)
}
function court(s,b){
 if(b.kind||b.repeal)return ''
 if(billIssue(s,b,true))return 'La compétence ou l’autorisation financière fait défaut.'
 if(policies[b.id].risky&&b.scale===2&&!s.laws.some(l=>l.id==='controle'))return 'Contrôle indépendant obligatoire à cette échelle. Réduisez la portée ou adoptez le droit de contrôle constitutionnel.'
 return ''
}
function agenda(s){
 s.agenda=selectAgenda(s);s.queue=s.queue.filter(b=>!s.agenda.includes(b))
 s.phase='vote';s.amendment=null
 if(!s.agenda.length)finish(s)
}
function proposeAmendment(s,opts){
 const b=s.agenda[0]
 check(s.parties[s.me].seats>0,'Sans siège à l’Assemblée, vous ne pouvez pas déposer d’amendement en séance.')
 check(!b.kind&&!b.read&&!b.amended&&!b.repeal&&!s.amendment,'Amendement irrecevable.')
 const next={...b,...params(opts)};delete next.deal
 check(['scale','extra','fund','wait','clause'].some(k=>(next[k]||0)!==(b[k]||0)),'Modifiez au moins un paramètre.')
 const reason=billIssue(s,next,true);check(!reason,reason)
 s.amendment=next
}
function params(b){return {scale:b.scale,fund:b.fund,wait:b.wait,extra:b.extra,clause:b.clause||0}}
function cast(s,vote){
 check(int(vote,0,2))
 const b=s.agenda[0],change=s.amendment
 const v=division(s,change||b,vote,change?b:null)
 saveVote(s,(change?'Amendement · ':b.read?'Nouvelle lecture · ':'')+billTitle(b),v,v.ballots,v.reasons,v.rebels)
 if(!change){
  s.votes[0].author=b.actor;s.votes[0].code=s.revision;s.votes[0].billId=b.id||b.kind
  if(!b.kind){s.votes[0].amended=!!b.amended;s.votes[0].fund=b.fund;s.votes[0].scale=b.scale;s.votes[0].clause=b.clause||0}
  // Enregistrer l'alignement du joueur entre vote et image perçue
  if(s.parties[s.me].seats>0&&!b.kind){
   const a=policies[b.id]
   if(a&&vote!==2){
    const dir=vote===0?1:-1
    shiftImage(s.parties[s.me],a.axis,a.side*dir*.22)
   }
  }
  for(const p of s.parties){
   if(p.id===b.actor||p.seats===0)continue
   if(v.ballots[p.id]===0&&v.pass)memory(s,b.actor,p.id,1,'Coopération en séance')
   else if(v.ballots[p.id]===1&&b.kind==='budget'&&s.gov&&allies(s.gov).includes(p.id)&&b.frame===s.gov.frame){
    memory(s,b.actor,p.id,-10,'Budget commun refusé')
   }
  }
 }
 s.phase='résultat';s.message='';s.after='next';s.feedback=null
 if(change){
  if(v.pass){delete change.deal;s.agenda[0]=change}
  s.agenda[0].amended=true;s.amendment=null;s.after='vote'
  s.message=v.pass?'La version amendée passe au vote final.':'La version initiale reste en discussion.'
  return
 }
 if(b.kind==='budget'){
  if(typeof ensureV6==='function')ensureV6(s)
  s.provisional=!v.pass
  if(s.v6)s.v6.lastWithdrawnInSession=[]
  if(v.pass){
   s.frame=b.frame;s.budgetYear=Math.floor(s.t/4);s.message='Crédits autorisés pour l’exercice en cours.'
   if(s.v6&&s.v5?.plfEnvelopes)s.v6.enactedEnvelopes=[...s.v5.plfEnvelopes]
   // Activer la clause d'expiration si le budget passe grâce à l'accord d'abstention
   const bt=s.v6?.budgetTalk
   if(bt&&bt.t===s.t&&bt.accepted&&bt.strategy==='sunset'&&bt.sunsetFor>=0){
    s.v6.sunsetClauses.unshift({id:'sun_'+s.t,title:'Crédits « '+frames[b.frame]+' » (clause d’expiration)',partnerId:bt.sunsetFor,enactedT:s.t,dueT:s.t+4,status:'active',note:'Bilan public et renouvellement obligatoires au '+date(s.t+4)+' (accord avec '+tag(s,bt.sunsetFor)+').'})
    if(typeof recordCommitment==='function')recordCommitment(s,{id:'sunset_draft_'+s.t,status:'En application'})
   }
  }else{
   s.message='Trois douzièmes des crédits précédents. Seuls les redéploiements sont permis jusqu’au prochain vote.'
   s.m.approval=limit(s.m.approval-4)
   // Identifier immédiatement et de manière transparente tous les textes devenus irrecevables (séance + file)
   const affected=[...s.agenda.slice(1),...s.queue].filter(a=>!a.kind&&billIssue(s,a,true))
   for(const a of affected){
    const why=billIssue(s,a,true)
    const rec={id:a.id,title:billTitle(a),t:s.t,actor:a.actor,reason:why,bill:clone(a),status:'retire',newT:null}
    if(s.v6&&!s.v6.withdrawnBills.some(w=>w.id===a.id&&w.t===s.t)){
     s.v6.withdrawnBills.unshift(rec);s.v6.withdrawnBills.length=Math.min(20,s.v6.withdrawnBills.length)
    }
    if(s.v6&&a.actor===s.me)s.v6.lastWithdrawnInSession.push(rec)
    log(s,'Texte retiré après rejet du budget',billTitle(a)+' · '+why+' Vous pouvez préparer une version par redéploiement ou le conserver pour le prochain budget.','vote')
   }
   // Retirer de la file ceux du joueur qui sont déjà tracés dans withdrawnBills
   s.queue=s.queue.filter(a=>a.actor!==s.me||!affected.includes(a))
  }
 }else if(b.kind==='censure'){
  if(v.pass){install(s,b.o);s.message='La majorité de remplacement entre en fonction. Le calendrier électoral ne change pas.'}
  else s.message='Le gouvernement reste en place.'
 }else if(v.pass){
  if(s.president===s.me&&!b.read){s.after='signature';s.message='La présidence doit statuer.'}
  else if(court(s,b))s.message='Cour constitutionnelle · '+court(s,b)
  else if(!b.read&&utility(s,b,s.president).score< -6){b.read=true;s.after='vote';s.message='La présidence demande une seconde lecture.'}
  else{
   enact(s,b);s.message='Entrée en vigueur prévue au '+date(terms(s,b).start)+'.'
   if(b.actor===s.me&&s.v4?.pacts)for(const pk of s.v4.pacts)if(!pk.used&&v.ballots[pk.partyId]===0)pk.used=true
   if(b.actor===s.me&&typeof addChronicle==='function')addChronicle(s,'loi','Promulgation : '+billTitle(b),'Adoptée par '+v.yes+' voix contre '+v.no+'.')
  }
 }else s.message='Le texte est écarté et ne produit aucun effet.'
}
function advanceVote(s){
 if(s.after==='next'){
  s.agenda.shift()
  while(s.agenda.length&&!s.agenda[0].kind&&billIssue(s,s.agenda[0],true)){
   const a=s.agenda[0],why=billIssue(s,a,true)
   if(typeof ensureV6==='function'){
    ensureV6(s)
    if(!s.v6.withdrawnBills.some(w=>w.id===a.id&&w.t===s.t)){
     s.v6.withdrawnBills.unshift({id:a.id,title:billTitle(a),t:s.t,actor:a.actor,reason:why,bill:clone(a),status:'retire',newT:null})
     log(s,'Texte retiré',billTitle(a)+' · '+why,'vote')
    }
   }else log(s,'Texte retiré',billTitle(a)+' · '+why,'vote')
   s.agenda.shift()
  }
 }
 if(!s.agenda.length)finish(s)
 else s.phase=s.after==='signature'?'signature':'vote'
}
