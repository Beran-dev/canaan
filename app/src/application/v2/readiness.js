/** Compare presented snapshots, not renders: selection and inspection must stay silent. */
export function newlyReadyObjectives(before, after, evaluate) {
  if (!before) return [];
  const key = (s, o) => `${s.region.index}:${o.id}:${o.bornTurn}`;
  const ready = new Set(
    before.objectives
      .filter((o) => o.status === "active" && evaluate(before, o))
      .map((o) => key(before, o)),
  );
  return after.objectives
    .filter(
      (o) =>
        o.status === "active" &&
        evaluate(after, o) &&
        !ready.has(key(after, o)),
    )
    .map((o) => o.id);
}
