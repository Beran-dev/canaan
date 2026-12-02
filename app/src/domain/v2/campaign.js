import { adjustInfluence } from "../../content/v2/main-condition.js";
import { applyFinaleAids } from "../../content/v2/finale.js";
import { requireRule } from "./errors.js";
import { allMembers, findCard, locations, moveCard } from "./zones.js";
import { expireScope } from "./modifiers.js";
import { shuffle } from "../random.js";
import { cardEffects } from "./effects/cards.js";
import { turnEffects } from "./effects/turn.js";
import { survivalEffects } from "./effects/survival.js";
import { heroCard, offerHeroDamage, resetHeroRegion } from "./heroes.js";
import { CAMPAIGN_CHAPTERS, CAMPAIGN_RETURN_PATH, RETURN_CHAPTERS, CAMPAIGN_CONFRONTATIONS, CAMPAIGN_REGIONS, CAMPAIGN_DIFFICULTIES, CAMPAIGN_PROMOTIONS, campaignAntagonistTitle } from "../../content/v2/campaign.js";
import { recruitDefinition } from "../../content/v2/recruits.js";

const domains = ["guerre", "science", "travail"];
const personal = card => CAMPAIGN_PROMOTIONS[card.definitionId ?? card.id];
const primary = card => domains.reduce((best, d) => card.baseDomains[d] > card.baseDomains[best] ? d : best, domains[0]);
function heroXpBonus(s, cardIds) {
  const h = s.campaign.heroes;
  if (h.id !== "tirsa" || h.passiveUsed || !cardIds.includes(h.cardIds[0])) return [];
  const ids = cardIds.filter(id => id !== h.cardIds[0]);
  if (ids.length) h.passiveUsed = true;
  return ids;
}
export function initializeCampaignMembers(state) {
  for (const c of allMembers(state)) {
    c.baseDomains ??= structuredClone(c.domains);
    c.rarity ??= "bronze";
    c.xp ??= 0;
    c.equipments ??= [];
  }
}
export function enterCampaignChapter(ctx, index) {
  const s = ctx.state;
  const destination = structuredClone(CAMPAIGN_REGIONS[typeof index === "string" ? index : CAMPAIGN_CHAPTERS[index]]);
  requireRule(destination, "Destination de campagne inconnue.");
  if (destination.id === "canaan-liberation" && s.campaign.facts["sceau-confie"] && s.campaign.facts["preuves-sauvees"]) s.campaign.facts["appel-au-serment"] = true;
  const aids = applyFinaleAids(destination, s.campaign.facts);
  destination.main.flavorText = [destination.main.flavorText ?? destination.opening, ...aids].join(" ");
  const main = destination.main;
  main.threat = { type: "main-danger" };
  adjustInfluence(main.condition, CAMPAIGN_DIFFICULTIES[s.campaign.difficulty].threshold);
  s.campaign.chapter = typeof index === "string" ? s.campaign.path.length : index;
  resetHeroRegion(s);
  s.campaign.path.push(destination.id);
  s.region = { id: destination.id, name: destination.name, index: s.campaign.chapter + 1, famineCount: 0, preparations: [], remaining: [], aids };
  s.objectives = [main, destination.antagonist, ...destination.encounters].map(o => ({ ...o, attached: [], status: "active", bornTurn: 0 }));
  s.objectives[1].title = campaignAntagonistTitle(s, destination);
  s.turn = 1;
  s.phase = "playing";
  s.resources.command = s.config.commandPerTurn;
  shuffle(s, s.zones.deck);
  ctx.prepend([{ type: "draw", count: s.config.handSize }]);
  ctx.emit("region-started", { regionId: destination.id, regionName: destination.name });
  for (const text of aids) ctx.emit("campaign-aid", { text });
}

