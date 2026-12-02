import assert from 'node:assert/strict';import {factory,simulate,save} from './lib/personality-experiments.mjs';import {difficultyCamp} from '../src/content/v2/difficulties.js';
import {PERSONALITY_PROFILE_VERSION} from './lib/regional-profiles.mjs';
const rows=[];const routes=['marsh/oasis','marsh/ruins','pass/oasis','pass/ruins'];
const factories={baseline:await factory(),selected:await factory('selected')};
for(const route of routes)for(const difficulty of ['normal','hard','extreme'])for(const profile of ['rapide','prudent','opportuniste'])for(const variant of ['baseline','selected']){
 const create=factories[variant],e=create({journey:true,camp:difficultyCamp(difficulty),captureSnapshots:false,protectEvaluationInputs:false}),initial=e.createRun({seed:42,banner:'watchers'});
 const result=simulate(e,initial,{route,profile,maxActions:500});
 if(difficulty==='normal'){const ordinary=create({journey:true,camp:difficultyCamp(difficulty)});assert.deepEqual(ordinary.replay(ordinary.createRun({seed:42,banner:'watchers'}),result.commands),result.state);}
 delete result.state;rows.push({variant,route,difficulty,profile,profileVersion:PERSONALITY_PROFILE_VERSION,seed:42,banner:'watchers',ruleset:initial.rulesetId,ordinaryCompared:difficulty==='normal',...result});
 console.log(JSON.stringify({variant,route,difficulty,profile,outcome:result.outcome,hp:result.final.hp,food:result.final.supplies,healing:result.healing}));
}
save('stable-72',{profileVersion:PERSONALITY_PROFILE_VERSION,seed:42,banner:'watchers',rows});
