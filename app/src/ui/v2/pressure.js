import { mainDangerLines } from '../../domain/v2/region/objective-dangers.js';
import { objectiveName } from "./names.js";
export function nextPressure(state) {
  return (state.region.pressure ?? []).find((p) => !(state.region.pressureFired ?? []).includes(p.id));
}
export function pressureLines(state) {
  return [
    ...state.objectives.filter(o => o.kind === "antagonist" && o.status === "active").map(o => `${o.title} : ${o.threatLabel}. Cette menace s’ajoute aux dangers du principal, après ses effets.`),
    ...mainDangerLines(state, state.objectives.find(o=>o.kind==="main") ?? {}),
    ...(state.region.pressure ?? []).map((p) => `Fin du tour ${p.turn} : ${p.label}${state.region.pressureFired?.includes(p.id) ? " (déjà survenue)" : ""}.`),
    ...state.objectives.filter((o) => o.status === "active" && o.alarm).map((o) => `${objectiveName(state.region, o)} : ${o.alarm.label} · échéance fin du tour ${o.bornTurn + o.alarm.after}${o.alarmFired ? " (déjà survenue)" : ""}.`),
    ...(state.region.intel?.length ? ["Lieux repérés : " + state.region.intel.map((o) => objectiveName(state.region, o)).join(" → ") + "."] : []),
    "Quitter la région annule ses dangers restants. Diversion couvre seulement les menaces locales des secondaires ; elle ne couvre ni l’entrée ni les vagues du principal.",
  ];
}