export const campaignEffects = {
  "campaign-recruit-offer"(ctx, e) {
    const main = ctx.state.objectives.find(o => o.id === e.objectiveId);
    requireRule(main?.kind === "main" && main.status === "completed" && e.pool.every(id => main.rewards.some(r => r.type === "campaign-recruit-offer" && r.pool.includes(id))), "Offre de volontaires indisponible.");
    ctx.prepend([{ type: "choose", optional: true, forceChoice: true, title: "Un artisan volontaire peut rejoindre la caravane", options: e.pool.map(id => {
      const c = recruitDefinition(id);
      return { id, label: "Accueillir " + c.name, actionLabel: "Rejoint la défausse · les autres gagnent le refuge", cardPreview: { ...structuredClone(c), maxHp: c.hp, rarity: "bronze", xp: 0, equipments: [], status: "active" }, effects: [{ type: "campaign-recruit", definitionId: id, objectiveId: e.objectiveId }] };
    }) }]);
  },
  "campaign-recruit"(ctx, e) {
    const s = ctx.state, main = s.objectives.find(o => o.id === e.objectiveId), c = recruitDefinition(e.definitionId);
    requireRule(c && main?.status === "completed" && !main.volunteerRecruited && main.rewards.some(r => r.type === "campaign-recruit-offer" && r.pool.includes(e.definitionId)), "Ce volontaire ne peut plus être accueilli.");
    main.volunteerRecruited = true;
    const card = { ...structuredClone(c), definitionId: c.id, id: "campaign-recruit-" + s.nextId++, maxHp: c.hp, status: "active", origin: { chapter: s.region.id, kind: "liberated-volunteer" } };
    s.zones.discard.push(card); s.cardCount++;
    initializeCampaignMembers(s);
    ctx.emit("recruited", { cardId: card.id, name: card.name, objectiveId: main.id });
  },
  "campaign-fact"(ctx, e) {
    ctx.state.campaign.facts[e.key] = true;
    ctx.emit("campaign-fact", { key: e.key });
  },
  "campaign-xp"(ctx, e) {
    const effects = [];
    for (const id of e.cardIds) {
      const c = findCard(ctx.state, id)?.card;
      if (!c || c.type !== "minion" || c.hp <= 0 || c.rarity === "or") continue;
      c.xp += e.bonusCardIds?.includes(id) ? 2 : 1;
      ctx.emit("campaign-xp", { cardId: id, xp: c.xp, amount: e.bonusCardIds?.includes(id) ? 2 : 1 });
      if (c.xp >= (c.rarity === "bronze" ? 10 : 40)) effects.push({ type: "campaign-promotion", cardId: id });
    }
    ctx.prepend(effects);
  },
  "campaign-promotion"(ctx, e) {
    const c = findCard(ctx.state, e.cardId)?.card;
    if (!c || c.hp <= 0 || c.rarity === "or") return;
    const silver = c.rarity === "bronze";
    const effect = personal(c);
    const choices = [
      ...(effect ? [{ id: "effect", label: `${effect.name} · ${effect.kind === "shield" ? "protection" : effect.kind === "heal" ? "soin personnel" : "vivres"} après une réussite : ${c.personalLevel ? 2 : 1}`, actionLabel: `${effect.name} · ${c.personalLevel ? "améliorer" : "acquérir"}` }] : []),
      { id: "primary", label: `+${silver ? 1 : 2} ${primary(c)}`, actionLabel: `+${silver ? 1 : 2} ${primary(c)}` },
      ...(!silver ? [{ id: "all", label: "+1 Guerre, Science et Travail", actionLabel: "+1 dans les trois domaines" }] : []),
    ];
    ctx.prepend([{ type: "choose", forceChoice: true, title: `Promotion ${silver ? "argent" : "or"} · ${c.name}`, options: choices.map(o => ({ ...o, cardId: c.id, effects: [{ type: "campaign-promote", cardId: c.id, choice: o.id }] })) }]);
  },
  "campaign-promote"(ctx, e) {
    const c = findCard(ctx.state, e.cardId)?.card;
    const silver = c?.rarity === "bronze";
    requireRule(c?.hp > 0 && c.rarity !== "or" && c.xp >= (silver ? 10 : 40), "Promotion indisponible.");
    requireRule(["primary", "effect", ...(!silver ? ["all"] : [])].includes(e.choice), "Promotion inconnue.");
    if (e.choice === "effect") {
      requireRule(personal(c), "Effet personnel indisponible.");
      c.personalLevel = (c.personalLevel ?? 0) + 1;
    } else for (const d of e.choice === "all" ? domains : [primary(c)]) c.domains[d] += e.choice === "all" || silver ? 1 : 2;
    c.rarity = silver ? "argent" : "or";
    c.xp = silver ? c.xp - 10 : 0;
    ctx.emit("campaign-promoted", { cardId: c.id, rarity: c.rarity, choice: e.choice });
  },
  "campaign-personal"(ctx, e) {
    const effects = [];
    for (const id of e.cardIds) {
      const c = findCard(ctx.state, id)?.card;
      if (!c?.personalLevel || c.hp <= 0) continue;
      const kind = personal(c)?.kind;
      if (kind === "supplies") effects.push({ type: "gain-supplies", amount: c.personalLevel });
      if (kind === "heal") effects.push({ type: "heal", amount: c.personalLevel, cardId: id });
      if (kind === "shield") for (let i = 0; i < c.personalLevel; i++) effects.push({ type: "shield", cardId: id });
    }
    ctx.prepend(effects);
  },
  "campaign-antagonist"(ctx) {
    const s = ctx.state;
    const antagonist = s.objectives.find(o => o.kind === "antagonist" && o.status === "active");
    const main = s.objectives.find(o => o.kind === "main" && o.status === "active");
    if (antagonist?.pressure === "doubt" && main) {
      if ((main.doubtGrowth ?? 0) >= 2) return;
      main.doubtGrowth = (main.doubtGrowth ?? 0) + 1;
      adjustInfluence(main.condition, 1);
      ctx.emit("threshold-increased", { objectiveId: main.id, amount: main.condition.amount, increase: 1, source: "doubt", sourceTitle: antagonist.title });
      return;
    }
    if (antagonist && main) ctx.prepend([{ type: "board-hit", objectiveId: main.id, target: "robust", source: antagonist.title }]);
  },
  "campaign-main"(ctx) {
    const s = ctx.state, main = s.objectives.find(o => o.kind === "main");
    main.status = "completed";
    const cardIds = main.attached.map(c => c.id);
    ctx.emit("objective-completed", { objectiveId: main.id, cardIds });
    ctx.prepend([{ type: "campaign-xp", cardIds, bonusCardIds: heroXpBonus(s, cardIds) }, { type: "campaign-personal", cardIds }, ...main.rewards.map(r => ({ ...r, objectiveId: main.id, eligibleCardIds: cardIds })), ...(s.region.id === "sarel-flight" ? [{ type: "campaign-digue-choice" }] : s.region.id === "tazir-refuge" ? [{ type: "campaign-tazir-choice", cardIds }] : RETURN_CHAPTERS.includes(s.region.id) ? [{ type: "campaign-return-choice", cardIds }] : s.region.id === "canaan-lands" ? [{ type: "campaign-lands-choice" }] : []), { type: "campaign-exit" }]);
  },
  "campaign-lands-choice"(ctx) {
    ctx.prepend([{ type: "choose", forceChoice: true, title: "Les familles de la ferme fortifiée", options: [
      { id: "discreet", label: "Préserver la discrétion des accès · seuil du principal final −2. Les habitants poursuivent la mise à l’abri par leurs relais.", effects: [{ type: "campaign-fact", key: "approche-discrete" }] },
      { id: "shelter", label: "Accompagner les familles jusqu’aux abris · 4 soins à la caravane, maximum 2 par membre.", effects: [{ type: "campaign-fact", key: "familles-abritees" }, { type: "heal-offer", remaining: 4, allocations: {}, perMemberCap: 2 }] },
    ] }]);
  },
  "campaign-return-choice"(ctx, e) {
    const s = ctx.state;
    const fact = key => ({ type: "campaign-fact", key });
    const care = { type: "heal-offer", remaining: 4, allocations: {}, perMemberCap: 2 };
    const copies = { type: "equip-offer", domain: "science", amount: 1, slots: 2, eligibleCardIds: e.cardIds };
    const meren = s.region.id === "meren-archives";
    const options = meren ? [
      { id: "witnesses", label: "Accompagner les témoins · 4 soins à la caravane, maximum 2 par membre.", effects: [fact("temoins-accompagnes"), care] },
      { id: "copies", label: "Emporter des copies utilisables · équipement Science +1 pour un survivant du principal.", effects: [fact("copies-emportees"), copies] },
      ...(s.campaign.facts["captifs-liberes"] && s.resources.supplies >= 2 ? [{ id: "artisans", label: "Les artisans libérés étayent les salles · −2 vivres, témoins accompagnés et copies emportées.", effects: [{ type: "campaign-pay-supplies", amount: 2 }, fact("archives-etayees"), fact("temoins-accompagnes"), fact("copies-emportees"), care, copies] }] : []),
    ] : [
      { id: "together", label: "Rassembler les groupes · 4 soins à la caravane, maximum 2 par membre.", effects: [fact("groupes-rassembles"), care] },
      { id: "separate", label: "Répartir les voies et les réserves · +3 vivres, dans la capacité.", effects: [fact("voies-reparties"), { type: "gain-supplies", amount: 3 }] },
    ];
    ctx.prepend([{ type: "choose", forceChoice: true, title: meren ? "Les témoins et les tablettes sont à l’abri" : "Après la traversée de Rémat", options }]);
  },
  "campaign-tazir-choice"(ctx, e) {
    const s = ctx.state;
    const wounded = e.cardIds.some(id => { const c = findCard(s, id)?.card; return c?.hp > 0 && c.hp < c.maxHp; });
    ctx.prepend([{ type: "choose", title: "Prendre la route depuis Tazir", options: [
      { id: "share-depots", label: "Partager une part des dépôts préparés pour la route · +3 vivres, dans la capacité.", effects: [{ type: "gain-supplies", amount: 3 }, { type: "campaign-fact", key: "depots-partages" }] },
      ...(s.resources.supplies >= 2 && wounded ? [{ id: "support-distributors", label: "Soutenir les distributeurs et soigner les voyageurs · −2 vivres, 4 soins aux survivants du principal, maximum 2 par membre.", effects: [{ type: "campaign-pay-supplies", amount: 2 }, { type: "campaign-fact", key: "distributeurs-soutenus" }, { type: "heal-offer", remaining: 4, allocations: {}, participantsOnly: true, eligibleCardIds: e.cardIds, perMemberCap: 2 }] }] : []),
    ] }]);
  },
  "campaign-digue-choice"(ctx) {
    const s = ctx.state;
    ctx.prepend([{ type: "choose", forceChoice: true, title: "Le dernier passage de Sarel", options: [
      { id: "break-digue", label: "Rompre la digue pour barrer la poursuite · 1 blessure au plus robuste du groupe principal ; les habitants devront réparer ce passage.",
        effects: [{ type: "campaign-digue-damage" }, { type: "campaign-fact", key: "digue-rompue" }] },
      ...(s.resources.supplies >= 2 ? [{ id: "preserve-digue", label: "Garder le passage ouvert et ravitailler les passeurs chargés du détour · −2 vivres, aucune blessure supplémentaire.",
        effects: [{ type: "campaign-pay-supplies", amount: 2 }, { type: "campaign-fact", key: "digue-preservee" }] }] : []),
    ] }]);
  },
  "campaign-pay-supplies"(ctx, e) {
    requireRule(ctx.state.resources.supplies >= e.amount, "Vivres insuffisants.");
    const before = ctx.state.resources.supplies;
    ctx.state.resources.supplies -= e.amount;
    ctx.emit("supplies", { before, after: ctx.state.resources.supplies });
  },
  "campaign-digue-damage"(ctx) {
    const o = ctx.state.objectives.find(o => o.id === "marsh-exit");
    const c = [...o.attached].filter(c => c.hp > 0).sort((a, b) => b.hp - a.hp || a.id.localeCompare(b.id))[0];
    if (c) ctx.prepend([{ type: "damage", cardId: c.id, objectiveId: o.id, amount: 1, source: "rupture de la digue", boardOnly: true }]);
  },
  "campaign-exit"(ctx) {
    const s = ctx.state;
    if (heroCard(s)?.hp === 0) { survivalEffects.defeat(ctx, { reason: "hero-dead" }); return; }
    s.campaign.totalTurns += s.turn;
    const antagonist = s.objectives.find(o => o.kind === "antagonist");
    s.campaign.facts[`${antagonist.id}-depart`] = antagonist.status === "completed" ? "neutralise" : "actif-au-depart";
    s.campaign.completed.push(s.region.id);
    if (CAMPAIGN_CONFRONTATIONS.some(c => c.id === s.region.id)) {
      requireRule(!s.campaign.confrontations.includes(s.region.id), "Cette confrontation est déjà accomplie.");
      s.campaign.confrontations.push(s.region.id);
    }
    // Freeze cohort before exhausted members recover.
    s.campaign.halt = { activity: null, eligible: allMembers(s).filter(c => c.hp > 0 && c.status !== "exhausted").map(c => c.id) };
    const cards = locations(s).flatMap(l => l.cards);
    for (const l of locations(s)) l.cards.splice(0);
    for (const c of cards) {
      if (c.type === "minion") { if (c.hp <= 0) c.hp = 1; c.status = "active"; delete c.shield; }
      else c.status = "ready";
      s.zones.deck.push(c);
    }
    expireScope(s, "turn");
    expireScope(s, "region");
    s.nextCommandBonus = 0;
    s.pendingRecoveries = [];
    s.pendingEffects = [];
    s.phase = s.region.id === CAMPAIGN_RETURN_PATH.at(-1) ? "campaign-complete" : "camp";
    ctx.emit("region-completed", { regionId: s.region.id });
  },
  "campaign-famine-discard"(ctx, e) {
    const c = findCard(ctx.state, e.cardId)?.card;
    if (c?.hp > 0) { moveCard(ctx.state, c.id, { zone: "discard" }); ctx.emit("discard", { cardId: c.id, reason: "famine" }); }
  },
  "campaign-blessing"(ctx, e) {
    requireRule(domains.includes(e.domain) && typeof e.unit === "string" && e.unit.length > 0, "Bénédiction invalide.");
    requireRule(!ctx.state.campaign.blessings.some(b => b.unit === e.unit), "Une bénédiction a déjà été obtenue pour cette unité.");
    ctx.state.campaign.blessings.push({ domain: e.domain, unit: e.unit });
    for (const c of allMembers(ctx.state)) if (c.baseDomains[e.domain] > 0) c.domains[e.domain]++;
    ctx.emit("campaign-blessing", { domain: e.domain, unit: e.unit });
  },
};

