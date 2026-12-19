// Portraits SVG « Ligne Claire Politique » V4 — 16 portraits joueur (8 F / 8 H) + 23 figures persistantes.
// 5 contours de visage, 15 coiffures, 2 styles de lunettes, 4 barbes, ombrage bicolore, tenues variées, 0 clonage.

const PORTRAIT_GALLERY=[
 // 8 femmes (p01 à p08) — âges, morphologies, tenues et styles nettement différenciés
 {id:'p01',name:'Clara Moreau',gender:'F',age:'42 ans',style:'Carré structuré, tailleur marine & broche',
  face:'oval',skin:'#f0c9a8',hair:'#2b201b',hairStyle:'bob',suit:'#18334e',shirt:'#fbf8f0',accentType:'pin',accentColor:'#c58921',
  glasses:'',brows:'arch',eyes:'almond',nose:'straight',mouth:'warm',wrinkles:0,earrings:'pearl',beard:0},
 {id:'p02',name:'Nadia Mansouri',gender:'F',age:'35 ans',style:'Boucles denses, veste terracotta, col ouvert',
  face:'heart',skin:'#d59d73',hair:'#1c1614',hairStyle:'curly',suit:'#8c4727',shirt:'#fffdf6',accentType:'open',accentColor:'',
  glasses:'',brows:'thick',eyes:'round',nose:'soft',mouth:'smile',wrinkles:0,earrings:'hoop',beard:0},
 {id:'p03',name:'Hélène Delvaux',gender:'F',age:'61 ans',style:'Chignon argenté, lunettes rondes & foulard or',
  face:'slim',skin:'#f2cfb6',hair:'#b8bec7',hairStyle:'bun',suit:'#2a3748',shirt:'#f8f3e6',accentType:'scarf',accentColor:'#b89143',
  glasses:'round',brows:'straight',eyes:'narrow',nose:'aquiline',mouth:'firm',wrinkles:2,earrings:'pearl',beard:0},
 {id:'p04',name:'Sonia Diallo',gender:'F',age:'39 ans',style:'Coupe afro courte, blazer émeraude, port altier',
  face:'oval',skin:'#845437',hair:'#151212',hairStyle:'afro',suit:'#165a4c',shirt:'#fffdf6',accentType:'pin',accentColor:'#e8c384',
  glasses:'',brows:'arch',eyes:'almond',nose:'soft',mouth:'warm',wrinkles:0,earrings:'hoop',beard:0},
 {id:'p05',name:'Margaux Vasseur',gender:'F',age:'31 ans',style:'Ondulations rousses, col roulé anthracite',
  face:'round',skin:'#f7d7bf',hair:'#944120',hairStyle:'waves',suit:'#233041',shirt:'#1d2633',accentType:'turtleneck',accentColor:'#233041',
  glasses:'',brows:'arch',eyes:'round',nose:'soft',mouth:'smile',wrinkles:0,earrings:'',beard:0},
 {id:'p06',name:'Aïcha Benali',gender:'F',age:'48 ans',style:'Longs cheveux sombres, lunettes rectangulaires, prune',
  face:'square',skin:'#c48a62',hair:'#191616',hairStyle:'long',suit:'#472b52',shirt:'#faf6eb',accentType:'scarf',accentColor:'#c3a5bb',
  glasses:'rect',brows:'straight',eyes:'almond',nose:'straight',mouth:'firm',wrinkles:1,earrings:'pearl',beard:0},
 {id:'p07',name:'Béatrice Laurent',gender:'F',age:'65 ans',style:'Coupe pixie blond cendré, foulard carmin',
  face:'heart',skin:'#f0cab0',hair:'#cbb792',hairStyle:'pixie',suit:'#1d344c',shirt:'#fffcf3',accentType:'scarf',accentColor:'#9b3348',
  glasses:'',brows:'arch',eyes:'narrow',nose:'aquiline',mouth:'warm',wrinkles:2,earrings:'pearl',beard:0},
 {id:'p08',name:'Lin Mei-Ling',gender:'F',age:'44 ans',style:'Mèche asymétrique, lunettes fines, blazer bordeaux',
  face:'slim',skin:'#ecc8a2',hair:'#1a1a20',hairStyle:'side',suit:'#6f2336',shirt:'#fffdf6',accentType:'open',accentColor:'',
  glasses:'rect',brows:'straight',eyes:'narrow',nose:'soft',mouth:'smirk',wrinkles:1,earrings:'',beard:0},

 // 8 hommes (p09 à p16) — âges, visages, calvitie, barbes, lunettes, tenues bien distincts
 {id:'p09',name:'Julien Mercier',gender:'H',age:'41 ans',style:'Raie classique, costume anthracite, cravate bleue',
  face:'square',skin:'#ecc3a2',hair:'#3e2d22',hairStyle:'parted',suit:'#243240',shirt:'#ffffff',accentType:'tie',accentColor:'#2965a4',
  glasses:'',brows:'thick',eyes:'almond',nose:'straight',mouth:'firm',wrinkles:0,earrings:'',beard:1},
 {id:'p10',name:'Karim Belkacem',gender:'H',age:'37 ans',style:'Barbe dense, cheveux courts, veste bleu nuit',
  face:'oval',skin:'#c68e66',hair:'#191513',hairStyle:'crop',suit:'#122b44',shirt:'#f8f6ee',accentType:'tie',accentColor:'#b89143',
  glasses:'',brows:'thick',eyes:'round',nose:'aquiline',mouth:'warm',wrinkles:0,earrings:'',beard:2},
 {id:'p11',name:'Philippe Renaud',gender:'H',age:'62 ans',style:'Calvitie couronnée argentée, lunettes rondes',
  face:'round',skin:'#efcab0',hair:'#a6adb6',hairStyle:'bald',suit:'#2b3340',shirt:'#fcfaf3',accentType:'tie',accentColor:'#654d87',
  glasses:'round',brows:'straight',eyes:'narrow',nose:'aquiline',mouth:'firm',wrinkles:2,earrings:'',beard:0},
 {id:'p12',name:'Moussa Traoré',gender:'H',age:'47 ans',style:'Bouc soigné, lunettes rectangulaires, vert sapin',
  face:'square',skin:'#78492e',hair:'#141212',hairStyle:'buzz',suit:'#1a4b41',shirt:'#fffdf6',accentType:'tie',accentColor:'#c58921',
  glasses:'rect',brows:'thick',eyes:'almond',nose:'soft',mouth:'warm',wrinkles:1,earrings:'',beard:3},
 {id:'p13',name:'Antoine Giraud',gender:'H',age:'32 ans',style:'Mèche souple châtain, col ouvert sans cravate',
  face:'heart',skin:'#f4d1b6',hair:'#745030',hairStyle:'swept',suit:'#2d4760',shirt:'#eef3f7',accentType:'open',accentColor:'',
  glasses:'',brows:'arch',eyes:'round',nose:'straight',mouth:'smile',wrinkles:0,earrings:'',beard:0},
 {id:'p14',name:'David Kowalski',gender:'H',age:'55 ans',style:'Barbe poivre et sel, veste tweed, cravate brique',
  face:'round',skin:'#e9bfa2',hair:'#7d838c',hairStyle:'receding',suit:'#524538',shirt:'#f9f5ea',accentType:'tie',accentColor:'#944126',
  glasses:'',brows:'thick',eyes:'narrow',nose:'aquiline',mouth:'warm',wrinkles:2,earrings:'',beard:2},
 {id:'p15',name:'Romain Chevalier',gender:'H',age:'49 ans',style:'Pompadour brun, lunettes rectangulaires, col roulé',
  face:'slim',skin:'#e5bb9a',hair:'#2a221d',hairStyle:'pompadour',suit:'#192838',shirt:'#253445',accentType:'turtleneck',accentColor:'#253445',
  glasses:'rect',brows:'angled',eyes:'almond',nose:'straight',mouth:'smirk',wrinkles:1,earrings:'',beard:1},
 {id:'p16',name:'Éric Takahashi',gender:'H',age:'57 ans',style:'Cheveux grisonnants courts, costume sarcelle',
  face:'oval',skin:'#e7c09a',hair:'#43464f',hairStyle:'sideM',suit:'#1e3640',shirt:'#fcfbf6',accentType:'tie',accentColor:'#2d7d8a',
  glasses:'round',brows:'straight',eyes:'narrow',nose:'soft',mouth:'firm',wrinkles:2,earrings:'',beard:0}
]

