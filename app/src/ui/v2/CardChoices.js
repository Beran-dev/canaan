import { cardLabel, cardRole, namedText, equipmentLabel } from "./names.js";
import { tokenMarkup } from "./TokenFace.js";
import { html, escapeHtml as esc } from "../dom.js";
import { findCard } from "../../domain/v2/zones.js";
import { labels, talentLabels } from "./presenters.js";
import { illustrationUrl } from "../../infrastructure/illustrations.js";

// The id fallback also renders decisions created before explicit card metadata existed.
export const choiceCard = (state, option) =>
  option.cardPreview ?? findCard(state, option.cardId ?? option.id)?.card;
export const hasCardChoices = (state, decision) =>
  decision.options.some((o) => choiceCard(state, o));

export function CardChoices(state, decision, onChoose) {
  let page = 0;
  const cards = decision.options.filter((o) => choiceCard(state, o));
  const actions = decision.options.filter((o) => !choiceCard(state, o));
  const size = 2,
    pages = Math.ceil(cards.length / size),
    equipment = cards.every((o) => o.equipment),
    recruitment = !equipment && cards.some((o) => o.cardPreview?.type === "minion");
  const el = html(
    '<section class="equipment-choice card-choice"><h2>' +
      esc(namedText(decision.title, state.region.id)) +
      "</h2>" +
      (recruitment
        ? "<p>La recrue rejoint la défausse.</p>"
        : equipment
          ? "<p>Équipez un membre du groupe qui a réussi l’objectif.</p>"
          : "") +
      '<div class="reward-member-grid"></div><nav class="reward-pagination" aria-label="Autres cartes"><button class="secondary-button" data-prev aria-label="Cartes précédentes">←</button><span aria-live="polite"></span><button class="secondary-button" data-next aria-label="Cartes suivantes">→</button></nav><div class="card-choice-actions"></div></section>',
  );
  if (equipment && cards.length) {
    const domain = cards[0].equipment.domain;
    const image = html(`<figure class="equipment-offer-art"><img src="${illustrationUrl('item-equipment-' + domain)}" alt="${esc(equipmentLabel(cards[0].equipment))}" width="100" height="100"><figcaption>${esc(equipmentLabel(cards[0].equipment))}</figcaption></figure>`);
    el.querySelector('.reward-member-grid').before(image);
  }
  for (const option of actions) {
    const b = html(
      '<button class="secondary-button" data-option="' +
        esc(option.id) +
        '">' +
        esc(option.label ?? option.id) +
        "</button>",
    );
    b.onclick = () => onChoose(option.id);
    el.querySelector(".card-choice-actions").append(b);
  }
  const render = () => {
    const grid = el.querySelector(".reward-member-grid");
    grid.replaceChildren();
    for (const option of cards.slice(page * size, (page + 1) * size)) {
      const card = choiceCard(state, option),
        power = card.type === "power";
      const action = state.campaign && option.actionLabel ? option.actionLabel : option.equipment
        ? "Recevoir +" +
          option.equipment.amount +
          " " +
          labels[option.equipment.domain]
        : (option.actionLabel ??
          (option.label?.startsWith("Placer ")
            ? "Placer au-dessus de la pioche"
            : "Choisir cette carte"));
      const replacement =
        !state.campaign && option.equipment && card.equipment
          ? "<small>Remplace +" +
            card.equipment.amount +
            " " +
            esc(labels[card.equipment.domain]) +
            "</small>"
          : "";
      const button = html(
        '<button class="hand-card bronze-token reward-member-card ' +
          (power ? "power-card" : "") +
          '" data-reward-card="' +
          esc(card.id) +
          '" aria-label="' +
          esc(namedText(option.label, state.region.id) ?? cardLabel(card)) +
          '">' +
          tokenMarkup(state, card) + (cardRole(card) ? `<span class="reward-role">${esc(cardRole(card))}</span>` : "") +
          '<span class="reward-equipment">' +
          esc(action) +
          replacement +
          "</span></button>",
      );
      if (card.talent) button.title = talentLabels[card.talent] ?? card.talent;
      button.onclick = () => onChoose(option.id);
      grid.append(button);
    }
    el.querySelector("[data-prev]").disabled = page === 0;
    el.querySelector("[data-next]").disabled = page === pages - 1;
    el.querySelector(".reward-pagination").hidden = pages <= 1;
    el.querySelector(".reward-pagination span").textContent =
      `${page + 1} / ${pages}`;
  };
  el.querySelector("[data-prev]").onclick = () => {
    page--;
    render();
  };
  el.querySelector("[data-next]").onclick = () => {
    page++;
    render();
  };
  render();
  return el;
}
