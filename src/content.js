const policies={}
function policy(id,area,title,desc,cost,lag,life,focus,axis,side,fx,opts={}){
 check(!Object.hasOwn(policies,id),'Identifiant dupliqué')
 const defaultZones=opts.zones||(opts.region!==undefined?[opts.region]:[0,1,2,3,4,5])
 policies[id]={
  id,area,title,desc,cost,lag,life,focus,axis,side,fx,
  admin:lag>1?2:1,
  port:[2,1,2,2,3,3,3,3,3,4,4,1,4][area],
  zones:defaultZones,
  tags:[],
  competence:'nationale',
  ...opts
 }
}
// Coût en Md C par an sauf once. lag = durée de réalisation financée. life = durée totale, 0 pour une loi pérenne.
// --- 48 politiques historiques conservées ---
policy('aide',0,'Chèque pouvoir d’achat','Verser une aide unique aux ménages les plus exposés à la hausse du panier courant.',2.4,0,1,0,0,-1,{aid:1},{once:true,emergency:true,conflict:'universel',tags:['pouvoir achat','redistribution','inflation','prix','menages','aide','urgence','cheque']})
policy('tva',1,'TVA sur les essentiels','Abaisser la TVA alimentaire de deux points. Les distributeurs ne répercutent qu’une partie de la baisse.',4,0,4,1,0,1,{price:-.8,aid:.28},{tax:true,emergency:true,tags:['pouvoir achat','prix','alimentation','taxe','impot','courses','inflation','urgence']})
policy('salaires',0,'Pacte salarial','Réunir employeurs et syndicats pour relever les bas salaires. Les inactifs restent à l’écart.',.6,0,4,0,0,-1,{wage:1},{emergency:true,tags:['pouvoir achat','redistribution','smic','travail','syndicats','remuneration','bas salaires']})
policy('isoler',6,'Rénovation thermique','Isoler le parc ancien et réduire la dépendance au gaz des ménages.',4,3,6,0,2,-1,{power:5,housing:2},{zones:[0,1,4],tags:['ecologie','climat','logement','gaz','chauffage','energie','isolation','transition','factures']})
policy('hopital',3,'Équipes hospitalières','Créer des postes stables aux urgences après une campagne de recrutement.',3,2,0,3,0,-1,{service:1.55,job:.32},{zones:[0,1,4],tags:['hopital','sante','soignants','medecins','urgences','infirmiers','services publics','recrutement']})
policy('former',2,'Reconversion industrielle','Former les demandeurs d’emploi du Nord aux métiers techniques.',2.6,2,5,5,0,-1,{skill:1.9,job:.48},{region:1,zones:[1],tags:['emploi','chomage','formation','breval','acieries','nord','industrie','usine','reconversion']})
policy('rail',7,'Trains du quotidien','Doubler les dessertes de banlieue et relier les bassins d’emploi.',5,5,8,1,2,-1,{prod:2.1,job:.58,power:1},{zones:[0,1,3],tags:['ecologie','transports','ferroviaire','trains','breval','acieries','climat','mobilite','chantier']})
policy('niches',1,'Plafond des niches fiscales','Limiter les déductions des hauts revenus pour dégager des recettes.',-4,0,0,0,0,-1,{trust:.24},{tax:true,tags:['redistribution','fiscalite','impots','recettes','dette','riches','justice fiscale','budget']})
policy('pme',8,'Crédit aux PME','Garantir de nouveaux crédits aux petites entreprises des territoires industriels.',2,1,4,2,0,1,{prod:.65,job:.43},{zones:[1,3,5],tags:['entreprises','industrie','emploi','artisans','credit','investissement','economie']})
policy('controle',10,'Droit de contrôle renforcé','Inscrire dans la Constitution le contrôle des marchés par les commissions parlementaires.',.35,0,0,4,4,-1,{trust:.8},{revision:true,tags:['constitution','institutions','parlement','probité','transparence','controle','democratie']})

