// Cinq autres séquences historiques + 12 dossiers indépendants + 2 dossiers migration/frontières.
event('forge1','Les fours de Bréval','FerroNord SA / Comité d’usine','Le groupe FerroNord qui exploite les aciéries du Bassin du Nord envisage de fermer deux lignes à Bréval (1 450 emplois menacés, sans licenciement effectif à ce stade).','Chercher un repreneur industriel',{confidence:2,calm:-1},'Réunir les salariés et syndicats',{calm:2,confidence:-1},'plant','forge2',1,{region:1,step:'1/4'})
event('forge2','Une commande en sursis','Acheteurs ferroviaires','Une commande de matériel ferroviaire pourrait maintenir une ligne à Bréval. Le client exige des délais courts et une visibilité sur les coûts.','Négocier un prix compétitif',{trade:.5,price:-.2},'Négocier une reconversion garantie',{skill:.85,calm:-.5},'any','forge3',1,{region:1,step:'2/4'})
event('forge3','La clause de maintien','Syndicat des métallurgistes','Le repreneur accepte un engagement écrit sur les postes de Bréval à condition de renégocier l’organisation des horaires.','Garantir les horaires actuels',{calm:2,confidence:-1},'Garantir les postes par clause',{job:.4,calm:-2},'any','forge4',2,{region:1,step:'3/4'})
event('forge4','Le sort des aciéries de Bréval','Chambre du Nord','Le comité d’usine et FerroNord présentent le décompte effectif des lignes maintenues ou fermées dans le Bassin du Nord.','Organiser les mutations',{skill:.45},'Encadrer la sous-traitance',{trust:.54},'any','',1,{region:1,step:'4/4'})

event('soins1','La nuit sans lits','Collectif hospitalier','Les urgences de Rochefort-Haut (Hautes-Terres) reportent des consultations. Les soignants demandent un arbitrage sur les gardes.','Ouvrir des lits temporaires',{service:.6,calm:-1},'Préserver les repos des équipes',{calm:1.6,service:-.5},'care','soins2',1,{region:4,step:'1/4'})
event('soins2','La relève des gardes','Ordre des infirmiers','Des diplômés sont prêts à s’installer dans les Hautes-Terres. Les communes réclament un engagement durable sur leurs horaires.','Mobiliser les logements communaux',{housing:-.3,job:.3},'Préférer les vacations ponctuelles',{service:.4,confidence:-1},'any','soins3',1,{region:4,competence:'mixte',step:'2/4'})
event('soins3','Le choix des internes','Faculté de médecine','Une promotion entière doit choisir ses stages. La répartition conditionne les gardes de l’an prochain.','Réserver des places rurales',{skill:.4,calm:-1},'Préserver le libre choix',{freedom:.7},'any','soins4',2,{region:4,step:'3/4'})
event('soins4','Les tableaux de garde','Collectif hospitalier','Les hôpitaux publient le nombre de permanences assurées avec les effectifs réellement recrutés.','Ouvrir les données',{trust:.63},'Coordonner les ambulances',{service:.41},'any','',1,{region:4,step:'4/4'})

event('gaz1','Incident sur le gazoduc','Office des importations','Un tronçon de la conduite venant du Lydor ferme pour inspection. Les industriels s’inquiètent du prochain contrat.','Réserver des volumes coûteux',{price:.42,power:1},'Limiter la consommation industrielle',{growth:-.3,calm:-1},'energy','gaz2',1,{region:1,step:'1/4'})
event('gaz2','La facture du port','Armateurs d’Azurine','Les méthaniers proposent une livraison rapide à Port-Azurine à un tarif supérieur. Les usines préfèrent des prix stables.','Mutualiser les achats',{price:.25,trade:.3},'Échelonner les livraisons',{power:-.8,price:-.1},'any','gaz3',1,{region:2,step:'2/4'})
event('gaz3','Deux routes pour l’hiver','Office de l’énergie','Le réseau peut accueillir de nouveaux fournisseurs via Port-Azurine. Les travaux imposeront des interruptions locales.','Diversifier les liaisons',{growth:-.28,confidence:2},'Prolonger le contrat lydorien',{price:.2,confidence:1},'any','gaz4',2,{region:2,step:'3/4'})
event('gaz4','Remise en pression','Office de l’énergie','Le réseau est testé à pleine charge. Les chantiers achevés réduisent les besoins d’importation.','Protéger les ménages',{calm:1.64,prod:-.38},'Prioriser les usines',{prod:.49,calm:-1},'any','',1,{region:1,step:'4/4'})

