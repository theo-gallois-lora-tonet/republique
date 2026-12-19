// V3 : Échiquier des 22 personnalités, 6 origines, 4 traits dynamiques, surnom de presse,
// 5 niveaux d'envergure, 15 médailles SVG, 6 vignettes éditoriales, Une du Courrier, Conseillère & Checklist.

const ORIGINS=[
 {id:'maire',name:'Élu local / Maire',tag:'Ancrage de terrain',desc:'Issu des collectivités et du dialogue quotidien avec les maires et habitants.',bonus:'Proximité territoriale et crédit auprès des barons régionaux.'},
 {id:'syndicat',name:'Responsable syndical',tag:'Monde du travail',desc:'Habitué des négociations sociales, des usines et des dossiers d’emploi.',bonus:'Écoute naturelle des syndicats et sensibilité aux clauses sociales.'},
 {id:'entrepreneur',name:'Entrepreneur / PME',tag:'Économie réelle',desc:'Dirigeant d’entreprise attaché à la compétitivité, à l’investissement et aux comptes.',bonus:'Crédit économique auprès des PME, des chambres et du patronat.'},
 {id:'haut_fonc',name:'Haut fonctionnaire',tag:'Maîtrise de l’État',desc:'Ancien cadre des finances publiques ou du Conseil, rompu aux textes et au budget.',bonus:'Rigueur institutionnelle et crédibilité sur les lois de finances.'},
 {id:'associatif',name:'Militant associatif',tag:'Société civile',desc:'Porté par les collectifs citoyens, l’écologie, le logement ou la solidarité.',bonus:'Dynamique citoyenne sur L’Agora et mobilisation de proximité.'},
 {id:'universitaire',name:'Économiste / Universitaire',tag:'Expertise publique',desc:'Chercheur habitué aux débats de fond, aux médias et à l’évaluation des politiques.',bonus:'Pédagogie solide en interview et respect des éditorialistes.'}
]

const ENVERGURES=[
 {level:1,code:'outsider',title:'Outsider',sub:'Mouvement en construction, en quête de percée nationale.',minScore:0,badge:'#6a7a89'},
 {level:2,code:'montante',title:'Figure montante',sub:'Voix reconnue au Parlement et dans le débat public d’Astrée.',minScore:18,badge:'#2d7d8a'},
 {level:3,code:'incontournable',title:'Acteur incontournable',sub:'Poids lourd de l’Assemblée dont chaque arbitrage compte.',minScore:42,badge:'#2965a4'},
 {level:4,code:'pilier',title:'Pilier de la République',sub:'Référence gouvernementale ou d’alternance installée dans la durée.',minScore:68,badge:'#9c6d27'},
 {level:5,code:'historique',title:'Figure historique',sub:'Trajectoire marquante ayant durablement transformé la République d’Astrée.',minScore:92,badge:'#8f1d38'}
]

// 13 personnalités non partisanes (+ 9 chefs de partis = 22 personnalités nommées)
const NON_PARTY_FIGURES=[
 // Institutions (3)
 {id:'fig_cour',name:'Solène Delcourt',role:'Présidente de la Cour constitutionnelle',circle:'institutions',region:0,
  portrait:'fig_cour',baseTrust:58,bio:'Garante de la Constitution, des libertés publiques et de la régularité des lois.',
  axisPref:[0,-2,0,0,-2],influence:'Contrôle de constitutionnalité et crédibilité institutionnelle.'},
 {id:'fig_banque',name:'Benoît Vasseur',role:'Gouverneur de la Banque d’Astrée',circle:'institutions',region:0,
  portrait:'fig_banque',baseTrust:54,bio:'Surveille l’inflation, la soutenabilité de la dette et le climat des marchés.',
  axisPref:[2,0,1,-1,1],influence:'Confiance économique et coût de refinancement.'},
 {id:'fig_assemblee',name:'Marc-Antoine Fabre',role:'Président de l’Assemblée nationale',circle:'institutions',region:0,
  portrait:'fig_assemblee',baseTrust:56,bio:'Arbitre les débats en séance, la recevabilité des amendements et le calendrier.',
  axisPref:[0,0,0,0,-1],influence:'Fluidité des débats parlementaires et climat institutionnel.'},
 // Territoires / Barons régionaux (4)
 {id:'fig_valroyal',name:'Claire-Lise Garnier',role:'Maire de Val-Royal',circle:'territoires',region:0,
  portrait:'fig_valroyal',baseTrust:52,bio:'Voix influente de la capitale sur le logement, les transports et les universités.',
  axisPref:[-1,-1,-1,-1,-1],influence:'Relais local décisif en Grand-Val.'},
 {id:'fig_nord',name:'Fatima Benmansour',role:'Présidente du Bassin du Nord',circle:'territoires',region:1,
  portrait:'fig_nord',baseTrust:50,bio:'Défend l’industrie, Bréval, la reconversion et les équipements publics du Nord.',
  axisPref:[-2,0,1,1,-1],influence:'Implantation et apaisement dans le Bassin du Nord.'},
 {id:'fig_azurine',name:'Luciano Moretti',role:'Maire de Port-Azurine',circle:'territoires',region:2,
  portrait:'fig_azurine',baseTrust:51,bio:'Pilote l’interface maritime avec Maréa, le terminal gazier et la protection littorale.',
  axisPref:[1,1,0,-1,0],influence:'Commerce portuaire et ancrage sur la Côte d’Azurine.'},
 {id:'fig_hautes',name:'Odile Maréchal',role:'Sénatrice des Hautes-Terres',circle:'territoires',region:4,
  portrait:'fig_hautes',baseTrust:53,bio:'Porte-parole des communes rurales sur la santé de proximité et les forêts de Belval.',
  axisPref:[0,1,0,1,-2],influence:'Ancrage rural en Hautes-Terres et Plaines centrales.'},
 // Syndicats & Patronat (3)
 {id:'fig_syndicat',name:'Kamel Haddad',role:'Secrétaire général de la CSIA',circle:'social',region:1,
  portrait:'fig_syndicat',baseTrust:48,bio:'Premier syndicat industriel et hospitalier, en première ligne sur les salaires et Bréval.',
  axisPref:[-2,-1,0,1,-2],influence:'Climat social, mobilisation ouvrière et accords salariaux.'},
 {id:'fig_patronat',name:'Valérie Deschamps',role:'Présidente du Patronat d’Astrée',circle:'social',region:0,
  portrait:'fig_patronat',baseTrust:48,bio:'Représente PME et grands groupes sur la fiscalité, l’énergie et les recrutements.',
  axisPref:[2,1,1,-1,1],influence:'Confiance des entreprises et climat d’investissement.'},
 {id:'fig_ferronord',name:'Marc Verneuil',role:'Directeur général · FerroNord SA',circle:'social',region:1,
  portrait:'fig_ferronord',baseTrust:45,bio:'Dirige les aciéries de Bréval ; attend visibilité énergétique et commandes ferroviaires.',
  axisPref:[1,0,2,0,1],influence:'Issue industrielle du dossier de Bréval et emploi sidérurgique.'},
 // Médias & Éditorialistes (3)
 {id:'fig_courrier',name:'Élodie Chassagne',role:'Rédactrice en chef · Le Courrier d’Astrée',circle:'medias',region:0,
  portrait:'fig_courrier',baseTrust:54,bio:'Journaliste de référence ; confronte les dirigeants à leurs chiffres et promesses passées.',
  axisPref:[0,-1,0,0,-1],influence:'Écho éditorial, crédibilité et couverture des réformes.'},
 {id:'fig_radio',name:'Thomas Lefèvre',role:'Présentateur · Radio Astrée Matinale',circle:'medias',region:0,
  portrait:'fig_radio',baseTrust:52,bio:'Intervieweur direct au ton vif, redouté pour ses relances sur les esquives.',
  axisPref:[0,0,0,0,0],influence:'Visibilité rapide et dynamique auprès de l’opinion.'},
 {id:'fig_agora',name:'Salomé Béranger',role:'Éditorialiste politique · L’Agora',circle:'medias',region:5,
  portrait:'fig_agora',baseTrust:50,bio:'Décrypte les tendances numériques, les campagnes locales et les revirements idéologiques.',
  axisPref:[-1,-1,-1,-1,-1],influence:'Amplification sur L’Agora et électorat jeune/urbain.'}
]

