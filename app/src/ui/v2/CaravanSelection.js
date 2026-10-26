import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { CARAVANS as caravans } from "../../content/v2/caravans.js";
/** Choosing a caravan configures a future run; it never dispatches a game command. */
export function CaravanSelection({
  selected,
  difficulty = "normal",
  seed = "",
  onDifficulty = () => {},
  onSeed = () => {},
  onSelect,
  onStart,
  onBack,
  onSettings,
}) {
  const el = html(
    '<main class="caravan-select"><header class="caravan-select-header"><button class="quiet-button" data-back>← Retour au menu</button><span class="eyebrow">Préparer le départ</span><button class="quiet-button" data-settings>Paramètres</button></header><section class="caravan-select-content"><p class="eyebrow">Une tribu, une voie</p><h1 tabindex="-1">Choisissez votre caravane</h1><p class="caravan-select-intro">Les mêmes compagnons, trois traditions pour traverser les salines.</p><div class="caravan-tabs" role="group" aria-label="Choisir une caravane">' +
      caravans
        .map(
          (c) =>
            '<button type="button" data-caravan-tab="' +
            c.id +
            '" aria-pressed="' +
            (selected === c.id) +
            '">' +
            esc(c.name) +
            "</button>",
        )
        .join("") +
      '</div><fieldset class="caravan-options"><legend class="sr-only">Caravane de départ</legend>' +
      caravans
        .map(
          (c) =>
            '<label class="caravan-option"><input type="radio" name="caravan" value="' +
            c.id +
            '" ' +
            (selected === c.id ? "checked" : "") +
            '><span class="caravan-emblem">' +
            icon(c.domain) +
            '</span><span class="caravan-name">' +
            esc(c.name) +
            '</span><span class="caravan-motto">' +
            esc(c.motto) +
            '</span><span class="caravan-description">' +
            esc(c.description) +
            '</span><span class="caravan-bonus"><small>Votre bannière</small>' +
            esc(c.bonus) +
            '</span><span class="caravan-choice-state" aria-hidden="true">Choisir cette caravane</span></label>',
        )
        .join("") +
      '</fieldset><div class="expedition-options"><label>Difficulté<select data-difficulty aria-label="Difficulté">' +
      Object.entries(DIFFICULTIES)
        .map(
          ([id, d]) =>
            '<option value="' +
            id +
            '" ' +
            (id === difficulty ? "selected" : "") +
            ">" +
            esc(d.label) +
            " · " +
            d.healing +
            " soins / +" +
            d.supplies +
            " vivres au camp</option>",
        )
        .join("") +
      '</select></label><label>Graine (facultatif)<input data-seed aria-label="Graine de l’expédition" inputmode="numeric" placeholder="Aléatoire à chaque départ" value="' +
      esc(seed) +
      '"><small>Laisser vide pour un nouveau tirage.</small></label></div></section><footer class="caravan-select-footer"><p>Votre choix s’applique à cette expédition.</p><button class="primary-button" data-depart></button></footer></main>',
  );
  const update = () => {
    const choice = caravans.find(
      (c) => c.id === el.querySelector("input:checked")?.value,
    );
    el.querySelectorAll("[data-caravan-tab]").forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.caravanTab === choice?.id),
      ),
    );
    el.querySelector("[data-depart]").textContent =
      "Partir avec les " + (choice?.name ?? "Bâtisseurs") + " →";
  };
  el.querySelectorAll('input[name="caravan"]').forEach(
    (input) =>
      (input.onchange = () => {
        onSelect(input.value);
        update();
      }),
  );
  el.querySelectorAll("[data-caravan-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        el.querySelector(
          'input[value="' + b.dataset.caravanTab + '"]',
        ).checked = true;
        onSelect(b.dataset.caravanTab);
        update();
      }),
  );
  const seedInput = el.querySelector("[data-seed]");
  seedInput.oninput = () => {
    onSeed(seedInput.value);
    seedInput.setCustomValidity("");
  };
  el.querySelector("[data-difficulty]").onchange = (e) =>
    onDifficulty(e.target.value);
  el.querySelector("[data-depart]").onclick = () => {
    const v = seedInput.value.trim();
    seedInput.setCustomValidity(
      !v || (/^[0-9]+$/.test(v) && Number(v) <= 0xffffffff)
        ? ""
        : "Entrez un entier entre 0 et 4294967295.",
    );
    if (seedInput.reportValidity()) onStart();
  };
  el.querySelector("[data-back]").onclick = onBack;
  el.querySelector("[data-settings]").onclick = onSettings;
  update();
  return el;
}
