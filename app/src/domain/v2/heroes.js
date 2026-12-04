import { HEROES, heroDefinition } from "../../content/v2/heroes.js";
import { CAMPAIGN_CHAPTERS, CAMPAIGN_REGIONS, CAMPAIGN_CONFRONTATIONS, CAMPAIGN_RETURN_PATH } from "../../content/v2/campaign.js";
import { requireRule } from "./errors.js";
import { findCard } from "./zones.js";

export const heroCard = s => findCard(s, s.campaign?.heroes?.cardIds[0])?.card;
export const heroGroup = s => s.objectives.find(o => o.attached.some(c => c.id === s.campaign?.heroes?.cardIds[0] && c.hp > 0));
export function resetHeroRegion(s) {
  Object.assign(s.campaign.heroes, { activeUsed: false, passiveUsed: false, entryProtected: false, sharedTurn: null, distribution: null, intel: [], intelStatus: null });
}
// Le renseignement ne choisit jamais une route libre à la place du joueur.
export function heroForesight(s) {
  const preview = (sites, regionId) => sites.slice(0, 2).map(o => ({
    id: o.id, title: o.title, condition: structuredClone(o.condition),
    regionId, regionName: CAMPAIGN_REGIONS[regionId]?.name ?? s.region.name,
  }));
  if (s.region.remaining.length) return preview(s.region.remaining, s.region.id);
  const fixed = CAMPAIGN_CHAPTERS.indexOf(s.region.id);
  let destinations;
  if (fixed >= 0 && fixed < CAMPAIGN_CHAPTERS.length - 1) destinations = [CAMPAIGN_CHAPTERS[fixed + 1]];
  else if (s.campaign.confrontations.length < CAMPAIGN_CONFRONTATIONS.length) {
    destinations = CAMPAIGN_CONFRONTATIONS.filter(c => c.id !== s.region.id && !s.campaign.confrontations.includes(c.id)).map(c => c.id);
    if (!destinations.length) destinations = [CAMPAIGN_RETURN_PATH[0]];
  } else destinations = [CAMPAIGN_RETURN_PATH[CAMPAIGN_RETURN_PATH.indexOf(s.region.id) + 1]];
  return destinations.flatMap(id => CAMPAIGN_REGIONS[id] ? preview(CAMPAIGN_REGIONS[id].encounters, id) : []);
}
export function initializeHero(s, id) {
  requireRule(HEROES[id], "Choisissez un héros disponible.");
  s.campaign.heroes = { status: "chosen", id, cardIds: [HEROES[id].cardId] };
  const c = heroCard(s);
  requireRule(c, "Le héros doit appartenir à la caravane.");
  c.heroId = id;
  if (id === "maira") { c.ordinaryTalent = c.talent; delete c.talent; }
  resetHeroRegion(s);
}
export function offerHeroDamage(ctx, e) {
  const s = ctx.state, h = s.campaign.heroes, group = heroGroup(s), hero = heroCard(s);
  if (h.id !== "maira" || !group || group.id !== e.objectiveId || !group.attached.some(c => c.id === e.cardId && c.hp > 0) || e.heroRouted || e.source === "famine" || e.amount !== 1 || e.prevented || findCard(s, e.cardId)?.card.shield) return false;
  const distribution = h.distribution?.turn === s.turn && h.distribution.objectiveId === group.id ? h.distribution : null;
  const candidates = distribution ? group.attached.filter(c => c.hp > 0 && !distribution.used.includes(c.id)) : hero.id !== e.cardId && h.sharedTurn !== s.turn ? [hero] : [];
  if (!candidates.length) return false;
  const options = candidates.map(c => ({ id: c.id, cardId: c.id, label: `${c.name} · reçoit 1 blessure · ${c.hp} PV${c.hp === 1 && !c.shield ? " · KO" : ""}${c.id === hero.id && c.hp === 1 && !c.shield ? " : échec de la tentative" : ""}`, actionLabel: "Recevoir la blessure", effects: [{ type: "hero-route-hit", hit: e, cardId: c.id, distributed: !!distribution }] }));
  if (!options.some(o => o.id === e.cardId)) options.push({ id: "keep", cardId: e.cardId, label: "Conserver la cible initiale", actionLabel: "Conserver la cible initiale", effects: [{ ...e, heroRouted: true }] });
  ctx.prepend([{ type: "choose", forceChoice: true, title: "Partager le fardeau · choisir qui reçoit la blessure", options }]);
  return true;
}

