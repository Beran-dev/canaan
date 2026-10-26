import { TACTICAL_POWERS } from "./expedition-diversity.js";
const power = (id, name, type) =>
  Object.freeze({
    id,
    name,
    type: "power",
    commandCost: 1,
    exhaustOnUse: true,
    effects: Object.freeze([Object.freeze({ type, amount: 1 })]),
  });
export const SUPPORT_POWERS = Object.freeze([
  power("traveler-balm", "Baume des voyageurs", "heal-objective"),
  power("watchfire", "Feu de veille", "shield-objective"),
  ...TACTICAL_POWERS,
]);
export const supportPower = (id) => SUPPORT_POWERS.find((c) => c.id === id);
