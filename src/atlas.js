// Atlas géopolitique gravé d'Astrée & 4 voisins (viewBox 1200x675) — V4.
// Maquette éditoriale : cadre à damiers et filet or, mer bathymétrique, rose des vents, 6 régions organiques,
// fleuve Valois, corridor ferroviaire, marqueurs iconiques, 4 voisins (Lydor O, Valmont N, Maréa E, Sévérie SE),
// hachures de crise frontalière, zoom/pan/pincement, infobulle dynamique, mini-atlas du Bureau & mini-carte bastions.

// 6 régions organiques Bézier d'Astrée (IDs 0..5 strictement fidèles au moteur)
const ATLAS_REGIONS=[
 // 0 · Grand-Val (centre-nord sauge #b2c6a1 — cœur républicain, Val-Royal)
 {id:0,pastel:'#b2c6a1',
  path:'M458,150 C490,136 530,114 562,130 C586,142 590,164 616,162 C644,160 658,162 674,198 C684,220 698,236 692,262 C686,284 662,298 654,324 C644,352 666,374 656,396 C644,414 612,402 590,394 C568,384 544,394 522,384 C502,374 494,354 472,340 C452,326 436,304 446,274 C454,250 470,234 452,212 C436,192 436,162 458,150 Z',
  label:[610,198],capital:[600,294],city2:[534,352],baron:'fig_valroyal',
  mountains:''},
  // 1 · Bassin du Nord (nord-ouest ardoise #a9bcc9 — sidérurgie, Bréval & Charlerive)
 {id:1,pastel:'#a9bcc9',
  path:'M324,132 C352,102 390,104 424,126 C442,138 452,144 458,150 C436,162 436,192 452,212 C470,234 454,250 446,274 C436,304 452,326 438,334 C412,346 392,322 368,312 C344,302 322,326 296,312 C282,296 296,268 274,252 C252,236 254,210 272,190 C288,172 284,142 308,136 Z',
  label:[352,240],capital:[470,248],city2:[336,178],baron:'fig_nord',
  mountains:'M336,184 L350,172 L364,184 M348,184 L360,175 L370,184 M290,254 L308,236 L326,254 M314,264 L334,244 L354,264 M342,276 L356,262 L370,276'},
 // 2 · Côte d'Azurine (sud-centre prune #c3a5bb — Port-Azurine, littoral & estuaire)
 {id:2,pastel:'#c3a5bb',
  path:'M522,384 C544,394 568,384 590,394 C612,402 644,414 656,396 C678,396 696,412 710,432 C724,454 732,478 724,502 C712,526 690,520 668,510 C646,500 632,538 606,554 C578,568 552,554 532,570 C514,580 500,564 494,536 C488,512 496,492 480,472 C468,456 488,434 504,412 Z',
  label:[594,468],capital:[692,494],city2:[556,522],baron:'fig_azurine',
  mountains:'M508,492 L526,472 L544,492 M530,502 L548,484 L566,502 M554,514 L568,498 L582,514'},
 // 3 · Plaines centrales (sud-ouest terracotta #d29b83 — agriculture, eau & collines)
 {id:3,pastel:'#d29b83',
  path:'M296,312 C322,326 344,302 368,312 C392,322 412,346 438,334 C452,326 472,340 494,354 C504,366 514,378 522,384 C504,412 468,456 480,472 C496,492 488,512 494,536 C500,554 498,572 486,574 C462,576 446,544 422,524 C394,500 364,474 334,452 C308,434 282,428 286,404 C290,384 268,370 272,350 C276,334 288,322 296,312 Z',
  label:[386,422],capital:[352,386],city2:[430,492],baron:'fig_hautes',
  mountains:'M338,408 L358,386 L378,408 M366,426 L388,402 L410,426 M392,456 L418,430 L444,456 M426,476 L448,452 L470,476'},
 // 4 · Hautes-Terres (nord-est ocre #e4be83 — massifs, forêts de Belval, santé rurale)
 {id:4,pastel:'#e4be83',
  path:'M674,198 C698,216 724,232 752,208 C778,186 802,196 832,174 C852,158 874,148 886,174 C896,196 904,224 916,238 C924,254 904,284 892,306 C882,326 864,332 840,342 C812,352 794,378 766,386 C742,392 728,414 710,432 C696,412 678,396 656,396 C666,374 644,352 654,324 C662,298 686,284 692,262 C698,236 684,220 674,198 Z',
  label:[788,292],capital:[770,248],city2:[848,298],baron:'fig_hautes',
  mountains:'M796,262 L818,236 L840,262 M826,274 L848,248 L870,274 M762,282 L784,260 L806,282 M808,296 L830,272 L852,296 M848,248 L866,228 L884,248'},
 // 5 · Val des Sources (sud-est sarcelle #9ac2be — innovation, batteries, péninsule)
 {id:5,pastel:'#9ac2be',
  path:'M710,432 C728,414 742,392 766,386 C794,378 812,352 840,342 C864,332 882,326 892,306 C904,330 924,354 934,378 C948,410 950,438 930,466 C912,492 908,522 894,548 C880,572 864,598 838,608 C818,610 806,590 810,564 C814,544 794,536 782,522 C768,504 744,508 724,502 C732,478 724,454 710,432 Z',
  label:[832,492],capital:[824,424],city2:[862,534],baron:'fig_azurine',
  mountains:'M862,482 L878,464 L894,482 M832,528 L850,506 L868,528 M856,544 L874,522 L892,544'}
]

