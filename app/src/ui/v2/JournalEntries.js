import { presentationPlan } from "./PresentationPlan.js";
import { eventText } from "./presenters.js";
import { cardName } from "./names.js";
import { findCard } from "../../domain/v2/zones.js";

export function journalLines(state, limit = 7) {
  return presentationPlan(state.log).map(e => {
    if (e.type === "visual-batch") {
      const n = e.events.length, cards = `${n} carte${n > 1 ? "s" : ""}`;
      if (e.operation === "draw") return `Pioche : ${cards}.`;
      if (e.operation === "discard") return `Défausse : ${cards}.`;
      if (e.operation === "recall") return `Retour en main : ${cards}.`;
      return e.events.map(x => `${cardName(findCard(state, x.cardId)?.card ?? { name: x.name ?? "Un membre" })} : +${x.amount ?? 1} XP`).join(" · ");
    }
    return eventText(e, state) || {
      assigned: `${cardName(findCard(state, e.cardId)?.card ?? { name: "Un membre" })} rejoint un objectif.`,
      "turn-started": `Tour ${e.turn}.`,
      "power-played": "Pouvoir joué.",
      upkeep: "Consommation : −1 vivre.",
      shuffle: "La défausse est remélangée.",
    }[e.type] || "";
  }).filter(Boolean).slice(0, limit);
}
