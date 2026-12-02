const voices = {
  "aram-siege": "« J’ai gardé ces portes quand vous dormiez derrière elles. Je connais chaque traverse et chaque escalier. Si Canaan doit tenir, c’est moi qui déciderai qui passe. »",
  "sevra-pursuit": "« Une barque ne laisse pas de traces sur l’eau. Mais il faut quelqu’un pour la détacher et quelqu’un pour l’attendre de l’autre côté. Voilà les gens que je cherche. »",
  "tazir-provost": "« Quand un puits baisse, chacun assure n’avoir pris qu’une outre. C’est pour cela que je tiens un registre. Donnez-moi vos noms et je déciderai de votre part. »",
  "berak-quarry": "« Les gens de la ville connaissent la pierre une fois polie. Ici, ce sont les mains qui la fendent qui valent cher. Si ces mains partent, qui paiera les murs qu’on m’a commandés ? »",
  "basin-angel": "« J’ai reçu la charge de garder cette source. J’ai longtemps cru que garder voulait dire fermer. Vous arrivez avec des gens qui savent réparer un canal. Montrez-moi ce que vous ferez de l’eau. »",
  "siege-chief": "« Tant que la poterne reste fermée, je n’ai pas besoin de prendre la forteresse. Leurs bêtes auront faim avant mes hommes. C’est le chemin des mulets que je surveille. »",
  "oath-depositary": "« On m’a déjà demandé ce sceau au nom de la ville. Une fois la porte ouverte, les habitants n’avaient plus voix au chapitre. Qui pourra vous rappeler votre promesse quand vous serez entrés ? »",
  "pursuit-command": "« Un ordre qui voyage à cheval a besoin d’une monture fraîche à chaque relais. Vous pouvez me faire quitter cette tente. Tant que les relais répondent, mes ordres continuent leur route. »",
  edran: "« Ils ont conservé jusqu’au nom des familles devant lesquelles nous avons juré. Tant qu’un témoin peut lire ces tablettes à voix haute, Aram ne peut pas dire que la ville lui a toujours appartenu. »",
  veilleuse: "« Je sais combien de charges une passerelle peut porter. Les voyageurs me donnent le nombre de leurs gens et oublient les bêtes, les sacs et les blessés. Qui répondra du dernier groupe quand le vent se lèvera ? »",
  "lands-command": "« Les relais ne répondent plus. Je dois compter sur les postes qui voient les remparts. Faites garder les chemins creux et laissez les vergers en place. Une ville assiégée aura encore besoin de manger. »",
  "occupation-command": "« Les témoins parlent de ce que nous avons promis. Moi, je me souviens de ce qu’il a fallu défendre. Demandez aux gardiens de rouvrir les rues, si vous pensez qu’ils vous écouteront encore. »",
};

const officerVoices = {
  "L’état-major de la poursuite": "« Les derniers ordres de Sévra sont encore sur la table. Les cavaliers viennent nous demander où aller. Si les relais tombent, ces ordres ne sortiront plus du camp. »",
  "Les officiers des retranchements": "« Depuis la rupture des relais, chaque poste se débrouille. Les cultivateurs connaissent des chemins dont nos cartes ne disent rien. Il nous reste les retranchements, pourvu que les granges tiennent. »",
  "Le conseil des officiers de l’occupation": "« Nous avons continué de faire signer les ordres au nom d’Aram. Cela suffisait tant que personne ne demandait qui les écrivait. Maintenant les gardiens écoutent les témoins et les habitants frappent aux portes. »",
};

export function campaignAntagonistVoice(objective) {
  return officerVoices[objective.title] ?? voices[objective.id];
}
