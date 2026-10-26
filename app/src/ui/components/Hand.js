import { html } from "../dom.js";
import { Card } from "./Card.js";
export function Hand(state, options) {
  const el = html(
    '<section class="hand-panel" aria-label="Votre main"><div class="hand-navigation"><button class="hand-page" data-hand-prev aria-label="Cartes précédentes">‹</button><div class="hand-cards"></div><button class="hand-page" data-hand-next aria-label="Cartes suivantes">›</button></div></section>',
  );
  const row = el.querySelector(".hand-cards");
  row.style.setProperty("--hand-count", String(Math.max(1, state.hand.length)));
  row.style.setProperty(
    "--hand-gaps",
    String(Math.max(1, state.hand.length - 1)),
  );
  el.querySelector("[data-hand-prev]").onclick = () =>
    row.scrollBy({ left: -row.clientWidth * 0.8, behavior: "smooth" });
  el.querySelector("[data-hand-next]").onclick = () =>
    row.scrollBy({ left: row.clientWidth * 0.8, behavior: "smooth" });
  for (const card of state.hand)
    row.append(
      Card(card, { ...options, state, selected: options.selected === card.id }),
    );
  if (!state.hand.length)
    row.append(
      html(
        '<p class="empty-hand">La caravane est engagée. Terminez le tour pour renouveler votre main.</p>',
      ),
    );
  return el;
}