// Points d'intérêt secondaires révélés au zoom > 1,3x (LOD progressif — tous cliquables)
const ATLAS_POIS=[
 {id:'poi_sainteclaire',reg:0,x:542,y:246,kind:'chu',short:'CHU Sainte-Claire',name:'CHU & Campus Sainte-Claire',desc:'Pôle hospitalo-universitaire et recherche biomédicale de Grand-Val.',law:'hopital'},
 {id:'poi_valois_hub',reg:0,x:632,y:268,kind:'rail',short:'Nœud Valois',name:'Nœud ferroviaire Valois',desc:'Plaque tournante des liaisons Nord–Capitale–Azurine.',law:'rail'},
 {id:'poi_charlerive',reg:1,x:388,y:176,kind:'indus',short:'Chimie Charlerive',name:'Zone chimie & fret Charlerive',desc:'Logistique fluviale et chimie industrielle du Bassin du Nord.',law:'former'},
 {id:'poi_terminal',reg:2,x:648,y:524,kind:'port',short:'Terminal Azurine',name:'Terminal méthanier d’Azurine',desc:'Interface maritime stratégique pour diversifier les importations de gaz.',law:'diversifier'},
 {id:'poi_sabledor',reg:2,x:556,y:514,kind:'city',short:'Sable-d’Or',name:'Sable-d’Or (Littoral)',desc:'Station côtière à forte activité saisonnière et tension locative.',law:'temps'},
 {id:'poi_montclair',reg:3,x:346,y:372,kind:'agri',short:'Montclair',name:'Montclair · Bassin céréalier',desc:'Plateforme agroalimentaire et gestion des canaux d’irrigation.',law:'recoltes'},
 {id:'poi_rochefort',reg:4,x:768,y:244,kind:'chu',short:'Hôpital Rochefort',name:'Hôpital de Rochefort-Haut',desc:'Établissement pivot des Hautes-Terres face aux déserts médicaux.',law:'soins'},
 {id:'poi_belval',reg:4,x:844,y:308,kind:'city',short:'Vallée de Belval',name:'Forêts & vallée de Belval',desc:'Territoire rural demandeur de fibre, transports et soins de proximité.',law:'fibre'},
 {id:'poi_fontaine',reg:5,x:828,y:418,kind:'indus',short:'Fontaine-les-Arts',name:'Fontaine-les-Arts · Labo batteries',desc:'Campus d’innovation énergétique et stockage électrique du Val des Sources.',law:'labo'},
 {id:'poi_sources_port',reg:5,x:878,y:532,kind:'port',short:'Port des Sources',name:'Avant-port des Sources',desc:'Point de passage maritime vers Maréa et la frontière sud-est.',law:'missions'}
]

// Couches cartographiques regroupées sous 4 pôles courts : Votes, Conditions de vie, Activité, Projets
const MAP_GROUPS=[
 {id:'votes',label:'Votes',layers:['party']},
 {id:'vie',label:'Conditions de vie',layers:['care','housing','mob','env','migration']},
 {id:'activite',label:'Activité',layers:['unemp','diplomacy']},
 {id:'projets',label:'Projets',layers:['projects']}
]
const MAP_LAYERS=[
 {id:'party',group:'votes',label:'Intentions & scrutins',unit:'marge %',legend:'Teinte du parti en tête (plus soutenue si l’écart est large) · ≈ écart inférieur à 0,5\u00a0pt'},
 {id:'care',group:'vie',label:'Accès aux soins',unit:'/ 100',legend:'Vert ≥\u00a065 · Ambre 45–64 · Carmin <\u00a045'},
 {id:'housing',group:'vie',label:'Tension logement',unit:'/ 100',legend:'Vert <\u00a045 (calme) · Ambre 45–67 · Carmin ≥\u00a068 (forte tension)'},
 {id:'mob',group:'vie',label:'Mobilisation',unit:'/ 100',legend:'Vert calme · Ambre modérée · Carmin cortèges'},
 {id:'env',group:'vie',label:'Environnement',unit:'/ 100',legend:'Plus élevé = meilleure qualité écologique (0–100)'},
 {id:'migration',group:'vie',label:'Accueil & migration',unit:'% accueil',legend:'Répartition régionale de l’accueil et flux frontaliers'},
 {id:'unemp',group:'activite',label:'Chômage & emploi',unit:'% chômage',legend:'Vert <\u00a06\u00a0% · Ambre 6–10\u00a0% · Carmin >\u00a010\u00a0%'},
 {id:'diplomacy',group:'activite',label:'Échanges & voisins',unit:'flux',legend:'Flux commerciaux et frontières (vert fluide · ambre tendu · carmin crise)'},
 {id:'projects',group:'projets',label:'Chantiers publics',unit:'chantiers',legend:'Nombre de lois et chantiers actifs dans le territoire'}
]

function atlasLayerLegend(){
 const sp=MAP_LAYERS.find(l=>l.id===mapLayer)||MAP_LAYERS[0]
 if(mapLayer==='party'){
  const useElec=mapMode==='election'&&s?.lastElection
  return useElec
   ?`Dernier scrutin (${s.lastElection.date}) · teinte du parti arrivé en tête (≈ écart <\u00a00,5\u00a0pt)`
   :`Intentions de vote (${s?date(s.t):''}) · teinte du parti en tête (≈ écart <\u00a00,5\u00a0pt)`
 }
 return `${sp.label} · ${sp.legend}`
}

function atlasHintHtml(){
 return `Zoom ${Math.round(atlasZoom*100)}\u00a0% · <b>${esc(atlasLayerLegend())}</b>${atlasZoom<=1.3?' · Zoomez >\u00a0130\u00a0% pour révéler villes et chantiers':''}`
}

// 4 pays voisins exactement positionnés comme la maquette (Lydor O, Valmont N, Maréa E, Sévérie SE)
const NEIGHBOR_GEO={
 lydor:{
  path:'M24,24 L336,24 L350,92 L324,132 L272,190 L274,252 L296,312 L272,350 L286,404 L240,446 L124,492 L24,462 Z',
  borderPath:'M336,24 L350,92 L324,132 L272,190 L274,252 L296,312 L272,350 L286,404',
  crestPos:[154,224],labelPos:[154,274],badgePos:[154,296],fill:'#f2ebd9',
  crest:'<path d="M-14,-15 H14 V1 C14,12 0,18 0,18 C0,18 -14,12 -14,1 Z" fill="#f7f1e3" stroke="#1b2d3e" stroke-width="1.8"/><path d="M-14,-15 H0 V1 H-14 Z M0,1 H14 C14,10 5,15 0,17 Z" fill="#6f6a5f"/>',
  leader:'Chancelier Henri Vaudreuil',borderNote:'Frontière ouest · gazoduc, tarifs douaniers et échanges industriels'
 },
 valmont:{
  path:'M336,24 L1022,24 L992,92 L878,154 L832,174 L752,208 L674,198 L616,162 L562,130 L458,150 L424,126 L350,92 Z',
  borderPath:'M350,92 L424,126 L458,150 L562,130 L616,162 L674,198 L752,208 L832,174 L878,154',
  crestPos:[734,82],labelPos:[734,130],badgePos:[734,152],fill:'#e6dfd0',
  crest:'<path d="M-14,-15 H14 V1 C14,12 0,18 0,18 C0,18 -14,12 -14,1 Z" fill="#7c7970" stroke="#1b2d3e" stroke-width="1.8"/><path d="M-10,-12 L0,2 L10,-12 L10,-4 L0,9 L-10,-4 Z" fill="#f7f1e3"/>',
  leader:'Présidente Claire-Marie Rochat',borderNote:'Frontière nord · confédération alpine, hôpitaux et rail transfrontalier'
 },
 marea:{
  path:'M1022,24 L1176,24 L1176,412 L944,412 L934,378 L892,306 L916,238 L886,174 L878,154 L992,92 Z',
  borderPath:'M878,154 L886,174 L916,238 L892,306 L934,378 L944,412',
  crestPos:[1044,238],labelPos:[1044,288],badgePos:[1044,310],fill:'#dcd4c3',
  crest:'<path d="M-14,-15 H14 V1 C14,12 0,18 0,18 C0,18 -14,12 -14,1 Z" fill="#f7f1e3" stroke="#1b2d3e" stroke-width="1.8"/><path d="M0,-15 H14 V1 C14,12 0,18 0,18 Z" fill="#7c776b"/>',
  leader:'Roi Édouard IV · Gouvernement littoral',borderNote:'Frontière est & façade maritime · échanges maritimes et accords de pêche'
 },
 severie:{
  path:'M944,412 L1176,412 L1176,651 L804,651 L838,608 L894,548 L930,466 Z',
  borderPath:'M944,412 L930,466 L894,548 L838,608',
  crestPos:[1028,530],labelPos:[1028,578],badgePos:[1028,600],fill:'#f0e9d9',
  crest:'<path d="M-14,-15 H14 V1 C14,12 0,18 0,18 C0,18 -14,12 -14,1 Z" fill="#f7f1e3" stroke="#1b2d3e" stroke-width="1.8"/><path d="M0,-15 H14 V1 C14,12 0,18 0,18 Z" fill="#6f6a5f"/>',
  leader:'Premier secrétaire Mikhaïl Orlov',borderNote:'Frontière sud-est · contrôle frontalier, douanes et flux d’asile'
 }
}

