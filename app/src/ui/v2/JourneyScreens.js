import { JourneyMap } from "./JourneyMap.js";
import { GEOGRAPHY } from "../../content/v2/geography.js";
import { JourneyStory } from "./JourneyStory.js";
import { regionName, cardLabel, cardName } from "./names.js";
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

/** One reachable stage: where it is, what it gives, what it risks and what it asks. */
function routeCard(id, { choosing, busy, onChoose }) {
  const node = routeNode(id),
    definition = JOURNEY_REGIONS[id];
  const card = html(
    '<article class="route-card" data-route-card="' + esc(id) + '"><p class="eyebrow">' +
      (!node.next.length ? "Destination finale" : "Étape suivante") +
      "</p><h2>" +
      esc(regionName(node.id)) +
      '</h2><p class="route-place">' + esc(GEOGRAPHY[id].description) + '</p><p class="route-advantage">' +
      esc(node.advantage) +
      '</p><p class="route-risk">' +
      esc(node.risk) +
      '</p><p class="route-requirement">' +
      esc(conditionText(definition.main.condition, definition.main)) +
      "</p>" +
      (choosing
        ? '<button class="primary-button" data-choose ' +
          (busy ? "disabled" : "") +
          ">Vers " + esc(regionName(node.id)) + " →</button>"
        : "") +
      "</article>",
  );
  card.querySelector("[data-choose]")?.addEventListener("click", () => onChoose(id));
  return card;
}
function pathText(s) {
  return s.journey.path.map((id) => regionName(id)).join(" → ");
}
export function RouteScreen(
  s,
  { choosing, onChoose, onBack, onSettings, busy = false },
) {
  const next = routeNode(s.region.id).next;
  const el = html(
    '<main class="journey-screen route-screen"><header><button class="quiet-button" data-back>← ' +
      (choosing ? "Menu" : "Retour au jeu") +
      '</button><button class="quiet-button" data-settings>Paramètres</button></header><section class="journey-content"><h1>' +
      (choosing ? "Choisissez votre route" : "Votre itinéraire") +
      '</h1><p class="journey-path">' +
      esc(pathText(s)) +
      (choosing ? " · Le choix est définitif." : "") +
      '</p><div class="geography-slot"></div><div class="route-options"></div></section><footer>Étape ' +
      s.region.index +
      " / " +
      JOURNEY_STAGES +
      " · " +
      s.resources.supplies +
      " vivres" +
      "</footer></main>",
  );
  const geography = el.querySelector(".geography-slot");
  const content = el.querySelector(".journey-content");
  // The stages within reach glow on the map; a click opens their card beside them
  // (with the button when the route is being chosen). The map replaces the list of cards.
  let picked = null;
  const popover = html('<aside class="route-pick" hidden aria-live="polite"></aside>');
  const closePick = () => {
    popover.hidden = true;
    picked?.classList.remove("is-picked");
    picked = null;
  };
  const openPick = (id, node) => {
    if (picked === node) return closePick();
    picked?.classList.remove("is-picked");
    picked = node;
    node.classList.add("is-picked");
    const card = routeCard(id, { choosing, busy, onChoose });
    const close = html('<button type="button" class="route-pick-close" aria-label="Fermer">×</button>');
    close.onclick = () => { const back = picked; closePick(); back?.focus(); };
    card.prepend(close);
    popover.replaceChildren(card);
    popover.hidden = false;
    // Beside the stage, on the side with more room, kept within the map's height.
    const frame = map.getBoundingClientRect(), dot = node.querySelector("circle:last-of-type").getBoundingClientRect();
    const x = dot.left + dot.width / 2 - frame.left, y = dot.top + dot.height / 2 - frame.top;
    const w = popover.offsetWidth, h = popover.offsetHeight;
    const left = x > frame.width / 2 ? x - 34 - w : x + 34;
    popover.style.setProperty("--pick-left", Math.round(Math.max(0, Math.min(left, frame.width - w))) + "px");
    popover.style.setProperty("--pick-top", Math.round(Math.max(0, Math.min(y - h / 2, frame.height - h))) + "px");
    card.querySelector("[data-choose]")?.focus({ preventScroll: true });
  };
  const map = JourneyMap(s, { onPick: openPick });
  geography.append(map);
  map.append(popover);
  map.addEventListener("keydown", (e) => { if (e.key === "Escape" && picked) { e.stopPropagation(); const back = picked; closePick(); back.focus(); } });
  if (choosing) el.classList.add("choosing-route");
  const parchment = html('<div class="route-parchment"></div>');
  for (const child of [...content.children]) {
    if (!child.classList.contains("route-options")) parchment.append(child);
  }
  content.prepend(parchment);
  el.querySelector(".route-options").remove();
  const hint = choosing ? "Cliquez une étape qui brille pour la découvrir et prendre sa route." : next.length ? "Cliquez une étape qui brille pour voir ce qui vous y attend." : "";
  if (hint) parchment.querySelector(".journey-geography figcaption").prepend(html('<em class="route-map-hint">' + esc(hint) + "</em>"));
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
    pageSize = globalThis.matchMedia?.("(max-width: 620px)").matches ? 2 : 4,
    pages = Math.max(1, Math.ceil(wounded.length / pageSize));
  page = Math.min(page, pages - 1);
  const el = html(
    '<main class="journey-screen camp-screen"><header><button class="quiet-button" data-menu>← Menu</button><span class="eyebrow">Une halte sur la route</span><button class="quiet-button" data-settings>Paramètres</button></header><section class="journey-content"><p class="eyebrow">' +
      esc(regionName(s.region)) +
      ' · région traversée</p><h1>Le camp de la caravane</h1><p class="camp-summary">' +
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
  const story = JourneyStory(s);
  if (story) {
    const account = html('<details class="camp-account"><summary>Récit de l’étape</summary></details>');
    account.append(story);
    el.querySelector(".journey-content").append(account);
  }
  const grid = el.querySelector(".camp-members");
  if (!wounded.length)
    grid.append(
      html(
        '<p class="camp-ready">Tous les survivants sont prêts à repartir.</p>',
      ),
    );
  for (const c of wounded.slice(page * pageSize, page * pageSize + pageSize)) {
    const button = html(
      '<button class="camp-member" data-card-id="' +
        esc(c.id) +
        '" aria-label="Soigner ' +
        esc(cardLabel(c)) +
        " : " +
        c.hp +
        "/" +
        c.maxHp +
        ' PV" ' +
        (busy || !s.journey.healingRemaining ? "disabled" : "") +
        '><span class="camp-portrait" style="' +
        cardArtStyle(c) +
        '"></span><span><b>' +
        esc(cardName(c)) +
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
