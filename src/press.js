function initPress(){
 return {
  inbox:[],    // Sollicitations facultatives du trimestre (interviews, questions surprises, meetings, conférences)
  deferred:[], // Sollicitations différées pour le trimestre suivant
  agora:[],    // Fil fictif et local « L'Agora » (publications du joueur et réactions des partis)
  pledges:[],  // Promesses publiques datées (vérifiées par les journalistes)
  lastTopics:{} // Compteur d'usure des thèmes
 }
}

function shiftImage(p,axis,delta){
 if(!p.image)p.image=[...p.x]
 if(axis>=0&&axis<5)p.image[axis]=round(limit(p.image[axis]+delta,-3,3))
}

function recordPressPledge(s,topic,label){
 if(!s.press)s.press=initPress()
 if(!s.press.pledges.some(x=>x.topic===topic&&x.actor===s.me&&s.t-x.t<=6)){
  s.press.pledges.unshift({t:s.t,actor:s.me,topic,label})
  s.press.pledges.length=Math.min(20,s.press.pledges.length)
 }
 if(typeof recordCommitment==='function')recordCommitment(s,{id:'press_'+topic+'_'+s.t,source:'Déclaration presse',kind:'moyen',dueT:s.t+4,label,quote:label,status:'Promis'})
}

function addAgoraPost(s,actorId,topic,text,tone='neutre',reactions=[]){
 if(!s.press)s.press=initPress()
 const p=s.parties[actorId]
 s.press.agora.unshift({
  id:'ag_'+s.t+'_'+s.press.agora.length,
  t:s.t,actor:actorId,tag:p.tag,name:p.name,color:p.color,
  topic,text,tone,reactions
 })
 s.press.agora.length=Math.min(40,s.press.agora.length)
}

