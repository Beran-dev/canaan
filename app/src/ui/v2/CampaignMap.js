import { html, escapeHtml as esc } from "../dom.js";
import { GEOGRAPHY, CONFRONTATION_SITES, CAMPAIGN_ROADS } from "../../content/v2/geography.js";
import { CAMPAIGN_CONFRONTATIONS } from "../../content/v2/campaign.js";

const mapImage = new URL("../../../public/assets/ui/journey-terrain-painted-v1.webp", import.meta.url).href;
// Stops of the fixed campaign route, in the order they are played.
const STOPS = [
  ["canaan", "1 · assiégée"],
  ["marsh", "2 · la fuite"],
  ["oasis", "Le refuge"],
  ["ruins", "Les archives"],
  ["highlands", "Les hauts"],
];

/**
 * The campaign seen from Tazir: the painted map of the journey, the route already travelled,
 * the return still ahead, and the five confrontations as diamonds at the end of their road.
 * With onPick, the ones not yet accomplished are buttons.
 */
export function CampaignMap(state, { onPick } = {}) {
  const done = new Set(state.campaign.confrontations);
  const roads = Object.entries(CAMPAIGN_ROADS)
    .map(([key, d]) => {
      const status = key === "flight" ? "visited is-told" : key === "marsh:oasis" ? "visited" : "";
      return `<path class="geography-road ${status}" d="${d}"/>`;
    })
    .join("");
  const spokes = CAMPAIGN_CONFRONTATIONS.map((c) => {
    const site = CONFRONTATION_SITES[c.id];
    return `<path class="campaign-spoke${done.has(c.id) ? " is-done" : ""}" d="${site.road}"/>`;
  }).join("");
  const stops = STOPS.map(([id, note]) => {
    const p = GEOGRAPHY[id];
    const status = id === "oasis" ? "current" : ["canaan", "marsh"].includes(id) ? "visited" : "";
    const below = ["ruins", "canaan"].includes(id);
    const y = p.y + (below ? 43 : -38);
    return `<g class="geography-node ${status}"><circle cx="${p.x}" cy="${p.y}" r="14"/><text class="geography-name" x="${p.x}" y="${y}" text-anchor="middle">${esc(p.shortName)}</text><text class="geography-landscape" x="${p.x}" y="${y + 24}" text-anchor="middle">${esc(note)}</text></g>`;
  }).join("");
  const sites = CAMPAIGN_CONFRONTATIONS.map((c) => {
    const site = CONFRONTATION_SITES[c.id], finished = done.has(c.id), choice = Boolean(onPick) && !finished;
    const attrs = choice ? ` tabindex="0" role="button" aria-label="${esc(c.name)}"` : "";
    const bare = c.name.replace(/^(La|Le|Les) /, ""), name = bare[0].toUpperCase() + bare.slice(1);
    return `<g class="campaign-site${finished ? " is-done" : ""}${choice ? " is-choice" : ""}" data-site="${esc(c.id)}"${attrs}><title>${esc(c.name)}</title>${choice ? `<circle class="choice-halo" cx="${site.x}" cy="${site.y}" r="30"/>` : ""}<rect class="site-diamond" x="${site.x - 15}" y="${site.y - 15}" width="30" height="30" transform="rotate(45 ${site.x} ${site.y})"/>${finished ? `<text class="site-check" x="${site.x}" y="${site.y + 7}" text-anchor="middle">✓</text>` : ""}<text class="geography-name" x="${site.label.x}" y="${site.label.y}" text-anchor="middle">${esc(name)}</text><text class="geography-landscape" x="${site.label.x}" y="${site.label.y + 22}" text-anchor="middle">${esc(finished ? "Accomplie" : site.landscape)}</text></g>`;
  }).join("");
  const el = html(`<figure class="journey-geography campaign-geography"><div class="geography-viewport" tabindex="0" aria-label="Carte de la campagne, défilement horizontal possible sur petit écran"><div class="geography-stage"><svg class="route-map geographic-route-map" viewBox="40 150 1320 650" role="img" aria-labelledby="campaign-map-title"><title id="campaign-map-title">Les confrontations autour de Tazir</title><image href="${mapImage}" x="40" y="150" width="1320" height="650" preserveAspectRatio="xMidYMid meet"/>${roads}${spokes}${stops}${sites}</svg></div></div><figcaption><strong>Vous êtes au refuge de Tazir</strong><span class="map-legend-visited">Chemin parcouru</span><span class="map-legend-next">Confrontations</span><small>Chacune ramène au refuge · Carte sans échelle</small></figcaption></figure>`);
  if (onPick) {
    const pick = (e) => {
      const node = e.target.closest?.(".campaign-site.is-choice");
      if (!node || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      el.querySelectorAll(".campaign-site.is-picked").forEach((n) => n.classList.remove("is-picked"));
      node.classList.add("is-picked");
      onPick(node.dataset.site, node);
    };
    el.addEventListener("click", pick);
    el.addEventListener("keydown", pick);
  }
  requestAnimationFrame(() => {
    if (!el.isConnected) return;
    const viewport = el.querySelector(".geography-viewport"), svg = el.querySelector("svg");
    const x = (GEOGRAPHY.oasis.x - 40) / 1320 * svg.getBoundingClientRect().width;
    viewport.scrollLeft = Math.max(0, x - viewport.clientWidth / 2);
  });
  return el;
}
