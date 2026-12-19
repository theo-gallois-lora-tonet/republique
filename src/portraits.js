// Portraits SVG « Ligne Claire Politique » — 16 portraits joueur (8 F / 8 H) + casting persistant d'Astrée.
// Zéro emoji, zéro image externe, rendu vecteur SVG net + rendu synchrone Canvas pour la carte de bilan.

const PORTRAIT_GALLERY=[
 // 8 femmes (p01 à p08)
 {id:'p01',name:'Clara Moreau',gender:'F',age:'42 ans',style:'Tailleur marine, carré brun',
  skin:'#f0c9a8',hair:'#2b221e',hairStyle:'bob',suit:'#19344f',shirt:'#fbf8f0',tie:'#b84055',glasses:false,wrinkles:0,earrings:true,beard:0},
 {id:'p02',name:'Nadia Mansouri',gender:'F',age:'36 ans',style:'Veste ocre, cheveux bouclés',
  skin:'#d8a278',hair:'#1e1816',hairStyle:'curly',suit:'#7d5022',shirt:'#fffdf6',tie:'',glasses:false,wrinkles:0,earrings:true,beard:0},
 {id:'p03',name:'Hélène Delvaux',gender:'F',age:'58 ans',style:'Chignon argenté, lunettes fines',
  skin:'#f3cfb4',hair:'#b6bcc4',hairStyle:'bun',suit:'#2e3c4f',shirt:'#f6f2e7',tie:'#c58921',glasses:true,wrinkles:2,earrings:true,beard:0},
 {id:'p04',name:'Sonia Diallo',gender:'F',age:'39 ans',style:'Coupe courte, veste émeraude',
  skin:'#8b5a3c',hair:'#161312',hairStyle:'shortF',suit:'#165a4c',shirt:'#fffdf5',tie:'',glasses:false,wrinkles:0,earrings:true,beard:0},
 {id:'p05',name:'Margaux Vasseur',gender:'F',age:'32 ans',style:'Mi-longs roux, col roulé sombre',
  skin:'#f6d5bc',hair:'#8c3d22',hairStyle:'waves',suit:'#233245',shirt:'#1b2636',tie:'',glasses:false,wrinkles:0,earrings:false,beard:0},
 {id:'p06',name:'Aïcha Benali',gender:'F',age:'47 ans',style:'Cheveux longs sombres, lunettes',
  skin:'#c89068',hair:'#1b1716',hairStyle:'long',suit:'#3e2948',shirt:'#faf6eb',tie:'',glasses:true,wrinkles:1,earrings:true,beard:0},
 {id:'p07',name:'Béatrice Laurent',gender:'F',age:'63 ans',style:'Carré blond cendré, foulard or',
  skin:'#f1ccb0',hair:'#c7b28a',hairStyle:'bob',suit:'#1c3550',shirt:'#fffcf3',tie:'#c58921',glasses:false,wrinkles:2,earrings:true,beard:0},
 {id:'p08',name:'Lin Mei-Ling',gender:'F',age:'44 ans',style:'Coupe structurée, blazer bordeaux',
  skin:'#ecc7a2',hair:'#1c1b20',hairStyle:'side',suit:'#6f2336',shirt:'#fffdf6',tie:'',glasses:true,wrinkles:1,earrings:false,beard:0},
 // 8 hommes (p09 à p16)
 {id:'p09',name:'Julien Mercier',gender:'H',age:'41 ans',style:'Costume anthracite, cravate bleue',
  skin:'#ecc3a2',hair:'#3b2b22',hairStyle:'parted',suit:'#263442',shirt:'#ffffff',tie:'#2965a4',glasses:false,wrinkles:0,earrings:false,beard:1},
 {id:'p10',name:'Karim Belkacem',gender:'H',age:'38 ans',style:'Barbe taillée, veste bleu nuit',
  skin:'#c9926b',hair:'#1b1715',hairStyle:'crop',suit:'#122b44',shirt:'#f8f6ee',tie:'#9c6d27',glasses:false,wrinkles:0,earrings:false,beard:2},
 {id:'p11',name:'Philippe Renaud',gender:'H',age:'61 ans',style:'Tempes grises, lunettes d’écaille',
  skin:'#f0c8ab',hair:'#9ea5ae',hairStyle:'receding',suit:'#2b3340',shirt:'#fcfaf3',tie:'#654d87',glasses:true,wrinkles:2,earrings:false,beard:0},
 {id:'p12',name:'Moussa Traoré',gender:'H',age:'46 ans',style:'Lunettes fines, costume vert sombre',
  skin:'#7d4e33',hair:'#151313',hairStyle:'buzz',suit:'#1b4a43',shirt:'#fffdf6',tie:'#c58921',glasses:true,wrinkles:1,earrings:false,beard:1},
 {id:'p13',name:'Antoine Giraud',gender:'H',age:'33 ans',style:'Mèche souple, chemise ouverte',
  skin:'#f4d1b6',hair:'#68482d',hairStyle:'swept',suit:'#2d4760',shirt:'#f4f7f9',tie:'',glasses:false,wrinkles:0,earrings:false,beard:0},
 {id:'p14',name:'David Kowalski',gender:'H',age:'53 ans',style:'Moustache & barbe grise, tweed',
  skin:'#ecc2a4',hair:'#787e86',hairStyle:'parted',suit:'#4e4338',shirt:'#f9f5ea',tie:'#8c3d22',glasses:false,wrinkles:2,earrings:false,beard:2},
 {id:'p15',name:'Romain Chevalier',gender:'H',age:'49 ans',style:'Cheveux bruns, costume croisé',
  skin:'#e6bc9c',hair:'#2a2320',hairStyle:'sideM',suit:'#18293b',shirt:'#ffffff',tie:'#95334b',glasses:true,wrinkles:1,earrings:false,beard:0},
 {id:'p16',name:'Éric Takahashi',gender:'H',age:'56 ans',style:'Sérieux institutionnel, col cravate',
  skin:'#e8c19b',hair:'#2a2a30',hairStyle:'crop',suit:'#22303e',shirt:'#fcfbf6',tie:'#2d7d8a',glasses:true,wrinkles:1,earrings:false,beard:0}
]