function openPressQuarter(s){
 if(!s.press)s.press=initPress()
 // Récupérer les sollicitations différées encore pertinentes
 const carried=s.press.deferred.filter(x=>s.t-x.createdAt<=2).map(x=>({...x,deferred:false,canDefer:false}))
 s.press.deferred=[]
 const items=[...carried]
 const me=s.parties[s.me],g=s.gov

 // 1. Interview Bréval si le dossier est ouvert — citation conditionnelle exacte de la promesse !
 const br=s.terr?.breval
 if(br&&br.stage>=1&&!br.resolved&&!items.some(x=>x.topic==='breval')&&s.t-(s.seen['press_breval']??-10)>=2){
  s.seen['press_breval']=s.t
  const promised=hasBrevalPromise(s)||br.stance===1
  const defendedOrder=br.stance===1
  const prompt=defendedOrder
   ?'« Vous avez défendu une commande pour Bréval. Combien d’emplois sont aujourd’hui garantis par écrit auprès de FerroNord ? »'
   :promised
   ?'« Vous aviez promis de protéger les emplois à Bréval. Quelle garantie écrite avez-vous obtenue auprès de FerroNord ? »'
   :'« FerroNord envisage de fermer deux lignes à Bréval (1 450 emplois menacés). Quelle réponse défendez-vous face aux salariés du Nord ? »'
  const brevalOpts=[
   {label:'Exiger une clause de maintien de l’emploi avant toute aide',axis:0,dir:-1,cred:2,pop:1,local:1,pledge:'Protéger les emplois des aciéries de Bréval par clause écrite',
    quote:'« Aucun crédit public ne doit partir sans clause écrite de maintien des lignes à Bréval. »',reply:'Les syndicats saluent la fermeté ; les libéraux pointent un risque de blocage industriel.'},
   ...(promised?[{label:'Répondre franchement : « Aucun à ce stade »',axis:4,dir:-1,cred:3,pop:0,local:1,
    quote:'« Aucun emploi n’est garanti par écrit à ce stade : tout dépend du vote parlementaire et de la signature de FerroNord. »',reply:'Votre franchise évite toute contradiction ultérieure et renforce votre crédibilité.'}]:[]),
   {label:'Défendre la compétitivité et une reconversion vers de nouveaux métiers',axis:0,dir:1,cred:1,pop:0,local:1,
    quote:'« Nous ne pouvons pas subventionner à perte : la priorité, c’est la formation et la reconversion durable. »',reply:'La Chambre du Nord note votre réalisme ; l’opposition de gauche critique un abandon des hauts-fourneaux.'},
   {label:'Esquiver et renvoyer au calendrier des discussions',dodge:true,axis:4,dir:1,cred:-2,pop:-1,
    quote:'« Les discussions techniques sont en cours, il est trop tôt pour commenter les chiffres. »',
    followup:{
     prompt:'Relance d’Élodie Chassagne : « Les 1 450 salariés de Bréval attendent une position claire ce trimestre. Y a-t-il oui ou non des emplois garantis ? »',
     options:[
      {label:'Clarifier : nous défendrons des garanties écrites devant l’Assemblée',axis:0,dir:-1,cred:1,pop:0,pledge:'Défendre une clause écrite sur les emplois de Bréval',quote:'« Oui, nous défendrons des garanties écrites conditionnant toute commande publique. »'},
      {label:'Reconnaître qu’aucun emploi n’est encore garanti par écrit',axis:4,dir:-1,cred:2,pop:0,quote:'« Non, aucun poste n’est encore garanti par écrit tant que l’entreprise et le Parlement n’ont pas tranché. »'}
     ]
    }}
  ]
  items.push({
   id:'itw_breval_'+s.t,kind:'interview',media:'Le Courrier d’Astrée',topic:'breval',createdAt:s.t,
   title:promised?'Relance sur Bréval · Combien d’emplois garantis ?':'Interview · L’avenir des aciéries de Bréval',
   context:'Bassin du Nord · FerroNord SA · '+date(s.t),
   prompt,promised,canDefer:true,status:'open',apCost:0,
   options:brevalOpts
  })
 }

 // 2. Question surprise liée à un événement réel (promesse en retard, vote récent, inflation, migration ou dossier local)
 const recentVote=s.votes.find(v=>v.t===s.t-1&&v.author!==undefined)
 const brokenPledge=g?.pledges.find(q=>q.status==='rompu')
 if(brokenPledge&&s.t-(s.seen['press_broken']??-10)>=3){
  s.seen['press_broken']=s.t
  const lawTitle=policies[brokenPledge.id].title
  items.push({
   id:'qs_broken_'+s.t,kind:'question',media:'Radio Astrée · Matinale',topic:'coalition',createdAt:s.t,
   title:'Question surprise · Engagement de coalition en retard',
   context:'Accord de majorité · « '+lawTitle+' » n’a pas été voté à temps',
   prompt:inPower(s)?'« L’échéance sur « '+lawTitle+' » est dépassée. Pourquoi vos partenaires et les électeurs devraient-ils encore croire à votre calendrier ? »':'« La majorité a manqué son engagement sur « '+lawTitle+' ». Quelle alternative proposez-vous ? »',
   canDefer:false,status:'open',apCost:0,
   options:[
    {label:'Reconnaître le retard et proposer une nouvelle date vérifiable',axis:4,dir:-1,cred:2,pop:0,quote:'« Le retard est réel ; nous devons la transparence et un vote dès la prochaine session. »',reply:'Votre franchise limite la perte de crédibilité.'},
    {label:'Mettre en avant la contrainte budgétaire et la dette ('+fmt(debtPct(s.m))+' %)',axis:0,dir:1,cred:1,pop:-1,quote:'« Gouverner, c’est aussi tenir les comptes : nous ne voterons pas un texte non financé. »',reply:'Les partenaires gestionnaires apprécient, les soutiens sociaux grondent.'},
    {label:'Esquiver la question et attaquer le bilan des adversaires',dodge:true,axis:4,dir:1,cred:-2,pop:-1,quote:'« Ceux qui nous donnent des leçons n’avaient rien fait non plus. »',
     followup:{
      prompt:'Relance : « Cela ne répond pas sur « '+lawTitle+' » : le texte sera-t-il inscrit oui ou non ? »',
      options:[
       {label:'S’engager clairement à porter le débat en séance',axis:4,dir:-1,cred:1,pop:1,quote:'« Le débat aura lieu devant l’Assemblée, chacun prendra ses responsabilités. »'},
       {label:'Assumer que les priorités ont évolué avec la conjoncture',axis:0,dir:1,cred:0,pop:-1,quote:'« La situation économique impose de réordonner nos priorités. »'}
      ]
     }}
   ]
  })
 }else if(recentVote&&s.t-(s.seen['press_vote_'+recentVote.t]??-10)>=2&&(recentVote.author===s.me||random(s,'world')<.55)){
  s.seen['press_vote_'+recentVote.t]=s.t
  const isAuthor=recentVote.author===s.me
  const myBallot=recentVote.ballots?.[s.me]
  const myStance=myBallot===0?'pour':myBallot===1?'contre':'abstention'
  if(isAuthor&&recentVote.pass&&(recentVote.billId==='tva'||recentVote.amended)){
   const isTva=recentVote.billId==='tva'
   items.push({
    id:'qs_vote_'+s.t,kind:'interview',media:'Le Courrier d’Astrée',topic:'vote',createdAt:s.t,
    title:'Élodie Chassagne · Suite à l’adoption de « '+recentVote.title+' »',
    context:date(recentVote.t)+' · Vous êtes l’auteur du texte ('+recentVote.yes+' pour, '+recentVote.no+' contre'+(recentVote.abstain?', '+recentVote.abstain+' abst.':'')+') · '+getPlayerTitle(s),
    prompt:isTva
     ?'« Vous avez fait adopter la baisse de TVA en changeant son financement. Si les enseignes gardent la différence, comment les familles s’en apercevront-elles ? »'
     :'« Vous avez fait adopter « '+recentVote.title+' » après amendement en séance. Comment les ménages vérifieront-ils que l’effet arrive concrètement sur le terrain ? »',
    canDefer:true,status:'open',apCost:0,
    options:[
     {label:'« Nous publierons le prix d’un panier comparable dans chaque région. »',axis:4,dir:-1,cred:2,pop:1,
      pledge:inPower(s)?'Publier un relevé comparatif des prix par région':'Demander au gouvernement un relevé comparatif des prix par région',
      quote:'« Nous publierons le prix d’un panier comparable dans chaque région pour vérifier la répercussion. »',
      reply:'Engagement concret de suivi inscrit au registre ; la presse suivra le calendrier des relevés.'},
     {label:'« J’ai accepté cette contribution pour obtenir une majorité. »',axis:0,dir:0,cred:2,pop:0,
      quote:'« J’ai accepté ce changement de financement pour réunir une majorité large sur un texte utile aux familles. »',
      reply:'Votre franchise rassure vos partenaires de vote, mais inquiète une partie de votre aile la plus fiscale.'},
     {label:'« Si la baisse n’arrive pas en rayon, je proposerai une aide ciblée. »',axis:0,dir:-1,cred:1,pop:1,
      pledge:'Proposer une aide ciblée conditionnelle si les prix ne baissent pas',
      quote:'« Si la baisse n’arrive pas en rayon après les premiers relevés, je proposerai une aide ciblée (sans dépense automatique). »',
      reply:'Une alternative conditionnelle est inscrite dans votre registre d’engagements.'},
     {label:'« Il est trop tôt pour conclure. Je reviendrai après les premiers relevés. »',dodge:true,axis:4,dir:0,cred:0,pop:0,
      quote:'« Il est trop tôt pour conclure avant l’entrée en vigueur. Je reviendrai devant vous après les premiers relevés. »',
      followup:{
       prompt:'Relance d’Élodie Chassagne : « Vous acceptez de revenir au trimestre prochain dès la publication des premiers chiffres ? »',
       options:[
        {label:'« Oui, je reviendrai commenter les chiffres dès leur publication. »',axis:4,dir:-1,cred:2,pop:0,quote:'« Oui, je reviendrai commenter les premiers relevés en toute transparence. »'},
        {label:'« Nous jugerons sur deux trimestres complets, pas sur un instantané. »',axis:4,dir:1,cred:1,pop:-1,quote:'« Une réforme fiscale se mesure sur deux trimestres complets, pas sur un sondage à chaud. »'}
       ]
      }}
    ]
   })
  }else{
   items.push({
    id:'qs_vote_'+s.t,kind:'question',media:'Sortie de l’hémicycle',topic:'vote',createdAt:s.t,
    title:'Micro tendu · Suite au scrutin « '+recentVote.title+' »',
    context:date(recentVote.t)+' · '+(recentVote.pass?'Adopté':'Rejeté')+' ('+recentVote.yes+' pour, '+recentVote.no+' contre) · '+getPlayerTitle(s),
    prompt:isAuthor
     ?'« Vous étiez l’auteur de « '+recentVote.title+' » ('+(recentVote.pass?'adopté':'rejeté')+'). Quelle suite donnez-vous maintenant à ce vote ? »'
     :'« Votre formation a voté « '+myStance+' » sur « '+recentVote.title+' ». Assumez-vous les conséquences de ce scrutin devant les électeurs ? »',
    canDefer:false,status:'open',apCost:0,
    options:[
     {label:'Expliquer votre position avec les chiffres du dossier',axis:4,dir:-1,cred:2,pop:1,quote:'« Notre choix répond aux faits économiques et à notre ligne : nous l’assumons pleinement. »',reply:'Une explication claire consolide votre crédibilité.'},
     {label:'Tendre la main pour un compromis sur les prochains textes',axis:0,dir:0,cred:1,pop:1,quote:'« Au-delà de ce scrutin, la porte reste ouverte pour construire des majorités utiles. »',reply:'Les formations modérées accueillent favorablement le ton.'},
     {label:'Durcir le ton et contester la stratégie adverse',axis:1,dir:1,cred:-1,pop:2,quote:'« Ce scrutin montre clairement qui défend les citoyens et qui cède aux calculs d’appareil. »',reply:'Votre socle militant se mobilise, les partenaires potentiels se crispent.'}
    ]
   })
  }
 }

 // 3. Invitation meeting / débat ou conférence de presse (en période calme ou pré-électorale)
 const preElec=s.leg-s.t<=4||s.pres-s.t<=3
 if((preElec||me.seats===0||random(s,'world')<.35)&&items.length<2){
  const targetReg=me.seats===0?(me.homeRegion??0):Math.floor(random(s,'world')*6)
  const city=REGION_DATA[targetReg].cities[0].name
  items.push({
   id:'inv_meet_'+s.t,kind:preElec?'conference':'meeting',media:'Invitation locale · '+city,topic:'terrain_'+targetReg,createdAt:s.t,
   title:(preElec?'Conférence de presse':'Débat public')+' à '+city,
   context:REGION_DATA[targetReg].name+' · '+REGION_DATA[targetReg].summary,
   prompt:'Des associations locales et médias régionaux de '+city+' vous invitent à présenter vos propositions sur '+REGION_DATA[targetReg].summary.toLowerCase()+'.',
   canDefer:true,status:'open',apCost:0,region:targetReg,
   options:[
    {label:'Défendre un investissement public local ciblé',axis:0,dir:-1,cred:1,pop:1,local:targetReg,quote:'« '+REGION_DATA[targetReg].name+' a besoin d’investissements concrets et d’engagements vérifiables. »',reply:'Écho favorable dans la presse locale de '+city+'.'},
    {label:'Mettre l’accent sur les PME, les maires et la sobriété budgétaire',axis:0,dir:1,cred:1,pop:1,local:targetReg,quote:'« Faisons confiance aux entrepreneurs et aux élus locaux de '+city+' sans alourdir la dette. »',reply:'Les représentants économiques locaux apprécient votre pragmatisme.'},
    {label:'Insister sur la transition écologique et la participation citoyenne',axis:2,dir:-1,cred:1,pop:1,local:targetReg,quote:'« Associons les habitants de '+city+' aux choix d’aménagement et d’énergie. »',reply:'Les collectifs associatifs relaient votre intervention.'}
   ]
  })
 }

 // 4. Garantie déterministe (0 appel RNG) : au moins 1 sollicitation presse dès le Tour 1 et à chaque trimestre calme !
 if(!items.length){
  const atyp=atypicalProfileNote(s.profile?.originId,me.x)
  if(s.t===s.start){
   items.push({
    id:'itw_open_'+s.t,kind:'interview',media:'Le Courrier d’Astrée',topic:'ouverture',createdAt:s.t,
    title:atyp?'Grand entretien · Un « profil atypique » à l’Assemblée':'Grand entretien d’ouverture · Votre cap pour Astrée',
    context:date(s.t)+' · '+getPlayerTitle(s)+' · '+me.seats+'\u00a0siège'+(me.seats>1?'s':''),
    prompt:atyp
     ?`« ${atyp.text} Comment assumez-vous ce décalage entre votre parcours et la ligne de ${me.name} ? »`
     :`« Vous ouvrez la session avec ${me.seats}\u00a0siège${me.seats>1?'s':''} (${getPlayerTitle(s)}). Quelle est votre priorité absolue face à une inflation à ${fmt(s.m.inflation)}\u00a0% et un chômage à ${fmt(s.m.unemployment)}\u00a0% ? »`,
    canDefer:true,status:'open',apCost:0,
    options:[
     {label:'Défendre le pouvoir d’achat et les services publics',axis:0,dir:-1,cred:2,pop:1,
      quote:'« Notre cap est clair : protéger les ménages, soutenir nos hôpitaux et agir vite. »',reply:'Un démarrage lisible qui mobilise les électeurs attentifs aux services publics.'},
     {label:'Mettre en avant la maîtrise des comptes et l’activité',axis:0,dir:1,cred:2,pop:1,
      quote:'« La crédibilité budgétaire et le soutien aux entreprises sont la clé d’une croissance durable. »',reply:'Les milieux économiques et les partenaires modérés saluent votre pragmatisme.'},
     {label:'Rester vague et promettre un diagnostic dans quelques mois',dodge:true,axis:4,dir:1,cred:-2,pop:-1,
      quote:'« Il faut d’abord laisser les consultations avancer avant de dévoiler nos arbitrages. »',
      followup:{
       prompt:'Relance d’Élodie Chassagne : « Les électeurs veulent connaître votre priorité dès cette session : protection sociale ou redressement des comptes ? »',
       options:[
        {label:'Trancher : la priorité est au pouvoir d’achat et aux services',axis:0,dir:-1,cred:1,pop:1,quote:'« Soyons clairs : nous défendrons d’abord le pouvoir d’achat et les services publics. »'},
        {label:'Trancher : la priorité est à l’emploi et à la maîtrise de la dette',axis:0,dir:1,cred:1,pop:0,quote:'« Soyons clairs : nous rétablirons les comptes pour relancer l’investissement. »'}
       ]
      }}
    ]
   })
  }else{
   const highInfl=s.m.inflation>=4.2,highDebt=debtPct(s.m)>=90
   items.push({
    id:'itw_actu_'+s.t,kind:'question',media:'Radio Astrée · Matinale',topic:highInfl?'prix':highDebt?'budget':'services',createdAt:s.t,
    title:highInfl?'Matinale · Hausse des prix ('+fmt(s.m.inflation)+'\u00a0%)':highDebt?'Matinale · Trajectoire de la dette ('+fmt(debtPct(s.m))+'\u00a0%)':'Matinale · État des services publics ('+fmtInt(s.m.services)+'/100)',
    context:date(s.t)+' · Point d’actualité économique et sociale',
    prompt:highInfl
     ?`« Avec une inflation à ${fmt(s.m.inflation)}\u00a0%, les ménages s’inquiètent. Qu’allez-vous proposer dès ce trimestre ? »`
     :highDebt
     ?`« La dette atteint ${fmt(debtPct(s.m))}\u00a0% du PIB. Faut-il freiner la dépense ou lever de nouvelles recettes ? »`
     :`« Les services publics sont évalués à ${fmtInt(s.m.services)}/100 et la tension sociale à ${fmtInt(s.m.tension)}/100. Quelle réponse portez-vous ? »`,
    canDefer:true,status:'open',apCost:0,
    options:[
     {label:'Défendre un plan ciblé et chiffré au Parlement',axis:0,dir:-1,cred:2,pop:1,quote:'« Nous portons des mesures concrètes, financées et vérifiables devant l’Assemblée. »',reply:'Ton jugé sérieux et responsable par la rédaction.'},
     {label:'Appeler à la rigueur et au soutien des entreprises',axis:0,dir:1,cred:2,pop:0,quote:'« Protéger la croissance et tenir les comptes publics reste le meilleur bouclier. »',reply:'Les créanciers et le patronat apprécient la constance du cap.'},
     {label:'Appeler au dialogue territorial avec les maires et syndicats',axis:4,dir:-1,cred:1,pop:1,quote:'« Aucune réforme ne réussit sans les maires, les régions et les corps intermédiaires. »',reply:'Signal d’ouverture bien reçu dans les territoires.'}
    ]
   })
  }
 }

 s.press.inbox=items
 // Usure qui décroît lentement chaque trimestre
 for(const k of Object.keys(s.press.lastTopics)){
  s.press.lastTopics[k]=Math.max(0,s.press.lastTopics[k]-.5)
  if(s.press.lastTopics[k]<=0)delete s.press.lastTopics[k]
 }
}

