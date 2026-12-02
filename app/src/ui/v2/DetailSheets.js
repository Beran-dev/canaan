import { html, escapeHtml as esc } from "../dom.js";
import { cardName, cardRole, cardLabel, objectiveName, equipmentLabel, namedText } from "./names.js";
import { cardNarrative, equipmentNarrative } from "../../content/v2/narrative.js";
import { cardIllustrationKey, illustrationUrl } from "../../infrastructure/illustrations.js";
import { HealthBar } from "./HealthBar.js";
import { labels, powerText, talentLabels } from "./presenters.js";
import { domainValue } from "../../domain/v2/modifiers.js";
import { findCard } from "../../domain/v2/zones.js";
import { objectivePreviewContent } from "./ObjectivePreview.js";
import { pressureLines } from "./pressure.js";
import { CAMPAIGN_PROMOTIONS } from "../../content/v2/campaign.js";
import { HEROES } from "../../content/v2/heroes.js";

function sheet(title, role, art, portrait, flavor, onClose) {
  const el = html(`<section class="detail-sheet"><header class="detail-sheet-heading"><h2>${esc(title)}</h2>${role ? `<p class="detail-card-role">${esc(role)}</p>` : ""}</header><div class="detail-sheet-body" tabindex="0" aria-label="Contenu de la fiche">${art ? `<img class="detail-illustration${portrait ? " detail-portrait" : ""}" src="${art}" alt="" width="${portrait ? 150 : 480}" height="${portrait ? 150 : 160}">` : ""}${flavor ? `<p class="detail-flavor">${esc(flavor)}</p>` : ""}</div><footer><button class="primary-button">Reprendre</button></footer></section>`);
  el.querySelector("button").onclick = onClose;
  return el;
}
function information(body, title, lines) {
  const visible = lines.filter(Boolean);
  if (!visible.length) return;
  body.append(html(`<section class="detail-information"><h3>${esc(title)}</h3><ul>${visible.map(line => `<li>${esc(line)}</li>`).join("")}</ul></section>`));
}

export function CardDetails(state, card, onClose) {
  const member = card.type !== "power";
  const el = sheet(cardName(card), cardRole(card), illustrationUrl(cardIllustrationKey(card)), member, cardNarrative(card), onClose);
  el.dataset.definition = card.definitionId ?? card.id;
  const body = el.querySelector(".detail-sheet-body");
  if (member) {
    const location = findCard(state, card.id);
    const objective = state.objectives.find(o => o.id === location?.objectiveId);
    body.append(HealthBar(card));
    information(body, "Compétences et effets", [
      ["guerre", "science", "travail"].map(d => `${labels[d]} : ${domainValue(state, card, d, objective)}`).join(" · "),
      talentLabels[card.talent] ?? "",
      card.shield ? `${card.shield} protection(s) disponible(s).` : "",
    ]);
    if (state.campaign) information(body, "Progression de campagne", [
      `${card.rarity} · ${card.xp}/${card.rarity === "bronze" ? 10 : card.rarity === "argent" ? 40 : "—"} XP`,
      card.personalLevel ? `${CAMPAIGN_PROMOTIONS[card.definitionId ?? card.id]?.name} · niveau ${card.personalLevel}` : "Effet personnel non acquis.",
      card.heroId ? `${HEROES[card.heroId].talent} · héros de la caravane ; à 0 PV : échec immédiat.` : "Compagnon de la caravane.",
    ]);
    if (card.heroId) information(body, "Talent héroïque", ["Passif : " + HEROES[card.heroId].passive, "Actif : " + HEROES[card.heroId].active, state.campaign.heroes.activeUsed ? "Actif utilisé pour cette région." : "Actif disponible une fois dans cette région."]);
    for (const equipment of card.equipments ?? (card.equipment ? [card.equipment] : [])) {
      const art = illustrationUrl("item-equipment-" + equipment.domain);
      body.append(html(`<section class="detail-equipment"><h3>${esc(equipmentLabel(equipment))}</h3>${art ? `<img src="${art}" alt="" width="80" height="80">` : ""}<p class="detail-flavor equipment-flavor">${esc(equipmentNarrative(equipment))}</p></section>`));
    }
  } else {
    information(body, "Effet et utilisation", [powerText(card), `${card.commandCost} commandement`, card.exhaustOnUse ? "Épuisé après usage pour cette région." : "Défaussé après usage."]);
  }
  return el;
}

export function ObjectiveDetails(state, objective, onClose) {
  const data = objectivePreviewContent(state, objective);
  const el = sheet(objectiveName(state.region, objective), "", data.art, false, data.flavor, onClose);
  el.dataset.objective = objective.id;
  const body = el.querySelector(".detail-sheet-body");
  const translate = lines => lines.map(t => namedText(t, state.region.id));
  information(body, "Conditions", [data.condition]);
  if (objective.personality) information(body, objective.personality.label, [objective.personality.benefit, objective.personality.risk]);
  information(body, data.approaches ? "Approches et gains" : "Gains", translate(data.gains));
  information(body, "Dangers", translate(data.dangers));
  const prep = objective.condition.rules?.find(r => r.type === "preparations");
  if (prep) information(body, "Préparatifs", [
    "Obtenus : " + (state.region.preparations.filter(t => prep.tags.includes(t)).map(t => labels[t]).join(", ") || "aucun"),
    "Encore possibles : " + (prep.tags.filter(t => !state.region.preparations.includes(t)).map(t => labels[t]).join(", ") || "aucun"),
  ]);
  information(body, "Groupe engagé", [objective.attached.length ? objective.attached.map(c => `${cardLabel(c)} (${c.hp} PV)`).join(", ") : "Aucun membre engagé.", "Les affectations sont irréversibles."]);
  return el;
}
