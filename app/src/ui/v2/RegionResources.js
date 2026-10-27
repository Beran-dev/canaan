import { html, escapeHtml as esc } from "../dom.js";
import { eventText } from "./presenters.js";
import { icon } from "../icons.js";
import { nextPressure } from "./pressure.js";
import { illustrationUrl } from "../../infrastructure/illustrations.js";
import { explain } from "./ObjectiveSignals.js";
export function RegionResources(s, { onEnd, onZone, onLog, onPressure = () => {} }) {
  const pressure = nextPressure(s);
  const ready = s.objectives.filter(
    (o) => o.kind !== "main" && o.status === "active",
  ).length;
  const el = html(
    '<aside class="resources v2-resources"><button class="primary-button end-turn">Fin du tour →</button><div class="v2-resources-values"><span>Vivres<b><img class="resource-counter-art" src="' + illustrationUrl('item-vivres') + '" alt="" width="22" height="22">' +
      s.resources.supplies +
      '</b></span><span>Commandement<b class="command-counter">' +
      s.resources.command +
      '</b></span></div><p class="turn-summary">Tour ' +
      s.turn +
      " · " +
      s.region.preparations.length +
      " préparatif(s)<br>" +
      ready +
      ' lieu(x) disponible(s)</p>' + (pressure ? `<button class="regional-pressure" data-pressure title="${esc(pressure.label)}">Échéance · fin du tour ${pressure.turn}<small>Voir les dangers annoncés</small></button>` : "") + '<div class="piles">' +
      [
        ["deck", "Pioche"],
        ["discard", "Défausse"],
        ["exhausted", "Épuisés"],
        ["burned", "Perdus"],
      ]
        .map(
          ([zone, label]) =>
            '<button class="pile pile-' +
            zone +
            '" data-zone="' +
            zone +
            '" aria-label="Voir ' +
            label +
            ' : ' + s.zones[zone].length + '"><span class="pile-symbol">' + icon(zone) + '</span><span class="pile-label">' +
            label +
            "</span><b>" +
            s.zones[zone].length +
            "</b></button>",
        )
        .join("") +
      '</div><section class="journal"><h2><span>Journal du voyage</span><button type="button" class="journal-open" data-log aria-label="Lire le journal" title="Lire le journal">' +
      icon("journal") + '</button></h2><ol>' +
      s.log
        .slice(0, 7)
        .map(
          (e) =>
            "<li>" +
            esc(
              eventText(e, s) ||
                {
                  assigned: "Un membre rejoint un objectif.",
                  "turn-started": "Un nouveau tour commence.",
                  "power-played": "Un pouvoir est joué.",
                  draw: "Une carte rejoint la main.",
                  upkeep: "Un vivre est consommé.",
                }[e.type] ||
                "La caravane poursuit son voyage.",
            ) +
            "</li>",
        )
        .join("") +
      '</ol></section></aside>',
  );
  const endTurn = el.querySelector(".end-turn");
  el.append(endTurn);
  endTurn.onclick = onEnd;
  const zoneHelp = {
    deck: "Pioche : cartes disponibles pour les prochaines pioches. Quand elle est vide, la défausse est remélangée pour former une nouvelle pioche.",
    discard: "Défausse : cartes qui pourront revenir lors d’un prochain mélange. Les membres conservent leurs blessures et leurs équipements.",
    exhausted: "Épuisés : membres à 0 PV et pouvoirs épuisés après usage, indisponibles pour cette région. À la région suivante, les membres reviennent à 1 PV et les pouvoirs sont récupérés.",
    burned: "Perdus : cartes retirées définitivement de cette expédition, notamment les membres morts de famine. Elles ne rejoignent plus la pioche.",
  };
  el.querySelectorAll("[data-zone]").forEach((b) => {
    const zone = b.dataset.zone;
    const tip = explain(b, `${zoneHelp[zone]} Actuellement : ${s.zones[zone].length}. Cliquer pour consulter la liste.`, `pile-help-${zone}`);
    el.append(tip);
    b.onclick = () => { tip.hidePopover(); onZone(zone); };
  });
  el.querySelector("[data-log]").onclick = onLog;
  el.querySelector("[data-pressure]")?.addEventListener("click", onPressure);
  return el;
}
