import { icon } from "../icons.js";
import { escapeHtml as esc } from "../dom.js";
import { labels } from "./presenters.js";

export function preparationTypes(objective) {
  if (objective.kind !== "main")
    return [
      ...new Set(
        (objective.rewards ?? [])
          .filter((r) => r.type === "preparation")
          .map((r) => r.tag),
      ),
    ];
  if (objective.dangers) { const d=objective.dangers; return [...new Set([d.entry,d.wave?.mainProtection,d.wave?.secondaryProtection,d.wave?.periodProtection,d.growth?.protection].filter(Boolean))]; }
  const collect = (c) =>
    c.type === "preparations" ? c.tags : (c.rules ?? []).flatMap(collect);
  return [...new Set(collect(objective.condition))];
}
export function objectiveType(objective) {
  const preparation = preparationTypes(objective)[0];
  if (preparation)
    return { id: preparation, label: labels[preparation] ?? preparation };
  return (objective.rewards ?? []).some((r) => r.type === "gain-supplies")
    ? { id: "vivres", label: "Ravitaillement" }
    : { id: "route", label: "Objectif" };
}
export function preparationLegend(state, objective) {
  return (
    '<span class="preparation-legend" aria-label="Voies pour le principal">' +
    preparationTypes(objective)
      .map((tag) => {
        const obtained = state.region.preparations.includes(tag),
          label = labels[tag] ?? tag;
        return (
          '<span class="preparation-chip type-' +
          esc(tag) +
          (obtained ? " is-obtained" : "") +
          '" title="' +
          esc(label + (obtained ? " · obtenu" : " · à obtenir")) +
          '" aria-label="' +
          esc(label + (obtained ? " obtenu" : " à obtenir")) +
          '">' +
          icon(tag) +
          "<span>" +
          esc(label) +
          '</span><b aria-hidden="true">' +
          (obtained ? "✓" : "") +
          "</b></span>"
        );
      })
      .join("") +
    "</span>"
  );
}
