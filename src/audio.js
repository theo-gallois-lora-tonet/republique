// Sound Design éditorial 100 % Web Audio synthétisé (zéro fichier audio externe).
// Débloqué au premier geste utilisateur, bouton Son/Muet persisté dans localStorage.

const AudioFX=(()=>{
 let ctx=null
 function ensure(){
  if(typeof window==='undefined'||!settings?.sound)return null
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return null
  try{
   if(!ctx)ctx=new AC()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   return ctx
  }catch{return null}
 }
 function gainVal(base=1){return Math.max(0.0001,((settings?.volume??35)/100)*0.22*base)}

 // 1. Bruissement de papier feutré (ouverture de dossier / onglet)
 function paper(){
  const c=ensure();if(!c)return
  try{
   const len=Math.floor(c.sampleRate*0.09),buf=c.createBuffer(1,len,c.sampleRate),data=buf.getChannelData(0)
   for(let i=0;i<len;i++)data[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/len)
   const src=c.createBufferSource();src.buffer=buf
   const flt=c.createBiquadFilter();flt.type='bandpass';flt.frequency.value=1650;flt.Q.value=1.2
   const g=c.createGain();g.gain.setValueAtTime(gainVal(.45),c.currentTime);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+0.09)
   src.connect(flt);flt.connect(g);g.connect(c.destination);src.start()
  }catch{}
 }

 // 2. Coup de marteau sec de séance parlementaire (vote adopté / rejeté)
 function gavel(){
  const c=ensure();if(!c)return
  try{
   const now=c.currentTime
   ;[0,0.09].forEach((dt,idx)=>{
    const osc=c.createOscillator(),g=c.createGain()
    osc.type='triangle'
    osc.frequency.setValueAtTime(idx?145:175,now+dt)
    osc.frequency.exponentialRampToValueAtTime(52,now+dt+0.075)
    g.gain.setValueAtTime(gainVal(idx?.85:.65),now+dt)
    g.gain.exponentialRampToValueAtTime(0.0001,now+dt+0.09)
    osc.connect(g);g.connect(c.destination);osc.start(now+dt);osc.stop(now+dt+0.095)
   })
  }catch{}
 }

 // 3. Déclic / flash feutré de conférence de presse
 function press(){
  const c=ensure();if(!c)return
  try{
   const now=c.currentTime
   const osc=c.createOscillator(),g=c.createGain()
   osc.type='sine';osc.frequency.setValueAtTime(920,now);osc.frequency.exponentialRampToValueAtTime(340,now+0.05)
   g.gain.setValueAtTime(gainVal(.55),now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.06)
   osc.connect(g);g.connect(c.destination);osc.start(now);osc.stop(now+0.065)
  }catch{}
 }

 // 4. Accord grave éditorial (crise, scandale, tension diplomatique)
 function crisis(){
  const c=ensure();if(!c)return
  try{
   const now=c.currentTime
   ;[146.83,174.61,220.0].forEach(freq=>{
    const osc=c.createOscillator(),g=c.createGain()
    osc.type='sine';osc.frequency.setValueAtTime(freq,now)
    g.gain.setValueAtTime(0.0001,now)
    g.gain.linearRampToValueAtTime(gainVal(.32),now+0.05)
    g.gain.exponentialRampToValueAtTime(0.0001,now+0.55)
    osc.connect(g);g.connect(c.destination);osc.start(now);osc.stop(now+0.58)
   })
  }catch{}
 }

 // 5. Tic mécanique discret (remplissage des sièges 20h00 / dépouillement à suspense)
 function tick(pitch=1){
  const c=ensure();if(!c)return
  try{
   const now=c.currentTime,osc=c.createOscillator(),g=c.createGain()
   osc.type='sine';osc.frequency.setValueAtTime(620*pitch,now)
   g.gain.setValueAtTime(gainVal(.28),now);g.gain.exponentialRampToValueAtTime(0.0001,now+0.032)
   osc.connect(g);g.connect(c.destination);osc.start(now);osc.stop(now+0.036)
  }catch{}
 }

 return {paper,gavel,press,crisis,tick}
})()
