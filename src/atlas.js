// Atlas géopolitique SVG d'Astrée + 4 voisins (Lydor, Valmont, Maréa, Sévérie).
// Style atlas éditorial / gravure (bleu nuit, papier ivoire, or), zoom/pan/pincement, 9 couches, vue liste & tiroir d'inspection.

const MAP_PATHS=[
 // 0 · Grand-Val (centre)
 'M218,162 L338,154 L374,228 L322,286 L232,278 L194,216 Z',
 // 1 · Bassin du Nord (nord)
 'M132,126 L168,48 L272,34 L366,68 L372,138 L338,154 L218,162 L152,158 Z',
 // 2 · Côte d'Azurine (sud-littoral)
 'M198,358 L232,278 L322,286 L392,292 L434,358 L376,406 L278,418 L210,394 Z',
 // 3 · Plaines centrales (ouest)
 'M54,236 L104,148 L152,158 L218,162 L194,216 L232,278 L198,358 L112,356 L62,298 Z',
 // 4 · Hautes-Terres (nord-est montagneux)
 'M366,68 L472,62 L554,126 L532,216 L432,232 L374,228 L338,154 L372,138 Z',
 // 5 · Val des Sources (est-sud-est)
 'M374,228 L432,232 L532,216 L588,266 L546,350 L434,358 L392,292 L322,286 Z'
]

const MAP_LAYERS=[
 {id:'party',label:'Parti en tête',unit:'% voix'},
 {id:'income',label:'Richesse',unit:'C / mois'},
 {id:'poverty',label:'Pauvreté',unit:'% ménages'},
 {id:'unemp',label:'Emploi (chômage)',unit:'% actifs'},
 {id:'care',label:'Accès aux soins',unit:'/ 100'},
 {id:'housing',label:'Logement (tension)',unit:'/ 100'},
 {id:'mob',label:'Mobilisation',unit:'/ 100'},
 {id:'projects',label:'Grands projets',unit:'projets'},
 {id:'env',label:'Environnement',unit:'/ 100'}
]

// Géométrie et blasons minimalistes des 4 pays voisins autour d'Astrée (cadre 880x620, Astrée translatée de +120,+76)
const NEIGHBOR_GEO={
 severie:{
  path:'M0,0 L288,0 L288,124 L252,202 L224,224 L174,312 L182,374 L232,432 L120,452 L0,432 Z',
  labelPos:[94,222],crestPos:[94,168],fill:'#e5ded1',stroke:'#7c6b58',
  crest:'M-12,-10 H12 V2 C12,11 0,16 0,16 C0,16 -12,11 -12,2 Z M-6,-4 H6 M0,-4 V10',
  borderNote:'Frontière occidentale terrestre · enjeux frontaliers et accueil'
 },
 lydor:{
  path:'M288,0 L880,0 L880,206 L674,202 L592,138 L486,144 L392,110 L288,124 Z',
  labelPos:[654,96],crestPos:[654,48],fill:'#e6e1d3',stroke:'#867452',
  crest:'M-12,-10 H12 V2 C12,11 0,16 0,16 C0,16 -12,11 -12,2 Z M-5,2 L0,-5 L5,2 L0,9 Z',
  borderNote:'Axe nord-est · gazoduc, tarifs douaniers et équipements industriels'
 },
 valmont:{
  path:'M674,202 L880,206 L880,468 L748,472 L666,426 L708,342 L652,292 Z',
  labelPos:[792,354],crestPos:[792,302],fill:'#e3e5dc',stroke:'#65786f',
  crest:'M-12,-10 H12 V2 C12,11 0,16 0,16 C0,16 -12,11 -12,2 Z M0,-5 V9 M-6,2 H6',
  borderNote:'Confédération alpine · conventions hospitalières et rail est'
 },
 marea:{
  path:'M145,544 Q330,522 520,536 Q690,548 860,518 L880,524 L880,620 L0,620 L0,564 Z',
  labelPos:[476,592],crestPos:[362,584],fill:'#e4e2d8',stroke:'#5d7589',
  crest:'M-12,-10 H12 V2 C12,11 0,16 0,16 C0,16 -12,11 -12,2 Z M0,-5 V8 M-6,4 Q0,10 6,4',
  borderNote:'Façade maritime de la Mer d’Azurine · liaison commerciale avec Port-Azurine'
 }
}

