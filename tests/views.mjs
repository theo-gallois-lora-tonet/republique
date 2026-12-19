import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {engine} from '../build.mjs'
// Vérification des chaînes HTML de l’interface sans exécuter d’API navigateur.
const views=['interface','strategy','screens'].map(name=>read('src/'+name+'.js','utf8')).join('\n')
const actionSources=read('src/browser.js','utf8')
const check=`
let screens=0
function verify(html){
 assert(html.length>50&&!/NaN|undefined|Infinity|<img src=x/.test(html),'Rendu invalide '+html.slice(0,100))
 for(const m of html.matchAll(/data-a="([^ "]+)/g))assert(actionSources.includes("case '"+m[1]+"':"),'Commande manquante '+m[1])
 screens++
}
function tour(){
 for(const [j,n] of [1,3,3,3,4,8].entries()){
   page=nav[j][0]
   for(sub=0;sub<n;sub++)verify(layout())
 }
}
for(const scenario of [0,1,2]){
 s=create({scenario,me:0,custom:{...profiles[0],name:'<img src=x>',leader:'<img src=x>'}})
 options={...s.config}
 verify(homeScreen());verify(setupScreen());tour()
 if(s.phase==='formation'){
  edit=s.offer;verify(dealForm());execute(s,command(s,'negotiate',clone(edit)));execute(s,command(s,'invest',0))
 }
 tour()
 for(const p of Object.values(policies)){edit=draft(p.id,0);verify(policyEditor())}
 for(let i=0;i<320;i++){
   page='bureau';verify(layout())
   if(s.phase==='bilan'){tour();break}
   if(s.phase==='action')execute(s,command(s,'end'))
   else if(s.phase==='formation')execute(s,command(s,'oppose'))
   else if(s.phase==='vote'){
     if(!s.agenda[0].kind){edit=clone(s.agenda[0]);verify(policyEditor(true))}
     execute(s,command(s,'cast',0))
   }else if(s.phase==='duel')execute(s,command(s,'signal',-1))
   else if(s.phase==='signature')execute(s,command(s,'sign',2))
   else execute(s,command(s,'next'))
 }
 assert(s.phase==='bilan')
}
console.log(screens+' rendus contrôlés avec données dynamiques')
`
new Function('assert','document','actionSources',engine+'\n'+views+'\n'+check)(assert,{querySelector(){return null}},actionSources)
