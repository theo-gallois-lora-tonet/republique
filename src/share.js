// Carte de bilan partageable côté client (<canvas> HD 1200x630), portrait joueur, envergure, meilleurs jalons et graine.
const SITE_URL=(typeof window!=='undefined'&&window.__REPUBLIQUE_URL__)||'https://republique-astree.vercel.app'
const fmtPct=(v,d=1)=>fmt(v,d)+' %'

function computeBilanArchetype(s){
 const p=s.parties[s.me],m=s.m
 const startSeats=s.initialSeats??s.initial[s.me]??0
 const seatDelta=p.seats-startSeats
 const debtRatio=debtPct(m)
 const avgTrust=s.parties.length>1?sum(s.parties.filter(q=>q.id!==s.me).map(q=>q.trust[s.me]??50))/(s.parties.length-1):50
 const gov=inPower(s),pm=s.gov?.pm===s.me
 const keptPledges=s.gov?s.gov.pledges.filter(q=>q.status==='tenu').length:0
 const brokenPledges=s.gov?.broken||0

 if(startSeats===0&&p.seats>=1){
  return {title:'Percée historique',sub:'Démarré à 0 siège hors Assemblée, votre mouvement a franchi le seuil national des 4 %.'}
 }
 if(p.seats===0){
  return {title:'Voix indépendante',sub:'Mouvement en construction hors Assemblée, ancré sur le terrain en vue du prochain scrutin.'}
 }
 if(pm&&avgTrust>=60&&brokenPledges===0&&keptPledges>=1){
  return {title:'Bâtisseur de coalition',sub:'Majorité tenue par le dialogue, engagements respectés et partenaires rassemblés.'}
 }
 if(p.passed>=3||(p.wins&&new Set(p.wins).size>=2)){
  if(m.tension>=58||seatDelta<=-6)return {title:'Réformateur contesté',sub:'Des textes majeurs promulgués au prix d’arbitrages assumés face à une opinion exigeante.'}
  return {title:'Réformateur tenace',sub:'Capacité à transformer vos priorités en lois promulguées et exécutées.'}
 }
 if(!gov&&seatDelta>=4){
  return {title:'Stratège d’opposition',sub:'Progression électorale construite depuis l’opposition face à la majorité en place.'}
 }
 if(debtRatio<=84&&m.inflation<=3.5){
  return {title:'Gardien des comptes',sub:'Finances publiques maîtrisées et prix stabilisés dans la durée.'}
 }
 if(m.tension>=64||m.inflation>=6){
  return {title:'Pilote en eaux troubles',sub:'Cap maintenu dans une conjoncture sociale et économique sous forte pression.'}
 }
 if(seatDelta>=5){
  return {title:'Dynamique électorale',sub:'Une progression nette qui reconfigure les équilibres de l’Assemblée.'}
 }
 return {title:'Force d’équilibre',sub:'Présence constante au cœur des arbitrages institutionnels d’Astrée.'}
}

function bilanSummaryData(s){
 if(typeof ensureV3==='function')ensureV3(s)
 const p=s.parties[s.me],m=s.m
 const arch=computeBilanArchetype(s)
 const quartersPlayed=Math.max(1,s.t-s.start+(s.phase==='bilan'||s.phase==='rapport'?1:0))
 const startSeats=s.initialSeats??s.initial[s.me]??0
 const seatDelta=p.seats-startSeats
 const scorePct=s.result?.pct?.[s.me]??s.poll?.pct?.[s.me]??0
 const role=s.gov?.pm===s.me?'Premier ministre':inPower(s)?'Ministre':p.seats>0?'Opposition':'Hors Assemblée'
 const stability=Math.round(limit(100-m.tension*.6+m.institutions*.35-25,10,98))
 const env=typeof computeEnvergure==='function'?computeEnvergure(s):{level:1,title:'Outsider',badge:'#6a7a89'}
 const tn=typeof computeTraitsAndNickname==='function'?computeTraitsAndNickname(s):{nickname:''}
 const unlockedIds=s.milestones?.unlocked||[]
 const topMedals=(typeof MEDALS!=='undefined'?MEDALS.filter(md=>unlockedIds.includes(md.id)):[]).slice(-3).reverse()
 const portraitId=typeof partyPortraitId==='function'?partyPortraitId(s,s.me):'p01'
 return {
  arch,party:p.name,tag:p.tag,color:p.color,orientation:p.orientation||'',leader:p.leader,
  mode:modes[s.mode],diff:DIFFS[diffKey(s.diff)].name,dateLabel:date(s.t),
  quartersPlayed,seats:p.seats,seatDelta,scorePct,role,
  inflation:m.inflation,unemployment:m.unemployment,debtRatio:debtPct(m),services:m.services,
  stability,pop:p.pop,cred:p.cred,passed:p.passed,seed:s.config.seed,
  envergure:env,nickname:tn.nickname,slogan:s.profile?.slogan||'',
  portraitId,medals:topMedals,medalCount:unlockedIds.length,
  scenarioKind:s.scenario===-1?'Situation aléatoire':'Scénario '+['A','B','C'][s.scenario],
  scenarioLabel:s.scenario===-1?'Situation aléatoire · #'+s.config.seed:'Scénario '+['A','B','C'][s.scenario]+' · #'+s.config.seed
 }
}

