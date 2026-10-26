import assert from "node:assert/strict";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { allMembers, locations } from "../../src/domain/v2/zones.js";
import { random } from "../../src/domain/random.js";
import {
  candidates,
  excellentPlan,
  profileAction,
} from "./player-profiles.mjs";
export function run(seed, banner, route, style) {
  assert(
    [
      "excellent",
      "good",
      "medium",
      "mediocre",
      "random",
      "balanced",
      "provisions",
      "economy",
    ].includes(style),
    "Unknown runnable profile: " + style,
  );
  const session = new JourneySession({ seed, banner }),
    rng = { rng: (seed ^ 0xa91f43) >>> 0 };
  const stats = {
    damage: 0,
    famines: 0,
    healing: 0,
    completed: 0,
    readyTurns: 0,
    idleTurns: 0,
    campHealing: 0,
    advisedActions: 0,
    randomActions: 0,
  };
  const objectives = {};
  const regions = [];
  let steps = 0;
  while (!["won", "lost"].includes(session.getState().phase) && steps < 500) {
    const s = session.getState();
    let batch;
    if (s.phase === "route-choice")
      batch = [{ type: "CHOOSE_ROUTE", regionId: route[s.region.index - 1] }];
    else if (["good", "medium", "mediocre"].includes(style)) {
      const choice = profileAction(session.engine, s, style, () => random(rng));
      stats[choice.source === "advised" ? "advisedActions" : "randomActions"]++;
      batch = [choice.command];
    } else if (style === "random") {
      const choices = candidates(s);
      assert(choices.length);
      // Uniform among the explicitly enumerated legal actions; RNG separate from the game.
      batch = [choices[Math.floor(random(rng) * choices.length)]];
    } else
      batch = excellentPlan(
        session.engine,
        s,
        style === "excellent" ? "balanced" : style,
      );
    for (const c of batch) {
      if (c.type === "END_TURN") {
        const ready = session.engine.getReadyObjectives(s);
        stats.readyTurns += !!ready.length;
        stats.idleTurns += !ready.length;
        for (const o of s.objectives.filter(
          (o) =>
            o.kind !== "main" && o.status === "active" && o.attached.length,
        )) {
          const key = s.region.id + ":" + o.id;
          const entry = (objectives[key] ??= {
            title: o.title,
            occupiedTurns: 0,
            completed: 0,
            damage: 0,
          });
          entry.occupiedTurns++;
        }
      }
      const before = session.getState(),
        r = session.send(c);
      assert.equal(
        r.error,
        null,
        JSON.stringify({ seed, banner, route, style, c }),
      );
      steps++;
      if (c.type === "CAMP_HEAL") stats.campHealing++;
      for (const e of r.events) {
        if (e.type === "damage") {
          stats.damage += e.before - e.after;
          const place = before.objectives.find((o) =>
            o.attached.some((m) => m.id === e.cardId),
          );
          if (place && place.kind !== "main") {
            const k = before.region.id + ":" + place.id;
            const q = (objectives[k] ??= {
              title: place.title,
              occupiedTurns: 0,
              completed: 0,
              damage: 0,
            });
            q.damage += e.before - e.after;
          }
        }
        if (e.type === "famine") stats.famines++;
        if (e.type === "heal") stats.healing += e.after - e.before;
        if (e.type === "objective-completed") {
          stats.completed++;
          const o = before.objectives.find((o) => o.id === e.objectiveId);
          if (o) {
            const k = before.region.id + ":" + o.id;
            const q = (objectives[k] ??= {
              title: o.title,
              occupiedTurns: 0,
              completed: 0,
              damage: 0,
            });
            q.completed++;
          }
        }
        if (e.type === "region-completed")
          regions.push({
            id: before.region.id,
            turns: before.turn,
            supplies: r.state.resources.supplies,
            hp: allMembers(r.state).reduce((n, c) => n + c.hp, 0),
          });
      }
      const cards = locations(r.state, { includeBurned: true }).flatMap(
        (l) => l.cards,
      );
      assert.equal(cards.length, r.state.cardCount);
      assert.equal(new Set(cards.map((c) => c.id)).size, r.state.cardCount);
    }
  }
  const s = session.getState(),
    save = session.exportSave();
  return {
    seed,
    banner,
    route,
    style,
    phase: s.phase,
    reason: s.defeatReason ?? null,
    region: s.region.index,
    turns:
      s.journey.totalTurns +
      (["won", "camp", "route-choice"].includes(s.phase) ? 0 : s.turn),
    burned: s.zones.burned.length,
    exhausted: s.zones.exhausted.filter((c) => c.type === "minion").length,
    hp: allMembers(s).reduce((n, c) => n + c.hp, 0),
    supplies: s.resources.supplies,
    steps,
    stats,
    objectives,
    regions,
    save,
  };
}
