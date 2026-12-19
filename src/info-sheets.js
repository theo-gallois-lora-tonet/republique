// Système ⓘ à 2 niveaux (Niveau 1 : résumé 2 phrases + « En savoir plus → » ;
// Niveau 2 : fiche structurée POUR / CONTRE / CE QUI VA SE PASSER / QUI RÉAGIT + Conseil tactique)
// + Aperçus d'impact avant action (PA, budget, flèches ▲/▼, risques).

const DEEP_SHEETS={
 bureau:{
  pros:['Vue consolidée de votre rôle, de votre majorité et de l’urgence prioritaire du trimestre.','Consulter la carte, les jauges et les 54 mesures reste intégralement gratuit (0 PA).'],
  cons:['Ignorer un dossier prioritaire ou une échéance de coalition dégrade tension ou confiance sans vous prévenir davantage.'],
  outcomes:'Chaque action consomme vos 3 PA trimestriels ; à la clôture, les 8 autres partis agissent puis les textes inscrits passent au vote.',
  reactors:'Votre majorité, l’opposition parlementaire, les territoires touchés et la presse observent vos priorités dès le premier tour.',
  tip:'Traitez d’abord les actions obligatoires (checklist rouge), puis utilisez vos PA restants sur une loi ou le terrain avant de clore.'
 },
 dossier:{
  pros:['Un arbitrage rapide (1 PA) apaise la tension locale et ancre votre leadership sans attendre un vote de loi.','Les dossiers locaux améliorent votre implantation régionale et votre crédibilité.'],
  cons:['Certaines réponses engagent des crédits ponctuels ou déclenchent une promesse suivie par la presse (comme à Bréval).'],
  outcomes:'En majorité, la décision engage l’exécutif immédiatement. En opposition ou à 0 siège, elle produit un effet d’opinion et de pression publique sans toucher le Trésor.',
  reactors:'Les syndicats, les maires de la région concernée et les rédactions nationales réagissent dès la clôture.',
  tip:'Vérifiez toujours la case « Compétence & rôle » : sur un dossier industriel comme Bréval, combinez prise de position et loi avec clause emploi.'
 },
 inbox:{
  pros:['Répondre aux interviews (0 PA) forge votre image perçue et renforce votre dynamique sans coûter de budget.','Vous pouvez décliner ou reporter une invitation si le moment est mal choisi.'],
  cons:['Une esquive entraîne une relance immédiate du journaliste ; répéter le même thème use votre audience.'],
  outcomes:'Une déclaration ne modifie jamais la loi ni le budget, mais déplace votre image perçue et crée des promesses vérifiées plus tard.',
  reactors:'Les journalistes (Courrier d’Astrée, Radio Astrée), L’Agora et les partis proches ou opposés commentent immédiatement.',
  tip:'Choisissez un ton Pédagogique pour sécuriser la crédibilité, Rassembleur avant une coalition, ou Offensif en campagne.'
 },
 hemicycle:{
  pros:['Les 100 députés reflètent fidèlement les rapports de force proportionnels ; former un groupe (≥ 5 sièges) ouvre la priorité d’ordre du jour.','Les seuils clairs (51 / 67) permettent de bâtir des majorités texte par texte.'],
  cons:['Sous 51 voix, gouverner exige des compromis durables ; à 0 siège, aucun dépôt ni vote en séance n’est autorisé.'],
  outcomes:'Une loi ordinaire passe si au moins 51 députés sont présents (abstentions incluses) et si les Pour dépassent strictement les Contre.',
  reactors:'Les 9 formations votent selon leur utilité sur le texte, leur confiance envers vous et leur discipline interne (risque de dissidents si cohésion basse).',
  tip:'Avant de déposer un texte serré, vérifiez le décompte estimé et négociez un soutien ponctuel (1 PA) avec un groupe charnière.'
 },
 voteRule:{
  pros:['Une abstention compte dans le quorum des 51 présents sans s’ajouter aux Contre : une majorité relative peut faire passer une loi.','Voter en séance ne consomme aucun PA.'],
  cons:['En cas d’égalité parfaite (ex. 25 Pour / 25 Contre), le texte est automatiquement rejeté.'],
  outcomes:'Un texte adopté est promulgué (sauf contrôle de la Cour constitutionnelle ou nouvelle lecture demandée par la Présidence).',
  reactors:'Les groupes minoritaires peuvent proposer un amendement en séance ou contester un texte adopté lors de leur campagne.',
  tip:'Si un vote s’annonce trop juste, un amendement d’intensité ou de financement peut faire basculer un groupe hésitant.'
 },
 coalition:{
  pros:['Gouverner donne la maîtrise du budget annuel, des décrets d’urgence et d’une capacité d’exécution pleine.','Un soutien extérieur vote la confiance et le budget tout en gardant sa liberté sur les lois ordinaires.'],
  cons:['Chaque engagement du pacte est daté : tout retard coûte 13 points de confiance ; deux ruptures peuvent renverser le cabinet.'],
  outcomes:'Le premier envoi d’offre coûte 1 PA (3 tours max). Réponses, contre-offres et vote d’investiture sont gratuits.',
  reactors:'Les partenaires vérifient les portefeuilles, la ligne budgétaire, les trois engagements et leur jauge de confiance envers vous.',
  tip:'Évitez les promesses longues (chantiers > 3 trim.) sur un pacte court (4 trim.), et étudiez toujours la contre-offre.'
 },
 trust:{
  pros:['Une confiance élevée (> 65) débloque les accords de coalition, les soutiens ponctuels de loi et les médiations rapides.','Les causes datées montrent exactement pourquoi une relation progresse ou se dégrade.'],
  cons:['La confiance n’efface pas les divergences idéologiques : un partenaire amical peut rejeter un texte contraire à son électorat.'],
  outcomes:'Les médiations, compromis tenus et tons rassembleurs font monter la jauge ; attaques publiques et promesses rompues la font chuter.',
  reactors:'Les chefs de partis et les 13 personnalités non partisanes mémorisent vos actes dans la durée.',
  tip:'Séparez toujours proximité (axes) et confiance (comportement) : une médiation (1 PA) suffit souvent à franchir le seuil de 44/100.'
 },
 budget:{
  pros:['Un budget équilibré ou maîtrisé contient la dette, calme les taux de refinancement et rassure les partenaires gestionnaires.','La priorité aux services soutient la qualité des hôpitaux, écoles et transports.'],
  cons:['Un budget rejeté bascule le pays en régime provisoire (3/12es) : toute nouvelle dépense non redéployée devient impossible.'],
  outcomes:'Le déficit trimestriel s’ajoute intégralement à la dette ; environ 1/24 du stock est refinancé chaque trimestre au taux en vigueur.',
  reactors:'La Banque d’Astrée (Benoît Vasseur), le patronat, les syndicats et vos partenaires scrutent le ratio dette / PIB.',
  tip:'Évitez de cumuler plusieurs chantiers lourds simultanément quand la capacité de chantier ou le ratio dette/PIB dépasse 95 %.'
 },
 map:{
  pros:['L’atlas réunit les 6 régions d’Astrée et les 4 voisins (Lydor, Valmont, Maréa, Sévérie) avec 9 couches sociales et électorales.','Zoom, pan, vue liste et motifs graphiques garantissent une lecture complète sur ordinateur comme sur mobile.'],
  cons:['Négliger une région en alerte (ex. Bassin du Nord) alimente la mobilisation locale et érode vos intentions de vote.'],
  outcomes:'Chaque scrutin législatif archive les scores régionaux réels ; les campagnes et projets ciblés font évoluer la carte trimestre après trimestre.',
  reactors:'Les barons régionaux (maires, sénateurs), entreprises locales et électeurs réagissent aux investissements et crises de leur territoire.',
  tip:'Cliquez aussi sur les 4 pays voisins autour d’Astrée pour suivre les enjeux gaziers, portuaires, hospitaliers et frontaliers.'
 },
 press:{
  pros:['Le Studio Médias et L’Agora façonnent votre image perçue, mobilisent vos soutiens et permettent de lancer des thèmes.','La revue de presse à chaud révèle immédiatement comment vos propos sont reçus.'],
  cons:['Un discours en contradiction avec vos votes ou votre ligne réduit la crédibilité ; répéter un même thème crée une usure rapide.'],
  outcomes:'Les prises de parole déplacent votre image sur les axes, alimentent votre dynamique électorale et déclenchent des réponses des autres partis.',
  reactors:'Élodie Chassagne (Le Courrier), Thomas Lefèvre (Radio Astrée), Salomé Béranger (L’Agora) et les 8 formations concurrentes.',
  tip:'Variez vos thèmes d’un trimestre à l’autre et alignez votre ton avec votre situation (majorité vs opposition).'
 },
 foundation:{
  pros:['Permet de créer un mouvement sur mesure avec vos propres axes, priorités, nom, couleur et ancrage régional.','Offre une vraie trajectoire d’outsider (format Percée ou scission en carrière).'],
  cons:['Exige des prérequis réels (soutiens locaux, adhérents, trésorerie, crédibilité) avec un véritable risque d’échec si lancé trop tôt.'],
  outcomes:'En cas de scission réussie, votre ancien parti continue d’exister en autonomie ; à 0 siège, visez les 4 % nationaux aux législatives.',
  reactors:'Les députés proches peuvent rallier votre mouvement ; la coalition sortante peut perdre sa majorité si vous franchissez le seuil.',
  tip:'Préparez votre comité local (1 PA · 0,5 M C) tant que tous les voyants de faisabilité ne sont pas au vert.'
 },
 migration:{
  pros:['Permet d’ajuster finement visas de travail, études, instruction d’asile, intégration, répartition territoriale et frontières.','Distingue rigoureusement résidents totaux, population active et électeurs inscrits.'],
  cons:['Les mesures unilatérales ou excessives peuvent provoquer des tensions sur le logement, les métiers en tension ou les libertés.'],
  outcomes:'Les flux agissent sur l’emploi (métiers en tension), l’attractivité universitaire, les délais d’asile et la pression locale selon les régions.',
  reactors:'Les communes d’accueil, les hôpitaux, les entreprises et l’Union de Sévérie sur la frontière orientale.',
  tip:'Combinez répartition territoriale ou intégration avec toute hausse des flux pour éviter de surcharger Grand-Val.'
 },
 neighbors:{
  pros:['Les coopérations (Lydor, Valmont, Maréa) soutiennent le commerce, les ports, la recherche et la formation médicale.','La sobriété diplomatique rend chaque incident frontalier directement lisible.'],
  cons:['Les chocs gaziers (Lydor) ou frontaliers (Sévérie) pèsent sur les prix de l’énergie, l’industrie du Nord ou les communes d’accueil.'],
  outcomes:'Des événements ciblés apparaissent dans l’actualité et sur l’atlas lorsqu’un dossier extérieur touche concrètement Astrée.',
  reactors:'Les régions limitrophes (Nord, Hautes-Terres, Azurine, Plaines) et les formations souverainistes ou coopératives.',
  tip:'Diversifiez les capacités énergétiques et portuaires avant une renégociation gazière avec le Lydor.'
 },
 indicators:{
  pros:['Suivi transparent en glissement annuel (inflation, croissance) et séparation entre effets comptables certains et interprétations.','Les tendances aident à anticiper l’humeur des électeurs avant les scrutins.'],
  cons:['Les sondages comportent toujours une marge d’erreur réelle (± 1,5 à ± 4 pts selon la difficulté).'],
  outcomes:'Revenu réel des ménages, chômage, services et tension sociale pèsent ensemble sur la popularité gouvernementale et les élections.',
  reactors:'Les six catégories socio-économiques réagissent différemment à l’inflation, aux impôts et aux services publics.',
  tip:'Au bilan trimestriel, comparez toujours le bloc « Effets certains » (comptes) et le bloc « Interprétations » (opinion).'
 },
 axes:{
  pros:['Sept nuances précises (−3 à +3) donnent à votre parti une identité claire et des alliances réalistes.','Les extrêmes galvanisent leur socle militant sur leurs thèmes clés.'],
  cons:['Plus une position est extrême, plus les lignes rouges se durcissent avec le reste de l’Assemblée.'],
  outcomes:'Aucune position extrême ne permet de contourner la Constitution (51 voix pour gouverner, 67 pour réviser, contrôle de la Cour).',
  reactors:'Chaque modification en Congrès recalcule votre orientation, votre image perçue et les jauges de confiance.',
  tip:'Utilisez le questionnaire en 6 dilemmes ou les aides ⓘ sur chaque axe pour trouver un équilibre cohérent.'
 },
 picker:{
  pros:['Un seul sélecteur unifié pour les 54 lois, les accords de coalition et votre programme électoral.','Recherche insensible aux accents et par synonymes (« hopital », « écologie », « redistribution », « Bréval »).'],
  cons:['Un texte voté avec travaux longs mobilise la capacité de chantier limitée du pays et peut être décalé si elle sature.'],
  outcomes:'Vous pouvez simuler intensité, financement, durée et clause emploi avant de déposer (le dépôt seul coûte 1 PA).',
  reactors:'La table des votes estimés affiche immédiatement quels groupes soutiennent ou rejettent la rédaction choisie.',
  tip:'Consultez la fiche « En savoir plus → » d’une mesure pour voir ses Pour, Contre et réactions avant d’investir 1 PA.'
 },
 deadline_leg:{
  pros:['Renouvelle les 100 députés à la proportionnelle nationale (seuil 4 %, D’Hondt) et archive la carte électorale réelle.','C’est l’opportunité décisive de passer majoritaire ou d’entrer à l’Assemblée en mode Percée.'],
  cons:['Les textes encore en file d’attente non votés deviennent caducs ; un bilan économique dégradé sanctionne la majorité sortante.'],
  outcomes:'À l’issue du scrutin, un bilan détaillé (avec carte PNG partageable) s’affiche avant la formation d’une nouvelle majorité.',
  reactors:'L’ensemble du corps électoral des 6 régions arbitre selon votre crédibilité, votre implantation locale et vos promesses tenues.',
  tip:'Quatre trimestres avant le scrutin, publiez vos 3 engagements électoraux, tenez des meetings dans vos régions clés et évitez les promesses non tenues.'
 },
 deadline_pres:{
  pros:['Un mandat de 20 trimestres conférant la promulgation, la saisie de la Cour, une nouvelle lecture et le droit de dissolution.','Qualifie les deux premiers au second tour si personne n’atteint 50 %.'],
  cons:['Ne donne pas la maîtrise directe du budget (qui reste au gouvernement et à l’Assemblée).'],
  outcomes:'Entre les deux tours, les candidats éliminés peuvent donner ou non une consigne de vote qui influence leurs électeurs sans les contraindre.',
  reactors:'Les chefs de partis et l’électorat national jugent votre stature (Envergure) et votre crédibilité personnelle.',
  tip:'Soignez votre crédibilité (> 60) et votre image nationale deux trimestres avant la présidentielle.'
 },
 deadline_budget:{
  pros:['Autorise officiellement les dépenses et recettes de l’exercice annuel selon votre cap (Équilibre, Services ou Maîtrise).'],
  cons:['En cas de rejet, le pays tombe en régime provisoire (3/12es) bloquant tout financement nouveau hors redéploiement.'],
  outcomes:'Le texte est inscrit d’office à la séance du trimestre ; le Premier ministre doit choisir son orientation avant de clore.',
  reactors:'Vos alliés de coalition, la Banque d’Astrée et l’opposition jugent immédiatement la soutenabilité budgétaire.',
  tip:'Choisissez « Priorité aux services » si la dette est sous 85 %, ou « Maîtrise » si les taux et le déficit s’emballent.'
 }
}

