import { icon } from "../icons.js";
import { escapeHtml as esc } from "../dom.js";
import { DANGER_TARGETS, DANGER_TRIGGERS } from "./ObjectiveSignals.js";

/* The visual language of the table, in one place: the shape tells the family,
   the colour the domain, the icon the effect. Each sign means one thing only. */
export const SYMBOL_GROUPS = [
  {
    title: "Domaines : les seules couleurs",
    items: [
      { shape: "domain guerre", icon: "guerre", name: "Guerre", text: "Force et combat. Toujours en rouge." },
      { shape: "domain science", icon: "science", name: "Science", text: "Savoir et ruse. Toujours en bleu." },
      { shape: "domain travail", icon: "travail", name: "Travail", text: "Effort et ouvrage. Toujours en vert." },
    ],
  },
  {
    title: "Jetons de la caravane",
    items: [
      { shape: "medallion", icon: "recruit", name: "Médaillon rond", text: "Un membre de la caravane." },
      { shape: "medallion is-carved", icon: "recruit", name: "Runes ivoire", text: "Le membre a un talent qui lui est propre." },
      { shape: "medallion is-hero", icon: "laurel", name: "Cercle doré et laurier", text: "Votre héros : à 0 PV, le chapitre est perdu.", campaign: true },
      { shape: "hexagon", icon: "power", name: "Hexagone", text: "Un pouvoir, payé en commandement. Sa bande gravée prend la couleur du domaine qu’il renforce ; en bronze, il ne renforce aucun domaine." },
      { shape: "stat", icon: "target-group", name: "Pastilles d’un pouvoir", text: "À gauche du pouvoir : ce qu’il donne, puis où le poser, le groupe d’un lieu ou le lieu lui-même. Sans cible, il agit sur la caravane." },
      { shape: "stat", icon: "place", name: "Épingle", text: "Le pouvoir se pose sur un lieu." },
      { shape: "stat", icon: "sun", name: "Soleil", text: "L’effet du pouvoir ne dure que ce tour ; sans soleil, il dure la région." },
      { shape: "stat is-cost", icon: "vivres", name: "Pastille en pointillés", text: "Ce que le pouvoir coûte en plus : 1 vivre, 1 blessure." },
      { shape: "stat", icon: "hp", name: "Points de vie", text: "PV actuels sur PV maximum. À 0, le membre est épuisé." },
      { shape: "stat", icon: "command", name: "Commandement", text: "Coût d’un pouvoir. Le commandement revient à chaque tour." },
      { shape: "stat", icon: "shield", name: "Protection", text: "Sur un membre : il évite sa prochaine blessure. En gain : écarter d’avance la prochaine menace d’un lieu." },
    ],
  },
  {
    title: "Lieux",
    items: [
      { shape: "type", icon: "passage", name: "Marque de bronze", text: "Le genre du lieu ou le préparatif qu’il donne." },
      { shape: "star", icon: "star", name: "Étoile dorée", text: "Lieu exceptionnel : facultatif et unique dans la région." },
      { shape: "gain", icon: "vivres", name: "Sceau rond doré", text: "Un gain, obtenu à la réussite du lieu." },
      { shape: "danger", icon: "wound", name: "Losange rouge", text: "Un danger : les PV perdus. Ses deux badges disent quand il frappe et qui." },
      { shape: "danger", icon: "hourglass", name: "Sablier dans un losange", text: "Le seuil à atteindre augmente." },
      { shape: "trigger", icon: "everyturn", name: DANGER_TRIGGERS.everyturn, text: "Badge clair, en bas à droite du danger : il frappe à chaque tour." },
      { shape: "trigger", icon: "incomplete", name: DANGER_TRIGGERS.incomplete, text: "Badge clair, en bas à droite du danger : il frappe tant que le lieu n’est pas accompli." },
    ],
  },
  {
    title: "Qui est touché : badge sombre, en bas à gauche du danger",
    items: [
      { shape: "target", icon: "target-robust", name: "Le plus robuste", text: DANGER_TARGETS.robust + "." },
      { shape: "target", icon: "target-fragile", name: "Le plus fragile", text: DANGER_TARGETS.fragile + "." },
      { shape: "target", icon: "target-random", name: "Au hasard", text: DANGER_TARGETS.random + ", même hors du lieu." },
      { shape: "target", icon: "target-group", name: "Le groupe", text: "Blessures à répartir entre les membres engagés sur le lieu." },
      { shape: "target", icon: "target-entry", name: "Le membre posé", text: "Le coût d’entrée du principal touche le membre que vous y posez." },
    ],
  },
  {
    title: "Piles et sort des cartes",
    items: [
      { shape: "pile", icon: "deck", name: "Pioche", text: "Les cartes à venir." },
      { shape: "pile", icon: "discard", name: "Défausse", text: "Revient dans la pioche quand elle est vide. Badge d’un pouvoir défaussé après usage." },
      { shape: "pile", icon: "exhausted", name: "Épuisés", text: "Hors jeu jusqu’à la prochaine région. Badge d’un pouvoir épuisé après usage." },
      { shape: "pile", icon: "burned", name: "Perdus", text: "Définitivement perdus pour le voyage." },
    ],
  },
];

export function symbolsLegend({ campaign = false } = {}) {
  return (
    '<section class="symbols-legend" aria-label="Symboles"><h3>Symboles</h3>' +
    '<p class="symbols-rule">La forme dit la famille, la couleur dit le domaine, l’icône dit l’effet.</p>' +
    SYMBOL_GROUPS.map(
      (group) =>
        "<h4>" + esc(group.title) + '</h4><ul class="symbols-list">' +
        group.items
          .filter((item) => campaign || !item.campaign)
          .map(
            (item) =>
              '<li><span class="symbol-sample ' + esc(item.shape) + '">' + icon(item.icon) + "</span>" +
              "<span><b>" + esc(item.name) + "</b> — " + esc(item.text) + "</span></li>",
          )
          .join("") +
        "</ul>",
    ).join("") +
    "</section>"
  );
}