// Casting persistant des 9 chefs historiques + conseillère + figures institutionnelles, locales, sociales et médias
const CAST_PORTRAITS={
 // 9 chefs de partis historiques (id 0..8)
 party_0:{skin:'#f0c9a8',hair:'#392820',hairStyle:'bob',suit:'#1e4d7e',shirt:'#fffdf6',tie:'#c58921',glasses:false,wrinkles:1,earrings:true,beard:0}, // Camille Delmas (BC)
 party_1:{skin:'#d59f75',hair:'#1e1917',hairStyle:'crop',suit:'#7d2738',shirt:'#fbf8f1',tie:'#10283f',glasses:false,wrinkles:1,earrings:false,beard:1}, // Anis Rivière (AP)
 party_2:{skin:'#f5d2b8',hair:'#6f3e26',hairStyle:'waves',suit:'#196150',shirt:'#fffcf3',tie:'',glasses:true,wrinkles:0,earrings:true,beard:0}, // Maëlle Varenne (EC)
 party_3:{skin:'#ecc5a6',hair:'#7c838c',hairStyle:'parted',suit:'#29384a',shirt:'#ffffff',tie:'#c58921',glasses:true,wrinkles:2,earrings:false,beard:0}, // Émile Arnaud (UC)
 party_4:{skin:'#f2ccb2',hair:'#4e3628',hairStyle:'bun',suit:'#4d3969',shirt:'#fdfaf1',tie:'',glasses:false,wrinkles:1,earrings:true,beard:0}, // Inès Beaumont (PC)
 party_5:{skin:'#e6bc9b',hair:'#3e342e',hairStyle:'receding',suit:'#6d351b',shirt:'#fbf7ee',tie:'#10283f',glasses:false,wrinkles:2,earrings:false,beard:1}, // Victor Sorel (MP)
 party_6:{skin:'#cc956e',hair:'#1a1616',hairStyle:'curly',suit:'#6b172c',shirt:'#fffdf6',tie:'',glasses:false,wrinkles:0,earrings:true,beard:0}, // Nadia Khelifi (FR)
 party_7:{skin:'#ecc2a3',hair:'#9ea5ae',hairStyle:'sideM',suit:'#1f5b66',shirt:'#f8f5ec',tie:'#8c5f23',glasses:true,wrinkles:2,earrings:false,beard:2}, // Henri Delacroix (LT)
 party_8:{skin:'#ecc6aa',hair:'#292626',hairStyle:'sideM',suit:'#3e1e1e',shirt:'#ffffff',tie:'#5a2e2e',glasses:false,wrinkles:1,earrings:false,beard:0}, // Damien Roche (VN)
 // Conseillère de cabinet (Initiation / Découverte)
 advisor:{skin:'#eec7a8',hair:'#2f241f',hairStyle:'side',suit:'#10283f',shirt:'#fffdf6',tie:'#c58921',glasses:true,wrinkles:0,earrings:true,beard:0},
 // Personnalités institutionnelles, territoriales, syndicales, économiques et médias
 fig_cour:{skin:'#f2cdb4',hair:'#aeb5be',hairStyle:'bun',suit:'#182332',shirt:'#fffdf7',tie:'#9c6d27',glasses:true,wrinkles:2,earrings:true,beard:0},
 fig_banque:{skin:'#e8c1a2',hair:'#8a9099',hairStyle:'receding',suit:'#1f2c3a',shirt:'#ffffff',tie:'#1e4d7e',glasses:true,wrinkles:2,earrings:false,beard:0},
 fig_assemblee:{skin:'#e6bc9b',hair:'#5a5e66',hairStyle:'parted',suit:'#16293d',shirt:'#fffcf4',tie:'#8f1d38',glasses:false,wrinkles:2,earrings:false,beard:1},
 fig_valroyal:{skin:'#f0c9ac',hair:'#5b3c27',hairStyle:'bob',suit:'#23486b',shirt:'#fffdf6',tie:'',glasses:false,wrinkles:1,earrings:true,beard:0},
 fig_nord:{skin:'#cb946d',hair:'#1e1918',hairStyle:'long',suit:'#803244',shirt:'#faf6eb',tie:'',glasses:false,wrinkles:1,earrings:true,beard:0},
 fig_azurine:{skin:'#e0b08a',hair:'#2a2320',hairStyle:'swept',suit:'#1d5962',shirt:'#fffdf7',tie:'#c58921',glasses:false,wrinkles:1,earrings:false,beard:2},
 fig_hautes:{skin:'#f3d0b5',hair:'#b8bec6',hairStyle:'shortF',suit:'#3e523a',shirt:'#fbf8ef',tie:'',glasses:true,wrinkles:2,earrings:true,beard:0},
 fig_syndicat:{skin:'#c48c64',hair:'#201c1b',hairStyle:'crop',suit:'#473330',shirt:'#ece7dc',tie:'',glasses:false,wrinkles:1,earrings:false,beard:2},
 fig_patronat:{skin:'#f1cbb0',hair:'#9c7b4c',hairStyle:'side',suit:'#2c384b',shirt:'#ffffff',tie:'#9c6d27',glasses:true,wrinkles:1,earrings:true,beard:0},
 fig_ferronord:{skin:'#e4ba9b',hair:'#6e737b',hairStyle:'buzz',suit:'#333d48',shirt:'#f4f5f6',tie:'#6b3a24',glasses:false,wrinkles:2,earrings:false,beard:1},
 fig_courrier:{skin:'#f3ceb2',hair:'#3e291e',hairStyle:'waves',suit:'#1c3148',shirt:'#fffcf3',tie:'#9c6d27',glasses:true,wrinkles:0,earrings:true,beard:0},
 fig_radio:{skin:'#ecc2a2',hair:'#473326',hairStyle:'parted',suit:'#2f3f50',shirt:'#f8f6ef',tie:'#b84055',glasses:false,wrinkles:1,earrings:false,beard:1},
 fig_agora:{skin:'#926040',hair:'#171413',hairStyle:'curly',suit:'#563262',shirt:'#fffdf7',tie:'',glasses:true,wrinkles:0,earrings:true,beard:0}
}