event('droit1','Deux devis identiques','Association des contribuables','Deux fournisseurs ont livré des devis au centime près. Cette anomalie ne suffit pas à prouver une entente.','Demander les pièces',{trust:1,confidence:-1},'Auditionner les entreprises',{confidence:1,calm:-.5},'probity','droit2',1,{region:0,step:'1/4'})
event('droit2','Le registre des marchés','Autorité de contrôle','Les pièces permettent de distinguer les liens capitalistiques d’une simple coïncidence.','Publier les liens vérifiés',{trust:1.5},'Protéger les témoins',{freedom:.82},'any','droit3',1,{region:0,step:'2/4'})
event('droit3','La commission se réunit','Commission des marchés','Les rapporteurs demandent à entendre les acheteurs. Une commission formelle peut renforcer le contrôle.','Audition publique',{trust:1,confidence:-.5},'Saisine confidentielle',{freedom:.5,calm:.5},'any','droit4',1,{region:0,step:'3/4'})
event('droit4','Clôture du dossier','Autorité de contrôle','La décision tient aux documents collectés et à la procédure suivie. Aucun ministre n’est mis en cause par défaut.','Réviser les formulaires',{trust:.55},'Former les acheteurs',{skill:.62},'any','',1,{region:0,step:'4/4'})

event('coal1','Le pacte se fissure','Chefs de groupe','Une échéance du pacte est dépassée. Les partenaires demandent une réunion avant de signer le prochain budget.','Reconnaître le retard',{trust:.6,confidence:-1},'Rappeler les contraintes',{confidence:1,calm:-1},'alliance','coal2',1,{step:'1/4'})
event('coal2','L’ultimatum des partenaires','Présidence du cabinet','Les signataires veulent un calendrier crédible pour les engagements encore ouverts.','Négocier un délai',{trust:-.35},'Maintenir les échéances',{confidence:.7},'any','coal3',1,{step:'2/4'})
event('coal3','La conférence du cabinet','Médiateurs de la majorité','Les députés exigent une concession publique ou un arbitrage du groupe majoritaire.','Donner la priorité aux alliés',{calm:1,confidence:-.6},'Défendre le chef du cabinet',{confidence:1.4},'any','coal4',1,{step:'3/4'})
event('coal4','Le poids des signatures','Présidence de l’Assemblée','Les partenaires réexaminent leur soutien en fonction des engagements votés et de la confiance conservée.','Publier les désaccords',{trust:1.15,calm:-1},'Préparer une déclaration commune',{calm:1.55},'any','',1,{step:'4/4'})

// Douze dossiers indépendants historiques
event('invent','Le brevet des Sources','Université du Val','Une batterie recyclable sort du laboratoire de Fontaine-les-Arts. Les industriels veulent réserver les premiers exemplaires.','Partager les brevets',{prod:.76,trade:.6},'Lancer un pilote local',{power:.93,skill:.43},'innovation','',1,{region:5})
event('crue','Les quais sous l’eau','Maires de la côte','Une crue coupe les dessertes de l’estuaire d’Azurine. Des ponts entretenus limiteraient les interruptions.','Dévier les marchandises',{growth:-.35,calm:1},'Réserver le port au fret',{trade:.3,calm:-2},'flood','',1,{region:2,competence:'mixte'})
event('secheresse','Le partage du canal','Syndicat agricole','Le niveau des canaux des Plaines impose une restriction des prélèvements autour de Montclair.','Donner priorité aux cultures',{price:-.15,power:-1.55},'Préserver les retenues',{price:.35,power:.4},'flood','',1,{region:3,competence:'mixte'})
event('dock','Les grues à l’arrêt','Syndicat des dockers','À Port-Azurine, les équipes de nuit contestent les nouvelles cadences. Les conteneurs s’accumulent au large.','Suspendre les cadences',{calm:3,trade:-.82},'Ouvrir un autre terminal',{trade:.6,calm:-2.1},'strike','',1,{region:2})
event('chantier','Un devis à revoir','Association des bâtisseurs','Une équipe de chantier demande plus de temps pour modifier le tracé des travaux.','Revoir le tracé',{trust:.75,prod:-.43},'Réaffecter une équipe',{service:-.41,prod:.48},'project','',1,{region:0})
event('prime','Une prime de risque','Conseil du Trésor','Les prêteurs s’inquiètent de l’endettement et souhaitent une meilleure visibilité sur les dépenses.','Publier les hypothèses',{trust:1.25,confidence:-1},'Négocier les échéances',{confidence:1.2,calm:-1},'debt','',1)
event('fret','Le détroit engorgé','Fédération du commerce','Les navires attendent plusieurs jours avant de décharger des composants électroniques à Port-Azurine.','Privilégier les composants',{prod:.57,price:.2},'Prioriser les denrées',{price:-.18,trade:-.6},'trade','',1,{region:2})
event('frontiere','Le différend douanier','Ambassade du Lydor','Un changement de nomenclature du Lydor bloque les exportations de céréales des Plaines.','Engager une médiation',{trade:.72,calm:-.6},'Demander un arbitrage',{trust:.8,trade:-.34},'trade','',1,{region:3})
event('bailleurs','Le bail de septembre','Association étudiante','Les studios de Val-Royal et Sainte-Claire disparaissent du marché à l’approche de la rentrée.','Mobiliser les résidences',{housing:1.18,service:-.3},'Encadrer les garanties',{trust:.74,housing:-.15},'housing','',1,{region:0,competence:'mixte'})
event('diplomes','Des chercheurs convoités','Académie des sciences','Des entreprises étrangères recrutent les jeunes diplômés du Val des Sources.','Encourager les échanges',{trade:.74,skill:-.41},'Créer des binômes locaux',{skill:.71,prod:.26},'innovation','',1,{region:5})
event('vacances','Un été sur la côte','Fédération touristique','À Sable-d’Or, les réservations progressent mais les saisonniers ne trouvent plus de logements disponibles.','Réserver des chambres au personnel',{job:.49,housing:-.54},'Étaler la saison',{trade:.57,price:.12},'summer','',1,{region:2,competence:'mixte'})
event('ecole','Une rentrée sans remplaçants','Collectif des parents','Les collèges ruraux des Plaines et des Hautes-Terres peinent à remplacer les enseignants absents.','Mutualiser les cours',{service:.61,calm:-.9},'Maintenir les petites classes',{skill:.6,service:-.37},'school','',1,{region:3})

