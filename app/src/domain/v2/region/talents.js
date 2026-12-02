import { recoverCard } from "../effects/cards.js";
import { requireRule } from "../errors.js";
import { moveCard, findCard } from "../zones.js";
function hasDomain(c, domain) {
  return (
    (c.type === "domain" && c.domain === domain) ||
    (c.rules ?? []).some((r) => hasDomain(r, domain))
  );
}
export const talentEffects = {
  "victory-recall"(ctx, e) {
    const ids = e.sourceEvent.cardIds ?? [];
    const members = ctx.state.zones.discard.filter(
      (c) => ids.includes(c.id) && c.type === "minion" && c.hp > 0,
    );
    if (!members.length) return;
    ctx.prepend([
      {
        type: "choose",
        optional: true,
        title: "Conquérants · reprendre un vainqueur",
        options: members.map((c) => ({
          id: c.id,
          cardId: c.id,
          actionLabel: "Reprendre en main",
          label: c.name + " · " + c.hp + " PV",
          effects: [{ type: "return-victor", cardId: c.id }],
        })),
      },
    ]);
  },
  "return-victor"(ctx, e) {
    const card = ctx.state.zones.discard.find((c) => c.id === e.cardId);
    requireRule(
      card?.type === "minion" && card.hp > 0,
      "Ce survivant n’est plus disponible.",
    );
    recoverCard(ctx, card);
  },
  "guard-damage"(ctx, e) {
    const event = e.sourceEvent,
      pending = ctx.state.pendingEffects.find(
        (p) => p.type === "apply-damage" && p.token === event.token,
      );
    if (!pending) return;
    const o = ctx.state.objectives.find((o) => o.id === event.objectiveId),
      target = findCard(ctx.state, event.cardId)?.card;
    if (!target || target.shield) return;
    if (
      ctx.state.banner === "watchers" &&
      o &&
      hasDomain(o.condition, "science")
    ) {
      const key = `turn:${ctx.state.region.index}:${ctx.state.turn}:watchers`;
      if (!ctx.state.triggerUses[key]) {
        ctx.state.triggerUses[key] = 1;
        pending.prevented = 1;
        ctx.emit("protected", { cardId: target.id, objectiveId: event.objectiveId, source: event.source, protection: "watchers" });
        return;
      }
    }
    const guardian = o?.attached.find(
      (c) => c.talent === "guardian" && c.hp > 0 && c.id !== target.id,
    );
    const key = `turn:${ctx.state.region.index}:${ctx.state.turn}:guardian`;
    if (guardian && !ctx.state.triggerUses[key]) {
      ctx.state.triggerUses[key] = 1;
      pending.cardId = guardian.id;
      ctx.emit("intercepted", { cardId: guardian.id, protectedId: target.id, objectiveId: event.objectiveId, source: event.source });
    }
  },
};
export const regionRules = [
  {
    id: "forager",
    on: "objective-completed",
    when: (s, e) => {
      const o = s.objectives.find((o) => o.id === e.objectiveId);
      return (
        o?.attached.some((c) => c.talent === "forager") &&
        o.rewards.some((r) => r.type === "gain-supplies")
      );
    },
    limit: { scope: "region", max: 1 },
    effects: [{ type: "gain-supplies", amount: 1 }],
  },
  {
    id: "conquerors",
    on: "objective-completed",
    when: (s, e) =>
      s.banner === "conquerors" &&
      hasDomain(
        s.objectives.find((o) => o.id === e.objectiveId).condition,
        "guerre",
      ),
    limit: { scope: "region", max: 1 },
    effects: [{ type: "victory-recall" }],
  },
  {
    id: "guard-damage",
    on: "damage-requested",
    effects: [{ type: "guard-damage" }],
  },
  {
    id: "archivist",
    on: "objective-completed",
    when: (s, e) => {
      const o = s.objectives.find((o) => o.id === e.objectiveId);
      return (
        o &&
        hasDomain(o.condition, "science") &&
        o.attached.some((c) => c.talent === "archivist")
      );
    },
    limit: { scope: "turn", max: 1 },
    effects: [
      {
        type: "scout",
        count: 2,
        title: "Archiviste · préparer la prochaine pioche",
      },
    ],
  },
  {
    id: "builders",
    on: "objective-completed",
    when: (s, e) =>
      s.banner === "builders" &&
      hasDomain(
        s.objectives.find((o) => o.id === e.objectiveId).condition,
        "travail",
      ),
    limit: { scope: "region", max: 1 },
    effects: [{ type: "gain-supplies", amount: 1 }],
  },
];
