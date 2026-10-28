import { html, escapeHtml as esc } from "../dom.js";
import { tokenMarkup } from "./TokenFace.js";
import { HealthBar } from "./HealthBar.js";
import { cardNarrative, equipmentNarrative } from "../../content/v2/narrative.js";

/** A top-layer preview never changes the size or stacking of the board. */
export function assignedMemberPreview(state, card, anchor, { context = "assigned", hint = "" } = {}) {
  const preview = html(`<span class="assigned-member-preview" id="${esc(context)}-preview-${esc(card.id)}" role="tooltip" popover="manual"><span class="bronze-token assigned-preview-token">${tokenMarkup(state, card)}</span></span>`);
  const caption = [preview.querySelector(".token-caption").textContent, preview.querySelector(".card-footer")?.textContent, hint].filter(Boolean).join(" · ");
  preview.querySelector(".card-footer")?.remove();
  preview.querySelector(".card-name").remove();
  if (card.type !== "power") preview.querySelector(".token-health").replaceWith(HealthBar(card));
  const details = html('<span class="bronze-token assigned-preview-details"><span class="assigned-preview-stats"></span></span>');
  details.querySelector(".assigned-preview-stats").append(...[
    preview.querySelector(".card-domains"),
    preview.querySelector(".token-health"),
  ].filter(Boolean));
  if (caption) details.append(html(`<span class="assigned-preview-effects">${esc(caption)}</span>`));
  const body = html('<span class="assigned-preview-body"></span>');
  body.append(preview.querySelector(".assigned-preview-token"), details);
  preview.prepend(html(`<span class="assigned-preview-title">${esc(card.name)}</span>`));
  preview.append(body);
  const narrative = cardNarrative(card);
  if (narrative) preview.append(html(`<span class="assigned-preview-flavor">${esc(narrative)}</span>`));
  const equipmentText = equipmentNarrative(card.equipment);
  if (equipmentText) preview.append(html(`<span class="assigned-preview-flavor equipment-flavor"><small>Équipement</small>${esc(equipmentText)}</span>`));
  anchor.title = "";
  anchor.setAttribute("aria-describedby", preview.id);
  const show = () => {
    if (!preview.isConnected) return;
    // A selected hand card means the player is choosing an objective. Rendering
    // or restoring focus must not reopen a panel over those targets.
    if (context === "hand" && anchor.closest('.hand-panel')?.querySelector('[aria-pressed="true"]')) {
      preview.hidePopover();
      return;
    }
    preview.showPopover();
    const r = anchor.getBoundingClientRect(), box = preview.getBoundingClientRect();
    preview.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.left + r.width / 2 - box.width / 2)) + "px";
    preview.style.top = Math.max(8, Math.min(innerHeight - box.height - 8, r.top > box.height + 16 ? r.top - box.height - 10 : r.bottom + 10)) + "px";
  };
  anchor.onmouseenter = anchor.onfocus = show;
  anchor.onmouseleave = () => { if (document.activeElement !== anchor) preview.hidePopover(); };
  anchor.onblur = () => preview.hidePopover();
  anchor.addEventListener("click", () => { if (preview.isConnected) preview.hidePopover(); }, {capture:true});
  anchor.addEventListener("keydown", event => { if (event.key === "Escape") preview.hidePopover(); });
  return preview;
}
