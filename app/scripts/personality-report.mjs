import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {ROOT,REPO} from './lib/personality-experiments.mjs';
import {JOURNEY_REGIONS,JOURNEY_RULESET} from '../src/content/v2/journey.js';
import {regionName,objectiveName} from '../src/content/v2/named-content.js';
import {conditionText} from '../src/ui/v2/presenters.js';
import {rewardDescriptors} from '../src/ui/v2/RewardIcons.js';
const read=f=>JSON.parse(fs.readFileSync(path.join(ROOT,f+'.json')));
const rows=read('stable-72').rows;
const win=rs=>rs.filter(r=>r.outcome==='victory').length;
const table=(head,rs)=>[head.join(' | '),head.map(()=>'---').join(' | '),...rs.map(r=>r.join(' | '))].map(s=>'| '+s+' |').join('\n');
const profiles=table(['Profil','journey.10 / 12','journey.11 / 12'],['rapide','prudent','opportuniste'].map(p=>[p,...['baseline','selected'].map(v=>win(rows.filter(r=>r.variant===v&&r.profile===p)))]));
const difficulty=table(['Difficulté','journey.10 / 12','journey.11 / 12'],['normal','hard','extreme'].map(d=>[d,...['baseline','selected'].map(v=>win(rows.filter(r=>r.variant===v&&r.difficulty===d)))]));
const downstream=[];
for(const v of ['baseline','selected'])for(const region of ['highlands','canaan']){
 const rr=rows.filter(r=>r.variant===v),stages=rr.flatMap(r=>r.stages.filter(s=>s.entry.region===region));
 const uses=rr.flatMap(r=>r.equipmentUses).filter(u=>u.region===region);
 const recruits=rr.flatMap(r=>r.events).filter(e=>e.type==='assigned'&&e.region===region&&e.cardId.startsWith('recruit-'));
 downstream.push([v==='baseline'?'journey.10':'journey.11',region==='highlands'?'Rémat':'Canaan',stages.length,stages.reduce((n,s)=>n+s.entry.hp,0),stages.reduce((n,s)=>n+s.entry.supplies,0),uses.length,uses.filter(u=>u.madeReady).length,recruits.length]);
}
const report=`# Personnalité des régions — résultats du 30 octobre 2026

Intégration terminée en **${JOURNEY_RULESET}**. Trois familles retenues : sécurisation à Sarel, récupération à Tazir, investissement à Méren. Les essais de Canaan ne sont pas retenus. Aucun objectif de taux identiques entre profils.

## Règles livrées

| Région | Modification et compromis |
| --- | --- |
| Sarel | La première réussite révèle la Source : 4 soins pour les membres vivants de toute la caravane, maximum 2 par membre, surplus perdu. Condition totale 8 conservée. Les soins ne ressuscitent pas les épuisés. L’accès exige toujours un détour et des vivres. |
| Tazir | Puits présent dès l’entrée. Troisième approche : Science 4 et Travail 3 pour 4 soins dans la caravane. Les deux approches de vivres restent disponibles, mais leurs gains ne se cumulent pas avec les soins. Recrue puis grenier deviennent les premières offres de remplacement. |
| Méren | Porte révélée après la première réussite : Science 5 et Travail 2 pour proposer Science +2 à un participant survivant. Ancien gain Passage et blessure de réussite retirés sur ce lieu ; danger local dès la deuxième résolution incomplète, 1 blessure au plus robuste. Travail +2 vient ensuite dans la réserve. Le seuil principal continue de croître jusqu’à +4. |
| Namar / Kédran / Rémat / Canaan | Mécaniques de journey.10 conservées. Namar permet le départ direct ; Kédran propose Passage et Ouvrage ; Rémat garde le gel sur le plus robuste ; Gardes −2 et Audience −6 restent à Canaan. |

**Arbitrage du design confirmé le 30 octobre : un équipement +2 Travail donne aussi +2 d’influence générale.** Même règle pour Science/Guerre. Il ne satisfait pas une condition dans un autre domaine. Renforcements temporaires inchangés. La phrase contraire de la consigne régionale est corrigée, sans changement de formule du moteur.

Sept régions, cinq étapes, quatre parcours, quatre secondaires simultanés dont un exceptionnel initial et fini. Affectations, famine, ordre des effets et persistance conservés. Les cartes de route et les fiches principales annoncent désormais les bénéfices et risques concrets. Aucun nouvel asset ni changement du prototype.

## Protocole

Référence journey.10 figée avant travail dans app/work/region-personalities-2026-10-29/reference ; variantes copiées et figées séparément. 122 états naturels reconstruits depuis les 36 voyages de la précédente campagne. Les diagnostics régionaux utilisent deux entrées naturelles par région, choisies parmi les plus éprouvées, puis leur clone blessé (−2 PV par vivant, minimum 1). Ces clones sont **fabriqués**, conservent cartes, équipements et vivres et respectent les invariants ; ce ne sont pas des fréquences d’états humains.

Familles isolées : 64 sorties/fins régionales ; deux essais de Canaan de 32 fins chacun (accès initial aux Gardes, puis réduction −4) ; 22 contrôles Namar/Kédran/Rémat. Bifurcation Tazir/Méren : 32 voyages depuis deux mêmes états avant choix, naturels puis blessés ; mêmes états parents entre variantes et routes. Confirmation de 32 voyages supplémentaires avec traversée directe après la région médiane. Un premier essai combiné de 32 voyages, avec déplacement des Gardes, reste exploratoire et ne représente pas le contenu livré.

Confirmation complète : **36 voyages de référence + 36 du candidat**, quatre parcours × trois difficultés × trois profils, graine 42 et bannière watchers fixes. Les deux versions emploient la même politique regional.1, adaptation visible de la politique objectives.4. Les profils partagent encore un cœur glouton : ils ne représentent pas trois populations humaines indépendantes. Aucun réglage après observation de ces 72 issues.

Toutes les commandes sont contrôlées, les cartes conservées et les rejeux comparés. Zéro limite d’actions ou de temps dans les 72 voyages. En difficulté normale, 24 exécutions sont également comparées au moteur ordinaire avec snapshots et protection des entrées. Les 36 candidats sont ensuite rejoués sur le moteur de production journey.11 ; résultats identiques.

## Résultats globaux

${profiles}

Total : **8/36 → 10/36**, avec un recul du prudent. Ces valeurs ne sont pas comparables directement au précédent 18/36, 12/36, 6/36 : volume, politique et couple graine/bannière diffèrent.

${difficulty}

La vitesse reste avantagée et l’extrême n’a aucune victoire dans ce petit ensemble. Aucune conclusion statistique sur la supériorité universelle d’une route ou un taux humain.

## Avantages et contre-exemples régionaux

- **Sarel, états blessés, détour ciblé** : sorties 1/2 → 2/2 ; PV finaux cumulés 16 → 40 et soins totaux 5 → 14. La source atteint enfin les blessés hors de son groupe. Les soins totaux comprennent le camp ; ils ne sont pas tous imputables à la source. Sur les mêmes états, le direct conserve 34 PV et deux sorties : se soigner reste un arbitrage.
- **Tazir, états blessés, puits ciblé** : sorties 1/2 → 2/2 ; PV 15 → 31 et soins totaux 3 → 10. Sur les entrées naturelles, deux sorties des deux côtés et PV 45 → 52. Le gain n’est pas automatique : à la bifurcation complète, deux victoires des deux côtés avec moins de PV finaux dans certains cas du candidat.
- **Méren, états blessés, équipement ciblé** : une sortie avec le candidat contre zéro auparavant. Cela démontre une possibilité de récupération du parcours, pas sa rentabilité générale. Les détours et la repioche restent coûteux.
- **Méren, bifurcation naturelle, politique régionale puis rapide** : deux victoires de référence contre zéro avec le candidat, malgré davantage d’affectations équipées. Le bot poursuit plusieurs secondaires, y compris l’exceptionnel et d’autres gains. Cette régression est conservée dans les preuves.
- **Même bifurcation, sortie directe ensuite** : deux victoires des deux côtés sur les parents naturels ; dans les cas blessés, deux victoires des deux côtés et PV finaux cumulés 26 → 35. Les équipements rendent un objectif prêt dans 2 → 5 affectations. Cela montre leur utilité conditionnelle, sans effacer le contre-exemple précédent.
- **Kédran inchangé** : sur l’entrée blessée contrôlée, le direct échoue, Passage permet de sortir (17 PV après camp), Passage + Ouvrage également (14 PV). Sur l’entrée naturelle, la double préparation échoue tandis que le direct et Passage sortent. La préparation n’est donc pas une obligation rentable partout.
- **Rémat inchangé** : sur l’entrée blessée contrôlée, direct échoue, Passage ou les deux protections permettent la sortie. L’ablation fabriquée des équipements ne change pas ces six issues : ce test seul ne démontre pas une dépendance au matériel.
- **Canaan** : Gardes initialement accessibles retirent une offre de nourriture et n’améliorent pas les quatre états naturels testés. Gardes −4 plutôt que −2 donnent exactement les mêmes issues et tours avec les quatre tactiques testées. Deux variantes rejetées. Dans le témoin, direct 4/4, Gardes 3/4, Itinéraire 3/4, les deux 2/4 : le départ immédiat reste souvent préférable.

## Usage dans la suite du voyage

${table(['Version','Étape','Entrées','PV cumulés à l’entrée','Vivres cumulés','Affectations équipées','Dont objectif rendu prêt','Affectations de recrues'],downstream)}

Les populations qui atteignent ces étapes diffèrent : **ces sommes ne sont pas des effets causaux appariés**. Les affectations équipées ne prouvent pas que le détour initial était rentable. « Rendu prêt » compare l’évaluation avec et sans le modificateur de cet équipement au même instant. Les journaux détaillés conservent les cartes, domaines, PV, vivres, protections, tours, seuils, blessures, soins, épuisements, pertes et commandes. Les recrues entrent en défausse et leur emploi ultérieur est observé, sans gain immédiat de main artificiel.

## Vérifications et reprise

Les preuves sont sous app/work/region-personalities-2026-10-29 : regional-comparisons.json, bifurcation-selected.json, bifurcation-direct-onward.json, controls.json, final-window.json, final-value.json, stable-72.json et production-journey11-replay.json. Les anciennes preuves restent intactes. Les variantes exploratoires all/timing ne doivent pas servir de candidat final ; selected correspond aux trois seules familles retenues.

Sauvegardes journey.10 et journey.9 conservées en fixtures distinctes, refus atomique sous journey.11. Quatre parcours complets de production alimentent les fixtures courantes ; cinq décisions de soins/équipement sont restaurées dans le contrôle de production, et un préfixe Kédran conserve la couverture d’investissement. Aucune migration silencieuse.

Suite complète : **203/203 tests**. UI : neuf vues de plateau et neuf fiches principales (1140/825/390 px), six vues de décisions soins/équipement, trois traces du gel robuste, clic, glisser-déposer, reprise et bilan ; aucune erreur console ou réseau. Trois captures ont été inspectées visuellement, dont soins et fiche principale à 390 px. Voir tests-full.log et ui/checks.json. Le script UI utilise un serveur local éphémère et une sauvegarde isolée, sans partie utilisateur. Sources web mises à jour ; ZIP Windows 0.4.4 antérieur, aucun paquet ni publication demandés.

## Ajustements restant à valider

1. Faire jouer les choix soins/vivres à Tazir et le détour de Sarel avec des caravanes diversement blessées. Vérifier la compréhension du plafond de deux soins et du surplus perdu.
2. À Méren, tester le renoncement après un premier équipement utile ; améliorer ensuite la politique pour distinguer investissement précis et nettoyage de tous les lieux. Une expérience de bot séparée devra garder les règles fixes. Ne pas utiliser la baisse du prudent pour modifier plusieurs familles en même temps.
3. Pour Canaan, construire des entrées proches du seuil où −2 ou −6 raccourcissent réellement le passage, en incluant le coût de repioche, avant de proposer un nouveau chiffre. Les essais présents ne justifient pas une hausse des réductions.
4. Élargir graines/bannières seulement pour une prochaine décision d’équilibrage. Ces simulations démontrent des fonctionnements et des contre-exemples ; elles ne prouvent ni plaisir, ni rétention, ni taux de victoire humain.
`;
fs.writeFileSync(path.join(REPO,'plans/personnalite-regions-resultats-2026-10-30.md'),report);
const catalogue=['# Catalogue des objectifs — journey.11, 30 octobre 2026','', 'Catalogue dérivé du contenu actif ; les approches sont exclusives. Équipement +2 domaine = aussi +2 influence générale.',''];
for(const r of Object.values(JOURNEY_REGIONS)){
 catalogue.push(`## ${regionName(r)}`, '',`Principal : ${conditionText(r.main.condition,r.main)}.`, '',table(['Ordre','Lieu','Condition','Gains'],r.encounters.flatMap((o,i)=>(o.approaches??[o]).map(a=>[i+1,objectiveName(r,o)+(a===o?'':' — '+a.name),conditionText(a.condition,o),rewardDescriptors(a,1).map(r=>r.text).join(' ')]))), '');
}
fs.writeFileSync(path.join(REPO,'design/catalogue-objectifs-journey11-2026-10-30.md'),catalogue.join('\n'));
const files=[];
function collect(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,entry.name);if(entry.isDirectory())collect(p);else files.push(p);}}
collect(path.join(ROOT,'reference'));collect(path.join(ROOT,'engines'));
for(const name of ['stable-72','regional-comparisons','bifurcation-selected','bifurcation-direct-onward','controls','final-window','final-value','production-journey11-replay','pending-decisions-journey11'])files.push(path.join(ROOT,name+'.json'));
files.push(path.join(ROOT,'ui/checks.json'),path.join(ROOT,'tests-full.log'));
for(const file of ['app/src/content/v2/journey.js','app/src/content/v2/regional-personalities.js','app/scripts/lib/regional-profiles.mjs','app/scripts/lib/personality-experiments.mjs'])files.push(path.join(REPO,file));
fs.writeFileSync(path.join(ROOT,'manifest-sha256.json'),JSON.stringify(files.map(file=>({file:path.relative(REPO,file).replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(file)).digest('hex')})),null,2));
console.log('Report, active catalogue and source/evidence hashes written');
