// Presentation only: aggregate adjacent events, never cross a choice or consequence.
const batchable = new Set(["campaign-xp", "draw", "discard", "recall"]);
export function presentationPlan(events) {
  const plan = [];
  for (let i = 0; i < events.length;) {
    const event = events[i];
    if (!batchable.has(event.type)) { plan.push(event); i++; continue; }
    const batch = [event]; i++;
    while (i < events.length && events[i].type === event.type) batch.push(events[i++]);
    plan.push({ type: "visual-batch", operation: event.type, events: batch, snapshot: batch.at(-1).snapshot });
  }
  return plan;
}

export function effectTone(e) {
  if (["damage", "burned", "famine", "main-pressure", "threshold-increased", "supplies-lost", "alarm-triggered", "site-unstable", "supplies-dried", "defeat"].includes(e.type)) return "damage";
  if (e.type === "supplies" && e.after < e.before) return "damage";
  if (["heal", "shielded", "protected", "intercepted", "recruited", "hero-entry-protected"].includes(e.type)) return "recover";
  return "success";
}

export function holdCampaignBoard(state, busy, hasBoard) {
  return Boolean(busy && hasBoard && state.campaign && ["camp", "campaign-complete"].includes(state.phase));
}