const FIGURE_CIRCLES=[
 {id:'all',label:'Toutes (22)'},
 {id:'partis',label:'Chefs de partis (9)'},
 {id:'institutions',label:'Institutions (3)'},
 {id:'territoires',label:'Territoires (4)'},
 {id:'social',label:'Syndicats & Patronat (3)'},
 {id:'medias',label:'Médias (3)'}
]

// 15 Médailles / Jalons SVG (débloqués automatiquement sur des faits réels)
const MEDALS=[
 {id:'first_vote',title:'Première séance',desc:'Participer à un premier scrutin parlementaire.',icon:'vote',tone:'#2965a4',
  test:s=>s.votes.length>=1},
 {id:'first_law',title:'Législateur',desc:'Porter une première loi jusqu’à son adoption.',icon:'scroll',tone:'#146653',
  test:s=>s.parties[s.me].passed>=1},
 {id:'reformer',title:'Grand réformateur',desc:'Faire promulguer au moins 3 textes majeurs.',icon:'star',tone:'#9c6d27',
  test:s=>s.parties[s.me].passed>=3},
 {id:'coalition_builder',title:'Bâtisseur de coalition',desc:'Investir et conduire un gouvernement en tant que Premier ministre.',icon:'crown',tone:'#10283f',
  test:s=>s.gov?.pm===s.me},
 {id:'promise_keeper',title:'Parole tenue',desc:'Respecter un engagement de coalition ou de programme électoral.',icon:'check',tone:'#146653',
  test:s=>(s.gov?.pledges?.some(q=>q.status==='tenu'))||(s.parties[s.me].promises?.some(q=>q.done))},
 {id:'breval_savior',title:'Défenseur de Bréval',desc:'Obtenir le maintien intégral des deux lignes d’acier de Bréval.',icon:'anvil',tone:'#2d7d8a',
  test:s=>s.terr?.breval?.outcome==='saved_all'},
 {id:'fiscal_guardian',title:'Gardien des comptes',desc:'Maintenir la dette sous 82 % du PIB et l’inflation sous 3,5 % après 4 trimestres.',icon:'scale',tone:'#9c6d27',
  test:s=>s.t-s.start>=4&&debtPct(s.m)<=82&&s.m.inflation<=3.5},
 {id:'opposition_voice',title:'Stratège d’opposition',desc:'Gagner au moins 4 sièges ou contester un texte depuis l’opposition.',icon:'shield',tone:'#8f1d38',
  test:s=>!inPower(s)&&((s.parties[s.me].seats-(s.initialSeats??0))>=4||(s.parties[s.me].attacks?.length||0)>=1)},
 {id:'breakthrough',title:'Percée historique',desc:'Démarrer à 0 siège hors Assemblée et décrocher vos premiers députés.',icon:'rocket',tone:'#b84055',
  test:s=>(s.initialSeats??s.initial[s.me]??0)===0&&s.parties[s.me].seats>=1},
 {id:'media_tribune',title:'Tribun des médias',desc:'Mener au moins 3 interventions presse, Studio Médias ou L’Agora avec crédibilité ≥ 55.',icon:'mic',tone:'#654d87',
  test:s=>((s.press?.studioCount||0)+(s.press?.agora?.filter(x=>x.actor===s.me).length||0))>=3&&s.parties[s.me].cred>=55},
 {id:'networker',title:'Rassembleur du réseau',desc:'Gagner la confiance (≥ 68/100) d’au moins 3 personnalités non partisanes.',icon:'network',tone:'#2d7d8a',
  test:s=>Object.values(s.figures||{}).filter(f=>f.trust>=68).length>=3},
 {id:'founder',title:'Fondateur',desc:'Fonder un nouveau mouvement politique en cours de carrière.',icon:'flag',tone:'#aa5128',
  test:s=>s.me>=profiles.length&&!(s.config?.founder||s.mode===4)},
 {id:'president_seat',title:'Chef de l’État',desc:'Remporter l’élection présidentielle d’Astrée.',icon:'laurel',tone:'#9c6d27',
  test:s=>s.president===s.me&&s.t>s.start},
 {id:'territorial',title:'Ancrage national',desc:'Atteindre une implantation ≥ 5 dans au moins 3 régions d’Astrée.',icon:'map',tone:'#22816b',
  test:s=>s.parties[s.me].local.filter(v=>v>=5).length>=3},
 {id:'longevity',title:'Endurance républicaine',desc:'Achever une législature complète (législatives disputées).',icon:'pillar',tone:'#10283f',
  test:s=>!!s.lastElection||s.phase==='bilan'}
]