const DIPLO_META={
 allie:{label:'Allié',bg:'#2d7a57',txt:'#ffffff',chip:'yes'},
 neutre:{label:'Neutre',bg:'#566371',txt:'#ffffff',chip:''},
 tendue:{label:'Tendue',bg:'#b8761c',txt:'#ffffff',chip:'warn'},
 crise:{label:'Crise / Embargo',bg:'#b23b3b',txt:'#ffffff',chip:'no'}
}

let atlasZoom=1,atlasPan={x:0,y:0},atlasNeighbor=''

function neighborDiplo(s,nbId){
 const st=s?.v4?.diplomacy?.[nbId]
 if(st)return st
 const base={lydor:{status:'allie',score:68},valmont:{status:'allie',score:72},marea:{status:'neutre',score:60},severie:{status:'tendue',score:42}}
 return base[nbId]||{status:'neutre',score:55}
}

function layerFill(layerId,st,regIdx){
 const scale=(val,min,max,goodHigh)=>{
  const t=limit((val-min)/(max-min),0,1)
  const g=goodHigh?t:1-t
  if(g<.28)return '#c96d6b'
  if(g<.52)return '#e0ad6b'
  if(g<.74)return '#8eb5a2'
  return '#4b8a74'
 }
 switch(layerId){
  case 'migration':{const sp=s?.demo?.receptionSpread?.[regIdx]??15;return {fill:scale(st.housingTension,40,86,false),txt:fmt(sp,0)+'\u00a0% acc.'}}
  case 'income':return {fill:scale(st.income,1700,3200,true),txt:fmt(st.income,0)+'\u00a0C'}
  case 'poverty':return {fill:scale(st.poverty,9,25,false),txt:pct(st.poverty)}
  case 'unemp':return {fill:scale(st.unemployment,4,13,false),txt:pct(st.unemployment)}
  case 'care':return {fill:scale(st.care,35,85,true),txt:st.care+'/100'}
  case 'housing':return {fill:scale(st.housingTension,35,88,false),txt:st.housingTension+'/100'}
  case 'mob':return {fill:scale(st.mobilization,20,85,false),txt:st.mobilization+'/100'}
  case 'projects':return {fill:scale(st.activeProjects.length,0,4,true),txt:st.activeProjects.length+' proj.'}
  case 'env':return {fill:scale(st.envScore,35,82,true),txt:st.envScore+'/100'}
  case 'diplomacy':return {fill:ATLAS_REGIONS[regIdx]?.pastel||'#b2c6a1',txt:REGION_DATA[regIdx].short}
  default:return {fill:ATLAS_REGIONS[regIdx]?.pastel||'#b2c6a1',txt:''}
 }
}

function atlasTransform(){
 const cx=600,cy=337.5
 const tx=round(cx-cx*atlasZoom+atlasPan.x)
 const ty=round(cy-cy*atlasZoom+atlasPan.y)
 return `translate(${tx} ${ty}) scale(${round(atlasZoom)})`
}

// Bordure à damiers d'atlas éditorial (fidèle à la maquette jointe)
function atlasCheckeredFrame(){
 const cells=[]
 const step=32
 for(let x=24;x<1176;x+=step){
  const w=Math.min(step,1176-x),alt=((x-24)/step)%2===0
  cells.push(`<rect x="${x}" y="14" width="${w}" height="7" fill="${alt?'#2c3f50':'#efe8da'}"/>`)
  cells.push(`<rect x="${x}" y="654" width="${w}" height="7" fill="${alt?'#efe8da':'#2c3f50'}"/>`)
 }
 for(let y=24;y<651;y+=step){
  const h=Math.min(step,651-y),alt=((y-24)/step)%2===0
  cells.push(`<rect x="14" y="${y}" width="7" height="${h}" fill="${alt?'#2c3f50':'#efe8da'}"/>`)
  cells.push(`<rect x="1179" y="${y}" width="7" height="${h}" fill="${alt?'#efe8da':'#2c3f50'}"/>`)
 }
 return `<g pointer-events="none">
  <rect x="0" y="0" width="1200" height="675" fill="none" stroke="#f4eee2" stroke-width="28"/>
  ${cells.join('')}
  <rect x="14" y="14" width="1172" height="647" fill="none" stroke="#1b2d3e" stroke-width="1.2"/>
  <rect x="21" y="21" width="1158" height="633" fill="none" stroke="#b89143" stroke-width="1.6"/>
  <rect x="25" y="25" width="1150" height="625" fill="none" stroke="#b89143" stroke-opacity=".55" stroke-width=".8"/>
  ${[[14,14],[1176,14],[14,651],[1176,651]].map(([cx,cy])=>`<rect x="${cx}" y="${cy}" width="10" height="10" fill="#efe8da" stroke="#1b2d3e" stroke-width="1.1"/><circle cx="${cx+5}" cy="${cy+5}" r="2.1" fill="#b89143"/>`).join('')}
 </g>`
}

