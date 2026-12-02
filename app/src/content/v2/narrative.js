// Textes du corpus éditorial du 27 octobre 2026, relus contre les illustrations actuelles.
import { cardDefinitionId } from "./named-content.js";
const entries = {
  "card:m1": {
    "name": "Gardienne de la caravane",
    "text": "Elle reconnaît chacun à sa démarche, même de dos, même dans la poussière. Lorsqu’une silhouette manque, elle s’arrête."
  },
  "card:m2": {
    "name": "Gardien du passage",
    "text": "Il se tient près des passages étroits et laisse les autres défiler devant lui. On lui garde toujours une place au feu."
  },
  "card:m3": {
    "name": "Champion de la route",
    "text": "Les enfants lui demandent de raconter ses combats. Il préfère leur expliquer comment faire une toupie avec un noyau."
  },
  "card:m4": {
    "name": "Héraut de la marche",
    "text": "Elle porte le cor à ses lèvres avant que les conversations ne s’éteignent. Elle aime entendre, au loin, une autre voix reprendre son appel."
  },
  "card:m5": {
    "name": "Archiviste du camp",
    "text": "Elle conserve les recettes avec les récits et les noms des anciens. Un peuple doit pouvoir se souvenir du goût des jours heureux."
  },
  "card:m6": {
    "name": "Veilleur des étoiles",
    "text": "Il connaît le ciel mieux que les visages autour du feu. Il apprend pourtant les noms des enfants qui viennent s’asseoir près de lui."
  },
  "card:m7": {
    "name": "Arpenteur des salines",
    "text": "Il mesure les distances en pas et les raconte en journées. Dans ses récits, il prévoit toujours un endroit où s’asseoir à l’ombre."
  },
  "card:m8": {
    "name": "Éclaireuse des lueurs",
    "text": "Elle sait distinguer une lampe d’un reflet à une distance qui fait discuter les autres. De près, elle a parfois besoin qu’on lui retrouve son couteau."
  },
  "card:m9": {
    "name": "Artisan du pont",
    "text": "Il passe le pouce sur chaque pièce qu’il assemble. Il dit que les mains reconnaissent les défauts dont les yeux se contentent."
  },
  "card:m10": {
    "name": "Bâtisseur de cité",
    "text": "Elle dessine des cours ombragées dans la poussière des haltes. Elle commence toujours par la place où les voisins pourront se retrouver."
  },
  "card:m11": {
    "name": "Collecteur de pierres",
    "text": "Il choisit les pierres avec la patience de ceux qui en ont porté toute leur vie. Il espère que les plus belles trouveront un jour leur place autour d’une porte."
  },
  "card:m12": {
    "name": "Scribe de la caravane",
    "text": "On lui dicte des lettres pour ceux dont on ignore l’adresse. Elle les recopie soigneusement et réserve de la place pour les réponses."
  },
  "card:salt-porter": {
    "name": "Porteur des salines",
    "text": "Il porte toujours un peu plus que sa part. Quand on le lui fait remarquer, il répond que les petits doivent garder leurs forces pour grandir."
  },
  "card:salt-scout": {
    "name": "Éclaireuse du sel",
    "text": "Elle enveloppe ses pieds avec un soin jaloux. Elle rêve d’un sol frais où marcher pieds nus sans avoir à regarder devant elle."
  },
  "card:marsh-guide": {
    "name": "Guide des roseaux",
    "text": "Il s’interrompt au milieu des phrases pour écouter l’eau. Ses compagnons attendent : la dernière fois, il a entendu une barque bien avant de la voir."
  },
  "card:marsh-builder": {
    "name": "Charpentière des digues",
    "text": "Elle porte sur une cordelette les mesures de son ancienne maison. Elle en garde les dimensions pour le jour où elle pourra rebâtir."
  },
  "card:pass-guard": {
    "name": "Veilleur du col",
    "text": "Il entretient une petite flamme à l’abri des pierres. Il se souvient de la nuit où une lumière semblable lui a indiqué le chemin."
  },
  "card:pass-roper": {
    "name": "Cordière des falaises",
    "text": "Avant chaque traversée, elle vérifie les nœuds en murmurant les noms de ses filles. Puis elle passe la première."
  },
  "card:oasis-guide": {
    "name": "Guide des dunes",
    "text": "Il nomme les dunes comme de vieux voisins, avec leurs humeurs et leurs défauts. Il réserve son nom préféré à celle derrière laquelle il espère voir la mer."
  },
  "card:oasis-water": {
    "name": "Porteuse d’eau",
    "text": "Elle se souvient de chaque personne qui lui a tendu une coupe. Elle espère avoir un jour assez de jarres pour leur rendre à toutes l’hospitalité."
  },
  "card:ruins-scribe": {
    "name": "Scribe des ruines",
    "text": "Il s’attarde sur les fautes gravées dans les pierres. Imaginer un autre scribe se tromper, si longtemps avant lui, le fait sourire."
  },
  "card:ruins-mason": {
    "name": "Maçon des vestiges",
    "text": "Il reconnaît les marques des outils sur les murs anciens. Devant un assemblage particulièrement beau, il retire un instant sa main de la pierre."
  },
  "card:heights-climber": {
    "name": "Grimpeuse des crêtes",
    "text": "Elle prétend ne jamais avoir le vertige. Elle préfère tout de même qu’on admire le paysage après avoir posé les sacs."
  },
  "card:heights-watcher": {
    "name": "Observateur des sommets",
    "text": "Il décrit les vallées à ceux qui ne peuvent pas encore les voir. Il prend soin de distinguer ce qu’il aperçoit de ce qu’il espère."
  },
  "card:canaan-guard": {
    "name": "Garde des portes",
    "text": "Il regarde les mains de ceux qui approchent : mains vides, mains chargées, mains qui en tiennent d’autres. Il écoute ensuite ce qu’ils ont à dire."
  },
  "card:canaan-builder": {
    "name": "Bâtisseuse de Canaan",
    "text": "Elle garde une poignée de graines dans une étoffe nouée. Quand on lui parle de murs, elle demande où tombera leur ombre."
  },
  "card:pathfinder": {
    "name": "Éclaireuse des pistes",
    "text": "Elle laisse des marques assez basses pour les enfants qui suivent. Elle se souvient d’avoir cherché celles des adultes à hauteur de ses yeux."
  },
  "card:field-medic": {
    "name": "Porteur des blessés",
    "text": "Il demande aux blessés de lui raconter ce qu’ils feront à l’arrivée. Il connaît déjà les plans de trois ateliers et d’un jardin."
  },
  "card:cantor": {
    "name": "Chanteuse des veillées",
    "text": "Elle oublie parfois un couplet. Autour du feu, quelqu’un retrouve les paroles, et la chanson continue."
  },
  "card:foreman": {
    "name": "Contremaîtresse",
    "text": "Elle sait qui travaille bien ensemble et qui doit être séparé avant midi. Elle rêve d’un chantier qui durerait assez longtemps pour voir les apprentis devenir maîtres."
  },
  "card:p1": {
    "name": "Appel de la caravane",
    "text": "Le cor repose un instant sur les étoffes. Bientôt, son appel traversera le camp, et chacun cherchera les siens avant le départ."
  },
  "card:p2": {
    "name": "Consigne des armes",
    "text": "Les armes passent de main en main sur la pierre. Avant de confier la sienne, chacun se souvient de la personne qui lui en a appris le maniement."
  },
  "card:p3": {
    "name": "Lecture des signes",
    "text": "Autour du ciel recueilli dans la coupe, les pierres attendent leur interprétation. Chacun espère y trouver un signe qui l’aidera à partir demain."
  },
  "card:p4": {
    "name": "Rituel de la pierre",
    "text": "Elle pose la paume contre la pierre dressée. Les mots lui viennent de sa grand-mère ; elle se demande qui les murmurera après elle."
  },
  "card:p5": {
    "name": "Renvoi au camp",
    "text": "Du feu monte une odeur de soupe claire. Une place a été gardée près de la marmite."
  },
  "card:traveler-balm": {
    "name": "Baume des voyageurs",
    "text": "La recette se transmet avec une recommandation : réchauffer le baume entre ses mains avant de toucher la peau."
  },
  "card:watchfire": {
    "name": "Feu de veille",
    "text": "Le jour baisse sur la vallée, et le veilleur reste près du feu. Derrière lui, on peut dénouer les charges et s’asseoir enfin."
  },
  "card:diversion": {
    "name": "Diversion",
    "text": "Depuis les rochers, il désigne une direction bien loin de celle qu’il surveille du coin de l’œil. En contrebas, la caravane continue d’avancer."
  },
  "card:forced-march": {
    "name": "Marche forcée",
    "text": "Il demande encore une heure de marche. Cette fois, personne ne lui demande ce qu’il a aperçu derrière eux."
  },
  "card:presages": {
    "name": "Lecture des présages",
    "text": "Il cherche dans les replis les signes qu’on lui a appris à reconnaître. Autour de lui, on attend sa parole avec plus d’espoir qu’on ne veut l’avouer."
  },
  "card:night-work": {
    "name": "Travail de nuit",
    "text": "À la lueur de la lanterne, il vérifie encore les liens du chargement. La lune éclaire ceux qui attendent derrière lui, trop fatigués pour parler."
  },
  "card:careful-preparation": {
    "name": "Préparatifs minutieux",
    "text": "On déballe, on compte, on essaie les attaches. Un enfant vérifie très sérieusement que personne n’a oublié le nécessaire pour son petit frère."
  },
  "equipment:guerre": {
    "name": "Équipement Guerre",
    "text": "Les écailles de bronze ont été nettoyées une à une. Celui qui prépare les armes prend son temps, comme pour retarder l’heure où elles serviront."
  },
  "equipment:science": {
    "name": "Équipement Science",
    "text": "Le disque et la tablette passent d’un voyageur à l’autre. À chaque halte, on compare l’ombre du jour aux indications de ceux qui ont appris à la lire."
  },
  "equipment:travail": {
    "name": "Équipement Travail",
    "text": "La corde, le maillet et la lame attendent sur la pierre. Leur propriétaire sait déjà quel outil il prêtera volontiers et lequel il réclamera avant la nuit."
  },
  "objective:salt-region:main": {
    "name": "Franchir les salines",
    "text": "La blancheur se prolonge jusqu’au ciel. Sous les étoffes, chacun garde contre lui un objet qui vient d’un pays où les choses avaient une couleur."
  },
  "objective:salt-region:granary": {
    "name": "Grenier de sel",
    "text": "Les jarres s’alignent dans l’ombre du grenier, au-dessus de la plaine blanche. Devant les marches, les bêtes attendent qu’on décide de leur chargement."
  },
  "objective:salt-region:passage": {
    "name": "Barrage des pillards",
    "text": "Des troncs barrent la piste, sous les armes de ceux qui tiennent les hauteurs. Au milieu de la file, une main se referme sur l’attache d’un sac."
  },
  "objective:salt-region:bridge": {
    "name": "Pont suspendu",
    "text": "Sous les pas des bêtes, le tablier fléchit au-dessus de l’eau. Sur l’autre rive, il y a assez de terre ferme pour poser enfin tous les sacs."
  },
  "objective:salt-region:stelae": {
    "name": "Tour de guet",
    "text": "Du sommet, les pistes se séparent nettement dans la plaine. Le veilleur abrité sous le toit regarde déjà plus loin que la prochaine halte."
  },
  "objective:salt-region:quarry": {
    "name": "Carrière instable",
    "text": "Des coins de bois dépassent encore des blocs entrouverts. La roche craque parfois sans que personne y touche."
  },
  "objective:salt-region:escort": {
    "name": "Convoi des blessés",
    "text": "La charrette des blessés avance entre les pierres. À chaque cahot, ceux qui marchent près d’elle ralentissent d’instinct."
  },
  "objective:salt-region:spring": {
    "name": "Source éphémère",
    "text": "L’eau se rassemble entre les pierres avant de repartir en un mince ruisseau. On s’attarde à son bruit, en essayant d’oublier toute la plaine sèche autour."
  },
  "objective:salt-region:altar": {
    "name": "Autel de l’aube",
    "text": "La flamme se lève entre les étoffes suspendues, face au soleil naissant. Les voyageurs y confient tout bas ce qu’ils n’osent pas promettre à leurs proches."
  },
  "objective:marsh:main": {
    "name": "Trouver les digues sûres",
    "text": "Les chemins émergent par endroits, puis disparaissent sous une eau immobile. Des voix se répondent dans les roseaux, sans qu’on distingue les maisons."
  },
  "objective:marsh:granary": {
    "name": "Réserve des roseaux",
    "text": "Les réserves attendent sur la berge, entre les roseaux et les bêtes chargées. Près des barques, on discute de ce qu’on pourra emporter sans trop les alourdir."
  },
  "objective:marsh:passage": {
    "name": "Barque des naufragés",
    "text": "La coque abîmée penche dans les roseaux, ses voiles pendantes au-dessus de l’eau. Ceux qui l’entourent cherchent encore ce qu’ils pourront en sauver."
  },
  "objective:marsh:bridge": {
    "name": "Digues fragiles",
    "text": "Des toiles pendent contre les pierres de la digue. Au-dessus de l’eau, le chemin reste juste assez large pour avancer à la suite les uns des autres."
  },
  "objective:marsh:stelae": {
    "name": "Lueurs des passeurs",
    "text": "Les torches se reflètent dans l’eau autour du passage. On cherche du regard celle près de laquelle quelqu’un attend pour montrer la suite du chemin."
  },
  "objective:marsh:quarry": {
    "name": "Atelier sur pilotis",
    "text": "Sous le toit de l’atelier, le métier à tisser fait face à l’eau. Quelqu’un a choisi ce coin de marais pour y reprendre un travail familier."
  },
  "objective:marsh:escort": {
    "name": "Refuge des exilés",
    "text": "Des étoffes tendues entre les pierres donnent un peu d’ombre au bord de l’eau. À l’entrée, on demande aux arrivants s’ils ont mangé."
  },
  "objective:marsh:spring": {
    "name": "Eau des lentilles",
    "text": "La jarre écarte doucement les lentilles d’eau. Sur la berge, les autres récipients attendent déjà leur tour."
  },
  "objective:marsh:altar": {
    "name": "Sanctuaire des brumes",
    "text": "Une petite lumière veille au creux du vieil arbre. Il faut s’approcher entre les racines pour la distinguer dans la brume."
  },
  "objective:pass:main": {
    "name": "Ouvrir le défilé",
    "text": "Le rocher ferme presque tout le passage. Ceux qui poussent contre lui essaient d’imaginer le premier enfant qui pourra courir de l’autre côté."
  },
  "objective:pass:granary": {
    "name": "Vivres sous escorte",
    "text": "Les sacs sont serrés au milieu du groupe. L’un des gardes porte aussi une petite marmite, qu’il protège avec le même soin."
  },
  "objective:pass:passage": {
    "name": "Barrage des sentinelles",
    "text": "Le passage est assez étroit pour qu’une poignée d’hommes le ferme. Plus haut, des silhouettes se découpent sur le ciel."
  },
  "objective:pass:bridge": {
    "name": "Passerelle brisée",
    "text": "Là où le bois manque, le regard tombe jusqu’au fond du ravin. Sur la rive d’en face, les voyageurs paraissent déjà terriblement loin."
  },
  "objective:pass:stelae": {
    "name": "Signaux du sommet",
    "text": "L’étoffe bleue se déploie au-dessus des pierres. Depuis les lacets du chemin, on peut encore lever les yeux pour la retrouver."
  },
  "objective:pass:quarry": {
    "name": "Contreforts de pierre",
    "text": "La pierre et le bois se rejoignent au-dessus du chemin. Sous l’ouvrage, chaque conducteur fait avancer sa bête en surveillant la hauteur de sa charge."
  },
  "objective:pass:escort": {
    "name": "Dernière cordée",
    "text": "La charge de pierre prend presque toute la largeur du sentier. Derrière les bêtes, un homme garde la main contre le bois, comme s’il pouvait retenir tout le convoi."
  },
  "objective:pass:spring": {
    "name": "Citerne de la paroi",
    "text": "Des outres pendent contre la paroi, sous la toile qui recueille l’eau. Ceux qui passent tendent l’oreille pour savoir si elle coule encore."
  },
  "objective:pass:altar": {
    "name": "Autel du col",
    "text": "Les rubans rouges se tendent dans le vent, au bord de l’étroite corniche. Quelqu’un est monté jusque-là pour déposer une offrande."
  },
  "objective:oasis:main": {
    "name": "Retrouver la piste",
    "text": "Sous la lune, quelques traces conduisent vers un tas de pierres. Au-delà, chacun croit reconnaître une direction dans les plis du sable."
  },
  "objective:oasis:granary": {
    "name": "Récolte des palmiers",
    "text": "Des fruits mûrs se cachent encore sous les grandes feuilles. Les enfants discutent déjà de celui qui saura grimper le plus haut."
  },
  "objective:oasis:passage": {
    "name": "Caravane des puits",
    "text": "Autour du puits, les chargements se frôlent et les voix se mêlent. On espère apprendre des autres caravanes quel chemin garde encore de l’eau."
  },
  "objective:oasis:bridge": {
    "name": "Canaux asséchés",
    "text": "Les canaux de pierre traversent le jardin sans y porter d’eau. Près des vannes, on imagine le bruit qu’ils feraient s’ils coulaient de nouveau."
  },
  "objective:oasis:stelae": {
    "name": "Étoiles du désert",
    "text": "Les premières étoiles paraissent au-dessus des palmes. Plusieurs voyageurs tendent le doigt vers le même point du ciel."
  },
  "objective:oasis:quarry": {
    "name": "Puits enseveli",
    "text": "Les cercles de pierre descendent bien plus bas que les voix. Sur les échelles, chacun cherche du pied le barreau suivant avant de quitter le précédent."
  },
  "objective:oasis:escort": {
    "name": "Nomades égarés",
    "text": "Les bêtes s’arrêtent au bord de l’eau et les voyageurs regardent autour d’eux. Il faudra bientôt choisir par où repartir."
  },
  "objective:oasis:spring": {
    "name": "Balise avant la tempête",
    "text": "Le ciel se ferme au ras des dunes. Sur la hauteur, quelques pierres dressées dépassent encore du sable."
  },
  "objective:oasis:altar": {
    "name": "Sanctuaire du sable",
    "text": "La fumée monte de la coupe posée dans le sable. Près d’elle, une corne garde la courbe d’une vie qui a précédé ce voyage."
  },
  "objective:ruins:main": {
    "name": "Ouvrir les portes oubliées",
    "text": "Dans la pénombre, les hommes prennent appui contre le mécanisme de pierre. Une ouverture suffirait pour que ceux qui attendent derrière puissent enfin avancer."
  },
  "objective:ruins:granary": {
    "name": "Réserves enfouies",
    "text": "Des sceaux d’argile ferment encore certaines jarres. Sur les couvercles, des signes distinguent les récoltes."
  },
  "objective:ruins:passage": {
    "name": "Porte scellée",
    "text": "Les traverses retiennent les grands battants de bois. Devant cette porte close, les voyageurs se rassemblent sans savoir qui les a précédés."
  },
  "objective:ruins:bridge": {
    "name": "Galerie des artisans",
    "text": "Sous les étoffes tendues, les artisans se penchent sur leurs établis. Au milieu des murs anciens, le travail a retrouvé sa place."
  },
  "objective:ruins:stelae": {
    "name": "Archives sous les décombres",
    "text": "Les tablettes parlent de récoltes, de mariages et de dettes. Ceux qui vivaient ici pensaient aussi au lendemain."
  },
  "objective:ruins:quarry": {
    "name": "Atelier oublié",
    "text": "Une pièce inachevée repose encore sur l’établi. À côté, l’artisan avait disposé les outils dont il aurait besoin pour la suite."
  },
  "objective:ruins:escort": {
    "name": "Survivants des ruines",
    "text": "Des voyageurs se fraient un chemin entre les décombres et les colonnes brisées. Chacun surveille celui qui marche devant lui pour ne pas perdre la file."
  },
  "objective:ruins:spring": {
    "name": "Citerne antique",
    "text": "La lumière descend par l’ouverture de la voûte et se pose sur l’eau. Une coupe flotte sous les arches, presque immobile."
  },
  "objective:ruins:altar": {
    "name": "Autel des anciens",
    "text": "Le visage brisé reçoit encore la lumière venue d’en haut. Devant lui, une petite flamme donne aux lieux l’air d’attendre quelqu’un."
  },
  "objective:ruins:market": {
    "name": "Marché des caravanes",
    "text": "On y échange du grain, des outils et des nouvelles. Depuis l’aube, une femme demande si quelqu’un a croisé son frère."
  },
  "objective:highlands:main": {
    "name": "Passer la crête",
    "text": "Dans la neige soulevée, la cordée se réduit à quelques silhouettes. Chacun avance en cherchant la trace du pas précédent."
  },
  "objective:highlands:granary": {
    "name": "Provisions de la corniche",
    "text": "Les paniers pendent au-dessus de la pente, près des fruits mis à sécher. Pour les décrocher, il faudra regarder où poser les pieds."
  },
  "objective:highlands:passage": {
    "name": "Sentier des cordées",
    "text": "La file suit le sentier entre le mur et le bord de la pente. Quand une bête s’arrête, tous ceux qui viennent derrière attendent aussi."
  },
  "objective:highlands:bridge": {
    "name": "Corniche fissurée",
    "text": "La fissure court entre les pierres du chemin et le bord du vide. Les conducteurs gardent les bêtes du côté de la paroi."
  },
  "objective:highlands:stelae": {
    "name": "Balises des sommets",
    "text": "Les coupes de métal couronnent les tas de pierres tournés vers la vallée. À cette hauteur, le moindre reflet peut donner à quelqu’un l’envie de continuer."
  },
  "objective:highlands:quarry": {
    "name": "Abri de pierre",
    "text": "Sous la toile, le banc reste à l’abri du vent. Il suffit de le voir pour sentir combien les jambes sont lourdes."
  },
  "objective:highlands:escort": {
    "name": "Dernière ascension",
    "text": "Les marcheurs du fond ne voient plus ceux qui ouvrent la voie. Une voix redescend la pente et demande qu’on les attende."
  },
  "objective:highlands:spring": {
    "name": "Source des neiges",
    "text": "L’eau jaillit sous la glace bleue et tombe entre les rochers. Son bruit accompagne les voyageurs avant même qu’ils aperçoivent le bassin."
  },
  "objective:highlands:altar": {
    "name": "Autel des vents",
    "text": "Les oiseaux tournent autour de la pierre dressée, seuls à paraître à l’aise dans le vent. Au pied des signes gravés, la neige se reforme sans cesse."
  },
  "objective:canaan:main": {
    "name": "Atteindre Canaan",
    "text": "Au-delà de l’eau, la ville s’élève parmi les arbres. Les maisons semblent assez proches pour qu’on commence enfin à les imaginer de l’intérieur."
  },
  "objective:canaan:granary": {
    "name": "Greniers des portes",
    "text": "L’odeur du grain emplit la longue salle entre les grandes jarres. Des mains y reprennent chaque jour les mêmes gestes pour nourrir la ville."
  },
  "objective:canaan:passage": {
    "name": "Gardes de la porte",
    "text": "Les gardes se parlent à voix basse derrière leurs armes. Devant eux, les arrivants cherchent qui prendra la parole."
  },
  "objective:canaan:bridge": {
    "name": "Réparer les remparts",
    "text": "Le bloc monte lentement au-dessus de l’échafaudage. Sur le mur, les bâtisseurs tendent les mains vers la place qu’il doit prendre."
  },
  "objective:canaan:stelae": {
    "name": "Archives du seuil",
    "text": "La caravane s’étire devant l’entrée monumentale. Chacun garde en tête les noms qu’il faudra donner pour que personne ne soit oublié."
  },
  "objective:canaan:quarry": {
    "name": "Dernier ouvrage",
    "text": "Le grand bloc avance sur ses rouleaux, sous l’effort de ceux qui le poussent. On parle déjà de l’endroit où il restera quand tous pourront lâcher prise."
  },
  "objective:canaan:escort": {
    "name": "Accueillir les réfugiés",
    "text": "D’autres familles attendent près des portes, avec leurs sacs et leurs questions. Un enfant regarde la caravane pour savoir où se mettre."
  },
  "objective:canaan:spring": {
    "name": "Fontaine des portes",
    "text": "L’eau coule dans un bassin ouvert sur la rue. Autour, des gens parlent de choses ordinaires en attendant leur tour."
  },
  "objective:canaan:altar": {
    "name": "Serment de l’aube",
    "text": "Au-dessus de la coupe, les mains se rejoignent. Le serment prend la voix de ceux avec qui il faudra le tenir."
  }
};
export const NARRATIVE = Object.freeze(Object.fromEntries(Object.entries(entries).map(([key, value]) => [key, Object.freeze(value)])));
const cardNames = Object.freeze({
  "Gardienne de la caravane": "card:m1",
  "Gardien du passage": "card:m2",
  "Champion de la route": "card:m3",
  "Héraut de la marche": "card:m4",
  "Archiviste du camp": "card:m5",
  "Veilleur des étoiles": "card:m6",
  "Arpenteur des salines": "card:m7",
  "Éclaireuse des lueurs": "card:m8",
  "Artisan du pont": "card:m9",
  "Bâtisseur de cité": "card:m10",
  "Collecteur de pierres": "card:m11",
  "Scribe de la caravane": "card:m12",
  "Porteur des salines": "card:salt-porter",
  "Éclaireuse du sel": "card:salt-scout",
  "Guide des roseaux": "card:marsh-guide",
  "Charpentière des digues": "card:marsh-builder",
  "Veilleur du col": "card:pass-guard",
  "Cordière des falaises": "card:pass-roper",
  "Guide des dunes": "card:oasis-guide",
  "Porteuse d’eau": "card:oasis-water",
  "Scribe des ruines": "card:ruins-scribe",
  "Maçon des vestiges": "card:ruins-mason",
  "Grimpeuse des crêtes": "card:heights-climber",
  "Observateur des sommets": "card:heights-watcher",
  "Garde des portes": "card:canaan-guard",
  "Bâtisseuse de Canaan": "card:canaan-builder",
  "Éclaireuse des pistes": "card:pathfinder",
  "Porteur des blessés": "card:field-medic",
  "Chanteuse des veillées": "card:cantor",
  "Contremaîtresse": "card:foreman",
  "Appel de la caravane": "card:p1",
  "Consigne des armes": "card:p2",
  "Lecture des signes": "card:p3",
  "Rituel de la pierre": "card:p4",
  "Renvoi au camp": "card:p5",
  "Baume des voyageurs": "card:traveler-balm",
  "Feu de veille": "card:watchfire",
  "Diversion": "card:diversion",
  "Marche forcée": "card:forced-march",
  "Lecture des présages": "card:presages",
  "Travail de nuit": "card:night-work",
  "Préparatifs minutieux": "card:careful-preparation"
});
export function cardNarrative(card) {
  return (NARRATIVE[`card:${cardDefinitionId(card) ?? card.definitionId ?? card.id}`] ?? NARRATIVE[cardNames[card.name]])?.text ?? "";
}
export function equipmentNarrative(equipment) {
  return equipment ? NARRATIVE[`equipment:${equipment.domain}`]?.text ?? "" : "";
}