policy('universel',0,'Dividende de crise','Verser la même somme à chaque résident, indépendamment de son revenu.',5.8,0,1,1,0,-1,{aid:1,calm:2},{once:true,emergency:true,all:true,conflict:'aide',tags:['redistribution','pouvoir achat','universel','inflation','aide','urgence']})
policy('social',0,'Tarif social de l’énergie','Réduire les factures des ménages modestes, au risque de ralentir les économies d’énergie.',2.8,0,3,0,2,1,{aid:.82,power:-.65,calm:.55},{emergency:true,tags:['redistribution','energie','gaz','electricite','factures','pouvoir achat','bouclier','urgence']})
policy('societes',1,'Allègement des bénéfices réinvestis','Accorder une déduction sur les investissements productifs vérifiés. Les sociétés déficitaires ne peuvent en profiter.',3.1,1,6,2,0,1,{prod:.82,job:.12},{tax:true,tags:['entreprises','fiscalite','impots','investissement','industrie','competitivite']})
policy('fraude',1,'Brigades de recouvrement','Recruter des contrôleurs et recouper les déclarations. Les montants recouvrés restent incertains.',1.35,2,8,1,4,-1,{audit:.67,trust:.38},{tags:['fiscalite','fraude','impots','recettes','budget','probite','controle']})
policy('embauche',2,'Prime au premier emploi','Subventionner les contrats longs des jeunes entrants pendant un an.',2.3,1,4,4,0,1,{job:.75,skill:.35},{region:5,zones:[5,0],tags:['emploi','jeunes','chomage','entreprises','contrats','insertion']})
policy('chomage',2,'Allocation de transition','Maintenir une partie du salaire en recherche d’emploi. Les retours au travail peuvent être retardés.',2.1,0,5,5,0,-1,{aid:.92,job:-.12,calm:.48},{tags:['redistribution','chomage','emploi','indemnisation','protection sociale','salaires']})
policy('temps',2,'Temps partagé dans les PME','Mutualiser les contrats des saisonniers pour maintenir des postes hors saison.',.85,1,5,0,0,1,{job:.41,prod:.24},{region:2,zones:[2,3],tags:['emploi','saisonniers','tourisme','azurine','pme','contrats']})
policy('soins',3,'Cabinets itinérants','Financer des tournées médicales dans les Hautes-Terres avec des équipes détachées.',1.45,1,6,3,0,-1,{service:.88,calm:.27},{region:4,zones:[4,3],competence:'mixte',tags:['hopital','sante','medecins','desert medical','rural','hautes-terres','soins','communes']})
policy('prevention',3,'Dépistage précoce','Former les soignants au dépistage avant que les pathologies ne saturent les services.',1.25,3,9,1,0,-1,{service:1.04,skill:.39},{region:0,zones:[0,4],tags:['hopital','sante','prevention','soignants','medecins','services publics']})
policy('domicile',3,'Maintien à domicile','Rembourser les heures d’aide à domicile et former des auxiliaires.',2.35,1,8,3,0,-1,{service:.45,job:.31,aid:.35},{zones:[4,3,0],competence:'mixte',tags:['hopital','sante','retraites','autonomie','dependance','redistribution','soins','emploi']})
policy('classes',4,'Classes moins chargées','Créer des postes dans les écoles urbaines et ouvrir des salles supplémentaires.',3.45,3,0,4,0,-1,{skill:.93,service:.66},{region:0,zones:[0,1],tags:['education','ecole','enseignants','eleves','jeunes','services publics']})
policy('apprentissage',4,'Ateliers en alternance','Cofinancer les centres de formation avec les entreprises du Nord.',1.85,2,6,4,0,1,{skill:1.3,job:.28},{region:1,zones:[1,5],tags:['education','formation','emploi','jeunes','nord','breval','industrie','alternance']})
policy('bourses',4,'Bourses de mobilité','Aider les étudiants éloignés à louer près des universités. La demande locative augmente.',1.4,0,4,4,0,-1,{aid:.88,housing:-.35,skill:.24},{zones:[0,5],tags:['education','redistribution','etudiants','logement','universite','jeunes']})
policy('labo',4,'Fonds de recherche ouverte','Équiper les laboratoires publics qui partagent leurs brevets avec les PME.',2.75,4,9,2,3,-1,{prod:1.9,skill:.82},{zones:[5,0],tags:['recherche','innovation','universite','sources','batteries','industrie','science']})
policy('hlm',5,'Logement à loyer social','Construire près des gares de Grand-Val sur des friches publiques.',4.5,4,8,0,0,-1,{housing:4.6,job:.26},{region:0,zones:[0,2],competence:'mixte',tags:['logement','loyers','social','construction','grand-val','redistribution','immobilier']})
policy('loyers',5,'Plafond des nouveaux loyers','Limiter les hausses à la relocation. Le parc privé peut se contracter.',.42,0,4,4,0,-1,{housing:-.27,price:-.33,calm:1.3},{conflict:'bail',zones:[0,2],tags:['logement','loyers','encadrement','pouvoir achat','etudiants','locataires']})
policy('bail',5,'Garantie locative privée','Couvrir les impayés des propriétaires qui remettent un logement sur le marché.',1.75,1,6,2,0,1,{housing:1.9,trust:.12},{conflict:'loyers',zones:[0,2,5],tags:['logement','loyers','proprietaires','immobilier','marche']})
policy('vacants',5,'Taxe sur les logements vacants','Taxer la vacance prolongée dans les zones urbaines tendues.',-1.6,0,6,1,0,-1,{housing:.74,calm:-.33},{tax:true,zones:[0,2],tags:['logement','fiscalite','recettes','vacance','loyers','redistribution']})
policy('solaire',6,'Toitures solaires','Déployer des panneaux sur les entrepôts du littoral et raccorder les toitures.',3.6,4,7,2,2,-1,{power:5.7,prod:.47},{region:2,zones:[2,3],tags:['ecologie','energie','climat','renouvelable','electricite','azurine','transition']})
policy('reseau',6,'Interconnexions électriques','Renforcer les lignes à haute tension entre les vallées et le bassin industriel.',5.4,6,10,1,2,-1,{power:6.1,service:.35},{region:5,zones:[5,1,4],tags:['ecologie','energie','electricite','reseau','chantier','sources','nord','transition']})
policy('carbone',6,'Contribution carbone compensée','Prélever sur les combustibles et redistribuer une partie du rendement aux ménages modestes.',-3.6,0,8,0,2,-1,{power:.89,price:.64,aid:.58},{tax:true,rebate:.58,tags:['ecologie','climat','taxe','carbone','redistribution','energie','fiscalite','transition']})
policy('bus',7,'Cars des Plaines','Ouvrir des lignes régulières pour relier les villages aux pôles d’emploi.',1.6,1,8,3,2,-1,{service:.58,job:.18,power:-.1},{region:3,zones:[3,4],competence:'mixte',tags:['ecologie','transports','rural','mobilite','plaines','villages','communes','desenclavement']})
policy('routes',7,'Entretien des ponts','Réparer les ouvrages dégradés avant les prochaines crues de l’Azurine.',2.7,2,5,2,2,1,{prod:.94,service:.35},{region:2,zones:[2,3],tags:['transports','infrastructures','ponts','crues','azurine','inondations','routes']})
policy('fibre',7,'Fibre des Hautes-Terres','Étendre les réseaux à haut débit pour le travail à distance et les soins.',2.8,3,6,1,0,1,{prod:1.25,service:.38},{region:4,zones:[4,3],tags:['transports','numerique','internet','rural','hautes-terres','desenclavement','telemedecine']})
policy('usines',8,'Contrats de reconversion','Garantir la modernisation des sites contre des engagements de maintien de l’emploi.',3.5,2,6,0,3,1,{prod:.68,job:.72,power:-.31},{region:1,zones:[1,5],tags:['industrie','breval','acieries','usines','emploi','nord','reconversion','garanties']})
policy('recoltes',8,'Assurance des récoltes','Mutualiser les pertes liées à la sécheresse pour préserver l’activité agricole.',1.65,0,6,2,3,1,{aid:.52,calm:.64},{region:3,zones:[3],tags:['agriculture','plaines','secheresse','eau','climat','recoltes','redistribution']})
policy('commande',8,'Marchés de proximité','Découper les commandes en lots accessibles aux producteurs locaux. Les importateurs perdent des débouchés.',1.15,1,5,2,3,1,{job:.37,trade:-.48},{region:3,zones:[3,4,1],competence:'mixte',tags:['industrie','agriculture','local','souverainete','pme','communes','commande publique']})
policy('enquete',9,'Unités d’enquête financière','Renforcer les services qui instruisent les détournements de fonds.',1.7,2,7,1,1,1,{trust:.92,service:.22},{region:0,zones:[0],tags:['justice','probite','corruption','police','marches','controle','ordre']})
policy('audiences',9,'Audiences de proximité','Déplacer les audiences civiles dans les territoires éloignés des tribunaux.',1.45,1,7,3,4,-1,{trust:.36,service:.56},{zones:[3,4],tags:['justice','rural','tribunaux','services publics','proximite']})
policy('patrouilles',9,'Contrôles préventifs','Étendre les contrôles d’identité. Les associations craignent des restrictions de liberté.',1.9,0,5,1,1,1,{calm:1.27,freedom:-1.6,trust:-.64},{risky:true,tags:['justice','securite','police','ordre','identite','libertes']})
policy('mediateurs',9,'Médiateurs de quartier','Recruter des civils pour désamorcer les litiges avant poursuites.',1.15,1,6,4,1,-1,{calm:1.05,trust:.4},{region:0,zones:[0,1],competence:'mixte',tags:['justice','securite','mediation','libertes','quartiers','apaisement','communes']})
policy('publicite',10,'Marchés publics ouverts','Publier les critères des appels d’offres et permettre les recours avant attribution.',.75,1,0,2,4,-1,{trust:.55,prod:-.12},{tags:['institutions','transparence','probite','marches','participation','democratie']})
policy('jury',10,'Conventions citoyennes','Tirer au sort des citoyens pour examiner les choix de dépense nationale.',.55,0,4,4,4,-1,{calm:.65,trust:.73},{tags:['institutions','democratie','participation','citoyens','budget','concertation']})
policy('deport',10,'Registre des intérêts','Imposer aux responsables publics de se déporter en cas de lien financier déclaré.',.4,0,0,1,4,-1,{trust:.37,freedom:.18},{tags:['institutions','probite','ethique','transparence','conflits']})
policy('accord',11,'Accord avec le Lydor','Réduire les droits de douane sur les équipements en échange d’un accès au marché lydorien.',1.5,1,8,2,3,-1,{trade:1.4,job:-.14,price:-.18},{tax:true,conflict:'reserve',tags:['commerce','lydor','cooperation','export','douanes','international','prix']})
policy('diversifier',11,'Terminaux d’importation','Diversifier les fournisseurs d’énergie pour sécuriser les ports.',3.2,3,7,1,3,-1,{power:3.74,trade:.56},{region:2,zones:[2],tags:['commerce','energie','gaz','ports','azurine','importation','souverainete']})
policy('reserve',11,'Réserve stratégique nationale','Stocker des pièces critiques produites localement, en réduisant les volumes importés.',2.45,2,6,0,3,1,{power:1.26,trade:-.27,prod:.47},{conflict:'accord',zones:[1,5],tags:['commerce','souverainete','industrie','stocks','securite','approvisionnement']})
policy('missions',11,'Missions commerciales','Ouvrir des bureaux à l’étranger pour aider les PME à exporter.',.95,1,5,2,3,-1,{trade:.95,job:.14},{zones:[0,2,5],tags:['commerce','export','pme','entreprises','cooperation','international']})