// Casting persistant des 9 chefs historiques + conseillère + 13 personnalités d'Astrée (chacun morphologiquement unique)
const CAST_PORTRAITS={
 // 9 chefs de partis historiques (id 0..8)
 party_0:{face:'oval',skin:'#f0c9a8',hair:'#3d2a20',hairStyle:'bob',suit:'#1f4f82',shirt:'#fffdf6',accentType:'scarf',accentColor:'#c58921',glasses:'',brows:'arch',eyes:'almond',nose:'straight',mouth:'warm',wrinkles:1,earrings:'pearl',beard:0}, // Camille Delmas (BC)
 party_1:{face:'square',skin:'#d39c72',hair:'#1b1715',hairStyle:'crop',suit:'#822a3c',shirt:'#fbf8f1',accentType:'open',accentColor:'',glasses:'',brows:'thick',eyes:'almond',nose:'aquiline',mouth:'firm',wrinkles:1,earrings:'',beard:2}, // Anis Rivière (AP)
 party_2:{face:'heart',skin:'#f5d2b8',hair:'#824324',hairStyle:'waves',suit:'#196150',shirt:'#fffcf3',accentType:'turtleneck',accentColor:'#196150',glasses:'round',brows:'arch',eyes:'round',nose:'soft',mouth:'smile',wrinkles:0,earrings:'hoop',beard:0}, // Maëlle Varenne (EC)
 party_3:{face:'slim',skin:'#ecc5a6',hair:'#888f99',hairStyle:'receding',suit:'#26374a',shirt:'#ffffff',accentType:'tie',accentColor:'#c58921',glasses:'rect',brows:'straight',eyes:'narrow',nose:'aquiline',mouth:'smirk',wrinkles:2,earrings:'',beard:0}, // Émile Arnaud (UC)
 party_4:{face:'oval',skin:'#f2ccb2',hair:'#4e3628',hairStyle:'bun',suit:'#4d3969',shirt:'#fdfaf1',accentType:'pin',accentColor:'#e8c384',glasses:'',brows:'angled',eyes:'almond',nose:'straight',mouth:'firm',wrinkles:1,earrings:'pearl',beard:0}, // Inès Beaumont (PC)
 party_5:{face:'square',skin:'#e5bb9a',hair:'#423730',hairStyle:'bald',suit:'#6d351b',shirt:'#fbf7ee',accentType:'tie',accentColor:'#10283f',glasses:'',brows:'thick',eyes:'narrow',nose:'aquiline',mouth:'firm',wrinkles:2,earrings:'',beard:3}, // Victor Sorel (MP)
 party_6:{face:'round',skin:'#c89069',hair:'#191515',hairStyle:'curly',suit:'#6f192f',shirt:'#fffdf6',accentType:'open',accentColor:'',glasses:'',brows:'thick',eyes:'round',nose:'soft',mouth:'firm',wrinkles:0,earrings:'hoop',beard:0}, // Nadia Khelifi (FR)
 party_7:{face:'round',skin:'#ebc1a2',hair:'#a3aab4',hairStyle:'parted',suit:'#1f5b66',shirt:'#f8f5ec',accentType:'scarf',accentColor:'#8c5f23',glasses:'round',brows:'straight',eyes:'round',nose:'soft',mouth:'warm',wrinkles:2,earrings:'',beard:2}, // Henri Delacroix (LT)
 party_8:{face:'slim',skin:'#ecc6aa',hair:'#242224',hairStyle:'pompadour',suit:'#3e1e1e',shirt:'#ffffff',accentType:'tie',accentColor:'#5a2e2e',glasses:'',brows:'angled',eyes:'narrow',nose:'straight',mouth:'firm',wrinkles:1,earrings:'',beard:0}, // Damien Roche (VN)
 // Conseillère de cabinet (Maëlys Laurent)
 advisor:{face:'heart',skin:'#eec7a8',hair:'#2f241f',hairStyle:'side',suit:'#13263a',shirt:'#fffdf6',accentType:'pin',accentColor:'#b89143',glasses:'rect',brows:'arch',eyes:'almond',nose:'soft',mouth:'warm',wrinkles:0,earrings:'pearl',beard:0},
 // 13 personnalités non partisanes
 fig_cour:{face:'slim',skin:'#f2cdb4',hair:'#b6bdc6',hairStyle:'bun',suit:'#182332',shirt:'#fffdf7',accentType:'scarf',accentColor:'#9c6d27',glasses:'round',brows:'straight',eyes:'narrow',nose:'aquiline',mouth:'firm',wrinkles:2,earrings:'pearl',beard:0},
 fig_banque:{face:'square',skin:'#e8c1a2',hair:'#9096a0',hairStyle:'bald',suit:'#1f2c3a',shirt:'#ffffff',accentType:'tie',accentColor:'#1e4d7e',glasses:'rect',brows:'straight',eyes:'narrow',nose:'straight',mouth:'firm',wrinkles:2,earrings:'',beard:0},
 fig_assemblee:{face:'oval',skin:'#e6bc9b',hair:'#5a5e66',hairStyle:'receding',suit:'#16293d',shirt:'#fffcf4',accentType:'tie',accentColor:'#8f1d38',glasses:'',brows:'thick',eyes:'almond',nose:'aquiline',mouth:'warm',wrinkles:2,earrings:'',beard:3},
 fig_valroyal:{face:'heart',skin:'#f0c9ac',hair:'#684128',hairStyle:'pixie',suit:'#23486b',shirt:'#fffdf6',accentType:'scarf',accentColor:'#c3a5bb',glasses:'',brows:'arch',eyes:'round',nose:'soft',mouth:'smile',wrinkles:1,earrings:'hoop',beard:0},
 fig_nord:{face:'oval',skin:'#c68f68',hair:'#1c1716',hairStyle:'long',suit:'#803244',shirt:'#faf6eb',accentType:'pin',accentColor:'#e8c384',glasses:'',brows:'thick',eyes:'almond',nose:'straight',mouth:'firm',wrinkles:1,earrings:'hoop',beard:0},
 fig_azurine:{face:'square',skin:'#dda982',hair:'#2a2320',hairStyle:'swept',suit:'#1d5962',shirt:'#fffdf7',accentType:'open',accentColor:'',glasses:'',brows:'angled',eyes:'almond',nose:'aquiline',mouth:'smirk',wrinkles:1,earrings:'',beard:2},
 fig_hautes:{face:'round',skin:'#f3d0b5',hair:'#c1c7cf',hairStyle:'shortF',suit:'#3e523a',shirt:'#fbf8ef',accentType:'scarf',accentColor:'#b2c6a1',glasses:'round',brows:'arch',eyes:'round',nose:'soft',mouth:'warm',wrinkles:2,earrings:'pearl',beard:0},
 fig_syndicat:{face:'square',skin:'#bf875f',hair:'#1c1817',hairStyle:'buzz',suit:'#473330',shirt:'#ece7dc',accentType:'turtleneck',accentColor:'#3b2b28',glasses:'',brows:'thick',eyes:'narrow',nose:'straight',mouth:'firm',wrinkles:1,earrings:'',beard:2},
 fig_patronat:{face:'slim',skin:'#f1cbb0',hair:'#a6824e',hairStyle:'bob',suit:'#2c384b',shirt:'#ffffff',accentType:'pin',accentColor:'#b89143',glasses:'rect',brows:'angled',eyes:'narrow',nose:'straight',mouth:'smirk',wrinkles:1,earrings:'pearl',beard:0},
 fig_ferronord:{face:'square',skin:'#e2b898',hair:'#6e737b',hairStyle:'crop',suit:'#333d48',shirt:'#f4f5f6',accentType:'tie',accentColor:'#6b3a24',glasses:'',brows:'thick',eyes:'narrow',nose:'aquiline',mouth:'firm',wrinkles:2,earrings:'',beard:1},
 fig_courrier:{face:'heart',skin:'#f3ceb2',hair:'#3e291e',hairStyle:'waves',suit:'#1c3148',shirt:'#fffcf3',accentType:'scarf',accentColor:'#b89143',glasses:'rect',brows:'arch',eyes:'almond',nose:'soft',mouth:'warm',wrinkles:0,earrings:'pearl',beard:0},
 fig_radio:{face:'oval',skin:'#ecc2a2',hair:'#4d3627',hairStyle:'parted',suit:'#2f3f50',shirt:'#f8f6ef',accentType:'tie',accentColor:'#b84055',glasses:'',brows:'angled',eyes:'round',nose:'straight',mouth:'smirk',wrinkles:1,earrings:'',beard:1},
 fig_agora:{face:'round',skin:'#8b5a3c',hair:'#171413',hairStyle:'afro',suit:'#563262',shirt:'#fffdf7',accentType:'open',accentColor:'',glasses:'round',brows:'arch',eyes:'round',nose:'soft',mouth:'smile',wrinkles:0,earrings:'hoop',beard:0}
}

