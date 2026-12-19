// Hémicycle SVG vivant (100 sièges colorés par groupe, seuils 51 & 67 voix, votes Pour/Contre/Abstention).

function chamber(splits=null,need67=false){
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
  let voteLbl=party?`${party.name} (${party.tag})`:''
  if(splits){
   if(z<splits.yes){color='#146653';voteLbl='Pour'}
   else if(z<splits.yes+splits.no){color='#a63246';voteLbl='Contre'}
   else if(z<100-splits.away){color='#c58921';voteLbl='Abstention'}
   else{color='#9aa4ab';voteLbl='Absent'}
  }
  const stroke=i===s.me&&!splits?'#10283f':'#fffdf7'
  const sw=i===s.me&&!splits?1.8:.9
  return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.1" fill="${color}" stroke="${stroke}" stroke-width="${sw}" ${splits?'':`data-a="profile ${i}" tabindex="0" role="button"`} aria-label="${esc(voteLbl)}" style="--j:${pos++%22}"><title>${esc(voteLbl)}</title></circle>`
 }).join('')

 // Repères constitutionnels visuels : 51 voix (majorité absolue) & 67 voix (révision constitutionnelle)
 const marker=(seatIdx,lbl,clr)=>{
  const a=Math.PI*(seatIdx/100)
  const r1=58,r2=188
  const x1=cx-r1*Math.cos(a),y1=cy-r1*Math.sin(a)
  const x2=cx-r2*Math.cos(a),y2=cy-r2*Math.sin(a)
  const lx=cx-(r2+13)*Math.cos(a),ly=cy-(r2+13)*Math.sin(a)
  return `<g pointer-events="none">
   <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${clr}" stroke-width="1.6" stroke-dasharray="4 3"/>
   <rect x="${(lx-25).toFixed(1)}" y="${(ly-9).toFixed(1)}" width="50" height="17" rx="8" fill="${clr}"/>
   <text x="${lx.toFixed(1)}" y="${(ly+3).toFixed(1)}" text-anchor="middle" fill="#fffdf7" font-size="9.5" font-weight="700" font-family="DM,sans-serif">${lbl}</text>
  </g>`
 }

 const rings=[72,98,124,150,176].map(r=>`<path d="M${cx-r},${cy} A${r},${r} 0 0 1 ${cx+r},${cy}" fill="none" stroke="#10283f" stroke-opacity=".08" stroke-width="1"/>`).join('')
 const tribune=`<path d="M${cx-44},${cy} A44,44 0 0 1 ${cx+44},${cy} Z" fill="#f2ead7" stroke="#c5ab73" stroke-width="1.4"/>`
 const centerBig=splits?splits.yes:you().seats
 const centerSub=splits?(need67?'pour (67 req.)':'pour · maj. 51'):'vos sièges'
 const legendVote=splits
  ?`<div class="hemiVoteLegend"><span><i style="background:#146653"></i>Pour (${splits.yes})</span><span><i style="background:#a63246"></i>Contre (${splits.no})</span><span><i style="background:#c58921"></i>Abst. (${splits.abstain})</span><span><i style="background:#9aa4ab"></i>Absents (${splits.away||0})</span></div>`
  :`<div class="hemiThresholds"><span><b>51 voix</b> · Majorité / investiture</span><span><b>67 voix</b> · Révision constitutionnelle</span></div>`

 return `<div class="chamberWrap"><div class="chamber ${splits?'reveal':''}">
  <svg viewBox="0 0 420 222" role="img" aria-label="Hémicycle de 100 sièges, seuils à 51 et 67 voix">
   ${rings}${tribune}
   ${marker(51,'51 · Maj.','#9c6d27')}
   ${marker(67,'67 · Const.','#8f1d38')}
   ${dots}
  </svg>
  <div class="chamberCenter"><b>${centerBig}</b><small>${centerSub}</small></div>
 </div>${legendVote}</div>`
}

function seatPanel(){
 const p=you(),need=Math.max(0,51-p.seats)
 const govSeats=s.gov?seats(s,allies(s.gov)):0
 return panel('L’Assemblée nationale',chamber()+
  `<div class="legend">${s.parties.map((q,i)=>btn('profile '+i,`<span class="seatWho">${partyPortrait(s,i,34)}<span>${partyName(i,false,true)}<small class="seatSub">${partyStatus(q)}${s.gov&&allies(s.gov).includes(i)?' · Majorité':''}</small></span></span><b>${q.seats}</b>`,'seat '+(i===s.me?'meSeat':''))).join('')}</div>`+
  row('Majorité absolue','51 / 100 · '+(p.seats>=51?'Atteinte':p.seats>0?'Manque '+need+' voix':'Hors Assemblée'))+
  (s.gov?row('Majorité gouvernementale',govSeats+' / 100 voix'):'')+
  btn('page parliament 1','Rechercher parmi les 54 mesures','soft wide'),'Hémicycle vivant · 100 sièges · seuils 51 / 67','','hemicycle')
}
