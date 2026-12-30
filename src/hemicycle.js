// Hémicycle SVG vivant V4 : 100 sièges colorés, infobulle au survol, seuils 51 & 67,
// cartes pastel pour TOUS les partis + Simulateur de majorité interactif & projets recommandés.

function chamber(splits=null,need67=false,modeHeading=''){
 const ordered=[...s.parties].filter(p=>p.seats>0).sort((a,b)=>(a.x[0]*3+a.x[1]*1.5+a.x[3]*.7)-(b.x[0]*3+b.x[1]*1.5+b.x[3]*.7))
 const list=[]
 for(const p of ordered)for(let n=0;n<p.seats;n++)list.push(p.id)
 const cx=210,cy=202
 const points=[]
 ;[12,16,20,24,28].forEach((total,k)=>{
  const r=72+k*26
  for(let j=0;j<total;j++){
   const a=Math.PI*(j+.5)/total
   points.push({x:cx-r*Math.cos(a),y:cy-r*Math.sin(a),a})
  }
 })
 const sortedPts=points.sort((a,b)=>a.a-b.a)
 let pos=0
 const dots=sortedPts.map(({x,y},z)=>{
  const i=list[z]??0,party=s.parties[i]
  let color=party?.color||'#9aa4ab'
  let tip=party?`${party.name} (${party.tag}) · ${party.seats}\u00a0sièges`+(i===s.me?' · Votre groupe':' · Confiance '+Math.round(party.trust[s.me]??50)+'/100'):''
  if(splits){
   if(z<splits.yes){color='#146658';tip='Pour · '+splits.yes+'\u00a0voix'}
   else if(z<splits.yes+splits.no){color='#98394a';tip='Contre · '+splits.no+'\u00a0voix'}
   else if(z<100-splits.away){color='#80571e';tip='Abstention · '+splits.abstain+'\u00a0voix'}
   else{color='#9aa4ab';tip='Absent'}
  }
  const stroke=i===s.me&&!splits?'#10283f':'#fffef9'
  const sw=i===s.me&&!splits?1.8:.9
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.1" fill="${color}" stroke="${stroke}" stroke-width="${sw}" ${splits?'':`data-a="profile ${i}" tabindex="0" role="button"`} data-htip="${esc(tip)}" aria-label="${esc(tip)}" style="--j:${pos++%22}"><title>${esc(tip)}</title></circle>`
 }).join('')

 const marker=(seatIdx,lbl,clr)=>{
  const a=Math.PI*(seatIdx/100)
  const r1=58,r2=188
  const x1=cx-r1*Math.cos(a),y1=cy-r1*Math.sin(a)
  const x2=cx-r2*Math.cos(a),y2=cy-r2*Math.sin(a)
  const lx=cx-(r2+13)*Math.cos(a),ly=cy-(r2+13)*Math.sin(a)
  return `<g pointer-events="none">
   <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${clr}" stroke-width="1.6" stroke-dasharray="4 3"/>
   <rect x="${(lx-25).toFixed(1)}" y="${(ly-9).toFixed(1)}" width="50" height="17" rx="8" fill="${clr}"/>
   <text x="${lx.toFixed(1)}" y="${(ly+3).toFixed(1)}" text-anchor="middle" fill="#fffef9" font-size="9.5" font-weight="700" font-family="DM,sans-serif">${lbl}</text>
  </g>`
 }

 const rings=[72,98,124,150,176].map(r=>`<path d="M${cx-r},${cy} A${r},${r} 0 0 1 ${cx+r},${cy}" fill="none" stroke="#10283f" stroke-opacity=".08" stroke-width="1"/>`).join('')
 const tribune=`<path d="M${cx-44},${cy} A44,44 0 0 1 ${cx+44},${cy} Z" fill="#edeae0" stroke="#80571e" stroke-width="1.4"/>`
 const centerBig=splits?splits.yes:you().seats
 const centerSub=splits?(need67?'pour (67 req.)':'pour · maj. 51'):'vos sièges'
 const headingLabel=modeHeading||(splits?'Projection de vote':'Répartition des sièges')
 const legendVote=splits
  ?`<div class="uxVoteCount" style="margin-top:8px">
     <div><span class="good">${splits.yes}</span>Pour</div>
     <div><span class="bad">${splits.no}</span>Contre</div>
     <div><span class="muted">${splits.abstain}</span>Abst.${splits.away?' · '+splits.away+' abs.':''}</div>
    </div>
    <div class="uxVoteBar" aria-hidden="true"><i class="vYes" style="width:${splits.yes}%"></i><i class="vNo" style="width:${splits.no}%"></i><i class="vAbs" style="width:${splits.abstain}%"></i></div>`
  :`<div class="hemiThresholds"><span><b>51\u00a0voix</b> · Majorité / investiture</span><span><b>67\u00a0voix</b> · Révision constitutionnelle</span></div>`

 return `<div class="chamberWrap">
  <div class="eyebrow" style="margin-bottom:4px">${esc(headingLabel)}</div>
  <div id="hemiTip" class="hemiTip">Survolez un siège pour inspecter le groupe · Cliquez pour ouvrir sa fiche</div>
  <div class="chamber ${splits?'reveal':''}">
   <svg viewBox="0 0 420 222" role="img" aria-label="${esc(headingLabel)} · 100 sièges, seuils à 51 et 67 voix">
    ${rings}${tribune}
    ${marker(51,'51 · Maj.','#80571e')}
    ${marker(67,'67 · Const.','#98394a')}
    ${dots}
   </svg>
   <div class="chamberCenter"><b>${centerBig}</b><small>${centerSub}</small></div>
  </div>${legendVote}</div>`
}

