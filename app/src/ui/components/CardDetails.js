import { html, escapeHtml as esc } from "../dom.js";
export function CardDetails(card, onClose) {
  const el = html(
    '<section><p class="eyebrow">Membre de la caravane</p><h2>' +
      esc(card.name) +
      "</h2><p>Guerre " +
      card.domains.guerre +
      " · Science " +
      card.domains.science +
      " · Travail " +
      card.domains.travail +
      "</p><p>PV : " +
      card.hp +
      " / " +
      card.maxHp +
      '. Les blessures sont conservées dans la défausse.</p><button class="primary-button">Fermer</button></section>',
  );
  el.querySelector("button").onclick = onClose;
  return el;
}