function bilanShareText(s){
 const d=bilanSummaryData(s)
 const deltaStr=d.seatDelta===0?'stable':signed(d.seatDelta,0)+' sièges'
 const medalStr=d.medals.length?'Jalons ('+d.medalCount+'/15) : '+d.medals.map(m=>m.title).join(', '):''
 return [
  `République · Astrée — « ${d.arch.title} » (${d.envergure.title})`,
  `${d.leader} · ${d.party} (${d.orientation}) · ${d.role} · ${d.mode} (${d.diff})`,
  `Résultat : ${d.seats} sièges (${deltaStr}) · ${fmtPct(d.scorePct)} · ${d.quartersPlayed} trimestres (${d.dateLabel})`,
  `Pays : chômage ${fmtPct(d.unemployment)} · inflation ${fmtPct(d.inflation)} · dette ${fmtPct(d.debtRatio)} · services ${fmt(d.services,0)}/100`,
  `Parti : crédibilité ${fmt(d.cred,0)}/100 · popularité ${fmtPct(d.pop)} · ${d.passed} loi(s) adoptée(s)`,
  medalStr,
  `Rejouer la même situation (${d.scenarioLabel}) : ${SITE_URL}`
 ].filter(Boolean).join('\n')
}

function roundRectPath(ctx,x,y,w,h,r){
 ctx.beginPath()
 ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r)
 ctx.closePath()
}

