import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CARD_DEFINITIONS } from '../src/content/cards.js';
import { recruitPool } from '../src/content/v2/recruits.js';
import { SUPPORT_POWERS } from '../src/content/v2/support-powers.js';
import { JOURNEY_REGIONS } from '../src/content/v2/journey.js';

export const base = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const subjects = {
  m1: 'young curly-haired woman, indigo cloak, hammered bronze round shield',
  m2: 'broad older bald man, grey beard, bronze helmet, tall wooden gate behind',
  m3: 'lean scarred warrior with long braided hair, bronze spear and ochre sash',
  m4: 'young woman blowing a curved horn, white headscarf, windblown sand',
  m5: 'elderly woman with silver braids, clay tablet and wooden stylus, lamplit tent',
  m6: 'elderly dark-skinned astronomer with white beard and blue turban, bronze astrolabe',
  m7: 'middle-aged clean-shaven surveyor, striped linen, measuring cord and salt flats',
  m8: 'freckled red-haired woman with indigo scarf holding a hooded lantern',
  m9: 'stocky bearded carpenter, ochre headwrap, wooden mallet and rope bridge',
  m10: 'muscular woman with short dark hair, limestone dust, mason square and city wall',
  m11: 'weathered elderly man in brown linen carrying a basket of stones',
  m12: 'young curly-haired scribe in blue robe, reed pen and rolled parchment',
};
const shared = 'Matte hand-painted gouache illustration for Canaan, Bronze Age Levant caravan journey. Warm bronze, ivory limestone, muted indigo linen, mineral landscapes, earthy pigments, natural atmospheric light, tactile brushwork. Clear distinctive silhouette readable in a small game image. No text, writing, letters, numerals, UI, borders, frame or watermark. Full bleed rectangular painting, never circular vignette or white corners.';
export const catalog = [];
const add = (key, name, kind, subject) => catalog.push({ key, name, kind, file: `${key}.webp`, prompt: `Use case: historical-scene. ${shared} Asset: ${kind}. Subject: ${subject}. Title for meaning only, do not render words: ${name}. ${kind === 'portrait' ? 'Square head-and-shoulders portrait, unique face and costume, subject centered in inner 70 percent for circular crop.' : kind === 'objective' ? 'Wide landscape composition, recognizable focal subject in central 70 percent, environmental narrative, no large foreground faces.' : 'Square close still life or action scene, central focal object filling 70 percent, simple dark indigo and warm stone backdrop for circular crop.'}` });
for (const c of CARD_DEFINITIONS) add(`card-${c.id}`, c.name, c.type === 'minion' ? 'portrait' : 'power', subjects[c.id] ?? c.name);
for (const [id, r] of Object.entries(JOURNEY_REGIONS)) {
  for (const c of recruitPool(id, true)) add(`card-${c.id}`, c.name, 'portrait', `${c.name}, a distinctive ${c.name.includes('Porteur') || c.name.includes('Guide') || c.name.includes('Maçon') || c.name.includes('Veilleur') || c.name.includes('Observateur') || c.name.includes('Garde ') ? 'man' : 'woman'} of the ${r.name}, carrying tools specific to their occupation, different face and clothing from the other caravan members`);
  for (const o of [r.main, ...r.encounters]) add(`objective-${id}-${o.id}`, o.title, 'objective', `${o.title}, in ${r.name}. Depict this specific place or event literally, ancient stone, timber, rope and linen, geographically appropriate setting`);
}
for (const c of SUPPORT_POWERS) add(`card-${c.id}`, c.name, 'power', c.name);
for (const [key, name, subject] of [
  ['equipment-guerre','Équipement Guerre','bronze spear, short sword and hammered round shield on indigo linen'],
  ['equipment-science','Équipement Science','bronze astronomical compass, clay tablet and reed stylus on linen'],
  ['equipment-travail','Équipement Travail','bronze adze, wooden mallet, measuring square and coiled hemp rope'],
  ['vivres','Vivres','basket of flatbread, dried dates, grain pouch and small clay water flask'],
  ['command','Commandement','bronze caravan seal on a leather cord, a hand raising a signal baton behind it'],
  ['hp','Soins','clean linen bandages, medicinal herbs and a small bowl of salve'],
  ['shield','Protection','hammered bronze shield with concentric engraved sun motifs'],
  ['passage','Préparatif Passage','a cleared ancient stone gateway with a bronze key on a folded map'],
  ['ouvrage','Préparatif Ouvrage','a small wooden bridge model, timber joint and bronze building tools'],
  ['itineraire','Préparatif Itinéraire','rolled travel map without writing, compass, stone cairn and blue cord'],
  ['recruit','Recrutement','two new travelers with distinctive faces arriving at a caravan tent'],
  ['power','Soutien','bronze sun amulet above a bowl of incense and indigo linen'],
  ['scout','Reconnaissance','a hooded traveler looking through a bronze sighting instrument from a salt ridge'],
  ['cards','Pioche','stack of painted wooden travel tablets, no symbols or writing'],
  ['hourglass','Temps','small ancient sand timer beside a burned-down oil lamp'],
]) add(`item-${key}`, name, 'item', subject);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = path.join(base, 'work/illustrations');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'catalog.json'), JSON.stringify(catalog, null, 2));
  console.log(JSON.stringify({ total: catalog.length, byKind: Object.fromEntries(['portrait','power','objective','item'].map(k => [k, catalog.filter(x => x.kind === k).length])) }));
}
