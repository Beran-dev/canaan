import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { JOURNEY_PROLOGUE, REGION_EPILOGUES, regionEpilogue } from "../../src/content/v2/journey-stories.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";

test("every authored principal has a short epilogue, with no story added to active play or choices", () => {
  assert.deepEqual(Object.keys(REGION_EPILOGUES).sort(),Object.keys(JOURNEY_REGIONS).sort());
  assert.ok(JOURNEY_PROLOGUE.text.length<400);
  for(const [id,story]of Object.entries(REGION_EPILOGUES)) {
    assert.ok(story.text.length<400);
    assert.equal(regionEpilogue({region:{id},phase:"camp"}),story);
    for(const phase of ["playing","awaiting-choice","route-choice","lost"])assert.equal(regionEpilogue({region:{id},phase}),null);
  }
  assert.equal(regionEpilogue({region:{id:"canaan"},phase:"won"}),REGION_EPILOGUES.canaan);
  assert.equal(regionEpilogue({region:{id:"marsh"},phase:"won"}),null);
});

test("a recorded principal victory shows its epilogue after resolution and survives replay unchanged", () => {
  const reference=JSON.parse(fs.readFileSync(new URL('../fixtures/v2-objectives-journeys.json',import.meta.url)))[0];
  const session=new JourneySession(reference.save.options);
  assert.equal(regionEpilogue(session.getState()),null);
  for(const command of reference.firstCamp) {
    const result=session.send(command);assert.equal(result.error,null);
  }
  const state=session.getState(),save=session.exportSave();assert.equal(state.phase,"camp");
  assert.equal(regionEpilogue(state),REGION_EPILOGUES['salt-region']);
  assert.deepEqual(session.getState(),state);assert.deepEqual(session.exportSave(),save);
  const resumed=new JourneySession();resumed.restore(save);assert.deepEqual(resumed.getState(),state);assert.equal(regionEpilogue(resumed.getState()),REGION_EPILOGUES['salt-region']);
});