function getPortraitSpec(id){
 if(!id)return PORTRAIT_GALLERY[0]
 if(typeof id==='object')return id
 return CAST_PORTRAITS[id]||PORTRAIT_GALLERY.find(p=>p.id===id)||PORTRAIT_GALLERY[0]
}

function hairBackSvg(style,color){
 switch(style){
  case 'bob':return `<path d="M27,48 Q26,24 50,22 Q74,24 73,48 L75,65 Q68,69 63,64 L37,64 Q32,69 25,65 Z" fill="${color}" stroke="#10283f" stroke-width="1.6"/>`
  case 'long':return `<path d="M26,46 Q25,22 50,21 Q75,22 74,46 L77,78 L23,78 Z" fill="${color}" stroke="#10283f" stroke-width="1.6"/>`
  case 'waves':return `<path d="M27,46 Q25,23 50,21 Q75,23 73,46 Q78,60 72,73 L28,73 Q22,60 27,46 Z" fill="${color}" stroke="#10283f" stroke-width="1.6"/>`
  case 'curly':return `<path d="M25,46 C22,30 32,19 50,19 C68,19 78,30 75,46 C79,56 74,67 66,68 L34,68 C26,67 21,56 25,46 Z" fill="${color}" stroke="#10283f" stroke-width="1.6"/>`
  case 'bun':return `<circle cx="50" cy="19" r="10" fill="${color}" stroke="#10283f" stroke-width="1.6"/><path d="M30,44 Q30,24 50,23 Q70,24 70,44 Z" fill="${color}" stroke="#10283f" stroke-width="1.6"/>`
  default:return ''
 }
}

