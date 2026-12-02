import { RegionSaveStore } from "./RegionSaveStore.js";

/** Separate slot; inherits preservation of incompatible data before replacement. */
export class CampaignSaveStore extends RegionSaveStore {
  constructor(storage = () => globalThis.localStorage) {
    super(storage, "canaan.v2.campaign-save");
  }

  write(save) {
    if (save?.format !== "canaan-campaign" || save.version !== 1 ||
        typeof save.rulesetId !== "string" || !save.rulesetId.startsWith("campaign.") || !Array.isArray(save.commands)) return false;
    return super.write(save);
  }
}
