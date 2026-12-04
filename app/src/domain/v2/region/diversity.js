import { requireRule } from "../errors.js";
import { assignMember } from "../commands.js";
import { findCard, moveCard } from "../zones.js";
import { conditionDomains, objectiveDomainValue } from "../modifiers.js";
import { TACTICAL_POWERS } from "../../../content/v2/expedition-diversity.js";

const active = (ctx, id) => ctx.state.objectives.find((o) => o.id === id && o.status === "active");
const key = (s, talent, id = "") => `region:${s.region.index}:${talent}:${id}`;
export function canUseTactic(state, card, o) {
  const type = card?.effects?.[0]?.type;
  if (!o || o.status !== "active") return false;
  if (type === "diversion") return Boolean(o.kind !== "main" && (o.threat || o.alarm && !o.alarmFired) && o.divertedTurn !== state.turn);
  if (type === "forced-march") return o.attached.length > 0 && conditionDomains(o.condition).length > 0 && state.resources.supplies >= 1 && o.pushTurn !== state.turn;
  if (type === "night-work") return o.condition.type === "hold" && o.attached.length > 0 &&
    (o.holdCount ?? 0) < o.condition.turns && meets(state, o, o.condition.rule);
  if (type === "prepare-site") return !o.attached.length && !o.prepared && !o.approaches && conditionDomains(o.condition).length > 0;
  return false;
}
function meets(s, o, c) {
  if (c.type === "domain") return objectiveDomainValue(s, o, c.domain) >= c.amount;
  if (c.type === "all") return c.rules.every((r) => meets(s, o, r));
  return false;
}
function domainRules(c, domain) {
  return c.type === "domain" ? (!domain || c.domain === domain ? [c] : []) : c.rule ? domainRules(c.rule, domain) : (c.rules ?? []).flatMap((r) => domainRules(r, domain));
}
const offer = (ctx, title, options, optional = true) => {
  if (options.length) ctx.prepend([{ type: "choose", title, options, optional, forceChoice: optional }]);
};
export const diversityEffects = {
  "approach-offer"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(o?.approaches && !o.approachId && !o.attached.length, "L’approche est déjà engagée.");
    offer(ctx, "Choisir l’approche · " + o.title, o.approaches.filter((a) => ctx.state.resources.supplies >= (a.suppliesCost ?? 0)).map((a) => ({
      id: a.id, label: a.name + (a.suppliesCost ? ` · payer ${a.suppliesCost} vivre` : "") + " · " + a.rewardLabel,
      approach: structuredClone(a),
      effects: [{ type: "select-approach", objectiveId: o.id, cardId: e.cardId, approachId: a.id }],
    })));
  },
  "select-approach"(ctx, e) {
    const o = active(ctx, e.objectiveId), a = o?.approaches?.find((a) => a.id === e.approachId);
    const card = ctx.state.zones.hand.find((c) => c.id === e.cardId && c.type === "minion" && c.hp > 0);
    requireRule(a && card && !o.approachId && !o.attached.length && ctx.state.resources.supplies >= (a.suppliesCost ?? 0), "Approche indisponible.");
    ctx.state.resources.supplies -= a.suppliesCost ?? 0;
    Object.assign(o, { approachId: a.id, approachName: a.name, condition: structuredClone(a.condition), rewards: structuredClone(a.rewards), rewardLabel: a.rewardLabel, successDamage: a.successDamage ?? 0 });
    ctx.emit("approach-chosen", { objectiveId: o.id, approachName: a.name, suppliesCost: a.suppliesCost ?? 0 });
    assignMember(ctx, card, o);
  },
  "success-damage"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    if (!o || !e.remaining || !o.attached.length) return;
    offer(ctx, `Répartir les blessures · ${e.remaining} restante(s)`, o.attached.filter((c) => c.hp > 0).map((c) => ({
      id: c.id, cardId: c.id, actionLabel: "Recevoir 1 blessure", label: `${c.name} · ${c.hp}/${c.maxHp} PV`,
      effects: [{ type: "damage", cardId: c.id, objectiveId: o.id, amount: 1 }, { ...e, remaining: e.remaining - 1 }],
    })), false);
  },
  diversion(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(canUseTactic(ctx.state, { effects: [e] }, o), "Choisissez un lieu menacé non couvert ce tour.");
    o.divertedTurn = ctx.state.turn;
    ctx.emit("diverted", { objectiveId: o.id });
  },
  "forced-march"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(canUseTactic(ctx.state, { effects: [e] }, o), "Un lieu occupé et 1 vivre sont requis, une fois par lieu et par tour.");
    offer(ctx, "Marche forcée · choisir le domaine (+3 pour ce tour, coûte 1 vivre)", ["guerre", "science", "travail"].map((domain) => ({ id: domain, label: domain, domain, effects: [{ type: "objective-push", objectiveId: o.id, domain, amount: e.amount }] })), false);
  },
  "objective-push"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(o?.attached.length && o.pushTurn !== ctx.state.turn && ctx.state.resources.supplies >= 1 && ["guerre", "science", "travail"].includes(e.domain), "Marche forcée indisponible.");
    ctx.state.resources.supplies--;
    o.pushTurn = ctx.state.turn;
    o.push = { [e.domain]: e.amount };
    ctx.emit("objective-pushed", { objectiveId: o.id, domain: e.domain, amount: e.amount });
  },
  "prepare-site"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(canUseTactic(ctx.state, { effects: [e] }, o), "Choisissez un lieu vide, sans approche et pas encore préparé.");
    offer(ctx, "Préparatifs minutieux · réduire un seuil de 2", [...new Set(conditionDomains(o.condition))].map((domain) => ({ id: domain, label: domain, domain, effects: [{ type: "lower-site", objectiveId: o.id, domain, amount: e.amount }] })), false);
  },
  "lower-site"(ctx, e) {
    const o = active(ctx, e.objectiveId), rules = o && domainRules(o.condition, e.domain);
    requireRule(o && !o.attached.length && !o.prepared && rules.length, "Lieu déjà engagé ou préparé.");
    rules[0].amount = Math.max(0, rules[0].amount - e.amount);
    o.prepared = true;
    ctx.emit("site-prepared", { objectiveId: o.id, domain: e.domain, amount: rules[0].amount });
  },
  "night-work"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(canUseTactic(ctx.state, { effects: [e] }, o), "Une tenue en cours dont le seuil est atteint est requise.");
    o.holdCount = (o.holdCount ?? 0) + 1;
    ctx.emit("night-worked", { objectiveId: o.id, count: o.holdCount });
    ctx.prepend([{ type: "success-damage", objectiveId: o.id, remaining: 1 }, { type: "validate-night-work", objectiveId: o.id }]);
  },
  "validate-night-work"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    if (o?.condition.type === "hold" && !ctx.evaluate({ ...o, condition: o.condition.rule })) {
      o.holdCount = 0;
      ctx.emit("hold-broken", { objectiveId: o.id });
    }
  },
  "order-deck"(ctx, e) {
    const ids = e.remaining ?? ctx.state.zones.deck.slice(0, e.count).map((c) => c.id), ordered = e.ordered ?? [];
    if (ids.length <= 1) {
      const top = [...ordered, ...ids].map((id) => ctx.state.zones.deck.find((c) => c.id === id));
      requireRule(top.every(Boolean), "Les cartes à ordonner ont changé.");
      const selected = new Set(top.map((c) => c.id));
      ctx.state.zones.deck = [...top, ...ctx.state.zones.deck.filter((c) => !selected.has(c.id))];
      ctx.emit("deck-ordered", { cardIds: top.map((c) => c.id) });
      return;
    }
    offer(ctx, `Présages · choisir la carte en position ${ordered.length + 1}`, ids.map((id) => ({ id, cardId: id, label: findCard(ctx.state, id)?.card.name, actionLabel: `Placer en position ${ordered.length + 1}`, effects: [{ type: "order-deck", remaining: ids.filter((other) => other !== id), ordered: [...ordered, id] }] })), false);
  },
  "ward-offer"(ctx, e) {
    offer(ctx, "Neutraliser la prochaine menace locale d’un autre lieu", ctx.state.objectives.filter((o) => o.kind !== "main" && o.status === "active" && o.id !== e.objectiveId && !o.ward && (o.threat || o.alarm && !o.alarmFired)).map((o) => ({ id: o.id, label: o.title, objectivePreview: { title: o.title, text: o.threatLabel ?? o.alarm?.label }, effects: [{ type: "ward-site", objectiveId: o.id }] })));
  },
  "ward-site"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    requireRule(o && o.kind !== "main" && !o.ward, "La menace de ce lieu ne peut pas être écartée.");
    o.ward = true;
    ctx.emit("site-warded", { objectiveId: o.id });
  },
  "early-ward"(ctx, e) {
    if (ctx.state.turn < e.beforeTurn) ctx.prepend([{ type: "ward-offer", objectiveId: e.objectiveId }]);
  },
  "reveal-sites"(ctx, e) {
    ctx.state.region.intel = ctx.state.region.remaining.slice(0, e.count).map((o) => ({ id: o.id, title: o.title }));
    ctx.emit("sites-revealed", { titles: ctx.state.region.intel.map((o) => o.title) });
  },
  "recover-power-offer"(ctx) {
    offer(ctx, "Placer un pouvoir de la défausse au-dessus de la pioche", ctx.state.zones.discard.filter((c) => c.type === "power").map((c) => ({ id: c.id, cardId: c.id, label: c.name, actionLabel: "Placer au-dessus de la pioche", effects: [{ type: "recover-power-top", cardId: c.id }] })));
  },
  "recover-power-top"(ctx, e) {
    const c = ctx.state.zones.discard.find((c) => c.id === e.cardId && c.type === "power");
    requireRule(c, "Pouvoir absent de la défausse.");
    moveCard(ctx.state, c.id, { zone: "deck" });
    ctx.state.zones.deck.unshift(ctx.state.zones.deck.pop());
    ctx.emit("power-prepared", { cardId: c.id });
  },
  "exchange-power-offer"(ctx) {
    offer(ctx, "Échanger un pouvoir de la main (facultatif)", ctx.state.zones.hand.filter((c) => c.type === "power").map((c) => ({ id: c.id, cardId: c.id, label: c.name, actionLabel: "Proposer ce pouvoir à l’échange", effects: [{ type: "exchange-options", cardId: c.id }] })));
  },
  "exchange-options"(ctx, e) {
    const first = (ctx.state.region.index + ctx.state.turn) % TACTICAL_POWERS.length;
    offer(ctx, "Choisir le nouveau pouvoir · le précédent sera retiré du voyage", [TACTICAL_POWERS[first], TACTICAL_POWERS[(first + 1) % TACTICAL_POWERS.length]].map((c) => ({ id: c.id, label: c.name, cardPreview: c, actionLabel: "Échanger · rejoint la défausse", effects: [{ type: "exchange-power", cardId: e.cardId, definitionId: c.id }] })));
  },
  "exchange-power"(ctx, e) {
    const c = ctx.state.zones.hand.find((c) => c.id === e.cardId && c.type === "power");
    requireRule(c && TACTICAL_POWERS.some((p) => p.id === e.definitionId), "Échange indisponible.");
    moveCard(ctx.state, c.id, { zone: "burned" });
    c.status = "retired";
    ctx.emit("power-retired", { cardId: c.id });
    ctx.prepend([{ type: "gain-support", definitionId: e.definitionId }]);
  },
  "scout-talent"(ctx, e) {
    const c = findCard(ctx.state, e.sourceEvent.cardId)?.card;
    if (c?.talent !== "pathfinder") return;
    const used = key(ctx.state, "pathfinder", c.id);
    if (ctx.state.triggerUses[used]) return;
    ctx.state.triggerUses[used] = 1;
    ctx.prepend([{ type: "reveal-sites", count: 1 }]);
  },
  "medic-talent"(ctx, e) {
    const members = (e.sourceEvent.cardIds ?? []).map((id) => findCard(ctx.state, id)?.card).filter((c) => c?.hp > 0);
    const medics = members.filter((c) => c.talent === "field-medic");
    const medic = medics.find((c) => !ctx.state.triggerUses[key(ctx.state, "medic", c.id)]);
    const wounded = members.filter((c) => c.id !== medic?.id && c.hp < c.maxHp);
    if (!medic || !wounded.length) return;
    ctx.state.triggerUses[key(ctx.state, "medic", medic.id)] = 1;
    offer(ctx, "Porteur des blessés · soigner un autre survivant", wounded.map((c) => ({ id: c.id, cardId: c.id, label: c.name, actionLabel: "Soigner +1 PV", effects: [{ type: "heal", cardId: c.id, amount: 1 }] })));
  },
  "adversity-step"(ctx) {
    const s = ctx.state;
    const effects = [];
    for (const o of s.objectives.filter((o) => o.kind !== "main" && o.status === "active" && o.bornTurn < s.turn)) {
      if (o.alarm && !o.alarmFired && s.turn - o.bornTurn >= o.alarm.after) {
        o.alarmFired = true;
        ctx.emit("alarm-triggered", { objectiveId: o.id, label: o.alarm.label });
        effects.push({ type: "local-threat", objectiveId: o.id, effects: o.alarm.effects });
      }
      if (o.reinforcements && (o.reinforcementCount ?? 0) < o.reinforcements.cap) {
        o.reinforcementCount = (o.reinforcementCount ?? 0) + 1;
        effects.push({ type: "raise-site", objectiveId: o.id, domain: "guerre", amount: 1 });
      }
    }
    s.region.pressureFired ??= [];
    for (const p of s.region.pressure ?? []) if (s.turn >= p.turn && !s.region.pressureFired.includes(p.id)) {
      s.region.pressureFired.push(p.id);
      ctx.emit("regional-deadline", { label: p.label, turn: p.turn });
      effects.push(...p.effects);
    }
    ctx.prepend(effects);
  },
  "lose-supplies"(ctx, e) {
    const before = ctx.state.resources.supplies;
    ctx.state.resources.supplies = Math.max(0, before - e.amount);
    ctx.emit("supplies-lost", { before, after: ctx.state.resources.supplies });
  },
  "raise-site"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    if (!o || o.bornTurn >= ctx.state.turn) return;
    const rule = domainRules(o.condition, e.domain)[0];
    if (!rule) return;
    rule.amount += e.amount;
    ctx.emit("threshold-increased", { objectiveId: o.id, amount: rule.amount, domain: rule.domain });
  },
  "hazard-groups"(ctx, e) {
    ctx.prepend(ctx.state.objectives.filter((o) => o.kind !== "main" && o.status === "active" && o.bornTurn < ctx.state.turn && o.attached.length && (o.tags?.includes(e.tag) || o.rewards.some((r) => r.type === "preparation" && r.tag === e.tag))).map((o) => ({ type: "damage", objectiveId: o.id, amount: e.amount })));
  },
  "mark-unstable"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    if (o && o.bornTurn < ctx.state.turn) { o.unstable = true; ctx.emit("site-unstable", { objectiveId: o.id }); }
  },
  "collapse-site"(ctx, e) {
    const o = active(ctx, e.objectiveId);
    if (o?.unstable && o.attached.length) ctx.prepend([{ type: "success-damage", objectiveId: o.id, remaining: e.amount }]);
  },
  "dry-supplies"(ctx, e) {
    const o = ctx.state.objectives.find((o) => o.kind !== "main" && o.status === "active" && o.bornTurn < ctx.state.turn && o.rewards.some((r) => r.type === "gain-supplies"));
    if (!o) return;
    const r = o.rewards.find((r) => r.type === "gain-supplies");
    r.amount = Math.max(0, r.amount - e.amount);
    ctx.emit("supplies-dried", { objectiveId: o.id, amount: r.amount });
  },
};
export const diversityRules = [
  { id: "pathfinder", on: "assigned", when: (s, e) => findCard(s, e.cardId)?.card.talent === "pathfinder", effects: [{ type: "scout-talent" }] },
  { id: "field-medic", on: "objective-completed", effects: [{ type: "medic-talent" }] },
];