function medalSvg(icon,tone='#9c6d27',unlocked=true,size=42){
 const paths={
  vote:'M6 16h12v4H6zM8 16l-2-4 6-6 6 6-2 4',
  scroll:'M7 4h10v14a2 2 0 0 1-2 2H7V4zm0 0a2 2 0 0 0-2 2v12',
  star:'M12 4l2.4 5 5.6.8-4 3.9.9 5.5-4.9-2.6-4.9 2.6.9-5.5-4-3.9 5.6-.8z',
  crown:'M4 17l2-9 6 4 6-4 2 9H4z',
  check:'M5 12l5 5 9-9',
  anvil:'M4 10h16l-3 5H7l-3-5zm4 5v4h8v-4',
  scale:'M12 4v15M6 8h12M6 8l-2 5h4l-2-5zm12 0l-2 5h4l-2-5z',
  shield:'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z',
  rocket:'M12 3c4 3 5 7 5 11l-5 3-5-3c0-4 1-8 5-11zm0 14v4',
  mic:'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zm-5 8a5 5 0 0 0 10 0m-5 5v4',
  network:'M12 6a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zm-6 9a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm12 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10.5 10.5L7 15m6.5-4.5L17 15',
  flag:'M6 20V4q4 2.5 8 0t6 0v9q-4-2.5-8 0t-6 0',
  laurel:'M7 18c-3-3-3-9 1-13M17 18c3-3 3-9-1-13M9 19h6M12 6l1.5 3.2 3.5.5-2.5 2.4.6 3.4-3.1-1.6-3.1 1.6.6-3.4-2.5-2.4 3.5-.5z',
  map:'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2V6zm5-2v14m6-12v14',
  pillar:'M5 7h14M6 19h12M8 7v12m4-12v12m4-12v12'
 }
 const bg=unlocked?tone:'#b8c1c9',rim=unlocked?'#e8c384':'#d4dbe0'
 return `<svg class="medalSvg ${unlocked?'':'locked'}" width="${size}" height="${size}" viewBox="0 0 44 44" role="img" aria-label="${esc(icon)}">
  <circle cx="22" cy="22" r="20" fill="${bg}" stroke="${rim}" stroke-width="2.4"/>
  <circle cx="22" cy="22" r="16.5" fill="none" stroke="#ffffff44" stroke-width="1"/>
  <g transform="translate(10,10)" fill="none" stroke="#fffdf7" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[icon]||paths.star}"/></g>
 </svg>`
}

// 6 Vignettes éditoriales SVG pour les grands thèmes (Parlement, Crise/Bréval, Médias, Diplomatie, Campagne, Budget)
function themeVignetteSvg(theme='parlement',w=148,h=92){
 const map={
  parlement:`<rect width="148" height="92" rx="8" fill="#10283f"/>
   <path d="M18,76 H130 M26,38 L74,16 L122,38 Z" fill="none" stroke="#e8c384" stroke-width="2"/>
   <path d="M36,40 V72 M55,40 V72 M74,40 V72 M93,40 V72 M112,40 V72" stroke="#f4ebd6" stroke-width="4"/>
   <path d="M24,76 Q74,50 124,76" fill="none" stroke="#e8c384" stroke-width="1.5" stroke-dasharray="3 3"/>`,
  crise:`<rect width="148" height="92" rx="8" fill="#2c1c24"/>
   <path d="M14,76 H134 M24,76 V42 L44,52 V42 L64,52 V76 Z" fill="#4f2d38" stroke="#e8c384" stroke-width="1.8"/>
   <path d="M78,76 V28 H94 V76 M102,76 V36 H116 V76" fill="#3a232b" stroke="#e8c384" stroke-width="1.6"/>
   <path d="M84,26 Q90,14 102,16 Q112,12 120,18" fill="none" stroke="#f0d5a3" stroke-width="2" stroke-linecap="round"/>
   <circle cx="122" cy="64" r="9" fill="#b84055" stroke="#fffdf7" stroke-width="1.5"/><text x="122" y="68" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">!</text>`,
  medias:`<rect width="148" height="92" rx="8" fill="#182e44"/>
   <rect x="20" y="16" width="66" height="60" rx="4" fill="#fffdf6" stroke="#e8c384" stroke-width="1.8"/>
   <line x1="28" y1="26" x2="78" y2="26" stroke="#10283f" stroke-width="3"/><line x1="28" y1="36" x2="74" y2="36" stroke="#9c6d27" stroke-width="2"/>
   <line x1="28" y1="46" x2="76" y2="46" stroke="#6c7a89" stroke-width="2"/><line x1="28" y1="54" x2="68" y2="54" stroke="#6c7a89" stroke-width="2"/>
   <rect x="104" y="24" width="18" height="30" rx="9" fill="#e8c384" stroke="#10283f" stroke-width="1.6"/>
   <path d="M97,46 A16,16 0 0 0 129,46 M113,62 V74 M103,74 H123" fill="none" stroke="#fffdf6" stroke-width="2" stroke-linecap="round"/>`,
  diplomatie:`<rect width="148" height="92" rx="8" fill="#163547"/>
   <circle cx="74" cy="46" r="30" fill="#1f4c63" stroke="#e8c384" stroke-width="1.8"/>
   <ellipse cx="74" cy="46" rx="14" ry="30" fill="none" stroke="#e8c384" stroke-width="1.3"/>
   <path d="M44,46 H104 M49,32 Q74,38 99,32 M49,60 Q74,54 99,60" fill="none" stroke="#f0d5a3" stroke-width="1.2"/>
   <path d="M22,26 L36,20 L36,34 Z M126,64 L112,58 L112,72 Z" fill="#e8c384"/>`,
  campagne:`<rect width="148" height="92" rx="8" fill="#1b3048"/>
   <path d="M22,74 L46,44 H102 L126,74 Z" fill="#2c4a6b" stroke="#e8c384" stroke-width="1.6"/>
   <rect x="64" y="34" width="20" height="24" rx="2" fill="#e8c384" stroke="#10283f" stroke-width="1.5"/>
   <path d="M74,16 V34 M74,18 L96,24 L74,30 Z" fill="#b84055" stroke="#fffdf6" stroke-width="1.3"/>
   <circle cx="38" cy="70" r="5" fill="#f3d396"/><circle cx="56" cy="72" r="5" fill="#f3d396"/><circle cx="92" cy="72" r="5" fill="#f3d396"/><circle cx="110" cy="70" r="5" fill="#f3d396"/>`,
  budget:`<rect width="148" height="92" rx="8" fill="#152b3f"/>
   <path d="M24,72 H126 M24,20 V72" stroke="#e8c384" stroke-width="2"/>
   <rect x="36" y="46" width="14" height="26" fill="#2d7d8a"/><rect x="58" y="36" width="14" height="36" fill="#c58921"/>
   <rect x="80" y="28" width="14" height="44" fill="#146653"/><rect x="102" y="40" width="14" height="32" fill="#b84055"/>
   <polyline points="32,54 65,38 87,24 114,34" fill="none" stroke="#fffdf6" stroke-width="2" stroke-linecap="round"/>`
 }
 return `<svg class="vignetteSvg" width="${w}" height="${h}" viewBox="0 0 148 92" aria-hidden="true">${map[theme]||map.parlement}</svg>`
}

