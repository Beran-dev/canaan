// Three player profiles, each with its own voyage and its own campaign.
// Profile 1 keeps the historical keys, so saves made before profiles existed stay
// where they were (no conversion); profiles 2 and 3 add a suffix.
import { JourneySession } from "../../application/v2/JourneySession.js";
import { CampaignSession } from "../../application/v2/CampaignSession.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { JOURNEY_STAGES } from "../../content/v2/journey.js";
import { CAMPAIGN_REGIONS, campaignPlayableCount } from "../../content/v2/campaign.js";
import { regionName } from "./names.js";

export const PROFILES = [1, 2, 3];
const BASE = { journey: "canaan.v2.journey-save", campaign: "canaan.v2.campaign-save" };

/** Validated profile number (1 when missing or unknown). */
export function profileNumber(value) {
  const n = Number(value);
  return PROFILES.includes(n) ? n : 1;
}
/** Storage key of a profile's save for a mode ("journey" or "campaign"). */
export function saveKey(profile, mode) {
  const n = profileNumber(profile);
  return n === 1 ? BASE[mode] : `${BASE[mode]}.p${n}`;
}

const JOURNEY_LIVE = ["playing", "awaiting-choice", "camp", "route-choice"];
const PHASES = {
  playing: null, "awaiting-choice": "Choix en attente", camp: "Halte", "route-choice": "Choix de route",
  "confrontation-choice": "Destination à choisir", lost: "Chapitre à réessayer", "campaign-complete": "Campagne terminée", won: "Voyage terminé",
};

/**
 * What a profile holds for a mode, read from storage.
 * @returns {{ status: "empty"|"save"|"finished"|"unreadable", text: string }}
 */
export function describeSave(profile, mode, storage = globalThis.localStorage) {
  let text;
  try { text = storage.getItem(saveKey(profile, mode)); } catch { return { status: "unreadable", text: "Sauvegarde inaccessible." }; }
  if (!text) return { status: "empty", text: "" };
  try {
    const save = JSON.parse(text);
    if (mode === "campaign") {
      const state = new CampaignSession().restore(save);
      const phase = state.phase === "playing" ? `Tour ${state.turn}` : PHASES[state.phase] ?? "En cours";
      const chapter = CAMPAIGN_REGIONS[state.region.id]?.name ?? regionName(state.region);
      return {
        status: state.phase === "campaign-complete" ? "finished" : "save",
        text: `${chapter} · ${phase} · ${state.campaign.completed.length}/${campaignPlayableCount()} chapitres`,
      };
    }
    const state = new JourneySession().restore(save);
    const where = state.phase === "playing" ? `Tour ${state.turn}` : PHASES[state.phase] ?? "En cours";
    return {
      status: JOURNEY_LIVE.includes(state.phase) ? "save" : "finished",
      text: `${getCaravan(state.banner).name} · ${DIFFICULTIES[save.options?.difficulty ?? "normal"].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${where}`,
    };
  } catch {
    return { status: "unreadable", text: "Sauvegarde d’une autre version : conservée, mais non reprise." };
  }
}

/** Removes a profile's two saves (archives of older rule versions are kept). */
export function clearProfile(profile, storage = globalThis.localStorage) {
  for (const mode of Object.keys(BASE)) {
    try { storage.removeItem(saveKey(profile, mode)); } catch { /* nothing to remove */ }
  }
}
