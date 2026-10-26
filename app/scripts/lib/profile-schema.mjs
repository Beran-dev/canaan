import { PLAYER_PROFILES, PROFILE_VERSION } from "./player-profiles.mjs";
export function upgradeProfiles(input) {
  const data = structuredClone(input);
  if (data.protocol.profileVersion === PROFILE_VERSION) return data;
  if (data.protocol.profileVersion !== undefined)
    throw Error("Unsupported profile version");
  for (const cell of data.cells) {
    const old = cell.selected;
    if (!old.good || old.excellent || old.mediocre)
      throw Error("Ambiguous legacy profiles");
    cell.selected = {
      perfect: old.perfect,
      excellent: old.good,
      ...(old.medium ? { mediocre: old.medium } : {}),
      random: old.random,
    };
    if (cell.selected.mediocre) {
      const r = cell.selected.mediocre;
      r.style = "mediocre";
      r.stats.advisedActions = r.stats.mediumGood ?? 0;
      r.stats.randomActions = r.stats.mediumRandom ?? 0;
      delete r.stats.mediumGood;
      delete r.stats.mediumRandom;
    }
  }
  data.protocol = {
    ...data.protocol,
    profileVersion: PROFILE_VERSION,
    profiles: Object.keys(PLAYER_PROFILES),
    definitions: PLAYER_PROFILES,
    migration:
      "Legacy good -> excellent; legacy medium (1/2) -> mediocre. Commands unchanged.",
  };
  delete data.protocol.medium;
  return data;
}
