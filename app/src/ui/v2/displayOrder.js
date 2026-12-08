// Display only: a copy in a random order, so a pile can be looked through without
// revealing its draw order. Never used by the rules (they keep their seeded random).
export function shuffledForDisplay(cards, random = Math.random) {
  const copy = [...cards];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
