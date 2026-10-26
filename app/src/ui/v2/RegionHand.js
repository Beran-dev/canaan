import { html, escapeHtml as esc } from "../dom.js";
import { talentLabels, powerText } from "./presenters.js";
import { tokenMarkup } from "./TokenFace.js";
import { isGlobalPower, canPlayGlobalPower, canTargetObjective } from "./dragTargets.js";
import { bindTokenDrag } from "./TokenDrag.js";
import { minimumPowerCost } from "../../domain/v2/modifiers.js";
let handSizeObserver;
export function RegionHand(
  state,
  { selected, onSelect, onDrag, onPlayGlobal, onDropObjective },
) {
  handSizeObserver?.disconnect();
  const el = html(
    '<section class="hand-panel" aria-label="Votre main"><div class="hand-navigation"><button class="hand-page" data-prev aria-label="Cartes précédentes">‹</button><div class="hand-cards"></div><button class="hand-page" data-next aria-label="Cartes suivantes">›</button></div></section>',
  );
  const row = el.querySelector(".hand-cards");
  const previous = el.querySelector("[data-prev]");
  const next = el.querySelector("[data-next]");
  const updateNavigation = () => {
    previous.hidden = row.scrollLeft <= 2;
    next.hidden = row.scrollWidth - row.clientWidth - row.scrollLeft <= 2;
    previous.disabled = previous.hidden;
    next.disabled = next.hidden;
  };
  previous.hidden = next.hidden = true;
  row.addEventListener("scroll", updateNavigation, { passive: true });
  row.style.setProperty(
    "--hand-count",
    String(Math.max(1, state.zones.hand.length)),
  );
  row.style.setProperty(
    "--hand-gaps",
    String(Math.max(1, state.zones.hand.length - 1)),
  );
  el.querySelector("[data-prev]").onclick = () =>
    row.scrollBy({ left: -row.clientWidth * 0.8, behavior: "smooth" });
  el.querySelector("[data-next]").onclick = () =>
    row.scrollBy({ left: row.clientWidth * 0.8, behavior: "smooth" });
  for (const c of state.zones.hand) {
    const power = c.type === "power";
    const unavailable =
      power &&
      (state.resources.command < minimumPowerCost(state, c) ||
        (c.effects[0].type === "recall" &&
          !state.zones.discard.some((m) => m.type === "minion" && m.hp > 0)));
    const card = html(
      '<button id="v2-card-' +
        esc(c.id) +
        '" class="hand-card bronze-token ' +
        (power ? "power-card" : "") +
        (selected === c.id ? " is-selected" : "") +
        '" data-card-id="' +
        esc(c.id) +
        '" aria-pressed="' +
        (selected === c.id) +
        '" aria-label="' +
        esc(
          c.name +
            (power
              ? ". " + powerText(c) + ". Coût " + c.commandCost
              : " · " + c.hp + "/" + c.maxHp + " PV"),
        ) +
        '" ' +
        'draggable="false"' +
        (power ? ' aria-disabled="' + unavailable + '"' : "") +
        ">" +
        tokenMarkup(state, c) +
        "</button>",
    );
    if (c.talent) card.title = talentLabels[c.talent];
    if (power)
      card.title =
        powerText(c) +
        " · Coût : " +
        c.commandCost +
        " commandement · " +
        (c.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage");
    card.onclick = (e) => {
      if (isGlobalPower(c) && e.detail > 1) return;
      onSelect(c.id);
    };
    if (isGlobalPower(c)) {
      card.title =
        powerText(c) + " · Double-clic ou glisser sur le plateau pour jouer";
      card.ondblclick = () => onPlayGlobal?.(c.id);
      card.onkeydown = (e) => {
        if (
          state.phase === "playing" &&
          ["Enter", " "].includes(e.key) &&
          !e.repeat
        ) {
          e.preventDefault();
          onPlayGlobal?.(c.id);
        }
      };
    }
    const description = [c.name, card.title,
      !power && c.equipment ? `Équipement ${c.equipment.domain} +${c.equipment.amount}` : "",
    ].filter(Boolean).join(". ");
    const tooltip = html(`<span class="reward-tooltip token-tooltip" role="tooltip" popover="manual">${esc(description)}</span>`);
    tooltip.id = `token-tip-${c.id}`;
    card.setAttribute("aria-describedby", tooltip.id);
    card.title = "";
    const hideTip = () => { if (tooltip.isConnected) tooltip.hidePopover(); };
    const showTip = () => {
      if (!tooltip.isConnected) return;
      tooltip.showPopover();
      const r = card.getBoundingClientRect();
      const b = tooltip.getBoundingClientRect();
      tooltip.style.left = Math.max(8, Math.min(innerWidth - b.width - 8, r.left + r.width / 2 - b.width / 2)) + "px";
      tooltip.style.top = Math.max(8, r.top - b.height - 8) + "px";
    };
    card.onmouseenter = showTip;
    card.onmouseleave = hideTip;
    card.onfocus = showTip;
    card.onblur = hideTip;
    card.addEventListener("keydown", (event) => { if (event.key === "Escape") hideTip(); });
    card.append(tooltip);
    bindTokenDrag(card, {
      canStart: () => state.phase === "playing" && !unavailable && !card.closest("[inert]"),
      onStart: () => { hideTip(); onDrag(c.id); },
      onEnd: () => onDrag(null),
      targetAt: (x, y) => {
        const hit = document.elementFromPoint(x, y);
        const board = hit?.closest(".board");
        if (!board || board.closest("[inert]")) return null;
        if (canPlayGlobalPower(state, c))
          return { element: board, global: true, commit: () => onPlayGlobal?.(c.id) };
        const element = hit.closest(".objective");
        const objective = state.objectives.find((o) => element?.id === "objective-" + o.id);
        return objective && canTargetObjective(state, c, objective)
          ? { element, commit: () => onDropObjective?.(objective.id, c.id) }
          : null;
      },
    });
    row.append(card);
  }
  if (!state.zones.hand.length)
    row.append(
      html(
        '<p class="empty-hand">Vos membres sont engagés. Terminez le tour pour poursuivre.</p>',
      ),
    );
  handSizeObserver = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      if (!row.isConnected) return;
      const cards = [...row.querySelectorAll(":scope > .bronze-token")];
      row.classList.toggle("has-overlap", cards.some((card, index) => index > 0 &&
        card.getBoundingClientRect().left < cards[index - 1].getBoundingClientRect().right - 1));
      updateNavigation();
    });
  });
  handSizeObserver.observe(row);
  return el;
}