function seatPanel(){
 const p=you(),need=Math.max(0,51-p.seats)
 const govSeats=s.gov?seats(s,allies(s.gov)):0
 return panel('L’Assemblée nationale',chamber()+
  `<div class="legend">${s.parties.map((q,i)=>{
   const tr=i===s.me?100:Math.round(q.trust[s.me]??50)
   const att=i===s.me?{t:'Vous',c:'is-good'}:s.gov&&allies(s.gov).includes(i)?{t:'Majorité',c:'is-good'}:tr>=62?{t:'Ouvert',c:'is-good'}:tr>=42?{t:'Prudent',c:'is-warn'}:{t:'Hostile',c:'is-bad'}
   return `<button type="button" class="seat partyTint ${i===s.me?'chosen':''}" style="--party-color:${esc(q.color)}" data-a="profile ${i}">
    <span class="seatWho">${partyPortrait(s,i,36)}<span><b>${esc(q.name)}</b> <small class="seatSub">${esc(q.leader)} · ${partyStatus(q)}</small></span></span>
    <span style="display:flex;align-items:center;gap:8px"><span class="seatBarWrap"><i style="width:${q.seats*2.5}%"></i></span><span class="semPill ${att.c}">${att.t}</span><b>${q.seats}</b></span>
   </button>`
  }).join('')}</div>`+
  row('Majorité absolue','51\u00a0/\u00a0100 · '+(p.seats>=51?'Atteinte':p.seats>0?'Manque '+need+'\u00a0voix':'Hors Assemblée'))+
  (s.gov?row('Majorité gouvernementale',govSeats+'\u00a0/\u00a0100\u00a0voix'):''),'Hémicycle vivant · 100 sièges · seuils 51 / 67','','hemicycle')
}

