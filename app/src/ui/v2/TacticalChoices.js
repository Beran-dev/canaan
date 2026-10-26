import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { labels, conditionText } from "./presenters.js";

export function TacticalChoices(decision, onChoose) {
  const el = html(`<section class="tactical-choice"><p class="eyebrow">À vous de choisir</p><h2>${esc(decision.title)}</h2><div class="tactical-options"></div></section>`);
  for (const option of decision.options) {
    const a = option.approach;
    const title = a?.name ?? option.objectivePreview?.title ?? labels[option.domain] ?? option.label;
    const detail = a ? conditionText(a.condition, {}) + (a.suppliesCost ? ` · payer ${a.suppliesCost} vivre dès l’engagement` : "") : option.objectivePreview?.text ?? "";
    const gain = a ? a.rewardLabel : "";
    const b = html(`<button type="button" class="tactical-option" data-option="${esc(option.id)}">${option.domain ? icon(option.domain) : ""}<strong>${esc(title)}</strong><span>${esc(detail)}</span><span>${esc(gain)}</span>${a ? '<small>Approche irréversible après validation</small>' : ""}</button>`);
    b.onclick = () => onChoose(option.id);
    el.querySelector(".tactical-options").append(b);
  }
  return el;
}
