import {
  CAMP,
  JOURNEY_REGIONS,
  routeNode,
} from "../../../content/v2/journey.js";
import { requireRule } from "../errors.js";
import { findCard, locations } from "../zones.js";
import { expireScope } from "../modifiers.js";
import { shuffle } from "../../random.js";

export function createJourneyEffects(camp = CAMP) {
  return {
    "journey-exit"(ctx) {
      const s = ctx.state;
      s.journey.totalTurns += s.turn;
      if (!routeNode(s.region.id).next.length) {
        s.phase = "won";
        ctx.emit("voyage-completed");
        return;
      }
      // End of region releases assignments, but burned cards never rejoin the caravan.
      const cards = locations(s).flatMap((l) => l.cards);
      s.zones.deck = [];
      s.zones.hand = [];
      s.zones.discard = [];
      s.zones.exhausted = [];
      for (const o of s.objectives) o.attached = [];
      for (const c of cards) {
        if (c.type === "minion") {
          if (c.hp <= 0) c.hp = camp.recoveredHp;
          c.status = "active";
          delete c.shield;
        } else c.status = "ready";
        s.zones.deck.push(c);
      }
      expireScope(s, "turn");
      expireScope(s, "region");
      s.nextCommandBonus = 0;
      s.pendingRecoveries = [];
      s.journey.healingRemaining = camp.healing;
      s.phase = "camp";
      ctx.prepend([{ type: "gain-supplies", amount: camp.supplies }]);
      ctx.emit("camp-entered");
    },
  };
}
export const journeyEffects = createJourneyEffects();
export const journeyRules = [
  {
    id: "journey-exit",
    on: "region-completed",
    effects: [{ type: "journey-exit" }],
  },
];
export const journeyCommands = {
  CAMP_HEAL: {
    phases: ["camp"],
    execute(ctx, c) {
      const card = findCard(ctx.state, c.cardId)?.card;
      requireRule(
        ctx.state.journey.healingRemaining > 0 &&
          card?.type === "minion" &&
          card.hp > 0 &&
          card.hp < card.maxHp,
        "Ce soin n’est pas disponible.",
      );
      ctx.state.journey.healingRemaining--;
      ctx.prepend([{ type: "heal", cardId: card.id, amount: 1 }]);
    },
  },
  LEAVE_CAMP: {
    phases: ["camp"],
    execute(ctx) {
      ctx.state.phase = "route-choice";
      ctx.emit("route-opened");
    },
  },
  CHOOSE_ROUTE: {
    phases: ["route-choice"],
    execute(ctx, c) {
      const s = ctx.state;
      requireRule(
        routeNode(s.region.id).next.includes(c.regionId),
        "Cette destination n’est pas accessible.",
      );
      const destination = structuredClone(JOURNEY_REGIONS[c.regionId]);
      s.journey.path.push(destination.id);
      s.journey.healingRemaining = 0;
      s.region = {
        id: destination.id,
        name: destination.name,
        index: s.region.index + 1,
        famineCount: 0,
        preparations: [],
        remaining: destination.encounters.slice(4),
        pressure: destination.pressure,
        pressureFired: [],
      };
      s.objectives = [
        destination.main,
        ...destination.encounters.slice(0, 4),
      ].map((o) => ({ ...o, attached: [], status: "active", bornTurn: 0 }));
      s.turn = 1;
      s.phase = "playing";
      s.resources.command = s.config.commandPerTurn;
      shuffle(s, s.zones.deck);
      ctx.emit("region-started", {
        regionId: destination.id,
        regionName: destination.name,
      });
      ctx.prepend([{ type: "draw", count: s.config.handSize }]);
    },
  },
};