export const heroEffects = {
  "hero-route-hit"(ctx, e) {
    const h = ctx.state.campaign.heroes;
    if (e.distributed) h.distribution.used.push(e.cardId);
    else h.sharedTurn = ctx.state.turn;
    ctx.prepend([{ ...e.hit, cardId: e.cardId, heroRouted: true }]);
  },
  "hero-assigned"(ctx, e) {
    const s = ctx.state, h = s.campaign.heroes, event = e.sourceEvent, group = heroGroup(s);
    if (!group) return;
    if (h.id === "hador" && event.cardId !== heroCard(s).id && event.objectiveId === group.id && !h.entryProtected) {
      h.entryProtected = true;
      const hit = s.pendingEffects.find(p => p.type === "entry-danger" && p.sourceEvent?.cardId === event.cardId);
      if (hit) { hit.heroEntryProtected = true; ctx.emit("hero-entry-protected", { cardId: event.cardId }); }
    }
    if (h.id === "eshara" && event.cardId === heroCard(s).id && !h.passiveUsed) {
      h.passiveUsed = true;
      h.intel = heroForesight(s);
      h.intelStatus = h.intel.length ? "revealed" : "journey-end";
      ctx.emit("hero-sites-revealed", { sites: structuredClone(h.intel) });
    }
  },
  "hero-spend"(ctx) { ctx.state.campaign.heroes.activeUsed = true; ctx.emit("hero-active", { hero: heroDefinition(ctx.state).name }); },
  "hero-ward"(ctx, e) {
    const o = ctx.state.objectives.find(o => o.id === e.objectiveId && o.kind === "secondary" && o.status === "active" && o.attached.length);
    requireRule(o?.threat && !o.heroWard, "Lieu secondaire occupé, dont le prochain danger n’est pas déjà écarté, requis.");
    o.heroWard = heroGroup(ctx.state) && o.tags?.includes("ouvrage") ? 2 : 1;
    ctx.emit("site-warded", { objectiveId: o.id });
  },
  "hero-order"(ctx, e) {
    const ids = e.remaining ?? ctx.state.zones.deck.slice(0, 3).map(c => c.id), ordered = e.ordered ?? [];
    if (ids.length <= 1) {
      const all = [...ordered, ...ids];
      requireRule(all.every(id => ctx.state.zones.deck.some(c => c.id === id)), "Pioche modifiée pendant le choix.");
      ctx.state.zones.deck = [...all.map(id => ctx.state.zones.deck.find(c => c.id === id)), ...ctx.state.zones.deck.filter(c => !all.includes(c.id))];
      ctx.emit("deck-ordered", { cardIds: all }); return;
    }
    ctx.prepend([{ type: "choose", forceChoice: true, title: `Prévoir la route · position ${ordered.length + 1}`, options: ids.map(id => ({ id, cardId: id, label: findCard(ctx.state, id).card.name, actionLabel: `Placer en position ${ordered.length + 1}`, effects: [{ type: "hero-order", remaining: ids.filter(x => x !== id), ordered: [...ordered, id] }] })) }]);
  },
  "hero-recovery"(ctx, e) {
    requireRule(ctx.state.zones.discard.some(c => c.id === e.cardId && c.type === "minion" && c.hp > 0), "Membre vivant de la défausse requis.");
    if (!ctx.state.pendingRecoveries.includes(e.cardId)) ctx.state.pendingRecoveries.push(e.cardId);
    ctx.emit("hero-recovery-planned", { cardId: e.cardId });
  },
  "hero-boost"(ctx) {
    const group = heroGroup(ctx.state);
    if (!group || ctx.state.phase === "lost") return;
    ctx.prepend(["guerre", "science", "travail"].map(domain => ({ type: "boost", objectiveId: group.id, domain, amount: 1, duration: "region" })));
  },
};

export const heroCommands = {
  HERO_ACTIVE: { phases: ["playing"], execute(ctx, c) {
    const s = ctx.state, h = s.campaign.heroes, hero = heroCard(s), group = heroGroup(s);
    requireRule(hero?.hp > 0 && !h.activeUsed, "Actif héroïque indisponible.");
    const effects = [{ type: "hero-spend" }];
    if (h.id === "maira") { requireRule(group?.attached.length >= 2, "Maïra doit être engagée avec un compagnon."); h.distribution = { objectiveId: group.id, turn: s.turn, used: [] }; }
    if (h.id === "elem") { const o = s.objectives.find(o => o.id === c.objectiveId); requireRule(o?.kind === "secondary" && o.status === "active" && o.attached.length && o.threat && !o.heroWard, "Choisissez un secondaire occupé à danger local."); effects.push({ type: "hero-ward", objectiveId: o.id }); }
    if (h.id === "eshara") { requireRule(s.zones.deck.length >= 2, "Au moins deux cartes dans la pioche sont requises."); effects.push({ type: "hero-order" }); }
    if (h.id === "hador") { requireRule(group, "Hador doit être engagé."); effects.push({ type: "damage", cardId: hero.id, objectiveId: group.id, amount: 1, boardOnly: true, source: "effort d’Hador" }, { type: "hero-boost" }); }
    if (h.id === "tirsa") { requireRule(s.zones.discard.some(x => x.id === c.cardId && x.type === "minion" && x.hp > 0 && !s.pendingRecoveries.includes(x.id)), "Choisissez un membre vivant de la défausse non réservé."); effects.push({ type: "hero-recovery", cardId: c.cardId }); }
    ctx.prepend(effects);
  } },
};
