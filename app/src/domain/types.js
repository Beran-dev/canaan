/**
 * Shared domain contracts (JSDoc; no browser or runtime dependency).
 * @typedef {'guerre'|'science'|'travail'} Domain
 * @typedef {'playing'|'rewards'|'between-levels'|'won'|'lost'} Phase
 * @typedef {{guerre:number, science:number, travail:number}} Domains
 * @typedef {{id:string, name:string, type:'minion', domains:Domains, baseDomains:Domains, hp:number, maxHp:number, portrait:number, status:'active'|'exhausted'}} Minion
 * @typedef {{action:'draw', count:number}|{action:'boost-domain', domain:Domain, value:number}|{action:'return-to-hand', count:number}} PowerEffect
 * @typedef {{id:string, name:string, type:'power', effect:PowerEffect, exhaustOnUse:boolean, status:'ready'|'exhausted'}} Power
 * @typedef {Minion|Power} Card
 * @typedef {{mode:'sum-domain'|'sum-total'|'sum-hp'|'count-minions', domain?:Domain, threshold:number}} Condition
 * @typedef {{id:string, type:'main'|'secondary', title:string, condition:Condition, attached:Minion[], status:string, resolvedValue?:number, baseThreshold?:number, requiredSecondaryCount?:number, effect?:{type:string,amount:number}|null}} Objective
 * @typedef {{id:number,type:string,message:string}} GameEvent
 * @typedef {{version:number,rng:number,level:number,turn:number,phase:Phase,deck:Card[],hand:Card[],discard:Card[],exhausted:Card[],objectives:Objective[],completedSecondaryCount:number,secondaryGeneration:number,rewards:{title:string,objectiveId?:string}[],pendingTurn:{pressureIds:string[]}|null,sequence:number,log:GameEvent[]}} RunState
 * @typedef {{type:'ASSIGN',cardId:string,objectiveId:string}|{type:'PLAY_POWER',cardId:string}|{type:'END_TURN'}|{type:'CHOOSE_REWARD',choice:'draw'|'reduce-main'}|{type:'CONTINUE'}} Command
 * @typedef {GameEvent & {snapshot:RunState}} TraceEvent
 * @typedef {{state:RunState,events:TraceEvent[],error:string|null}} CommandResult
 */
export {};
