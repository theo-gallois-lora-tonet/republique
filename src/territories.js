function initTerritories(s){
 return {
  companies:COMPANIES.map(c=>({...clone(c),status:'stable',threatened:0,layoffs:0,note:'Activité nominale sur le site de '+c.city+'.',lastUpdate:s.t})),
  regions:REGION_IDS.map(j=>({id:j,mob:0,anchor:0,alert:null,history:[{t:s.t,text:'Situation initiale : '+REGION_DATA[j].summary+'.'}]})),
  breval:{stage:0,openedAt:-1,resolveAt:-1,threatened:0,saved:0,lost:0,promisedProtection:false,visited:false,railCommitted:false,reconversionCommitted:false,refusedAid:false,clauseObtained:false,stance:null,resolved:false,outcome:null,timeline:[]},
  localChoice:null, // Arbitrage de localisation ou dossier communal actif (ex: usine VoltSources, massif de Belval)
  neighborEvent:null
 }
}

function addRegionHistory(s,j,text){
 if(!s.terr?.regions?.[j])return
 const r=s.terr.regions[j]
 r.history.unshift({t:s.t,text});r.history.length=Math.min(12,r.history.length)
}

function hasBrevalPromise(s){
 const b=s.terr?.breval
 if(b?.promisedProtection)return true
 const p=s.parties[s.me]
 if(p?.promises?.some(x=>['usines','former','rail'].includes(x.id)))return true
 if(s.gov?.pledges?.some(x=>['usines','former','rail'].includes(x.id)))return true
 if(s.press?.pledges?.some(x=>x.topic==='breval'&&x.actor===s.me))return true
 return false
}

function triggerBreval(s){
 if(!s.terr)s.terr=initTerritories(s)
 const b=s.terr.breval
 if(b.stage>0&&!b.resolved)return
 const fn=s.terr.companies.find(c=>c.id==='ferronord')
 b.stage=1;b.openedAt=s.t;b.resolveAt=s.t+3;b.threatened=1450;b.saved=0;b.lost=0;b.resolved=false;b.outcome=null
 b.stance=null;b.visited=false;b.railCommitted=false;b.reconversionCommitted=false;b.refusedAid=false
 b.timeline=[{t:s.t,text:'FerroNord annonce la fermeture envisagée de deux lignes à Bréval (1 450 emplois menacés, aucun licenciement effectif à ce stade).'}]
 if(fn){
  fn.status='alerte';fn.threatened=1450;fn.note='Menace sur deux lignes de laminage à Bréval (prix du gaz et carnet ferroviaire). Aucun licenciement effectif à ce stade.'
  fn.lastUpdate=s.t
 }
 s.terr.regions[1].alert={id:'breval',city:'Bréval',title:'Aciéries de Bréval · 2 lignes menacées',actor:'FerroNord SA / Comité d’usine',severity:'haute',t:s.t,
  detail:'1 450 emplois directs menacés (et ~600 chez les sous-traitants) sur le site de Bréval. La direction réclame une visibilité sur le gaz et les commandes ferroviaires.'}
 addRegionHistory(s,1,'FerroNord menace deux lignes à Bréval (1 450 postes en sursis, sans licenciements effectifs).')
 log(s,'Bréval · Menace sur deux lignes d’acier','FerroNord évoque 1 450 emplois menacés dans le Bassin du Nord. La presse distingue cette annonce de licenciements effectifs.','société')
}

