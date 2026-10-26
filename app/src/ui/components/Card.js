import { html, escapeHtml as esc } from "../dom.js";
import { DOMAINS } from "../../content/cards.js";
import { portraitStyle } from "../../infrastructure/assets.js";
import { powerUnavailableReason } from "../../domain/powers.js";
import { icon } from "../icons.js";
import {
  DOMAIN_LABELS,
  DOMAIN_SHORT,
  powerDescription,
} from "../presenters.js";
export function Card(
  card,
  { state, selected, onSelect, onPower, onDragStart, onDragEnd },
) {
  const power = card.type === "power",
    reason = power ? powerUnavailableReason(state, card) : null;
  const description = power
    ? powerDescription(card)
    : DOMAINS.map((d) => DOMAIN_LABELS[d] + " " + card.domains[d]).join(", ") +
      ", PV " +
      card.hp +
      "/" +
      card.maxHp;
  const el = html(
    '<button class="hand-card ' +
      (power ? "power-card" : "") +
      " " +
      (selected ? "is-selected" : "") +
      " " +
      (!power && card.hp < card.maxHp ? "is-wounded" : "") +
      '" id="card-' +
      esc(card.id) +
      '" data-card-id="' +
      esc(card.id) +
      '" aria-label="' +
      esc(card.name + ". " + description + (reason ? " " + reason : "")) +
      '" ' +
      (!power
        ? 'aria-pressed="' + selected + '" draggable="true"'
        : 'aria-disabled="' + Boolean(reason) + '"') +
      '><span class="card-art ' +
      (power ? "power-art" : "portrait") +
      '" ' +
      (!power ? 'style="' + portraitStyle(card.portrait) + '"' : "") +
      ">" +
      (power
        ? '<span class="power-seal">' +
          icon(card.effect.domain ?? "power") +
          "</span>"
        : "") +
      '</span><span class="card-name">' +
      esc(card.name) +
      "</span>" +
      (power
        ? '<span class="power-copy">' +
          esc(description) +
          '</span><span class="card-footer">' +
          (card.exhaustOnUse ? "Épuisé après usage" : "Défaussé après usage") +
          "</span>"
        : '<span class="card-domains">' +
          DOMAINS.map(
            (d) =>
              '<span class="domain-value ' +
              d +
              '" title="' +
              DOMAIN_LABELS[d] +
              '">' +
              icon(d) +
              "<b>" +
              card.domains[d] +
              "</b><small>" +
              DOMAIN_SHORT[d] +
              "</small></span>",
          ).join("") +
          '</span><span class="card-footer">' +
          icon("hp") +
          " PV <b>" +
          card.hp +
          " / " +
          card.maxHp +
          "</b>" +
          (card.hp < card.maxHp
            ? '<span class="wound-label">Blessé</span>'
            : "") +
          "</span>") +
      "</button>",
  );
  el.title = reason ?? description;
  el.onclick = () => (power ? onPower(card.id) : onSelect(card.id));
  if (!power) {
    el.addEventListener("dragstart", (event) => {
      event.dataTransfer.setData("text/plain", card.id);
      event.dataTransfer.effectAllowed = "move";
      el.classList.add("is-dragging");
      onDragStart(card.id);
    });
    el.addEventListener("dragend", () => {
      el.classList.remove("is-dragging");
      onDragEnd();
    });
  }
  return el;
}