function defaultPillarsFor(p){
 const out=[]
 for(const g of (p.goals||[0,3,7])){
  const found=Object.values(policies).find(pol=>pol.area===g&&!out.includes(pol.id))
  if(found)out.push(found.id)
 }
 for(const fallback of ['hopital','rail','aide','pme']){
  if(out.length>=3)break
  if(!out.includes(fallback))out.push(fallback)
 }
 return out.slice(0,3)
}

function defaultSloganFor(p){
 const x=p.x||[0,0,0,0,0]
 if(x[0]<=-2)return 'Protéger les salaires, défendre les services publics'
 if(x[2]<=-2)return 'Accélérer la transition, préparer l’Astrée de demain'
 if(x[0]>=2)return 'Libérer l’activité, maîtriser les comptes publics'
 if(x[1]>=2&&x[3]>=2)return 'Protéger nos frontières, restaurer l’autorité'
 if(x[4]<=-2)return 'Rendre la parole aux territoires et aux citoyens'
 return 'Rassembler Astrée autour de résultats concrets'
}

// Migration idempotente V3 : garantit 100 % des champs V3 sur toute partie (neuve, V2 ou migrée V1) sans jamais consommer s.rng !
function ensureV3(s){
 if(!s)return s
 const p=s.parties?.[s.me]
 if(!s.profile){
  const cfg=s.config||{}
  const pid=cfg.portraitId||(s.me>=0&&s.me<=8?'party_'+s.me:PORTRAIT_GALLERY[0].id)
  s.profile={
   portraitId:pid,
   originId:cfg.originId||'maire',
   slogan:cfg.slogan||(p?defaultSloganFor(p):'Servir la République d’Astrée'),
   pillars:Array.isArray(cfg.pillars)&&cfg.pillars.length===3?cfg.pillars.slice():(p?defaultPillarsFor(p):['hopital','rail','aide']),
   advisorOn:cfg.advisorOn!==undefined?!!cfg.advisorOn:(s.mode===0||diffKey(s.diff)==='decouverte')
  }
 }
 if(!s.profile.pillars||s.profile.pillars.length!==3)s.profile.pillars=p?defaultPillarsFor(p):['hopital','rail','aide']
 if(!s.profile.slogan)s.profile.slogan=p?defaultSloganFor(p):'Servir la République d’Astrée'
 if(!s.figures){
  s.figures={}
  const orig=s.profile.originId||'maire'
  for(const f of NON_PARTY_FIGURES){
   let base=f.baseTrust
   if(p){
    const dist=distance(p.x,f.axisPref)
    base=Math.round(limit(base+(1.6-dist)*5,18,84))
   }
   if(orig==='maire'&&f.circle==='territoires')base=limit(base+8,10,95)
   if(orig==='syndicat'&&f.id==='fig_syndicat')base=limit(base+10,10,95)
   if(orig==='entrepreneur'&&f.id==='fig_patronat')base=limit(base+10,10,95)
   if(orig==='haut_fonc'&&f.circle==='institutions')base=limit(base+8,10,95)
   if(orig==='associatif'&&f.id==='fig_agora')base=limit(base+9,10,95)
   if(orig==='universitaire'&&f.circle==='medias')base=limit(base+7,10,95)
   s.figures[f.id]={trust:base,lastAct:-10,mem:[{t:s.t,d:0,why:'Prise de contact initiale en '+date(s.t)}]}
  }
 }
 if(!s.milestones)s.milestones={unlocked:[],recent:[]}
 if(!s.press)s.press=initPress()
 if(s.press.studioCount===undefined)s.press.studioCount=0
 if(s.press.lastStudioT===undefined)s.press.lastStudioT=-10
 if(!s.press.lastReview)s.press.lastReview=null
 if(typeof ensureV4==='function')ensureV4(s)
 return s
}

function checkMilestones(s){
 ensureV3(s)
 const newly=[]
 for(const m of MEDALS){
  if(!s.milestones.unlocked.includes(m.id)&&m.test(s)){
   s.milestones.unlocked.push(m.id)
   newly.push(m.id)
  }
 }
 if(newly.length)s.milestones.recent=newly
 return newly
}