function brevalAction(s,choice){
 const b=s.terr?.breval
 check(b&&b.stage>=1&&!b.resolved&&int(choice,0,3),'Aucun arbitrage ouvert à Bréval.')
 const i=s.me,p=s.parties[i],gov=inPower(s)
 check(b.stance===null,'Vous avez déjà pris position sur le dossier de Bréval ce cycle.')
 spend(s,i,1)
 b.stance=choice
 const fn=s.terr.companies.find(c=>c.id==='ferronord')
 if(choice===0){
  // Aller sur place & exiger des garanties
  b.visited=true;b.promisedProtection=true
  p.local[1]+=3.2;s.terr.regions[1].mob=Math.max(0,s.terr.regions[1].mob-5)
  s.shock.calm=(s.shock.calm||0)+1.5
  b.timeline.push({t:s.t,text:p.tag+' se rend à Bréval et promet d’exiger des garanties de maintien d’emploi.'})
  addRegionHistory(s,1,p.leader+' ('+p.tag+') se déplace à Bréval et exige des garanties de FerroNord.')
  recordPressPledge(s,'breval','Protéger les emplois des aciéries de Bréval')
  log(s,'Déplacement à Bréval · '+p.tag,(gov?'Le gouvernement exige des garanties de FerroNord sur le maintien des deux lignes.':'Dans l’opposition, '+p.tag+' interpelle la direction et le cabinet sans engager directement le Trésor.'),'société')
  setFeedback(s,'Déplacement à Bréval','Immédiat : implantation dans le Nord (+3,2), promesse enregistrée envers les salariés.','En attente : la décision industrielle de FerroNord tombera au '+date(b.resolveAt)+' ; la presse vous interrogera sur vos garanties.','Atlas → Bassin du Nord')
 }else if(choice===1){
  // Défendre une commande ferroviaire
  b.railCommitted=true;b.promisedProtection=true
  const hasRail=s.laws.some(l=>l.id==='rail')||s.pending.some(l=>l.id==='rail')
  p.local[1]+=2.4;s.shock.trade=(s.shock.trade||0)+.35
  if(!hasRail&&gov)b.timeline.push({t:s.t,text:p.tag+' défend une commande ferroviaire (nécessite un vote sur « Trains du quotidien » pour engager le Trésor).'})
  else if(hasRail)b.timeline.push({t:s.t,text:'Les crédits ferroviaires déjà votés sont fléchés vers les rails de Bréval.'})
  else b.timeline.push({t:s.t,text:p.tag+' défend publiquement une commande ferroviaire depuis l’opposition.'})
  addRegionHistory(s,1,p.tag+' défend une commande de matériel ferroviaire pour sécuriser une ligne à Bréval.')
  recordPressPledge(s,'breval','Soutenir les aciéries par une commande ferroviaire')
  log(s,'Bréval · Piste ferroviaire',p.tag+' défend une commande de rails pour FerroNord.'+(gov&&!hasRail?' Un texte au Parlement reste nécessaire pour engager le Trésor.':''),'société')
  setFeedback(s,'Commande ferroviaire défendue','Immédiat : signal envoyé aux acheteurs ferroviaires et aux salariés de Bréval.','En attente : si « Trains du quotidien » n’est pas encore voté, déposez-le dans Pouvoir → Lois & Mesures (une clause emploi renforce l’effet). Résultat FerroNord au '+date(b.resolveAt)+'.','Pouvoir → Lois & Mesures')
 }else if(choice===2){
  // Proposer un contrat de reconversion industrielle
  b.reconversionCommitted=true;b.promisedProtection=true
  p.local[1]+=2.6;s.shock.skill=(s.shock.skill||0)+.75
  b.timeline.push({t:s.t,text:p.tag+' propose un contrat de reconversion industrielle avec clause d’emploi.'})
  addRegionHistory(s,1,p.tag+' met sur la table un contrat de reconversion pour les équipes de Bréval.')
  recordPressPledge(s,'breval','Mettre en place une reconversion garantie à Bréval')
  log(s,'Bréval · Reconversion proposée',p.tag+' propose un contrat de reconversion.'+(gov?' Déposez « Contrats de reconversion » ou « Reconversion industrielle » pour le financer par la loi.':' En opposition, vous pouvez déposer une proposition alternative au Parlement.'),'société')
  setFeedback(s,'Contrat de reconversion proposé','Immédiat : dialogue ouvert avec les syndicats et la Chambre du Nord (+qualifications).','En attente : un vote parlementaire sur « Contrats de reconversion » ou « Reconversion industrielle » consolidera le plan avant le '+date(b.resolveAt)+'.','Pouvoir → Lois & Mesures')
 }else{
  // Refuser l'aide publique
  b.refusedAid=true
  p.local[1]=Math.max(0,p.local[1]-2)
  s.terr.regions[1].mob=limit(s.terr.regions[1].mob+14,0,40)
  s.m.confidence=limit(s.m.confidence+1.8)
  s.shock.calm=(s.shock.calm||0)-2.2
  if(fn)fn.note='Refus d’aide publique annoncé par '+p.tag+'. Les syndicats appellent à la mobilisation dans le Bassin du Nord.'
  b.timeline.push({t:s.t,text:p.tag+' refuse toute subvention publique dédiée à FerroNord au nom de la discipline budgétaire.'})
  addRegionHistory(s,1,p.tag+' refuse l’aide publique pour Bréval : les syndicats appellent à la mobilisation.')
  log(s,'Bréval · Refus d’aide publique',p.tag+' écarte toute intervention financière du Trésor. Les marchés saluent la rigueur, les syndicats du Nord se mobilisent.','société')
  setFeedback(s,'Aide publique refusée à Bréval','Immédiat : aucune dépense engagée, confiance économique (+1,8), mais mobilisation syndicale accrue dans le Nord.','En attente : FerroNord statuera seul sur ses deux lignes d’ici '+date(b.resolveAt)+'.','Atlas → Bassin du Nord')
 }
 if(b.stage===1)b.stage=2
 // Unifier Bréval et « Les fours de Bréval » (forge1) : répondre à l'un clôt le doublon sur le Bureau !
 if(s.crisis&&s.crisis.id==='forge1'&&s.crisis.answer===null)s.crisis.answer=choice===3?0:1
}