let atlasZoom=1,atlasPan={x:0,y:0},atlasNeighbor=''

function layerFill(layerId,st){
 const scale=(val,min,max,goodHigh)=>{
  const t=limit((val-min)/(max-min),0,1)
  const g=goodHigh?t:1-t
  if(g<.28)return '#c45b68'
  if(g<.52)return '#d99e5b'
  if(g<.74)return '#6fa19d'
  return '#266b63'
 }
 switch(layerId){
  case 'income':return {fill:scale(st.income,1700,3200,true),txt:fmt(st.income,0)+' C'}
  case 'poverty':return {fill:scale(st.poverty,9,25,false),txt:pct(st.poverty)}
  case 'unemp':return {fill:scale(st.unemployment,4,13,false),txt:pct(st.unemployment)}
  case 'care':return {fill:scale(st.care,35,85,true),txt:st.care+'/100'}
  case 'housing':return {fill:scale(st.housingTension,35,88,false),txt:st.housingTension+'/100'}
  case 'mob':return {fill:scale(st.mobilization,20,85,false),txt:st.mobilization+'/100'}
  case 'projects':return {fill:scale(st.activeProjects.length,0,4,true),txt:st.activeProjects.length+' proj.'}
  case 'env':return {fill:scale(st.envScore,35,82,true),txt:st.envScore+'/100'}
  default:return {fill:'#d6e2eb',txt:''}
 }
}

function atlasTransform(){
 const cx=440,cy=310
 const tx=round(cx-cx*atlasZoom+atlasPan.x)
 const ty=round(cy-cy*atlasZoom+atlasPan.y)
 return `translate(${tx} ${ty}) scale(${round(atlasZoom)})`
}