function renderBilanCanvas(s,canvas){
 const W=1200,H=630
 canvas.width=W;canvas.height=H
 const ctx=canvas.getContext('2d')
 const d=bilanSummaryData(s)

 // 1. Fond papier ivoire éditorial
 ctx.fillStyle='#f8f5ec'
 ctx.fillRect(0,0,W,H)
 ctx.fillStyle=d.color
 ctx.fillRect(0,0,14,H)
 ctx.strokeStyle='rgba(171,121,52,0.38)'
 ctx.lineWidth=2
 roundRectPath(ctx,28,20,W-56,H-40,16);ctx.stroke()

 // 2. Bandeau bleu nuit supérieur
 ctx.fillStyle='#10283f'
 roundRectPath(ctx,28,20,W-56,120,16)
 ctx.fill()
 ctx.fillStyle='#e8c384'
 ctx.fillRect(58,138,W-116,2)

 // Blason minimaliste
 ctx.save();ctx.translate(58,46);ctx.fillStyle='#e8c384'
 ctx.beginPath();ctx.moveTo(22,0);ctx.lineTo(42,10);ctx.lineTo(2,10);ctx.closePath();ctx.fill()
 for(let k=0;k<4;k++)ctx.fillRect(7+k*8.5,13,4.5,17)
 ctx.fillRect(2,32,40,4)
 ctx.restore()

 // Titre & archétype
 ctx.fillStyle='#e8c384'
 ctx.font='700 14px DM, sans-serif'
 ctx.fillText(`RÉPUBLIQUE D’ASTRÉE · CARTE DE BILAN · ENVERGURE NIVEAU ${d.envergure.level} (${d.envergure.title.toUpperCase()})`,116,60)
 ctx.fillStyle='#ffffff'
 ctx.font='700 33px Lora, Georgia, serif'
 ctx.fillText('« '+d.arch.title+' »',116,104)

 // Badge format + difficulté à droite
 const badgeTxt=`${d.mode.toUpperCase()} · ${d.diff.toUpperCase()}`
 ctx.font='700 13px DM, sans-serif'
 const bw=ctx.measureText(badgeTxt).width+28
 ctx.fillStyle='rgba(232,195,132,0.18)'
 roundRectPath(ctx,W-56-bw,56,bw,34,17);ctx.fill()
 ctx.strokeStyle='rgba(232,195,132,0.55)';ctx.lineWidth=1;ctx.stroke()
 ctx.fillStyle='#f6deb1'
 ctx.fillText(badgeTxt,W-56-bw+14,78)

 // 3. Portrait Ligne Claire + Identité du dirigeant & du parti
 if(typeof drawPortraitCanvas==='function'){
  drawPortraitCanvas(ctx,d.portraitId,102,208,42,d.color)
 }
 ctx.fillStyle='#10283f'
 ctx.font='700 26px Lora, Georgia, serif'
 ctx.fillText(`${d.leader} · ${d.party} (${d.tag})`,162,188)
 ctx.fillStyle='#4b5c6e'
 ctx.font='400 16px DM, sans-serif'
 ctx.fillText(`${d.orientation}  ·  Rôle : ${d.role}  ·  ${d.quartersPlayed} trim. (${d.dateLabel})${d.nickname?'  ·  « '+d.nickname+' »':''}`,162,214)

 // Sous-titre & jalons débloqués (jusqu'à 3 badges)
 ctx.fillStyle='#2b4257'
 ctx.font='italic 15.5px Lora, Georgia, serif'
 ctx.fillText(d.arch.sub.slice(0,98),162,240)
 if(d.medals.length){
  let mx=162
  ctx.font='700 12.5px DM, sans-serif'
  for(const md of d.medals){
   const txt='★ '+md.title
   const mw=ctx.measureText(txt).width+20
   ctx.fillStyle='#efe6d2'
   roundRectPath(ctx,mx,252,mw,24,12);ctx.fill()
   ctx.strokeStyle='#cfb27c';ctx.lineWidth=1;ctx.stroke()
   ctx.fillStyle='#6d4b16'
   ctx.fillText(txt,mx+10,268)
   mx+=mw+8
  }
 }

 // 4. Quatre cartes KPI nettes
 const cards=[
  {k:'SIÈGES & VOIX',v:`${d.seats} / 100`,s:`${fmtPct(d.scorePct)} · ${d.seatDelta===0?'stable':signed(d.seatDelta,0)+' s.'}`,c:d.color},
  {k:'ÉCONOMIE',v:fmtPct(d.unemployment)+' chôm.',s:`Inflation ${fmtPct(d.inflation)} · Dette ${fmtPct(d.debtRatio)}`,c:'#146653'},
  {k:'STABILITÉ & SERVICES',v:`${d.stability} / 100`,s:`Services ${fmt(d.services,0)}/100 · ${d.passed} loi(s)`,c:'#9c6d27'},
  {k:'CRÉDIBILITÉ & JALONS',v:`${fmt(d.cred,0)} / 100`,s:`Pop. ${fmtPct(d.pop)} · ${d.medalCount}/15 jalons`,c:'#2965a4'}
 ]
 const cw=256,ch=120,gap=20,startX=58,startY=294
 cards.forEach((c,idx)=>{
  const x=startX+idx*(cw+gap)
  ctx.fillStyle='#ffffff'
  roundRectPath(ctx,x,startY,cw,ch,12);ctx.fill()
  ctx.strokeStyle='#dedad0';ctx.lineWidth=1.5;ctx.stroke()
  ctx.fillStyle=c.c
  roundRectPath(ctx,x,startY,cw,6,3);ctx.fill()
  ctx.fillStyle='#6c7a89';ctx.font='700 12px DM, sans-serif'
  ctx.fillText(c.k,x+18,startY+30)
  ctx.fillStyle='#10283f';ctx.font='700 29px Lora, Georgia, serif'
  ctx.fillText(c.v,x+18,startY+72)
  ctx.fillStyle='#4b5c6e';ctx.font='400 14px DM, sans-serif'
  ctx.fillText(c.s,x+18,startY+100)
 })

 // 5. Barre proportionnelle de l'Assemblée (100 sièges)
 const barX=58,barY=444,barW=W-116,barH=24
 ctx.fillStyle='#6c7a89';ctx.font='700 12px DM, sans-serif'
 ctx.fillText('ASSEMBLÉE · RÉPARTITION DES 100 SIÈGES',barX,barY-10)
 const ordered=[...s.parties].filter(q=>q.seats>0).sort((a,b)=>(a.x[0]*3+a.x[1])-(b.x[0]*3+b.x[1]))
 let cx=barX
 ctx.save()
 roundRectPath(ctx,barX,barY,barW,barH,8);ctx.clip()
 for(const q of ordered){
  const w=barW*q.seats/100
  ctx.fillStyle=q.color
  ctx.fillRect(cx,barY,w+1,barH)
  cx+=w
 }
 ctx.restore()
 let lx=barX
 ctx.font='700 13px DM, sans-serif'
 for(const q of ordered.slice(0,9)){
  const lbl=`${q.tag} ${q.seats}`
  const lw=ctx.measureText(lbl).width+26
  if(lx+lw>barX+barW)break
  ctx.fillStyle=q.color
  ctx.beginPath();ctx.arc(lx+6,barY+42,5,0,Math.PI*2);ctx.fill()
  ctx.fillStyle=q.id===s.me?'#10283f':'#4b5c6e'
  ctx.fillText(lbl,lx+16,barY+47)
  lx+=lw+6
 }

 // 6. Pied de carte : graine reproductible + lien web
 ctx.fillStyle='#eae5d8'
 roundRectPath(ctx,58,534,W-116,52,10);ctx.fill()
 ctx.fillStyle='#10283f';ctx.font='700 15.5px DM, sans-serif'
 ctx.fillText(`Graine reproductible : #${d.seed}  ·  ${d.scenarioKind}`,78,566)
 ctx.fillStyle='#7c551c';ctx.font='700 15px DM, sans-serif'
 const urlTxt=SITE_URL.replace(/^https?:\/\//,'')
 const uw=ctx.measureText(urlTxt).width
 ctx.fillText(urlTxt,W-78-uw,566)
 return canvas
}
