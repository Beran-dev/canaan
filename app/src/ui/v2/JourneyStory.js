import { html, escapeHtml as esc } from "../dom.js";
import { JOURNEY_PROLOGUE, regionEpilogue } from "../../content/v2/journey-stories.js";

export function JourneyStory(state) {
  const story = regionEpilogue(state);
  return story ? html(`<aside class="journey-story story-unfurl" aria-label="Récit de l’étape"><h2>${esc(story.title)}</h2><p>${esc(story.text)}</p></aside>`) : null;
}

export function PrologueScreen({onContinue,onMenu}) {
  const el=html(`<main class="journey-screen prologue-screen"><header><button class="quiet-button" data-menu>← Menu</button><span class="eyebrow">Le chemin de Canaan</span></header><section class="journey-content story-unfurl"><p class="eyebrow">Le départ</p><h1 tabindex="-1">${esc(JOURNEY_PROLOGUE.title)}</h1><p class="prologue-text">${esc(JOURNEY_PROLOGUE.text)}</p></section><footer><button class="primary-button" data-prologue-start>Prendre la route →</button></footer></main>`);
  el.querySelector('[data-prologue-start]').onclick=onContinue;
  el.querySelector('[data-menu]').onclick=onMenu;
  return el;
}