export const campaignOverrides = {
  upkeep(ctx, e) {
    const s = ctx.state;
    if (s.resources.supplies > 0) return survivalEffects.upkeep(ctx, e);
    const members = allMembers(s).filter(c => c.hp > 0 && c.status !== "exhausted");
    shuffle(s, members);
    const victims = members.slice(0, Math.min(members.length, 2 ** Math.min(s.region.famineCount, 52)));
    s.region.famineCount++;
    ctx.prepend(victims.flatMap(c => [{ type: "damage", cardId: c.id, amount: 1, source: "famine" }, { type: "campaign-famine-discard", cardId: c.id }]));
    ctx.emit("famine", { count: victims.length });
  },
  "apply-damage"(ctx, e) {
    if (offerHeroDamage(ctx, e)) return;
    cardEffects["apply-damage"](ctx, e);
    const c = findCard(ctx.state, e.cardId)?.card;
    // Interception may change the actual victim id in apply-damage.
    if (c?.hp === 0) {
      c.xp = 0;
      if (c.id === heroCard(ctx.state)?.id) survivalEffects.defeat(ctx, { reason: "hero-dead" });
    }
  },
  "local-threat"(ctx, e) {
    const o = ctx.state.objectives.find(o => o.id === e.objectiveId && o.status === "active");
    if (o?.heroWard && !(e.effects[0]?.from && (o.occupiedTurns ?? 0) < e.effects[0].from)) {
      o.heroWard--; ctx.emit("local-threat-averted", { objectiveId: o.id }); return;
    }
    turnEffects["local-threat"](ctx, e);
  },
  complete(ctx, e) {
    const o = ctx.state.objectives.find(o => o.id === e.objectiveId);
    if (!o || o.status !== "active") return;
    const cardIds = o.attached.filter(c => c.hp > 0).map(c => c.id);
    const bonusCardIds = heroXpBonus(ctx.state, cardIds);
    o.status = "completed";
    ctx.emit("objective-completed", { objectiveId: o.id, cardIds });
    for (const c of [...o.attached]) { moveCard(ctx.state, c.id, { zone: "discard" }); ctx.emit("discard", { cardId: c.id, objectiveId: o.id }); }
    ctx.prepend([{ type: "campaign-xp", cardIds, bonusCardIds }, { type: "campaign-personal", cardIds }, ...o.rewards.map(r => ({ ...r, objectiveId: o.id, eligibleCardIds: cardIds })), { type: "replace", objectiveId: o.id }]);
  },
  replace(ctx, e) {
    if (ctx.state.objectives.find(o => o.id === e.objectiveId)?.kind === "antagonist") return;
    turnEffects.replace(ctx, e);
  },
  "finish-objectives"(ctx) {
    const main = ctx.state.objectives.find(o => o.kind === "main");
    if (main && ctx.evaluate(main)) { ctx.state.pendingEffects = []; ctx.prepend([{ type: "campaign-main" }]); return; }
    turnEffects["finish-objectives"](ctx);
    // Antagonist acts after principal/local effects but before upkeep.
    const queue = ctx.state.pendingEffects;
    const upkeep = queue.findIndex(e => e.type === "upkeep");
    if (upkeep >= 0) queue.splice(upkeep, 0, { type: "campaign-antagonist" });
  },
};

