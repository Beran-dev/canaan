import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { portraitStyle } from "../../infrastructure/assets.js";
import { progress, complete } from "../../domain/objectives.js";
import {
  conditionLabel,
  conditionDomain,
  pressureLabel,
} from "../presenters.js";
export function Objective(
  objective,
  state,
  { selected, onAssign, onInspect, onPreview },
) {
  const main = objective.type === "main",
    value =
      objective.status === "completed"
        ? (objective.resolvedValue ?? objective.condition.threshold)
        : progress(objective),
    threshold = objective.condition.threshold;
  const locked =
    main && state.completedSecondaryCount < objective.requiredSecondaryCount;
  const ready =
      (complete(objective) || objective.status === "completed") && !locked,
    domain = conditionDomain(objective);
  const el = html(
    '<article id="objective-' +
      esc(objective.id) +
      '" class="objective ' +
      (main ? "main-objective" : "secondary-objective") +
      " domain-" +
      esc(domain) +
      " " +
      (ready ? "is-ready" : "") +
      '"><div class="objective-landscape scene-' +
      (objective.art ?? 0) +
      '" aria-hidden="true"></div><div class="objective-content"><div class="objective-title"><span class="objective-symbol">' +
      icon(main ? "route" : domain) +
      "</span><div><small>" +
      (main ? "Objectif principal" : "Objectif secondaire") +
      "</small><h2>" +
      esc(objective.title) +
      '</h2></div></div><div class="objective-progress"><span>' +
      conditionLabel(objective) +
      "</span><strong>" +
      value +
      " <span>/ " +
      threshold +
      '</span></strong></div><progress max="' +
      Math.max(1, threshold) +
      '" value="' +
      Math.min(value, Math.max(1, threshold)) +
      '" aria-label="' +
      esc(conditionLabel(objective) + " : " + value + " sur " + threshold) +
      '"></progress>' +
      (main
        ? '<p class="objective-rule">' +
          (locked ? icon("lock") : "") +
          " Secondaires validés <b>" +
          state.completedSecondaryCount +
          " / " +
          objective.requiredSecondaryCount +
          "</b><span>Seuil " +
          objective.baseThreshold +
          " + pression " +
          (threshold - objective.baseThreshold) +
          "</span></p>"
        : '<p class="objective-rule ' +
          (ready ? "ready-label" : "") +
          '">' +
          (ready
            ? objective.status === "completed"
              ? "Accompli"
              : "Prêt à résoudre à la fin du tour"
            : esc(pressureLabel(objective))) +
          '</p><p class="objective-reward">Récompense : +1 carte · choix si plusieurs réussites</p>') +
      '<div class="assignment-preview" aria-live="polite"></div><div class="attached-members" aria-label="Minions affectés"></div><button class="objective-target" data-assign ' +
      (!selected || state.phase !== "playing" ? "disabled" : "") +
      ' aria-label="Affecter à ' +
      esc(objective.title) +
      '"></button></div></article>',
  );
  for (const c of objective.attached) {
    const token = html(
      '<button class="member-token ' +
        (c.hp < c.maxHp ? "is-wounded" : "") +
        '" style="' +
        portraitStyle(c.portrait) +
        '" aria-label="Voir ' +
        esc(c.name) +
        ", PV " +
        c.hp +
        "/" +
        c.maxHp +
        '" title="' +
        esc(c.name) +
        '"><span>' +
        c.hp +
        " PV</span></button>",
    );
    token.dataset.memberId = c.id;
    token.onclick = () => onInspect(c);
    el.querySelector(".attached-members").append(token);
  }
  el.querySelector("[data-assign]").onclick = () =>
    onAssign(selected, objective.id);
  const preview = (cardId) => {
    const card = state.hand.find((c) => c.id === cardId);
    const node = el.querySelector(".assignment-preview");
    node.textContent =
      card?.type === "minion"
        ? conditionLabel(objective) +
          " : " +
          value +
          " → " +
          progress(objective, [card]) +
          " / " +
          threshold
        : "";
  };
  if (selected) preview(selected);
  el.addEventListener("dragover", (event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    el.classList.add("is-over");
    preview(onPreview());
  });
  el.addEventListener("dragleave", (event) => {
    if (!el.contains(event.relatedTarget)) {
      el.classList.remove("is-over");
      preview(selected);
    }
  });
  el.addEventListener("drop", (event) => {
    event.preventDefault();
    el.classList.remove("is-over");
    onAssign(event.dataTransfer.getData("text/plain"), objective.id);
  });
  return el;
}