function answerPress(s,payload){
 // payload: { id, action: 'answer'|'followup'|'decline'|'silence'|'defer', choice?: number }
 if(!s.press)s.press=initPress()
 const item=s.press.inbox.find(x=>x.id===payload?.id)
 check(item&&['open','relance'].includes(item.status),'Sollicitation déjà traitée ou introuvable.')
 const me=s.parties[s.me]
 const act=payload.action

 if(act==='defer'){
  check(item.canDefer&&item.status==='open','Cette sollicitation ne peut pas être différée.')
  item.status='deferred'
  s.press.deferred.push({...clone(item),status:'open'})
  log(s,'Presse · Réponse différée',item.title+' reporté au prochain trimestre.','parti')
  setFeedback(s,'Sollicitation différée','Immédiat : '+item.title+' est reporté au trimestre suivant sans pénalité.','En attente : la rédaction reviendra vers vous à l’ouverture du '+date(s.t+1)+'.','Bureau → Boîte de réception')
  return
 }
 if(act==='decline'||act==='silence'){
  item.status=act==='decline'?'declined':'silent'
  if(item.promised){me.cred=limit(me.cred-2);log(s,'Silence remarqué · '+me.tag,'Face à la relance sur '+item.title+', '+me.tag+' choisit de ne pas commenter.','parti')}
  else log(s,'Invitation déclinée · '+me.tag,item.title+' : aucune prise de parole.','parti')
  setFeedback(s,act==='decline'?'Invitation déclinée':'Silence conservé','Immédiat : aucun PA dépensé ; '+(item.promised?'votre crédibilité recule légèrement (−2) sur une promesse existante.':'votre exposition reste mesurée.'),'En attente : aucun changement sur les lois ni le budget.','Médias → Ce qui a été publié')
  return
 }
 if(act==='followup'){
  check(item.status==='relance'&&item.followup,'Aucune relance en attente.')
  const opt=item.followup.options[payload.choice]
  check(opt,'Choix de relance invalide.')
  item.status='done';item.chosenQuote=opt.quote
  shiftImage(me,opt.axis,opt.dir*.35)
  me.cred=limit(me.cred+(opt.cred||0))
  me.pop=limit(me.pop+(opt.pop||0))
  if(opt.pledge)recordPressPledge(s,item.topic,opt.pledge)
  addAgoraPost(s,s.me,item.topic,opt.quote,'clarification',buildBotReactions(s,opt.axis,opt.dir,item.topic))
  log(s,'Relance presse · '+me.tag,opt.quote,'parti')
  setFeedback(s,'Réponse à la relance','Immédiat : votre position est clarifiée dans la presse (image perçue mise à jour, aucune loi modifiée).','En attente : vos votes et actions seront comparés à cette déclaration.','Médias')
  return
 }

 // action === 'answer'
 check(item.status==='open','Cette sollicitation attend une réponse à la relance.')
 const opt=item.options[payload.choice]
 check(opt,'Option de réponse invalide.')
 // Vérification d'usure du thème
 const wear=s.press.lastTopics[item.topic]||0
 const wearFactor=wear>=2?.35:wear>=1?.7:1
 s.press.lastTopics[item.topic]=wear+1

 if(opt.dodge&&opt.followup){
  item.status='relance';item.followup=opt.followup;item.dodgeQuote=opt.quote
  me.cred=limit(me.cred+(opt.cred||-1))
  log(s,'Esquive en interview · '+me.tag,opt.quote+' Le journaliste relance immédiatement.','parti')
  return
 }

 item.status='done';item.chosenQuote=opt.quote;item.reply=opt.reply
 const toneSpec=typeof STUDIO_TONES!=='undefined'&&payload.tone?STUDIO_TONES.find(t=>t.id===payload.tone):null
 const tCred=toneSpec?toneSpec.cred*.5:0,tPop=toneSpec?toneSpec.pop*.5:0,tDrive=toneSpec?toneSpec.drive*.5:0
 if(opt.axis>=0)shiftImage(me,opt.axis,opt.dir*.4*wearFactor)
 me.cred=limit(me.cred+Math.round(((opt.cred||0)+tCred)*wearFactor))
 me.pop=limit(me.pop+((opt.pop||0)+tPop)*wearFactor)
 me.drive=(me.drive||0)+(1.1+tDrive)*wearFactor
 if(opt.local!==undefined)me.local[opt.local]+=1.6*wearFactor
 if(opt.pledge)recordPressPledge(s,item.topic,opt.pledge)
 const reactions=buildBotReactions(s,opt.axis,opt.dir,item.topic)
 addAgoraPost(s,s.me,item.topic,opt.quote+(toneSpec?' [ton '+toneSpec.label.toLowerCase()+']':''),'interview',reactions)
 s.press.lastReview={t:s.t,format:item.media,tone:toneSpec?toneSpec.label:'Direct',theme:item.title,quote:opt.quote,credGain:Math.round(((opt.cred||0)+tCred)*wearFactor),popGain:round(((opt.pop||0)+tPop)*wearFactor),wear:wear>=2,items:[
  {author:'Élodie Chassagne',media:'Le Courrier d’Astrée',portrait:'fig_courrier',text:'« '+opt.reply+' »'},
  {author:'Thomas Lefèvre',media:'Radio Astrée',portrait:'fig_radio',text:toneSpec?.id==='offensif'?'« Une sortie offensive qui clive immédiatement la classe politique. »':'« Message clair adressé à l’électorat et aux groupes de l’Assemblée. »'}
 ]}
 log(s,item.media+' · '+me.tag,opt.quote+(wear>=2?' (Message déjà répété récemment : portée réduite.)':''),'parti')
 setFeedback(s,'Prise de parole publiée','Immédiat : '+opt.reply+(toneSpec?' (Ton '+toneSpec.label.toLowerCase()+')':'')+(wear>=2?' Attention : thème répété, usure constatée.':'')+' (Une déclaration ne modifie aucune loi.)','En attente : votre image perçue et la revue de presse à chaud sont visibles dans Médias.','Médias')
}