// --- 6 politiques migratoires intérieures jouables (domaine 12 : Migration et accueil) ---
policy('visas_travail',12,'Visas métiers en tension','Ouvrir des titres de séjour pluriannuels pour les soignants, techniciens et saisonniers en pénurie.',.75,1,6,2,3,-1,{migrationWork:1.4,prod:.55,service:.42,housing:-.25},{zones:[0,2,4,5],tags:['migration','immigration','travail','visas','titres sejour','soignants','hopital','penurie','emploi','actifs']})
policy('accueil_etudes',12,'Accueil universitaire et recherche','Faciliter les visas d’études et passerelles recherche dans les campus de Grand-Val et des Sources.',.9,1,6,4,3,-1,{migrationStudy:1.2,skill:.78,prod:.45,housing:-.35},{region:0,zones:[0,5],tags:['migration','immigration','etudes','universite','etudiants','recherche','visas','titres sejour']})
policy('asile_delais',12,'Guichets d’asile accélérés','Recruter des officiers d’instruction pour statuer en six mois sur les demandes d’asile et titres.',1.35,1,6,1,4,-1,{migrationAsylum:1.1,trust:.62,service:.25,calm:.35},{zones:[0,2],tags:['migration','immigration','asile','refugies','titres sejour','delais','justice','administration']})
policy('frontieres_controle',12,'Contrôle renforcé aux frontières','Déployer des brigades frontalières aux points routiers et portuaires. Limite les flux irréguliers mais freine certains échanges.',2.1,1,5,3,3,1,{migrationBorder:1.5,calm:.45,trade:-.38,freedom:-.55},{risky:true,zones:[2,3,4],tags:['migration','immigration','frontieres','securite','controle','ordre','souverainete','severie']})
policy('integration_langue',12,'Parcours d’intégration et emploi','Financer les cours de langue et la reconnaissance des diplômes étrangers pour accélérer l’accès à l’emploi.',1.45,1,6,0,0,-1,{integration:1.35,skill:.52,job:.34,calm:.52},{zones:[0,1,2],competence:'mixte',tags:['migration','immigration','integration','langue','emploi','diplomes','formation','cohesion']})
policy('repartition_accueil',12,'Répartition territoriale de l’accueil','Doter les communes volontaires de crédits logement et santé pour équilibrer l’accueil hors métropoles saturées.',1.85,1,6,1,4,-1,{housing:.72,service:.48,calm:.65,integration:.45},{zones:[3,4,5],competence:'mixte',tags:['migration','immigration','accueil','repartition','communes','logement','territoires','sante','equilibre']})

