import { html, escapeHtml as esc } from "../dom.js";
import { tokenMarkup } from "./TokenFace.js";

/** A top-layer preview never changes the size or stacking of the board. */
export function assignedMemberPreview(state, card, anchor) {
  const preview = html(`<span class="assigned-member-preview" id="assigned-preview-${esc(card.id)}" role="tooltip" popover="manual"><span class="bronze-token assigned-preview-token">${tokenMarkup(state, card)}</span></span>`);
  const caption = preview.querySelector(".token-caption").textContent;
  if (caption) preview.append(html(`<span class="assigned-preview-effects">${esc(caption)}</span>`));
  anchor.title = "";
  anchor.setAttribute("aria-describedby", preview.id);
  const show = () => {
    if (!preview.isConnected) return;
    preview.showPopover();
    const r = anchor.getBoundingClientRect(), box = preview.getBoundingClientRect();
    preview.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.left + r.width / 2 - box.width / 2)) + "px";
    preview.style.top = Math.max(8, Math.min(innerHeight - box.height - 8, r.top > box.height + 16 ? r.top - box.height - 10 : r.bottom + 10)) + "px";
  };
  anchor.onmouseenter = anchor.onfocus = show;
  anchor.onmouseleave = () => { if (document.activeElement !== anchor) preview.hidePopover(); };
  anchor.onblur = () => preview.hidePopover();
  anchor.addEventListener("click", () => preview.hidePopover());
  return preview;
}