// 12 sujets médias vivants (3 positions nuancées chacun) — reliés à l'actualité réelle de la partie
const AGORA_THEMES=[
 {id:'prix',label:'Pouvoir d’achat & factures',axis:0,angles:[
  {label:'Protéger les ménages modestes et revaloriser les salaires',dir:-1,text:'Face aux prix qui pèsent sur les familles, la solidarité nationale, les bas salaires et les services publics restent notre priorité.'},
  {label:'Cibler les aides tout en gardant un budget maîtrisé',dir:0,text:'Soutenir les foyers les plus exposés oui, mais avec des dispositifs financés qui ne relancent pas l’inflation.'},
  {label:'Soutenir le travail, les PME et baisser les prélèvements',dir:1,text:'Le vrai remède contre la vie chère, c’est l’activité économique, des PME compétitives et une fiscalité allégée.'}
 ]},
 {id:'dette',label:'Dette, impôts & PLF',axis:0,angles:[
  {label:'Financer les services par une fiscalité plus juste',dir:-1,text:'Plafonner les niches fiscales et taxer les superprofits permet d’investir dans nos services sans étouffer les classes moyennes.'},
  {label:'Tenir un cap d’équilibre crédible devant la Banque d’Astrée',dir:0,text:'Chaque dépense nouvelle doit être gagée : ni austérité aveugle, ni dérive incontrôlée des comptes publics.'},
  {label:'Réduire la dépense publique pour ramener la dette sous 85 %',dir:1,text:'Le poids des intérêts menace nos marges futures : il est urgent de freiner la dépense et libérer l’investissement privé.'}
 ]},
 {id:'sante',label:'Hôpitaux & déserts médicaux',axis:0,angles:[
  {label:'Recruter aux urgences et réguler l’installation médicale',dir:-1,text:'Il faut des postes stables à l’hôpital et des garanties d’accès aux soins dans les Hautes-Terres comme dans les métropoles.'},
  {label:'Combiner prévention, télémédecine et coopération avec Valmont',dir:0,text:'L’efficacité hospitalière passe autant par la prévention et l’organisation territoriale que par les budgets.'},
  {label:'Faire confiance à la médecine libérale et simplifier l’hôpital',dir:1,text:'Dégageons les soignants de la bureaucratie et incitons à l’installation sans coercition administrative.'}
 ]},
 {id:'breval',label:'Aciéries de Bréval & industrie',axis:3,angles:[
  {label:'Conditionner toute aide publique à des garanties d’emploi',dir:1,text:'Nos bassins industriels, à Bréval comme ailleurs, méritent des commandes ferroviaires et des clauses écrites de maintien des postes.'},
  {label:'Réindustrialiser avec un fonds souverain et des filières vertes',dir:0,text:'Modernisons les sites industriels vers l’acier bas-carbone et les batteries tout en accompagnant chaque salarié.'},
  {label:'Miser sur la formation et les partenariats ouverts',dir:-1,text:'Préparons l’avenir par la reconversion qualifiante, l’innovation du Val des Sources et des marchés ouverts.'}
 ]},
 {id:'climat',label:'Énergie, nucléaire & climat',axis:2,angles:[
  {label:'Accélérer renouvelables, isolation et rail du quotidien',dir:-1,text:'Chaque retard sur la rénovation thermique, le solaire et le fret ferroviaire prolonge notre vulnérabilité.'},
  {label:'Allier nucléaire pilotable, hydroélectricité et sobriété',dir:0,text:'Pour une énergie abondante et décarbonée, combinons nucléaire nouvelle génération, barrages et économies d’énergie.'},
  {label:'Protéger d’abord les factures des ménages et des usines',dir:1,text:'La transition ne doit jamais se faire au prix de factures insupportables ou de fermetures d’usines.'}
 ]},
 {id:'voisins',label:'Tensions frontalières & voisins',axis:3,angles:[
  {label:'Renforcer les traités de coopération avec nos voisins',dir:-1,text:'La prospérité d’Astrée repose sur des accords stables d’énergie, de rail et de recherche avec Lydor, Valmont et Maréa.'},
  {label:'Défendre une diplomatie de réciprocité exigeante',dir:0,text:'Dialogue ouvert avec nos voisins, mais fermeté immédiate face à toute surtaxe ou pression frontalière.'},
  {label:'Affirmer la souveraineté économique et énergétique',dir:1,text:'Réduisons nos dépendances extérieures en constituant nos propres réserves stratégiques et protections douanières.'}
 ]},
 {id:'securite',label:'Sécurité, justice & libertés',axis:1,angles:[
  {label:'Investir dans la justice, les médiateurs et les libertés',dir:-1,text:'Un État de droit solide repose sur des tribunaux dotés, la médiation de quartier et le respect absolu des libertés.'},
  {label:'Allier police de proximité, moyens judiciaires et contrôle',dir:0,text:'Sécurité quotidienne et garanties constitutionnelles avancent ensemble grâce à des magistrats et brigades de proximité.'},
  {label:'Rétablir l’autorité publique et durcir la réponse pénale',dir:1,text:'Les citoyens attendent de l’ordre, des contrôles efficaces et des sanctions exécutées sans faiblesse.'}
 ]},
 {id:'logement',label:'Logement & loyers',axis:0,angles:[
  {label:'Construire du logement social et encadrer les loyers tendus',dir:-1,text:'Se loger à Val-Royal ou sur la côte ne peut plus absorber la moitié d’un salaire : construisons et plafonnons.'},
  {label:'Convertir les bureaux vacants et réhabiliter les friches',dir:0,text:'Augmentons l’offre sans bétonner les terres agricoles en réhabilitant copropriétés et bureaux vides.'},
  {label:'Relancer la construction privée et le prêt à taux zéro',dir:1,text:'La crise du logement vient du manque d’offre : sécurisons les bailleurs et aidons les primo-accédants.'}
 ]},
 {id:'ecole',label:'École, universités & jeunesse',axis:0,angles:[
  {label:'Revaloriser les enseignants et réduire les classes',dir:-1,text:'L’école publique est le premier ascenseur républicain : investissons massivement dans les professeurs et bourses.'},
  {label:'Développer lycées pro, alternance et résidences étudiantes',dir:0,text:'Donnons à chaque jeune une formation concrète, un logement accessible et des débouchés dans son territoire.'},
  {label:'Exiger l’excellence académique et l’autonomie des campus',dir:1,text:'Recentrons l’école sur les fondamentaux et lions davantage universités et entreprises innovantes.'}
 ]},
 {id:'agriculture',label:'Agriculture, eau & ruralité',axis:3,angles:[
  {label:'Instaurer des prix planchers et défendre nos filières',dir:1,text:'Nos agriculteurs des Plaines doivent vivre de leur travail, protégés contre la concurrence déloyale.'},
  {label:'Soutenir les circuits courts et le plan national de l’eau',dir:0,text:'Accompagnons la transition agroécologique, réparons les réseaux d’eau et sécurisons les récoltes.'},
  {label:'Ouvrir des débouchés export et moderniser les exploitations',dir:-1,text:'Donnons à nos filières rurales la simplification, la fibre et les marchés internationaux dont elles ont besoin.'}
 ]},
 {id:'migration',label:'Immigration, visas & accueil',axis:3,angles:[
  {label:'Accélérer l’asile, l’intégration et la répartition communale',dir:-1,text:'Organisons un accueil digne, rapide et réparti sur le territoire en répondant aux métiers en tension.'},
  {label:'Allier fermeté frontalière et visas ciblés sur nos besoins',dir:0,text:'Contrôlons nos frontières avec Sévérie tout en ouvrant des titres ciblés pour nos hôpitaux et campus.'},
  {label:'Maîtriser strictement les flux et renforcer les frontières',dir:1,text:'La capacité d’accueil n’est pas illimitée : priorité absolue au contrôle frontalier et aux accords de réadmission.'}
 ]},
 {id:'institutions',label:'Affaires, transparence & institutions',axis:4,angles:[
  {label:'Renforcer contre-pouvoirs, conventions et probité',dir:-1,text:'La confiance démocratique passe par le contrôle parlementaire, l’encadrement du lobbying et la participation citoyenne.'},
  {label:'Protéger les maires et clarifier le dialogue social',dir:0,text:'Des institutions respectées reposent sur des élus locaux soutenus et une concertation sincère avec les corps intermédiaires.'},
  {label:'Garantir un exécutif clair capable de décider vite',dir:1,text:'Les citoyens attendent des résultats : un gouvernement cohérent qui assume ses arbitrages devant l’Assemblée.'}
 ]}
]

