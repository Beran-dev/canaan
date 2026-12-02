import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { conditionText } from "./presenters.js";
import { rewardDescriptors } from "./RewardIcons.js";

/** Top-layer explanations stay outside the fixed board layout. */
export function explain(button, text, id) {
  const tip = html(`<span id="${esc(id)}" class="reward-tooltip objective-signal-tooltip" role="tooltip" popover="auto">${esc(text)}</span>`);
  button.setAttribute("aria-label", text);
  button.setAttribute("aria-describedby", id);
  button.title = "";
  const show = () => {
    if (!tip.isConnected) return;
    tip.showPopover();
    const r = button.getBoundingClientRect(), box = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.left + r.width / 2 - box.width / 2)) + "px";
    tip.style.top = Math.max(8, r.top > box.height + 16 ? r.top - box.height - 8 : Math.min(innerHeight - box.height - 8, r.bottom + 8)) + "px";
  };
  button.onmouseenter = button.onfocus = show;
  button.onmouseleave = () => { if (document.activeElement !== button) tip.hidePopover(); };
  button.onblur = () => tip.hidePopover();
  button.onclick = (event) => { event.stopPropagation(); show(); };
  return tip;
}

export function approachSignals(element, objective, turn) {
  if (!objective.approaches || objective.approachId) return;
  const text = objective.approaches.map(a =>
    `${a.name} : ${conditionText(a.condition, objective)}. ${rewardDescriptors(a, turn).map(r => r.text).join(" ")}${a.suppliesCost ? ` Coût : ${a.suppliesCost} vivre(s).` : ""}${a.successDamage ? ` À la réussite : ${a.successDamage} blessure(s) à répartir.` : ""}`,
  ).join("\n\n");
  for (const [index, operator] of [...element.querySelectorAll(".objective-rule .threshold-operator")].entries()) {
    if (operator.textContent !== "OU") continue;
    const button = html('<button type="button" class="threshold-operator approach-or">OU</button>');
    operator.replaceWith(button);
    element.append(explain(button, `Choisissez une approche ; leurs gains ne se cumulent pas.\n\n${text}`, `approach-${objective.id}-${index}`));
  }
  element.classList.add("has-approach-choice");
}

export function threatSignals(objective, ready) {
  const row = html('<span class="objective-threat-signals" aria-label="Dangers et effets du lieu"></span>');
  const benefits = html('<span class="objective-safe-signals"></span>');
  const dangers = html('<span class="objective-danger-signals"></span>');
  row.append(benefits, dangers);
  const signals = [];
  if (ready) signals.push({ symbol: "shield", value: "✓", text: "Prêt à résoudre : les conditions de l’objectif sont remplies.", safe: true });
  else if (objective.threat) signals.push({ symbol: objective.threat.type === "increase-threshold" ? "hourglass" : "hp", value: objective.threat.amount ? `−${objective.threat.amount}` : "!", text: objective.threatLabel });
  else if (objective.successDamage) signals.push({symbol:"hp",value:`−${objective.successDamage}`,text:`À la réussite : répartir ${objective.successDamage} blessure(s) sur les participants.`});
  else if (objective.threatLabel) signals.push({ symbol: objective.pressure === "doubt" ? "hourglass" : objective.globalThreat ? "hp" : "scout", value: objective.pressure === "doubt" ? "+1" : objective.globalThreat ? "−1" : "", text: objective.threatLabel, safe: !objective.globalThreat });
  if (objective.alarm && !objective.alarmFired) {
    for (const effect of objective.alarm.effects ?? []) signals.push({
      symbol: effect.type === "lose-supplies" ? "vivres" : "hp",
      value: effect.amount ? `−${effect.amount}` : "!",
      deadline: objective.bornTurn + objective.alarm.after,
      text: `Fin du tour ${objective.bornTurn + objective.alarm.after} : ${objective.alarm.label}. ${objective.alarm.shortLabel ?? ""}`,
    });
  }
  for (const [index, s] of signals.entries()) {
    const b = html(`<button type="button" class="objective-threat-icon${s.safe ? " is-safe" : ""}${s.deadline != null ? " has-deadline" : ""}">${icon(s.symbol)}<b>${esc(s.value)}</b>${s.deadline != null ? `<span class="threat-deadline-badge" aria-hidden="true">${icon("hourglass")}<b>${esc(String(s.deadline))}</b></span>` : ""}</button>`);
    (s.safe ? benefits : dangers).append(b, explain(b, s.text ?? "Voir le détail du lieu.", `threat-${objective.id}-${index}`));
  }
  return row;
}
