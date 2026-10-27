// Textes du corpus éditorial du 27 octobre 2026, reproduits sans réécriture.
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
    "text": "Il cherche chaque matin une manière nouvelle d’annoncer le départ. Les jours difficiles, il reprend simplement les mots de sa mère."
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
    "text": "Il dessine des cours ombragées dans la poussière des haltes. Il commence toujours par la place où les voisins pourront se retrouver."
  },
  "card:m11": {
    "name": "Collecteur de pierres",
    "text": "Il cherche une pierre plate et légère pour le jeu de sa petite sœur. Elle trouve chacune trop lourde, trop ronde ou beaucoup trop petite."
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
    "text": "Elle s’attarde sur les fautes gravées dans les pierres. Imaginer un autre scribe se tromper, si longtemps avant elle, la fait sourire."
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
    "text": "Le cri passe d’un bout à l’autre de la file. Des voix répondent encore derrière le dernier tournant."
  },
  "card:p2": {
    "name": "Consigne des armes",
    "text": "Autour du feu, les gestes sont repris lentement, jusqu’à ce que les mains cessent de trembler. Chacun apprend aussi à surveiller le flanc de son voisin."
  },
  "card:p3": {
    "name": "Lecture des signes",
    "text": "Une herbe couchée, un insecte, une ligne sombre dans la roche : ils comparent leurs observations. La discussion se poursuit longtemps après le coucher du soleil."
  },
  "card:p4": {
    "name": "Rituel de la pierre",
    "text": "Avant de soulever la charge, chacun pose une main sur la pierre. Le plus ancien donne le rythme, et tous reprennent le même souffle."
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
    "text": "Ceux qui dorment distinguent sa lumière à travers leurs paupières. Près des braises, deux voix parlent à mi-voix pour rester éveillées."
  },
  "card:diversion": {
    "name": "Diversion",
    "text": "Une silhouette agite sa lampe loin de la piste. Dans l’obscurité, les autres retiennent le tintement des ustensiles."
  },
  "card:forced-march": {
    "name": "Marche forcée",
    "text": "Il demande encore une heure de marche. Cette fois, personne ne lui demande ce qu’il a aperçu derrière eux."
  },
  "card:presages": {
    "name": "Lecture des présages",
    "text": "Un vol d’oiseaux suffit à relancer la discussion. L’ancienne écoute chacun avant de retourner les petits os dans sa paume."
  },
  "card:night-work": {
    "name": "Travail de nuit",
    "text": "Les enfants dorment enfin. À la lueur des braises, les outils passent de main en main."
  },
  "card:careful-preparation": {
    "name": "Préparatifs minutieux",
    "text": "On déballe, on compte, on essaie les attaches. Un enfant vérifie très sérieusement que personne n’a oublié le nécessaire pour son petit frère."
  },
  "equipment:guerre": {
    "name": "Équipement Guerre",
    "text": "Le cuir porte les marques de plusieurs réparations. Sous la dernière couture, quelqu’un a glissé un petit fil de couleur pour reconnaître son ouvrage."
  },
  "equipment:science": {
    "name": "Équipement Science",
    "text": "Les instruments sont enveloppés séparément, avec des notes pour qui les utilisera ensuite. Plusieurs écritures se partagent les marges."
  },
  "equipment:travail": {
    "name": "Équipement Travail",
    "text": "Le manche est poli par les mains qui l’ont tenu. Son dernier propriétaire y a ajouté une entaille pour compter les années d’apprentissage."
  },
  "objective:salt-region:main": {
    "name": "Franchir les salines",
    "text": "La blancheur se prolonge jusqu’au ciel. Sous les étoffes, chacun garde contre lui un objet qui vient d’un pays où les choses avaient une couleur."
  },
  "objective:salt-region:granary": {
    "name": "Grenier de sel",
    "text": "Sous la croûte blanche, les jarres reposent sur des pierres sèches. Sur l’une d’elles, une main a dessiné un épi."
  },
  "objective:salt-region:passage": {
    "name": "Barrage des pillards",
    "text": "Ils ont tendu une corde à travers la piste et disposé leurs armes bien en vue. Leur chef observe les sacs avant de regarder les visages."
  },
  "objective:salt-region:bridge": {
    "name": "Pont suspendu",
    "text": "Au milieu du pont, une planche plus claire porte encore les traces de la scie. Quelqu’un est venu réparer ce passage depuis la dernière saison."
  },
  "objective:salt-region:stelae": {
    "name": "Tour de guet",
    "text": "Du sommet, les pistes doivent se distinguer sous la poussière. En bas, une niche abrite les restes froids d’un repas solitaire."
  },
  "objective:salt-region:quarry": {
    "name": "Carrière instable",
    "text": "Des coins de bois dépassent encore des blocs entrouverts. La roche craque parfois sans que personne y touche."
  },
  "objective:salt-region:escort": {
    "name": "Convoi des blessés",
    "text": "Une roue s’enfonce dans le sel et les porteurs s’arrêtent pour reprendre souffle. Sur la charrette, une femme tient un pan de toile au-dessus des visages."
  },
  "objective:salt-region:spring": {
    "name": "Source éphémère",
    "text": "L’eau affleure dans une dépression grande comme deux mains. Tout autour, le sel humide commence déjà à blanchir."
  },
  "objective:salt-region:altar": {
    "name": "Autel de l’aube",
    "text": "Des voyageurs ont déposé de petits objets sur la pierre tournée vers l’est. Entre deux tessons, une figurine attend le soleil."
  },
  "objective:marsh:main": {
    "name": "Trouver les digues sûres",
    "text": "Les chemins émergent par endroits, puis disparaissent sous une eau immobile. Des voix se répondent dans les roseaux, sans qu’on distingue les maisons."
  },
  "objective:marsh:granary": {
    "name": "Réserve des roseaux",
    "text": "Des paniers pendent sous un toit de joncs. Une odeur de plantes séchées se mêle à celle du grain."
  },
  "objective:marsh:passage": {
    "name": "Barque des naufragés",
    "text": "La barque s’est couchée contre une souche. Ceux qui s’y accrochent se passent un enfant pour lui garder la tête hors de l’eau."
  },
  "objective:marsh:bridge": {
    "name": "Digues fragiles",
    "text": "De l’autre côté, des familles ont hissé leurs paillasses sur les tables. Elles regardent monter l’eau en attendant le jour."
  },
  "objective:marsh:stelae": {
    "name": "Lueurs des passeurs",
    "text": "Les lampes bougent lentement entre les roseaux. Parfois l’une s’arrête, et les autres attendent qu’elle reparte."
  },
  "objective:marsh:quarry": {
    "name": "Atelier sur pilotis",
    "text": "Les outils pendent assez haut pour échapper aux crues. Des marques sur un poteau indiquent jusqu’où l’eau est montée les années précédentes."
  },
  "objective:marsh:escort": {
    "name": "Refuge des exilés",
    "text": "Des nattes de toutes les couleurs sèchent sur la même palissade. À l’entrée, on demande aux arrivants s’ils ont mangé."
  },
  "objective:marsh:spring": {
    "name": "Eau des lentilles",
    "text": "Sous le tapis vert, une eau plus claire affleure près des racines. Une petite louche attend, attachée à un piquet."
  },
  "objective:marsh:altar": {
    "name": "Sanctuaire des brumes",
    "text": "Des rubans humides entourent les branches basses. Certains portent des noms dont l’encre a commencé à couler."
  },
  "objective:pass:main": {
    "name": "Ouvrir le défilé",
    "text": "Entre les parois, les chargements raclent la pierre. Le bruit du premier pas revient vers ceux qui attendent encore à l’entrée."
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
    "text": "Les deux moitiés pendent au-dessus du vide. Sur la rive opposée, une corde usée bat contre la pierre."
  },
  "objective:pass:stelae": {
    "name": "Signaux du sommet",
    "text": "Un éclat de lumière paraît entre deux rochers, puis recommence. Quelqu’un, là-haut, cherche à se faire comprendre."
  },
  "objective:pass:quarry": {
    "name": "Contreforts de pierre",
    "text": "La pente pèse sur des murs assemblés sans mortier. De petites pierres roulent à travers les joints."
  },
  "objective:pass:escort": {
    "name": "Dernière cordée",
    "text": "Au bout de la corde, un homme tient son compagnon par le vêtement. Aucun des deux n’a de main libre pour faire signe."
  },
  "objective:pass:spring": {
    "name": "Citerne de la paroi",
    "text": "Une rigole taillée dans la roche recueille les gouttes venues d’en haut. Le bord de la citerne est creusé par des générations de récipients."
  },
  "objective:pass:altar": {
    "name": "Autel du col",
    "text": "Des cailloux empilés entourent une dalle noircie. Ici, même les offrandes sont assez lourdes pour résister au vent."
  },
  "objective:oasis:main": {
    "name": "Retrouver la piste",
    "text": "À l’ombre des palmiers, il devient difficile de se remettre en marche. Au-delà du dernier tronc, le sable ne porte presque plus de traces."
  },
  "objective:oasis:granary": {
    "name": "Récolte des palmiers",
    "text": "Des fruits mûrs se cachent encore sous les grandes feuilles. Les enfants discutent déjà de celui qui saura grimper le plus haut."
  },
  "objective:oasis:passage": {
    "name": "Caravane des puits",
    "text": "Leurs outres portent des marques de puits inconnus. Les voyageurs se regroupent autour des bêtes dès qu’un étranger approche."
  },
  "objective:oasis:bridge": {
    "name": "Canaux asséchés",
    "text": "Une rigole vide traverse ce qui fut un jardin. Au pied du mur, un arbre garde quelques feuilles."
  },
  "objective:oasis:stelae": {
    "name": "Étoiles du désert",
    "text": "Les premières étoiles paraissent au-dessus des palmes. Plusieurs voyageurs tendent le doigt vers le même point du ciel."
  },
  "objective:oasis:quarry": {
    "name": "Puits enseveli",
    "text": "Du sable glisse entre les pierres de la margelle. Tout en bas, le seau heurte encore quelque chose qui résonne."
  },
  "objective:oasis:escort": {
    "name": "Nomades égarés",
    "text": "Ils ont tourné leur abri contre le vent et attendent près de leurs bêtes. Le plus jeune tient une carte dont les bords s’effritent."
  },
  "objective:oasis:spring": {
    "name": "Balise avant la tempête",
    "text": "Le ciel se ferme au ras des dunes. Sur la hauteur, quelques pierres dressées dépassent encore du sable."
  },
  "objective:oasis:altar": {
    "name": "Sanctuaire du sable",
    "text": "Le seuil disparaît chaque nuit sous une nouvelle couche de sable. Quelqu’un revient pourtant le dégager."
  },
  "objective:ruins:main": {
    "name": "Ouvrir les portes oubliées",
    "text": "Les battants retiennent la poussière d’une rue entière. Au-dessus, des fenêtres donnent sur des pièces où personne n’allume plus de lampe."
  },
  "objective:ruins:granary": {
    "name": "Réserves enfouies",
    "text": "Des sceaux d’argile ferment encore certaines jarres. Sur les couvercles, des signes distinguent les récoltes."
  },
  "objective:ruins:passage": {
    "name": "Porte scellée",
    "text": "Une barre ferme la porte depuis l’intérieur. À travers la fente, on aperçoit une cour envahie de sable."
  },
  "objective:ruins:bridge": {
    "name": "Galerie des artisans",
    "text": "Sous les gravats, une frise montre des mains occupées à travailler. L’une tient un outil presque semblable à ceux de la caravane."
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
    "text": "De la fumée sort d’une maison dont le toit tient encore. Devant la porte, des chaussures ont été rangées à l’abri de la poussière."
  },
  "objective:ruins:spring": {
    "name": "Citerne antique",
    "text": "Dans l’obscurité, les gouttes tombent avec une régularité paisible. Les marches usées continuent sous la surface de l’eau."
  },
  "objective:ruins:altar": {
    "name": "Autel des anciens",
    "text": "Les noms gravés se lisent difficilement. La pierre est lisse à l’endroit où les mains venaient se poser."
  },
  "objective:ruins:market": {
    "name": "Marché des caravanes",
    "text": "On y échange du grain, des outils et des nouvelles. Depuis l’aube, une femme demande si quelqu’un a croisé son frère."
  },
  "objective:highlands:main": {
    "name": "Passer la crête",
    "text": "Le ciel paraît assez proche pour y tendre la main. Ceux qui atteignent le dernier lacet se retournent vers la longue file encore dans l’ombre."
  },
  "objective:highlands:granary": {
    "name": "Provisions de la corniche",
    "text": "Des ballots sont calés sous une avancée de roche. Le givre dessine leurs liens avec une netteté trompeuse."
  },
  "objective:highlands:passage": {
    "name": "Sentier des cordées",
    "text": "La piste se réduit à une rainure au flanc de la montagne. Des morceaux de corde restent noués aux passages les plus étroits."
  },
  "objective:highlands:bridge": {
    "name": "Corniche fissurée",
    "text": "La fente coupe le sentier d’un bord à l’autre. Quand le vent tombe, on entend de l’eau quelque part dans la roche."
  },
  "objective:highlands:stelae": {
    "name": "Balises des sommets",
    "text": "Chaque tas de pierres permet d’apercevoir le suivant. L’un d’eux porte une petite branche sèche, venue de beaucoup plus bas."
  },
  "objective:highlands:quarry": {
    "name": "Abri de pierre",
    "text": "Le mur est bas, mais derrière lui la flamme cesse de se coucher. Des voyageurs ont laissé du bois sec sous une dalle."
  },
  "objective:highlands:escort": {
    "name": "Dernière ascension",
    "text": "Les marcheurs du fond ne voient plus ceux qui ouvrent la voie. Une voix redescend la pente et demande qu’on les attende."
  },
  "objective:highlands:spring": {
    "name": "Source des neiges",
    "text": "Un filet d’eau court sous une croûte de glace. Il faut se pencher tout près pour entendre son bruit."
  },
  "objective:highlands:altar": {
    "name": "Autel des vents",
    "text": "Les étoffes attachées à la pierre ont perdu leurs couleurs. Leurs nœuds tiennent encore."
  },
  "objective:canaan:main": {
    "name": "Atteindre Canaan",
    "text": "Des toits se dessinent au-delà des portes. Dans la file, les conversations s’arrêtent puis reprennent, comme si chacun cherchait enfin les mots de son arrivée."
  },
  "objective:canaan:granary": {
    "name": "Greniers des portes",
    "text": "L’odeur du grain monte des bâtiments de pierre. Près du seuil, quelqu’un ramasse les épis tombés des chargements."
  },
  "objective:canaan:passage": {
    "name": "Gardes de la porte",
    "text": "Les gardes se parlent à voix basse derrière leurs armes. Devant eux, les arrivants cherchent qui prendra la parole."
  },
  "objective:canaan:bridge": {
    "name": "Réparer les remparts",
    "text": "La brèche laisse voir les maisons derrière le mur. Sur un toit, du linge sèche malgré la poussière des pierres tombées."
  },
  "objective:canaan:stelae": {
    "name": "Archives du seuil",
    "text": "Des noms couvrent les tablettes alignées près de l’entrée. Une place reste libre sur celle que le scribe tient devant lui."
  },
  "objective:canaan:quarry": {
    "name": "Dernier ouvrage",
    "text": "Les fondations dépassent à peine du sol. Déjà, des gens s’arrêtent pour demander ce qui s’élèvera ici."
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
    "text": "La pierre attend les paroles de ceux qui arrivent. Certains les répètent tout bas ; d’autres regardent les visages avec lesquels ils devront les tenir."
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
  return (NARRATIVE[`card:${card.definitionId ?? card.id}`] ?? NARRATIVE[cardNames[card.name]])?.text ?? "";
}
export function equipmentNarrative(equipment) {
  return equipment ? NARRATIVE[`equipment:${equipment.domain}`]?.text ?? "" : "";
}