function hairFrontSvg(style,color){
 switch(style){
  case 'bob':case 'long':return `<path d="M30,42 Q32,26 50,25 Q68,26 70,42 Q63,34 52,33 Q39,34 30,42 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'waves':return `<path d="M30,43 Q33,26 50,25 Q67,26 70,43 Q60,33 46,35 Q36,36 30,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'curly':return `<path d="M30,41 Q34,26 50,25 Q66,26 70,41 Q64,34 57,36 Q50,32 43,36 Q36,34 30,41 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'bun':return `<path d="M31,42 Q33,26 50,25 Q67,26 69,42 Q60,33 50,33 Q40,33 31,42 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'shortF':return `<path d="M29,43 Q29,24 50,23 Q71,24 71,43 Q65,33 50,32 Q35,33 29,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'side':return `<path d="M29,46 Q28,24 50,23 Q72,24 71,45 Q66,35 55,34 Q42,33 29,46 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'receding':return `<path d="M31,43 Q31,32 37,29 Q43,33 50,31 Q57,33 63,29 Q69,32 69,43 Q67,35 62,35 Q56,37 50,35 Q44,37 38,35 Q33,35 31,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.4"/>`
  case 'buzz':return `<path d="M31,42 Q32,26 50,25 Q68,26 69,42 Q64,34 50,33 Q36,34 31,42 Z" fill="${color}" stroke="#10283f" stroke-width="1.3"/>`
  case 'swept':return `<path d="M30,43 Q29,24 51,22 Q72,24 70,43 Q63,31 48,32 Q37,33 30,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'sideM':return `<path d="M31,43 Q30,25 50,24 Q70,25 69,43 Q63,33 55,33 Q44,32 31,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  case 'crop':return `<path d="M30,42 Q30,24 50,23 Q70,24 70,42 Q64,33 50,33 Q36,33 30,42 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
  default:return `<path d="M31,43 Q31,24 50,23 Q69,24 69,43 Q62,33 48,33 Q38,34 31,43 Z" fill="${color}" stroke="#10283f" stroke-width="1.5"/>`
 }
}