function computeEnvergure(s){
 ensureV3(s)
 const p=s.parties[s.me]
 const seatsVal=p.seats
 const passed=p.passed||0
 const quarters=Math.max(0,s.t-s.start)
 const unlocked=s.milestones?.unlocked?.length||0
 const score=Math.round(
  seatsVal*1.25+
  passed*9+
  (s.gov?.pm===s.me?22:inPower(s)?12:0)+
  (s.president===s.me?26:0)+
  Math.max(0,p.cred-45)*.6+
  unlocked*3.5+
  quarters*1.2
 )
 let cur=ENVERGURES[0]
 for(const e of ENVERGURES)if(score>=e.minScore)cur=e
 const next=ENVERGURES.find(e=>e.level===cur.level+1)||null
 const progress=next?Math.round(limit((score-cur.minScore)/(next.minScore-cur.minScore)*100,0,100)):100
 return {...cur,score,next,progress}
}

// 4 traits dynamiques + surnom de presse évolutif calculés sur les faits réels de la partie
function computeTraitsAndNickname(s){
 ensureV3(s)
 const p=s.parties[s.me],m=s.m
 const avgTrust=s.parties.length>1?sum(s.parties.filter(q=>q.id!==s.me).map(q=>q.trust[s.me]??50))/(s.parties.length-1):50
 const localAvg=sum(p.local)/REGION_IDS.length
 const pragmatisme=Math.round(limit(38+avgTrust*.45-(p.rupture||0)*6+(s.gov?.pledges?.filter(q=>q.status==='tenu').length||0)*7,12,96))
 const fermete=Math.round(limit(42+Math.abs(p.x[0])*5+Math.abs(p.x[1])*5+(p.passed||0)*6-(s.press?.inbox?.filter(x=>x.dodgeQuote).length||0)*8,15,96))
 const proximite=Math.round(limit(32+localAvg*5.5+(s.terr?.breval?.visited?12:0)+(p.supporters||1200)/240,14,96))
 const stratege=Math.round(limit(36+(p.cred-40)*.8+(p.seats-(s.initialSeats??p.seats))*2.5+(s.gov?.pm===s.me?16:0)+(p.passed||0)*5,15,96))
 const traits=[
  {id:'stratege',label:'Sens stratégique',value:stratege,desc:'Capacité à assembler des majorités et transformer vos priorités.'},
  {id:'pragmatisme',label:'Pragmatisme',value:pragmatisme,desc:'Crédit auprès des partenaires et tenue des compromis.'},
  {id:'fermete',label:'Fermeté de cap',value:fermete,desc:'Lisibilité doctrinale et résistance sous pression.'},
  {id:'proximite',label:'Ancrage terrain',value:proximite,desc:'Présence régionale, adhérents et lien aux bassins.'}
 ]
 let nickname='Voix nouvelle d’Astrée'
 if(s.president===s.me)nickname='Gardien des institutions'
 else if(s.terr?.breval?.outcome==='saved_all')nickname='Le défenseur de Bréval'
 else if((s.initialSeats??s.initial[s.me]??0)===0&&p.seats>=1)nickname='Le phénomène hors-système'
 else if(s.gov?.pm===s.me&&pragmatisme>=66)nickname='Le bâtisseur patient'
 else if(s.gov?.pm===s.me&&fermete>=70)nickname='Le capitaine de fer'
 else if(!inPower(s)&&(p.attacks?.length||0)>=1)nickname='Le procureur de l’hémicycle'
 else if(debtPct(m)<=82&&s.t-s.start>=2)nickname='L’architecte des comptes'
 else if(proximite>=65)nickname='La figure des territoires'
 else if(p.cred>=65)nickname='La voix crédible'
 else if(p.cred<=40)nickname='L’équilibriste contesté'
 return {traits,nickname}
}

// Toutes les 22 personnalités unifiées (9 chefs + 13 non partisanes)
function allFigures(s){
 ensureV3(s)
 const me=s.parties[s.me]
 const partyFigs=s.parties.slice(0,9).map(q=>({
  id:'party_'+q.id,
  partyId:q.id,
  isParty:true,
  isMe:q.id===s.me,
  name:q.leader,
  role:(s.gov?.pm===q.id?'Premier ministre · ':s.president===q.id?'Président · ':'Chef de parti · ')+q.name+' ('+q.tag+')',
  circle:'partis',
  region:q.homeRegion??0,
  portrait:partyPortraitId(s,q.id),
  color:q.color,
  trust:q.id===s.me?100:Math.round(q.trust[s.me]??50),
  proximity:q.id===s.me?100:closeness(me,q),
  bio:q.line+' · '+q.orientation+' · '+q.seats+' sièges ('+partyStatus(q)+').',
  influence:q.alliesHint?'Alliances naturelles : '+q.alliesHint:'Acteur parlementaire.',
  mem:(q.mem||[]).filter(m=>m.to===s.me).slice(0,6)
 }))
 const extFigs=NON_PARTY_FIGURES.map(f=>{
  const st=s.figures[f.id]||{trust:f.baseTrust,mem:[]}
  return {
   ...f,
   isParty:false,
   isMe:false,
   color:f.circle==='institutions'?'#10283f':f.circle==='territoires'?'#2d7d8a':f.circle==='social'?'#9c6d27':'#654d87',
   trust:Math.round(st.trust),
   proximity:Math.round(limit(100-distance(me.x,f.axisPref)*24,8,96)),
   mem:(st.mem||[]).slice(0,6)
  }
 })
 return [...partyFigs,...extFigs]
}

