// Moteur V1 figé pour le rejeu déterministe et la migration contrôlée des sauvegardes V1 (format 2).
const V1Engine = (() => {
// Le numéro de parti reste stable, y compris si le joueur le renomme.
const ids=[0,1,2,3,4,5], sum=a=>a.reduce((x,y)=>x+y,0), limit=(n,min=0,max=100)=>Math.min(max,Math.max(min,n)), round=n=>Math.round(n*1e8)/1e8
const clone=o=>JSON.parse(JSON.stringify(o)), int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b
const unique=a=>new Set(a).size===a.length, by=(a,fn)=>[...a].sort((x,y)=>fn(y)-fn(x)), same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function check(ok,msg='Commande non valide'){if(!ok)throw Error(msg)}
function random(s,k='world'){let t=s.rng[k]=(Math.imul(1664525,s.rng[k])+1013904223)>>>0;t=Math.imul(t^(t>>>16),0x7feb352d);t=Math.imul(t^(t>>>15),0x846ca68b);return ((t^(t>>>16))>>>0)/4294967296}
const noise=(s,k)=>(random(s,k)-.5)*2
const fmt=(n,d=1)=>Number(n).toFixed(d).replace('.',','), signed=(n,d=1)=>(n>0?'+':'')+fmt(n,d), date=t=>'T'+(t%4+1)+' '+(2027+Math.floor(t/4))
const modes=['Initiation','Express','Mandat','Carrière'], levels=['Découverte','Standard','Expert']
const axes=[['Solidarité','Marché'],['Libertés','Ordre'],['Transition','Coûts immédiats'],['Coopération','Souveraineté'],['Participation','Exécutif fort']]
const ministries=['Premier ministre','Finances','Affaires sociales','Développement et Transition','Intérieur et Justice']
const regions=[
 ['Grand-Val',24,'Loyers et universités',0,1.3,1.25,0],['Bassin du Nord',19,'Usines et reconversion',1,1.6,.9,2],['Côte d’Azurine',17,'Tourisme et ports',2,1.1,1.2,1],['Plaines centrales',15,'Agriculture et mobilité',5,.9,.8,1],['Hautes-Terres',14,'Santé et isolement',4,1,.7,1],['Val des Sources',11,'Recherche et PME',3,1.35,1,1]]
const groups=['Travailleurs modestes','Classes moyennes','Indépendants et cadres','Retraités','Étudiants et inactifs','En recherche d’emploi']
const profiles=[
 ['BC','Bloc citoyen','#2965a4','Camille Delmas','Services publics et compromis','Solidaires / gestionnaires',[-1,-1,0,-1,-1],[0,3,7],[8,5,5,8,7,6],0],
 ['AP','Alliance progressiste','#b84055','Anis Rivière','Salaires et redistribution','Syndicalistes / réformistes',[-2,-1,-1,0,-1],[0,2,3],[4,7,3,6,5,7],0],
 ['EC','Écologie commune','#22816b','Maëlle Varenne','Climat, logement et rail','Climat / participation',[-1,-2,-2,-2,-2],[6,5,7],[5,4,5,7,9,5],4],
 ['UC','Union du centre','#c58921','Émile Arnaud','Finances et coopération','Fédéralistes / indépendants',[1,-1,0,-2,0],[1,10,11],[9,6,9,7,6,8],2],
 ['PC','Pacte conservateur','#654d87','Inès Beaumont','Entreprises, sécurité et rigueur','Libéraux / territoires',[2,2,1,1,1],[9,8,1],[5,8,8,5,5,9],2],
 ['MP','Mouvement populaire','#aa5128','Victor Sorel','Territoires et souveraineté','Protection / rigueur',[0,2,2,2,2],[0,7,8],[4,9,6,4,4,6],3]
].map(([tag,name,color,leader,line,wings,x,goals,traits,base],id)=>({id,tag,name,color,leader,line,wings,x,goals,traits,base}))
const areas=['Pouvoir d’achat','Fiscalité','Emploi','Santé','Éducation','Logement','Énergie','Transports','Industrie','Justice','Institutions','Commerce']
const frames=['Équilibre','Priorité aux services','Maîtrise des dépenses']
const scenarios=[
 ['Pouvoir d’achat sous pression','Les prix s’envolent. Les salariés du Nord attendent une réponse, mais aucune liste ne peut gouverner seule. Ciblez les aides ou négociez une baisse durable des coûts.',[32,26,16,12,9,5],440,7.2,8.4,.8,4.25,12],
 ['Une majorité à bout de souffle','Deux promesses en retard et des partenaires au bord de la rupture. Réparez l’accord autour de l’hôpital ou préparez une alternance.',[27,23,14,16,12,8],475,4.9,9.3,.3,3.8,4],
 ['Le pari de la transformation','Un chantier mobilise déjà les équipes du Val des Sources. Séquencez le rail et l’énergie ou financez d’abord la formation.',[24,17,21,19,13,6],350,3.1,7.5,2.1,2.7,15]]
const incomeLabels=['Revenus','Consommation','Cotisations','Sociétés','Autres'], outLabels=['Pensions et solidarité','Santé','Éducation et formation','Sécurité et justice','Transports','Énergie et transition','Administration','Entreprises et emploi','Défense','Recherche']
const incomeBase=[70,80,60,25,10],outBase=[60,50,45,25,20,15,15,10,10,8]
const effects={aid:'Transferts',service:'Services',job:'Embauches',skill:'Qualifications',housing:'Logements',power:'Capacité énergétique',prod:'Productivité',trust:'Institutions',calm:'Apaisement',price:'Prix',trade:'Échanges',wage:'Salaires',audit:'Recouvrement',freedom:'Libertés'}
const policies={}
function policy(id,area,title,desc,cost,lag,life,focus,axis,side,fx,opts={}){
 check(!Object.hasOwn(policies,id),'Identifiant dupliqué')
 policies[id]={id,area,title,desc,cost,lag,life,focus,axis,side,fx,admin:lag>1?2:1,port:[2,1,2,2,3,3,3,3,3,4,4,1][area],...opts}
}
// Coût en Md C par an sauf once. lag = durée de réalisation financée. life = durée totale, 0 pour une loi pérenne.
policy('aide',0,'Chèque pouvoir d’achat','Verser une aide unique aux ménages les plus exposés à la hausse du panier courant.',2.4,0,1,0,0,-1,{aid:1},{once:true,emergency:true})
policy('tva',1,'TVA sur les essentiels','Abaisser la TVA alimentaire de deux points. Les distributeurs ne répercutent qu’une partie de la baisse.',4,0,4,1,0,1,{price:-.8,aid:.28},{tax:true,emergency:true})
policy('salaires',0,'Pacte salarial','Réunir employeurs et syndicats pour relever les bas salaires. Les inactifs restent à l’écart.',.6,0,4,0,0,-1,{wage:1},{emergency:true})
policy('isoler',6,'Rénovation thermique','Isoler le parc ancien et réduire la dépendance au gaz des ménages.',4,3,6,0,2,-1,{power:5,housing:2})
policy('hopital',3,'Équipes hospitalières','Créer des postes stables aux urgences après une campagne de recrutement.',3,2,0,3,0,-1,{service:1.55,job:.32})
policy('former',2,'Reconversion industrielle','Former les demandeurs d’emploi du Nord aux métiers techniques.',2.6,2,5,5,0,-1,{skill:1.9,job:.48})
policy('rail',7,'Trains du quotidien','Doubler les dessertes de banlieue et relier les bassins d’emploi.',5,5,8,1,2,-1,{prod:2.1,job:.58,power:1})
policy('niches',1,'Plafond des niches fiscales','Limiter les déductions des hauts revenus pour dégager des recettes.',-4,0,0,0,0,-1,{trust:.24},{tax:true})
policy('pme',8,'Crédit aux PME','Garantir de nouveaux crédits aux petites entreprises des territoires industriels.',2,1,4,2,0,1,{prod:.65,job:.43})
policy('controle',10,'Droit de contrôle renforcé','Inscrire dans la Constitution le contrôle des marchés par les commissions parlementaires.',.35,0,0,4,4,-1,{trust:.8},{revision:true})

// Quatre instruments par domaine. Les précisions d’assiette et les effets spécifiques sont gérés par processLaws.
policy('universel',0,'Dividende de crise','Verser la même somme à chaque résident, indépendamment de son revenu.',5.8,0,1,1,0,-1,{aid:1,calm:2},{once:true,emergency:true,all:true,conflict:'aide'})
policies.aide.conflict='universel'
policy('social',0,'Tarif social de l’énergie','Réduire les factures des ménages modestes, au risque de ralentir les économies d’énergie.',2.8,0,3,0,2,1,{aid:.82,power:-.65,calm:.55},{emergency:true})
policy('societes',1,'Allègement des bénéfices réinvestis','Accorder une déduction sur les investissements productifs vérifiés. Les sociétés déficitaires ne peuvent en profiter.',3.1,1,6,2,0,1,{prod:.82,job:.12},{tax:true})
policy('fraude',1,'Brigades de recouvrement','Recruter des contrôleurs et recouper les déclarations. Les montants recouvrés restent incertains.',1.35,2,8,1,4,-1,{audit:.67,trust:.38})
policy('embauche',2,'Prime au premier emploi','Subventionner les contrats longs des jeunes entrants pendant un an.',2.3,1,4,4,0,1,{job:.75,skill:.35},{region:5})
policy('chomage',2,'Allocation de transition','Maintenir une partie du salaire en recherche d’emploi. Les retours au travail peuvent être retardés.',2.1,0,5,5,0,-1,{aid:.92,job:-.12,calm:.48})
policy('temps',2,'Temps partagé dans les PME','Mutualiser les contrats des saisonniers pour maintenir des postes hors saison.',.85,1,5,0,0,1,{job:.41,prod:.24},{region:2})
policy('soins',3,'Cabinets itinérants','Financer des tournées médicales dans les Hautes-Terres avec des équipes détachées.',1.45,1,6,3,0,-1,{service:.88,calm:.27})
policy('prevention',3,'Dépistage précoce','Former les soignants au dépistage avant que les pathologies ne saturent les services.',1.25,3,9,1,0,-1,{service:1.04,skill:.39},{region:0})
policy('domicile',3,'Maintien à domicile','Rembourser les heures d’aide à domicile et former des auxiliaires.',2.35,1,8,3,0,-1,{service:.45,job:.31,aid:.35})
policy('classes',4,'Classes moins chargées','Créer des postes dans les écoles urbaines et ouvrir des salles supplémentaires.',3.45,3,0,4,0,-1,{skill:.93,service:.66},{region:0})
policy('apprentissage',4,'Ateliers en alternance','Cofinancer les centres de formation avec les entreprises du Nord.',1.85,2,6,4,0,1,{skill:1.3,job:.28},{region:1})
policy('bourses',4,'Bourses de mobilité','Aider les étudiants éloignés à louer près des universités. La demande locative augmente.',1.4,0,4,4,0,-1,{aid:.88,housing:-.35,skill:.24})
policy('labo',4,'Fonds de recherche ouverte','Équiper les laboratoires publics qui partagent leurs brevets avec les PME.',2.75,4,9,2,3,-1,{prod:1.9,skill:.82})
policy('hlm',5,'Logement à loyer social','Construire près des gares de Grand-Val sur des friches publiques.',4.5,4,8,0,0,-1,{housing:4.6,job:.26})
policy('loyers',5,'Plafond des nouveaux loyers','Limiter les hausses à la relocation. Le parc privé peut se contracter.',.42,0,4,4,0,-1,{housing:-.27,price:-.33,calm:1.3},{conflict:'bail'})
policy('bail',5,'Garantie locative privée','Couvrir les impayés des propriétaires qui remettent un logement sur le marché.',1.75,1,6,2,0,1,{housing:1.9,trust:.12},{conflict:'loyers'})
policy('vacants',5,'Taxe sur les logements vacants','Taxer la vacance prolongée dans les zones urbaines tendues.',-1.6,0,6,1,0,-1,{housing:.74,calm:-.33},{tax:true})
policy('solaire',6,'Toitures solaires','Déployer des panneaux sur les entrepôts du littoral et raccorder les toitures.',3.6,4,7,2,2,-1,{power:5.7,prod:.47},{region:2})
policy('reseau',6,'Interconnexions électriques','Renforcer les lignes à haute tension entre les vallées et le bassin industriel.',5.4,6,10,1,2,-1,{power:6.1,service:.35},{region:5})
policy('carbone',6,'Contribution carbone compensée','Prélever sur les combustibles et redistribuer une partie du rendement aux ménages modestes.',-3.6,0,8,0,2,-1,{power:.89,price:.64,aid:.58},{tax:true,rebate:.58})
policy('bus',7,'Cars des Plaines','Ouvrir des lignes régulières pour relier les villages aux pôles d’emploi.',1.6,1,8,3,2,-1,{service:.58,job:.18,power:-.1})
policy('routes',7,'Entretien des ponts','Réparer les ouvrages dégradés avant les prochaines crues de l’Azurine.',2.7,2,5,2,2,1,{prod:.94,service:.35},{region:2})
policy('fibre',7,'Fibre des Hautes-Terres','Étendre les réseaux à haut débit pour le travail à distance et les soins.',2.8,3,6,1,0,1,{prod:1.25,service:.38},{region:4})
policy('usines',8,'Contrats de reconversion','Garantir la modernisation des sites contre des engagements de maintien de l’emploi.',3.5,2,6,0,3,1,{prod:.68,job:.72,power:-.31})
policy('recoltes',8,'Assurance des récoltes','Mutualiser les pertes liées à la sécheresse pour préserver l’activité agricole.',1.65,0,6,2,3,1,{aid:.52,calm:.64},{region:3})
policy('commande',8,'Marchés de proximité','Découper les commandes en lots accessibles aux producteurs locaux. Les importateurs perdent des débouchés.',1.15,1,5,2,3,1,{job:.37,trade:-.48},{region:3})
policy('enquete',9,'Unités d’enquête financière','Renforcer les services qui instruisent les détournements de fonds.',1.7,2,7,1,1,1,{trust:.92,service:.22},{region:0})
policy('audiences',9,'Audiences de proximité','Déplacer les audiences civiles dans les territoires éloignés des tribunaux.',1.45,1,7,3,4,-1,{trust:.36,service:.56})
policy('patrouilles',9,'Contrôles préventifs','Étendre les contrôles d’identité. Les associations craignent des restrictions de liberté.',1.9,0,5,1,1,1,{calm:1.27,freedom:-1.6,trust:-.64},{risky:true})
policy('mediateurs',9,'Médiateurs de quartier','Recruter des civils pour désamorcer les litiges avant poursuites.',1.15,1,6,4,1,-1,{calm:1.05,trust:.4},{region:0})
policy('publicite',10,'Marchés publics ouverts','Publier les critères des appels d’offres et permettre les recours avant attribution.',.75,1,0,2,4,-1,{trust:.55,prod:-.12})
policy('jury',10,'Conventions citoyennes','Tirer au sort des citoyens pour examiner les choix de dépense nationale.',.55,0,4,4,4,-1,{calm:.65,trust:.73})
policy('deport',10,'Registre des intérêts','Imposer aux responsables publics de se déporter en cas de lien financier déclaré.',.4,0,0,1,4,-1,{trust:.37,freedom:.18})
policy('accord',11,'Accord avec le Lydor','Réduire les droits de douane sur les équipements en échange d’un accès au marché lydorien.',1.5,1,8,2,3,-1,{trade:1.4,job:-.14,price:-.18},{tax:true,conflict:'reserve'})
policy('diversifier',11,'Terminaux d’importation','Diversifier les fournisseurs d’énergie pour sécuriser les ports.',3.2,3,7,1,3,-1,{power:3.74,trade:.56})
policy('reserve',11,'Réserve stratégique nationale','Stocker des pièces critiques produites localement, en réduisant les volumes importés.',2.45,2,6,0,3,1,{power:1.26,trade:-.27,prod:.47},{conflict:'accord'})
policy('missions',11,'Missions commerciales','Ouvrir des bureaux à l’étranger pour aider les PME à exporter.',.95,1,5,2,3,-1,{trade:.95,job:.14})

function economy(scene,diff){
 const [, , ,debt,i,u,g,r]=scenarios[scene],d=diff-1
 const inflation=i+d*1.1,growth=g-d*.35,unemployment=u+d*.45
 return {debt,inflation,growth,unemployment,rate:r,coupon:2.5,gdp:500,real:500,index:1,
   series:Array.from({length:5},(_,k)=>[500*(1+growth/100)**((k-4)/4),(1+inflation/100)**((k-4)/4)]),
   services:scene===1?41:55,housing:46,energy:scene===2?49:56,skills:50,productivity:50,confidence:53-4*d,
   tension:(scene===0?62:scene===1?69:44)+d*4,institutions:68,liberty:80,approval:scene===1?36:50,
   incomes:[1560,2550,4450,1810,1060,1140],wageIndex:1,variation:[0,0,0,0,0,0],trade:0,deficit:24}
}
const debtPct=m=>m.debt/m.gdp*100, capacity=s=>s.scenario===2?3:5
function book(m,frame=0,spend=0,tax=0){
 const f=m.gdp/500,u=m.unemployment-8.4
 const sources=incomeBase.map((v,k)=>v*f*limit(1-u*[.006,.002,.009,.012,0][k]+(k===3?(m.growth-.8)*.015:0),.7,1.22)/4)
 const uses=outBase.map((v,k)=>v*f*(1+(k===0?u*.014:0))/4)
 const adjust=[0,4,-5][frame]*f/4
 const revenue=round(sum(sources)+tax),primary=round(sum(uses)+adjust+spend),interest=round(m.debt*m.coupon/400)
 const total=round(primary+interest),deficit=round(total-revenue),end=round(m.debt+deficit)
 return {sources,uses,adjust,spend,tax,revenue,primary,interest,total,deficit,start:m.debt,end}
}
function refinance(m,deficit){
 const fraction=limit(1/24+Math.max(0,deficit)/Math.max(1,m.debt),0,1)
 const market=limit(m.rate+.45+Math.max(0,debtPct(m)-90)*.018,.5,10)
 return m.coupon*(1-fraction)+market*fraction
}
const factors=[.5,1,1.5],funds=['Emprunt','Contribution des hauts revenus','Redéploiement de crédits']
function draft(id,actor,opts={}){return {id,actor,scale:1,fund:0,extra:0,wait:0,repeal:false,...opts}}
function terms(s,b){
 const p=policies[b.id],mult=factors[b.scale],dur=p.life?p.life+b.extra:0
 const gross=b.repeal?0:p.cost*mult*(p.once?1:s.m.gdp/500)/(p.once?1:4)
 const comp=b.fund===1?gross*limit(.92-(s.m.unemployment-8.4)*.009-.05*(mult-1),.6,.98):b.fund===2?gross*(s.provisional?1:.85):0
 return {gross,comp,net:gross-comp+Math.abs(gross)*(p.rebate||0),dur,start:s.t+1+b.wait,mult,full:gross*(p.once?1:4)}
}
function enact(s,b){
 const {dur,start}=terms(s,b)
 s.pending.push({...b,start,dur,age:0,paid:0,delay:0,work:0})
 log(s,b.repeal?'Abrogation votée':'Promulgation',policies[b.id].title+' · effet à partir de '+date(start),'loi')
 if(!b.repeal)credit(s,b.actor,b.id)
}
function processLaws(s,run){
 const m=s.m,f=m.gdp/500
 let spend=0,tax=0,demand=0,available=capacity(s),lines=[],fx={},aid=ids.map(()=>0)
 const notes=[],ongoing=[]
 const add=(k,n)=>fx[k]=(fx[k]||0)+n
 // Entrée en vigueur à l’ouverture du trimestre budgétaire suivant la promulgation.
 for(const b of s.pending.filter(b=>b.start<=s.t)){
   const old=s.laws.find(l=>l.id===b.id)
   s.laws=s.laws.filter(l=>l.id!==b.id)
   if(b.repeal){notes.push('Fin de la mesure « '+policies[b.id].title+' ».');continue}
   if(old){b.work=old.work;b.paid=old.paid}
   s.laws.push(b)
 }
 s.pending=s.pending.filter(b=>b.start>s.t)
 for(const b of s.laws){
   const p=policies[b.id],{gross,comp,net,mult}=terms(s,b),building=b.work<p.lag
   if(building&&available<p.admin){
     b.delay++;notes.push(p.title+' en attente de personnel.');ongoing.push(b);continue
   }
   if(building)available-=p.admin
   let over=building&&run&&random(s)<.1?Math.max(0,gross)*.2:0
   if(over)notes.push(p.title+' dépasse le devis de '+fmt(over,2)+' Md C.')
   const yieldTax=run?1+noise(s)*.08:1
   let rec=p.tax?-gross*(gross<0?yieldTax*(1-.055*mult):1):0,exp=p.tax?0:gross+over
   if(p.rebate)exp+=Math.abs(gross)*p.rebate
   if(b.fund===1){rec+=comp*yieldTax;add('prod',-.23*comp/f)}
   if(b.fund===2){exp-=comp;add('service',-.65*comp/f)}
   if(b.fund===1||gross<0)aid[2]-=Math.abs(comp||rec)
   demand+=(exp*(p.fx.aid?.15:.52)-rec*.32)/f
   if(building){
     b.work++
     if(b.work===p.lag)notes.push(p.title+' entre en service au prochain trimestre.')
   }else{
     if(p.fx.wage&&b.settled===undefined){
       b.settled=m.confidence+(.4*m.tension)+m.growth*3+(run?noise(s)*9:0)>=72
       notes.push(b.settled?'Accord salarial signé pour les salariés couverts.':'Accord salarial en échec. Confiance et marges insuffisantes.')
     }
     for(const [k,v] of Object.entries(p.fx)){
       if(k==='aid'){
         const n=v*Math.abs(gross)
         if(p.all)ids.forEach(i=>aid[i]+=n/6)
         else{aid[p.focus]+=n*.76;aid[5]+=n*.24}
         demand+=n*(p.focus===0?.85:.6)/f
       }else if(k==='audit'){
         const receipt=mult*v*f*limit(m.institutions/70,.3,1)*(run?1+noise(s)*.3:1)
         rec+=receipt
       }else if(k==='price'){
         add(k,!b.applied?v*mult*limit(.68+(m.confidence-50)*.005,.35,.85):0)
       }else if(k==='wage'){if(b.settled)add(k,v*mult)}
       else add(k,v*mult)
     }
     if(!b.applied){
       s.regional[p.region??[0,0,1,4,5,0,1,3,1,4,0,2][p.area]]+=mult*2.7
       s.parties[b.actor].record[p.focus]+=mult*2.8
     }
     b.applied=true
   }
   b.age++;spend+=exp;tax+=rec;b.paid+=exp-rec
   lines.push({id:b.id,exp,rec,net:exp-rec,forecast:net,building})
   if(!b.dur||b.age<b.dur)ongoing.push(b)
   else {notes.push(p.title+' arrive à son terme.');if(p.fx.price)s.shock.price=(s.shock.price||0)-p.fx.price*mult*.58}
 }
 s.laws=ongoing
 return {spend,tax,lines,notes,aid,fx,demand,available}
}
function forecast(s){
 const temp={...s,laws:clone(s.laws),pending:clone(s.pending),regional:s.regional.slice(),shock:{...s.shock},parties:s.parties.map(p=>({...p,record:p.record.slice()}))}
 const a=processLaws(temp,false)
 return book(s.m,s.frame,a.spend+(s.shock.cost||0),a.tax)
}
function settle(s){
 const m=s.m,old=clone(m),f=m.gdp/500
 const a=processLaws(s,true),v=k=>(a.fx[k]||0)+(s.shock[k]||0)
 const entry=book(m,s.frame,a.spend+v('cost'),a.tax),budget=entry.adjust/f
 const shortage=Math.max(0,53-m.energy)/10,slack=limit(.46+(m.unemployment-6)*.06-shortage*.16,.18,.84)
 const impulse=limit(a.demand+budget*.7,-4,4)
 const cycle=noise(s)*.68+v('growth')+v('trade')*.28
 const target=1.65+(m.productivity-50)*.03+(m.confidence-50)*.024-(m.rate-2.5)*.24-shortage*.65
 const growth=limit(target+impulse*slack*.85+cycle+(m.growth-1.6)*.29,-6,7)
 const price=limit(2+(m.inflation-2)*.54+impulse*(1-slack)*.82+shortage+v('price')*2+v('wage')*.2+(growth-1.6)*.17+noise(s)*.55,-3,15)
 m.index*=Math.pow(1+price/100,.25);m.real*=Math.pow(1+growth/100,.25)
 m.series.push([m.real,m.index]);m.series.shift()
 m.gdp=m.real*m.index;m.growth=(m.real/m.series[0][0]-1)*100;m.inflation=(m.index/m.series[0][1]-1)*100
 m.coupon=refinance(m,entry.deficit);m.debt=entry.end
 m.rate=limit(m.rate*.74+.26*(2.25+.68*(m.inflation-2)+.32*(m.growth-1.6)),.25,10)
 m.deficit=entry.deficit*4
 const shift=(key,point,inertia,change)=>m[key]=limit(m[key]+(point-m[key])*inertia+change,4,96)
 shift('skills',50,.06,v('skill'));shift('productivity',50,.055,v('prod'))
 shift('services',54,.097,v('service')+budget*.83);shift('housing',46,.055,v('housing')-.035*(m.rate-3))
 shift('energy',55,.045,v('power'));shift('liberty',80,.04,v('freedom'))
 shift('institutions',67,.045,v('trust')+(s.provisional?-.9:0)+Math.min(0,(m.liberty-65)*.05))
 m.unemployment=limit(m.unemployment+.1*(7.6-m.unemployment)-.17*(growth-1.6)-.008*(old.skills-50)-.25*v('job')*limit((m.unemployment-3)/4,.1,1)+v('unemployment'),2,24)
 m.wageIndex*=Math.pow(1+(.74*old.inflation+.26*price+growth*.48)/100,.25)
 m.incomes=old.incomes.map((val,i)=>[1560,2550,4450,1810,1060,1140][i]*m.wageIndex*(1+([0,1].includes(i)?v('wage')*.012:0))+a.aid[i]*[65,35,60,45,30,65][i])
 m.variation=m.incomes.map((val,i)=>limit((val/old.incomes[i]*old.index/m.index-1)*100,-10,10))
 shift('confidence',52,.12,.75*(growth-1.4)-.45*Math.max(0,m.inflation-4)-Math.max(0,debtPct(m)-100)*.036+(s.provisional?-2:0))
 shift('tension',43,.13,(m.inflation-2)*.75+.48*(m.unemployment-7.5)-v('calm')-m.variation[0]*.43+(52-m.services)*.07)
 shift('approval',52,.18,(48-m.tension)*.14+(m.services-54)*.09+.35*m.variation[0]+(m.growth-1.5)*.65+(s.gov?0:-3))
 s.regional=s.regional.map(x=>limit(x*.84,-16,16));s.shock={}
 const rec={t:s.t,...entry,lines:a.lines,notes:a.notes,plan:s.plan,gdp:m.gdp,inflation:m.inflation,growth:m.growth,u:m.unemployment,approval:m.approval}
 const delta=rec.deficit-rec.plan,plan=s.forecast||rec
 const drift=[['arbitrage des crédits',rec.adjust-plan.adjust],['dépenses et exécution',rec.spend-plan.spend],['rendement fiscal',plan.tax-rec.tax],['intérêts',rec.interest-plan.interest]]
 rec.explain=Math.abs(delta)<.005?'Le déficit correspond au plan d’ouverture à 0,01 Md C près.':'Écart de déficit · '+drift.filter(([,v])=>Math.abs(v)>.001).map(([k,v])=>k+' '+signed(v,2)+' Md C').join(', ')+'.'
 rec.causes=[
   'Demande intérieure · '+(impulse>.1?'les transferts et dépenses soutiennent la consommation.':impulse<-.1?'les prélèvements et économies freinent l’activité.':'l’impulsion budgétaire reste faible.')+' '+(shortage>.1?'Le manque d’énergie exerce une pression supplémentaire sur les prix.':'La capacité énergétique limite les risques de pénurie.'),
   'Emploi · '+(growth>1.6?'l’activité favorise les créations de postes.':'la croissance du trimestre pèse sur les embauches.')+' '+(v('job')>0?'Les mesures d’emploi compensent une partie des difficultés.':'Les compétences et les départs expliquent aussi la variation.'),
   'Banque centrale · taux directeur de '+fmt(m.rate,2)+' %. Le coût moyen de la dette passe de '+fmt(old.coupon,2)+' % à '+fmt(m.coupon,2)+' % pour le prochain trimestre.'
 ]
 s.accounts.push(rec)
 if(s.accounts.length>80)s.accounts.shift()
 s.last={old,rec}
 return rec
}

// Prévision de l’exercice. Les comptes clôturés restent figés, les mesures temporaires expirent normalement.
function annualPlan(s){
 const year=Math.floor(s.t/4),accounts=s.accounts.filter(a=>Math.floor(a.t/4)===year)
 const known=accounts.length,first=Math.max(s.t,(accounts.at(-1)?.t??(s.t-1))+1)
 const f={...s,m:clone(s.m),regional:s.regional.slice(),shock:clone(s.shock),parties:clone(s.parties),laws:clone(s.laws),pending:clone(s.pending)}
 for(f.t=first;f.t<4*year+4;f.t++){
   const line=processLaws(f,false)
   const rec=book(f.m,f.frame,line.spend+(f.shock.cost||0),line.tax)
   accounts.push(rec);f.shock={}
 }
 const keys=['revenue','primary','interest','total','deficit','adjust','spend','tax']
 const y=Object.fromEntries(keys.map(k=>[k,sum(accounts.map(r=>r[k]))]))
 for(const k of ['sources','uses'])y[k]=accounts[0][k].map((v,j)=>sum(accounts.map(r=>r[k][j])))
 return {...y,known}
}

// Cohortes exclusives. La même part d'actifs dans chaque région préserve le taux national.
const normalize=xs=>{const n=sum(xs);return xs.map(x=>n?100*x/n:100/xs.length)}
const distance=(a,b)=>sum(a.map((x,j)=>Math.abs(x-b[j])))/5
function people(s){
 const m=s.m,parts=[.31,.45,.24],pop=[]
 const rel=[1.33,1.58,1.1,.94,.89,.73],mean=sum(regions.map((r,j)=>r[1]*rel[j]))/100
 regions.forEach((r,j)=>{
   const u=m.unemployment/100*rel[j]/mean
   const weights=[...parts.map(v=>.64*(1-u)*v),.22,.14,.64*u]
   weights.forEach((w,k)=>{
     const turn=limit([.69,.75,.81,.84,.59,.56][k]+(m.institutions-60)*.002+(m.tension-45)*.0008,.3,.95)
     pop.push({j,k,mass:32000000*r[1]/100*w,turn,u})
   })
 })
 return pop
}
const ideals=[[-2,0,0,0,-1],[0,0,0,-1,0],[2,1,1,-1,0],[0,2,1,1,1],[-1,-2,-2,-1,-2],[-2,1,0,1,0]]
function opinions(s){
 const m=s.m
 s.cells=people(s).map(({j,k},n)=>{
   const weights=s.parties.map((p,i)=>{
     const fit=distance(p.x,ideals[k]),gov=s.gov?.members.includes(i),pm=s.gov?.pm===i
     const quality=(m.approval-50)*.016+(m.services-54)*[.008,.005,0,.013,.008,.006][k]+(m.housing-46)*(k===4?.013:.003)
       +(8-m.unemployment)*(k===5?.06:.018)+m.variation[k]*.032+s.regional[j]*.035-(55-m.energy)*regions[j][6]*.005
     const performance=gov?quality*(pm?.54:.38)-Math.min(.79,p.tenure*(pm?.035:.024)):-quality*.22
     const cycle=s.climate.reduce((q,x,d)=>q+p.x[d]*x,0)*.042
     const exposure=limit((p.traits[5]-5)*.045,0,.2)
     const core= k===p.base?exposure:0
     const rooted=(regions[j][3]===i?.39:0)+(k===p.base?.26:0)
     const score=rooted+performance+cycle+core-fit*.26+(p.pop-50)*.009+(p.cred-55)*.009+(p.coh-70)*.009+
        p.local[j]*.045+p.record[k]*.025+(p.drive||0)*.021-p.rupture*.14
     const base=(s.initial[i]**.63)*(1-Math.min(.56,s.t*.013))+Math.max(1,p.seats)**.6*Math.min(.56,s.t*.013)
     return base*Math.exp(limit(score,-3.5,3.5))
   })
   const raw=normalize(weights).map((w,i)=>w*.84+.16*s.initial[i])
   return raw.map((v,i)=>s.cells?.[n]?s.cells[n][i]*.7+v*.3:v)
 })
}
function aggregate(rows){
 const votes=ids.map(i=>sum(rows.map(r=>r.votes[i])))
 return {votes,pct:normalize(votes),turnout:sum(votes)/320000}
}
function ballot(s,kind='poll',duo=null,signals=[]){
 const poll=kind==='poll',flow=poll?'poll':'election'
 const swings=ids.map(()=>noise(s,flow)*(poll?.072+.032*s.diff:.17))
 const rows=regions.map(()=>({votes:ids.map(()=>0)}))
 people(s).forEach(({mass,j,k,turn},n)=>{
   const raw=s.cells[n].map((v,i)=>{
     const p=s.parties[i]
     const leader=kind==='pres'?(p.pop-50)*.015+(i===s.president?.08:0):0
     return v*Math.exp(swings[i]+noise(s,flow)*.047+leader)
   })
   const votes=normalize(raw)
   const turnout=limit(turn+noise(s,flow)*.035,.25,.96)
   ids.forEach(i=>{
     const count=mass*turnout*votes[i]/100
     if(!duo||duo.includes(i)){rows[j].votes[i]+=count;return}
     const affinity=duo.map(c=>-distance(s.parties[c].x,s.parties[i].x)*.74-distance(s.parties[c].x,ideals[k])*.45+
       (signals[i]===c?.58:0)+(s.parties[c].pop-50)*.014)
     const splits=normalize(affinity.map(a=>Math.exp(a)))
     duo.forEach((c,a)=>rows[j].votes[c]+=count*splits[a]/100*(signals[i]===-1?.69:.85))
   })
 })
 rows.forEach(r=>r.votes=r.votes.map(Math.round))
 return {...aggregate(rows),regional:rows.map(r=>normalize(r.votes)),t:s.t}
}
function dhondt(votes,n=100){
 check(votes.length>0&&votes.every(x=>Number.isFinite(x)&&x>=0))
 let eligible=votes.map((x,i)=>i).filter(i=>votes[i]*100>=sum(votes)*4&&votes[i]>0)
 if(!eligible.length)eligible=votes.map((x,i)=>i)
 const seats=votes.map(()=>0)
 while(n-->0){
   const win=eligible.reduce((a,b)=>{
     const d=votes[b]*(seats[a]+1)-votes[a]*(seats[b]+1)
     return d>0||(d===0&&votes[b]>votes[a])?b:a
   })
   seats[win]++
 }
 return seats
}
function presidential(s){
 const result=ballot(s,'pres'),duo=by(ids,i=>result.votes[i]).slice(0,2)
 const signals=s.parties.map((p,i)=>{
   if(duo.includes(i))return i
   const prefs=duo.map(c=>p.trust[c]-20*distance(p.x,s.parties[c].x))
   return Math.abs(prefs[0]-prefs[1])<7?-1:duo[Number(prefs[1]>prefs[0])]
 })
 s.race={result,duo,signals}
 if(result.pct[duo[0]]>50)electPresident(s,duo[0])
 else s.phase='duel'
}
function electPresident(s,id){
 s.president=id;s.pres=s.t+21;s.phase='présidence'
 log(s,'Présidence de la République',s.parties[id].leader+' remporte la présidentielle.','élection')
}
function legislative(s){
 const result=ballot(s,'leg'),seats=dhondt(result.votes),previous=s.parties.map(p=>p.seats)
 const winner=by(ids,i=>result.votes[i])[0]
 s.result={...result,seats,previous,winner}
 s.parties.forEach((p,i)=>{p.seats=seats[i];p.coh=limit(p.coh+limit(p.seats-previous[i],-9,9),15,96);p.wait=0})
 s.leg=s.t+17;s.dissolved=false;s.phase='bilan';s.queue=[]
 log(s,'Nouvelle Assemblée',s.parties[winner].name+' arrive en tête avec '+seats[winner]+' sièges.','élection')
}

// Préférences conjoncturelles, lentes et imparfaitement prévisibles. Aucun parti élu d’avance.
function updateClimate(s){
 const m=s.m
 const demand=[(7.5-m.unemployment)*.18+(debtPct(m)-88)*.018,(m.tension-49)*.045,
   (m.energy-55)*.035+(m.inflation-3)*.25,-m.confidence*.03+1.6,(m.institutions-70)*.04]
 s.climate=s.climate.map((x,i)=>limit(x*.84+noise(s,'world')*.96+limit(demand[i],-1,1)*.19,-3.6,3.6))
}

const seats=(s,team)=>sum(team.map(i=>s.parties[i].seats)),allies=o=>[...o.members,...o.outside]
const member=(s,i)=>!!s.gov?.members.includes(i),inPower=s=>member(s,s.me)
const tag=(s,i)=>s.parties[i].tag
const closeness=(a,b)=>limit(100-distance(a.x,b.x)*30)
function memory(s,i,j,delta,why){
 if(i===j)return
 const p=s.parties[i]
 p.trust[j]=limit(p.trust[j]+delta)
 p.mem.unshift({t:s.t,j,delta,why});p.mem.length=Math.min(12,p.mem.length)
}
function validateOffer(s,o){
 check(o&&Array.isArray(o.members)&&o.members.includes(o.pm)&&Array.isArray(o.outside),'Candidat requis parmi les membres.')
 check(unique(allies(o))&&allies(o).every(i=>ids.includes(i)&&s.parties[i].seats>0),'Groupes distincts et représentés requis.')
 check(o.jobs.length===5&&o.jobs[0]===o.pm&&o.jobs.every(i=>o.members.includes(i)),'Un titulaire par ministère, issu du gouvernement.')
 check(o.program.length===3&&unique(o.program)&&o.program.every(id=>Object.hasOwn(policies,id)),'Trois engagements distincts requis.')
 check(int(o.frame,0,2)&&[4,6,8].includes(o.term)&&int(o.method,0,1))
}
function offer(s,pm,members,outside=[]){
 const sorted=[pm,...members.filter(i=>i!==pm)],all=[...sorted,...outside]
 const wishes=all.map(i=>s.parties[i].goals)
 const plan=[]
 for(let a=0;a<3;a++)for(const g of wishes){
   const cand=Object.values(policies).find(p=>p.area===g[a]&&!plan.includes(p.id)&&!p.revision&&!p.risky&&!s.laws.some(l=>l.id===p.id))
   if(cand)plan.push(cand.id)
 }
 const program=[...new Set([...plan,'aide','hopital','isoler'])].slice(0,3)
 const jobs=[pm,...[1,2,3,4].map(j=>sorted[j%sorted.length])]
 const frame=s.parties[pm].x[0]>0?2:s.parties[pm].x[0]<-1?1:0
 return {pm,members:sorted,outside,jobs,program,frame,term:6,method:0}
}
function termsOfDeal(s,o,i){
 if(i===s.me)return {ok:true,score:0,why:'Votre signature vaut accord.'}
 const p=s.parties[i],pm=s.parties[o.pm],outer=o.outside.includes(i),[prag,amb,risk,loyal,pat]=p.traits
 const posts=o.jobs.filter(a=>a===i).length
 const hit=o.program.filter(k=>p.goals.includes(policies[k].area)).length
 const fav=Object.values(policies).find(a=>p.goals.includes(a.area)&&!o.program.includes(a.id)&&!a.risky)
 const posture=[0,-1,1][o.frame]*p.x[0],aff=closeness(pm,p)
 const distrust=p.trust[o.pm]<25&&i!==o.pm
 const urgency=Math.min(9,Math.max(0,s.t-(s.consultStart??s.t))*2.5)
 const score=urgency+(aff-60)*.28+(p.trust[o.pm]-50)*.43+hit*6+(outer?3:posts*3-amb*.93)+(i===o.pm?12:0)
   +posture*2.7+prag*.69+pat*.24+o.method*1.6-risk*Math.max(0,debtPct(s.m)-88)*.018
   -Math.max(0,s.poll.pct[i]-p.seats)*.73-5.8-(s.diff-1)*3-(o.term===8?1.5:0)
 const ok=!distrust&&score>=0
 const why=distrust?'Un accord rompu reste à réparer. Ouvrez une médiation.':ok?
   (hit?'Le programme reprend '+hit+' de nos priorités.':outer?'Liberté de vote préservée sur les lois.':posts?'Les responsabilités obtenues justifient ce compromis.':'La proximité avec le candidat suffit.') :
   !hit&&fav?'Nous demandons « '+fav.title+' ».':!posts&&!outer?'Un portefeuille ou un soutien extérieur, sans entrer au cabinet.':posture<0?'Revenez à un budget équilibré.':aff<52?'La ligne du candidat est trop éloignée de notre base.':'Demandons une médiation et des garanties supplémentaires.'
 return {ok,score,why}
}
function endorsement(s,o){
 const responses=allies(o).map(i=>({i,...termsOfDeal(s,o,i)})),yes=responses.filter(r=>r.ok).map(r=>r.i)
 return {responses,yes,n:seats(s,yes),ok:yes.length===allies(o).length}
}
function counter(s,o){
 let best=clone(o)
 for(const i of allies(o)){
   if(termsOfDeal(s,best,i).ok)continue
   const candidates=[{...best,frame:0,method:1}]
   for(const p of Object.values(policies).filter(p=>s.parties[i].goals.includes(p.area)&&!best.program.includes(p.id)&&!p.risky).slice(0,3)){
     for(const j of [2,1,0]){const v=clone(best);v.program[j]=p.id;v.method=1;v.frame=0;candidates.push(v)}
   }
   if(!best.outside.includes(i)){const v=clone(best);v.jobs[4]=i;v.method=1;candidates.push(v)}
   const merit=x=>sum(allies(x).map(j=>{const r=termsOfDeal(s,x,j);return r.ok?50:Math.max(-30,r.score)}))
   best=by([best,...candidates],merit)[0]
 }
 return best
}
function combinations(s,include,exclude=[],leader=-1){
 const res=[],pool=ids.filter(i=>!exclude.includes(i)&&s.parties[i].seats>0)
 for(let mask=1;mask<2**pool.length;mask++){
   const team=pool.filter((_,k)=>mask&(1<<k))
   const support=seats(s,team)
   if(support<51||team.length>5||!include.every(i=>team.includes(i)))continue
   const pm=leader>=0?leader:by(team,i=>s.parties[i].seats+(i===s.president?1:0))[0]
   if(!team.includes(pm))continue
   const o=offer(s,pm,team);o.method=1
   const z=endorcementScore(s,o)
   res.push({o,z:z+Math.min(support,60)*.18-team.length*4+s.parties[pm].seats*.3})
 }
 return by(res,a=>a.z).map(x=>x.o)
}
function endorcementScore(s,o){
 return sum(endorsement(s,o).responses.map(v=>v.ok?Math.min(15,v.score)*.25:-60+Math.min(0,v.score)))
}
function consultations(s){
 s.phase='formation';s.consultStart??=s.t;s.round=0;s.draftOffer=null;s.drafted=false
 const everyone=s.parties[s.me].seats>0
 const choice=everyone?combinations(s,[s.me],[],s.me)[0]:null
 s.offer=choice||null
 s.rival=combinations(s,[],[s.me])[0]||null
 if(s.rival){
   s.rival=counter(s,s.rival)
   if(!endorsement(s,s.rival).ok){
     const choices=combinations(s,[],[s.me]).slice(0,6)
     for(const alt of choices){
       const refusing=alt.members.filter(i=>i!==alt.pm&&!termsOfDeal(s,alt,i).ok)
       const cabinet=alt.members.filter(i=>!refusing.includes(i))
       const offer2=counter(s,{...offer(s,alt.pm,cabinet,refusing),method:1})
       if(endorsement(s,offer2).ok){s.rival=offer2;break}
     }
   }
 }
 s.invite=everyone?combinations(s,[s.me]).find(o=>o.pm!==s.me)||null:null
 if(!s.invite&&everyone){
   const alt=by(ids.filter(i=>i!==s.me),i=>s.parties[i].seats)[0]
   s.invite=combinations(s,[s.me],[],alt)[0]||null
 }
 if(s.invite)s.invite=counter(s,s.invite)
 if(s.rival)log(s,'Consultations',tag(s,s.rival.pm)+' propose une alliance avec '+s.rival.members.slice(1).map(i=>tag(s,i)).join(', ')+'.','accord')
}
function install(s,o){
 s.gov={...clone(o),since:s.t,broken:0,pledges:o.program.map((id,j)=>({id,due:s.t+o.term-3+j,status:'ouvert'}))}
 s.failures=0;s.dissolved=false;s.consultStart=null
 for(const i of allies(o))for(const j of allies(o))memory(s,i,j,3,'Accord signé')
 log(s,'Gouvernement '+s.parties[o.pm].leader,allies(o).map(i=>tag(s,i)).join(' · ')+' réunissent '+seats(s,allies(o))+' voix.','accord')
}
function invest(s,o){
 validateOffer(s,o)
 const e=endorsement(s,o)
 check(e.ok,'Des partenaires refusent encore. Modifiez l’offre.')
 if(o.pm!==s.me)spend(s,o.pm,1)
 const v=verdict('confiance',e.n,100-e.n,0)
 saveVote(s,'Investiture de '+s.parties[o.pm].leader,v,ids.map(i=>allies(o).includes(i)?0:1))
 if(v.pass){install(s,o);s.phase='action';s.offer=null;s.drafted=false}
 else{s.drafted=false;failed(s);s.phase=s.failures>=2?'action':'formation'}
}
function failed(s){
 s.failures++
 log(s,'Investiture infructueuse','Faute de 51 voix, les affaires courantes continuent.','accord')
 if(canDissolve(s)&&s.president!==s.me)dissolve(s)
}
function canDissolve(s){return !s.gov&&!s.dissolved&&s.failures>=2&&s.t-s.lastDissolve>=4&&s.leg>s.t+2}
function dissolve(s){
 check(canDissolve(s),'Deux échecs et quatre trimestres depuis la dernière dissolution sont requis.')
 s.dissolved=true;s.leg=s.t+2;s.lastDissolve=s.t;s.phase='action'
 log(s,'Assemblée dissoute','Scrutin anticipé à la fin de '+date(s.t+1)+'.','élection')
}
function credit(s,i,id){
 const p=s.parties[i],law=policies[id]
 p.pop=limit(p.pop+1);p.passed++;(p.wins??=[]).push(law.area)
 for(const q of s.parties)for(const goal of q.promises){
   if(goal.id===id&&!goal.done&&(q.id===i||member(s,q.id))){goal.done=true;q.cred=limit(q.cred+3)}
 }
 if(!s.gov)return
 for(const c of s.gov.pledges)if(c.id===id&&c.status!=='tenu'){
   c.status='tenu'
   for(const j of allies(s.gov))memory(s,j,s.gov.pm,5,'Engagement tenu')
   log(s,'Engagement tenu',law.title+' entre dans le bilan commun.','accord')
 }
}
function breakDeal(s,q){
 const g=s.gov;q.status='rompu';g.broken++
 for(const j of allies(g))memory(s,j,g.pm,-13,'Promesse rompue')
 s.parties[g.pm].cred=limit(s.parties[g.pm].cred-6)
 log(s,'Promesse rompue',policies[q.id].title+' n’a pas été votée à temps.','accord')
}
function withdraw(s,i){
 const g=s.gov
 if(!g||!allies(g).includes(i))return
 log(s,'Retrait de '+tag(s,i),'L’accord perd '+s.parties[i].seats+' sièges.','accord')
 memory(s,g.pm,i,-9,'Retrait')
 g.members=g.members.filter(j=>j!==i);g.outside=g.outside.filter(j=>j!==i)
 g.jobs=g.jobs.map(j=>j===i?g.pm:j)
 if(i===g.pm||seats(s,allies(g))<51){s.gov=null;s.provisional=true;s.failures=0;s.consultStart=null;log(s,'Majorité perdue','Consultations au prochain trimestre. Les lois restent en vigueur.','accord')}
}

const choices=['Pour','Contre','Abstention']
function verdict(rule,yes,no,abstain){
 const present=yes+no+abstain
 check([yes,no,abstain].every(x=>int(x,0,100))&&present<=100,'Décompte invalide')
 const needed=rule==='révision'?67:['confiance','censure'].includes(rule)?51:0
 const pass=needed?yes>=needed:present>=51&&yes>no
 return {rule,yes,no,abstain,away:100-present,pass,why:needed?needed+' voix favorables requises':present<51?'Quorum de 51 non atteint':yes===no?'Égalité, texte rejeté':'51 présents et plus de pour que de contre'}
}
function saveVote(s,title,v,ballots,reasons=[],rebels=[]){
 s.votes.unshift({title,t:s.t,...v,ballots,reasons,rebels});s.votes.length=Math.min(48,s.votes.length)
 log(s,title,(v.pass?'Adopté':'Rejeté')+' · '+v.yes+' pour, '+v.no+' contre, '+v.abstain+' abstentions.','vote')
}
function billIssue(s,b,editing=false){
 const p=policies[b.id],actor=s.parties[b.actor]
 if(!Object.hasOwn(policies,b.id)||typeof b.id!=='string'||!p||!actor||!actor.seats)return 'Un groupe représenté est nécessaire.'
 if(!int(b.scale,0,2)||!int(b.fund,0,2)||![0,2].includes(b.extra)||!int(b.wait,0,1)||typeof b.repeal!=='boolean')return 'Paramètres incorrects.'
 if(b.fund&&p.cost<=0||b.extra&&(p.once||!p.life))return 'Option incompatible avec ce texte.'
 if(!s.gov&&!p.emergency)return 'Affaires courantes. Seules les mesures d’urgence sont admises.'
 if(!s.gov&&!b.repeal&&(b.scale>1||b.extra||b.fund!==2))return 'Affaires courantes. Redéploiement seul, montant normal au maximum et sans prolongation.'
 if(s.provisional&&!b.repeal&&p.cost>0&&b.fund!==2)return 'Budget provisoire. Seuls les crédits redéployés sont autorisés.'
 if(s.pending.some(x=>x.id===b.id))return 'Le texte attend déjà son entrée en vigueur.'
 if(!editing&&s.queue.some(x=>x.id===b.id||x.actor===b.actor&&!!policies[x.id].revision===!!p.revision))return 'Ce texte ou le créneau du groupe est déjà en attente.'
 const old=s.laws.find(l=>l.id===b.id)
 if(b.repeal&&!old)return 'Cette mesure a déjà expiré.'
 if(!b.repeal&&old&&!old.dur&&old.fund===b.fund&&old.scale===b.scale)return 'Déjà en vigueur. Changez le financement ou le montant.'
 if(!b.repeal&&p.conflict&&[...s.laws,...s.pending,...s.queue].some(x=>x.id===p.conflict&&!x.repeal))return 'Abrogez d’abord « '+policies[p.conflict].title+' ».'
 return ''
}
function fileBill(s,b){
 const reason=billIssue(s,b);check(!reason,reason)
 spend(s,b.actor,1)
 s.queue.push({...b,t:s.t,ready:s.t+(policies[b.id].lag>1?1:0)})
 log(s,tag(s,b.actor)+' dépose un texte',billTitle(b),'loi')
}
function billTitle(b){return b.kind==='budget'?'Budget · '+frames[b.frame]:b.kind==='censure'?'Censure constructive':(b.repeal?'Abrogation · ':'')+policies[b.id].title}
function utility(s,b,i){
 const p=s.parties[i],[prag,amb,risk,loyal,pat]=p.traits
 if(b.kind==='budget'){
   const loyalist=s.gov&&allies(s.gov).includes(i)
   const terms={['Orientation du budget']:p.x[0]*[0,-1,1][b.frame]*3,['Pacte de majorité']:loyalist?(b.frame===s.gov.frame?8:1):-3,
   ['Pression de la dette']:b.frame===1?-risk*debtPct(s.m)/180:b.frame===2?risk*.6:1,['Confiance']: (p.trust[b.actor]-50)*.11}
   if(i===b.actor)terms['Dépôt du budget']=12
   return weigh(terms)
 }
 if(b.kind==='censure'){
   const r=termsOfDeal(s,b.o,i)
   const g=s.gov,stay=member(s,i)?(g.broken>=2?-3:loyal):0
   return weigh({'Alternative acceptée':allies(b.o).includes(i)&&r.ok?9:-15,'Coût de la rupture':-stay,'Confiance dans le cabinet':g?(50-p.trust[g.pm])*.22:0})
 }
 const a=policies[b.id],{net,mult}=terms(s,b),dir=b.repeal?-1:1
 const cost=net/(s.m.gdp/500),promised=s.gov?.pledges.some(c=>c.id===b.id&&c.status!=='tenu')
 const strain=limit((debtPct(s.m)-60)/30,.4,2)
 const factorsVote={
 'Ligne du parti':p.x[a.axis]*a.side*1.72*dir,
 'Priorité du programme':p.goals.includes(a.area)?3.9*dir:0,
 'Intérêt de notre base':a.focus===p.base?2.45*dir:0,
 'Prix sous pression':a.emergency&&s.m.inflation>4?1.9*dir:0,
 'Soutenabilité':-risk*.34*cost*strain*(a.once?.68:1)*(b.extra?1.4:1),
 'Effets différés':a.lag>1?(pat-5)*.49+(s.leg-s.t<=a.lag?-amb*.16:0):0,
 'Coût du prélèvement':b.fund===1?-p.x[0]*1.65*mult:0,
 'Services exposés':b.fund===2?p.x[0]*1.85*mult:0,
 'Ciblage trop étroit':a.emergency&&b.scale===0&&p.x[0]===-2?-6:0,
 'Protection des libertés':a.risky&&b.scale===2?-6*dir:0,
 'Pacte de majorité':member(s,i)&&member(s,b.actor)?(promised?loyal*.94*dir:1.55):0,
 'Confiance envers l’auteur':(p.trust[b.actor]-50)*.076,
 'Texte du groupe':b.actor===i?6:0,
 'Disposition au compromis':(prag-5)*.33-.58}
 if(b.deal?.includes(i))factorsVote['Soutien négocié']=loyal+5
 return weigh(factorsVote)
}
function weigh(terms){
 const score=sum(Object.values(terms)),choice=score>1?0:score< -1?1:2
 const why=by(Object.entries(terms),a=>Math.abs(a[1])).filter(a=>Math.abs(a[1])>.1).slice(0,2).map(([k,v])=>k+(v<0?' (−)':' (+)')).join(' · ')
 return {score,choice,why:why||'Aucun intérêt décisif',terms}
}
const rebels=(p,b)=>p.coh<42&&b.kind!=='censure'?Math.floor(p.seats*.13):0
function division(s,b,vote=0,original=null){
 let totals=[0,0,0],ballots=[],reasons=[],splits=[]
 for(const p of s.parties){
   const u=utility(s,b,p.id),d=original?u.score-utility(s,original,p.id).score:0
   const c=p.id===s.me?vote:original?(d>.1?0:d<-.1?1:2):u.choice
   const split=c===0?rebels(p,b):0
   totals[c]+=p.seats-split;totals[2]+=split;ballots.push(c);splits.push(split)
   reasons.push(p.id===s.me?'Votre consigne':original?(d>0?'Le changement améliore le texte.':d<0?'Le changement dégrade le texte.':'Effet neutre pour le groupe.'):u.why)
 }
 const rule=original?'amendement':b.kind|| (policies[b.id].revision?'révision':'loi')
 return {...verdict(rule,...totals),ballots,reasons,rebels:splits}
}
function selectAgenda(s){
 const ready=s.queue.filter(b=>b.ready<=s.t&&!billIssue(s,b,true))
 const ranked=(gov,revision=false)=>by(ready.filter(b=>!!policies[b.id].revision===revision&&(revision||member(s,b.actor)===gov)),b=>{
   const p=s.parties[b.actor]
   return (s.t-b.t)*40+p.seats+(gov&&s.gov?.jobs[policies[b.id].port]===b.actor?18:0)
 })[0]
 return [s.budget,ranked(true),ranked(false),ranked(false,true),s.motion].filter(Boolean)
}
function court(s,b){
 if(b.kind||b.repeal)return ''
 if(billIssue(s,b,true))return 'La compétence ou l’autorisation financière fait défaut.'
 if(policies[b.id].risky&&b.scale===2&&!s.laws.some(l=>l.id==='controle'))return 'Contrôle indépendant obligatoire à cette échelle. Réduisez la portée ou adoptez le droit de contrôle.'
 return ''
}
function agenda(s){
 s.agenda=selectAgenda(s);s.queue=s.queue.filter(b=>!s.agenda.includes(b))
 s.phase='vote';s.amendment=null
 if(!s.agenda.length)finish(s)
}
function proposeAmendment(s,opts){
 const b=s.agenda[0]
 check(!b.kind&&!b.read&&!b.amended&&!b.repeal&&!s.amendment,'Amendement irrecevable.')
 const next={...b,...params(opts)};delete next.deal
 check(['scale','extra','fund','wait'].some(k=>next[k]!==b[k]),'Modifiez au moins un paramètre.')
 const reason=billIssue(s,next,true);check(!reason,reason)
 s.amendment=next
}
function params(b){return {scale:b.scale,fund:b.fund,wait:b.wait,extra:b.extra}}
function cast(s,vote){
 check(int(vote,0,2))
 const b=s.agenda[0],change=s.amendment
 const v=division(s,change||b,vote,change?b:null)
 saveVote(s,(change?'Amendement · ':b.read?'Nouvelle lecture · ':'')+billTitle(b),v,v.ballots,v.reasons,v.rebels)
 if(!change){
   s.votes[0].author=b.actor;s.votes[0].code=s.revision
   for(const p of s.parties){
     if(p.id===b.actor||p.seats===0)continue
     if(v.ballots[p.id]===0&&v.pass)memory(s,b.actor,p.id,1,'Coopération en séance')
     else if(v.ballots[p.id]===1&&b.kind==='budget'&&s.gov&&allies(s.gov).includes(p.id)&&b.frame===s.gov.frame){
       memory(s,b.actor,p.id,-10,'Budget commun refusé')
     }
   }
 }
 s.phase='résultat';s.message='';s.after='next'
 if(change){
   if(v.pass){delete change.deal;s.agenda[0]=change}
   s.agenda[0].amended=true;s.amendment=null;s.after='vote'
   s.message=v.pass?'La version amendée passe au vote final.':'La version initiale reste en discussion.'
   return
 }
 if(b.kind==='budget'){
   s.provisional=!v.pass
   if(v.pass){s.frame=b.frame;s.budgetYear=Math.floor(s.t/4);s.message='Crédits autorisés pour l’exercice en cours.'}
   else{s.message='Trois douzièmes des crédits précédents. Seuls les redéploiements sont permis jusqu’au prochain vote.';s.m.approval=limit(s.m.approval-4)}
   if(s.provisional)for(const a of s.queue.filter(a=>billIssue(s,a,true)))log(s,'Projet suspendu',billTitle(a)+' attend un budget complet.','loi')
 }else if(b.kind==='censure'){
   if(v.pass){install(s,b.o);s.message='La majorité de remplacement entre en fonction. Le calendrier électoral ne change pas.'}
   else s.message='Le gouvernement reste en place.'
 }else if(v.pass){
   if(s.president===s.me&&!b.read){s.after='signature';s.message='La présidence doit statuer.'}
   else if(court(s,b))s.message='Cour constitutionnelle · '+court(s,b)
   else if(!b.read&&utility(s,b,s.president).score< -6){b.read=true;s.after='vote';s.message='La présidence demande une seconde lecture.'}
   else{enact(s,b);s.message='Entrée en vigueur prévue au '+date(terms(s,b).start)+'.'}
 }else s.message='Le texte est écarté et ne produit aucun effet.'
}
function advanceVote(s){
 if(s.after==='next'){
   s.agenda.shift()
   while(s.agenda.length&&!s.agenda[0].kind&&billIssue(s,s.agenda[0],true)){
     log(s,'Texte retiré',billTitle(s.agenda[0])+' · '+billIssue(s,s.agenda[0],true),'vote');s.agenda.shift()
   }
 }
 if(!s.agenda.length)finish(s)
 else s.phase=s.after==='signature'?'signature':'vote'
}

const events=[]
function event(id,title,actor,text,a,fa,b,fb,gate='any',next='',delay=1){
 events.push({id,title,actor,text,actions:[[a,fa],[b,fb]],gate,next,delay})
}
event('panier','Le panier de la semaine','Union des salariés','À Grand-Val, les prix de première nécessité grignotent les salaires. Les syndicats veulent une réponse avant la fin du trimestre.','Réunir les partenaires',{calm:3,confidence:1},'Publier les marges des enseignes',{trust:1,calm:1},'prices','table')
event('table','Salaires sous tension','Confédération patronale','Les enseignes acceptent de discuter des bas salaires, mais refusent une hausse générale.','Négocier un calendrier',{wage:.6,price:.15},'Cibler les petites entreprises',{job:.4,calm:-1},'any','rue')
event('rue','L’appel à la mobilisation','Union des salariés','Les délégués consultent leur base. Le niveau de tension et les mesures déjà exécutées déterminent la mobilisation.','Ouvrir une médiation',{calm:4},'Garantir un droit de réponse',{trust:2},'any','bilanPrix')
event('bilanPrix','Le test du ticket de caisse','Observatoire des prix','Les associations comparent les derniers revenus réels des ménages modestes avec les prix observés.','Publier les écarts',{trust:1.6},'Accompagner les ménages',{calm:2},'any')
function risk(s,key){
 const m=s.m
 return ({housing:s.t%4===2&&m.housing<65?1.7:0,summer:s.t%4===2?2:0,school:s.t%4===2&&m.services<65?1.65:0,any:1,prices:Math.max(0,m.inflation-3),plant:Math.max(0,m.unemployment-6),care:Math.max(0,59-m.services)/5,energy:Math.max(0,60-m.energy)/5,probity:Math.max(.15,(85-m.institutions)/14),alliance:s.gov?.broken?5:0,
 flood:Math.max(.2,2-m.energy/40),strike:Math.max(0,m.tension-54)/4,debt:Math.max(0,debtPct(m)-90)/5,project:s.laws.some(l=>l.work<policies[l.id].lag)?3:0,innovation:m.skills/35,trade:m.confidence/45})[key]||0
}
function openCrisis(s){
 s.crisis=null
 const entry=s.follow.find(x=>x.t<=s.t)
 let pick
 if(entry){
   s.follow=s.follow.filter(x=>x!==entry)
   pick=events.find(e=>e.id===entry.id)
   if(pick?.id.startsWith('coal')&&(!s.gov||entry.since!==s.gov.since))pick=null
 }else if(s.t===s.start)pick=events.find(e=>e.id===['panier','coal1','invent'][s.scenario])
 else {
   const roots=events.filter(e=>!events.some(a=>a.next===e.id)&&s.t-(s.seen[e.id]??-20)>=9&&risk(s,e.gate))
   const total=sum(roots.map(e=>risk(s,e.gate)))
   if(random(s)<Math.min(.73,.09+total*.022)){
     let r=random(s)*total;pick=roots.find(e=>(r-=risk(s,e.gate))<0)
   }
 }
 if(!pick)return
 s.seen[pick.id]=s.t;s.crisis={id:pick.id,answer:null,extra:'',since:s.gov?.since??-1}
 crisisFacts(s,pick);storyStart(s,pick)
 log(s,pick.title,pick.text+' '+s.crisis.extra,'société')
}
function crisisFacts(s,e){
 const m=s.m,c=s.crisis
 if(e.id==='rue'){
   if(m.tension>57&&s.organisation>=2){s.organisation-=2;m.tension=limit(m.tension+3);c.extra='Les syndicats mobilisent leurs sections locales.'}
   else c.extra='Faute de soutien suffisant, le rassemblement est suspendu.'
 }
 if(e.id==='bilanPrix')c.extra='Revenu réel du dernier trimestre, ménages modestes · '+signed(m.variation[0])+' %.'
}
function respond(s,i,n){
 const c=s.crisis,e=events.find(x=>x.id===c?.id)
 check(e&&c.answer===null&&int(n,0,1),'Dossier déjà traité.')
 spend(s,i,1);c.answer=n
 c.advocacy=!member(s,i)
 if(!c.advocacy)storyResponse(s,c,i)
 let answer=e.actions[n]
 for(const [k,amount] of Object.entries(answer[1])){
   const v=c.advocacy?amount*.35:amount
   if(k==='confidence')s.m.confidence=limit(s.m.confidence+v)
   else s.shock[k]=(s.shock[k]||0)+v
 }
 log(s,tag(s,i)+' · '+e.title,(c.advocacy?'Proposition publique · ':'')+answer[0],'société')
}
function closeCrisis(s){
 const c=s.crisis,e=events.find(x=>x.id===c?.id)
 if(!e)return
 if(c.answer===null){
   const pm=s.gov?.pm
   if(pm!==undefined&&pm!==s.me&&s.parties[pm].ap){
     const x=s.parties[pm].x
     respond(s,pm,e.id.startsWith("coal")?0:(x[0]>0||s.m.institutions<50)?1:0)
   }else{s.shock.calm=(s.shock.calm||0)-1.5;log(s,e.title,'Sans réponse, la tension augmente.','société')}
 }
 if((c.answer===null||c.advocacy)&&/\d$/.test(c.id))s.track[c.id.slice(0,-1)]?.push(null)
 if(e.next)s.follow.push({id:e.next,t:s.t+e.delay,since:c.since})
 s.organisation=limit(s.organisation+.25,0,4)
}

// Cinq autres séquences. Une décision modifie les arbitrages et le résultat des étapes ultérieures.
event('forge1','Les fours de Bréval','Comité d’usine','Le groupe qui exploite les aciéries du Nord annonce la fermeture possible de deux lignes. Il reste trois mois pour trouver un repreneur.','Chercher un industriel',{confidence:2,calm:-1},'Réunir les salariés',{calm:2,confidence:-1},'plant','forge2')
event('forge2','Une commande en sursis','Acheteurs industriels','Une commande de matériel ferroviaire pourrait maintenir une ligne. Le client exige des délais courts.','Négocier un prix réduit',{trade:.5,price:-.2},'Négocier une reconversion',{skill:.85,calm:-.5},'any','forge3')
event('forge3','La clause de maintien','Syndicat des métallurgistes','Le repreneur accepte un engagement sur les postes à condition de renégocier les horaires.','Garantir les horaires',{calm:2,confidence:-1},'Garantir les postes',{job:.4,calm:-2},'any','forge4',2)
event('forge4','Le sort des aciéries','Chambre du Nord','Le comité d’usine présente son décompte des postes, après les discussions avec les acheteurs.','Organiser les mutations',{skill:.45},'Encadrer la sous-traitance',{trust:.54},'any')
event('soins1','La nuit sans lits','Collectif hospitalier','Les urgences des Hautes-Terres reportent des consultations. Les soignants demandent un arbitrage sur les gardes.','Ouvrir des lits temporaires',{service:.6,calm:-1},'Préserver les repos',{calm:1.6,service:-.5},'care','soins2')
event('soins2','La relève des gardes','Ordre des infirmiers','Des diplômés sont prêts à s’installer. Les communes réclament un engagement durable sur leurs horaires.','Mobiliser les logements vacants',{housing:-.3,job:.3},'Préférer les vacations',{service:.4,confidence:-1},'any','soins3')
event('soins3','Le choix des internes','Faculté de médecine','Une promotion entière doit choisir ses stages. La répartition conditionne les gardes de l’an prochain.','Réserver des places rurales',{skill:.4,calm:-1},'Préserver le libre choix',{freedom:.7},'any','soins4',2)
event('soins4','Les tableaux de garde','Collectif hospitalier','Les hôpitaux publient le nombre de permanences qu’ils peuvent assurer avec les effectifs disponibles.','Ouvrir les données',{trust:.63},'Coordonner les ambulances',{service:.41},'any')
event('gaz1','Incident sur le gazoduc','Office des importations','Un tronçon de la conduite du Lydor ferme pour inspection. Les industriels s’inquiètent du prochain contrat.','Réserver des volumes coûteux',{price:.42,power:1},'Limiter la consommation',{growth:-.3,calm:-1},'energy','gaz2')
event('gaz2','La facture du port','Armateurs d’Azurine','Les méthaniers proposent une livraison rapide à un tarif supérieur. Les usines préfèrent des prix stables.','Mutualiser les achats',{price:.25,trade:.3},'Échelonner les livraisons',{power:-.8,price:-.1},'any','gaz3')
event('gaz3','Deux routes pour l’hiver','Office de l’énergie','Le réseau peut accueillir de nouveaux fournisseurs. Les travaux imposeront des interruptions locales.','Diversifier les liaisons',{growth:-.28,confidence:2},'Prolonger le contrat',{price:.2,confidence:1},'any','gaz4',2)
event('gaz4','Remise en pression','Office de l’énergie','Le réseau est testé à pleine charge. Les chantiers achevés réduisent les besoins d’importation.','Protéger les ménages',{calm:1.64,prod:-.38},'Prioriser les usines',{prod:.49,calm:-1},'any')
event('droit1','Deux devis identiques','Association des contribuables','Deux fournisseurs ont livré des devis au centime près. Cette anomalie ne suffit pas à prouver une entente.','Demander les pièces',{trust:1,confidence:-1},'Auditionner les entreprises',{confidence:1,calm:-.5},'probity','droit2')
event('droit2','Le registre des marchés','Autorité de contrôle','Les pièces permettent de distinguer les liens capitalistiques d’une simple coïncidence.','Publier les liens vérifiés',{trust:1.5},'Protéger les témoins',{freedom:.82},'any','droit3')
event('droit3','La commission se réunit','Commission des marchés','Les rapporteurs demandent à entendre les acheteurs. Une commission formelle peut renforcer le contrôle.','Audition publique',{trust:1,confidence:-.5},'Saisine confidentielle',{freedom:.5,calm:.5},'any','droit4')
event('droit4','Clôture du dossier','Autorité de contrôle','La décision tient aux documents collectés et à la procédure suivie. Aucun ministre n’est mis en cause par défaut.','Réviser les formulaires',{trust:.55},'Former les acheteurs',{skill:.62},'any')
event('coal1','Le pacte se fissure','Chefs de groupe','Une échéance du pacte est dépassée. Les partenaires demandent une réunion avant de signer le prochain budget.','Reconnaître le retard',{trust:.6,confidence:-1},'Rappeler les contraintes',{confidence:1,calm:-1},'alliance','coal2')
event('coal2','L’ultimatum des partenaires','Présidence du cabinet','Les signataires veulent un calendrier crédible pour les engagements encore ouverts.','Négocier un délai',{trust:-.35},'Maintenir les échéances',{confidence:.7},'any','coal3')
event('coal3','La conférence du cabinet','Médiateurs de la majorité','Les députés exigent une concession publique ou un arbitrage du groupe majoritaire.','Donner la priorité aux alliés',{calm:1,confidence:-.6},'Défendre le chef du cabinet',{confidence:1.4},'any','coal4')
event('coal4','Le poids des signatures','Présidence de l’Assemblée','Les partenaires réexaminent leur soutien en fonction des engagements votés et de la confiance conservée.','Publier les désaccords',{trust:1.15,calm:-1},'Préparer une déclaration commune',{calm:1.55},'any')
// Douze dossiers indépendants
event('invent','Le brevet des Sources','Université du Val','Une batterie recyclable sort du laboratoire. Les industriels veulent réserver les premiers exemplaires.','Partager les brevets',{prod:.76,trade:.6},'Lancer un pilote local',{power:.93,skill:.43},'innovation')
event('crue','Les quais sous l’eau','Maires de la côte','Une crue coupe les dessertes de l’estuaire. Des ponts entretenus limiteraient les interruptions.','Dévier les marchandises',{growth:-.35,calm:1},'Réserver le port au fret',{trade:.3,calm:-2},'flood')
event('secheresse','Le partage du canal','Syndicat agricole','Le niveau des canaux des Plaines impose une restriction des prélèvements.','Donner priorité aux cultures',{price:-.15,power:-1.55},'Préserver les retenues',{price:.35,power:.4},'flood')
event('dock','Les grues à l’arrêt','Syndicat des dockers','Les équipes de nuit contestent les nouvelles cadences. Les conteneurs s’accumulent au large.','Suspendre les cadences',{calm:3,trade:-.82},'Ouvrir un autre terminal',{trade:.6,calm:-2.1},'strike')
event('chantier','Un devis à revoir','Association des bâtisseurs','Une équipe de chantier demande plus de temps pour modifier le tracé des travaux.','Revoir le tracé',{trust:.75,prod:-.43},'Réaffecter une équipe',{service:-.41,prod:.48},'project')
event('prime','Une prime de risque','Conseil du Trésor','Les prêteurs s’inquiètent de l’endettement et souhaitent une meilleure visibilité sur les dépenses.','Publier les hypothèses',{trust:1.25,confidence:-1},'Négocier les échéances',{confidence:1.2,calm:-1},'debt')
event('fret','Le détroit engorgé','Fédération du commerce','Les navires attendent plusieurs jours avant de décharger des composants électroniques.','Privilégier les composants',{prod:.57,price:.2},'Prioriser les denrées',{price:-.18,trade:-.6},'trade')
event('frontiere','Le différend douanier','Ambassade du Lydor','Un changement de nomenclature bloque les exportations de céréales.','Engager une médiation',{trade:.72,calm:-.6},'Demander un arbitrage',{trust:.8,trade:-.34},'trade')
event('bailleurs','Le bail de septembre','Association étudiante','Les studios de la capitale disparaissent du marché à l’approche de la rentrée.','Mobiliser les résidences',{housing:1.18,service:-.3},'Encadrer les garanties',{trust:.74,housing:-.15},'housing')
event('diplomes','Des chercheurs convoités','Académie des sciences','Des entreprises étrangères recrutent les jeunes diplômés du Val des Sources.','Encourager les échanges',{trade:.74,skill:-.41},'Créer des binômes locaux',{skill:.71,prod:.26},'innovation')
event('vacances','Un été sur la côte','Fédération touristique','Les réservations progressent mais les saisonniers ne trouvent plus de logements disponibles.','Réserver des chambres au personnel',{job:.49,housing:-.54},'Étaler la saison',{trade:.57,price:.12},'summer')
event('ecole','Une rentrée sans remplaçants','Collectif des parents','Les collèges ruraux peinent à remplacer les enseignants absents.','Mutualiser les cours',{service:.61,calm:-.9},'Maintenir les petites classes',{skill:.6,service:-.37},'school')

function storyStart(s,e){
 const id=e.id,c=s.crisis,m=s.m,track=s.track??={}
 const family=id.slice(0,-1)
 if(id.endsWith('1'))track[family]=[]
 const hist=track[family]||[],active=k=>s.laws.some(l=>l.id===k&&l.applied)
 if(id==='forge4'){
   const saved=hist[2]===1&&hist[0]===0||active('former')||active('usines')||m.skills>=55
   s.shock.unemployment=saved?-.26:.46;s.regional[1]+=saved?3:-4
   c.extra=saved?'Une ligne reprend et les embauches progressent dans le Nord.':'Les suppressions de postes pèsent sur le Nord.'
 }
 if(id==='soins4'){
   const staffed=active('hopital')||active('soins')||hist.filter(x=>x===0).length>=2
   s.shock.service=staffed?2:-2;s.regional[4]+=staffed?2:-3
   c.extra=staffed?'Des permanences supplémentaires deviennent possibles.':'Des gardes restent vacantes, la qualité du service recule.'
 }
 if(id==='gaz4'){
   const good=hist[2]===0||active('diversifier')||active('reseau')||m.energy>60
   s.shock.power=good?3:-2;s.shock.price=good?-.24:.43
   c.extra=good?'Plus de capacité disponible, moins de pression sur les prix.':'Le fournisseur historique impose ses nouveaux tarifs.'
 }
 if(id==='droit1')s.evidence=random(s)>.49
 if(id==='droit2')c.extra=s.evidence?'Une société mère commune apparaît dans les deux dossiers.':'Les pièces ne font apparaître aucun lien capitalistique.'
 if(id==='droit4'){
   const done=hist.includes(0)||active('publicite')||active('controle')
   c.extra=!s.evidence?'Dossier classé faute d’éléments probants.':done?'Un lien non déclaré justifie la suspension du marché et sa transmission au parquet.':'Le lien relevé reste sans suite faute de contrôle documenté.'
   s.shock.trust=done?2:s.evidence?-3:0
 }
 if(id.startsWith('coal')&&s.gov)c.extra=s.gov.broken+' engagement(s) en retard. '+seats(s,allies(s.gov))+' soutiens déclarés.'
 if(id==='crue'&&!active('routes'))s.shock.trade=-1.1
 if(id==='secheresse'&&!active('recoltes'))s.shock.price=.3
}
function storyResponse(s,c,i){
 const id=c.id,g=s.gov
 if(/\d$/.test(id))s.track[id.slice(0,-1)]?.push(c.answer)
 if(!g||!id.startsWith('coal')||c.since!==g.since||!allies(g).includes(i))return
 const gain=c.answer===0?g.method?7:4:-3
 for(const x of allies(g))memory(s,x,g.pm,gain,'Arbitrage de coalition')
 if(id==='coal2'&&c.answer===0){
   const q=g.pledges.find(c=>c.status==='rompu')
   if(q){q.status='ouvert';q.due=s.t+3;g.broken--;log(s,'Accord renégocié',policies[q.id].title+' · nouvelle échéance au '+date(q.due),'accord')}
 }
 if(id==='coal3'&&c.answer===0)g.grace=s.t+2
}

function spend(s,i,ap,cost=0){
 const p=s.parties[i]
 check(p&&p.ap>=ap&&ap>=0,'Points d’action insuffisants.')
 check(cost>=0&&p.money>=cost&&p.spent+cost<=6,'Trésorerie ou plafond de campagne insuffisant.')
 p.ap-=ap;p.money=round(p.money-cost);p.spent=round(p.spent+cost)
}
const grants=p=>.35+p.seats*.028+p.coh*.005
function campaign(s,i,j){
 check(ids.includes(j));const p=s.parties[i]
 spend(s,i,1,1.8)
 p.local[j]+=10/(1+p.local[j]/10);p.drive+=1.2/(1+Math.max(0,p.drive)/5)
 log(s,'Réunion de '+p.tag,regions[j][0]+' · une campagne de terrain à 1,8 M C.','parti')
}
function gather(s,i){
 spend(s,i,1);const p=s.parties[i]
 p.coh=limit(p.coh+8);p.rupture*=.66
}
function mediate(s,i,j){
 check(ids.includes(j)&&i!==j);spend(s,i,1)
 memory(s,j,i,Math.max(1,Math.round((85-s.parties[j].trust[i])/6)),'Médiation')
 memory(s,i,j,3,'Médiation')
 log(s,'Médiation',tag(s,i)+' et '+tag(s,j)+' rouvrent le dialogue.','accord')
}
function prepare(s){
 for(const p of s.parties){
   const i=p.id
   if(p.controller==='human')continue
   p.plan=p.coh<53?'Resserrer les rangs':s.leg-s.t<=3||s.pres-s.t<=2?'Préparer le scrutin':s.m.tension>64?'Négocier la sortie de crise':member(s,i)?'Appliquer le programme':'Défendre sa base'
 }
}
function aiDraft(s,i){
 const p=s.parties[i],gov=member(s,i)
 if(s.queue.some(x=>x.actor===i)||!p.seats||!p.ap)return
 const pool=Object.values(policies).filter(l=>!s.laws.some(b=>b.id===l.id)&&!s.queue.some(b=>b.id===l.id))
 const options=[]
 for(const l of pool){
   const due=s.gov?.pledges.some(c=>c.id===l.id&&c.status!=='tenu')
   if(!p.goals.includes(l.area)&&!(gov&&due)&&!(l.emergency&&s.m.inflation>5))continue
   const scale=p.traits[2]>=7||debtPct(s.m)>94?0:1
   const funding=l.cost>0?s.provisional||!s.gov?2:p.x[0]<0?1:debtPct(s.m)>84?2:0:0
   const b=draft(l.id,i,{scale,fund:funding})
   if(billIssue(s,b))continue
   const u=utility(s,b,i).score
   const vote=ids.filter(j=>j!==s.me&&utility(s,b,j).choice===0)
   const viable=seats(s,vote)+s.parties[s.me].seats*.45>=50
   const score=u+(gov&&due?13:0)+(gov&&s.gov.jobs[l.port]===i?4:0)+(viable?3:-3)+noise(s,'ai')*[4,1.7,.7][s.diff]+(l.emergency&&s.m.inflation>4?2:0)
   if(u>=3)options.push({b,score})
 }
 const best=by(options,a=>a.score)[0]
 if(!best)return
 const b=best.b
 // Un autre groupe peut obtenir une correction de financement avant le dépôt.
 const variants=[b,...[0,1,2].filter(f=>f!==b.fund).map(fund=>({...b,fund})).filter(v=>!billIssue(s,v)&&utility(s,v,i).score>3)]
 const support=v=>sum(ids.filter(j=>j!==s.me&&utility(s,v,j).choice===0).map(j=>s.parties[j].seats))
 const mod=by(variants,support)[0]
 if(mod!==b&&support(mod)>support(b)){
   const turn=ids.find(j=>j!==s.me&&utility(s,mod,j).choice===0&&utility(s,b,j).choice!==0)
   if(turn!==undefined)log(s,'Concession à '+tag(s,turn),tag(s,i)+' révise le financement de « '+policies[b.id].title+' ».','accord')
 }
 fileBill(s,mod)
}
function bots(s){
 const order=by(s.parties.filter(p=>p.controller==='bot').map(p=>p.id),i=>s.parties[i].wait*30+s.parties[i].seats)
 const g=s.gov
 if(g&&(Math.floor(s.t/4)>s.budgetYear||s.provisional)&&!s.budget)s.budget={kind:'budget',frame:g.frame,actor:g.pm}
 for(const i of order){
   const p=s.parties[i]
   if(p.coh<56&&p.ap)gather(s,i)
   if(p.ap&&p.money>=1.8&&p.spent<=4.2&&(s.leg-s.t<=4||s.pres-s.t<=3||random(s,'ai')<.32)){
     const j=by(ids,k=>s.poll.regional[k][i]-p.local[k]+(regions[k][3]===i?5:0))[0]
     campaign(s,i,j)
   }
   if(s.t%4===0&&p.ap&&!member(s,i)&&g&&p.trust[g.pm]<55&&p.seats>=10)inspect(s,i)
   const slot=s.queue.filter(b=>member(s,b.actor)===member(s,i)).length
   if(slot<(member(s,i)?1:2)&&p.ap&&(g||s.m.inflation>=4)&&(s.t>s.start||!member(s,s.me)&&member(s,i)||member(s,s.me)&&!member(s,i))){
     aiDraft(s,i)
   }
   if(p.ap&&member(s,i)&&i!==g.pm&&p.trust[g.pm]<50)mediate(s,i,g.pm)
   if(p.ap&&p.coh<70)gather(s,i)
   if(s.queue.some(x=>x.actor===i))p.wait=0;else p.wait++
 }
 if(g&&g.broken>=2&&(g.grace??-1)<s.t&&!s.motion){
   const a=order.find(i=>!member(s,i)&&s.parties[i].ap>0&&s.parties[i].seats)
   if(a!==undefined){
     const o=combinations(s,[a],[g.pm,s.me],a)[0]
     if(o&&endorsement(s,o).ok){spend(s,a,1);s.motion={kind:'censure',actor:a,o};log(s,'Motion de censure',tag(s,a)+' propose une nouvelle majorité.','vote')}
   }
 }
}
function inspect(s,i){
 const p=s.parties[i]
 check(p.seats>=(s.laws.some(l=>l.id==='controle')?5:10),'Il faut 10 sièges, ou 5 avec le droit de contrôle renforcé.')
 check(!p.checked,'Commission déjà réunie ce trimestre.')
 spend(s,i,1);p.checked=true
 const finding=s.accounts.at(-1)?.lines.find(l=>l.net-l.forecast>.1)
 const issue=finding?'Surcoût constaté pour « '+policies[finding.id].title+' ».':s.gov?.broken?'Une échéance de la coalition a été dépassée.':'Aucun dépassement significatif établi.'
 s.m.institutions=limit(s.m.institutions+.7)
 p.cred=limit(p.cred+(finding||s.gov?.broken?2:.5))
 log(s,'Commission de '+p.tag,issue,'parti')
}
function partyUpdate(s){
 const g=s.gov
 if(g){
   for(const c of g.pledges)if(c.status==='ouvert'&&c.due<=s.t)breakDeal(s,c)
   for(const i of allies(g)){
     const p=s.parties[i]
     if(i!==g.pm&&i!==s.me&&g.broken>=2&&(g.grace??-1)<s.t&&p.trust[g.pm]+p.traits[4]*2+s.m.approval*.18+g.jobs.filter(j=>j===i).length*3<47){
       withdraw(s,i);break
     }
   }
 }
 for(const p of s.parties){
   p.money=round(p.money+grants(p));p.local=p.local.map(x=>x*.81);p.drive*=.8;p.record=p.record.map(x=>x*.82)
   const accountable=member(s,p.id);p.tenure=accountable?p.tenure+1:Math.max(0,p.tenure-3)
   const visibility=accountable?s.gov.jobs.filter(j=>j===p.id).length:0
   p.pop=limit(p.pop+(50-p.pop)*.115+(accountable?(s.m.approval-50)*.048:.08)+visibility*.28+noise(s,'ai')*.85,14,92)
   p.cred=limit(p.cred+(55-p.cred)*.045,15,93)
   p.coh=limit(p.coh+(73-p.coh)*.073-p.rupture*2.35+(p.pop-53)*.065+(accountable?visibility*.45-s.gov.broken:0),12,96)
   p.rupture*=.88
   p.trust=p.trust.map((x,j)=>j===p.id?100:x+(50-x)*.045)
   if(p.controller==='bot'&&s.leg-s.t===4&&!p.promises.length){
     p.promises=p.goals.map(a=>Object.values(policies).find(b=>b.area===a)).filter(Boolean).map(b=>({id:b.id,done:false}))
   }
   if(p.controller==='bot'&&s.leg-s.t===3&&p.ap&&s.poll.pct[p.id]<p.seats-2){
     const axis=p.x.findIndex((x,k)=>Math.abs(x)>=1&&k!==4)
     if(axis>=0){
       spend(s,p.id,1)
       const old=p.x[axis];p.x[axis]=limit(old+(accountable?-1:1)*Math.sign(old),-2,2)
       if(old!==p.x[axis]){p.coh-=2;p.rupture+=.4;log(s,'Congrès de '+p.tag,'Nouvelle ligne sur l’axe '+axes[axis].join(' / ')+'.','parti')}
     }
   }
 }
}

function log(s,title,body,type='pays'){
 s.news.unshift({title,body,t:s.t,type});s.news.length=Math.min(180,s.news.length)
}
const defaults={mode:2,me:0,scenario:0,diff:1,personal:0,seed:1234}
function create(settings={}){
 const c=clone({...defaults,...settings})
 const {me,mode,scenario,diff,seed}=c,sc=scenarios[scenario]
 check(ids.includes(me)&&int(mode,0,3)&&int(scenario,0,2)&&int(diff,0,2)&&int(seed,1,4294967295)&&int(c.personal,0,3),'Configuration invalide.')
 check(mode!==0||scenario===0&&me===0,'L’initiation utilise le Bloc citoyen.')
 const t=mode===1||scenario===1?10:0
 const s={config:c,me,mode,scenario,diff,start:t,t,initial:sc[2],leg:16,pres:t+(mode===1?10:sc[8]),president:3,
   rng:{world:seed,ai:seed^0x54357,poll:seed^0x51abb,election:seed^0x65655},revision:0,phase:'action',commands:[],
   parties:profiles.map((p,i)=>({...clone(p),controller:me===i?'human':'bot',seats:sc[2][i],ap:3,money:5+sc[2][i]*.23,spent:0,pop:50,cred:55,coh:76,rupture:0,
     mem:[],trust:profiles.map(q=>p.id===q.id?100:limit(68-distance(p.x,q.x)*10)),local:ids.map(()=>0),record:ids.map(()=>0),drive:0,tenure:0,passed:0,wait:0,promises:[]})),
   m:economy(scenario,diff),regional:ids.map(()=>0),climate:axes.map(()=>0),gov:null,failures:0,lastDissolve:-10,dissolved:false,budgetYear:t?2:-1,frame:0,provisional:false,
   accounts:[],laws:[],pending:[],queue:[],news:[],votes:[],archive:[],history:[],seen:{},follow:[],organisation:3,learn:mode===0?1:0}
 const p=s.parties[me]
 if(c.custom){
   const {name,tag,color,leader,goals,x}=c.custom
   check([name,tag,leader].every(y=>typeof y==='string'&&y.trim().length>0&&y.length<=35)&&tag.length<=5&&!profiles.some(a=>a.id!==me&&a.tag===tag)&&/^#[0-9a-f]{6}$/i.test(color),'Nom, sigle unique et dirigeant requis.')
   check(goals.length===3&&unique(goals)&&goals.every(g=>int(g,0,11))&&x.length===5&&x.every(a=>int(a,-2,2)),'Trois priorités distinctes requises.')
   p.rupture=distance(x,p.x)+goals.filter(g=>!p.goals.includes(g)).length*.35
   Object.assign(p,{name,tag,color,leader,goals:[...goals],x:[...x]})
 }
 if(scenario===2){
   s.laws=[{...draft('isoler',2),age:1,work:1,dur:6,start:t-1,paid:1,delay:0}]
   s.regional[5]=4;s.parties[2].trust[3]=72
 }
 if(t){
   const o=offer(s,0,[0,2,3])
   o.program=['hopital','rail','former'];install(s,o)
   s.gov.since=0;if(scenario===1)s.gov.grace=t+1
   if(scenario===1){
     s.gov.pledges[0].due=t-2;s.gov.pledges[1].due=t-1
     for(const q of s.gov.pledges.slice(0,2))breakDeal(s,q)
     s.regional[4]=-8;s.m.services=41
     log(s,'Accord fragilisé','Le cabinet sortant doit encore livrer le rail et les équipes hospitalières.','accord')
   }
 }
 log(s,'Ouverture de la session',sc[1])
 s.origin=clone(s.m);s.initialSeats=p.seats
 open(s)
 return s
}
function open(s){
 s.shock={};s.budget=null;s.motion=null;s.round=0;s.phase='action';s.locked=false
 for(const p of s.parties){p.ap=3;p.spent=0;p.checked=false;p.debated=false;p.censure=false}
 s.forecast=forecast(s);s.plan=s.forecast.deficit
 opinions(s);s.poll=ballot(s);s.poll.seats=dhondt(s.poll.votes)
 s.history.push({t:s.t,pct:s.poll.pct,gap:s.m.inflation,u:s.m.unemployment,debt:debtPct(s.m),approval:s.m.approval})
 if(s.history.length>40)s.history.shift()
 if(!s.gov&&!s.dissolved){consultations(s)}
 openCrisis(s);prepare(s)
}
function finish(s){
 const rec=settle(s)
 partyUpdate(s);updateClimate(s);opinions(s)
 const m=s.m,d=s.last.old
 s.summary=[(m.inflation<d.inflation?'Ralentissement des prix':'Pression sur les prix')+' · '+fmt(m.inflation)+' % sur un an ('+signed(m.inflation-d.inflation)+' pt).',
   (m.unemployment<d.unemployment?'Reprise des embauches':'Marché du travail')+' · '+fmt(m.unemployment)+' % de chômage.',
   (rec.deficit>=0?'Déficit':'Excédent')+' de '+fmt(Math.abs(rec.deficit),2)+' Md C. Dette à '+fmt(debtPct(m))+' % du PIB.',
   ...rec.notes.slice(0,2)]
 const important=s.votes.find(v=>v.t===s.t&&v.pass&&!v.title.startsWith('Budget'))
 if(important&&s.summary.length<5)s.summary.push(important.title+' · adopté avec '+important.yes+' voix.')
 log(s,'Bilan du '+date(s.t),s.summary.slice(0,3).join(' '),'pays')
 if(s.t+1===s.pres)presidential(s)
 else afterPresident(s)
}
function afterPresident(s){
 if(s.t+1===s.leg){
   for(const p of s.parties)for(const g of p.promises)if(!g.done)p.cred=limit(p.cred-3)
   legislative(s)
   s.archive.unshift({t:s.t,seats:s.result.seats,gdp:s.m.gdp,debt:s.m.debt});s.archive.length=Math.min(24,s.archive.length)
 }else s.phase='rapport'
}
function nextQuarter(s){
 if(s.phase==='bilan'){
   s.mode=3;s.gov=null;s.failures=0;s.consultStart=null;s.initialSeats=s.parties[s.me].seats;s.origin=clone(s.m)
   for(const p of s.parties){p.promises=[];p.passed=0;p.wins=[]}
 }
 s.t++;open(s)
}
function personal(s){const p=s.parties[s.me];return [null,s.gov?.pm===s.me,s.president===s.me,p.passed>=2][s.config.personal]}
function consultCommand(s,type,d){
 const i=s.me
 if(type==='editOffer'||type==='negotiate'){
   validateOffer(s,d);check(d.pm===i&&s.round<3,'Trois offres au maximum.')
   s.offer=clone(d);s.drafted=false
   if(type==='negotiate'){
     if(!s.round)spend(s,i,1)
     s.round++;s.drafted=true
     s.draftOffer=counter(s,d)
     log(s,'Offre de '+tag(s,i),allies(d).map(j=>tag(s,j)).join(' · ')+' · '+endorsement(s,d).n+' voix favorables.','accord')
     if(s.learn)s.learn=5
   }
 }else if(type==='invest'){
   const o=d===1?s.invite:d===2?s.rival:s.offer
   check(o&&(d===1||d===2||d===0&&s.drafted),'Adressez une offre avant l’investiture.')
   invest(s,o)
   if(s.phase==='action'&&s.learn)s.learn=3
 }else if(type==='oppose'){
   if(s.rival&&endorsement(s,s.rival).ok)invest(s,s.rival)
   else {
     const team=by(ids.filter(x=>x!==s.me&&s.parties[x].seats>0),j=>s.parties[j].seats)
     if(team.length){
       const o=offer(s,team[0],[team[0]])
       if(endorsement(s,o).ok)invest(s,o)
     }
     s.phase='action'
   }
   s.learn=0
 }else if(type==='delay'){
   s.phase='action';s.learn=0
   log(s,'Consultations suspendues','Les affaires courantes restent en place.','accord')
 }else check(false)
}
function actions(s,type,d){
 const i=s.me,p=s.parties[i],g=s.gov
 if(type==='critique'){
   const v=s.votes.find(v=>v.code===d&&v.pass&&v.author!==i&&s.t-v.t<=4)
   check(v&&!p.attacks?.includes(d),'Sélectionnez un vote récent encore inédit en campagne.')
   spend(s,i,1,.65)
   const contested=v.no+v.abstain>=30||s.m.approval<42
   p.drive+=contested?3:-1;p.cred=limit(p.cred+(contested?1:-2))
   ;(p.attacks??=[]).push(d);p.attacks=p.attacks.slice(-20)
   memory(s,v.author,i,-6,'Attaque publique')
   log(s,'Critique de '+p.tag,v.title+' · '+(contested?'La contestation trouve un écho.':'Le large consensus affaiblit la critique.'),'parti')
 }else if(type==='bill'){
   const b=draft(d.id,i,{...params(d),repeal:d.repeal})
   fileBill(s,b);if(s.learn)s.learn=6
 }else if(type==='withdrawBill'){
   check(s.queue.some(b=>b.actor===i&&b.id===d));s.queue=s.queue.filter(b=>b.actor!==i||b.id!==d)
 }else if(type==='campaign')campaign(s,i,d)
 else if(type==='rally')gather(s,i)
 else if(type==='inspect')inspect(s,i)
 else if(type==='mediate')mediate(s,i,d)
 else if(type==='answer')respond(s,i,d)
 else if(type==='debate'){
   check(!p.debated&&int(d,0,2));spend(s,i,1,.8);p.debated=true
   const boost=[s.m.growth>1&&s.m.approval>=45,s.m.inflation>4||s.gov?.broken,s.m.tension>=48][d]
   p.pop=limit(p.pop+(boost?3:-2));p.drive+=boost?3:-1
   log(s,'Débat · '+p.tag,boost?'Le diagnostic convainc le public.':'Les chiffres contredisent la prise de position.','parti')
 }else if(type==='programme'){
   check(!p.promises.length&&Array.isArray(d)&&d.length===3&&unique(d)&&d.every(id=>typeof id==='string'&&Object.hasOwn(policies,id)),'Trois engagements distincts requis.')
   spend(s,i,1);p.promises=d.map(id=>({id,done:false}));p.drive+=3
   log(s,'Programme de '+p.tag,d.map(id=>policies[id].title).join(' · '),'parti')
 }else if(type==='congress'){
   check(d.length===5&&d.every(x=>int(x,-2,2))&&!same(d,p.x),'Aucun changement de position.')
   spend(s,i,1)
   const shift=distance(p.x,d)
   p.cred=limit(p.cred-5*shift);p.rupture+=shift;p.x=[...d]
   log(s,'Congrès de '+p.tag,'Changement de ligne. Crédibilité '+signed(-5*shift)+' points.','parti')
 }else if(type==='budget'){
   check(g&&g.pm===i&&int(d,0,2)&&(s.provisional||s.budgetYear<Math.floor(s.t/4)),'Le chef du gouvernement propose le budget à l’ouverture de l’exercice.')
   s.budget={kind:'budget',frame:d,actor:i}
 }else if(type==='motion'){
   check(g&&!inPower(s)&&!p.censure&&!s.motion&&p.seats>0,'Une seule motion par trimestre dans l’opposition.')
   validateOffer(s,d);check(d.pm!==g.pm&&allies(d).includes(i)&&endorsement(s,d).ok,'Désignez un remplaçant avec l’accord de chaque partenaire.')
   spend(s,i,1);p.censure=true;s.motion={actor:i,kind:'censure',o:clone(d)}
 }else if(type==='leave'){
   check(g&&allies(g).includes(i));withdraw(s,i);s.budget=null
 }else if(type==='dissolve'){
   check(s.president===i);dissolve(s)
 }else if(type==='pact'){
   const b=s.queue.find(b=>b.actor===i&&b.id===d.id)
   check(b&&ids.includes(d.i)&&i!==d.i&&!b.deal?.includes(d.i))
   const u=utility(s,b,d.i)
   check(u.score>=-3&&s.parties[d.i].trust[i]>=44,'Le partenaire demande une modification du texte.')
   spend(s,i,1);(b.deal??=[]).push(d.i);memory(s,d.i,i,2,'Soutien ponctuel')
   log(s,'Accord de vote',tag(s,d.i)+' soutient '+billTitle(b)+' dans sa rédaction actuelle.','accord')
 }else if(type==='end'){
   if(!s.gov)s.provisional=true
   closeCrisis(s);bots(s);agenda(s)
 }else check(false)
}
function execute(s,c){
 check(c.actor===s.me&&c.phase===s.phase&&c.revision===s.revision&&c.id===s.config.seed+'-'+s.revision,'Ordre périmé, répété ou envoyé par un autre groupe.')
 const {type,data:d}=c
 if(type==='skip'&&s.learn)s.learn=0
 else if(s.phase==='formation')consultCommand(s,type,d)
 else if(s.phase==='action')actions(s,type,d)
 else if(s.phase==='vote'&&type==='amend')proposeAmendment(s,d)
 else if(s.phase==='vote'&&type==='cast')cast(s,d)
 else if(s.phase==='résultat'&&type==='next')advanceVote(s)
 else if(s.phase==='signature'&&type==='sign'){
   check(int(d,0,2)&&s.president===s.me)
   const b=s.agenda[0];s.after='next'
   if(d===1){check(!b.read);b.read=true;s.after='vote'}
   else if(court(s,b))log(s,'Censure de la Cour',court(s,b),'vote')
   else{enact(s,b);if(d===2)log(s,'Décision de la Cour','Compétence, procédure et garanties conformes.','vote')}
   advanceVote(s)
 }else if(s.phase==='duel'&&type==='signal'){
   const a=s.race;check(d===-1||a.duo.includes(d)&&!a.duo.includes(s.me))
   if(!a.duo.includes(s.me))a.signals[s.me]=d
   a.final=ballot(s,'pres',a.duo,a.signals);electPresident(s,by(a.duo,j=>a.final.votes[j])[0])
 }else if(s.phase==='présidence'&&type==='next')afterPresident(s)
 else if(['rapport','bilan'].includes(s.phase)&&type==='next'){s.learn=0;nextQuarter(s)}
 else check(false,'Cette procédure est fermée.')
 s.revision++;s.commands.push(c)
}
function command(s,type,data=null){return {type,data,actor:s.me,phase:s.phase,revision:s.revision,id:s.config.seed+'-'+s.revision}}
function reduce(s,c){
 // La copie ne devient l’état de référence qu’après exécution et contrôle.
 const next=clone({...s,commands:[]});next.commands=s.commands.slice()
 execute(next,clone(c));invariant(next);return next
}
function invariant(s){
 check(sum(s.parties.map(p=>p.seats))===100&&s.parties.every(p=>int(p.seats,0,100)&&int(p.ap,0,3)&&p.money>=0&&p.spent<=6),'Ressources incohérentes.')
 check(Object.values(s.m).every(v=>Array.isArray(v)?v.flat().every(Number.isFinite):Number.isFinite(v))&&s.m.debt>=0&&s.m.gdp>0,'Comptes incohérents.')
 const a=s.accounts.at(-1)
 if(a)check(Math.abs(a.start+a.total-a.revenue-a.end)<1e-6&&Math.abs(a.end-s.m.debt)<1e-6,'Écart comptable.')
 check(unique(s.laws.map(b=>b.id))&&unique(s.pending.map(b=>b.id)))
}
const version=2
function pack(s){return {game:'République',version,config:s.config,commands:s.commands}}
function unpack(data){
 const x=typeof data==='string'?JSON.parse(data):data
 check(x?.game==='République'&&x.version===version,'Format ou version incompatible. La partie en cours est préservée.')
 check(Array.isArray(x.commands)&&x.commands.length<=40000&&x.config,'Historique invalide ou trop long.')
 check(Object.keys(defaults).every(k=>Object.hasOwn(x.config,k)),'Configuration incomplète.')
 const s=create(x.config)
 for(const c of x.commands){execute(s,c);invariant(s)}
 return s
}

return { unpack, pack, date, debtPct, policies, regions, profiles, groups, areas, scenarios, events, axes, ministries, frames };
})();