// Construit dynamiquement une fiche structurée Niveau 1 + Niveau 2 pour n'importe quelle clé (notion, axe, échéance ou des 54 lois)
function getInfoSheet(s,key){
 // 1. Mesure politique parmi les 54 lois : pol-<id>
 if(key.startsWith('pol-')){
  const id=key.slice(4),p=policies[id]
  if(p){
   const zNames=p.zones.length===6?'tout le pays (6 régions)':p.zones.map(z=>REGION_DATA[z].name).join(', ')
   const fxList=Object.entries(p.fx).map(([k,v])=>(effects[k]||k)+(v>0?' ▲':' ▼'))
   const pros=[
    `Cible prioritairement : ${groups[p.focus]} (${areas[p.area]}).`,
    fxList.length?'Effets directs attendus : '+fxList.join(' · ')+'.':'Effet ciblé sur le domaine '+areas[p.area]+'.'
   ]
   if(p.cost<0)pros.push(`Apporte une recette estimée de +${fmt(Math.abs(p.cost))} Md C / an pour réduire le déficit.`)
   if(CLAUSE_ELIGIBLE.includes(p.id))pros.push('Compatible avec la clause contraignante de maintien de l’emploi (+12 % coût, décisive sur Bréval).')

   const cons=[]
   if(p.cost>0)cons.push(`Coût de référence : ${fmt(p.cost)} Md C${p.once?' (versement unique)':' / an'}, pesant sur la dette sauf financement compensé.`)
   if(p.lag>0)cons.push(`Délai de chantier de ${p.lag} trimestre(s) (${p.admin} unités de capacité mobilisées)${p.lag>1?' + 1 trim. de préparation':''}.`)
   if(p.risky)cons.push('À pleine intensité (150 %), risque de censure par la Cour constitutionnelle sur les libertés.')
   if(p.revision)cons.push('Exige une majorité constitutionnelle qualifiée de 67 voix sur 100.')
   if(p.conflict&&policies[p.conflict])cons.push(`Incompatible avec la mesure « ${policies[p.conflict].title} ».`)
   if(!cons.length)cons.push('Peut susciter l’opposition des groupes éloignés de votre orientation sur cet axe.')

   const nearParties=s?s.parties.filter(q=>q.seats>0&&q.x[p.axis]*p.side>=0).slice(0,4).map(q=>q.tag):[]
   const farParties=s?s.parties.filter(q=>q.seats>0&&q.x[p.axis]*p.side<=-2).slice(0,4).map(q=>q.tag):[]
   return {
    key,title:p.title,
    short:p.desc+' ('+areas[p.area]+' · '+zNames+').',
    example:`Coût réf. : ${p.cost<0?'+'+fmt(Math.abs(p.cost))+' Md C recette':fmt(p.cost)+' Md C'+(p.once?' unique':'/an')} · Délai : ${p.lag?p.lag+' trim.':'immédiat'}.`,
    pros,cons,
    outcomes:`Une fois déposée (1 PA) puis votée à l’Assemblée${p.revision?' (67 voix)':' (quorum 51)'}, la mesure s’applique sur ${zNames}${p.life?' pendant '+p.life+' trimestres':' de façon pérenne'}.`,
    reactors:`Bénéficiaires directs : ${groups[p.focus]}.${nearParties.length?' Favorables probables : '+nearParties.join(', ')+'.':''}${farParties.length?' Opposants probables : '+farParties.join(', ')+'.':''}`,
    tip:p.lag>1?'Déposez ce chantier tôt dans la législature afin d’en récolter les effets avant les élections.':p.cost>2?'Envisagez un financement par contribution temporaire si votre dette/PIB dépasse 90 %.':'Testez l’intensité (50 % / 100 % / 150 %) dans le simulateur pour sécuriser la majorité en séance.'
   }
  }
 }

 // 2. Niveau d'axe : axis-<i>-<l>
 if(key.startsWith('axis-')){
  const [,ai,li]=key.split('-').map(Number)
  const h=axisHelp[ai]?.[li]
  if(h)return {
   key,title:axes[ai].join(' / ')+' · '+axisLabels[ai][li],
   short:h.sense,
   example:'Exemple concret : '+h.example,
   pros:[h.pro],
   cons:[h.risk],
   outcomes:'Cette position oriente vos électeurs naturels, les calculs d’utilité sur les 54 lois et votre proximité avec les 8 autres partis.',
   reactors:'Les partis proches sur cet axe facilitent vos coalitions ; les formations opposées durcissent leurs lignes rouges.',
   tip:'Les positions extrêmes (−3 ou +3) renforcent la mobilisation militante mais restent toujours soumises aux seuils constitutionnels (51 et 67 voix).'
  }
 }

 // 3. Notions clés et échéances
 const base=HELP[key]||{
  title:key==='deadline_leg'?'Élections législatives':key==='deadline_pres'?'Élection présidentielle':key==='deadline_budget'?'Vote du budget annuel':'Information',
  short:DEEP_SHEETS[key]?.outcomes||'Explication contextuelle de la règle.',
  detail:''
 }
 const deep=DEEP_SHEETS[key]||{
  pros:['Permet d’éclairer votre décision avant d’engager vos points d’action.'],
  cons:['Un choix mal séquencé peut réduire vos marges de manœuvre au trimestre suivant.'],
  outcomes:base.detail||base.short,
  reactors:'Votre majorité, vos adversaires parlementaires et l’opinion publique d’Astrée.',
  tip:'Comparez toujours les effets immédiats et les conséquences à moyen terme avant de valider.'
 }
 let example=''
 if(s){
  const p=s.parties[s.me]
  if(key==='hemicycle')example=p.seats>=51?`Avec ${p.seats} sièges, votre groupe détient la majorité absolue.`:p.seats>0?`Avec ${p.seats} sièges (${partyStatus(p)}), il vous manque ${51-p.seats} voix pour atteindre 51.`:`Avec 0 siège, visez le seuil national de 4 % aux prochaines législatives (${date(s.leg-1)}).`
  else if(key==='voteRule')example='25 Pour, 24 Contre et 2 abstentions = 51 présents → la loi passe. À 25 Pour et 25 Contre → rejetée.'
  else if(key==='budget'||key==='deadline_budget')example=`Dette actuelle : ${fmt(s.m.debt,2)} Md C (${fmt(debtPct(s.m))} % du PIB). Coupon moyen : ${fmt(s.m.coupon,2)} %.`
  else if(key==='dossier')example=s.gov?`Gouvernement : ${s.parties[s.gov.pm].leader} (${seats(s,allies(s.gov))} voix). Vous êtes ${inPower(s)?'en majorité':'en opposition'}.`:'Pays en affaires courantes.'
  else if(key==='migration')example=`${fmt(s.demo.residents/1e6,2)} M résidents · ${fmt(s.demo.residents*s.demo.activeShare/1e6,2)} M actifs · ${fmt(s.demo.voters/1e6,2)} M électeurs.`
  else if(key==='deadline_leg')example=`Prochaines législatives : ${date(s.leg-1)} (dans ${Math.max(0,s.leg-s.t)} trimestre(s)).`
  else if(key==='deadline_pres')example=`Prochaine présidentielle : ${date(s.pres-1)} (dans ${Math.max(0,s.pres-s.t)} trimestre(s)).`
 }
 return {key,title:base.title,short:base.short,detail:base.detail,example,...deep}
}

// Aperçu d'impact compact avant action (coût PA/budget, flèches ▲/▼, risque)
function impactPreview(spec={}){
 const tags=[]
 if(spec.ap!==undefined)tags.push(`<span class="impTag impCost">${spec.ap} PA</span>`)
 if(spec.money)tags.push(`<span class="impTag impCost">${esc(spec.money)}</span>`)
 if(spec.up)for(const u of spec.up)tags.push(`<span class="impTag impUp">▲ ${esc(u)}</span>`)
 if(spec.down)for(const d of spec.down)tags.push(`<span class="impTag impDown">▼ ${esc(d)}</span>`)
 if(spec.risk)tags.push(`<span class="impTag impRisk">⚠ ${esc(spec.risk)}</span>`)
 return tags.length?`<div class="impactRow" aria-label="Aperçu d’impact">${tags.join('')}</div>`:''
}
