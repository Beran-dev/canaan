import {
  recruitPool,
  recruitDefinition,
} from "../../../content/v2/recruits.js";
import {
  SUPPORT_POWERS,
  supportPower,
} from "../../../content/v2/support-powers.js";
import { integer, requireRule } from "../errors.js";
import { allMembers, findCard } from "../zones.js";
export const rewardEffects = {
  "support-offer"(ctx, e) {
    ctx.prepend([
      {
        type: "choose",
        optional: true,
        title: "Choisir un pouvoir de soutien",
        options: (ctx.state.region.pressure ? SUPPORT_POWERS : SUPPORT_POWERS.slice(0, 2)).map((template) => ({
          id: template.id,
          label: "Recevoir " + template.name,
          cardPreview: structuredClone(template),
          actionLabel: "Recevoir · rejoint la défausse",
          effects: [
            {
              type: "gain-support",
              definitionId: template.id,
              objectiveId: e.objectiveId,
            },
          ],
        })),
      },
    ]);
  },
  "gain-support"(ctx, e) {
    const template = supportPower(e.definitionId);
    requireRule(template, "Pouvoir de soutien inconnu.");
    const card = {
      ...structuredClone(template),
      definitionId: template.id,
      id: "support-" + ctx.state.nextId++,
      status: "ready",
    };
    ctx.state.zones.discard.push(card);
    ctx.state.cardCount++;
    ctx.emit("support-gained", {
      cardId: card.id,
      name: card.name,
      objectiveId: e.objectiveId,
    });
  },
  "heal-objective"(ctx, e) {
    const o = ctx.state.objectives.find(
      (o) => o.id === e.objectiveId && o.status === "active",
    );
    requireRule(
      o?.attached.some((c) => c.hp < c.maxHp),
      "Choisissez un objectif avec un membre blessé.",
    );
    integer(e.amount, "Soin", 1);
    ctx.prepend(
      o.attached
        .filter((c) => c.hp < c.maxHp)
        .map((c) => ({ type: "heal", cardId: c.id, amount: e.amount })),
    );
  },
  "shield-objective"(ctx, e) {
    const o = ctx.state.objectives.find(
      (o) => o.id === e.objectiveId && o.status === "active",
    );
    requireRule(o?.attached.length, "Choisissez un objectif occupé.");
    ctx.prepend(o.attached.map((c) => ({ type: "shield", cardId: c.id })));
  },
  "recruit-offer"(ctx, e) {
    const options = recruitPool(ctx.state.region.id, Boolean(ctx.state.region.pressure)).map((template) => ({
      id: template.id,
      label: "Recruter " + template.name,
      cardPreview: {
        ...structuredClone(template),
        id: "preview-" + template.id,
        maxHp: template.hp,
        status: "active",
      },
      actionLabel: "Recruter · rejoint la défausse",
      effects: [
        {
          type: "recruit",
          definitionId: template.id,
          objectiveId: e.objectiveId,
        },
      ],
    }));
    ctx.prepend([
      {
        type: "choose",
        optional: true,
        title: "Un membre rejoint la caravane",
        options,
      },
    ]);
  },
  recruit(ctx, e) {
    const template = recruitDefinition(e.definitionId);
    requireRule(
      template &&
        recruitPool(ctx.state.region.id, Boolean(ctx.state.region.pressure)).some((c) => c.id === e.definitionId),
      "Recrue indisponible dans cette région.",
    );
    const card = {
      ...structuredClone(template),
      definitionId: template.id,
      id: "recruit-" + ctx.state.nextId++,
      maxHp: template.hp,
      status: "active",
    };
    ctx.state.zones.discard.push(card);
    ctx.state.cardCount++;
    ctx.emit("recruited", {
      cardId: card.id,
      name: card.name,
      objectiveId: e.objectiveId,
    });
  },
  "equip-offer"(ctx, e) {
    const options = allMembers(ctx.state)
      .filter((c) => c.hp > 0 && e.eligibleCardIds?.includes(c.id) && (!e.distinct || !(ctx.state.objectives.find(o=>o.id===e.objectiveId)?.equippedParticipants ?? []).includes(c.id)))
      .map((c) => ({
        id: c.id,
        cardId: c.id,
        equipment: { domain: e.domain, amount: e.amount },
        label: `${c.name} · +${e.amount} ${e.domain}${c.equipment ? " (remplace son équipement)" : ""}`,
        effects: [
          {
            type: "equip",
            cardId: c.id,
            domain: e.domain,
            amount: e.amount,
            eligibleCardIds: e.eligibleCardIds,
            distinct: e.distinct, objectiveId: e.objectiveId,
          },
        ],
      }));
    if (options.length)
      ctx.prepend([
        {
          type: "choose",
          optional: true,
          title: "Choisir le porteur de l’équipement",
          options,
        },
      ]);
  },
  equip(ctx, e) {
    const card = findCard(ctx.state, e.cardId)?.card;
    requireRule(
      card?.type === "minion" &&
        card.hp > 0 &&
        e.eligibleCardIds?.includes(card.id),
      "Seul un survivant de cet objectif peut porter cet équipement.",
    );
    if (e.distinct) {
      const o = ctx.state.objectives.find(o=>o.id===e.objectiveId);
      o.equippedParticipants ??= [];
      requireRule(!o.equippedParticipants.includes(card.id), 'Deux porteurs distincts requis.');
      o.equippedParticipants.push(card.id);
    }
    integer(e.amount, "Équipement", 1);
    ctx.state.modifiers = ctx.state.modifiers.filter(
      (m) => !(m.cardId === card.id && m.source === "equipment"),
    );
    card.equipment = { domain: e.domain, amount: e.amount };
    ctx.state.modifiers.push({
      id: `equipment-${ctx.state.nextId++}`,
      source: "equipment",
      cardId: card.id,
      domain: e.domain,
      amount: e.amount,
      duration: "run",
    });
    ctx.emit("equipped", {
      cardId: card.id,
      domain: e.domain,
      amount: e.amount,
    });
  },
  "heal-offer"(ctx, e) {
    if (!e.remaining) return;
    const options = allMembers(ctx.state)
      .filter(
        (c) => c.hp > 0 && c.hp < c.maxHp && (e.allocations[c.id] ?? 0) < (e.perMemberCap ?? 2) && (!e.participantsOnly || e.eligibleCardIds?.includes(c.id)),
      )
      .map((c) => ({
        id: c.id,
        cardId: c.id,
        actionLabel: "Soigner +1 PV",
        label: `${c.name} · ${c.hp}/${c.maxHp} PV`,
        effects: [
          { type: "heal", cardId: c.id, amount: 1 },
          {
            ...e,
            type: "heal-offer",
            remaining: e.remaining - 1,
            allocations: {
              ...e.allocations,
              [c.id]: (e.allocations[c.id] ?? 0) + 1,
            },
          },
        ],
      }));
    if (!options.length) return;
    options.push({
      id: "skip",
      label: "Ignorer les soins restants",
      effects: [],
    });
    ctx.prepend([
      {
        type: "choose",
        optional: true,
        title: `Répartir les soins · ${e.remaining} restant(s)`,
        options,
      },
    ]);
  },
  scout(ctx, e) {
    const options = ctx.state.zones.deck.slice(0, e.count).map((c) => ({
      id: c.id,
      cardId: c.id,
      actionLabel: "Placer au-dessus de la pioche",
      label: `Placer ${c.name} au-dessus de la pioche`,
      effects: [{ type: "scout-top", cardId: c.id, count: e.count }],
    }));
    if (options.length > 1)
      ctx.prepend([
        {
          type: "choose",
          optional: true,
          title: e.title ?? "Préparer la prochaine pioche",
          options,
        },
      ]);
  },
  "scout-top"(ctx, e) {
    const i = ctx.state.zones.deck
      .slice(0, e.count)
      .findIndex((c) => c.id === e.cardId);
    requireRule(i >= 0, "Carte de repérage invalide.");
    const [card] = ctx.state.zones.deck.splice(i, 1);
    ctx.state.zones.deck.unshift(card);
    ctx.emit("scouted", { cardId: card.id });
  },
  "shield-offer"(ctx) {
    const options = allMembers(ctx.state)
      .filter((c) => c.hp > 0)
      .map((c) => ({
        id: c.id,
        cardId: c.id,
        actionLabel: "Recevoir une protection",
        label: c.name,
        effects: [{ type: "shield", cardId: c.id }],
      }));
    if (options.length)
      ctx.prepend([
        {
          type: "choose",
          optional: true,
          title: "Protéger un membre contre une blessure",
          options,
        },
      ]);
  },
  shield(ctx, e) {
    const card = findCard(ctx.state, e.cardId)?.card;
    requireRule(card?.type === "minion", "Cible invalide.");
    card.shield = (card.shield ?? 0) + 1;
    ctx.emit("shielded", { cardId: card.id });
  },
  "early-supplies"(ctx, e) {
    if (ctx.state.turn < e.beforeTurn)
      ctx.prepend([{ type: "gain-supplies", amount: e.amount }]);
  },
};
