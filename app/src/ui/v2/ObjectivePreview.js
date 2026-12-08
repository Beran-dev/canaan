import { mainDangerLines } from '../../domain/v2/region/objective-dangers.js';
import { objectiveName } from "./names.js";
import { html, escapeHtml as esc } from "../dom.js";
import { illustrationUrl, objectiveIllustrationKey } from "../../infrastructure/illustrations.js";
import { NARRATIVE } from "../../content/v2/narrative.js";
import { campaignAntagonistVoice } from "../../content/v2/campaign-antagonist-voices.js";
import { score, conditionText } from "./presenters.js";
import { rewardDescriptors } from "./RewardIcons.js";

export function objectivePreviewContent(state, objective) {
  const art = illustrationUrl(objectiveIllustrationKey(state.region.id, objective));
  const voice = state.campaign && objective.kind === "antagonist" ? campaignAntagonistVoice(objective) : undefined;
  const flavor = voice ?? objective.flavorText ?? NARRATIVE[`objective:${state.region.id}:${objective.id}`]?.text;
  const approaches = objective.approaches && !objective.approachId;
  const gains = approaches ? objective.approaches.map(a =>
    `${a.name} — ${conditionText(a.condition, objective)} : ${rewardDescriptors(a, state.turn).map(r => r.text).join(" ")}${a.suppliesCost ? ` Coût : ${a.suppliesCost} vivre(s).` : ""}${a.successDamage ? ` ${a.successDamage} blessure(s) à répartir à la réussite.` : ""}`,
  ) : [objective.kind === "main" ? objective.rewardLabel ?? "Passer à la prochaine étape du voyage." : rewardDescriptors(objective, state.turn).map(r => r.text).join(" ")];
  const dangers = objective.kind === "antagonist" && objective.status === "completed" ? ["Opposition neutralisée : sa menace ne s’applique plus."] : [...mainDangerLines(state, objective), objective.dangers ? "" : objective.threatLabel ?? "Aucune menace locale.", objective.alarm && !objective.alarmFired ? `Fin du tour ${objective.bornTurn + objective.alarm.after} : ${objective.alarm.label}` : "", objective.ward ? "Prochaine menace locale déjà écartée." : "", objective.divertedTurn === state.turn ? "Diversion : menace locale neutralisée ce tour." : ""].filter(Boolean);
  return { art, flavor, approaches, gains, dangers, condition: score(state, objective).text };
}

export function objectivePreview(state, objective, anchor) {
  const { art, flavor, approaches, gains, dangers, condition } = objectivePreviewContent(state, objective);
  const preview = html(`<span class="assigned-member-preview objective-preview" id="objective-preview-${esc(objective.id)}" role="tooltip" popover="manual"><span class="assigned-preview-title">${esc(objectiveName(state.region, objective))}</span>${art ? `<img class="objective-preview-art" src="${art}" alt="" width="480" height="130">` : ""}<span class="objective-preview-section"><strong>Conditions</strong><span>${esc(condition)}</span></span><span class="objective-preview-section objective-preview-gains"><strong>${approaches ? "Approches et gains" : "Gains"}</strong>${gains.map(t => `<span>${esc(t)}</span>`).join("")}</span><span class="objective-preview-section objective-preview-dangers"><strong>Dangers</strong>${dangers.map(t => `<span>${esc(t)}</span>`).join("")}</span>${flavor ? `<span class="assigned-preview-flavor">${esc(flavor)}</span>` : ""}</span>`);
  anchor.title = "";
  anchor.setAttribute("aria-describedby", preview.id);
  let timer;
  const hide = () => { clearTimeout(timer); if (preview.isConnected) preview.hidePopover(); };
  // Kept while the pointer is on the name or the bubble, or while the keyboard focus is on the name;
  // a focus left by a click (or given back when a sheet closes) does not hold it open.
  const held = () => preview.matches(":hover") || anchor.matches(":hover") || anchor.matches(":focus-visible");
  const deferHide = () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!held()) hide(); }, 140);
  };
  const show = () => {
    clearTimeout(timer);
    if (!preview.isConnected) return;
    if (anchor.closest(".game-shell")?.querySelector('.hand-card[aria-pressed="true"]')) { hide(); return; }
    preview.showPopover();
    const r = anchor.getBoundingClientRect(), box = preview.getBoundingClientRect();
    preview.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.left + r.width / 2 - box.width / 2)) + "px";
    preview.style.top = Math.max(8, Math.min(innerHeight - box.height - 8, r.top > box.height + 16 ? r.top - box.height - 10 : r.bottom + 10)) + "px";
  };
  anchor.onmouseenter = show;
  anchor.onfocus = () => { if (anchor.matches(":focus-visible")) show(); };
  anchor.onmouseleave = anchor.onblur = deferHide;
  preview.onmouseenter = () => clearTimeout(timer);
  preview.onmouseleave = deferHide;
  anchor.addEventListener("click", hide);
  anchor.addEventListener("keydown", e => { if (e.key === "Escape") hide(); });
  return preview;
}