export const campaignRewardOverrides = {
  "equip-offer"(ctx, e) {
    const options = allMembers(ctx.state).filter(c => c.hp > 0 && e.eligibleCardIds?.includes(c.id)).flatMap(c => {
      const slots = c.equipments.length < 2 ? [c.equipments.length] : [0, 1];
      return slots.map(slot => ({ id: `${c.id}:${slot}`, cardId: c.id, equipment: { domain: e.domain, amount: e.amount },
        label: `${c.name} · +${e.amount} ${e.domain}${c.equipments[slot] ? ` · remplace +${c.equipments[slot].amount} ${c.equipments[slot].domain}` : " · emplacement libre"}`,
        actionLabel: c.equipments[slot] ? `Remplacer l’objet ${slot + 1}` : `Équiper l’emplacement ${slot + 1}`,
        effects: [{ ...e, type: "equip", cardId: c.id, slot }] }));
    });
    if (options.length) ctx.prepend([{ type: "choose", forceChoice: true, optional: true, title: "Deux équipements au maximum · choisir le porteur et l’emplacement", options }]);
  },
  equip(ctx, e) {
    const c = findCard(ctx.state, e.cardId)?.card;
    requireRule(c?.hp > 0 && e.eligibleCardIds?.includes(c.id) && Number.isInteger(e.slot) && e.slot >= 0 && e.slot <= Math.min(1, c.equipments.length) && domains.includes(e.domain) && Number.isInteger(e.amount) && e.amount > 0, "Équipement indisponible.");
    c.equipments[e.slot] = { domain: e.domain, amount: e.amount };
    // Legacy field is a presentation alias only; calculations use both modifiers.
    c.equipment = c.equipments[0];
    ctx.state.modifiers = ctx.state.modifiers.filter(m => !(m.source === "equipment" && m.cardId === c.id));
    for (const [slot, item] of c.equipments.entries()) ctx.state.modifiers.push({ id: `equipment-${c.id}-${slot}`, source: "equipment", cardId: c.id, ...item, duration: "run" });
    ctx.emit("equipped", { cardId: c.id, ...c.equipments[e.slot], slot: e.slot });
  },
};