let _portraitClipSeq=0
function portraitSvg(id,opts={}){
 const p=getPortraitSpec(id)
 const size=opts.size||52
 const accent=opts.accent||'#9c6d27'
 const cls=opts.cls||'portraitSvg'
 const label=opts.label||'Portrait'
 const cid='pc_'+((_portraitClipSeq=(_portraitClipSeq+1)%100000))
 const tieHtml=p.tie?`<path d="M46,75 L54,75 L52,96 L48,96 Z" fill="${p.tie}" stroke="#10283f" stroke-width="1.2"/>`:''
 const beardHtml=p.beard===2
  ?`<path d="M34,53 Q35,69 50,70 Q65,69 66,53 Q61,61 50,62 Q39,61 34,53 Z" fill="${p.hair}" opacity=".85"/>`
  :p.beard===1?`<path d="M36,56 Q39,67 50,68 Q61,67 64,56 Q58,63 50,63 Q42,63 36,56 Z" fill="${p.hair}" opacity=".35"/>`:''
 const glassesHtml=p.glasses
  ?`<g fill="none" stroke="#10283f" stroke-width="1.6"><rect x="37" y="45" width="10.5" height="7" rx="3"/><rect x="52.5" y="45" width="10.5" height="7" rx="3"/><path d="M47.5,48.5 L52.5,48.5"/></g>`:''
 const wrinklesHtml=p.wrinkles>=2
  ?`<path d="M42,39 Q50,37.5 58,39 M38,57 Q40,60 42,61 M62,57 Q60,60 58,61" fill="none" stroke="#10283f" stroke-width=".9" opacity=".32"/>`
  :p.wrinkles===1?`<path d="M39,58 Q40.5,60 42,61 M61,58 Q59.5,60 58,61" fill="none" stroke="#10283f" stroke-width=".85" opacity=".24"/>`:''
 const earringsHtml=p.earrings?`<circle cx="31.5" cy="54" r="1.7" fill="#e8c384" stroke="#10283f" stroke-width=".8"/><circle cx="68.5" cy="54" r="1.7" fill="#e8c384" stroke="#10283f" stroke-width=".8"/>`:''
 return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}">
  <circle cx="50" cy="50" r="47" fill="#f7f2e4" stroke="${accent}" stroke-width="4.5"/>
  <circle cx="50" cy="50" r="42.5" fill="#f2ead7" stroke="#c8ab73" stroke-width="1.2"/>
  <g>
   <clipPath id="${cid}"><circle cx="50" cy="50" r="42"/></clipPath>
   <g clip-path="url(#${cid})">
    ${hairBackSvg(p.hairStyle,p.hair)}
    <path d="M18,98 Q22,74 42,72 L58,72 Q78,74 82,98 Z" fill="${p.suit}" stroke="#10283f" stroke-width="1.8"/>
    <path d="M41,72 L50,89 L59,72 Z" fill="${p.shirt}" stroke="#10283f" stroke-width="1.3"/>
    ${tieHtml}
    <path d="M43,64 L43,75 Q50,79 57,75 L57,64 Z" fill="${p.skin}" stroke="#10283f" stroke-width="1.5"/>
    <circle cx="32" cy="51" r="3.4" fill="${p.skin}" stroke="#10283f" stroke-width="1.4"/>
    <circle cx="68" cy="51" r="3.4" fill="${p.skin}" stroke="#10283f" stroke-width="1.4"/>
    ${earringsHtml}
    <path d="M33,44 Q33,27 50,27 Q67,27 67,44 Q67,66 50,68 Q33,66 33,44 Z" fill="${p.skin}" stroke="#10283f" stroke-width="1.7"/>
    ${beardHtml}
    ${hairFrontSvg(p.hairStyle,p.hair)}
    <path d="M39,44.5 Q42.5,43 46,44.5 M54,44.5 Q57.5,43 61,44.5" fill="none" stroke="${p.hair}" stroke-width="1.7" stroke-linecap="round"/>
    <circle cx="42.5" cy="48.5" r="1.9" fill="#10283f"/><circle cx="57.5" cy="48.5" r="1.9" fill="#10283f"/>
    <path d="M50,48 L48.5,54.5 L51.5,55" fill="none" stroke="#10283f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M44.5,60.2 Q50,62.8 55.5,60.2" fill="none" stroke="#6f2c32" stroke-width="1.6" stroke-linecap="round"/>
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
function drawPortraitCanvas(ctx,id,cx,cy,r,accent='#9c6d27'){
 const p=getPortraitSpec(id)
 ctx.save()
 ctx.translate(cx,cy)
 const sc=r/47
 ctx.scale(sc,sc)
 ctx.translate(-50,-50)
 // Médaillon extérieur
 ctx.beginPath();ctx.arc(50,50,47,0,Math.PI*2);ctx.fillStyle='#f7f2e4';ctx.fill()
 ctx.lineWidth=4.5;ctx.strokeStyle=accent;ctx.stroke()
 ctx.beginPath();ctx.arc(50,50,42.5,0,Math.PI*2);ctx.fillStyle='#f2ead7';ctx.fill()
 ctx.lineWidth=1.2;ctx.strokeStyle='#c8ab73';ctx.stroke()
 // Clip interne
 ctx.save();ctx.beginPath();ctx.arc(50,50,42,0,Math.PI*2);ctx.clip()
 // Cheveux arrière pour coupes longues
 if(['bob','long','waves','curly','bun'].includes(p.hairStyle)){
  ctx.fillStyle=p.hair;ctx.strokeStyle='#10283f';ctx.lineWidth=1.6
  if(p.hairStyle==='bun'){ctx.beginPath();ctx.arc(50,19,10,0,Math.PI*2);ctx.fill();ctx.stroke()}
  ctx.beginPath();ctx.ellipse(50,46,24,25,0,0,Math.PI*2);ctx.fill();ctx.stroke()
 }
 // Épaules / costume
 ctx.fillStyle=p.suit;ctx.strokeStyle='#10283f';ctx.lineWidth=1.8
 ctx.beginPath();ctx.moveTo(18,98);ctx.quadraticCurveTo(22,74,42,72);ctx.lineTo(58,72);ctx.quadraticCurveTo(78,74,82,98);ctx.closePath();ctx.fill();ctx.stroke()
 // Chemise & cravate
 ctx.fillStyle=p.shirt;ctx.beginPath();ctx.moveTo(41,72);ctx.lineTo(50,89);ctx.lineTo(59,72);ctx.closePath();ctx.fill();ctx.stroke()
 if(p.tie){ctx.fillStyle=p.tie;ctx.beginPath();ctx.moveTo(46,75);ctx.lineTo(54,75);ctx.lineTo(52,96);ctx.lineTo(48,96);ctx.closePath();ctx.fill()}
 // Cou & visage
 ctx.fillStyle=p.skin;ctx.fillRect(43,64,14,12)
 ctx.beginPath();ctx.ellipse(50,47,17,21,0,0,Math.PI*2);ctx.fill();ctx.lineWidth=1.7;ctx.stroke()
 // Barbe
 if(p.beard){
  ctx.fillStyle=p.hair;ctx.globalAlpha=p.beard===2?.82:.32
  ctx.beginPath();ctx.arc(50,54,15,0.15*Math.PI,0.85*Math.PI);ctx.fill();ctx.globalAlpha=1
 }
 // Coiffure avant
 ctx.fillStyle=p.hair;ctx.beginPath();ctx.arc(50,40,18,Math.PI,2*Math.PI);ctx.fill()
 // Yeux & sourire
 ctx.fillStyle='#10283f'
 ctx.beginPath();ctx.arc(42.5,48.5,2,0,Math.PI*2);ctx.arc(57.5,48.5,2,0,Math.PI*2);ctx.fill()
 ctx.strokeStyle='#6f2c32';ctx.lineWidth=1.7
 ctx.beginPath();ctx.moveTo(44.5,60);ctx.quadraticCurveTo(50,63,55.5,60);ctx.stroke()
 // Lunettes
 if(p.glasses){
  ctx.strokeStyle='#10283f';ctx.lineWidth=1.6
  ctx.strokeRect(37,45,10.5,7);ctx.strokeRect(52.5,45,10.5,7)
  ctx.beginPath();ctx.moveTo(47.5,48.5);ctx.lineTo(52.5,48.5);ctx.stroke()
 }
 ctx.restore()
 ctx.restore()
}
