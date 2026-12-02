import { html, escapeHtml as esc } from "../dom.js";
import { ROUTE_NODES } from "../../content/v2/journey.js";
import { GEOGRAPHY, ROAD_GEOMETRY } from "../../content/v2/geography.js";
import { regionName } from "./names.js";

const mapImage = new URL("../../../public/assets/ui/journey-terrain-painted-v1.webp", import.meta.url).href;
export function JourneyMap(state) {
  const path = state.journey.path;
  const next = ROUTE_NODES.find(n => n.id === state.region.id).next;
  const visited = new Set(path.slice(1).map((id,i) => `${path[i]}:${id}`));
  const roads = ROUTE_NODES.flatMap(n => n.next.map(id => {
    const key = `${n.id}:${id}`;
    const status = visited.has(key) ? "visited" : n.id === state.region.id ? "available" : "";
    return `<path class="geography-road ${status}" data-from="${esc(n.id)}" data-to="${esc(id)}" d="${ROAD_GEOMETRY[key]}"/>`;
  })).join("");
  const nodes = ROUTE_NODES.map(n => {
    const p = GEOGRAPHY[n.id];
    const status = n.id === state.region.id ? "current" : path.includes(n.id) ? "visited" : next.includes(n.id) ? "available" : "";
    const labelY = p.y + (["salt-region", "pass", "ruins", "canaan"].includes(n.id) ? 43 : -38);
    return `<g class="geography-node ${status}" data-region="${esc(n.id)}"><title>${esc(regionName(n.id))}</title><circle cx="${p.x}" cy="${p.y}" r="14"/><text class="geography-name" x="${p.x}" y="${labelY}" text-anchor="middle">${esc(p.shortName)}</text><text class="geography-landscape" x="${p.x}" y="${labelY+24}" text-anchor="middle">${esc(p.landscape)}</text></g>`;
  }).join("");
  const el = html(`<figure class="journey-geography"><div class="geography-viewport" tabindex="0" aria-label="Carte du voyage, défilement horizontal possible sur petit écran"><svg class="route-map geographic-route-map" viewBox="40 150 1320 650" role="img" aria-labelledby="journey-map-title journey-map-desc"><title id="journey-map-title">Le chemin de Canaan</title><desc id="journey-map-desc">Namar à l’ouest, Sarel ou Kédran, puis Tazir ou Méren, Rémat et Canaan à l’est. Les croisements de traits ne sont pas des étapes. Vous êtes ici : ${esc(regionName(state.region))}.</desc><image href="${mapImage}" x="40" y="150" width="1320" height="650" preserveAspectRatio="xMidYMid meet"/>${roads}${nodes}</svg></div><figcaption><strong>Vous êtes ici : ${esc(regionName(state.region))}</strong><span class="map-legend-visited">Chemin parcouru</span><span class="map-legend-next">Étapes suivantes</span><small>Ouest → Est · Carte sans échelle</small></figcaption></figure>`);
  requestAnimationFrame(() => {
    if (!el.isConnected) return;
    const viewport = el.querySelector(".geography-viewport"), svg = el.querySelector("svg");
    const x = (GEOGRAPHY[state.region.id].x - 40) / 1320 * svg.getBoundingClientRect().width;
    viewport.scrollLeft = Math.max(0, x - viewport.clientWidth / 2);
  });
  return el;
}
