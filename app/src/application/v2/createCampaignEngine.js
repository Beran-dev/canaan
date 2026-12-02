import { createEngine } from "../../domain/v2/engine.js";
import { requireRule } from "../../domain/v2/errors.js";
import { encounterConditions, encounterEffects, readyObjectives } from "../../domain/v2/region/encounters.js";
import { rewardEffects } from "../../domain/v2/region/rewards.js";
import { talentEffects, regionRules } from "../../domain/v2/region/talents.js";
import { objectiveDangerEffects, objectiveDangerRules } from "../../domain/v2/region/objective-dangers.js";
import { campaignEffects, campaignOverrides, campaignRewardOverrides, campaignCommands, initializeCampaignMembers } from "../../domain/v2/campaign.js";
import { campaignContent, CAMPAIGN_RULESET, CAMPAIGN_DIFFICULTIES, CAMPAIGN_REGIONS } from "../../content/v2/campaign.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { initializeHero, heroEffects, heroCommands } from "../../domain/v2/heroes.js";

export function createCampaignEngine({ captureSnapshots = true } = {}) {
  const engine = createEngine({
    content: campaignContent, rulesetId: CAMPAIGN_RULESET, captureSnapshots,
    extensions: {
      conditions: encounterConditions,
      effectOverrides: campaignOverrides,
      effects: { ...encounterEffects, ...rewardEffects, ...campaignRewardOverrides, ...talentEffects, ...objectiveDangerEffects, ...campaignEffects, ...heroEffects,
        "entry-danger"(ctx, e) { if (!e.heroEntryProtected) objectiveDangerEffects["entry-danger"](ctx, e); },
        "guard-damage"(ctx, e) { if (e.sourceEvent.source !== "effort d’Hador") talentEffects["guard-damage"](ctx, e); },
      },
      commands: { ...campaignCommands, ...heroCommands },
      rules: [
        { id: "campaign-occupancy", on: "objectives-preparing", effects: [{ type: "update-objectives" }] },
        { id: "hero-assigned", on: "assigned", effects: [{ type: "hero-assigned" }] },
        ...regionRules, ...objectiveDangerRules,
      ],
    },
  });
  const checkpoint = s => {
    const copy = structuredClone(s);
    delete copy.campaign.checkpoint;
    s.campaign.checkpoint = copy;
  };
  const campaignEngine = {
    ...engine,
    getReadyObjectives: state => readyObjectives(state, engine.evaluate),
    createRun(options = {}) {
      const difficulty = options.difficulty ?? "normal";
      const setting = CAMPAIGN_DIFFICULTIES[difficulty];
      requireRule(setting, "Difficulté de campagne inconnue.");
      const banner = options.banner ?? "builders";
      requireRule(getCaravan(banner), "Bannière inconnue.");
      const s = engine.createRun({ seed: options.seed ?? 1, config: { suppliesStart: setting.suppliesStart } });
      s.banner = banner;
      s.region.name = CAMPAIGN_REGIONS["canaan-siege"].name;
      s.objectives[0].condition.amount += setting.threshold;
      s.objectives[0].threat = { type: "main-danger" };
      s.objectives.splice(1, 0, { ...structuredClone(CAMPAIGN_REGIONS["canaan-siege"].antagonist), attached: [], status: "active", bornTurn: 0 });
      s.campaign = { chapter: 0, path: ["canaan-siege"], completed: [], confrontations: [], difficulty, totalTurns: 0, heroes: { status: "deferred", cardIds: [] }, facts: {}, blessings: [], attempts: [], halt: null };
      initializeCampaignMembers(s);
      initializeHero(s, options.heroId ?? "maira");
      checkpoint(s);
      return s;
    },
    dispatch(previous, command) {
      if (command?.type === "RETRY_CHAPTER") {
        if (previous.rulesetId !== CAMPAIGN_RULESET || previous.phase !== "lost" || !previous.campaign?.checkpoint)
          return { state: previous, events: [], error: "Le réessai est réservé à un chapitre échoué." };
        const state = structuredClone(previous.campaign.checkpoint);
        state.campaign.attempts = [...previous.campaign.attempts, { chapter: previous.region.id, reason: previous.defeatReason, turns: previous.turn }];
        checkpoint(state);
        return { state, events: [{ type: "campaign-retried", ...(captureSnapshots ? { snapshot: structuredClone(state) } : {}) }], error: null };
      }
      const result = engine.dispatch(previous, command);
      if (!result.error && ["LEAVE_CAMP", "CHOOSE_CONFRONTATION"].includes(command.type) && result.state.phase === "playing") checkpoint(result.state);
      return result;
    },
    replay(initial, commands) {
      let state = structuredClone(initial);
      for (const command of commands) {
        const result = campaignEngine.dispatch(state, command);
        requireRule(!result.error, `Rejeu de campagne invalide : ${result.error}`);
        state = result.state;
      }
      return state;
    },
  };
  return campaignEngine;
}