function mapView(){
 const useElec=mapMode==='election'&&s.lastElection
 const source=useElec?s.lastElection:s.poll
 const snap=useElec?s.lastElection.partySnap:s.parties
 const hlZones=mapHighlightLaw&&policies[mapHighlightLaw]?policies[mapHighlightLaw].zones:[]
 const defs=`<defs>
  <filter id="regRelief" x="-5%" y="-5%" width="110%" height="110%">
   <feDropShadow dx="0" dy="2" stdDeviation="2.2" flood-color="#13263a" flood-opacity=".18"/>
  </filter>
  <pattern id="pat-diag" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff55" stroke-width="2"/></pattern>
  <pattern id="pat-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.4" fill="#ffffff66"/></pattern>
  <pattern id="pat-horiz" width="8" height="7" patternUnits="userSpaceOnUse"><line x1="0" y1="3" x2="8" y2="3" stroke="#ffffff55" stroke-width="1.8"/></pattern>
  <pattern id="pat-cross" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 4.5h9M4.5 0v9" stroke="#ffffff4a" stroke-width="1.4"/></pattern>
  <pattern id="pat-vert" width="7" height="8" patternUnits="userSpaceOnUse"><line x1="3.5" y1="0" x2="3.5" y2="8" stroke="#ffffff55" stroke-width="1.8"/></pattern>
  <pattern id="pat-grid" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#ffffff4a" stroke-width="1.2"/></pattern>
  <pattern id="pat-waves" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 Q3 1 6 4 T12 4" fill="none" stroke="#ffffff55" stroke-width="1.5"/></pattern>
  <pattern id="pat-chevron" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 6 L5 2 L10 6" fill="none" stroke="#ffffff55" stroke-width="1.5"/></pattern>
  <pattern id="pat-crisis" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="10" stroke="#b23b3b" stroke-width="3.2"/></pattern>
  <linearGradient id="seaDeep" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a6382"/><stop offset="55%" stop-color="#2b4e6c"/><stop offset="100%" stop-color="#1e3c56"/></linearGradient>
 </defs>`

 // 1. Mer bathymétrique (3 couches de contours côtiers gravés + graticule subtil)
 const sea=`<rect x="20" y="20" width="1160" height="635" fill="#f3ecdc"/>
  <path d="M20,446 C52,440 66,472 78,494 C106,506 142,494 186,474 C216,462 238,430 266,422 C310,420 354,458 408,504 C446,536 474,568 502,566 C532,562 560,552 606,548 C638,530 662,498 696,502 C730,506 762,506 786,526 C810,548 806,584 824,606 L804,655 L20,655 Z" fill="url(#seaDeep)"/>
  <path d="M20,468 C58,472 76,512 114,516 C164,514 210,480 256,450 C298,440 352,484 404,528 C446,562 478,588 520,584 C562,576 594,572 630,550 C668,526 706,524 750,536 C784,548 784,598 796,655 L20,655 Z" fill="#2c506f" opacity=".55"/>
  <path d="M20,518 C96,538 176,532 252,488 C312,482 374,536 440,584 C500,618 574,604 654,568 C706,554 748,574 770,655 L20,655 Z" fill="#203e59" opacity=".48"/>
  <path d="M24,446 C52,440 66,472 78,494 C106,506 142,494 186,474 C216,462 238,430 266,422 C310,420 354,458 408,504 C446,536 474,568 502,566 C532,562 560,552 606,548 C638,530 662,498 696,502 C730,506 762,506 786,526 C810,548 806,584 824,606" fill="none" stroke="#dbe7ef" stroke-width="2.6" opacity=".75"/>
  <g stroke="#13263a" stroke-opacity=".06" stroke-width="1" fill="none" pointer-events="none">
   <path d="M20,165 Q600,192 1180,165"/><path d="M20,335 Q600,362 1180,335"/><path d="M20,505 Q600,530 1180,505"/>
   <path d="M180,20 Q158,337 180,655"/><path d="M390,20 Q378,337 390,655"/><path d="M600,20 V655"/><path d="M810,20 Q822,337 810,655"/><path d="M1020,20 Q1042,337 1020,655"/>
  </g>`

 // 2. 4 pays voisins (Lydor O, Valmont N, Maréa E, Sévérie SE) avec frontières pointillées, blasons & statuts diplomatiques
 const neighborsSvg=NEIGHBORS.map(nb=>{
  const g=NEIGHBOR_GEO[nb.id]
  if(!g)return ''
  const dip=neighborDiplo(s,nb.id),dm=DIPLO_META[dip.status]||DIPLO_META.neutre
  const isSel=atlasNeighbor===nb.id,inCrisis=dip.status==='crise'||dip.status==='tendue'
  const [cx,cy]=g.crestPos,[lx,ly]=g.labelPos,[bx,by]=g.badgePos
  const bw=Math.max(76,dm.label.length*7.2+20)
  return `<g class="mapNeighbor ${isSel?'selected':''}" data-a="pickNeighbor ${nb.id}" data-tip="${esc(nb.name)} · ${esc(dm.label)} (${dip.score}/100)" tabindex="0" role="button" aria-label="${esc(nb.name)} · ${esc(dm.label)}">
   <path d="${g.path}" fill="${g.fill}" stroke="${isSel?'#13263a':'#786c5a'}" stroke-width="${isSel?2.8:1.4}" stroke-dasharray="${isSel?'none':'6 4'}"/>
   ${inCrisis?`<path d="${g.borderPath}" fill="none" stroke="${dip.status==='crise'?'#b23b3b':'#b8761c'}" stroke-width="${dip.status==='crise'?8:5}" stroke-dasharray="6 5" opacity=".78" class="${dip.status==='crise'?'crisisBorder':''}" pointer-events="none"/>`:''}
   <g transform="translate(${cx},${cy})" pointer-events="none">${g.crest}</g>
   <text x="${lx}" y="${ly}" text-anchor="middle" class="neighborTitle" pointer-events="none">${esc(nb.name.replace(/^(République du |Confédération de |Royaume de |Union de )/,'').toUpperCase())}</text>
   <g pointer-events="none">
    <rect x="${bx-bw/2}" y="${by-12}" width="${bw}" height="21" rx="10.5" fill="${dm.bg}" stroke="#fffdf7" stroke-width="1.2"/>
    <text x="${bx}" y="${by+2}" text-anchor="middle" fill="${dm.txt}" font-size="10.5" font-weight="700" font-family="DM,sans-serif">${esc(dm.label)}</text>
   </g>
  </g>`
 }).join('')

 // 3. 6 régions organiques d'Astrée (surfaces + badges rendus AU-DESSUS des corridors pour zéro chevauchement)
 const diploRoles=['Cœur national','Axe Lydor','Façade sud','Terres ouest','Axe Valmont','Frontière Est']
 const regionBadges=[]
 const shapes=ATLAS_REGIONS.map(ar=>{
  const j=ar.id,r=REGION_DATA[j],st=regionStats(s,j)
  const scores=source.regional[j]||[]
  const sorted=by(scores.map((_,k)=>k),k=>scores[k]||0)
  const lead=sorted[0]??0,second=sorted[1]
  const rawGap=second!==undefined?(scores[lead]||0)-(scores[second]||0):10
  const exactTie=second!==undefined&&Math.abs(rawGap)<1e-6
  const neck=!exactTie&&second!==undefined&&rawGap<0.5
  const leadParty=snap[lead]||{tag:'?',color:'#7f95a8',pattern:'solid'}
  const secondParty=second!==undefined?snap[second]:null
  const isSel=!atlasNeighbor&&j===activeGroup,isHl=hlZones.includes(j)

  // En couche Politique : intensité graduée selon la marge ; Égalité réservée à l'égalité brute exacte !
  let fill=ar.pastel,pat='solid',subTxt=exactTie?'Égalité':(neck?'≈ ':'')+leadParty.tag+' '+fmt(scores[lead]||0)+'\u00a0%'
  if(mapLayer==='party'){
   const margin=Math.max(0,rawGap)
   const mixPct=Math.round(limit(16+margin*4.2,16,58))
   fill=mapMode==='election'&&s.lastElection?`color-mix(in srgb, ${leadParty.color} ${Math.min(68,mixPct+14)}%, ${ar.pastel})`:`color-mix(in srgb, ${leadParty.color} ${mixPct}%, ${ar.pastel})`
   pat=leadParty.pattern||'solid'
  }else if(mapLayer==='diplomacy'){
   fill=ar.pastel;subTxt=diploRoles[j]||'Territoire'
  }else{
   const lf=layerFill(mapLayer,st,j);fill=lf.fill;subTxt=lf.txt
  }

  const alert=s.terr?.regions?.[j]?.alert
  const fronde=s.v4?.frondes?.find(f=>f.region===j&&!f.resolved)
  const hasCrisis=!!(alert||fronde)
  const [lx,ly]=ar.label,[cx,cy]=ar.capital
  const marginTip=mapLayer==='party'?(exactTie?' · Égalité exacte':neck&&secondParty?` · Au coude-à-coude (+${fmt(rawGap,1)} pt sur ${secondParty.tag})`:''):''
  const tip=`${r.name} · ${subTxt}${marginTip} · Chôm. ${pct(st.unemployment)}${hasCrisis?' · Alerte locale':''}`

  regionBadges.push(`<g pointer-events="none">
    <rect x="${lx-60}" y="${ly-16}" width="120" height="33" rx="6" fill="#13263af0" stroke="${isSel?'#e8c384':'#ffffff36'}" stroke-width="${isSel?1.8:1}"/>
    ${mapLayer==='party'?`<circle cx="${lx-48}" cy="${ly}" r="5" fill="${leadParty.color}" stroke="#fffdf7" stroke-width="1.1"/>`:''}
    <text x="${mapLayer==='party'?lx+5:lx}" y="${ly-2}" text-anchor="middle" class="mapTitle">${esc(r.short)}</text>
    <text x="${mapLayer==='party'?lx+5:lx}" y="${ly+12}" text-anchor="middle" class="mapVal">${esc(subTxt)}</text>
   </g>`)

  return `<g class="mapReg ${isSel?'selected':''} ${isHl?'highlighted':''}" data-a="region ${j}" data-tip="${esc(tip)}" tabindex="0" role="button" aria-label="${esc(r.name)} · ${esc(subTxt)}" filter="url(#regRelief)">
   <path d="${ar.path}" fill="${fill}" stroke="${isSel?'#b89143':isHl?'#b89143':'#1b2d3e'}" stroke-width="${isSel?3.6:isHl?3.2:1.9}" stroke-linejoin="round"/>
   ${pat!=='solid'&&mapLayer==='party'?`<path d="${ar.path}" fill="url(#pat-${pat})" opacity=".28" pointer-events="none"/>`:''}
   ${ar.mountains?`<path d="${ar.mountains}" fill="none" stroke="#1b2d3e" stroke-opacity=".36" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" pointer-events="none"/>`:''}
   ${hasCrisis?`<g class="crisisPulse" pointer-events="none"><circle cx="${cx}" cy="${cy}" r="18" fill="none" stroke="#b23b3b" stroke-width="2.5" opacity=".8"/><circle cx="${cx}" cy="${cy}" r="9" fill="#b23b3b" stroke="#fffdf7" stroke-width="2"/><text x="${cx}" y="${cy+3.5}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">!</text></g>`:''}
  </g>`
 }).join('')

 // 4. Fleuve Valois, Corridor ferroviaire à traverses, Marqueurs iconiques (Val-Royal ★, Bréval usine, Port-Azurine ancre) & A S T R É E
 const geoFeatures=`<g pointer-events="none">
  <!-- Fleuve Valois (double trait berges + eau + filet brillant) -->
  <path d="M570,22 C582,66 614,102 600,142 C586,178 552,198 556,226 C560,252 604,264 600,294 C596,338 598,378 618,402 C642,428 682,442 692,494" fill="none" stroke="#1b3a54" stroke-width="6.5" stroke-linecap="round"/>
  <path d="M570,22 C582,66 614,102 600,142 C586,178 552,198 556,226 C560,252 604,264 600,294 C596,338 598,378 618,402 C642,428 682,442 692,494" fill="none" stroke="#5385a8" stroke-width="4" stroke-linecap="round"/>
  <path d="M570,22 C582,66 614,102 600,142 C586,178 552,198 556,226 C560,252 604,264 600,294 C596,338 598,378 618,402 C642,428 682,442 692,494" fill="none" stroke="#d5e7f2" stroke-width="1" stroke-linecap="round" opacity=".8"/>
  <text x="634" y="428" fill="#1e3c56" font-size="11" font-style="italic" font-family="Lora,Georgia,serif" transform="rotate(28 634 428)">Fleuve Valois</text>

  <!-- Corridor ferroviaire principal (ligne double + traverses) -->
  <path d="M248,164 C324,202 384,252 470,248 C524,246 566,282 600,294 C662,294 742,272 868,266 M600,294 C624,358 666,436 692,494 C758,492 840,468 924,412" fill="none" stroke="#1b2d3e" stroke-width="3.2" stroke-linecap="round" opacity=".78"/>
  <path d="M248,164 C324,202 384,252 470,248 C524,246 566,282 600,294 C662,294 742,272 868,266 M600,294 C624,358 666,436 692,494 C758,492 840,468 924,412" fill="none" stroke="#f7f1e3" stroke-width="1.3" stroke-dasharray="4 5"/>

  // Titre cartographique gravé ASTRÉE (filigrane centré discret, zéro collision avec les badges)
  <text x="582" y="366" text-anchor="middle" fill="#13263a" fill-opacity=".72" font-family="Lora,Georgia,serif" font-size="38" font-weight="700" letter-spacing="13" paint-order="stroke" stroke="#f4eee2bb" stroke-width="4.5">ASTRÉE</text>

  <!-- Val-Royal : étoile cerclée d'or -->
  <g transform="translate(600,294)">
   <circle cx="0" cy="0" r="14" fill="#13263a" stroke="#e8c384" stroke-width="2.4"/>
   <path d="M0,-8 L2.2,-2.4 L8.2,-2 L3.5,1.7 L5,7.5 L0,4.2 L-5,7.5 L-3.5,1.7 L-8.2,-2 L-2.2,-2.4 Z" fill="#e8c384"/>
  </g>
  <text x="600" y="320" text-anchor="middle" class="mapCity">Val-Royal</text>

  <!-- Bréval : icône usine -->
  <g transform="translate(470,248)">
   <circle cx="0" cy="0" r="11" fill="#f7f1e3" stroke="#13263a" stroke-width="1.6"/>
   <path d="M-6.5,4.5 V-1 L-3,1.8 V-1 L1,1.8 V-5.5 H4.8 V4.5 Z" fill="#4f3e34" stroke="#13263a" stroke-width="1"/>
  </g>
  <text x="470" y="271" text-anchor="middle" class="mapCity">Bréval</text>

  <!-- Port-Azurine : ancre dorée -->
  <g transform="translate(692,494)">
   <circle cx="0" cy="0" r="11.5" fill="#b89143" stroke="#13263a" stroke-width="1.6"/>
   <path d="M0,-4.8 V4.8 M-3.8,-1.8 H3.8 M-4.8,1.8 Q0,6.8 4.8,1.8" fill="none" stroke="#13263a" stroke-width="1.6" stroke-linecap="round"/>
  </g>
  <text x="692" y="518" text-anchor="middle" class="mapCityLight">Port-Azurine</text>

  <!-- Rose des vents dorée dans la Mer d'Azurine -->
  <g transform="translate(274,568)">
   <circle cx="0" cy="0" r="36" fill="#1e3c56cc" stroke="#b89143" stroke-width="1.5"/>
   <circle cx="0" cy="0" r="28" fill="none" stroke="#e8c384" stroke-opacity=".5" stroke-width=".9"/>
   <path d="M0,-34 L7,-7 L34,0 L7,7 L0,34 L-7,7 L-34,0 L-7,-7 Z" fill="#b89143" stroke="#13263a" stroke-width="1"/>
   <path d="M0,-34 L7,-7 L0,0 Z M34,0 L7,7 L0,0 Z M0,34 L-7,7 L0,0 Z M-34,0 L-7,-7 L0,0 Z" fill="#f4d898"/>
   <path d="M-19,-19 L-4,-7 L0,0 Z M19,-19 L7,-4 L0,0 Z M19,19 L4,7 L0,0 Z M-19,19 L-7,4 L0,0 Z" fill="#e8c384" opacity=".8"/>
   <circle cx="0" cy="0" r="4.5" fill="#13263a" stroke="#e8c384" stroke-width="1.2"/>
   <text x="0" y="-40" text-anchor="middle" fill="#f4d898" font-size="11" font-weight="700" font-family="Lora,Georgia,serif">N</text>
  </g>
 </g>`

 // 4b. Couches spéciales vivantes : Arcs de flux Diplomatie + Flèches & cercles Migration
 let specialLayer=''
 if(mapLayer==='diplomacy'){
  const arcs=[
   {nb:'lydor',d:'M195,248 Q295,180 462,244',lbl:'Gaz & Industrie',lx:250,ly:190},
   {nb:'valmont',d:'M718,136 Q682,190 612,282',lbl:'Rail & Santé',lx:710,ly:164},
   {nb:'marea',d:'M1018,286 Q930,328 836,412',lbl:'Port & Fret',lx:960,ly:334},
   {nb:'severie',d:'M996,554 Q885,568 708,504',lbl:'Frontière Est',lx:896,ly:572}
  ]
  specialLayer='<g class="flowLayer" pointer-events="none">'+arcs.map(a=>{
   const dip=neighborDiplo(s,a.nb),dm=DIPLO_META[dip.status]||DIPLO_META.neutre
   const dash=dip.status==='crise'?'8 5':dip.status==='tendue'?'10 4':'none'
   return `<path d="${a.d}" fill="none" stroke="${dm.bg}" stroke-width="${dip.status==='crise'?5.5:4}" stroke-dasharray="${dash}" stroke-linecap="round" opacity=".88" class="${dip.status==='crise'?'crisisBorder':''}"/>
    <rect x="${a.lx-52}" y="${a.ly-11}" width="104" height="20" rx="10" fill="${dm.bg}" stroke="#fffdf7" stroke-width="1.2"/>
    <text x="${a.lx}" y="${a.ly+3}" text-anchor="middle" fill="${dm.txt}" font-size="10" font-weight="700" font-family="DM,sans-serif">${esc(a.lbl)}</text>`
  }).join('')+'</g>'
 }else if(mapLayer==='migration'||mapLayer==='income'){
  const spread=s.demo?.receptionSpread||[31,14,22,11,10,12]
  const arrows=[
   'M1030,565 Q910,540 725,492',
   'M1040,305 Q890,340 720,455',
   'M680,105 Q640,175 604,264'
  ]
  specialLayer='<g class="flowLayer" pointer-events="none">'+
   arrows.map(d=>`<path d="${d}" fill="none" stroke="#1b4d6e" stroke-width="3.6" stroke-dasharray="9 6" stroke-linecap="round" opacity=".82"/>`).join('')+
   ATLAS_REGIONS.map(ar=>{
    const pctAcc=spread[ar.id]||12,rCirc=Math.round(13+pctAcc*.55),[cx,cy]=ar.capital
    return `<circle cx="${cx}" cy="${cy}" r="${rCirc}" fill="#2c648f38" stroke="#13263a" stroke-width="1.8" stroke-dasharray="3 2"/>`
   }).join('')+'</g>'
 }

 // 4c. LOD progressif (révélé quand zoom > 1,3x) : villes secondaires, ports, CHU, sites industriels & chantiers actifs cliquables
 const activeWorks=s.laws.filter(b=>b.work<policies[b.id].lag).slice(0,4).map((b,idx)=>{
  const z=policies[b.id].zones[0]??0,ar=ATLAS_REGIONS[z]
  return {id:'work_'+b.id,reg:z,x:ar.city2[0]+idx*14,y:ar.city2[1]-12,kind:'work',short:policies[b.id].title,name:'Chantier : '+policies[b.id].title,desc:'Travaux en cours ('+b.work+'/'+policies[b.id].lag+' trim.)',law:b.id}
 })
 const poiNodes=[...ATLAS_POIS,...activeWorks].map(pt=>{
  const glyph=pt.kind==='chu'?'+':pt.kind==='port'?'⚓':pt.kind==='rail'?'═':pt.kind==='work'?'⚒':pt.kind==='agri'?'✿':'●'
  const fill=pt.kind==='chu'?'#2d7a57':pt.kind==='work'?'#b8761c':pt.kind==='port'?'#1f5478':'#13263a'
  return `<g class="poiNode" data-a="openPoi ${esc(pt.id)}" data-tip="${esc(pt.name+' · '+pt.desc)}" tabindex="0" role="button" aria-label="${esc(pt.name)}">
   <circle cx="${pt.x}" cy="${pt.y}" r="9.5" fill="${fill}" stroke="#fffdf7" stroke-width="1.8"/>
   <text x="${pt.x}" y="${pt.y+3.5}" text-anchor="middle" fill="#fffdf7" font-size="10" font-weight="700" pointer-events="none">${glyph}</text>
   <text x="${pt.x}" y="${pt.y+21}" text-anchor="middle" class="poiLabel" pointer-events="none">${esc(pt.short||pt.name.split(' · ')[0])}</text>
  </g>`
 }).join('')
 const lodLayer=`<g id="atlasLod" class="atlasLod ${atlasZoom>1.3?'visible':''}">${poiNodes}</g>`

 return `<div class="atlasFrame">
  <div id="atlasTip" class="atlasTip" hidden></div>
  <svg id="atlasSvg" viewBox="0 0 1200 675" class="map richMap atlasSvg" role="img" aria-label="Atlas géopolitique interactif d’Astrée et de ses quatre voisins">
   ${defs}
   <g id="atlasViewport" transform="${atlasTransform()}">
    ${sea}${neighborsSvg}${shapes}${geoFeatures}${regionBadges.join('')}${specialLayer}${lodLayer}
   </g>
   ${atlasCheckeredFrame()}
  </svg>
  <div class="atlasFootBar">
   <span class="atlasHint">${atlasHintHtml()}</span>
   <div class="atlasControls" role="group" aria-label="Contrôles de zoom de l’atlas">
    ${btn('atlasZoom out','−','atlasBtn','','aria-label="Dézoomer l’Atlas"')}
    ${btn('atlasZoom reset','↺','atlasBtn','','aria-label="Recentrer l’Atlas"')}
    ${btn('atlasZoom in','+','atlasBtn','','aria-label="Zoomer dans l’Atlas"')}
   </div>
  </div>
 </div>`
}

// Mini-Atlas interactif pour la colonne droite du Bureau (cadre complet, SÉVÉRIE jamais rogné, même géométrie gravée)
function miniAtlasSvg(s){
 const source=s.poll,snap=s.parties
 const regs=ATLAS_REGIONS.map(ar=>{
  const j=ar.id,scores=source.regional[j]||[],lead=by(scores.map((_,k)=>k),k=>scores[k]||0)[0]??0
  const lp=snap[lead]||{color:ar.pastel},alert=s.terr?.regions?.[j]?.alert||s.v4?.frondes?.find(f=>f.region===j&&!f.resolved)
  const [cx,cy]=ar.capital
  return `<g class="mapReg" data-a="jumpRegion ${j}" data-tip="${esc(REGION_DATA[j].name)} · ${esc(lp.tag||'')} ${fmt(scores[lead]||0)}\u00a0%" tabindex="0" role="button" aria-label="Ouvrir ${esc(REGION_DATA[j].name)} dans l’Atlas">
   <path d="${ar.path}" fill="color-mix(in srgb, ${lp.color} 28%, ${ar.pastel})" stroke="#1b2d3e" stroke-width="2.6"/>
   ${alert?`<circle cx="${cx}" cy="${cy}" r="18" fill="#b23b3b" stroke="#fffdf7" stroke-width="3.5" class="crisisPulse"/>`:''}
  </g>`
 }).join('')
 const miniPos={lydor:[148,266],valmont:[730,104],marea:[1055,274],severie:[1028,576]}
 const nbs=NEIGHBORS.map(nb=>{
  const g=NEIGHBOR_GEO[nb.id],dip=neighborDiplo(s,nb.id),dm=DIPLO_META[dip.status]||DIPLO_META.neutre
  const [lx,ly]=miniPos[nb.id]||g.labelPos
  return `<g class="mapNeighbor" data-a="pickNeighbor ${nb.id}" data-tip="${esc(nb.name)} · ${esc(dm.label)} (${dip.score}/100)" tabindex="0" role="button" aria-label="Ouvrir ${esc(nb.name)} (${esc(dm.label)})">
   <path d="${g.path}" fill="${g.fill}" stroke="#8a7e6b" stroke-width="2" stroke-dasharray="8 6"/>
   ${dip.status==='crise'||dip.status==='tendue'?`<path d="${g.borderPath}" fill="none" stroke="${dm.bg}" stroke-width="10" stroke-dasharray="8 6"/>`:''}
   <circle cx="${lx}" cy="${ly-20}" r="14" fill="${dm.bg}" stroke="#fffdf7" stroke-width="3"/>
   <text x="${lx}" y="${ly+16}" text-anchor="middle" fill="#13263a" font-size="23" font-weight="700" font-family="Lora,Georgia,serif">${esc(nb.name.replace(/^(République du |Confédération de |Royaume de |Union de )/,'').toUpperCase())}</text>
  </g>`
 }).join('')
 return `<svg viewBox="0 0 1200 675" class="miniAtlasSvg" role="img" aria-label="Mini-atlas cliquable d’Astrée et de ses quatre voisins">
  <rect width="1200" height="675" fill="#f2ead9"/>
  <path d="M0,450 C140,500 220,425 270,422 C360,440 440,560 510,565 C600,560 660,502 720,505 C800,520 820,595 810,675 L0,675 Z" fill="#2c506f"/>
  ${nbs}${regs}
  <path d="M570,22 C582,66 614,102 600,142 C586,178 552,198 556,226 C560,252 604,264 600,294 C596,338 598,378 618,402 C642,428 682,442 692,494" fill="none" stroke="#45789b" stroke-width="6" stroke-linecap="round"/>
  <circle cx="600" cy="294" r="15" fill="#13263a" stroke="#e8c384" stroke-width="3.5"/>
  <rect x="8" y="8" width="1184" height="659" fill="none" stroke="#b89143" stroke-width="4"/>
 </svg>`
}

// Mini-carte des bastions régionaux d'un parti (Création Étape 2 · Dossier de Campagne)
function strongholdMiniMap(partyIdx){
 const p=profiles[partyIdx]||profiles[0]
 const regs=ATLAS_REGIONS.map(ar=>{
  const rg=REGION_DATA[ar.id],isStrong=rg.stronghold.includes(partyIdx)
  return `<path d="${ar.path}" fill="${isStrong?p.color:ar.pastel}" fill-opacity="${isStrong?.82:.32}" stroke="#1b2d3e" stroke-width="2.4"/>`
 }).join('')
 return `<svg viewBox="220 95 750 535" class="strongholdSvg" role="img" aria-label="Bastions régionaux de ${esc(p.name)}">
  <rect x="220" y="95" width="750" height="535" rx="14" fill="#efe8da"/>
  <path d="M220,455 C320,425 430,562 510,566 C600,562 660,502 720,505 C795,520 818,592 810,630 L220,630 Z" fill="#3a6382" opacity=".45"/>
  ${regs}
  <circle cx="600" cy="294" r="12" fill="#13263a" stroke="#e8c384" stroke-width="2.5"/>
 </svg>`
}

function neighborInspectorHtml(nbId){
 const nb=NEIGHBORS.find(x=>x.id===nbId)||NEIGHBORS[0]
 const geo=NEIGHBOR_GEO[nb.id],dip=neighborDiplo(s,nb.id),dm=DIPLO_META[dip.status]||DIPLO_META.neutre
 const ev=s.terr?.neighborEvent?.neighbor===nb.id?s.terr.neighborEvent:null
 const actUsed=(dip.lastAct??-10)>=s.t,a=s.phase==='action'
  const relatedLaws=nb.id==='lydor'?['accord','diversifier','reserve']:nb.id==='valmont'?['hopital','rail','accueil_etudes']:nb.id==='marea'?['missions','diversifier','reserve']:['frontieres_controle','asile_delais','repartition_accueil']
 const trSpec=typeof TREATIES_V5!=='undefined'?TREATIES_V5.find(x=>x.nb===nb.id):null
 const trState=trSpec?s.v5?.treaties?.[trSpec.id]:null
 const canTreaty=typeof roleCapability==='function'?roleCapability(s,'treaty'):{ok:s.gov?.pm===s.me,why:'Réservé au Premier ministre.'}
 const canDiplo=typeof roleCapability==='function'?roleCapability(s,'diplo_state'):{ok:inPower(s),why:'Réservé au gouvernement.'}
 const treatyWhy=canTreaty.why||canTreaty.reason||'Réservé au Premier ministre.'
 const trHtml=trSpec?`<div class="companyCard" style="margin-top:10px">
  <div class="companyHead"><b>${esc(trSpec.title)}</b><span class="semPill ${trState?.active?'is-good':'is-muted'}" style="flex-shrink:0">${trState?.active?'En vigueur':'Non ratifié'}</span></div>
  <small>${esc(trSpec.desc)}</small>
  <p style="margin:4px 0 8px"><b>Effet :</b> ${esc(trSpec.bonus)} ${infoBtn('traites','Comprendre les traités')}</p>
  ${a?(canTreaty.ok
    ?((trState?.lastAct??-10)>=s.t?'<small class="muted">Décision déjà prise sur ce traité ce trimestre.</small>':trState?.active?pa('treaty '+trSpec.id+' suspend','Suspendre le traité',1,'soft'):pa('treaty '+trSpec.id+' sign','Ratifier / Renouveler',1,'primary'))
    :`<small class="muted">${esc(treatyWhy)} Vous pouvez toutefois exercer une influence publique ci-dessous.</small>`)
    :`<small class="muted">${esc(treatyWhy)}</small>`}
 </div>`:''
 const nonGovInfluence=a&&!canDiplo.ok?`<div class="eyebrow" style="margin-top:12px">Actions d’influence (hors gouvernement · sans signature d’État)</div>
  <div class="btns">
   ${pa('nbInfluence '+nb.id+' resolution',you().seats>0?'Déposer une résolution':'Faire porter une résolution',1,'primary')}
   ${pa('nbInfluence '+nb.id+' associations','Rencontrer les associations frontalières · 0,3\u00a0M\u00a0C',1,'soft',campaignError(.3))}
   ${pa('nbInfluence '+nb.id+' contest','Contester l’accord en public',1,'soft')}
  </div>`:''
 return panel(nb.name,`
  <div class="partyHero">
   <svg width="54" height="54" viewBox="-22 -22 44 44" aria-hidden="true"><circle cx="0" cy="0" r="20" fill="#efe8da" stroke="${dm.bg}" stroke-width="2.6"/>${geo?.crest||''}</svg>
   <div>
    <div class="nbBadgeRow" style="margin:0 0 4px"><span class="semPill" style="background:${dm.bg};color:${dm.txt}">${esc(dm.label)} · ${dip.score}/100</span>${chip(nb.orientation)}</div>
    <b>${esc(geo?.leader||nb.party)}</b>
    <small>${esc(nb.party)}</small>
   </div>
  </div>
  <p>${esc(nb.relation)}</p>
  <p class="muted">${esc(geo?.borderNote||'')}</p>
  ${dip.status==='crise'?note('<b>Tension frontalière active :</b> '+esc(dip.crisisText||'Mesures de rétorsion commerciale/frontalière en cours, impactant croissance, prix ou accueil en Astrée.'),true):''}
  ${ev?note('<b>Actualité frontalière ('+date(ev.t)+') :</b> '+esc(ev.title)+' — '+esc(ev.text)):''}
  <div class="kpiGrid smallKpi">
   <div class="kpiTile"><span>Population</span><strong>${fmt(nb.pop)}\u00a0M</strong></div>
   <div class="kpiTile"><span>PIB estimé</span><strong>${fmtInt(nb.gdp)}\u00a0Md</strong></div>
   <div class="kpiTile"><span>Relations</span><strong>${dip.score}/100</strong></div>
   <div class="kpiTile"><span>Statut</span><strong>${esc(dm.label)}</strong></div>
  </div>
  ${trHtml}
  ${a&&canDiplo.ok?`<div class="eyebrow" style="margin-top:12px">Actions diplomatiques de l’État</div>
   ${actUsed?note('Mission déjà conduite avec '+esc(nb.name)+' ce trimestre.'):`
   ${actionsBar(
    pa('diploAct '+nb.id+' negotiate','Ouvrir négociation',1,'primary'),
    pa('diploAct '+nb.id+' retaliate','Riposte / protection',1,'soft')
   )}`}`:nonGovInfluence}
  <h3>Mesures d’Astrée liées à cette frontière</h3>
  <div class="btns">${relatedLaws.filter(id=>policies[id]).map(id=>btn('law '+id,esc(policies[id].title),'soft')).join('')}</div>
  ${btn('region '+activeGroup,'Inspecter la région '+REGION_DATA[activeGroup].short,'text wide')}
 `,'Fiche diplomatique · Pays voisin','','neighbors')
}
