import { findCard } from "../../domain/v2/zones.js";
import { cardName } from "./names.js";
import { resourcesAnchor } from "./RegionResources.js";

/** Group presentation only. The event's final snapshot is already computed. */
export async function presentBatch(ctx, view, root, cleanups) {
  const { event: batch, commit, wait, signal } = ctx;
  const events = batch.events;
  if (batch.operation === "campaign-xp") {
    commit();
    const summary = events.map(e => `${cardName(findCard(ctx.after, e.cardId)?.card ?? { name: "Membre" })} +${e.amount ?? 1} XP`).join(" · ");
    view.caption(resourcesAnchor(root), { title: "Expérience du groupe", subtitle: summary }, "recover", cleanups, ctx, 450);
    view.announce(`Expérience du groupe : ${summary}.`);
    await wait(450);
    return;
  }
  const operation = batch.operation;
  const destination = operation === "discard" ? view.zone("discard") : view.zone("hand");
  const sources = operation === "draw" ? [view.zone("deck")] : events.map(e => view.card(e.cardId)).filter(Boolean);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduced) {
    for (const [i, source] of sources.slice(0, 3).entries()) view.fly(source, destination, 160, ctx, cleanups, i);
    if (sources.length && destination) await wait(160 + Math.min(2, sources.length - 1) * 35);
  }
  if (signal.aborted) return;
  commit();
  const target = operation === "discard" ? view.zone("discard") : root.querySelector(".hand-panel");
  view.highlight(target, "arrival", cleanups);
  const title = operation === "draw" ? "Pioche" : operation === "discard" ? "Défausse" : "Retour en main";
  const plural = events.length > 1;
  const subtitle = operation === "recall"
    ? `${events.length} carte${plural ? "s récupérées" : " récupérée"}, en plus de la main présente.`
    : `${events.length} carte${plural ? "s rejoignent" : " rejoint"} ${operation === "draw" ? "la main" : "la défausse"}.`;
  view.caption(target, { title, subtitle }, operation === "discard" ? "neutral" : "recover", cleanups, ctx, 220);
  view.announce(`${title} : ${subtitle}`);
  await wait(reduced ? 100 : 220);
}
