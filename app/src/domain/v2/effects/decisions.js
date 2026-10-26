import { requireRule } from "../errors.js";
export const decisionEffects = {
  choose(ctx, e) {
    requireRule(
      Array.isArray(e.options) && e.options.length > 0,
      "Choix vide.",
    );
    requireRule(
      e.options.every(
        (o) => typeof o.id === "string" && Array.isArray(o.effects),
      ),
      "Choix invalide.",
    );
    requireRule(
      new Set(e.options.map((o) => o.id)).size === e.options.length,
      "Options dupliquées.",
    );
    if (e.options.length === 1 && !e.forceChoice) {
      ctx.prepend(e.options[0].effects);
      return;
    }
    ctx.state.decision = {
      id: `decision-${ctx.state.nextId++}`,
      title: e.title ?? "",
      options: structuredClone(e.options),
      resumePhase: ctx.state.phase,
      canSkip: e.optional === true,
    };
    ctx.state.phase = "awaiting-choice";
    ctx.emit("decision", { decisionId: ctx.state.decision.id });
  },
};
