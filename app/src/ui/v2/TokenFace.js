import { cardName, equipmentLabel } from "./names.js";
import { escapeHtml as esc } from "../dom.js";
import { cardArtStyle, cardIllustrationKey, illustrationStyle } from "../../infrastructure/illustrations.js";
import { domainValue, minimumPowerCost } from "../../domain/v2/modifiers.js";
import { icon } from "../icons.js";
import { labels, powerText, talentLabels } from "./presenters.js";
import { HEROES } from "../../content/v2/heroes.js";

/** Pure presentation shared by the hand and card offers. */
export function tokenMarkup(state, card) {
  const power = card.type === "power";
  const minimumCost = power ? minimumPowerCost(state, card) : 0;
  const discounted = power && minimumCost < card.commandCost;
  const symbol = power
    ? (card.effects[0].domain ??
      {
        "heal-objective": "hp",
        "shield-objective": "shield",
        draw: "cards",
        recall: "recruit",
        diversion: "scout",
        "forced-march": "route",
        "order-deck": "cards",
        "night-work": "hourglass",
        "prepare-site": "ouvrage",
      }[card.effects[0].type] ??
      "power")
    : "";
  const caption = power
    ? powerText(card)
    : [
        card.heroId ? HEROES[card.heroId].talent : "",
        card.talent ? talentLabels[card.talent] : "",
        card.equipment
          ? (card.equipments ?? [card.equipment]).map(equipmentLabel).join(" · ")
          : "",
      ]
        .filter(Boolean)
        .join(" · ");
  const illustrated = Boolean(cardIllustrationKey(card));
  // Blue carvings mean a talent of one's own; an equipment alone leaves the bronze plain.
  const carved = !power && Boolean(card.talent || card.heroId);
  const hero = !power && Boolean(card.heroId);
  const fate = power
    ? `<span class="power-fate" title="${card.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage"}">${icon(card.exhaustOnUse ? "exhausted" : "discard")}</span>`
    : "";
  // A power that strengthens one domain wears that domain's colour on its carved band.
  const powerDomain = power ? card.effects?.[0]?.domain : undefined;
  const laurel = hero ? `<span class="hero-laurel" title="Héros">${icon("laurel")}</span>` : "";
  const face = `<span class="token-face${power ? " is-power-token" : ""}${carved ? " has-special-effect" : ""}${hero ? " is-hero-token" : ""}${powerDomain ? " domain-" + powerDomain : ""}"><span class="card-art ${power ? "power-art" : "portrait"}${illustrated ? " is-illustrated" : ""}" style="${cardArtStyle(card)}">${power && !illustrated ? `<span class="power-seal">${icon(symbol)}</span>` : ""}</span>${card.equipment ? `<span class="token-equipment-art" style="${illustrationStyle('item-equipment-' + card.equipment.domain)}" role="img" aria-label="${esc(equipmentLabel(card.equipment))}"></span>` : ''}`;
  const domains = power
    ? ""
    : `<span class="card-domains">${["guerre", "science", "travail"].map((domain) => `<span class="domain-value ${domain}" title="${labels[domain]}" aria-label="${labels[domain]} ${domainValue(state, card, domain)}">${icon(domain)}<b>${domainValue(state, card, domain)}</b></span>`).join("")}</span>`;
  const health = power
    ? `<span class="token-health" title="${discounted ? "Coût réduit avec la Chanteuse : " + minimumCost + " ; sinon " + card.commandCost : "Coût en commandement"}">${icon("command")}${discounted ? minimumCost + "–" : ""}${card.commandCost}</span>`
    : `<span class="token-health${card.hp < card.maxHp ? " is-wounded" : ""}" title="Points de vie">${icon("hp")}${card.hp}/${card.maxHp}${card.shield ? icon("shield") : ""}</span>`;
  return (
    face +
    domains +
    health +
    (carved ? '<span class="token-special" role="img" aria-label="Gravures lumineuses : talent"></span>' : "") +
    laurel +
    fate +
    `</span><span class="card-name">${esc(cardName(card))}</span><span class="token-caption${power ? " power-copy" : ""}">${esc(caption)}</span>` +
    (power
      ? `<span class="card-footer">${card.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage"}</span>`
      : "")
  );
}