// Action directe envers une personnalité non partisane (1 PA, effets réalistes et mémorisés)
function figureAction(s,payload){
 ensureV3(s)
 const {id,kind}=payload||{}
 const spec=NON_PARTY_FIGURES.find(f=>f.id===id)
 check(spec,'Personnalité introuvable.')
 const st=s.figures[id],p=s.parties[s.me]
 check(st.lastAct<s.t,'Vous avez déjà sollicité '+spec.name+' ce trimestre.')
 check(['consult','rallySupport','pressBrief'].includes(kind),'Action relationnelle invalide.')
 spend(s,s.me,1)
 st.lastAct=s.t
 let delta=0,msg='',pending='',where='Mon parti → Personnalités'
 if(kind==='consult'){
  delta=6+Math.round((closeness({x:p.x},{x:spec.axisPref})-50)/18)
  delta=limit(delta,2,10)
  st.trust=limit(st.trust+delta,5,98)
  p.cred=limit(p.cred+1.2)
  st.mem.unshift({t:s.t,d:delta,why:'Consultation privée constructive'})
  msg='Immédiat : entretien avec '+spec.name+' (+'+delta+' confiance, +1,2 crédibilité).'
  pending='À suivre : son appui renforce votre crédit dans son cercle ('+spec.circle+').'
 }else if(kind==='rallySupport'){
  check(st.trust>=48,'Confiance insuffisante (≥ 48 requis) : menez d’abord une consultation privée.')
  delta=4
  st.trust=limit(st.trust+delta,5,98)
  if(spec.circle==='territoires'){
   p.local[spec.region]+=2.4
   msg='Immédiat : soutien de terrain de '+spec.name+' en '+REGION_DATA[spec.region].name+' (+2,4 implantation).'
   pending='À suivre : vos intentions régionales progressent dans ce territoire.'
   where='Pays → Atlas d’Astrée'
  }else if(spec.circle==='social'){
   s.shock.calm=(s.shock.calm||0)+(spec.id==='fig_syndicat'?1.6:.8)
   if(spec.id==='fig_patronat')s.m.confidence=limit(s.m.confidence+1.6)
   if(spec.id==='fig_ferronord'&&s.terr?.breval&&!s.terr.breval.resolved)s.terr.breval.visited=true
   msg='Immédiat : dialogue social avec '+spec.name+' (apaisement / confiance renforcés).'
   pending='À suivre : climat social et industriel amélioré à la clôture.'
  }else if(spec.circle==='institutions'){
   s.m.institutions=limit(s.m.institutions+1.8)
   p.cred=limit(p.cred+1.8)
   msg='Immédiat : échange institutionnel avec '+spec.name+' (+1,8 institutions, +1,8 crédibilité).'
   pending='À suivre : votre crédibilité auprès des partenaires et de la Cour progresse.'
  }else{
   p.drive=(p.drive||0)+1.6
   p.pop=limit(p.pop+1)
   msg='Immédiat : briefing éditorial avec '+spec.name+' (+1,6 dynamique, +1 popularité).'
   pending='À suivre : écho plus favorable dans le débat public.'
  }
  st.mem.unshift({t:s.t,d:delta,why:'Appui public et coordination'})
 }else{
  // pressBrief : interpellation publique (risque/gain selon alignement)
  const aligned=distance(p.x,spec.axisPref)<=1.7
  delta=aligned?5:-3
  st.trust=limit(st.trust+delta,5,98)
  p.drive=(p.drive||0)+2
  st.mem.unshift({t:s.t,d:delta,why:aligned?'Prise de position saluée':'Désaccord public assumé'})
  msg='Immédiat : prise de position sur le dossier de '+spec.name+' ('+(delta>=0?'+':'')+delta+' confiance, +2 dynamique).'
  pending='À suivre : vos adversaires et les médias relaient l’échange.'
 }
 st.mem.length=Math.min(10,st.mem.length)
 log(s,'Entretien · '+spec.name,p.leader+' ('+p.tag+') échange avec '+spec.name+' ('+spec.role+').','parti')
 setFeedback(s,'Rencontre · '+spec.name,msg,pending,where)
}

// Mise à jour du cap / slogan et des 3 piliers phares dans l'Atelier du Programme (gratuit, hors Congrès idéologique)
function updateProgramCmd(s,payload){
 ensureV3(s)
 const {slogan,pillars}=payload||{}
 if(typeof slogan==='string'){
  const clean=slogan.trim().slice(0,90)
  check(clean.length>=4,'Saisissez un slogan d’au moins 4 caractères.')
  s.profile.slogan=clean
 }
 if(Array.isArray(pillars)){
  check(pillars.length===3&&unique(pillars)&&pillars.every(id=>Object.hasOwn(policies,id)),'Choisissez trois mesures phares distinctes.')
  s.profile.pillars=pillars.slice()
 }
 setFeedback(s,'Atelier du programme mis à jour','Immédiat : votre cap (« '+s.profile.slogan+' ») et vos 3 piliers sont actualisés (0 PA).','À suivre : ce cap guide vos conférences de presse et votre carte de bilan.','Mon parti → Programme')
}

// Studio Médias proactif : Conférence de presse, Grand entretien, Tribune, Discours terrain (ton + fond + revue de presse à chaud)
const STUDIO_FORMATS=[
 {id:'conference',label:'Conférence de presse',ap:1,cost:0,desc:'Face aux rédactions nationales : fort impact sur la crédibilité et réponse cadrée sur un grand thème.',media:'Conférence · Val-Royal',journalist:'fig_courrier'},
 {id:'entretien',label:'Grand entretien',ap:1,cost:0,desc:'Interview longue sur Radio Astrée : déplace votre image perçue et dynamise l’opinion.',media:'Radio Astrée · Grand entretien',journalist:'fig_radio'},
 {id:'tribune',label:'Tribune publiée',ap:0,cost:.35,desc:'Texte d’idées dans Le Courrier d’Astrée : 0 PA, 0,35 M C, consolide votre ligne de fond.',media:'Le Courrier d’Astrée · Tribune',journalist:'fig_courrier'},
 {id:'terrain',label:'Discours de terrain',ap:1,cost:.4,desc:'Prise de parole en région : renforce votre ancrage territorial et répond aux attentes locales.',media:'Presse régionale d’Astrée',journalist:'fig_nord'}
]
const STUDIO_TONES=[
 {id:'pedagogique',label:'Pédagogique',desc:'Chiffré et posé : crédibilité en hausse, faible polarisation.',cred:2,pop:.5,drive:.9,trustDelta:1},
 {id:'rassembleur',label:'Rassembleur',desc:'Main tendue au compromis : améliore la confiance des partenaires.',cred:1,pop:1,drive:1,trustDelta:2.5},
 {id:'offensif',label:'Offensif',desc:'Combatif et clivant : forte mobilisation, mais crispe les adversaires.',cred:-1,pop:1.8,drive:2.1,trustDelta:-2},
 {id:'direct',label:'Direct / Terrain',desc:'Franc et concret : renforce l’ancrage local et parle aux ménages.',cred:1,pop:1.4,drive:1.5,trustDelta:0}
]

