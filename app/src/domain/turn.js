import { complete, pressure, progress } from "./objectives.js";
import { secondaryObjective } from "../content/objectives.js";
import { draw, allCards, discardAttached } from "./deck.js";
import { advanceLevel } from "./levels.js";
import { random } from "./random.js";
import { emit } from "./events.js";
export function finishTurn(state, events) {
  const main = state.objectives[0];
  if (
    state.completedSecondaryCount >= main.requiredSecondaryCount &&
    complete(main)
  ) {
    advanceLevel(state, events);
    return;
  }
  for (const id of state.pendingTurn.pressureIds) {
    const o = state.objectives.find((o) => o.id === id);
    if (!o.attached.length || complete(o) || !o.effect) continue;
    if (o.effect.type === "wound-random") {
      const target = o.attached[Math.floor(random(state) * o.attached.length)],
        before = target.hp;
      target.hp = Math.max(0, target.hp - o.effect.amount);
      emit(
        state,
        events,
        "damage",
        target.name + " perd " + o.effect.amount + " PV.",
        {
          objectiveId: o.id,
          cardId: target.id,
          name: target.name,
          portrait: target.portrait,
          amount: o.effect.amount,
          before,
          after: target.hp,
        },
      );
      if (!target.hp) {
        o.attached.splice(o.attached.indexOf(target), 1);
        target.status = "exhausted";
        state.exhausted.push(target);
        emit(state, events, "exhausted", target.name + " est épuisé.", {
          objectiveId: o.id,
          cardId: target.id,
          fromZone: o.id,
          toZone: "exhausted",
        });
      }
    } else
      emit(
        state,
        events,
        "pressure",
        o.title + " : pression +" + o.effect.amount + " active.",
        {
          objectiveId: o.id,
          targetObjectiveId: "main",
          amount: o.effect.amount,
        },
      );
  }
  const before = main.condition.threshold;
  pressure(state, state.pendingTurn.pressureIds);
  if (before !== main.condition.threshold)
    emit(
      state,
      events,
      "pressure-change",
      "Seuil principal : " + before + " → " + main.condition.threshold + ".",
      {
        objectiveId: "main",
        before,
        after: main.condition.threshold,
        base: main.baseThreshold,
      },
    );
  state.pendingTurn = null;
  if (
    !allCards(state).some(
      (c) => c.type === "minion" && c.hp > 0 && c.status !== "exhausted",
    )
  ) {
    state.phase = "lost";
    emit(
      state,
      events,
      "defeat",
      "Aucun membre de la caravane ne peut poursuivre.",
    );
    return;
  }
  state.turn++;
  state.phase = "playing";
  draw(state, Math.max(0, 5 - state.hand.length), events);
  emit(
    state,
    events,
    "turn",
    "Tour " + state.turn + " : préparez la suite du voyage.",
    { turn: state.turn },
  );
}
export function endTurn(state, events) {
  const active = state.objectives.slice(1),
    resolved = active.filter(complete);
  state.pendingTurn = {
    pressureIds: active.filter((o) => !resolved.includes(o)).map((o) => o.id),
  };
  state.rewards = [];
  const previousCount = state.completedSecondaryCount;
  for (const objective of resolved) {
    state.completedSecondaryCount++;
    objective.resolvedValue = progress(objective);
    objective.status = "completed";
    state.rewards.push({ title: objective.title, objectiveId: objective.id });
    emit(
      state,
      events,
      "secondary",
      objective.title + " : objectif accompli.",
      { objectiveId: objective.id, title: objective.title },
    );
    discardAttached(state, objective, events);
    const index = state.objectives.indexOf(objective);
    state.objectives[index] = secondaryObjective(
      state.level,
      index - 1,
      state.secondaryGeneration++,
    );
    emit(
      state,
      events,
      "replace",
      "Nouveau lieu : " + state.objectives[index].title + ".",
      { objectiveId: objective.id, title: state.objectives[index].title },
    );
  }
  const quota = state.objectives[0].requiredSecondaryCount;
  if (previousCount < quota && state.completedSecondaryCount >= quota)
    emit(state, events, "unlock", "Le principal est débloqué.", {
      objectiveId: "main",
    });
  if (state.rewards.length) state.phase = "rewards";
  else finishTurn(state, events);
}
export function chooseReward(state, choice, events) {
  if (!["draw", "reduce-main"].includes(choice))
    throw new Error("Récompense inconnue.");
  const reward = state.rewards[0];
  if (choice === "draw") {
    emit(state, events, "reward", "Récompense : une carte.", {
      choice,
      sourceObjectiveId: reward.objectiveId,
    });
    draw(state, 1, events);
  } else {
    const main = state.objectives[0],
      before = main.condition.threshold;
    main.baseThreshold = Math.max(0, main.baseThreshold - 1);
    main.condition.threshold = Math.max(0, main.condition.threshold - 1);
    emit(state, events, "reward", "Récompense : seuil principal réduit de 1.", {
      choice,
      objectiveId: "main",
      before,
      after: main.condition.threshold,
      amount: before - main.condition.threshold,
      sourceObjectiveId: reward.objectiveId,
    });
  }
  state.rewards.shift();
  if (!state.rewards.length) finishTurn(state, events);
}