function postAgora(s,payload){
 // payload: { themeIdx, angleIdx } — 0 PA si premier post du trimestre, plafonné à 1 post gratuit / trimestre pour éviter le spam
 if(!s.press)s.press=initPress()
 const me=s.parties[s.me]
 check(!me.postedAgora,'Vous avez déjà publié une prise de position sur L’Agora ce trimestre.')
 const theme=AGORA_THEMES[payload?.themeIdx],angle=theme?.angles?.[payload?.angleIdx]
 check(theme&&angle,'Thème ou angle de publication invalide.')
 me.postedAgora=true
 const wear=s.press.lastTopics['ag_'+theme.id]||0
 const wearFactor=wear>=2?.25:wear>=1?.65:1
 s.press.lastTopics['ag_'+theme.id]=wear+1
 shiftImage(me,theme.axis,angle.dir*.45*wearFactor)
 me.drive=(me.drive||0)+1.2*wearFactor
 // Si la déclaration contredit fortement la ligne officielle, la crédibilité baisse légèrement
 const aligned=Math.sign(me.x[theme.axis])===angle.dir||me.x[theme.axis]===0
 me.cred=limit(me.cred+(aligned?.6:-1.5)*wearFactor)
 if(theme.id==='breval'&&angle.dir===1)recordPressPledge(s,'breval','Défendre les emplois industriels de Bréval')
 const reactions=buildBotReactions(s,theme.axis,angle.dir,theme.id)
 addAgoraPost(s,s.me,theme.id,angle.text+(wear>=2?' [Thème répété · écho modéré]':''),'agora',reactions)
 log(s,'L’Agora · '+me.tag,angle.text,'parti')
 setFeedback(s,'Publication sur L’Agora','Immédiat : votre message suscite '+reactions.length+' réaction(s) des autres formations.'+(wear>=2?' Attention : thème répété, usure d’audience.':'')+(aligned?'':' Décalage relevé avec votre programme officiel (−crédibilité).'),'En attente : une série de prises de parole déplace votre image perçue avant un éventuel congrès.','Médias')
}