function getPortraitSpec(id){
 if(!id)return PORTRAIT_GALLERY[0]
 if(typeof id==='object')return id
 return CAST_PORTRAITS[id]||PORTRAIT_GALLERY.find(p=>p.id===id)||PORTRAIT_GALLERY[0]
}

function facePathSvg(shape){
 switch(shape){
  case 'square':return 'M32,42 Q32,27 50,27 Q68,27 68,42 L67,58 Q66,67 50,69 Q34,67 33,58 Z'
  case 'heart':return 'M32,42 Q33,27 50,27 Q67,27 68,42 Q67,56 50,69 Q33,56 32,42 Z'
  case 'slim':return 'M34,43 Q34,26 50,26 Q66,26 66,43 Q66,66 50,70 Q34,66 34,43 Z'
  case 'round':return 'M31,45 Q31,27 50,27 Q69,27 69,45 Q69,67 50,68 Q31,67 31,45 Z'
  default:return 'M33,44 Q33,27 50,27 Q67,27 67,44 Q67,66 50,68.5 Q33,66 33,44 Z'
 }
}

function hairBackSvg(style,color){
 switch(style){
  case 'bob':return `<path d="M26,48 Q25,23 50,21 Q75,23 74,48 L76,66 Q69,70 63,65 L37,65 Q31,70 24,66 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'long':return `<path d="M25,46 Q24,21 50,20 Q76,21 75,46 L78,80 L22,80 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'waves':return `<path d="M26,46 Q24,22 50,20 Q76,22 74,46 Q80,60 73,74 L27,74 Q20,60 26,46 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'curly':return `<path d="M23,46 C19,29 31,18 50,18 C69,18 81,29 77,46 C81,57 75,68 66,69 L34,69 C25,68 19,57 23,46 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'afro':return `<path d="M23,45 C19,25 32,14 50,14 C68,14 81,25 77,45 C77,55 72,62 66,62 L34,62 C28,62 23,55 23,45 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'bun':return `<circle cx="50" cy="18" r="10.5" fill="${color}" stroke="#13263a" stroke-width="1.6"/><path d="M29,44 Q29,23 50,22 Q71,23 71,44 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  default:return ''
 }
}

