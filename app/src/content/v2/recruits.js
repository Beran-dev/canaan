// Regional recruits are definitions, not cards owned by the caravan until selected.
const member = (id, name, values, hp, portrait, talent) =>
  Object.freeze({
    id,
    name,
    type: "minion",
    domains: Object.freeze(
      Object.fromEntries(
        ["guerre", "science", "travail"].map((d, i) => [d, values[i]]),
      ),
    ),
    hp,
    portrait,
    ...(talent ? { talent } : {}),
  });
export const RECRUIT_POOLS = Object.freeze({
  "salt-region": Object.freeze([
    member("salt-porter", "Porteur des salines", [0, 1, 2], 3, 5, "forager"),
    member("salt-scout", "Éclaireuse du sel", [2, 1, 0], 2, 3),
  ]),
  marsh: Object.freeze([
    member("marsh-guide", "Guide des roseaux", [0, 3, 1], 2, 1, "archivist"),
    member("marsh-builder", "Charpentière des digues", [1, 0, 3], 3, 2),
  ]),
  pass: Object.freeze([
    member("pass-guard", "Veilleur du col", [3, 0, 1], 3, 0, "guardian"),
    member("pass-roper", "Cordière des falaises", [1, 1, 2], 3, 5),
  ]),
  oasis: Object.freeze([
    member("oasis-guide", "Guide des dunes", [1, 3, 0], 2, 1),
    member("oasis-water", "Porteuse d’eau", [0, 1, 3], 3, 3, "forager"),
  ]),
  ruins: Object.freeze([
    member("ruins-scribe", "Scribe des ruines", [0, 3, 1], 2, 4),
    member("ruins-mason", "Maçon des vestiges", [1, 0, 3], 4, 2),
  ]),
  highlands: Object.freeze([
    member("heights-climber", "Grimpeuse des crêtes", [2, 0, 2], 3, 3),
    member("heights-watcher", "Observateur des sommets", [1, 3, 0], 2, 1),
  ]),
  canaan: Object.freeze([
    member("canaan-guard", "Garde des portes", [3, 1, 0], 3, 0),
    member("canaan-builder", "Bâtisseuse de Canaan", [0, 1, 3], 3, 2),
  ]),
});
const TACTICAL_RECRUITS = {
  "salt-region": member("pathfinder", "Éclaireuse des pistes", [1, 2, 0], 2, 3, "pathfinder"),
  pass: member("field-medic", "Porteur des blessés", [0, 0, 2], 3, 5, "field-medic"),
  oasis: member("cantor", "Chanteuse des veillées", [0, 2, 0], 2, 1, "cantor"),
  ruins: member("foreman", "Contremaîtresse", [1, 0, 2], 3, 2, "foreman"),
};
export const recruitPool = (id, tactical = false) => [
  ...(RECRUIT_POOLS[id] ?? RECRUIT_POOLS["salt-region"]),
  ...(tactical && TACTICAL_RECRUITS[id] ? [TACTICAL_RECRUITS[id]] : []),
];
export const recruitDefinition = (id) =>
  [...Object.values(RECRUIT_POOLS).flat(), ...Object.values(TACTICAL_RECRUITS)]
    .find((c) => c.id === id);