function pressStudioCmd(s,payload){
 ensureV3(s)
 const {formatId,themeIdx,angleIdx,toneId,regionIdx,rivalId}=payload||{}
 const fmtSpec=STUDIO_FORMATS.find(f=>f.id===formatId)
 const tone=STUDIO_TONES.find(t=>t.id===toneId)||STUDIO_TONES[0]
 const theme=AGORA_THEMES[themeIdx],angle=theme?.angles?.[angleIdx]
 check(fmtSpec&&theme&&angle,'Paramètres du Studio Médias invalides.')
 check(s.press.lastStudioT<s.t,'Vous avez déjà organisé une prise de parole Studio Médias ce trimestre.')
 if(fmtSpec.ap||fmtSpec.cost)spend(s,s.me,fmtSpec.ap,fmtSpec.cost)
 const me=s.parties[s.me]
 s.press.lastStudioT=s.t
 s.press.studioCount=(s.press.studioCount||0)+1

 const wearKey='st_'+theme.id
 const wear=s.press.lastTopics[wearKey]||0
 const wf=wear>=2?.35:wear>=1?.7:1
 s.press.lastTopics[wearKey]=wear+1

 if(angle.dir!==0)shiftImage(me,theme.axis,angle.dir*.5*wf)
 const aligned=angle.dir===0||Math.sign(me.x[theme.axis])===angle.dir||me.x[theme.axis]===0
 const credGain=round((tone.cred+(aligned?1:-2))*wf)
 const popGain=round(tone.pop*wf)
 me.cred=limit(me.cred+credGain)
 me.pop=limit(me.pop+popGain)
 me.drive=(me.drive||0)+tone.drive*wf

 const reg=int(regionIdx,0,5)?regionIdx:(me.homeRegion??0)
 if(formatId==='terrain'||tone.id==='direct')me.local[reg]+=(formatId==='terrain'?2.4:1.1)*wf
 const rival=int(rivalId,0,s.parties.length-1)&&rivalId!==s.me?s.parties[rivalId]:null
 if(rival){
  rival.trust[s.me]=limit((rival.trust[s.me]??50)-4,2,96)
  memory(s,rival.id,s.me,-4,'Interpellé publiquement dans les médias')
  me.drive=(me.drive||0)+.9*wf
 }
 // Impact léger sur la confiance des personnalités médias et partis proches/opposés
 const jFig=s.figures[fmtSpec.journalist]
 if(jFig){
  const jd=aligned&&tone.id!=='offensif'?3:tone.id==='offensif'?-1:1
  jFig.trust=limit(jFig.trust+jd,5,98)
  jFig.mem.unshift({t:s.t,d:jd,why:fmtSpec.label+' ('+tone.label+')'})
 }
 if(tone.trustDelta){
  for(const q of s.parties){
   if(q.id===s.me)continue
   const close=closeness(me,q)>=55
   if(tone.trustDelta>0&&close)q.trust[s.me]=limit(q.trust[s.me]+tone.trustDelta,2,96)
   if(tone.trustDelta<0&&!close)q.trust[s.me]=limit(q.trust[s.me]+tone.trustDelta,2,96)
  }
 }
 if(theme.id==='breval'&&angle.dir===1)recordPressPledge(s,'breval','Défendre les emplois industriels de Bréval')

 const quote=`« ${angle.text} »`
 const reactions=buildBotReactions(s,theme.axis,angle.dir,theme.id)
 addAgoraPost(s,s.me,theme.id,quote+' ['+fmtSpec.label+' · ton '+tone.label.toLowerCase()+']',fmtSpec.id,reactions)

 // Revue de presse à chaud (3 réactions éditoriales nommées)
 const review=[
  {author:'Élodie Chassagne',media:'Le Courrier d’Astrée',portrait:'fig_courrier',
   text:aligned?'« Une prise de parole cohérente avec la ligne affichée ; reste à la traduire dans les votes. »':'« Décalage notable avec l’orientation historique du parti : les partenaires s’interrogent. »'},
  {author:'Thomas Lefèvre',media:'Radio Astrée',portrait:'fig_radio',
   text:tone.id==='offensif'?'« Ton très offensif ce matin : la base s’enthousiasme, mais la majorité se crispe. »':tone.id==='rassembleur'?'« Main tendue assumée : un signal clair envoyé aux modérés de l’hémicycle. »':'« Un exercice chiffré et maîtrisé, sans effet de manche. »'},
  {author:'Salomé Béranger',media:'L’Agora',portrait:'fig_agora',
   text:wear>=2?'« Thème déjà très rebattu ces derniers trimestres : l’écho retombe vite sur les réseaux. »':'« Fort relais sur L’Agora : la formule « '+s.profile.slogan.slice(0,48)+' » circule largement. »'}
 ]
 s.press.lastReview={t:s.t,format:fmtSpec.label,tone:tone.label,theme:theme.label,quote,credGain,popGain,wear:wear>=2,items:review}
 log(s,fmtSpec.label+' · '+me.tag,quote+(wear>=2?' (Usure thématique constatée.)':''),'parti')
 setFeedback(s,fmtSpec.label+' ('+tone.label+')','Immédiat : crédibilité '+signed(credGain)+', popularité '+signed(popGain)+(formatId==='terrain'?', ancrage '+REGION_DATA[reg].short+' +2,4':'')+'.','À suivre : consultez la revue de presse à chaud et les réactions des partis sur L’Agora.','Médias → Studio Médias & L’Agora')
}

