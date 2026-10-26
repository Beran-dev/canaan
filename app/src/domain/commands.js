import { canStillProgress } from "./progression.js";
import { playPower } from "./powers.js";
import { endTurn, chooseReward } from "./turn.js";
import { emit } from "./events.js";
/** Immutable command boundary. Rejected commands return the original state. No UI or IO. */
/** @param {import("./types.js").RunState} previous @param {import("./types.js").Command} command @returns {import("./types.js").CommandResult} */
export function dispatch(previous, command) {
  const state = structuredClone(previous),
    events = [];
  try {
    if (command.type === "CHOOSE_REWARD") {
      if (state.phase !== "rewards" || !state.rewards.length)
        throw new Error("Aucune récompense en attente.");
      chooseReward(state, command.choice, events);
    } else if (command.type === "CONTINUE") {
      if (state.phase !== "between-levels")
        throw new Error("Le voyage est déjà en cours.");
      state.phase = "playing";
    } else {
      if (state.phase !== "playing")
        throw new Error("Terminez le choix en cours.");
      switch (command.type) {
        case "ASSIGN": {
          const i = state.hand.findIndex((c) => c.id === command.cardId),
            card = state.hand[i],
            objective = state.objectives.find(
              (o) => o.id === command.objectiveId,
            );
          if (
            !card ||
            card.type !== "minion" ||
            !objective ||
            objective.status !== "active"
          )
            throw new Error("Affectation impossible.");
          state.hand.splice(i, 1);
          objective.attached.push(card);
          emit(
            state,
            events,
            "assign",
            card.name + " rejoint " + objective.title + ".",
            { cardId: card.id, objectiveId: objective.id },
          );
          break;
        }
        case "PLAY_POWER":
          playPower(state, command.cardId, events);
          break;
        case "END_TURN":
          endTurn(state, events);
          break;
        default:
          throw new Error("Commande inconnue.");
      }
    }
    if (state.phase === "playing" && !canStillProgress(state)) {
      state.phase = "lost";
      state.defeatReason = "blocked";
      emit(
        state,
        events,
        "defeat",
        "La caravane est bloquée : aucune action ne permet de poursuivre.",
        { reason: "blocked" },
      );
    }
    return { state, events, error: null };
  } catch (error) {
    return { state: previous, events: [], error: error.message };
  }
}