function onLawEnacted(s,id,actor,bill){
 const b=s.terr?.breval
 if(!b||b.stage<1||b.resolved)return
 if(['rail','usines','former'].includes(id)){
  if(id==='rail')b.railCommitted=true
  if(id==='usines'||id==='former')b.reconversionCommitted=true
  if(bill?.clause)b.clauseObtained=true
  b.timeline.push({t:s.t,text:'Loi « '+policies[id].title+' » adoptée'+(bill?.clause?' avec clause contraignante de maintien de l’emploi':'')+'.'})
  addRegionHistory(s,1,'Vote de « '+policies[id].title+' »'+(bill?.clause?' (avec clause d’emploi)':'')+' en appui au Bassin du Nord.')
 }
}

function resolveBreval(s){
 const b=s.terr?.breval
 if(!b||b.stage<1||b.resolved||s.t<b.resolveAt)return
 const hasLaw=id=>s.laws.some(l=>l.id===id)||s.pending.some(l=>l.id===id)
 const hasRail=hasLaw('rail'),hasUsines=hasLaw('usines'),hasFormer=hasLaw('former')
 // Score objectif basé sur ce qui a RÉELLEMENT été voté, négocié et l'état économique
 let strength=0
 if(hasRail)strength+=3
 if(hasUsines)strength+=3
 if(hasFormer)strength+=2
 if(b.clauseObtained)strength+=2.5
 if(b.visited)strength+=1.2
 if(b.railCommitted&&!hasRail)strength+=.8
 if(b.reconversionCommitted&&!hasUsines&&!hasFormer)strength+=.9
 if(b.refusedAid)strength-=3.2
 if(s.m.energy>=56)strength+=1
 if(s.m.energy<46)strength-=1.2
 if(s.m.skills>=55)strength+=1
 if(s.m.growth>=1.5)strength+=.8

 const fn=s.terr.companies.find(c=>c.id==='ferronord')
 b.resolved=true;b.stage=4
 if(strength>=4.2){
  b.outcome='saved_all';b.saved=1450;b.lost=0;b.threatened=0
  if(fn){fn.status='reprise';fn.threatened=0;fn.layoffs=0;fn.note='Deux lignes maintenues et modernisées à Bréval grâce aux garanties et commandes.';fn.lastUpdate=s.t}
  s.shock.unemployment=(s.shock.unemployment||0)-.22
  s.regional[1]=limit((s.regional[1]||0)+4.5,-16,16)
  s.terr.regions[1].mob=Math.max(0,s.terr.regions[1].mob-12)
  s.terr.regions[1].alert=null
  if(hasBrevalPromise(s))s.parties[s.me].cred=limit(s.parties[s.me].cred+5)
  b.timeline.push({t:s.t,text:'Résultat FerroNord : les deux lignes de Bréval sont maintenues (1 450 emplois préservés).'})
  addRegionHistory(s,1,'Issue à Bréval : FerroNord maintient ses deux lignes (1 450 emplois sauvés).')
  log(s,'Bréval · Les deux lignes maintenues','FerroNord confirme la poursuite de l’activité à Bréval : 1 450 emplois sont préservés dans le Bassin du Nord.'+(b.clauseObtained?' La clause parlementaire de maintien de l’emploi a pesé de manière décisive.':''),'société')
 }else if(strength>=1.4){
  b.outcome='partial';b.saved=850;b.lost=600;b.threatened=0
  if(fn){fn.status='reprise';fn.threatened=0;fn.layoffs=600;fn.jobs=Math.max(2400,fn.jobs-600);fn.note='Une ligne maintenue, une fermée avec reclassement partiel (850 emplois sauvés, 600 supprimés).';fn.lastUpdate=s.t}
  s.shock.unemployment=(s.shock.unemployment||0)+.08
  s.regional[1]=limit((s.regional[1]||0)+.8,-16,16)
  s.terr.regions[1].alert=null
  b.timeline.push({t:s.t,text:'Résultat FerroNord : compromis partiel — 1 ligne maintenue (850 emplois sauvés), 600 postes supprimés avec reconversion.'})
  addRegionHistory(s,1,'Issue à Bréval : 1 ligne sauvée (850 postes), 600 suppressions accompagnées.')
  log(s,'Bréval · Sauvetage partiel','FerroNord maintient une ligne sur deux : 850 emplois sont préservés et 600 postes supprimés avec mesures de reclassement.','société')
 }else{
  b.outcome='closed';b.saved=0;b.lost=1450;b.threatened=0
  if(fn){fn.status='fermeture';fn.threatened=0;fn.layoffs=1450;fn.jobs=Math.max(1800,fn.jobs-1450);fn.note='Fermeture effective de deux lignes à Bréval (1 450 licenciements effectifs, impact sous-traitants).';fn.lastUpdate=s.t}
  s.shock.unemployment=(s.shock.unemployment||0)+.38
  s.regional[1]=limit((s.regional[1]||0)-4.5,-16,16)
  s.terr.regions[1].mob=limit(s.terr.regions[1].mob+12,0,40)
  s.terr.regions[1].alert={id:'breval_closed',city:'Bréval',title:'Aciéries de Bréval · 2 lignes fermées',actor:'FerroNord SA',severity:'haute',t:s.t,
   detail:'1 450 licenciements effectifs dans le Bassin du Nord. Les syndicats et élus locaux réclament un plan de reconversion.'}
  if(hasBrevalPromise(s)){
   s.parties[s.me].cred=limit(s.parties[s.me].cred-6)
   for(const q of s.parties)if(q.id!==s.me&&q.x[0]<0)memory(s,q.id,s.me,-4,'Promesse non tenue à Bréval')
  }
  b.timeline.push({t:s.t,text:'Résultat FerroNord : fermeture effective des deux lignes (1 450 licenciements dans le Bassin du Nord).'})
  addRegionHistory(s,1,'Fermeture effective de deux lignes à Bréval : 1 450 emplois supprimés.')
  log(s,'Bréval · Fermeture effective des deux lignes','Faute de garanties ou de commandes suffisantes, FerroNord ferme deux lignes à Bréval : 1 450 licenciements effectifs pèsent sur l’emploi du Nord.'+(hasBrevalPromise(s)?' Votre promesse de protection est vivement contestée.':''),'société')
 }
}

