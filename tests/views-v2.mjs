import {readFileSync as read} from 'node:fs'
import assert from 'node:assert/strict'
import {engine} from '../build.mjs'

const views=['audio','hemicycle','atlas','press-studio','drama','chronicle','interface','strategy','screens'].map(name=>read('src/'+name+'.js','utf8')).join('\n')
const actionSources=read('src/browser.js','utf8')

const check=`
let screens=0
function verify(html,label=''){
 assert(html.length>50&&!/NaN|undefined|Infinity|<img src=x/.test(html),'Rendu invalide ('+label+') : '+html.slice(0,180))
 for(const m of html.matchAll(/data-a="([^ "]+)/g)){
  assert(actionSources.includes("case '"+m[1]+"':"),'Commande manquante dans browser.js : '+m[1]+' ('+label+')')
 }
 screens++
}
function tour(){
 // 5 pôles V5 : bureau(1), country/Atlas(3), pouvoir(5), medias(3), carriere(5)
 for(const [j,n] of [1,3,5,3,5].entries()){
  page=nav[j][0]
  for(sub=0;sub<n;sub++)verify(layout(),page+':'+sub)
 }
}
// 1. Tester les 3 étapes de création (aléatoire, historique, fondateur) + XSS
for(const step of [1,2,3]){
 setupStep=step
 options={...defaults,seed:42,scenario:-1,diff:'difficile',mode:2,founder:step===2,homeRegion:1,custom:{...profiles[0],name:'<img src=x>',leader:'<img src=x>',tag:'XSS'}}
 verify(setupScreen(),'setup:'+step)
}
// 2. Tester Scénario aléatoire, Scénario A et mode Percée (0 siège) sur toute une législature
for(const cfg of [
 {scenario:-1,mode:2,diff:'standard',me:0,seed:99,custom:{...profiles[0],name:'<img src=x>',leader:'<img src=x>'}},
 {scenario:0,mode:0,diff:'decouverte',me:0,seed:82},
 {scenario:-1,mode:4,diff:'expert',seed:77,homeRegion:1}
]){
 s=create(cfg)
 verify(homeScreen(),'home')
 tour()
 if(s.phase==='formation'){
  edit=s.offer;pickerTarget=0;verify(dealForm(),'dealForm')
  if(s.offer){execute(s,command(s,'negotiate',clone(edit)));if(endorsement(s,s.offer).ok)execute(s,command(s,'invest',0));else execute(s,command(s,'oppose'))}
  else execute(s,command(s,'oppose'))
 }
 tour()
 // Vérifier Règle 0 sur Bureau & Économie (Zéro « Réf. » ni répétition « Première vague »)
 page='bureau';sub=0
 const deskHtml=layout()
 assert(!deskHtml.includes('>Réf.<'),'Règle 0 : le Bureau ne doit plus afficher Réf.')
 assert(deskHtml.includes('bureauHero')&&deskHtml.includes('projPaper'),'Le Bureau éditorial Palais d’Astrée doit être actif')
 page='country';sub=1
 const ecoHtml=layout()
 assert(!ecoHtml.includes('Première vague de la législature'),'Règle 0 : pas de répétition Première vague')
 assert(ecoHtml.includes('semBarRow'),'Économie doit afficher les barres sémantiques Conditions de vie')
 // Tester les 54 fiches politiques, les 6 couches de l'atlas (sub=0 par défaut !), les 4 voisins, le cercle d'influence, Coulisses, Débat TV & Livre d'Histoire
 for(const p of Object.values(policies)){edit=draft(p.id,s.me);verify(policyEditor(),'pol:'+p.id)}
 page='country';sub=0
 for(const layer of MAP_LAYERS){mapLayer=layer.id;verify(layout(),'map:'+layer.id)}
 mapLayer='party'
 for(const nb of NEIGHBORS){atlasNeighbor=nb.id;verify(layout(),'neighbor:'+nb.id)}
 atlasNeighbor=''
 page='pouvoir';sub=3;figureView='circle';verify(layout(),'figures:circle');figureView='grid'
 page='pouvoir';sub=4;verify(layout(),'coulisses')
 page='pouvoir';sub=2;govSub=1;verify(layout(),'budget');govSub=0
 page='medias';sub=2;tvDebateState=null;verify(layout(),'tvDebate');stepTvDebate(s,'facts');stepTvDebate(s,'trap');stepTvDebate(s,'vision');verify(layout(),'tvDebate:done');tvDebateState=null
 page='carriere';sub=4;verify(layout(),'chronicle')
 // Jouer jusqu'au bilan législatif
 for(let i=0;i<360;i++){
  page='bureau';verify(layout(),'phase:'+s.phase)
  if(s.phase==='bilan'){tour();mapMode='election';page='country';sub=0;verify(layout(),'mapElec');mapMode='poll';break}
  if(s.phase==='action')execute(s,command(s,'end'))
  else if(s.phase==='formation')execute(s,command(s,'oppose'))
  else if(s.phase==='vote'){
   if(!s.agenda[0].kind&&s.parties[s.me].seats>0){edit=clone(s.agenda[0]);verify(policyEditor(true),'amend')}
   execute(s,command(s,'cast',s.parties[s.me].seats?0:2))
  }else if(s.phase==='duel')execute(s,command(s,'signal',-1))
  else if(s.phase==='signature')execute(s,command(s,'sign',2))
  else execute(s,command(s,'next'))
 }
 assert(s.phase==='bilan')
}
console.log(screens+' rendus V5 contrôlés avec données dynamiques, Règle 0 et vérification des commandes')
`

new Function('assert','document','actionSources',engine+'\n'+views+'\n'+check)(assert,{querySelector(){return null}},actionSources)
