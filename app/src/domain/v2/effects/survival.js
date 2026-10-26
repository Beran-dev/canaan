import { integer } from "../errors.js";
import { allMembers, locations, moveCard } from "../zones.js";
export const survivalEffects = {
  "gain-supplies"(ctx, e) {
    integer(e.amount, "Vivres");
    const before = ctx.state.resources.supplies;
    ctx.state.resources.supplies = Math.min(
      ctx.state.config.suppliesCap,
      before + e.amount,
    );
    ctx.emit("supplies", { before, after: ctx.state.resources.supplies });
  },
  upkeep(ctx) {
    const s = ctx.state;
    if (s.resources.supplies > 0) {
      s.resources.supplies--;
      ctx.emit("upkeep", { supplies: s.resources.supplies });
      return;
    }
    // Never announce losses before resolution. No RNG consumption and no on-death hook.
    const members = locations(s)
      .flatMap((l) => l.cards)
      .filter((c) => c.type === "minion");
    const count = Math.min(
      members.length,
      2 ** Math.min(s.region.famineCount, 52),
    );
    s.region.famineCount++;
    for (const card of members.slice(0, count)) {
      moveCard(s, card.id, { zone: "burned" });
      card.status = "burned";
      delete card.equipment;
      s.modifiers = s.modifiers.filter((m) => m.cardId !== card.id);
      ctx.emit("burned", { cardId: card.id, reason: "famine" });
    }
    ctx.emit("famine", { count });
    if (!allMembers(s).length)
      ctx.prepend([{ type: "defeat", reason: "disappeared" }]);
  },
  defeat(ctx, e) {
    ctx.state.phase = "lost";
    ctx.state.defeatReason = e.reason;
    ctx.state.pendingEffects = [];
    ctx.state.decision = null;
    ctx.emit("defeat", { reason: e.reason });
  },
};