// Simulateur de majorité interactif + 3 projets de loi recommandés pour la colonne droite du Parlement
function majoritySimPanel(){
 const activeIds=simSelected.length?simSelected.filter(i=>s.parties[i]?.seats>0):(s.gov?allies(s.gov):[s.me].filter(i=>s.parties[i]?.seats>0))
 const total=sum(activeIds.map(i=>s.parties[i]?.seats||0))
 const tone=total>=67?'is-good':total>=51?'is-good':'is-warn'
 const stateLbl=total>=67?'Majorité constitutionnelle (≥\u00a067)':total>=51?'Majorité absolue atteinte (≥\u00a051)':'Manque '+(51-total)+'\u00a0voix pour 51'

 // 3 textes recommandés adaptés à la conjoncture et aux priorités du joueur
 const p=you()
 const recIds=[]
 if(s.terr?.breval?.stage>=1&&!s.terr.breval.resolved)recIds.push('rail','former')
 if(s.m.inflation>=4.5)recIds.push('aide','tva')
 if(s.m.services<52)recIds.push('hopital','soins')
 if(debtPct(s.m)>90)recIds.push('niches','fraude')
 for(const g of p.goals){const hit=Object.values(policies).find(x=>x.area===g&&!recIds.includes(x.id));if(hit)recIds.push(hit.id)}
 const recs=[...new Set(recIds)].filter(id=>policies[id]&&!s.laws.some(l=>l.id===id)).slice(0,3)

 return panel('Simulateur de majorité',`
  <p class="muted" style="margin-top:0">Cochez ou décochez des groupes parlementaires pour tester en direct les seuils de <b>51</b> et <b>67\u00a0voix</b>.</p>
  <div class="line" style="border:0;padding:4px 0"><span>Voix assemblées</span><strong>${total}\u00a0/\u00a0100 · <span class="semPill ${tone}">${stateLbl}</span></strong></div>
  <div class="simLabels"><span style="left:51%">51</span><span style="left:67%">67</span></div>
  <div class="simMeter"><div class="simFill" style="width:${limit(total,0,100)}%;background:${total>=51?'var(--sem-good)':'var(--sem-warn)'}"></div><span class="simMark51" title="Seuil 51 voix"></span><span class="simMark67" title="Seuil 67 voix"></span></div>
  <div class="simGrid">${s.parties.filter(q=>q.seats>0).map(q=>{
   const on=activeIds.includes(q.id)
   return `<button type="button" class="simChip partyTint ${on?'on':''}" style="--party-color:${esc(q.color)}" data-a="simToggle ${q.id}">${partyPortrait(s,q.id,24)}${esc(q.tag)} <b>${q.seats}</b></button>`
  }).join('')}</div>
  ${actionsBar(btn('simReset','Réinitialiser','text'),btn('page pouvoir 1',ic('search')+'Explorer les '+Object.keys(policies).length+' mesures','primary'))}
 `,'Outil parlementaire en direct · 0\u00a0PA','','hemicycle')+
 panel('Projets recommandés pour votre session',`
  ${recs.map(id=>{
   const pol=policies[id]
   const topFx=Object.entries(pol.fx).filter(([,v])=>v>0).slice(0,1).map(([k])=>effects[k]||k)[0]||areas[pol.area]
   const costChip=pol.cost<0?'+'+fmt(Math.abs(pol.cost),1)+'\u00a0Md/an':'−'+fmt(pol.cost,1)+'\u00a0Md'+(pol.once?'':'/an')
   const alliesFav=s.parties.filter(q=>q.id!==s.me&&q.seats>0&&q.x[pol.axis]*pol.side>=0).slice(0,2).map(q=>q.tag).join('/')
   return `<div class="item"><div><b>${esc(pol.title)}</b><small>${esc(areas[pol.area])}</small>
    <div class="impactRow" style="margin:5px 0 0"><span class="impTag impUp">▲ ${esc(topFx)}</span><span class="impTag ${pol.cost<0?'impUp':'impCost'}">${costChip}</span>${alliesFav?`<span class="impTag impUp">👍 ${esc(alliesFav)}</span>`:''}</div>
   </div>${actionsBar(infoBtn('pol-'+id,'Fiche · '+pol.title),btn('law '+id,'Simuler','soft'))}</div>`
  }).join('')||'<p class="muted">Explorez le catalogue complet des mesures.</p>'}
 `,'Adaptés à vos priorités et à la conjoncture')
}
