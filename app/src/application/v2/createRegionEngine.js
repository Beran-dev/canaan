import { objectiveDangerEffects, objectiveDangerRules } from '../../domain/v2/region/objective-dangers.js';
import { getCaravan } from "../../content/v2/caravans.js";
import { SALT_BALANCE } from "../../content/v2/balance.js";
import { checkRegionBlockage } from "../../domain/v2/region/progression.js";
import { createEngine } from "../../domain/v2/index.js";
import { saltRegion } from "../../content/v2/salt-region.js";
import {
  encounterConditions,
  encounterEffects,
  readyObjectives,
} from "../../domain/v2/region/encounters.js";
import { rewardEffects } from "../../domain/v2/region/rewards.js";
import { talentEffects, regionRules } from "../../domain/v2/region/talents.js";
import { requireRule } from "../../domain/v2/errors.js";
import {
  journeyCommands,
  createJourneyEffects,
  journeyRules,
} from "../../domain/v2/region/journey.js";
import { CAMP, JOURNEY_RULESET, JOURNEY_REGIONS } from "../../content/v2/journey.js";
import { diversityEffects, diversityRules } from "../../domain/v2/region/diversity.js";
export function createRegionEngine({
  journey = false,
  camp = CAMP,
  captureSnapshots = true,
  protectEvaluationInputs = true,
} = {}) {
  camp = structuredClone(camp);
  requireRule(
    ["healing", "supplies", "recoveredHp"].every(
      (k) =>
        Number.isInteger(camp[k]) && camp[k] >= (k === "recoveredHp" ? 1 : 0),
    ),
    "Camp invalide.",
  );
  const suffix =
    camp.healing === CAMP.healing &&
    camp.supplies === CAMP.supplies &&
    camp.recoveredHp === CAMP.recoveredHp
      ? ""
      : ".camp-" + camp.healing + "-" + camp.supplies + "-" + camp.recoveredHp;
  const engine = createEngine({
    content: journey ? { ...saltRegion, region: JOURNEY_REGIONS["salt-region"] } : saltRegion,
    rulesetId: journey ? JOURNEY_RULESET + suffix : SALT_BALANCE.rulesetId,
    captureSnapshots,
    protectEvaluationInputs,
    extensions: {
      conditions: encounterConditions,
      effects: {
        ...encounterEffects,
        ...rewardEffects,
        ...talentEffects,
        ...(journey ? diversityEffects : {}),
        ...(journey ? objectiveDangerEffects : {}),
        ...(journey ? createJourneyEffects(camp) : {}),
        "check-region-blockage": checkRegionBlockage,
      },
      commands: {
        SKIP_REWARD: {
          phases: ["awaiting-choice"],
          execute(ctx, c) {
            const decision = ctx.state.decision;
            requireRule(
              decision?.id === c.decisionId && decision.canSkip,
              "Cette décision ne peut pas être ignorée.",
            );
            ctx.state.phase = decision.resumePhase;
            ctx.state.decision = null;
            ctx.emit("decision-skipped", { decisionId: decision.id });
          },
        },
        ...(journey ? journeyCommands : {}),
        PAY_OBJECTIVE(ctx, c) {
          const o = ctx.state.objectives.find(
            (o) => o.id === c.objectiveId && o.status === "active",
          );
          requireRule(
            o?.payment && !o.paid && ctx.state.resources.supplies >= o.payment,
            "Paiement impossible.",
          );
          ctx.state.resources.supplies -= o.payment;
          o.paid = true;
          ctx.emit("objective-paid", { objectiveId: o.id, amount: o.payment });
        },
      },
      rules: [
        {
          id: "blocked-assignment",
          on: "assigned",
          effects: [{ type: "check-region-blockage" }],
        },
        {
          id: "blocked-turn",
          on: "turn-started",
          effects: [{ type: "check-region-blockage" }],
        },
        {
          id: "occupancy",
          on: "objectives-preparing",
          effects: [{ type: "update-objectives" }],
        },
        ...regionRules,
        ...(journey ? diversityRules : []),
        ...(journey ? objectiveDangerRules : []),
        ...(journey ? journeyRules : []),
      ],
    },
  });
  return {
    ...engine,
    getReadyObjectives: (state) => readyObjectives(state, engine.evaluate),
    createRun(options = {}) {
      const { banner = "builders", ...rest } = options;
      requireRule(Boolean(getCaravan(banner)), "Bannière inconnue.");
      const s = engine.createRun({
        ...rest,
        config: { suppliesStart: SALT_BALANCE.suppliesStart, ...rest.config },
      });
      s.banner = banner;
      if (journey) {
        s.region.pressure = structuredClone(JOURNEY_REGIONS["salt-region"].pressure);
        s.region.pressureFired = [];
        s.region.name = "Plaine de sel";
        s.journey = {
          graphId: "first-road",
          path: ["salt-region"],
          totalTurns: 0,
          healingRemaining: 0,
        };
        const pathfinder = [...s.zones.deck, ...s.zones.hand].find((c) => c.id === "m8");
        if (pathfinder) pathfinder.talent = "pathfinder";
      }
      const artisan = [...s.zones.deck, ...s.zones.hand].find(
        (c) => c.talent === "artisan",
      );
      if (artisan)
        s.modifiers.push({
          id: "artisan-specialist",
          cardId: artisan.id,
          domain: "travail",
          amount: 2,
          objectiveTag: "ouvrage",
          duration: "run",
        });
      return s;
    },
  };
}
