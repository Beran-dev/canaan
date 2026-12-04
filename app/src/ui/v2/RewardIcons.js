import { equipmentLabel } from "./names.js";
import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { labels } from "./presenters.js";
import { illustrationUrl } from "../../infrastructure/illustrations.js";

/** Read real effects rather than parsing the editorial rewardLabel. */
export function rewardDescriptors(objective, turn) {
  return (objective.rewards ?? []).map((reward) => {
    const r = reward;
    switch (r.type) {
      case "campaign-fact":
        return { icon: "journal", value: "✓", text: "Cet accomplissement est conservé dans l’histoire de la caravane." };
      case "preparation":
        return {
          icon: r.tag,
          value: "",
          text: `Préparatif ${labels[r.tag] ?? r.tag} obtenu.`,
        };
      case "gain-supplies":
        return {
          icon: "vivres",
          value: `+${r.amount}`,
          text: `Gagner ${r.amount} vivre(s).`,
        };
      case "early-supplies":
        return {
          icon: "vivres",
          value: `+${r.amount}`,
          conditional: true,
          expired: turn >= r.beforeTurn,
          text: `Bonus : +${r.amount} vivre(s) si l’objectif est accompli avant le tour ${r.beforeTurn}.${turn >= r.beforeTurn ? " Bonus expiré." : ""}`,
        };
      case "equip-offer":
        return {
          icon: "equipment",
          domain: r.domain,
          value: `+${r.amount}`,
          text: `${equipmentLabel(r)} : choisir un membre ayant accompli cet objectif. ${r.slots === 2 ? "Deux emplacements ; si pleins, remplacer un seul objet ou refuser." : "Remplace son équipement précédent."}${r.distinct ? " Les deux offres exigent des porteurs distincts ; aucun remplacement de gain si refus." : ""}`,
        };
      case "reduce-main":
        return {icon:"route",value:`−${r.amount}`,text:`Réduire le seuil courant du principal de ${r.amount}, minimum zéro. La croissance reprend normalement.`};
      case "heal-offer":
        return {
          icon: "hp",
          value: `+${r.remaining}`,
          text: `${r.remaining} soin(s) à répartir ${r.participantsOnly ? "entre les participants survivants, plafonnés aux PV maximums" : "parmi les membres blessés de la caravane, au maximum 2 par membre"}. Les soins inutilisables sont perdus.`,
        };
      case "recruit-offer":
        return {
          icon: "recruit",
          value: "+1",
          text: "Recruter un membre au choix parmi deux ou trois offres selon la région. La recrue rejoint la défausse. Offre facultative.",
        };
      case "support-offer":
        return {
          icon: "power",
          value: "+1",
          text: "Choisir un pouvoir de soutien. Il rejoint la défausse. Offre facultative.",
        };
      case "scout":
        return {
          icon: "scout",
          value: r.count,
          text: `Regarder ${r.count} cartes de la pioche et choisir celle à placer au-dessus.`,
        };
      case "ward-offer":
        return { icon: "shield", value: "1", text: "Choisir un autre lieu : sa prochaine menace locale sera annulée. Non cumulable ; expire à la sortie de région." };
      case "early-ward":
        return { icon: "shield", value: "1", conditional: true, expired: turn >= r.beforeTurn, text: `Écarter d’avance la prochaine menace d’un lieu, offert avant le tour ${r.beforeTurn}.${turn >= r.beforeTurn ? " Bonus expiré." : ""}` };
      case "reveal-sites":
        return { icon: "scout", value: r.count, text: `Révéler les ${r.count} prochains lieux de la réserve, sans les remplacer.` };
      case "recover-power-offer":
        return { icon: "power", value: "↑", text: "Placer au choix un pouvoir de la défausse au sommet de la pioche. Ne pioche aucune carte." };
      case "exchange-power-offer":
        return { icon: "cards", value: "↔", text: "Échanger un pouvoir de la main contre un soutien parmi deux offres. Le nouveau rejoint la défausse ; l’ancien est retiré du voyage. Facultatif." };
      default:
        return {
          icon: "power",
          value: "?",
          text: objective.rewardLabel ?? "Voir le détail de cet objectif.",
        };
    }
  });
}

export function RewardIcons(objective, turn) {
  const row = html(
    '<span class="reward-icons" aria-label="Récompenses de l’objectif"></span>',
  );
  for (const [index, r] of rewardDescriptors(objective, turn).entries()) {
    const id = `reward-${objective.id}-${index}`;
    const art = illustrationUrl(r.domain ? `item-equipment-${r.domain}` : `item-${r.icon}`);
    const badge = html(
      `<button type="button" class="reward-icon ${r.domain ? "reward-" + esc(r.domain) : ""}${r.expired ? " is-expired" : ""}" aria-label="${esc(r.text)}" aria-describedby="${esc(id)}">${icon(r.icon)}<b>${esc(String(r.value))}</b>${r.conditional ? icon("hourglass", "reward-condition") : ""}</button>`,
    );
    const tooltip = html(
      `<span id="${esc(id)}" class="reward-tooltip" role="tooltip" popover="auto">${art ? `<img class="reward-illustration" src="${art}" alt="" width="160" height="100">` : ''}${esc(r.text)}</span>`,
    );
    badge.title = ""; // Do not inherit the objective's native tooltip.
    const show = () => {
      if (!tooltip.isConnected) return;
      tooltip.showPopover();
      const rect = badge.getBoundingClientRect();
      const box = tooltip.getBoundingClientRect();
      tooltip.style.left =
        Math.max(
          8,
          Math.min(
            innerWidth - box.width - 8,
            rect.left + rect.width / 2 - box.width / 2,
          ),
        ) + "px";
      tooltip.style.top =
        (rect.top > box.height + 16
          ? rect.top - box.height - 8
          : Math.min(innerHeight - box.height - 8, rect.bottom + 8)) + "px";
    };
    badge.onmouseenter = show;
    badge.onfocus = show;
    badge.onmouseleave = () => {
      if (document.activeElement !== badge) tooltip.hidePopover();
    };
    badge.onblur = () => tooltip.hidePopover();
    badge.onclick = (event) => {
      event.stopPropagation();
      show();
    };
    row.append(badge, tooltip);
  }
  return row;
}
