import { canTargetObjective, isGlobalPower } from "./dragTargets.js";
import { effectArrow } from "./EffectArrow.js";
import { score, powerText } from "./presenters.js";
import { objectiveDomainValue, powerCost } from "../../domain/v2/modifiers.js";
import { cardName } from "./names.js";
import { controls } from "../input/controls.js";

function invalidTarget(state, card, objective) {
  if (objective.status !== "active") return "Cet objectif est déjà accompli.";
  if (card.type !== "power") return "Ce membre est épuisé.";
  const missing = powerCost(state, card, objective.id) - state.resources.command;
  if (missing > 0) return `Il manque ${missing} commandement.`;
  if (!objective.attached.length) return "Affectez d’abord un membre à cet objectif.";
  if (card.effects[0]?.type === "heal-objective" && !objective.attached.some(c => c.hp < c.maxHp)) return "Aucun membre blessé dans ce groupe.";
  return "Ce pouvoir ne s’applique pas à cet objectif.";
}

export function forecastPosition(target, width, height, viewport, topInset = 8) {
  const above = target.top - height - 10, below = target.bottom + 10;
  const preferred = above >= topInset ? above : below + height <= viewport.height - 8 ? below : viewport.height - height - 8;
  return { left: Math.max(8, Math.min(viewport.width - width - 8, target.left + (target.width - width) / 2)), top: Math.max(8, Math.min(viewport.height - height - 8, preferred)) };
}

/** A disposable projection through public engine commands, never through a session. */
export function targetForecast(state, engine, cardId, objectiveId) {
  const card = state.zones.hand.find(c => c.id === cardId), objective = state.objectives.find(o => o.id === objectiveId);
  if (!card || !objective || state.phase !== "playing" || isGlobalPower(card)) return null;
  if (!canTargetObjective(state, card, objective)) return { valid: false, title: "Cible impossible", lines: [invalidTarget(state, card, objective)] };
  const result = engine.dispatch(state, { type: card.type === "power" ? "PLAY_POWER" : "ASSIGN", cardId, objectiveId });
  if (result.error) return { valid: false, title: card.type === "power" ? "Pouvoir impossible" : "Affectation impossible", lines: [result.error] };
  if (card.type === "power") return { valid: true, title: "Pouvoir ciblé", lines: [powerText(card), `Coût ici : ${powerCost(state, card, objectiveId)} commandement.`, controls.mode === "mouse" ? "Cliquer sur l’objectif pour jouer ; Échap pour annuler." : controls.text("{confirm} pour jouer ; {cancel} pour annuler.")] };
  if (result.state.decision) return { valid: true, title: "Un choix précède la suite", lines: [result.state.decision.title, "Cette pose déclenche un choix obligatoire. Aucun repli après affectation."] };
  const next = result.state.objectives.find(o => o.id === objectiveId);
  const contribution = ["guerre", "science", "travail"].map(d => {
    const amount = objectiveDomainValue(result.state, next, d) - objectiveDomainValue(state, objective, d);
    return amount ? `${{ guerre: "Guerre", science: "Science", travail: "Travail" }[d]} ${amount > 0 ? "+" : ""}${amount}` : "";
  }).filter(Boolean).join(" · ");
  const hits = result.events.filter(e => e.type === "damage").map(e => {
    const member = state.zones.hand.find(c => c.id === e.cardId) ?? state.objectives.flatMap(o => o.attached).find(c => c.id === e.cardId);
    return `Entrée : ${member ? cardName(member) : "un membre"}, ${e.before} → ${e.after} PV.`;
  });
  const protection = result.events.find(e => ["protected", "intercepted", "hero-entry-protected"].includes(e.type));
  return {
    valid: true, danger: hits.length > 0 || result.state.phase === "lost",
    title: result.state.phase === "lost" ? "Échec immédiat : le héros tombe" : engine.evaluate(result.state, next) ? "Conditions remplies après la pose" : `Affecter ${cardName(card)}`,
    lines: [contribution, score(result.state, next).text, ...hits, ...(protection ? [protection.type === "intercepted" ? "Blessure d’entrée interceptée." : "Protection : blessure d’entrée évitée."] : [])].filter(Boolean),
  };
}

/** One top-layer tooltip and one arrow at most; both die with the rendered board. */
export class TargetPreview {
  constructor(root) { this.root = root; this.cleanups = []; }
  clear() {
    this.cleanups.splice(0).forEach(fn => fn());
    this.activeKey = null;
  }
  cancel() { this.clear(); this.listeners?.abort(); }
  bind(state, engine, selected, busy) {
    this.cancel();
    this.state = state; this.engine = engine; this.selected = selected;
    if (busy || state.phase !== "playing") return;
    this.listeners = new AbortController();
    const options = { signal: this.listeners.signal };
    for (const objective of this.root.querySelectorAll(".objective")) {
      const id = objective.id.slice("objective-".length);
      objective.addEventListener("pointerenter", () => this.show(id, selected), options);
      objective.addEventListener("pointerleave", () => this.clear(), options);
      objective.addEventListener("focusin", () => this.show(id, selected), options);
      objective.addEventListener("focusout", e => { if (!objective.contains(e.relatedTarget)) this.clear(); }, options);
      objective.addEventListener("click", () => this.clear(), options);
    }
  }
  show(objectiveId, cardId = this.selected, { arrow = true } = {}) {
    const key = `${cardId}:${objectiveId}:${arrow}`;
    if (key === this.activeKey) return;
    this.clear();
    const forecast = targetForecast(this.state, this.engine, cardId, objectiveId);
    const target = this.root.querySelector(`#objective-${objectiveId}`);
    const source = this.root.querySelector(`[data-card-id="${cardId}"]`);
    if (!forecast || !target || !source) return;
    this.activeKey = key;
    const tip = document.createElement("aside");
    tip.id = `target-forecast-${cardId}-${objectiveId}`;
    tip.className = `target-forecast${!forecast.valid || forecast.danger ? " is-danger" : ""}`;
    tip.popover = "manual"; tip.setAttribute("role", "tooltip");
    const title = document.createElement("strong"); title.textContent = forecast.title; tip.append(title);
    for (const line of forecast.lines) { const p = document.createElement("p"); p.textContent = line; tip.append(p); }
    document.body.append(tip); tip.showPopover();
    const described = target.contains(document.activeElement) ? document.activeElement : source;
    const oldDescription = described.getAttribute("aria-describedby");
    described.setAttribute("aria-describedby", tip.id);
    const position = () => {
      const r = target.getBoundingClientRect(), box = tip.getBoundingClientRect();
      const header = this.root.querySelector(".game-header");
      const position = forecastPosition(r, box.width, box.height, { width: innerWidth, height: innerHeight }, (header?.getBoundingClientRect().bottom ?? 0) + 8);
      tip.style.left = position.left + "px";
      tip.style.top = position.top + "px";
    };
    position();
    window.addEventListener("resize", position); window.addEventListener("scroll", position, true);
    this.cleanups.push(() => {
      tip.remove();
      if (oldDescription == null) described.removeAttribute("aria-describedby");
      else described.setAttribute("aria-describedby", oldDescription);
      window.removeEventListener("resize", position); window.removeEventListener("scroll", position, true);
    });
    const power = this.state.zones.hand.find(c => c.id === cardId)?.type === "power";
    const kind = forecast.valid ? power ? "power" : "assign" : "invalid";
    if (arrow) effectArrow(source.querySelector(".token-face") ?? source, target, kind, { isSkipping: () => false, getSpeed: () => 1 }, this.cleanups);
  }
}