// Expansion de synonymes transversaux pour la recherche instantanée sans accent
const SEARCH_SYNONYMS={
 hopital:['sante','soins','soignants','medecins','urgences','infirmiers','chu','lits'],
 sante:['hopital','soins','medecins','depistage','domicile','urgences','medicaments'],
 ecologie:['climat','transition','energie','renovation','rail','trains','solaire','carbone','bus','eau','thermique'],
 climat:['ecologie','transition','carbone','solaire','isoler','rail','renouvelables'],
 redistribution:['pouvoir achat','aide','cheque','salaires','niches','carbone','universel','chomage','bourses','hlm','tva'],
 cheque:['aide','pouvoir achat','redistribution','menages'],
 migration:['immigration','asile','visas','frontieres','integration','accueil','titres sejour'],
 immigration:['migration','asile','visas','frontieres','integration','accueil'],
 breval:['acieries','acier','ferronord','usines','reconversion','reindustrialisation','siderurgie','fret','bassin du nord'],
 acier:['acieries','siderurgie','ferronord','breval','usines','reconversion','fret','reindustrialisation'],
 acierie:['acieries','acier','siderurgie','ferronord','breval','usines','reconversion'],
 ferronord:['breval','acieries','acier','usines','reconversion','fret'],
 train:['rail','ferroviaire','fret','transports','gares','lignes'],
 emploi:['chomage','travail','embauche','formation','pme','usines','visas','salaires','reconversion'],
 logement:['loyers','hlm','bail','vacants','isoler','accueil','urbanisme','construction'],
 dette:['fiscalite','niches','fraude','vacants','budget','recettes','impot','contribution'],
 securite:['police','justice','patrouilles','frontieres','enquete','ordre'],
 fibre:['numerique','hautes terres','internet','desenclavement']
}

