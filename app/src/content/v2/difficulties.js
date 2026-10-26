export const DIFFICULTIES = Object.freeze({
  normal: Object.freeze({
    label: "Facile",
    healing: 4,
    supplies: 3,
    recoveredHp: 1,
  }),
  hard: Object.freeze({
    label: "Normal",
    healing: 2,
    supplies: 1,
    recoveredHp: 1,
  }),
  extreme: Object.freeze({
    label: "Difficile",
    healing: 0,
    supplies: 0,
    recoveredHp: 1,
  }),
});
export function difficultyCamp(id = "normal") {
  const value = DIFFICULTIES[id];
  if (!value) throw Error("Difficulté inconnue.");
  const { label, ...camp } = value;
  return camp;
}