// Arbitrages de localisation & dossiers locaux (opportunités positives incluses, compétences communales respectées)
const LOCAL_DOSSIERS=[
 {id:'voltsources_site',region:5,city:'Fontaine-les-Arts',actor:'VoltSources & Maires régionaux',competence:'mixte',
  title:'Implantation de la nouvelle usine VoltSources',
  text:'VoltSources veut investir dans une usine de batteries recyclables (1 600 emplois). Trois territoires sont candidats : le Bassin du Nord (friches industrielles), le Val des Sources (campus recherche) et les Plaines centrales (foncier abordable).',
  options:[
   {label:'Appuyer l’implantation dans le Bassin du Nord',region:1,fx:{job:.45,prod:.45,calm:1},regDelta:[0,4,0,-1,0,-1],cost:0,note:'Accélère la reconversion du Nord mais suscite une déception au Val des Sources.'},
   {label:'Appuyer l’extension au Val des Sources',region:5,fx:{prod:.85,skill:.55},regDelta:[0,-1,0,0,0,4],cost:0,note:'Maximise la productivité grâce aux laboratoires, sans soulager le chômage du Nord.'},
   {label:'Appuyer les Plaines centrales avec soutien foncier',region:3,fx:{job:.35,housing:.4,calm:.8},regDelta:[0,0,0,4,0,-1],cost:0,note:'Rééquilibre l’activité rurale et soulage la pression immobilière des métropoles.'}
  ]},
 {id:'belval_foret',region:4,city:'Belval',actor:'Commune de Belval & Associations',competence:'locale',
  title:'Massif boisé de Belval : protection ou plateforme bois ?',
  text:'La décision relève juridiquement de la commune de Belval. Les associations demandent la protection du massif ; des PME locales souhaitent une plateforme logistique bois-énergie.',
  options:[
   {label:'Proposer une subvention conditionnée de protection forestière',region:4,fx:{calm:1.1,trust:.6,power:.25},regDelta:[0,0,0,0,2.5,0],cost:.25,note:'Respecte la compétence communale via un contrat incitatif (0,25 Md C ponctuel si au gouvernement).'},
   {label:'Négocier un zonage mixte avec les maires et forestiers',region:4,fx:{prod:.35,calm:.6,trust:.4},regDelta:[0,0,0,0,1.8,0],cost:0,note:'Compromis territorial négocié entre emploi local et préservation du cœur boisé.'},
   {label:'Soutenir politiquement le projet économique communal',region:4,fx:{job:.32,prod:.42,calm:-.7},regDelta:[0,0,0,0,1.2,0],cost:0,note:'Soutien public aux PME rurales ; contesté par les collectifs écologistes.'}
  ]},
 {id:'azurine_port',region:2,city:'Port-Azurine',actor:'Ports d’Azurine & Syndicats maritimes',competence:'mixte',
  title:'Port-Azurine : neuf cents techniciens recherchés',
  text:'Ports d’Azurine évoque 900 postes techniques pour électrifier les quais si les communes fournissent formations, dessertes et logements. Une partie des recrutements pourrait provenir d’autres employeurs locaux.',
  options:[
   {label:'Financer une formation qualifiante avec clause de maintien d’emploi',region:2,fx:{trade:.65,skill:.65,job:.32},regDelta:[0,0,3.2,0,0,0],cost:.35,note:'Crée des emplois nets sur la durée ; les premières tranches ouvrent sur 2 trimestres.'},
   {label:'Cofinancer les transports intercommunaux vers la zone portuaire',region:2,fx:{trade:.5,service:.45,calm:.6},regDelta:[0,0,2.6,0,0,0],cost:.3,note:'Élargit le bassin de recrutement sans surchauffer les loyers de Port-Azurine.'},
   {label:'Limiter l’aide publique au logement temporaire de techniciens',region:2,fx:{housing:.55,trade:.4},regDelta:[0,0,2.1,0,0,0],cost:.25,note:'Soulage la tension locative initiale tout en laissant la formation à l’employeur.'},
   {label:'Exiger un financement privé majoritaire et l’accès ouvert du quai',region:2,fx:{trade:.35,trust:.55},regDelta:[0,0,1.4,0,0,0],cost:0,note:'Préserve les finances publiques et garantit aux PME portuaires l’accès au terrain.'},
   {label:'Refuser la subvention et laisser l’entreprise recruter sur le marché',region:2,fx:{confidence:.45,calm:-.6},regDelta:[0,0,-1.0,0,0,0],cost:0,note:'Aucune dépense publique ; plusieurs postes risquent de rester vacants ou d’être transférés.'}
  ]},
 {id:'campus_tension',region:0,city:'Sainte-Claire',actor:'Rectorat, CROUS & Représentants étudiants',competence:'mixte',
  title:'Grand-Val et Val des Sources : campus en tension',
  text:'Hausse des loyers, files aux restaurants universitaires et menace de blocage des examens : les représentants demandent combien de places seront réellement ouvertes avant la rentrée.',
  options:[
   {label:'Débloquer une aide alimentaire ciblée à durée limitée (2 trimestres)',region:0,fx:{calm:1.1,aid:.4},regDelta:[2.6,0,0,0,0,1.6],cost:.2,note:'Soulage immédiatement les étudiants précaires ; sans effet durable sur les loyers.'},
   {label:'Signer une convention de réquisition de logements vacants avec les maires',region:0,fx:{housing:.75,calm:.7,trust:.4},regDelta:[2.4,0,0,0,0,1.8],cost:.15,note:'Ouvre des places réelles à court terme ; exige la signature effective des communes.'},
   {label:'Lancer des travaux sur une résidence universitaire (livraison à 3 trim.)',region:5,fx:{housing:.65,skill:.55},regDelta:[1.0,0,0,0,0,2.8],cost:.35,note:'Places durables, mais indisponibles avant la prochaine rentrée.'},
   {label:'Ouvrir une médiation avec le rectorat sur le calendrier des examens',region:0,fx:{calm:.85,trust:.5},regDelta:[1.5,0,0,0,0,1.2],cost:0,note:'Le rectorat reste compétent sur les épreuves ; la médiation apaise si chaque signataire s’engage.'},
   {label:'Garantir l’accès aux salles d’examen tout en ouvrant l’examen des recours',region:0,fx:{freedom:-.2,trust:.35,calm:-.4},regDelta:[-0.6,0,0,0,0,-0.4],cost:0,note:'Préserve la tenue des diplômes ; les syndicats étudiants demandent des chiffres concrets de places.'}
  ]},
 {id:'deviation_bois',region:3,city:'Montclair',actor:'Maire de Montclair, Transporteurs & Collectifs',competence:'locale',
  title:'La déviation et le bois communal',
  text:'Un axe poids lourds traverse le bourg de Montclair. Le tracé court coupe le bois communal ; le tracé long empiète sur des terres agricoles. La commune détient la compétence locale ; l’État peut cofinancer ou fixer une norme.',
  hasMapSvg:true,
  options:[
   {label:'Redessiner un tracé mixte longeant la lisière du bois',region:3,fx:{prod:.35,calm:.65,trust:.4},regDelta:[0,0,0,2.4,0,0],cost:.25,note:'Préserve le cœur du bois et limite les terres agricoles perdues, au prix d’un délai supplémentaire.'},
   {label:'Réutiliser l’ancienne friche industrielle au nord du bourg (plus coûteuse)',region:3,fx:{calm:1.05,trust:.65,prod:.25},regDelta:[0,0,0,2.8,0,0],cost:.45,note:'Zéro coupe boisée ni foncier agricole, mais mobilise davantage de crédits et retarde un chantier voisin.'},
   {label:'Réglementer les horaires des poids lourds sans construire de déviation',region:3,fx:{calm:.5,trade:-.15},regDelta:[0,0,0,1.4,0,0],cost:0,note:'Réduit immédiatement les nuisances nocturnes dans le bourg ; les transporteurs protestent.'},
   {label:'Négocier un report du fret lourd sur la ligne ferroviaire existante',region:3,fx:{power:.35,prod:.25,calm:.8},regDelta:[0,0.8,0,2.2,0,0],cost:.2,note:'Cohérent avec la transition ; demande l’accord de l’exploitant ferroviaire et des chargeurs.'},
   {label:'Demander une consultation locale des habitants avant tout travaux',region:3,fx:{trust:.9,calm:.45},regDelta:[0,0,0,1.8,0,0],cost:0,note:'Légitime le choix retenu ; si les habitants rejettent les deux tracés, le fret ferroviaire reste l’alternative.'}
  ]},
 {id:'reussite_locale',region:4,city:'Rochefort-Haut',actor:'Maires des Hautes-Terres & Entreprises locales',competence:'mixte',
  title:'Une réussite locale à partager',
  text:'La dorsale numérique et la liaison intercommunale des Hautes-Terres sont livrées plus tôt que prévu. Les entreprises veulent étendre le dispositif, un canton voisin réclame sa part et la mairie revendique le mérite.',
  options:[
   {label:'Achever en priorité les dessertes rurales oubliées',region:4,fx:{service:.75,calm:1.0,trust:.6},regDelta:[0,0,0,1.2,3.4,0],cost:.2,note:'Répond aux territoires périphériques ; les élus ruraux saluent le partage du succès.'},
   {label:'Affecter les économies de chantier au désendettement public',region:4,fx:{confidence:.85,trust:.45},regDelta:[0,0,0,0,1.0,0],cost:-.25,note:'Signal de sérieux budgétaire apprécié par les créanciers ; déçoit les cantons en attente.'},
   {label:'Financer la maintenance et l’accompagnement aux usages (horaires, formation)',region:4,fx:{skill:.65,service:.6,prod:.4},regDelta:[0,0,0,0,2.8,0],cost:.15,note:'Évite qu’un équipement neuf reste sous-utilisé faute de formation ou d’horaires adaptés.'},
   {label:'Étendre immédiatement le programme à un second bassin',region:1,fx:{prod:.55,job:.3},regDelta:[0,2.6,0,0,1.2,0],cost:.35,note:'Démultiplie l’impact économique dans le Bassin du Nord mais sollicite la capacité de chantier.'},
   {label:'Partager publiquement le succès avec le maire et évaluer l’usage réel',region:4,fx:{trust:.95,calm:.75},regDelta:[0,0,0,0,2.5,0],cost:0,note:'Renforce la confiance territoriale sans bataille de communication ; bilan d’usage publié dans 2 trimestres.'}
  ]}
]

