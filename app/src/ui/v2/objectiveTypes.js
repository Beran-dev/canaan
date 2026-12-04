import { icon } from "../icons.js";
import { escapeHtml as esc } from "../dom.js";
import { labels } from "./presenters.js";
import { objectiveName } from "./names.js";

/** What a preparation does for the principal, in a few words. None is required:
    each one softens one of its dangers. */
export function preparationEffect(main, tag) {
  const d = main?.dangers;
  if (!d) return "aide la route";
  if (d.entry === tag) return "libère l’entrée";
  if (d.wave?.mainProtection === tag) return "abrite le principal des vagues";
  if (d.wave?.secondaryProtection === tag) return "abrite les lieux des vagues";
  if (d.wave?.periodProtection === tag) return "espace les vagues";
  if (d.growth?.protection === tag) return "freine la hausse d’influence";
  return "";
}
/** The place on the board that gives this preparation, if any. */
export function preparationSource(state, tag) {
  return (state.objectives ?? []).find(
    (o) => o.kind !== "main" && (o.rewards ?? []).some((r) => r.type === "preparation" && r.tag === tag),
  );
}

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
          label = labels[tag] ?? tag,
          source = preparationSource(state, tag),
          place = source ? objectiveName(state.region, source) : label,
          effect = preparationEffect(objective, tag);
        return (
          '<span class="preparation-chip type-' +
          esc(tag) +
          (obtained ? " is-obtained" : "") +
          '" title="' +
          esc(place + (effect ? " " + effect : "") + (obtained ? " · obtenu" : " · facultatif, à obtenir sur ce lieu")) +
          '" aria-label="' +
          esc(place + (effect ? " " + effect : "") + (obtained ? ", obtenu" : ", à obtenir")) +
          '">' +
          icon(tag) +
          "<span>" +
          esc(place) +
          "</span>" +
          (effect ? "<em>" + esc(effect) + "</em>" : "") +
          '<b aria-hidden="true">' +
          (obtained ? "✓" : "") +
          "</b></span>"
        );
      })
      .join("") +
    "</span>"
  );
}
