import { plan } from "./v2-policy.mjs";
import { allMembers, findCard } from "../../src/domain/v2/zones.js";
import { canUseTactic } from "../../src/domain/v2/region/diversity.js";
import { minimumPowerCost } from "../../src/domain/v2/modifiers.js";
export const PROFILE_SEEDS = [1, 2, 7, 19, 42];
export function candidates(s) {
  if (s.decision)
    return [
      ...s.decision.options.map((o) => ({
        type: "CHOOSE_DECISION",
        decisionId: s.decision.id,
        optionId: o.id,
      })),
      ...(s.decision.canSkip
        ? [{ type: "SKIP_REWARD", decisionId: s.decision.id }]
        : []),
    ];
  if (s.phase === "camp")
    return [
      { type: "LEAVE_CAMP" },
      ...allMembers(s)
        .filter(
          (c) => s.journey.healingRemaining > 0 && c.hp > 0 && c.hp < c.maxHp,
        )
        .map((c) => ({ type: "CAMP_HEAL", cardId: c.id })),
    ];
  if (s.phase !== "playing") return [];
  const out = [{ type: "END_TURN" }],
    active = s.objectives.filter((o) => o.status === "active");
  for (const c of s.zones.hand) {
    if (c.type === "minion" && c.hp > 0)
      out.push(
        ...active.map((o) => ({
          type: "ASSIGN",
          cardId: c.id,
          objectiveId: o.id,
        })),
      );
    else if (c.type === "power" && minimumPowerCost(s, c) <= s.resources.command) {
      if (["diversion", "forced-march", "night-work", "prepare-site"].includes(c.effects[0].type)) {
        out.push(...active.filter((o) => canUseTactic(s, c, o)).map((o) => ({ type: "PLAY_POWER", cardId: c.id, objectiveId: o.id })));
        continue;
      }
      if (
        ["boost", "heal-objective", "shield-objective"].includes(
          c.effects[0].type,
        )
      )
        out.push(
          ...active
            .filter(
              (o) =>
                o.attached.length &&
                (c.effects[0].type !== "heal-objective" ||
                  o.attached.some((m) => m.hp < m.maxHp)),
            )
            .map((o) => ({
              type: "PLAY_POWER",
              cardId: c.id,
              objectiveId: o.id,
            })),
        );
      else if (
        c.effects[0].type !== "recall" ||
        s.zones.discard.some((m) => m.type === "minion" && m.hp > 0)
      )
        out.push({ type: "PLAY_POWER", cardId: c.id });
    }
  }
  out.push(
    ...active
      .filter((o) => o.payment && !o.paid && s.resources.supplies >= o.payment)
      .map((o) => ({ type: "PAY_OBJECTIVE", objectiveId: o.id })),
  );
  return out;
}
export function excellentPlan(engine, s, style = "balanced") {
  if (s.phase === "camp") {
    const wounded = allMembers(s)
      .filter((c) => c.hp > 0 && c.hp < c.maxHp)
      .sort((a, b) => a.hp - b.hp || b.maxHp - a.maxHp);
    return [
      s.journey.healingRemaining && wounded.length
        ? { type: "CAMP_HEAL", cardId: wounded[0].id }
        : { type: "LEAVE_CAMP" },
    ];
  }
  if (s.decision) {
    const approachValue = (option) => {
      const a = option.approach;
      if (!a) return 0;
      const available = [...s.zones.hand, ...s.objectives.find((o) => o.id === option.effects[0].objectiveId).attached].filter((c) => c.type === "minion");
      const ratio = (c) => c.type === "domain" ? available.reduce((n, m) => n + (m.domains[c.domain] ?? 0), 0) / c.amount : c.type === "all" ? Math.min(...c.rules.map(ratio)) : c.type === "hold" ? ratio(c.rule) / 1.5 : 0;
      return Math.min(2, ratio(a.condition)) * 20 - (a.suppliesCost ?? 0) - (a.successDamage ?? 0);
    };
    const value = (o) =>
      approachValue(o) + o.effects.reduce((n, e) => {
        const c = o.cardPreview ?? findCard(s, o.cardId ?? e.cardId)?.card;
        if (e.type === "damage") return n + (c?.shield ? 20 : c?.hp ?? 0);
        if (e.type === "objective-push") {
          const target = s.objectives.find((o) => o.id === e.objectiveId);
          const required = JSON.stringify(target.condition).includes(e.domain);
          return n + (required ? 20 : 0);
        }
        if (e.type === "order-deck") return n + (c?.type === "minion" ? 5 + c.hp : 1);
        if (e.type === "gain-support") return n + 8;
        if (e.type === "recruit")
          return (
            n +
            10 +
            (c?.hp ?? 0) +
            Object.values(c?.domains ?? {}).reduce((a, b) => a + b, 0)
          );
        if (e.type === "equip")
          return (
            n +
            8 +
            e.amount * 3 -
            (c?.equipment?.amount ?? 0) * 3 +
            (c?.domains?.[e.domain] ?? 0) * 0.2
          );
        if (e.type === "heal") return n + 5 + 5 / (c?.hp || 1);
        if (e.type === "return-victor") return n + 5 + (c?.hp ?? 0);
        if (e.type === "scout-top")
          return n + (c?.type === "minion" ? 4 + (c.hp ?? 0) : 2);
        return n + 1;
      }, 0);
    const best = [...s.decision.options].sort((a, b) => value(b) - value(a))[0];
    return [
      { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: best.id },
    ];
  }
  const batch = plan(engine, s, style);
  if (s.region.pressure && batch[0]?.type !== "END_TURN") return batch.slice(0, 1);
  if (batch.length === 1 && batch[0].type === "END_TURN") {
    for (const card of s.zones.hand.filter(
      (c) => c.type === "power" && c.commandCost <= s.resources.command,
    )) {
      const effect = card.effects[0].type;
      const tactic = s.objectives.find((o) => canUseTactic(s, card, o) && (effect !== "diversion" || o.attached.length || o.alarm && s.turn - o.bornTurn >= o.alarm.after));
      if (tactic) return [{ type: "PLAY_POWER", cardId: card.id, objectiveId: tactic.id }];
      const target = s.objectives.find(
        (o) =>
          o.status === "active" &&
          o.attached.length &&
          (effect === "heal-objective"
            ? o.attached.some((c) => c.hp < c.maxHp)
            : effect === "shield-objective" &&
              o.attached.some((c) => !c.shield)),
      );
      if (target)
        return [
          { type: "PLAY_POWER", cardId: card.id, objectiveId: target.id },
        ];
    }
  }
  return batch;
}
export function rankRun(r) {
  return (
    (r.phase === "won" ? 1e6 : 0) +
    r.region * 10000 -
    r.burned * 400 -
    r.exhausted * 30 +
    r.hp * 3 -
    r.turns
  );
}

export const PROFILE_VERSION = 3;
export const PLAYER_PROFILES = Object.freeze({
  perfect: Object.freeze({ label: "Oracle limité", adviceProbability: null }),
  excellent: Object.freeze({ label: "Excellent", adviceProbability: 1 }),
  good: Object.freeze({ label: "Bon", adviceProbability: 3 / 4 }),
  medium: Object.freeze({ label: "Moyen", adviceProbability: 2 / 3 }),
  mediocre: Object.freeze({ label: "Médiocre", adviceProbability: 1 / 2 }),
  random: Object.freeze({ label: "Aléatoire", adviceProbability: 0 }),
});
// A new draw per atomic decision; fixed benchmark routes are excluded.
export function profileAction(engine, state, profileId, nextRandom) {
  const probability = PLAYER_PROFILES[profileId]?.adviceProbability;
  if (!["good", "medium", "mediocre"].includes(profileId))
    throw Error("Unknown mixed profile: " + profileId);
  if (nextRandom() < probability)
    return { command: excellentPlan(engine, state)[0], source: "advised" };
  const legal = candidates(state);
  if (!legal.length) throw Error("No legal action for " + profileId);
  return {
    command: legal[Math.floor(nextRandom() * legal.length)],
    source: "random",
  };
}
