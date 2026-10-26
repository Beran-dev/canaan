/** Shared caravan descriptions: selection, validation and help use one catalog. */
export const CARAVANS = Object.freeze([
  Object.freeze({
    id: "builders",
    name: "Bâtisseurs",
    domain: "travail",
    motto: "Bâtir pour durer.",
    description:
      "Faites des ouvrages une source de ravitaillement pour votre voyage.",
    bonus:
      "Le premier objectif Travail accompli dans la région rapporte 1 vivre supplémentaire.",
  }),
  Object.freeze({
    id: "watchers",
    name: "Veilleurs",
    domain: "science",
    motto: "Comprendre pour protéger.",
    description:
      "Protégez vos membres pendant les expéditions scientifiques qui se prolongent.",
    bonus: "Chaque tour, prévenez une blessure sur un objectif Science.",
  }),
  Object.freeze({
    id: "conquerors",
    name: "Conquérants",
    domain: "guerre",
    motto: "Vaincre pour avancer.",
    description:
      "Concentrez vos forces, remportez le combat et repartez sans attendre.",
    bonus:
      "Après votre premier objectif Guerre accompli dans la région, reprenez en main un de ses membres survivants.",
  }),
]);
export function getCaravan(id) {
  return CARAVANS.find((c) => c.id === id);
}
