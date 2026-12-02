import fs from 'node:fs';import path from 'node:path';import {createHash} from 'node:crypto';
const root=path.resolve('app/work/objectives-rebalance-2026-10-29'),load=name=>JSON.parse(fs.readFileSync(path.join(root,name+'.json')));
const protection=load('protection'),prevention=load('protection-prevention'),exceptional=load('exceptional'),frost=load('frost-matched-waves'),stable=load('stable-36'),policy=load('policy-objectives.4-seed42'),policy3=load('policy-v3-seed7');
const sum=(a,f)=>a.reduce((n,r)=>n+f(r),0),mean=(a,f)=>(sum(a,f)/a.length).toFixed(1);
const table=(headers,rows)=>['| '+headers.join(' | ')+' |','| '+headers.map(()=> '---').join(' | ')+' |',...rows.map(r=>'| '+r.join(' | ')+' |')].join('\n');
const pRows=[];for(const v of ['objectives.2','objectives.4']){const a=policy.rows.filter(r=>r.profileVersion===v);pRows.push([v,a.length,a.filter(r=>r.final.phase==='won').length,sum(a,r=>r.exceptional),sum(a,r=>r.losses),sum(a,r=>r.exhaustions)]);}
const protectionRows=[];for(const region of ['salt-region','marsh'])for(const variant of ['baseline',region==='salt-region'?'protection-namar':'protection-sarel'])for(const strategy of region==='salt-region'?['direct','one']:['direct','one','several']){
 const a=protection.rows.filter(r=>r.region===region&&r.variant===variant&&r.strategy===strategy),b=prevention.rows.filter(r=>r.region===region&&r.variant===variant&&r.strategy===strategy);
 protectionRows.push([region,variant,strategy,a.length,mean(a,r=>r.turnsInRegion),mean(a,r=>r.final.supplies),sum(a,r=>r.losses),sum(b,r=>r.hpAvoided)]);
}
const exRows=[];for(const region of ['salt-region','canaan'])for(const variant of ['baseline',region==='salt-region'?'convoi':'audience'])for(const strategy of region==='salt-region'?['direct','exceptional']:['direct','exceptional','guards-direct','guards-exceptional']){
 const a=exceptional.rows.filter(r=>r.region===region&&r.variant===variant&&r.strategy===strategy);
 exRows.push([region,variant,strategy,a.length,mean(a,r=>r.turnsInRegion),mean(a,r=>r.final.supplies),sum(a,r=>r.damage),sum(a,r=>r.actualReward.supplies),sum(a,r=>r.actualReward.equipment),sum(a,r=>r.actualReward.reduction)]);
}
const stableRows=[];for(const profile of ['rapide','prudent','opportuniste'])for(const variant of ['baseline','gel']){
 const a=stable.rows.filter(r=>r.profile===profile&&r.variant===variant),hits=a.flatMap(r=>r.events).filter(e=>e.region==='highlands'&&e.type==='damage'&&e.source==='main-wave');
 stableRows.push([profile,variant,a.length,a.filter(r=>r.final.phase==='won').length,hits.length,hits.filter(e=>e.after===0).length,sum(a,r=>r.final.burned)]);
}
const bad=stable.rows.filter(r=>r.variant==='gel').map(r=>({after:r,before:stable.rows.find(b=>b.variant==='baseline'&&b.profile===r.profile&&b.route===r.route&&b.difficulty===r.difficulty)})).filter(p=>p.after.final.hp<p.before.final.hp);
const frostLosses=v=>sum(frost.rows.filter(r=>r.variant===v),r=>r.waveExhaustions);
const limits=[...protection.rows,...exceptional.rows,...policy.rows,...stable.rows].filter(r=>r.limit).length;
const report=`# Rééquilibrage des objectifs — livraison journey.10

29 octobre 2026. Exécution de [la consigne](consignes-reequilibrage-objectifs-journey9.md). Sources web actualisées ; Windows 0.4.4 reste en journey.8. Aucun ZIP produit, aucune publication ni commit global.

## Décision livrée

Une seule règle du joueur change : **à Rémat, le gel périodique vise le plus robuste de chaque groupe engagé, au lieu du plus fragile**. Fréquence inchangée : tous les deux tours. Dégât inchangé : 1 PV. Passage supprime toujours le coût d’entrée ; Ouvrage protège toujours les groupes secondaires, pas le principal. Le danger local de l’exceptionnel de Rémat reste sur le plus fragile.

Règles versionnées en **canaan.v2.journey.10**. Les sauvegardes journey.9 et journey.8 restent refusées et préservées, sans migration. Les fixtures journey.9 ont été conservées, et de nouvelles fixtures journey.10 ont été ajoutées. Préparatifs facultatifs, engagements irréversibles, cinq étapes/sept régions/quatre parcours, quatre secondaires et famine restent inchangés. Aucun gain ou seuil principal n’a été augmenté.

Une politique de simulation **objectives.4** estime la réserve de vivres, le retour des participants après repioche et la croissance future du seuil avant d’investir. Cette politique n’est pas une règle du joueur et n’ajoute aucune ressource.

## 1. Politique, à règles journey.9 constantes

Premier essai objectives.3 : 12 paires de voyages, graine 7/builders, quatre parcours et trois difficultés. Résultats identiques à objectives.2 : quatre victoires et 16 réussites exceptionnelles par politique. La réserve estimée restait permissive ; cette absence d’amélioration est conservée dans les preuves.

Second essai : 12 paires, graine 42/watchers, mêmes parcours/difficultés. Objectives.4 ajoute la croissance pendant l’investissement/repioche et deux tours de marge. Les commandes légales, tirages et règles restent ceux du joueur.

${table(['Politique','Voyages','Victoires','Exceptionnels réussis','Pertes famine','Épuisements'],pRows)}

Cas révélateur : Sarel/Tazir, normal, graine 42/watchers. Objectives.2 investit dans l’Audience et disparaît ; objectives.4 y renonce et gagne. Sur Sarel/Méren, même couple et difficulté, les deux gagnent mais objectives.4 évite un investissement exceptionnel. Le gain n’est pas généralisé à tous les cas : les épuisements agrégés augmentent légèrement. Les motifs de renoncement et les estimations sont enregistrés par commande.

La prévision est une heuristique : main, défausse et groupes visibles, moyenne de contribution visible et deux renouvellements estimés pour les vainqueurs. Elle n’inspecte ni le contenu ni l’ordre caché de pioche. Elle ne résout pas les combinaisons optimales de pouvoirs et ne garantit pas une durée réelle.

## 2. Accès aux protections — variantes rejetées

18 états de départ : neuf Namar et neuf Sarel, issus des couples 7/builders, 42/watchers, 113/conquerors, en trois difficultés. Comparaison de départ direct, une protection pertinente et, à Sarel, deux protections. Le départ direct de ces diagnostics ignore explicitement les secondaires ; il est plus strict que le profil rapide général, qui peut encore choisir une occasion.

Variantes isolées : Tour de Namar Guerre 4 + Science 3 → Guerre 3 + Science 2 ; repérage de Sarel Science 6 → Science 4. Seuils des principaux constants. Les deux variantes ne sont jamais combinées. 90 sorties régionales mesurées, jusqu’à l’entrée suivante.

${table(['Région','Variante','Stratégie','Cas','Tour de sortie moyen','Vivres entrée suivante','Pertes famine','PV évités par protection*'],protectionRows)}

*Audit des mêmes commandes depuis leur véritable état précédent, avec seulement les liens protecteurs du principal désactivés dans un contre-calcul d’une commande. Ce n’est pas une trajectoire alternative cumulative. Les boucliers/interceptions restent actifs ; l’écart mesure les PV évités sur ces commandes, pas des pertes futures garanties évitées.

Namar : une protection coûte ici un tour et un vivre de plus, mais supprime le coût d’entrée et évite 48 PV sur neuf trajectoires protégées. L’allégement de sa condition ne change aucun résultat de ces cas. Sarel : les caravanes retenues peuvent sortir directement au premier tour ; une protection ne peut pas économiser une vague qui n’aura pas lieu. Attendre les protections peut coûter de la famine, même avec une condition moins élevée. Cela ne prouve pas l’inutilité du repérage sur une caravane plus faible ou une arrivée différente.

**Décision : conserver les conditions actuelles.** Ces essais n’étayent pas une baisse de condition et n’autorisent pas à rendre les protections obligatoires.

## 3. Exceptionnels — coût réel et variantes rejetées

Namar : neuf états initiaux et deux stratégies, condition actuelle face à Travail 6 + Science 4 au lieu de 8 + 5, minimum trois membres inchangé. Audience : les cinq états naturels du diagnostic précédent, avant tout engagement exceptionnel ; direct/Audience et investissement dans les Gardes avant direct/Audience. Les Gardes sont obtenus par commandes normales, y compris accès à leur offre, jamais ajoutés gratuitement. Aucun de ces cinq états ne possède déjà Passage.

Audience testée à Science 7 + Travail 6 au lieu de 9 + 7, minimum trois membres conservé ; réduction −6 inchangée et cumul possible avec Gardes −2. Les variantes Namar et Audience sont indépendantes. 76 sorties/fins de voyage ciblées.

${table(['Région','Variante','Stratégie','Cas','Tour de sortie moyen','Vivres conservés','Blessures PV','Vivres exceptionnels appliqués','Équipements exceptionnels','Seuil retiré par exceptionnel'],exRows)}

Point important de méthode : la première politique ciblée utilisait mal les renforcements sur l’objectif exceptionnel. La politique d’intervention corrigée les joue sur l’objectif poursuivi, sans tricher sur la pioche. À règles inchangées, le convoi actuel peut alors sortir en moyenne au tour 3,3, avec davantage de vivres et son équipement conservé. Pour 7/builders, il sort au tour 4 dans les trois difficultés, contre 12 dans l’ancien diagnostic ciblé. **Les 9 à 13 tours précédemment annoncés n’étaient donc pas un coût intrinsèque du contenu.** Les autres couples incluent des bannières différentes de l’ancien diagnostic ; ils ne permettent pas d’attribuer chaque écart à la seule politique.

À Namar, l’allégement de condition réduit encore un peu le délai/blessures, mais l’objectif actuel est déjà rentable dans ces cas avec les bons pouvoirs ; cela ne justifie pas de l’aplanir. À Canaan, le direct corrigé gagne les cinq contre-épreuves, au tour régional moyen 2,6 ; Audience actuelle : 4,4 ; Audience allégée : 4,0. Ajouter les Gardes coûte aussi des tours et des vivres. Le cumul −8 fonctionne, mais ne garantit pas un bon investissement. Les moyennes sont des tours régionaux de sortie ; certains états commencent au tour 2, et non au début de Canaan.

Équipement offert, porteur effectif, retour en défausse, renouvellement de main et composition à l’entrée suivante sont conservés dans les traces. Les récompenses affichées sont distinguées des vivres effectivement appliqués et des vivres encore présents au départ. Aucune guérison de groupe n’a été convertie en gain gratuit.

**Décision : ne retenir aucune baisse des conditions exceptionnelles et aucune nouvelle récompense.** L’Audience reste à éprouver avec des humains et des politiques utilisant mieux les pouvoirs ; on ne peut plus défendre son équilibre à partir des seuls anciens contre-exemples, ni conclure à une domination universelle sans comparer davantage de compositions.

## 4. Gel de Rémat — variante retenue

Neuf états naturels juste avant une vague, même préfixe de commandes et même composition. Cible fragile → robuste, sans toucher fréquence, amplitude, protections ou danger local. Épuisements immédiats dus à cette vague : **${frostLosses('baseline')} → ${frostLosses('gel')}**. Le gel reste létal dans quatre cas ; les groupes à un seul membre fragile ne bénéficient pas magiquement d’une autre victime. Chaque variante est poursuivie jusqu’à Canaan ou défaite avec les commandes publiques.

Élargissement : 36 voyages candidats, quatre parcours × trois difficultés × trois profils, graine 42/watchers. Baselines appariées rejouées : 24 journaux rapide/prudent existants et les 12 nouveaux journaux opportunistes objectives.4 de la phase politique. Pas de matrice générale de 108 relancée. Douze journaux candidats en normal sont également comparés au moteur ordinaire avec snapshots et entrées protégées.

${table(['Profil','Cible','Voyages','Victoires','Blessures de gel','Épuisements dus au gel','Pertes famine finales'],stableRows)}

Les issues restent identiques, mais les épuisements dus au gel passent de 21 à 9, et les pertes de famine du rapide de 88 à 81. Il n’y a pas d’égalisation artificielle des profils : sur ce couple unique, le rapide reste devant. Aucun taux humain ni effet de bannière n’est déduit de ces effectifs.

Contre-exemples : le ciblage robuste ne maximise pas tous les résultats de santé. Les cas suivants finissent avec moins de PV :

${bad.map(({before,after})=>`- ${after.profile}, ${after.route}, ${after.difficulty}, 42/watchers : ${before.final.hp} → ${after.final.hp} PV, issue ${after.final.phase} dans les deux cas.`).join('\n')}

**Décision : retenir le ciblage robuste**, comme réglage mesuré qui réduit le retrait immédiat des fragiles et maintient un danger réel. Cela ne constitue pas une déclaration d’équilibrage humain achevé.

## Vérifications et traçabilité

- Suite complète : **198/198** tests réussis. Contrôles de syntaxe réussis.
- 36 journaux candidats rejoués avec journey.10 de production : même phase, tours, vivres, PV, membres, équipement, pertes et seuil final ; entrées régionales enregistrées.
- Tests dédiés : cible robuste, groupe d’un seul membre restant vulnérable, soins/équipements et protections conservés, refus atomique des sauvegardes journey.9, prévision indépendante de l’ordre caché de pioche.
- UI isolée : Rémat en 1140/825/390 px, trois traces du gel dont mouvement réduit en 390 px, clic/glisser-déposer, reprise de sauvegarde et écran final ; zéro erreur JS/HTTP. Partie utilisateur préservée.
- Limites calculées : ${limits} dans les lots définitifs. Une limite serait classée séparément, sans faux blocage ni défaite.

Une première version des interventions laissait le prétendu « direct » choisir des secondaires et n’exploitait pas correctement les pouvoirs ciblés. Ses sorties sont conservées sous *-interventions1.json, mais ne fondent pas les décisions ci-dessus. Les lots définitifs indiquent « goal interventions.2 ». Les résultats défavorables aux hypothèses et les deux versions de prévision sont conservés.

Les scripts rebalance-*.mjs, les préfixes de commandes et les états hachés rendent les comparaisons reproductibles depuis les copies figées de journey.9. Le dossier app/work/objectives-rebalance-2026-10-29/ contient les sources expérimentales, résultats JSON, audit des protections, journaux et captures. Les anciens outils journey.9 refusent désormais de réécrire leurs preuves avec journey.10.

## Suite recommandée

Faire jouer Namar et l’Audience sans accompagnement : coût d’engagement compris, usage des pouvoirs, temps de repioche, raisons de renoncer. Tester Rémat sur la durée : la perte d’un fragile paraît-elle moins automatique sans rendre les décisions faciles ? L’avantage général de la vitesse reste à étudier ; ce lot n’a changé ni famine, ni consommation, ni seuil principal pour le masquer.

Avant un nouveau réglage de l’Audience, distinguer manque d’utilité de sa récompense et mauvaise utilisation des pouvoirs ; tester une seule hypothèse de récompense pertinente pour le final. Pour les soins inutilisables, une alternative devrait remplacer le gain, pas s’y ajouter gratuitement. Ces pistes restent non intégrées. Aucun contenu de campagne, antagoniste ni chantier narratif ajouté.
`;
fs.writeFileSync('plans/reequilibrage-objectifs-resultats-2026-10-29.md',report);
const files=[];function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())walk(p);else files.push({path:path.relative(root,p).replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(p)).digest('hex')});}}
walk(path.join(root,'engines'));
for(const name of ['rebalance-profiles.mjs','rebalance-profiles-v3.mjs','rebalance-experiments.mjs']){const p=path.resolve('app/scripts/lib',name);files.push({path:p,sha256:createHash('sha256').update(fs.readFileSync(p)).digest('hex')});}
fs.writeFileSync(path.join(root,'evidence-manifest.json'),JSON.stringify({productionRuleset:'canaan.v2.journey.10',baseRuleset:'canaan.v2.journey.9.experiment-baseline',profile:'objectives.4',interventions:'goal interventions.2',files},null,2));
fs.writeFileSync(path.join(root,'summary.json'),JSON.stringify({policy:pRows,protections:protectionRows,exceptional:exRows,stable:stableRows,adopted:{region:'highlands',targetBefore:'fragile',targetAfter:'robust',period:2,amount:1},limits},null,2));
console.log('Rebalance report and evidence manifest written');
