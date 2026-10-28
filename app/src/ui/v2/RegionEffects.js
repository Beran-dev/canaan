import { EffectsView } from "../effects/EffectsView.js";
import { eventText } from "./presenters.js";
import { placeToken, tokenImpact } from "./TokenPlacement.js";
import { rollObjective } from "./RollObjective.js";
export class RegionEffects {
  constructor(root, announce) {
    this.shared = new EffectsView(root, announce);
    this.root = root;
    this.announce = announce;
  }
  async present(ctx) {
    const { event: e, commit, signal, wait } = ctx,
      cleanups = [];
    const previous = this.shared.card(e.cardId),
      source = previous?.closest(".objective");
    try {
      if (ctx.isSkipping()) {
        commit();
        return;
      }
      if (e.type === "assigned") {
        const target = this.shared.objective(e.objectiveId);
        await placeToken(previous, target, ctx, cleanups);
        if (signal.aborted) return;
      }
      if (e.type === "objective-replaced") {
        const old = this.shared.objective(e.previousId);
        const closing = [];
        const clearClosing = () => closing.splice(0).forEach(cleanup => cleanup());
        cleanups.push(clearClosing);
        rollObjective(old, ctx, closing);
        await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 480);
        if (signal.aborted) return;
        // Remove the viewport rollers before committing/rendering the next card.
        clearClosing();
      }
      commit();
      if (e.type === "assigned") {
        tokenImpact(this.shared.objective(e.objectiveId), this.shared.card(e.cardId), ctx, cleanups);
        this.announce(eventText(e, ctx.before));
        await wait(330);
        return;
      }
      if (e.type === "region-started") {
        const nodes = [...this.root.querySelectorAll(".objective")];
        nodes.forEach((node, i) => {
          if (node.classList.contains('main-objective')) {
            this.shared.animateObjective(node, true, ctx, cleanups, i * 180);
          } else {
            rollObjective(node, ctx, cleanups, {opening:true,delay:i * 180});
          }
        });
        await wait(480 + (nodes.length - 1) * 180);
        return;
      }
      if (e.type === "objective-replaced") {
        rollObjective(this.shared.objective(e.objectiveId), ctx, cleanups, {opening:true});
        await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 480);
        return;
      }
      const text = eventText(e, ctx.before);
      if (!text) {
        await wait(["draw", "discard"].includes(e.type) ? 90 : 10);
        return;
      }
      const card = this.shared.card(e.cardId);
      const anchor =
        this.shared.objective(e.objectiveId) ??
        card?.closest(".objective") ??
        source ??
        this.root.querySelector(".resources");
      const kind = ["damage", "burned", "famine", "main-pressure"].includes(
        e.type,
      )
        ? "damage"
        : [
              "heal",
              "shielded",
              "protected",
              "intercepted",
              "recruited",
            ].includes(e.type)
          ? "recover"
          : "success";
      this.shared.highlight(
        anchor,
        kind === "damage" ? "damage" : "success",
        cleanups,
      );
      const titles = {
        "main-pressure": "Danger de la route",
        burned: "Mort de faim",
        famine: "Famine",
        damage: "−" + (e.before - e.after) + " PV",
        supplies: "Vivres " + e.before + " → " + e.after,
        preparation: "Préparatif obtenu",
        equipped: "Équipement reçu",
        recruited: "Nouveau membre",
        "support-gained": "Nouveau pouvoir",
        heal: "+" + (e.after - e.before) + " PV",
        "objective-completed": "Objectif accompli",
        "region-completed": "La route est ouverte",
        shielded: "Protection appliquée",
        protected: "Blessure évitée",
        intercepted: "Blessure interceptée",
      };
      this.shared.caption(
        anchor,
        { title: titles[e.type] ?? "La caravane avance", subtitle: text },
        kind,
        cleanups,
        ctx,
        650,
      );
      this.announce(text);
      await wait(650);
    } finally {
      for (const cleanup of cleanups) cleanup();
    }
  }
}
