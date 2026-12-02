import { regionName, objectiveName } from "./names.js";
import { html, escapeHtml as esc } from "../dom.js";
import { runOutcome } from "../../application/v2/runOutcome.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { score } from "./presenters.js";
import { JourneyStory } from "./JourneyStory.js";
export function EndScreen(
  state,
  options,
  { onNew, onReplay, onMenu, onExport, onObjective },
) {
  const r = runOutcome(state, options);
  r.path = state.journey.path.map(regionName);
  r.goals = r.goals.map(o => ({...o, title: objectiveName(state.region, o)}));
  const title = r.won
    ? "Vous avez atteint Canaan"
    : r.reason === "blocked"
      ? "La caravane est bloquée"
      : r.reason === "disappeared"
        ? "La caravane a disparu"
        : "La caravane est épuisée";
  const reason = r.won
    ? "Votre caravane a franchi les cinq étapes."
    : r.reason === "blocked"
      ? "Aucun membre vivant n’est libre pour compléter les groupes encore engagés."
      : r.reason === "disappeared"
        ? "La famine a emporté tous les membres de la caravane."
        : "Aucun membre actif ne permet de poursuivre le voyage.";
  const el = html(
    '<main class="end-screen result-screen"><section><p class="eyebrow">' +
      esc(DIFFICULTIES[r.difficulty].label) +
      " · Graine " +
      r.seed +
      "</p><h1>" +
      esc(title) +
      "</h1><p>" +
      esc(reason) +
      '</p><nav class="result-tabs" aria-label="Bilan de l’expédition"><button data-tab="summary" aria-pressed="true">Bilan</button><button data-tab="goals" aria-pressed="false">Objectifs au dernier tour</button></nav><div class="result-body"></div><div class="dialog-actions"><button class="primary-button" data-new>Nouvelle expédition</button><button class="secondary-button" data-replay>Rejouer cette graine</button><button class="secondary-button" data-export>Exporter le bilan</button><button class="quiet-button" data-menu>Menu</button></div></section></main>',
  );
  const story = JourneyStory(state);
  if (r.won && story) el.querySelector(".result-tabs").before(story);
  let goalPage = 0;
  const render = (tab) => {
    el.querySelectorAll("[data-tab]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.tab === tab)),
    );
    const body = el.querySelector(".result-body");
    if (tab === "summary") {
      const stats = [
        ["Avancement", r.progress + " %"],
        ["Tours", r.turns],
        ["Vivres restants", r.food],
        ["Membres libres", r.free],
        ["Membres engagés", r.engaged],
        ["Membres épuisés", r.exhausted],
        ["Pertes définitives", r.lost],
        ["Membres recrutés", r.recruited],
      ];
      body.innerHTML =
        '<dl class="result-stats">' +
        stats
          .map(
            ([label, value]) =>
              "<div><dt>" + esc(label) + "</dt><dd>" + value + "</dd></div>",
          )
          .join("") +
        '</dl><p class="result-path">' +
        esc(r.path.join(" → ")) +
        "</p>";
    } else {
      const goals = state.objectives.filter((o) => o.status === "active"),
        size = globalThis.matchMedia?.("(max-width: 620px)").matches ? 3 : 5,
        pages = Math.max(1, Math.ceil(goals.length / size));
      goalPage = Math.min(goalPage, pages - 1);
      body.innerHTML =
        '<div class="result-goals">' +
        goals
          .slice(goalPage * size, (goalPage + 1) * size)
          .map(
            (o) =>
              '<button class="result-goal" data-goal="' +
              esc(o.id) +
              '"><strong>' +
              esc(objectiveName(state.region, o)) +
              "</strong><span>" +
              esc(score(state, o).text) +
              "</span><small>" +
              o.attached.length +
              " membre(s) engagé(s) · Détails</small></button>",
          )
          .join("") +
        "</div>" +
        (pages > 1
          ? '<nav class="result-pagination"><button data-goal-prev aria-label="Objectifs précédents" ' +
            (goalPage === 0 ? "disabled" : "") +
            ">←</button><span>" +
            (goalPage + 1) +
            " / " +
            pages +
            '</span><button data-goal-next aria-label="Objectifs suivants" ' +
            (goalPage === pages - 1 ? "disabled" : "") +
            ">→</button></nav>"
          : "") +
        (r.won
          ? "<p>Les préparatifs nécessaires au voyage sont accomplis.</p>"
          : '<p class="result-note">État du plateau au dernier tour.</p>');
      const prev = body.querySelector("[data-goal-prev]"),
        next = body.querySelector("[data-goal-next]");
      if (prev)
        prev.onclick = () => {
          goalPage--;
          render("goals");
        };
      if (next)
        next.onclick = () => {
          goalPage++;
          render("goals");
        };
      body
        .querySelectorAll("[data-goal]")
        .forEach(
          (b) =>
            (b.onclick = () =>
              onObjective(
                state.objectives.find((o) => o.id === b.dataset.goal),
              )),
        );
    }
  };
  el.querySelectorAll("[data-tab]").forEach(
    (b) => (b.onclick = () => render(b.dataset.tab)),
  );
  el.querySelector("[data-new]").onclick = onNew;
  el.querySelector("[data-replay]").onclick = onReplay;
  el.querySelector("[data-export]").onclick = () => onExport(r);
  el.querySelector("[data-menu]").onclick = onMenu;
  render("summary");
  return el;
}
