import { html, escapeHtml as esc } from "../dom.js";
import { journalLines } from "./JournalEntries.js";
import { icon } from "../icons.js";
import { nextPressure } from "./pressure.js";
import { explain } from "./ObjectiveSignals.js";
/** The visible box of the reserves: on the wide table the ledger is spread out and has no box of its own. */
export const resourcesAnchor = (root) =>
  [...(root.querySelectorAll?.(".table-reserves, .resources") ?? [])].find((e) => e.getClientRects?.().length) ?? root.querySelector(".resources");
export function RegionResources(s, { onEnd, onZone, onLog, onPressure = () => {} }) {
  const pressure = nextPressure(s);
  const ready = s.objectives.filter(
    (o) => o.kind !== "main" && o.status === "active",
  ).length;
  const el = html(
    '<aside class="resources v2-resources"><button class="primary-button end-turn">Fin du tour →</button><div class="table-reserves"><div class="v2-resources-values"><span>Vivres<b><span class="resource-counter-symbol" aria-hidden="true">' + icon("vivres") + '</span>' +
      s.resources.supplies +
      '</b></span><span>Commandement<b class="command-counter">' +
      s.resources.command +
      '</b></span></div><p class="turn-summary">Tour ' +
      s.turn +
      " · " +
      s.region.preparations.length +
      " préparatif(s)<br>" +
      ready +
      ' lieu(x) disponible(s)</p>' + (pressure ? `<button class="regional-pressure" data-pressure title="${esc(pressure.label)}">Échéance · fin du tour ${pressure.turn}<small>Voir les dangers annoncés</small></button>` : "") + '</div><div class="piles">' +
      [
        ["deck", "Pioche"],
        ["discard", "Défausse"],
        ["exhausted", "Épuisés"],
        ["burned", "Perdus"],
      ]
        .map(
          ([zone, label]) =>
            '<button class="pile pile-' +
            zone + (s.zones[zone].length ? '' : ' is-empty') +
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
      '</div><section class="journal"><h2><span>Journal</span><button type="button" class="journal-open" data-log aria-label="Lire le journal" title="Lire le journal">' +
      icon("journal") + '<span class="mobile-journal-label">Journal</span></button></h2><ol>' +
      journalLines(s).map(line => "<li>" + esc(line) + "</li>").join("") +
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
  if (s.campaign) zoneHelp.burned = "Cartes retirées de la campagne. La famine de campagne blesse puis défausse ; elle ne retire pas définitivement les victimes.";
  el.querySelectorAll("[data-zone]").forEach((b) => {
    const zone = b.dataset.zone;
    const tip = explain(b, `${zoneHelp[zone]} Actuellement : ${s.zones[zone].length}. Cliquer pour voir ses jetons.`, `pile-help-${zone}`);
    el.append(tip);
    b.onclick = () => { tip.hidePopover(); onZone(zone); };
  });
  el.querySelector("[data-log]").onclick = onLog;
  el.querySelector("[data-pressure]")?.addEventListener("click", onPressure);
  return el;
}