const NEIGHBOR_EVENTS=[
 {id:'lydor_tarif',neighbor:'lydor',title:'Lydor · Révision des contrats gaziers',
  text:'L’Alliance marchande au pouvoir au Lydor souhaite renégocier les volumes d’exportation de gaz et propose un élargissement des échanges d’équipements.',
  region:1,fx:{power:-.6,trade:.4}},
 {id:'valmont_sante',neighbor:'valmont',title:'Valmont · Coopération hospitalière transfrontalière',
  text:'La Confédération de Valmont ouvre des conventions de formation et d’accueil d’internes bénéficiant aux Hautes-Terres et au Val des Sources.',
  region:4,fx:{service:.7,skill:.45}},
 {id:'marea_port',neighbor:'marea',title:'Maréa · Ligne maritime rapide vers Port-Azurine',
  text:'Le Royaume de Maréa lance une liaison maritime commerciale accrue avec la Côte d’Azurine, stimulant l’activité portuaire.',
  region:2,fx:{trade:.85,growth:.22}},
 {id:'severie_frontiere',neighbor:'severie',title:'Sévérie · Afflux à la frontière sud-est',
  text:'Des tensions économiques en Union de Sévérie accroissent les demandes d’asile et de passage à la frontière du Val des Sources. Les communes d’accueil demandent une coordination claire.',
  region:5,fx:{asylumFlow:4500,calm:-1.1}}
]