export const campaignCommands = {
  CAMP_ACTIVITY: { phases: ["camp"], execute(ctx, c) {
    const halt = ctx.state.campaign.halt;
    requireRule(!halt.activity && ["forage", "heal", "train"].includes(c.activity), "Une seule activité de halte est possible.");
    halt.activity = c.activity;
    ctx.emit("campaign-halt", { activity: c.activity });
    ctx.prepend(c.activity === "forage" ? [{ type: "gain-supplies", amount: 3 }] : c.activity === "train" ? [{ type: "campaign-xp", cardIds: halt.eligible }] : [{ type: "heal-offer", remaining: 4, allocations: {}, perMemberCap: 2 }]);
  } },
  LEAVE_CAMP: { phases: ["camp"], execute(ctx) {
    requireRule(ctx.state.campaign.halt.activity, "Choisissez une activité de halte.");
    const s = ctx.state;
    const fixed = CAMPAIGN_CHAPTERS.indexOf(s.region.id);
    if (fixed >= 0 && fixed < CAMPAIGN_CHAPTERS.length - 1) enterCampaignChapter(ctx, fixed + 1);
    else if (s.campaign.confrontations.length === CAMPAIGN_CONFRONTATIONS.length) {
      const next = CAMPAIGN_RETURN_PATH[CAMPAIGN_RETURN_PATH.indexOf(s.region.id) + 1];
      requireRule(next, "Aucun chapitre suivant disponible.");
      enterCampaignChapter(ctx, next);
    }
    else { s.phase = "confrontation-choice"; ctx.emit("confrontations-opened"); }
  } },
  CHOOSE_CONFRONTATION: { phases: ["confrontation-choice"], execute(ctx, c) {
    const s = ctx.state;
    requireRule(CAMPAIGN_CONFRONTATIONS.some(o => o.id === c.chapterId) && s.campaign.completed.includes("tazir-refuge") && !s.campaign.confrontations.includes(c.chapterId), "Cette confrontation n’est pas accessible.");
    enterCampaignChapter(ctx, c.chapterId);
  } },
  SKIP_REWARD: { phases: ["awaiting-choice"], execute(ctx, c) {
    const d = ctx.state.decision;
    requireRule(d?.id === c.decisionId && d.canSkip, "Ce choix ne peut pas être refusé.");
    ctx.state.phase = d.resumePhase;
    ctx.state.decision = null;
    ctx.emit("decision-skipped", { decisionId: d.id });
  } },
};
