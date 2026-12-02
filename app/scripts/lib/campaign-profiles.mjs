import { objectivePlan } from "./objectives-profiles.mjs";
import { findCard } from "../../src/domain/v2/zones.js";
export const CAMPAIGN_PROFILE_VERSION = "campaign-pilot.1";
export function campaignPlan(engine, s, profile, halt = "auto") {
  if (s.decision) {
    const d = s.decision;
    let option = d.options.find(o => o.id === (profile === "opportuniste" ? "effect" : "primary"));
    option ??= d.options.find(o => o.id === (profile === "prudent" ? "preserve-digue" : "break-digue"));
    if (!option) option = [...d.options].sort((a, b) => {
      const ca = findCard(s, a.cardId)?.card, cb = findCard(s, b.cardId)?.card;
      if (a.equipment && b.equipment) return (cb?.equipments.length < 2 ? 1 : 0) - (ca?.equipments.length < 2 ? 1 : 0);
      if (a.actionLabel === "Soigner +1 PV" && b.actionLabel === "Soigner +1 PV") return ca.hp - cb.hp;
      return 0;
    })[0];
    return { type: "CHOOSE_DECISION", decisionId: d.id, optionId: option.id };
  }
  if (s.phase === "camp") {
    if (s.campaign.halt.activity) return { type: "LEAVE_CAMP" };
    const visible = [...s.zones.deck, ...s.zones.hand, ...s.zones.discard]; // full roster is visible at halt
    const wounds = visible.filter(c => c.type === "minion").reduce((n, c) => n + c.maxHp - c.hp, 0);
    const activity = halt === "auto" ? s.resources.supplies <= 4 ? "forage" : wounds >= 4 ? "heal" : "train" : halt;
    return { type: "CAMP_ACTIVITY", activity };
  }
  if (s.phase !== "playing") return null;
  const main = s.objectives.find(o => o.kind === "main");
  if (!engine.evaluate(s, main) && !engine.getReadyObjectives(s).length && profile === "prudent" && !main.attached.length && s.turn <= 4) {
    const a = s.objectives.find(o => o.kind === "antagonist" && o.status === "active");
    const hand = s.zones.hand.filter(c => c.type === "minion" && c.hp > 0);
    if (a && hand.length && engine.evaluate(s, { ...a, attached: [...a.attached, ...hand] })) {
      const card = hand.find(c => c.domains.guerre > 0) ?? hand[0];
      return { type: "ASSIGN", cardId: card.id, objectiveId: a.id };
    }
  }
  return objectivePlan(engine, s, profile);
}