function resolveLocalChoice(s,optIdx){
 const d=s.terr?.localChoice
 check(d&&!d.done&&int(optIdx,0,d.options.length-1),'Dossier territorial déjà clos.')
 const i=s.me,p=s.parties[i],gov=inPower(s),opt=d.options[optIdx]
 spend(s,i,1)
 d.done=true;d.picked=optIdx
 const mult=gov?1:.45
 for(const [k,v] of Object.entries(opt.fx)){
  s.shock[k]=(s.shock[k]||0)+v*mult
 }
 if(gov&&opt.cost>0)s.shock.cost=(s.shock.cost||0)+opt.cost
 opt.regDelta.forEach((v,j)=>{if(v)s.regional[j]=limit((s.regional[j]||0)+v*mult,-16,16)})
 p.local[opt.region]+=2.2
 addRegionHistory(s,opt.region,p.tag+' : '+opt.label+(gov?'':' (soutien public depuis l’opposition)')+'.')
 log(s,d.title+' · '+p.tag,opt.label+' · '+opt.note,'société')
 setFeedback(s,d.title,'Immédiat : position enregistrée pour '+REGION_DATA[opt.region].name+(gov&&opt.cost?' (engagement ponctuel '+fmt(opt.cost,2)+' Md C)':'')+'.','En attente : les effets sur l’emploi, l’opinion locale et la carte apparaîtront à la clôture du trimestre.','Atlas → '+REGION_DATA[opt.region].name)
}

