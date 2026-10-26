import { ILLUSTRATIONS, CARD_ART_NAMES } from './illustration-manifest.js';
import { portraitStyle } from './assets.js';

const root = new URL('../../public/assets/illustrations/', import.meta.url);
export function illustrationUrl(key) {
  return ILLUSTRATIONS[key] ? new URL(ILLUSTRATIONS[key], root).href : null;
}
export function illustrationStyle(key) {
  const url = illustrationUrl(key);
  return url ? `background-image:url(${url});background-size:cover;background-position:center;` : '';
}
export function cardIllustrationKey(card) {
  const key = `card-${card.definitionId ?? card.id}`;
  return ILLUSTRATIONS[key] ? key : CARD_ART_NAMES[card.name];
}
export function cardArtStyle(card) {
  return illustrationStyle(cardIllustrationKey(card)) || portraitStyle(card.portrait);
}
export function objectiveIllustrationKey(regionId, objective) {
  return `objective-${regionId}-${objective.id}`;
}