function buildBotReactions(s,axis,dir,topic){
 const me=s.parties[s.me]
 const topicGroupMap={prix:'Travailleurs modestes',dette:'Contribuables et PME',sante:'Collectif hospitalier',breval:'Salariés de Bréval',climat:'Associations locales',voisins:'Entreprises frontalières',securite:'Riverains et magistrats',logement:'Locataires et familles',ecole:'Enseignants et étudiants',agriculture:'Exploitants des Plaines',migration:'Communes d’accueil',institutions:'Collectifs citoyens',vote:'Électeurs concernés',coalition:'Observateurs parlementaires'}
 const grpName=topicGroupMap[topic]||'Citoyens concernés'
 const grpReaction={actor:-1,tag:'Terrain',color:'#80571e',agree:dir<=0,text:grpName+' : « Nous attendons de voir si cette prise de position se traduit concrètement au vote et sur le terrain. »'}
 const others=s.parties.filter(q=>q.id!==s.me)
 const scored=by(others,q=>Math.abs((q.x[axis]||0)-dir*2)+(q.seats*.15))
 const pick=scored.slice(0,2)
 return [grpReaction,...pick.map(q=>{
  const agree=q.x[axis]*dir>0||(q.x[axis]===0&&q.trust[s.me]>=60)
  if(agree)memory(s,q.id,s.me,1,'Convergence publique')
  else if(Math.abs(q.x[axis]-dir*2)>=3)memory(s,q.id,s.me,-1,'Polémique publique')
  const msg=agree
   ?q.leader+' ('+q.tag+') : « '+me.tag+' va dans le bon sens sur ce dossier ; passons maintenant aux actes en séance. »'
   :q.leader+' ('+q.tag+') : « Discours en décalage avec la réalité du pays ; nous défendrons une autre voie. »'
  return {actor:q.id,tag:q.tag,color:q.color,agree,text:msg}
 })]
}