function openTerritoriesQuarter(s){
 if(!s.terr)s.terr=initTerritories(s)
 // Déclenche Bréval si forge1 s'ouvre
 if(s.crisis?.id==='forge1')triggerBreval(s)
 // Si Bréval est en cours, évalue la mobilisation autonome des salariés
 const b=s.terr.breval
 if(b.stage>=1&&!b.resolved){
  if(s.t>=b.openedAt+1&&b.stage<3){
   b.stage=Math.max(b.stage,2)
   if((s.m.tension>52||b.refusedAid)&&s.organisation>=1.5){
    s.terr.regions[1].mob=limit(s.terr.regions[1].mob+8,0,40)
    b.timeline.push({t:s.t,text:'Les salariés et syndicats de Bréval organisent une marche dans le Bassin du Nord.'})
    addRegionHistory(s,1,'Mobilisation des salariés des aciéries dans les rues de Bréval.')
    log(s,'Mobilisation à Bréval','Les représentants syndicaux du Bassin du Nord rassemblent les salariés pour obtenir des engagements écrits sur les deux lignes.','société')
   }
  }
 }
 // Opportunité territoriale ou arbitrage de localisation (occasionnel, ~28 % des trimestres calmes, non répétitif)
 s.terr.localChoice=null
 if(s.t>s.start&&random(s,'world')<.28){
  const avail=LOCAL_DOSSIERS.filter(d=>s.t-(s.seen['loc_'+d.id]??-20)>=12)
  if(avail.length){
   const pick=avail[Math.floor(random(s,'world')*avail.length)]
   s.seen['loc_'+pick.id]=s.t
   s.terr.localChoice={...clone(pick),done:false,picked:null,t:s.t}
   addRegionHistory(s,pick.region,pick.title+' : arbitrage territorial ouvert.')
   log(s,pick.title,pick.text,'pays')
  }
 }
 // Événement discret d'un des 4 voisins (~18 % par trimestre)
 s.terr.neighborEvent=null
 if(s.t>s.start&&random(s,'world')<.18){
  const ne=NEIGHBOR_EVENTS[Math.floor(random(s,'world')*NEIGHBOR_EVENTS.length)]
  if(s.t-(s.seen['nb_'+ne.id]??-20)>=10){
   s.seen['nb_'+ne.id]=s.t
   s.terr.neighborEvent={...ne,t:s.t}
   for(const [k,v] of Object.entries(ne.fx))s.shock[k]=(s.shock[k]||0)+v
   addRegionHistory(s,ne.region,ne.title+'.')
   log(s,ne.title,ne.text,'pays')
  }
 }
 // Mobilisations autonomes remontant des villes si tension locale élevée
 for(const j of REGION_IDS){
  s.terr.regions[j].mob=Math.max(0,(s.terr.regions[j].mob||0)*.82)
  const st=regionStats(s,j)
  if(st.mobilization>=76&&s.t-(s.seen['mob_'+j]??-10)>=6&&random(s,'world')<.35){
   s.seen['mob_'+j]=s.t
   const city=REGION_DATA[j].cities[0].name
   const cause=j===1?'l’emploi industriel':j===4?'les urgences hospitalières':j===0?'les loyers et services':j===2?'les conditions portuaires et saisonnières':j===3?'l’eau et les transports ruraux':'le coût de la vie'
   s.terr.regions[j].alert={id:'mob_'+j+'_'+s.t,city,title:'Mobilisation locale à '+city,actor:'Collectifs citoyens & syndicats',severity:'moyenne',t:s.t,
    detail:'Des cortèges s’organisent à '+city+' autour de '+cause+' (indice local de mobilisation : '+st.mobilization+'/100).'}
   addRegionHistory(s,j,'Manifestation à '+city+' autour de '+cause+'.')
   log(s,'Cortège à '+city,'Des syndicats et associations de '+REGION_DATA[j].name+' se mobilisent autour de '+cause+'.','société')
  }
 }
}

function tickTerritories(s){
 if(!s.terr)return
 resolveBreval(s)
 // Mises à jour autonomes des entreprises selon la conjoncture (y compris bonnes nouvelles !)
 for(const c of s.terr.companies){
  if(c.id==='ferronord'&&s.terr.breval.stage>=1&&!s.terr.breval.resolved)continue
  if(s.m.growth>=2.0&&c.status!=='expansion'&&random(s,'world')<.12){
   c.status='expansion';c.note='Carnets de commandes en hausse sur le site de '+c.city+' (+embauches progressives).';c.lastUpdate=s.t
   s.regional[c.region]=limit((s.regional[c.region]||0)+1.2,-16,16)
   addRegionHistory(s,c.region,c.short+' annonce des recrutements à '+c.city+'.')
  }else if(s.m.growth<0.2&&s.m.inflation>5.5&&c.status==='stable'&&random(s,'world')<.1){
   c.status='tension';c.note='Marges comprimées à '+c.city+' : la direction réclame une visibilité sur les coûts.';c.lastUpdate=s.t
  }else if(c.status==='tension'&&s.m.growth>1.0){
   c.status='stable';c.note='Activité stabilisée sur le site de '+c.city+'.';c.lastUpdate=s.t
  }
 }
}
