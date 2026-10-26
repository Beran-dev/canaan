export function nextPressure(state) {
  return (state.region.pressure ?? []).find((p) => !(state.region.pressureFired ?? []).includes(p.id));
}
export function pressureLines(state) {
  return [
    ...(state.region.pressure ?? []).map((p) => `Fin du tour ${p.turn} : ${p.label}${state.region.pressureFired?.includes(p.id) ? " (déjà survenue)" : ""}.`),
    ...state.objectives.filter((o) => o.status === "active" && o.alarm).map((o) => `${o.title} : ${o.alarm.label} · échéance fin du tour ${o.bornTurn + o.alarm.after}${o.alarmFired ? " (déjà survenue)" : ""}.`),
    ...(state.region.intel?.length ? ["Lieux repérés : " + state.region.intel.map((o) => o.title).join(" → ") + "."] : []),
    "Quitter la région annule ses dangers restants. Les échéances régionales ne sont pas des menaces locales ; Diversion ne les annule pas.",
  ];
}
