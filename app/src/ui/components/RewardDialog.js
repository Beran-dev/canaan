import { html, escapeHtml as esc } from "../dom.js";
export function RewardDialog(state, total, onChoose) {
  const index = total - state.rewards.length + 1;
  const el = html(
    '<section class="reward-dialog"><p class="eyebrow">Récompense ' +
      index +
      " / " +
      total +
      "</p><h2>" +
      esc(state.rewards[0].title) +
      '</h2><p>Choisissez le bénéfice de cet objectif.</p><div class="dialog-actions"><button class="choice-inline" data-choice="draw"><b>+1 carte</b><span>Piocher immédiatement</span></button><button class="choice-inline" data-choice="reduce-main"><b>Principal −1</b><span>Réduire son seuil de base</span></button></div></section>',
  );
  el.querySelectorAll("[data-choice]").forEach(
    (b) =>
      (b.onclick = () => {
        for (const button of el.querySelectorAll("button"))
          button.disabled = true;
        onChoose(b.dataset.choice);
      }),
  );
  return el;
}