function hairFrontSvg(style,color){
 switch(style){
  case 'bob':case 'long':return `<path d="M29,42 Q32,25 50,24 Q68,25 71,42 Q62,33 52,32 Q39,33 29,42 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'waves':return `<path d="M29,43 Q33,25 50,24 Q67,25 71,43 Q60,32 45,35 Q36,36 29,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'curly':return `<path d="M29,41 Q34,25 50,24 Q66,25 71,41 Q64,34 57,36 Q50,31 43,36 Q36,34 29,41 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'afro':return `<path d="M29,40 Q35,27 50,26 Q65,27 71,40 Q63,34 50,33 Q37,34 29,40 Z" fill="${color}" stroke="#13263a" stroke-width="1.4"/>`
  case 'bun':return `<path d="M30,42 Q33,25 50,24 Q67,25 70,42 Q60,32 50,32 Q40,32 30,42 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'shortF':return `<path d="M28,43 Q28,22 50,21 Q72,22 72,43 Q65,32 50,31 Q35,32 28,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'pixie':return `<path d="M28,44 Q28,22 51,21 Q72,22 71,41 Q62,30 48,32 Q37,35 28,44 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'side':return `<path d="M28,47 Q27,23 50,22 Q73,23 72,45 Q66,35 55,34 Q42,33 28,47 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'bald':return `<path d="M30,45 Q31,37 35,36 L34,46 Z M70,45 Q69,37 65,36 L66,46 Z" fill="${color}" stroke="#13263a" stroke-width="1.2"/><path d="M41,30 Q50,28 59,30" fill="none" stroke="#ffffff" stroke-opacity=".45" stroke-width="1.6" stroke-linecap="round"/>`
  case 'receding':return `<path d="M30,44 Q31,31 37,28 Q43,33 50,31 Q57,33 63,28 Q69,31 70,44 Q67,35 62,35 Q56,37 50,35 Q44,37 38,35 Q33,35 30,44 Z" fill="${color}" stroke="#13263a" stroke-width="1.4"/>`
  case 'buzz':return `<path d="M31,42 Q32,26 50,25 Q68,26 69,42 Q64,34 50,33 Q36,34 31,42 Z" fill="${color}" stroke="#13263a" stroke-width="1.3"/>`
  case 'pompadour':return `<path d="M30,43 Q27,20 53,18 Q74,20 70,43 Q62,31 46,32 Q36,33 30,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.6"/>`
  case 'swept':return `<path d="M29,43 Q28,23 51,21 Q73,23 71,43 Q63,31 48,32 Q37,33 29,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'sideM':return `<path d="M30,43 Q30,24 50,23 Q70,24 70,43 Q63,32 55,32 Q43,31 30,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  case 'crop':return `<path d="M30,42 Q30,24 50,23 Q70,24 70,42 Q64,33 50,33 Q36,33 30,42 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
  default:return `<path d="M30,43 Q30,23 50,22 Q70,23 70,43 Q61,32 47,33 Q37,34 30,43 Z" fill="${color}" stroke="#13263a" stroke-width="1.5"/>`
 }
}

let _portraitClipSeq=0
function portraitSvg(id,opts={}){
 const p=getPortraitSpec(id)
 const size=opts.size||52
 const accent=opts.accent||'#b89143'
 const cls=opts.cls||'portraitSvg'
 const label=opts.label||'Portrait'
 const cid='pc_'+((_portraitClipSeq=(_portraitClipSeq+1)%100000))

 // Tenue / col / accessoire (cravate, foulard, col roulé, broche ou col ouvert)
 let attireHtml=`<path d="M40,72 L50,89 L60,72 Z" fill="${p.shirt}" stroke="#13263a" stroke-width="1.3"/>`
 if(p.accentType==='turtleneck'){
  attireHtml=`<path d="M41,69 H59 V84 H41 Z" fill="${p.shirt}" stroke="#13263a" stroke-width="1.5"/>`
 }else if(p.accentType==='tie'&&p.accentColor){
  attireHtml+=`<path d="M46,74 L54,74 L52.5,96 L47.5,96 Z" fill="${p.accentColor}" stroke="#13263a" stroke-width="1.2"/>`
 }else if(p.accentType==='scarf'&&p.accentColor){
  attireHtml+=`<path d="M38,71 Q50,81 62,71 L65,80 Q50,89 35,80 Z" fill="${p.accentColor}" stroke="#13263a" stroke-width="1.3"/>`
 }else if(p.accentType==='pin'&&p.accentColor){
  attireHtml+=`<circle cx="33" cy="83" r="2.6" fill="${p.accentColor}" stroke="#13263a" stroke-width="1"/>`
 }

 // Barbe / bouc / barbe courte
 let beardHtml=''
 if(p.beard===2)beardHtml=`<path d="M34,53 Q35,69 50,70.5 Q65,69 66,53 Q61,61 50,62 Q39,61 34,53 Z" fill="${p.hair}" opacity=".88"/>`
 else if(p.beard===3)beardHtml=`<path d="M43,58 Q50,56.5 57,58 Q56,68.5 50,69.5 Q44,68.5 43,58 Z" fill="${p.hair}" opacity=".84"/>`
 else if(p.beard===1)beardHtml=`<path d="M36,56 Q39,67 50,68 Q61,67 64,56 Q58,63 50,63 Q42,63 36,56 Z" fill="${p.hair}" opacity=".32"/>`

 // Lunettes (rondes ou rectangulaires)
 let glassesHtml=''
 if(p.glasses==='round'){
  glassesHtml=`<g fill="#ffffff22" stroke="#13263a" stroke-width="1.55"><circle cx="42" cy="48.5" r="5.3"/><circle cx="58" cy="48.5" r="5.3"/><path d="M47.3,48.5 H52.7" fill="none"/></g>`
 }else if(p.glasses==='rect'){
  glassesHtml=`<g fill="#ffffff22" stroke="#13263a" stroke-width="1.55"><rect x="36.2" y="44.8" width="11.2" height="7.2" rx="2.4"/><rect x="52.6" y="44.8" width="11.2" height="7.2" rx="2.4"/><path d="M47.4,48.4 H52.6" fill="none"/></g>`
 }

 // Sourcils, yeux, nez, bouche variés
 const browPath=p.brows==='thick'?'M37.5,43.8 Q42,42 46.5,43.8 M53.5,43.8 Q58,42 62.5,43.8'
  :p.brows==='angled'?'M38,44.5 L46.5,42.5 M53.5,42.5 L62,44.5'
  :p.brows==='straight'?'M38,43.8 H46 M54,43.8 H62'
  :'M38,44.2 Q42,41.6 46,44 M54,44 Q58,41.6 62,44.2'
 const browW=p.brows==='thick'?2.3:1.55
 const eyesHtml=p.eyes==='narrow'
  ?`<ellipse cx="42" cy="48.5" rx="2.2" ry="1.4" fill="#13263a"/><ellipse cx="58" cy="48.5" rx="2.2" ry="1.4" fill="#13263a"/>`
  :p.eyes==='round'
  ?`<circle cx="42" cy="48.5" r="2.2" fill="#13263a"/><circle cx="58" cy="48.5" r="2.2" fill="#13263a"/><circle cx="41.4" cy="47.8" r=".65" fill="#fff"/><circle cx="57.4" cy="47.8" r=".65" fill="#fff"/>`
  :`<ellipse cx="42" cy="48.5" rx="2.1" ry="1.75" fill="#13263a"/><ellipse cx="58" cy="48.5" rx="2.1" ry="1.75" fill="#13263a"/><circle cx="41.4" cy="47.9" r=".55" fill="#fff"/>`
 const nosePath=p.nose==='aquiline'?'M50,47 L48,54.8 Q50.5,56.2 52.5,54.5'
  :p.nose==='soft'?'M49.5,49 L48.8,54.2 Q50.2,55.2 51.6,54.2'
  :'M50,47.5 L48.6,54.5 L51.6,54.8'
 const mouthPath=p.mouth==='smile'?'M43.5,59.5 Q50,64.2 56.5,59.5'
  :p.mouth==='firm'?'M44.5,60.6 Q50,60.2 55.5,60.6'
  :p.mouth==='smirk'?'M44.5,60.8 Q51,62.4 56,59.4'
  :'M44,60 Q50,62.8 56,60'

 const wrinklesHtml=p.wrinkles>=2
  ?`<path d="M41,38.5 Q50,37 59,38.5 M37.5,56.5 Q39.8,60 42,61.5 M62.5,56.5 Q60.2,60 58,61.5" fill="none" stroke="#13263a" stroke-width=".9" opacity=".32"/>`
  :p.wrinkles===1?`<path d="M38.5,57.5 Q40,60 42,61 M61.5,57.5 Q60,60 58,61" fill="none" stroke="#13263a" stroke-width=".85" opacity=".22"/>`:''
 const earringsHtml=p.earrings==='hoop'
  ?`<circle cx="31.2" cy="55" r="2.6" fill="none" stroke="#d4af64" stroke-width="1.3"/><circle cx="68.8" cy="55" r="2.6" fill="none" stroke="#d4af64" stroke-width="1.3"/>`
  :p.earrings==='pearl'?`<circle cx="31.5" cy="54.2" r="1.8" fill="#fbf5e6" stroke="#13263a" stroke-width=".85"/><circle cx="68.5" cy="54.2" r="1.8" fill="#fbf5e6" stroke="#13263a" stroke-width=".85"/>`:''

 return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}">
  <circle cx="50" cy="50" r="47" fill="#f7f1e3" stroke="${accent}" stroke-width="4.4"/>
  <circle cx="50" cy="50" r="42.5" fill="#efe6d3" stroke="#c8ab73" stroke-width="1.15"/>
  <g>
   <clipPath id="${cid}"><circle cx="50" cy="50" r="42"/></clipPath>
   <g clip-path="url(#${cid})">
    <path d="M8,8 H92 V92 H8 Z" fill="#f2ead8"/>
    <path d="M52,8 H92 V92 H52 Z" fill="#e7dcc4" opacity=".45"/>
    ${hairBackSvg(p.hairStyle,p.hair)}
    <path d="M17,99 Q21,74 41,72 L59,72 Q79,74 83,99 Z" fill="${p.suit}" stroke="#13263a" stroke-width="1.8"/>
    <path d="M52,72 L59,72 Q79,74 83,99 L54,99 Z" fill="#0d1b2a" opacity=".16"/>
    ${attireHtml}
    <path d="M43,64 L43,75 Q50,79.5 57,75 L57,64 Z" fill="${p.skin}" stroke="#13263a" stroke-width="1.5"/>
    <path d="M43,65 Q50,71 57,65 L57,71 Q50,75 43,71 Z" fill="#13263a" opacity=".14"/>
    <circle cx="31.8" cy="51" r="3.4" fill="${p.skin}" stroke="#13263a" stroke-width="1.4"/>
    <circle cx="68.2" cy="51" r="3.4" fill="${p.skin}" stroke="#13263a" stroke-width="1.4"/>
    ${earringsHtml}
    <path d="${facePathSvg(p.face)}" fill="${p.skin}" stroke="#13263a" stroke-width="1.7"/>
    <path d="M54,28 Q67,30 67,46 Q66,64 50,68 Q61,62 61,45 Q61,32 54,28 Z" fill="#13263a" opacity=".10"/>
    <ellipse cx="41" cy="53" rx="4.5" ry="2.6" fill="#ffffff" opacity=".16"/>
    ${beardHtml}
    ${hairFrontSvg(p.hairStyle,p.hair)}
    <path d="${browPath}" fill="none" stroke="${p.hair}" stroke-width="${browW}" stroke-linecap="round"/>
    ${eyesHtml}
    <path d="${nosePath}" fill="none" stroke="#13263a" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="${mouthPath}" fill="none" stroke="#742c33" stroke-width="1.65" stroke-linecap="round"/>
    ${wrinklesHtml}
    ${glassesHtml}
   </g>
  </g>
 </svg>`
}

function partyPortraitId(s,partyId){
 if(s&&partyId===s.me&&s.profile?.portraitId)return s.profile.portraitId
 if(partyId>=0&&partyId<=8)return 'party_'+partyId
 const idx=(partyId*3+5)%PORTRAIT_GALLERY.length
 return PORTRAIT_GALLERY[idx].id
}

function partyPortrait(s,partyId,size=48){
 const p=s.parties[partyId]
 if(!p)return ''
 return portraitSvg(partyPortraitId(s,partyId),{size,accent:p.color,label:p.leader+' ('+p.tag+')'})
}

// Rendu synchrone Canvas haute netteté du portrait joueur pour la carte de bilan PNG (0 dépendance réseau/CORS)
function drawPortraitCanvas(ctx,id,cx,cy,r,accent='#b89143'){
 const p=getPortraitSpec(id)
 ctx.save()
 ctx.translate(cx,cy)
 const sc=r/47
 ctx.scale(sc,sc)
 ctx.translate(-50,-50)
 ctx.beginPath();ctx.arc(50,50,47,0,Math.PI*2);ctx.fillStyle='#f7f1e3';ctx.fill()
 ctx.lineWidth=4.4;ctx.strokeStyle=accent;ctx.stroke()
 ctx.beginPath();ctx.arc(50,50,42.5,0,Math.PI*2);ctx.fillStyle='#efe6d3';ctx.fill()
 ctx.lineWidth=1.15;ctx.strokeStyle='#c8ab73';ctx.stroke()
 ctx.save();ctx.beginPath();ctx.arc(50,50,42,0,Math.PI*2);ctx.clip()
 if(['bob','long','waves','curly','afro','bun'].includes(p.hairStyle)){
  ctx.fillStyle=p.hair;ctx.strokeStyle='#13263a';ctx.lineWidth=1.6
  if(p.hairStyle==='bun'){ctx.beginPath();ctx.arc(50,18,10.5,0,Math.PI*2);ctx.fill();ctx.stroke()}
  ctx.beginPath();ctx.ellipse(50,46,24,25,0,0,Math.PI*2);ctx.fill();ctx.stroke()
 }
 ctx.fillStyle=p.suit;ctx.strokeStyle='#13263a';ctx.lineWidth=1.8
 ctx.beginPath();ctx.moveTo(17,99);ctx.quadraticCurveTo(21,74,41,72);ctx.lineTo(59,72);ctx.quadraticCurveTo(79,74,83,99);ctx.closePath();ctx.fill();ctx.stroke()
 ctx.fillStyle=p.shirt;ctx.beginPath();ctx.moveTo(40,72);ctx.lineTo(50,89);ctx.lineTo(60,72);ctx.closePath();ctx.fill();ctx.stroke()
 if(p.accentType==='tie'&&p.accentColor){ctx.fillStyle=p.accentColor;ctx.beginPath();ctx.moveTo(46,74);ctx.lineTo(54,74);ctx.lineTo(52.5,96);ctx.lineTo(47.5,96);ctx.closePath();ctx.fill()}
 else if(p.accentType==='scarf'&&p.accentColor){ctx.fillStyle=p.accentColor;ctx.beginPath();ctx.ellipse(50,79,14,6,0,0,Math.PI*2);ctx.fill()}
 ctx.fillStyle=p.skin;ctx.fillRect(43,64,14,12)
 ctx.beginPath();ctx.ellipse(50,47,p.face==='slim'?15.5:p.face==='round'?18.5:17,21,0,0,Math.PI*2);ctx.fill();ctx.lineWidth=1.7;ctx.stroke()
 if(p.beard){
  ctx.fillStyle=p.hair;ctx.globalAlpha=p.beard>=2?.85:.32
  ctx.beginPath();ctx.arc(50,54,p.beard===3?9:15,0.15*Math.PI,0.85*Math.PI);ctx.fill();ctx.globalAlpha=1
 }
 if(p.hairStyle!=='bald'){ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(50,40,18,Math.PI,2*Math.PI);ctx.fill()}
 ctx.fillStyle='#13263a'
 ctx.beginPath();ctx.arc(42,48.5,2,0,Math.PI*2);ctx.arc(58,48.5,2,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle='#742c33';ctx.lineWidth=1.65
 ctx.beginPath();ctx.moveTo(44,60);ctx.quadraticCurveTo(50,62.8,56,60);ctx.stroke()
 if(p.glasses==='round'){
  ctx.strokeStyle='#13263a';ctx.lineWidth=1.55
  ctx.beginPath();ctx.arc(42,48.5,5.2,0,Math.PI*2);ctx.stroke()
  ctx.beginPath();ctx.arc(58,48.5,5.2,0,Math.PI*2);ctx.stroke()
 }else if(p.glasses==='rect'){
  ctx.strokeStyle='#13263a';ctx.lineWidth=1.55
  ctx.strokeRect(36.2,44.8,11.2,7.2);ctx.strokeRect(52.6,44.8,11.2,7.2)
 }
 ctx.restore()
 ctx.restore()
}
