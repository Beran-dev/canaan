import test from "node:test";
import assert from "node:assert/strict";
import { CARDS, REGIONS, OBJECTIVES, EQUIPMENT } from "../../src/content/v2/names.js";
import { cardName, cardRole, cardLabel, namedDecision, namedText, objectiveName, regionName } from "../../src/content/v2/named-content.js";
import { cardNarrative } from "../../src/content/v2/narrative.js";
import { cardIllustrationKey } from "../../src/infrastructure/illustrations.js";
import { CARD_DEFINITIONS } from "../../src/content/cards.js";
import { recruitPool } from "../../src/content/v2/recruits.js";
import { SUPPORT_POWERS } from "../../src/content/v2/support-powers.js";
import { JOURNEY_REGIONS, ROUTE_NODES } from "../../src/content/v2/journey.js";
import { GEOGRAPHY, ROAD_GEOMETRY } from "../../src/content/v2/geography.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { eventText } from "../../src/ui/v2/presenters.js";
import fixtures from "../fixtures/v2-diverse-journeys.json" with { type: "json" };

test("names cover current definitions without renaming gameplay content", () => {
  const cards = [...CARD_DEFINITIONS, ...SUPPORT_POWERS, ...Object.keys(JOURNEY_REGIONS).flatMap(id => recruitPool(id, true))];
  assert.equal(cards.length,42);
  assert.equal(Object.keys(CARDS).length,42);
  for (const c of cards) {
    assert.equal(CARDS[c.id].legacyName,c.name);
    const original=structuredClone(c), name=cardName(c);
    assert.ok(name);
    for (const variant of [c, {...c,id:"instance",definitionId:c.id}, {...c,id:"preview-"+c.id}, {...c,id:"unknown",name}, {...c,id:"unknown"}]) {
      assert.equal(cardName(variant),name);
      assert.equal(cardIllustrationKey(variant),"card-"+c.id);
      assert.equal(cardNarrative(variant),cardNarrative(c));
      assert.ok(cardNarrative(variant));
    }
    assert.deepEqual(c,original);
  }
  assert.equal(cards.filter(c => cardRole(c)).length,30);
  assert.equal(new Set(Object.values(CARDS).filter(c=>c.role).map(c=>c.name)).size,30);
  assert.equal(Object.keys(REGIONS).length,7);
  assert.equal(Object.keys(OBJECTIVES).length,71);
  assert.equal(Object.keys(EQUIPMENT).length,3);
  for(const [id,r] of Object.entries(JOURNEY_REGIONS)) {
    assert.equal(REGIONS[id].legacyName,r.name);
    assert.ok(regionName(r));
    for(const o of [r.main,...r.encounters]) {
      assert.equal(OBJECTIVES[`${id}:${o.id}`].legacyName,o.title);
      assert.ok(objectiveName(id,o));
    }
  }
});

test("decision presentation preserves command identifiers, effects and domain objects", () => {
  const original={id:"decision-17",title:"Choisir l’approche · Passerelle brisée",options:[{id:"repair",label:"Réparer · Héraut de la marche",effects:[{type:"recruit",definitionId:"pathfinder"}],objectivePreview:{id:"bridge",title:"Passerelle brisée"}}]};
  const before=structuredClone(original),view=namedDecision(original,"pass");
  assert.equal(view.title,"Choisir l’approche · Passerelle de Térak");
  assert.equal(view.options[0].label,"Réparer · Tirsa");
  assert.equal(view.options[0].objectivePreview.title,"Passerelle de Térak");
  assert.equal(view.id,original.id);
  assert.equal(view.options[0].id,original.options[0].id);
  assert.deepEqual(view.options[0].effects,original.options[0].effects);
  assert.deepEqual(original,before);
  assert.equal(namedText("Retour d’un inconnu","pass"),"Retour d’un inconnu");
});

test("visible events and regional titles use the new names", () => {
  const state=new JourneySession({seed:42}).getState();
  assert.match(eventText({type:"recruited",name:"Porteur des blessés"},state),/^Réhan /);
  assert.match(eventText({type:"support-gained",name:"Consigne des armes"},state),/^Partage des armes /);
  assert.match(eventText({type:"region-completed"},state),/Salines de Namar/);
  assert.match(eventText({type:"sites-revealed",titles:["Tour de guet","Pont suspendu"]},state),/Tour d’Ordan → Pont d’Ésar/);
});

test("already named compact labels retain the function instead of duplicating the first name", () => {
  for (const [id,def] of Object.entries(CARDS)) {
    const label=cardLabel({id});
    assert.equal(namedText(label,"salt-region"),label);
    assert.equal(namedText(`${label} · 2/3 PV`,"ruins"),`${label} · 2/3 PV`);
  }
  assert.equal(namedText("Maïra · Gardienne de la caravane","salt-region"),"Maïra · Gardienne de la caravane");
});

test("map geometry matches all nine gameplay links and seven regions", () => {
  assert.deepEqual(Object.keys(GEOGRAPHY).sort(),ROUTE_NODES.map(n=>n.id).sort());
  const edges=ROUTE_NODES.flatMap(n=>n.next.map(id=>`${n.id}:${id}`));
  assert.equal(edges.length,9);
  assert.deepEqual(Object.keys(ROAD_GEOMETRY).sort(),edges.sort());
});

test("incompatible historical journeys are refused atomically and their source remains intact", () => {
  const saves=Array.isArray(fixtures)?fixtures:Object.values(fixtures);
  // Fixture structure is asserted so this check never silently skips all saves.
  const candidates=saves.flatMap(v=>Array.isArray(v)?v:[v]).map(v=>v.save??v).filter(v=>Array.isArray(v.commands));
  assert.ok(candidates.length,"recorded journey fixtures required");
  for(const save of candidates.slice(0,4)) {
    const s=new JourneySession(),copy=structuredClone(save);
    const current=s.getState();
    assert.throws(()=>s.restore(save),/incompatible/);
    assert.deepEqual(s.getState(),current);
    assert.deepEqual(save,copy);
  }
});