function mapView(){
 const useElec=mapMode==='election'&&s.lastElection
 const source=useElec?s.lastElection:s.poll
 const snap=useElec?s.lastElection.partySnap:s.parties
 const hlZones=mapHighlightLaw&&policies[mapHighlightLaw]?policies[mapHighlightLaw].zones:[]
 const defs=`<defs>
  <pattern id="pat-diag" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="#ffffff66" stroke-width="2.2"/></pattern>
  <pattern id="pat-dots" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.5" fill="#ffffff77"/></pattern>
  <pattern id="pat-horiz" width="8" height="7" patternUnits="userSpaceOnUse"><line x1="0" y1="3" x2="8" y2="3" stroke="#ffffff66" stroke-width="2"/></pattern>
  <pattern id="pat-cross" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 4.5h9M4.5 0v9" stroke="#ffffff55" stroke-width="1.5"/></pattern>
  <pattern id="pat-vert" width="7" height="8" patternUnits="userSpaceOnUse"><line x1="3.5" y1="0" x2="3.5" y2="8" stroke="#ffffff66" stroke-width="2"/></pattern>
  <pattern id="pat-grid" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0L8 8M8 0L0 8" stroke="#ffffff55" stroke-width="1.3"/></pattern>
  <pattern id="pat-waves" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 Q3 1 6 4 T12 4" fill="none" stroke="#ffffff66" stroke-width="1.6"/></pattern>
  <pattern id="pat-chevron" width="10" height="8" patternUnits="userSpaceOnUse"><path d="M0 6 L5 2 L10 6" fill="none" stroke="#ffffff66" stroke-width="1.6"/></pattern>
  <pattern id="pat-engraved" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1="0" y1="0" x2="0" y2="14" stroke="#8c7a5b" stroke-opacity=".13" stroke-width="1"/></pattern>
 </defs>`

 // Fond maritime gravé + graticule cartographique discret
 const sea=`<rect width="880" height="620" fill="#d3e3ec"/>
  <path d="M0,452 Q210,496 420,512 T880,482 L880,620 L0,620 Z" fill="#c3d8e6"/>
  <g stroke="#507390" stroke-opacity=".14" stroke-width=".9" fill="none">
   <line x1="0" y1="155" x2="880" y2="155"/><line x1="0" y1="310" x2="880" y2="310"/><line x1="0" y1="465" x2="880" y2="465"/>
   <line x1="220" y1="0" x2="220" y2="620"/><line x1="440" y1="0" x2="440" y2="620"/><line x1="660" y1="0" x2="660" y2="620"/>
   <path d="M160,512 Q350,498 560,512 T820,494" stroke-dasharray="12 6"/>
  </g>`

 // 4 pays voisins cliquables avec frontières gravées et blasons minimalistes
 const neighborsSvg=NEIGHBORS.map(nb=>{
  const g=NEIGHBOR_GEO[nb.id]
  if(!g)return ''
  const isSel=atlasNeighbor===nb.id
  const hasEv=s.terr?.neighborEvent?.neighbor===nb.id
  const [lx,ly]=g.labelPos,[cx,cy]=g.crestPos
  return `<g class="mapNeighbor ${isSel?'selected':''}" data-a="pickNeighbor ${nb.id}" tabindex="0" role="button" aria-label="${esc(nb.name)} · ${esc(nb.status)}">
   <path d="${g.path}" fill="${g.fill}" stroke="${isSel?'#10283f':g.stroke}" stroke-width="${isSel?3:1.8}" stroke-dasharray="${isSel?'none':'6 4'}"/>
   <path d="${g.path}" fill="url(#pat-engraved)" pointer-events="none"/>
   <g transform="translate(${cx},${cy})" pointer-events="none">
    <path d="${g.crest}" fill="#f7f1e1" stroke="#10283f" stroke-width="1.6" stroke-linejoin="round"/>
   </g>
   <text x="${lx}" y="${ly}" text-anchor="middle" class="neighborTitle" pointer-events="none">${esc(nb.name.toUpperCase())}</text>
   <text x="${lx}" y="${ly+15}" text-anchor="middle" class="neighborSub" pointer-events="none">${esc(nb.orientation)} · ${esc(nb.status)}</text>
   ${hasEv?`<circle cx="${cx+18}" cy="${cy-10}" r="8" fill="#ab7934" stroke="#fffdf7" stroke-width="1.8" pointer-events="none"/><text x="${cx+18}" y="${cy-6}" text-anchor="middle" fill="#fff" font-size="11" font-weight="700" pointer-events="none">★</text>`:''}
  </g>`
 }).join('')

 // 6 régions d'Astrée (dans le repère interne 640x460 translaté en 120,76)
 const shapes=REGION_DATA.map((r,j)=>{
  const st=regionStats(s,j)
  const scores=source.regional[j]||[]
  const sorted=by(scores.map((_,k)=>k),k=>scores[k]||0)
  const lead=sorted[0]??0,second=sorted[1]
  const tie=second!==undefined&&Math.abs((scores[lead]||0)-(scores[second]||0))<0.15
  const leadParty=snap[lead]||{tag:'?',color:'#7f95a8',pattern:'solid'}
  const isSel=!atlasNeighbor&&j===activeGroup,isHl=hlZones.includes(j)
  let fill=leadParty.color,pat=leadParty.pattern||'solid',subTxt=tie?'Égalité':leadParty.tag+' '+fmt(scores[lead]||0)+' %'
  if(mapLayer!=='party'){const lf=layerFill(mapLayer,st);fill=lf.fill;pat='solid';subTxt=lf.txt}
  else if(tie){fill='#697785';pat='grid'}
  const alert=s.terr?.regions?.[j]?.alert
  const projCount=st.activeProjects.length
  const [lx,ly]=r.labelPos
  return `<g class="mapReg ${isSel?'selected':''} ${isHl?'highlighted':''}" data-a="region ${j}" tabindex="0" role="button" aria-label="${esc(r.name)} · ${esc(subTxt)}">
   <path d="${MAP_PATHS[j]}" fill="${fill}" stroke="${isSel?'#10283f':isHl?'#ab7934':'#fffdf7'}" stroke-width="${isSel?4.2:isHl?3.5:2.2}"/>
   ${pat!=='solid'?`<path d="${MAP_PATHS[j]}" fill="url(#pat-${pat})" pointer-events="none"/>`:''}
   ${r.cities.map((c,ci)=>`<circle cx="${c.x}" cy="${c.y}" r="${ci===0?4.6:3}" fill="#fffdf7" stroke="#10283f" stroke-width="1.7" pointer-events="none"/><text x="${c.x+8}" y="${c.y+3.5}" class="mapCity" pointer-events="none">${esc(c.name)}</text>`).join('')}
   <g pointer-events="none">
    <rect x="${lx-54}" y="${ly-17}" width="108" height="36" rx="7" fill="#10283feb" stroke="${isSel?'#e8c384':'#ffffff40'}" stroke-width="${isSel?2.2:1}"/>
    <text x="${lx}" y="${ly-2}" text-anchor="middle" class="mapTitle">${esc(r.short)}</text>
    <text x="${lx}" y="${ly+13}" text-anchor="middle" class="mapVal">${esc(subTxt)}</text>
   </g>
   ${alert?`<g class="mapAlert" pointer-events="none"><circle cx="${r.cities[0].x-12}" cy="${r.cities[0].y-12}" r="9.5" fill="#b84055" stroke="#fffdf7" stroke-width="2"/><text x="${r.cities[0].x-12}" y="${r.cities[0].y-8}" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">!</text></g>`:''}
   ${projCount>0&&!alert?`<g pointer-events="none"><circle cx="${r.cities[0].x-12}" cy="${r.cities[0].y-12}" r="8" fill="#146653" stroke="#fffdf7" stroke-width="1.6"/><text x="${r.cities[0].x-12}" y="${r.cities[0].y-8.5}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${projCount}</text></g>`:''}
  </g>`
 }).join('')

 // Reliefs montagneux gravés (Hautes-Terres), fleuve Valois, corridor ferroviaire, route maritime
 const topo=`<g pointer-events="none" opacity=".82">
  <path d="M402,118 L412,104 L422,118 M442,102 L454,84 L466,102 M474,126 L486,110 L498,126 M496,174 L508,158 L520,174" fill="none" stroke="#10283f" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M524,252 Q420,248 292,212 T294,394" fill="none" stroke="#68a2c8" stroke-width="3.2" stroke-linecap="round"/>
  <path d="M524,252 Q420,248 292,212 T294,394" fill="none" stroke="#d8edf8" stroke-width="1.1" stroke-linecap="round"/>
  <path d="M204,76 L294,194 L268,374" fill="none" stroke="#10283f" stroke-width="2.4" stroke-dasharray="6 4"/>
  <path d="M204,76 L294,194 L268,374" fill="none" stroke="#f0d295" stroke-width="1" stroke-dasharray="6 4"/>
  <path d="M268,374 Q295,435 340,468" fill="none" stroke="#3c6788" stroke-width="1.6" stroke-dasharray="4 5"/>
 </g>`

 // Rose des vents éditoriale & cartouche gravé (hors pan/zoom pour rester toujours net)
 const overlay=`<g pointer-events="none">
  <g transform="translate(64,518)">
   <circle cx="0" cy="0" r="28" fill="#fffdf6e0" stroke="#9c6d27" stroke-width="1.5"/>
   <path d="M0,-24 L6,-6 L24,0 L6,6 L0,24 L-6,6 L-24,0 L-6,-6 Z" fill="#10283f"/>
   <path d="M0,-24 L6,-6 L0,0 Z M24,0 L6,6 L0,0 Z M0,24 L-6,6 L0,0 Z M-24,0 L-6,-6 L0,0 Z" fill="#e8c384"/>
   <text x="0" y="-31" text-anchor="middle" fill="#10283f" font-size="10" font-weight="700">N</text>
  </g>
  <rect x="14" y="14" width="218" height="44" rx="7" fill="#10283fe8" stroke="#e8c384" stroke-width="1.2"/>
  <text x="26" y="32" fill="#e8c384" font-size="9.5" font-weight="700" letter-spacing="1.4">ATLAS GÉOPOLITIQUE</text>
  <text x="26" y="48" fill="#fffdf7" font-size="13" font-weight="700" font-family="Lora,Georgia,serif">République d’Astrée &amp; Voisins</text>
  <text x="205" y="505" class="seaLabel">MER D’AZURINE</text>
 </g>`

 return `<div class="atlasFrame">
  <div class="atlasControls" role="group" aria-label="Contrôles de zoom de l’atlas">
   ${btn('atlasZoom in','+','atlasBtn')}
   ${btn('atlasZoom out','−','atlasBtn')}
   ${btn('atlasZoom reset','⟲','atlasBtn')}
  </div>
  <svg id="atlasSvg" viewBox="0 0 880 620" class="map richMap atlasSvg" role="img" aria-label="Atlas géopolitique interactif d’Astrée et de ses quatre voisins">
   ${defs}
   <g id="atlasViewport" transform="${atlasTransform()}">
    ${sea}${neighborsSvg}
    <g transform="translate(120,76)">${shapes}${topo}</g>
   </g>
   ${overlay}
  </svg>
  <div class="atlasHint">Zoom (${Math.round(atlasZoom*100)} %) · Glisser pour déplacer · Cliquer sur une région ou un pays voisin</div>
 </div>`
}

function neighborInspectorHtml(nbId){
 const nb=NEIGHBORS.find(x=>x.id===nbId)||NEIGHBORS[0]
 const geo=NEIGHBOR_GEO[nb.id]
 const ev=s.terr?.neighborEvent?.neighbor===nb.id?s.terr.neighborEvent:null
 const relatedLaws=nb.id==='lydor'?['douanes','interco','reserve']:nb.id==='valmont'?['hopital','rail','visas_etudes']:nb.id==='marea'?['ports','douanes','reserve']:['controle_frontieres','instruction_asile','repartition_accueil']
 return panel(nb.name,`
  <div class="nbBadgeRow">${chip(nb.status,nb.status==='coopération'?'yes':nb.status==='prudent'?'no':'')}${chip(nb.orientation)}</div>
  <p>${esc(nb.relation)}</p>
  <p class="muted">${esc(geo?.borderNote||'')}</p>
  ${ev?note('<b>Actualité frontalière ('+date(ev.t)+') :</b> '+esc(ev.title)+' — '+esc(ev.text)):''}
  <div class="kpiGrid smallKpi">
   <div class="kpiTile"><span>Population</span><strong>${fmt(nb.pop)} M</strong></div>
   <div class="kpiTile"><span>PIB estimé</span><strong>${fmt(nb.gdp,0)} Md</strong></div>
   <div class="kpiTile"><span>Parti au pouvoir</span><strong style="font-size:.88rem">${esc(nb.party)}</strong></div>
   <div class="kpiTile"><span>Statut</span><strong style="font-size:.88rem">${esc(nb.status)}</strong></div>
  </div>
  <h3>Mesures d’Astrée liées à cette frontière</h3>
  <div class="btns">${relatedLaws.filter(id=>policies[id]).map(id=>btn('law '+id,esc(policies[id].title),'soft')).join('')}</div>
  ${btn('region '+activeGroup,'Revenir à la région '+REGION_DATA[activeGroup].short,'primary wide')}
 `,'Pays voisin · Relations extérieures','','neighbors')
}
