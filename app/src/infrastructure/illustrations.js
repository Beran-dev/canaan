import { ILLUSTRATIONS, CARD_ART_NAMES } from './illustration-manifest.js';
import { HERO_ILLUSTRATIONS } from './hero-illustrations.js';
import { CAMPAIGN_ILLUSTRATIONS } from './campaign-illustrations.js';
import { portraitStyle } from './assets.js';
import { cardDefinitionId } from '../content/v2/named-content.js';

const root = new URL('../../public/assets/illustrations/', import.meta.url);
export function illustrationUrl(key) {
  const file = ILLUSTRATIONS[key] ?? HERO_ILLUSTRATIONS[key] ?? CAMPAIGN_ILLUSTRATIONS[key];
  return file ? new URL(file, root).href : null;
}
export function illustrationStyle(key) {
  const url = illustrationUrl(key);
  return url ? `background-image:url(${url});background-size:cover;background-position:center;` : '';
}
export function cardIllustrationKey(card) {
  if (card.heroId && HERO_ILLUSTRATIONS[`hero-${card.heroId}`]) return `hero-${card.heroId}`;
  const key = `card-${cardDefinitionId(card) ?? card.definitionId ?? card.id}`;
  return ILLUSTRATIONS[key] ? key : CARD_ART_NAMES[card.name];
}
export function cardArtStyle(card) {
  const style = illustrationStyle(cardIllustrationKey(card)) || portraitStyle(card.portrait);
  return style + (card.heroId ? 'background-position:center 25%;' : '');
}
export function objectiveIllustrationKey(regionId, objective) {
  // These titles are the presentation variants emitted by campaignAntagonistTitle.
  // Keep the identity check as well: unrelated objectives must never inherit them.
  const variant = CAMPAIGN_ANTAGONIST_VARIANTS[`${regionId}/${objective.id}`];
  if (variant && objective.title === variant.title) return variant.key;
  return `objective-${regionId}-${objective.id}`;
}
const CAMPAIGN_ANTAGONIST_VARIANTS = Object.freeze({
  'pursuer-camp/pursuit-command': { title: 'L’état-major de la poursuite', key: 'campaign-officers-camp' },
  'canaan-lands/lands-command': { title: 'Les officiers des retranchements', key: 'campaign-officers-lands' },
  'canaan-liberation/occupation-command': { title: 'Le conseil des officiers de l’occupation', key: 'campaign-officers-finale' },
});
