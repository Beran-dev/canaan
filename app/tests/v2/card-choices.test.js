import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { rewardEffects } from "../../src/domain/v2/region/rewards.js";
import { talentEffects } from "../../src/domain/v2/region/talents.js";
import { choiceCard, hasCardChoices } from "../../src/ui/v2/CardChoices.js";

function fixture() {
  const state = createRegionEngine().createRun({ seed: 42 });
  let queued = [];
  return {
    state,
    ctx: { state, prepend: (effects) => queued.push(...effects) },
    getDecision: () => queued.find((e) => e.type === "choose"),
  };
}
test("scouting represents both powers and members as cards, including old decision metadata", () => {
  const f = fixture();
  f.state.zones.deck.sort(
    (a, b) => (a.type === "power" ? -1 : 1) - (b.type === "power" ? -1 : 1),
  );
  rewardEffects.scout(f.ctx, { count: 2 });
  const d = f.getDecision();
  assert(d.options.every((o) => o.cardId && o.actionLabel));
  assert(d.options.every((o) => choiceCard(f.state, o).type === "power"));
  assert(hasCardChoices(f.state, d));
  assert.equal(
    choiceCard(f.state, { id: d.options[0].id }).id,
    d.options[0].id,
  );
});
test("healing and protection identify the target cards while keeping the skip action separate", () => {
  const f = fixture(),
    card = f.state.zones.hand.find((c) => c.type === "minion");
  card.hp = 1;
  rewardEffects["heal-offer"](f.ctx, { remaining: 2, allocations: {} });
  const d = f.getDecision();
  assert(hasCardChoices(f.state, d));
  assert(
    d.options
      .filter((o) => o.id !== "skip")
      .every((o) => choiceCard(f.state, o)?.hp < choiceCard(f.state, o)?.maxHp),
  );
  assert.equal(
    choiceCard(
      f.state,
      d.options.find((o) => o.id === "skip"),
    ),
    undefined,
  );
  const shield = fixture();
  rewardEffects["shield-offer"](shield.ctx);
  assert(shield.getDecision().options.every((o) => o.cardId && o.actionLabel));
});
test("victory recall exposes the surviving participants as cards", () => {
  const f = fixture(),
    members = f.state.zones.hand.filter((c) => c.type === "minion");
  f.state.zones.discard.push(...members);
  f.state.zones.hand = f.state.zones.hand.filter((c) => c.type !== "minion");
  talentEffects["victory-recall"](f.ctx, {
    sourceEvent: { cardIds: members.map((c) => c.id) },
  });
  assert(
    f.getDecision().options.every((o) => o.cardId && choiceCard(f.state, o)),
  );
  assert.equal(
    hasCardChoices(f.state, { options: [{ id: "skip", label: "Terminer" }] }),
    false,
  );
});