// La Une du Courrier d'Astrée — synthèse éditoriale du trimestre avec vignette SVG thématique
function frontPageHeadline(s){
 const topNews=s.news[0]
 let theme='parlement',kicker='Édition nationale · '+date(s.t),title='Session ouverte à l’Assemblée d’Astrée',lead='Les groupes ajustent leurs stratégies avant les prochains arbitrages budgétaires et législatifs.'
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved){
  theme='crise';kicker='Dossier industriel · Bassin du Nord'
  title='Aciéries de Bréval : 1 450 emplois en sursis chez FerroNord'
  lead='Salariés, direction et groupes parlementaires s’opposent sur les garanties publiques avant l’échéance du '+date(s.terr.breval.resolveAt)+'.'
 }else if(s.phase==='formation'){
  theme='parlement';kicker='Consultations · 51 voix requises'
  title='Course à la majorité : quelles alliances pour gouverner Astrée ?'
  lead='Sans majorité absolue, les états-majors négocient portefeuilles, budget et engagements datés.'
 }else if(s.leg-s.t<=2||s.pres-s.t<=2){
  theme='campagne';kicker='Compte à rebours électoral'
  title=(s.pres-s.t<=2?'Présidentielle':'Législatives')+' : la campagne s’intensifie dans les six régions'
  lead='Les formations affûtent leurs programmes et leurs meetings régionaux à l’approche du scrutin.'
 }else if(s.terr?.neighborEvent&&s.terr.neighborEvent.t===s.t){
  theme='diplomatie';kicker='Relations voisines · '+date(s.t)
  title=s.terr.neighborEvent.title
  lead=s.terr.neighborEvent.text
 }else if(s.provisional||debtPct(s.m)>=95){
  theme='budget';kicker='Finances publiques · Dette à '+fmt(debtPct(s.m))+' % du PIB'
  title=s.provisional?'Régime provisoire : le budget sous tension maximale':'Comptes publics : la trajectoire de la dette au cœur des débats'
  lead='Chaque dépense nouvelle est scrutée par la Banque d’Astrée, les partenaires et l’opposition.'
 }else if(topNews){
  const tMap={accord:'parlement',loi:'parlement',vote:'parlement',élection:'campagne',société:'crise',parti:'medias',pays:'budget'}
  theme=tMap[topNews.type]||'parlement'
  kicker='À la Une · '+date(topNews.t)
  title=topNews.title
  lead=topNews.body
 }
 const subNews=s.news.slice(0,3)
 return {theme,kicker,title,lead,subNews}
}

// Conseillère de cabinet (Maëlys Laurent) : conseil court, discret et contextuel (activable/désactivable)
function advisorAdvice(s){
 ensureV3(s)
 const p=s.parties[s.me]
 if(s.phase==='formation'){
  if(p.seats===0)return {step:'Démarrage hors Assemblée',text:'Avec 0 siège, entrez directement en action pour recruter dans votre région d’ancrage et préparer le seuil des 4 %.'}
  if(p.seats>=51)return {step:'Majorité absolue',text:'Vous disposez de '+p.seats+' sièges : ouvrez les négociations pour valider votre cabinet et lancer vos réformes.'}
  return {step:'Consultations (51 voix)',text:'Il vous manque '+(51-p.seats)+' voix. Examinez les partenaires à haute confiance (jauge verte) ou choisissez l’opposition pour préparer l’alternance.'}
 }
 if(s.gov?.pm===s.me&&(s.provisional||s.budgetYear<Math.floor(s.t/4))&&!s.budget){
  return {step:'Action obligatoire · Budget',text:'En tant que Premier ministre, arbitrez l’orientation budgétaire annuelle dans Gouvernement → Budget avant de clore le trimestre.'}
 }
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved&&s.terr.breval.stance===null){
  return {step:'Dossier sensible · Bréval',text:'FerroNord menace 1 450 emplois. Prenez position (1 PA) puis, si vous voulez sécuriser les lignes, appuyez une loi rail ou reconversion avec clause emploi.'}
 }
 if(s.crisis&&s.crisis.answer===null){
  return {step:'Priorité du trimestre',text:'Ouvrez le dossier « '+events.find(e=>e.id===s.crisis.id)?.title+' » : la fiche détaille votre compétence réelle et le risque en cas d’inaction.'}
 }
 if(p.ap>=2&&p.seats>0&&!s.queue.some(b=>b.actor===s.me)){
  return {step:'Initiative législative',text:'Il vous reste '+p.ap+' PA : explorez les 110 mesures dans Pouvoir → Lois & Mesures (gratuit) et déposez un texte aligné avec vos trois piliers.'}
 }
 if(p.ap===0){
  return {step:'Prêt pour la clôture',text:'Tous vos PA sont engagés. Vous pouvez encore répondre gratuitement à une sollicitation presse ou clore le trimestre pour passer aux votes.'}
 }
 return {step:'Cap de trimestre',text:'Utilisez vos '+p.ap+' PA restants (loi, terrain, rencontre d’une personnalité ou Studio Médias), puis cliquez sur « Clore le trimestre ».'}
}

// Checklist de trimestre avec actions obligatoires / recommandées bien visibles
function quarterChecklist(s){
 const p=s.parties[s.me],g=s.gov
 const items=[]
 if(s.phase==='formation'){
  items.push({mandatory:true,done:false,label:'Investir un gouvernement ou choisir l’opposition',action:'deal',cta:'Ouvrir'})
  return items
 }
 const budgetDue=g?.pm===s.me&&(s.provisional||s.budgetYear<Math.floor(s.t/4))&&!s.budget
 if(budgetDue)items.push({mandatory:true,done:false,label:'Arbitrer le budget annuel (obligatoire PM)',action:'page gov 1',cta:'Budget'})
 const duePledge=inPower(s)&&g?.pledges?.find(q=>q.status==='ouvert'&&q.due===s.t)
 if(duePledge)items.push({mandatory:true,done:s.queue.some(b=>b.id===duePledge.id),label:'Dernier délai : « '+policies[duePledge.id].title+' »',action:'law '+duePledge.id,cta:'Déposer'})
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved){
  items.push({mandatory:false,done:s.terr.breval.stance!==null,label:'Arbitrer le dossier FerroNord (Bréval)',action:'openBreval',cta:'Arbitrer'})
 }
 if(s.crisis){
  items.push({mandatory:false,done:s.crisis.answer!==null,label:'Dossier : '+events.find(e=>e.id===s.crisis.id)?.title,action:'crisis',cta:'Ouvrir'})
 }
 items.push({mandatory:false,done:p.ap<3,label:'Engager vos actions du trimestre ('+(3-p.ap)+'/3 PA utilisés)',action:p.seats>0?'page parliament 1':'page party 1',cta:p.seats>0?'Mesures':'Terrain'})
 return items
}