// Deux dossiers V2 reliés à la politique migratoire et aux voisins
event('frontiere_mig','Pression aux guichets et à la frontière','Préfets et Maires frontaliers','Les demandes de titres de séjour et d’asile augmentent depuis la Sévérie alors que plusieurs hôpitaux et ports manquent de personnel.','Renforcer l’instruction et orienter vers les métiers en tension',{migrationAsylum:.8,service:.45,calm:.6},'Durcir les contrôles frontaliers et filtrer les entrées',{migrationBorder:1.1,calm:.5,trade:-.3},'migration','',1,{region:2,competence:'nationale',historic:false})
event('accueil_communes','Répartition de l’accueil entre communes','Association des maires d’Astrée','Les métropoles de Grand-Val et d’Azurine signalent une saturation d’hébergement. Des communes rurales se disent prêtes à accueillir des familles contre un soutien santé et logement.','Signer des contrats de répartition dotés en services',{housing:.6,service:.45,integration:.8},'Laisser chaque commune décider sans dotation dédiée',{calm:-.9,confidence:.5},'migration','',1,{region:0,competence:'mixte',historic:false})

function storyStart(s,e){
 const id=e.id,c=s.crisis,m=s.m,track=s.track??={}
 const family=id.slice(0,-1)
 if(id.endsWith('1'))track[family]=[]
 const hist=track[family]||[],active=k=>s.laws.some(l=>l.id===k&&l.applied)
 if(id==='forge1')triggerBreval(s)
 if(id==='forge4'){
  // Synchronisé avec la vérité unique du dossier territorial Bréval / FerroNord
  const br=s.terr?.breval
  if(br&&br.stage>=1&&!br.resolved){br.resolveAt=s.t;resolveBreval(s)}
  const saved=br?.outcome==='saved_all'||br?.outcome==='partial'||(hist[2]===1&&hist[0]===0)||active('former')||active('usines')||m.skills>=55
  if(!br?.resolved){
   s.shock.unemployment=(s.shock.unemployment||0)+(saved?-.26:.46);s.regional[1]+=saved?3:-4
  }
  c.extra=br?.outcome==='saved_all'?'Les deux lignes de Bréval sont maintenues (1 450 emplois sauvés).':br?.outcome==='partial'?'Compromis partiel : 1 ligne sauvée (850 postes), 600 suppressions accompagnées.':saved?'Une ligne reprend et les embauches progressent dans le Nord.':'Les suppressions de postes pèsent sur le Nord.'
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
 // Synchroniser forge1 -> s.terr.breval pour éviter deux cartes ouvertes en double !
 if(id==='forge1'&&s.terr?.breval&&s.terr.breval.stance===null){
  s.terr.breval.stance=c.answer===0?2:0
  s.terr.breval.promisedProtection=true
  if(s.terr.breval.stage===1)s.terr.breval.stage=2
  s.terr.breval.timeline.push({t:s.t,text:s.parties[i].tag+' répond au dossier « Les fours de Bréval » ('+(c.answer===0?'recherche de repreneur':'réunion avec les syndicats')+').'})
 }
 if(id==='forge2'&&c.answer===0&&s.terr?.breval)s.terr.breval.railCommitted=true
 if(id==='forge2'&&c.answer===1&&s.terr?.breval)s.terr.breval.reconversionCommitted=true
 if(id==='forge3'&&c.answer===1&&s.terr?.breval)s.terr.breval.clauseObtained=true
 if(!g||!id.startsWith('coal')||c.since!==g.since||!allies(g).includes(i))return
 const gain=c.answer===0?g.method?7:4:-3
 for(const x of allies(g))memory(s,x,g.pm,gain,'Arbitrage de coalition')
 if(id==='coal2'&&c.answer===0){
  const q=g.pledges.find(c=>c.status==='rompu')
  if(q){q.status='ouvert';q.due=s.t+3;g.broken--;log(s,'Accord renégocié',policies[q.id].title+' · nouvelle échéance au '+date(q.due),'accord')}
 }
 if(id==='coal3'&&c.answer===0)g.grace=s.t+2
}
