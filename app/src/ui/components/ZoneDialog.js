import { html, escapeHtml as esc } from "../dom.js";
import { powerDescription } from "../presenters.js";
export function ZoneDialog(state, zone, onClose) {
  const labels = {
    deck: "Pioche",
    discard: "Défausse",
    exhausted: "Cartes épuisées",
  };
  // Do not expose the upcoming shuffle order to the player.
  const cards = [...state[zone]].sort((a, b) =>
    a.name.localeCompare(b.name, "fr"),
  );
  const el = html(
    '<section><p class="eyebrow">Réserves de la caravane</p><h2>' +
      labels[zone] +
      " · " +
      cards.length +
      "</h2><p>" +
      (zone === "exhausted"
        ? "Ces cartes reviendront au prochain niveau."
        : zone === "deck"
          ? "Liste par nom ; l’ordre de pioche reste caché."
          : "Ces cartes pourront revenir après remélange.") +
      '</p><ul class="zone-list">' +
      cards
        .map(
          (c) =>
            "<li><b>" +
            esc(c.name) +
            "</b><span>" +
            esc(
              c.type === "minion"
                ? "PV " + c.hp + "/" + c.maxHp
                : powerDescription(c),
            ) +
            "</span></li>",
        )
        .join("") +
      '</ul><button class="primary-button">Fermer</button></section>',
  );
  el.querySelector("button").onclick = onClose;
  return el;
}
