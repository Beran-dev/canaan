import { html } from "../dom.js";

export function HealthBar(card) {
  const maximum = Math.max(0, Math.trunc(card.maxHp));
  const current = Math.max(0, Math.min(maximum, Math.trunc(card.hp)));
  return html(`<span class="token-health segmented-health${current < maximum ? " is-wounded" : ""}" role="img" aria-label="Points de vie : ${current} sur ${maximum}"><span class="health-bar-label">PV <b>${current}/${maximum}</b></span><span class="health-bar-segments" style="--health-segments:${Math.max(1, maximum)}" aria-hidden="true">${Array.from({ length: maximum }, (_, i) => `<span class="health-segment${i < current ? " is-filled" : ""}"></span>`).join("")}</span></span>`);
}
