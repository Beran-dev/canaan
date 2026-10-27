import { html, escapeHtml as esc } from "../dom.js";
import { cardArtStyle } from "../../infrastructure/illustrations.js";
import { allMembers } from "../../domain/v2/zones.js";
import {
  routeNode,
  ROUTE_NODES,
  JOURNEY_STAGES,
  JOURNEY_REGIONS,
  CAMP,
} from "../../content/v2/journey.js";
import { conditionText } from "./presenters.js";

function pathText(s) {
  return s.journey.path.map((id) => routeNode(id).name).join(" → ");
}
export function RouteScreen(
  s,
  { choosing, onChoose, onBack, onSettings, busy = false },
) {
  const next = routeNode(s.region.id).next;
  const el = html(
    '<main class="journey-screen route-screen"><header><button class="quiet-button" data-back>← ' +
      (choosing ? "Menu" : "Retour au jeu") +
      '</button><span class="eyebrow">Le chemin de Canaan</span><button class="quiet-button" data-settings>Paramètres</button></header><section class="journey-content"><p class="eyebrow">' +
      (choosing ? "Une décision pour la caravane" : "Votre itinéraire") +
      "</p><h1>" +
      (choosing ? "Choisissez votre route" : "Cinq étapes, un voyage") +
      '</h1><p class="journey-path">' +
      esc(pathText(s)) +
      '</p><div class="route-map" aria-label="Carte du trajet">' +
      Array.from(
        { length: JOURNEY_STAGES },
        (_, depth) =>
          "<div>" +
          ROUTE_NODES.filter((n) => n.depth === depth)
            .map(
              (n) =>
                '<span class="route-map-node ' +
                (s.region.id === n.id
                  ? "current"
                  : s.journey.path.includes(n.id)
                    ? "visited"
                    : "") +
                '">' +
                esc(n.name) +
                "</span>",
            )
            .join("") +
          "</div>",
      ).join('<span aria-hidden="true">→</span>') +
      '</div><div class="route-options"></div></section><footer>Étape ' +
      s.region.index +
      " / " +
      JOURNEY_STAGES +
      " · " +
      s.resources.supplies +
      " vivres · " +
      (choosing
        ? "Le choix est irréversible à l’entrée."
        : "Canaan se trouve au terme de la cinquième étape.") +
      "</footer></main>",
  );
  const content = el.querySelector(".journey-content");
  const parchment = html('<div class="route-parchment"></div>');
  for (const child of [...content.children]) {
    if (!child.classList.contains("route-options")) parchment.append(child);
  }
  content.prepend(parchment);
  const candidates = choosing ? next : next.length ? next : [s.region.id];
  for (const id of candidates) {
    const node = routeNode(id),
      definition = JOURNEY_REGIONS[id];
    const option = html(
      '<article class="route-card"><p class="eyebrow">' +
        (!node.next.length ? "Destination finale" : "Étape suivante") +
        "</p><h2>" +
        esc(node.name) +
        '</h2><p class="route-advantage">' +
        esc(node.advantage) +
        '</p><p class="route-risk">' +
        esc(node.risk) +
        '</p><p class="route-requirement">' +
        esc(conditionText(definition.main.condition, definition.main)) +
        "</p>" +
        (choosing
          ? '<button class="primary-button" data-choose ' +
            (busy ? "disabled" : "") +
            ">Entrer dans cette région →</button>"
          : "") +
        "</article>",
    );
    option
      .querySelector("[data-choose]")
      ?.addEventListener("click", () => onChoose(id));
    el.querySelector(".route-options").append(option);
  }
  el.querySelector("[data-back]").onclick = onBack;
  el.querySelector("[data-settings]").onclick = onSettings;
  el.querySelector("[data-settings]").disabled = busy;
  return el;
}
export function CampScreen(
  s,
  { onHeal, onLeave, onMenu, onSettings, page = 0, onPage, busy = false },
) {
  const wounded = allMembers(s).filter((c) => c.hp < c.maxHp),
    pages = Math.max(1, Math.ceil(wounded.length / 4));
  page = Math.min(page, pages - 1);
  const el = html(
    '<main class="journey-screen camp-screen"><header><button class="quiet-button" data-menu>← Menu</button><span class="eyebrow">Une halte sur la route</span><button class="quiet-button" data-settings>Paramètres</button></header><section class="journey-content"><p class="eyebrow">' +
      esc(s.region.name) +
      ' traversée</p><h1>Le camp de la caravane</h1><p class="camp-summary">' +
      s.resources.supplies +
      " vivres / " +
      s.config.suppliesCap +
      " · " +
      allMembers(s).length +
      " survivants · <strong>" +
      s.journey.healingRemaining +
      " soins disponibles</strong></p><p>Les épuisés reviennent à " +
      CAMP.recoveredHp +
      ' PV. Les blessures restantes persistent.</p><div class="camp-members"></div><nav class="camp-pagination" ' +
      (pages <= 1 ? "hidden" : "") +
      '><button class="secondary-button" data-prev aria-label="Blessés précédents" ' +
      (page === 0 ? "disabled" : "") +
      ">←</button><span>" +
      (page + 1) +
      " / " +
      pages +
      '</span><button class="secondary-button" data-next aria-label="Blessés suivants" ' +
      (page === pages - 1 ? "disabled" : "") +
      '>→</button></nav></section><footer><small>Les soins non utilisés seront perdus au départ.</small><button class="primary-button" data-leave ' +
      (busy ? "disabled" : "") +
      ">Choisir la prochaine étape →</button></footer></main>",
  );
  const grid = el.querySelector(".camp-members");
  if (!wounded.length)
    grid.append(
      html(
        '<p class="camp-ready">Tous les survivants sont prêts à repartir.</p>',
      ),
    );
  for (const c of wounded.slice(page * 4, page * 4 + 4)) {
    const button = html(
      '<button class="camp-member" data-card-id="' +
        esc(c.id) +
        '" aria-label="Soigner ' +
        esc(c.name) +
        " : " +
        c.hp +
        "/" +
        c.maxHp +
        ' PV" ' +
        (busy || !s.journey.healingRemaining ? "disabled" : "") +
        '><span class="camp-portrait" style="' +
        cardArtStyle(c) +
        '"></span><span><b>' +
        esc(c.name) +
        "</b><span>" +
        c.hp +
        " / " +
        c.maxHp +
        " PV</span><small>Soigner +1 PV</small></span></button>",
    );
    button.onclick = () => onHeal(c.id);
    grid.append(button);
  }
  el.querySelector("[data-menu]").onclick = onMenu;
  el.querySelector("[data-settings]").onclick = onSettings;
  el.querySelector("[data-settings]").disabled = busy;
  el.querySelector("[data-leave]").onclick = onLeave;
  el.querySelector("[data-prev]").onclick = () => onPage(page - 1);
  el.querySelector("[data-next]").onclick = () => onPage(page + 1);
  return el;
}
