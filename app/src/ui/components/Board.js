import { html } from "../dom.js";
import { Objective } from "./Objective.js";
export function Board(state, options) {
  const el = html(
    '<section class="board" aria-label="Plateau et objectifs"><div class="main-slot"></div><div class="secondary-grid"></div></section>',
  );
  el.querySelector(".main-slot").append(
    Objective(state.objectives[0], state, options),
  );
  for (const o of state.objectives.slice(1))
    el.querySelector(".secondary-grid").append(Objective(o, state, options));
  return el;
}