function searchPoliciesRanked(query='',areaFilter=-1,quickTag='',regionFilter=-1){
 const q=normText(query)
 const tokens=q?q.split(' ').filter(Boolean):[]
 // Identifier si la requête nomme explicitement une ville ou une région précise
 let queryRegion=-1
 if(tokens.length){
  for(let ri=0;ri<REGION_DATA.length;ri++){
   const reg=REGION_DATA[ri]
   const rTerms=[normText(reg.name),normText(reg.short),...reg.cities.map(c=>normText(c.name))]
   if(rTerms.some(rt=>tokens.some(t=>t.length>=4&&(rt.includes(t)||t.includes(rt))))){queryRegion=ri;break}
  }
 }
 const direct=[],indirect=[]
 for(const p of Object.values(policies)){
  if(areaFilter>=0&&p.area!==areaFilter)continue
  if(quickTag==='urgent'&&!p.emergency)continue
  if(quickTag==='recette'&&!(p.cost<0||p.fx.audit))continue
  if(quickTag==='chantier'&&!(p.lag>=2))continue
  if(quickTag==='migration'&&p.area!==12)continue
  if(quickTag==='territoire'&&!(p.region!==undefined||p.zones.length<6))continue
  if(regionFilter>=0&&!p.zones.includes(regionFilter)&&p.region!==regionFilter)continue

  if(!tokens.length){
   const reason=regionFilter>=0?(p.region===regionFilter||p.zones.length<6?'Ciblé sur '+REGION_DATA[regionFilter].short:'Portée nationale'):areas[p.area]
   direct.push({p,score:p.region===regionFilter?30:p.zones.length<6?20:10,tier:1,reason})
   continue
  }
  const titleNorm=normText(p.title)
  const descNorm=normText(p.desc)
  const tagsNorm=normText(p.tags.join(' '))
  const areaNorm=normText(areas[p.area]+' '+groups[p.focus])
  // Ne concaténer le nom d'une région que si le texte est réellement territorialisé (< 6 zones ou p.region défini)
  const localRegNorm=p.zones.length<6||p.region!==undefined
   ?normText(p.zones.map(z=>REGION_DATA[z].name+' '+REGION_DATA[z].cities.map(c=>c.name).join(' ')).join(' '))
   :''
  const strongHay=titleNorm+' '+descNorm+' '+tagsNorm+' '+localRegNorm
  const paddedStrong=' '+strongHay+' '
  const fullHay=strongHay+' '+areaNorm

  let matchedStrong=0,matchedSyn=0,ok=true
  for(const tok of tokens){
   if(strongHay.includes(tok)){matchedStrong++;continue}
   if(areaNorm.includes(tok)){matchedStrong+=.5;continue}
   let synHit=false
   for(const [k,list] of Object.entries(SEARCH_SYNONYMS)){
    if((k===tok||k.startsWith(tok)||tok.startsWith(k))&&list.some(w=>paddedStrong.includes(' '+normText(w)))){synHit=true;break}
   }
   if(synHit){matchedSyn++;continue}
   ok=false;break
  }
  if(!ok)continue

  const isLocalSite=queryRegion>=0&&(p.region===queryRegion||(p.zones.length<=2&&p.zones.includes(queryRegion)))
  const exactTitle=tokens.some(t=>titleNorm.includes(t)||tagsNorm.includes(t))
  const exactDesc=tokens.some(t=>descNorm.includes(t))
  const coreDirectHit=exactTitle||exactDesc||(p.region===queryRegion)
  let score=matchedStrong*18+matchedSyn*7+(p.region===queryRegion?36:isLocalSite?16:0)+(exactTitle?24:exactDesc?14:0)+(p.zones.length<6?5:0)
  if(coreDirectHit||(matchedStrong>=tokens.length&&!queryRegion)){
   const reason=p.region===queryRegion?'Ciblé directement sur '+REGION_DATA[queryRegion].name:exactTitle?'Correspondance directe (titre ou mot-clé)':isLocalSite?'Zone directe ('+REGION_DATA[queryRegion].short+')':'Effet direct sur le sujet'
   direct.push({p,score,tier:p.region===queryRegion||exactTitle?1:2,reason})
  }else if(isLocalSite&&matchedSyn>0){
   direct.push({p,score,tier:2,reason:'Effet local direct ('+REGION_DATA[queryRegion].short+')'})
  }else if(queryRegion>=0){
   indirect.push({p,score,tier:3,reason:p.zones.length===6?'Mesure nationale à effet indirect':'Mesure régionale connexe ('+REGION_DATA[queryRegion].short+')'})
  }else if(matchedStrong>0){
   direct.push({p,score,tier:2,reason:'Effet direct ('+areas[p.area]+')'})
  }else{
   indirect.push({p,score,tier:3,reason:'Correspondance par synonyme ('+areas[p.area]+')'})
  }
 }
 direct.sort((a,b)=>b.score-a.score)
 indirect.sort((a,b)=>b.score-a.score)
 return {direct,indirect}
}

function searchPolicies(query='',areaFilter=-1,quickTag='',regionFilter=-1){
 const r=searchPoliciesRanked(query,areaFilter,quickTag,regionFilter)
 return [...r.direct.map(x=>x.p),...r.indirect.map(x=>x.p)]
}
