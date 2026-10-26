import test from "node:test";
import assert from "node:assert/strict";
import { V2App } from "../../src/ui/v2/V2App.js";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";

test("end turn sends immediately without asking for a resolution order",()=>{
  const commands=[];
  // No dialog or session is needed: even simultaneous successes must commit directly.
  const view={busy:false,send:command=>commands.push(command)};
  V2App.prototype.endTurn.call(view);
  assert.deepEqual(commands,[{type:"END_TURN"}]);
  view.busy=true;V2App.prototype.endTurn.call(view);
  assert.equal(commands.length,1);
});
test("simultaneous successes resolve in board order, pausing only for rewards",()=>{
  const engine=createRegionEngine(),s=engine.createRun({seed:42,config:{handSize:17}});
  for(const [id,target]of [["m5","stelae"],["m6","stelae"],["m3","passage"],["m1","passage"]]){
    const i=s.zones.hand.findIndex(c=>c.id===id);
    s.objectives.find(o=>o.id===target).attached.push(s.zones.hand.splice(i,1)[0]);
  }
  let r=engine.dispatch(s,{type:"END_TURN"});assert.equal(r.error,null);
  const completed=r.events.filter(e=>e.type==="objective-completed").map(e=>e.objectiveId);
  assert.deepEqual(completed,["passage"]);
  assert.equal(r.state.decision.title,"Choisir le porteur de l’équipement");
  while(r.state.decision){
    r=engine.dispatch(r.state,{type:"CHOOSE_DECISION",decisionId:r.state.decision.id,optionId:r.state.decision.options[0].id});
    assert.equal(r.error,null);
    completed.push(...r.events.filter(e=>e.type==="objective-completed").map(e=>e.objectiveId));
  }
  assert.deepEqual(completed,["passage","stelae"]);
  assert.equal(r.state.resources.command,3);
});
