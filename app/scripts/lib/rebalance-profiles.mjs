import { objectivePlan as previousPlan } from './objectives-profiles.mjs';
import { objectiveDomainValue, totalValue } from '../../src/domain/v2/modifiers.js';
export const REBALANCE_PROFILE_VERSION = 'objectives.4';

/** A bounded forecast, using hand, public discard and engaged groups only. */
export function investmentForecast(state) {
  const exceptional = state.objectives.find(o => o.exceptional && o.status === 'active');
  if (!exceptional) return { allow: false, reason: 'absent' };
  if (exceptional.attached.length) return { allow: true, reason: 'engagement-irréversible' };
  const main = state.objectives.find(o => o.kind === 'main');
  if (main.attached.length) return { allow: false, reason: 'principal-déjà-engagé' };
  const hand = state.zones.hand.filter(c => c.type === 'minion' && c.hp > 0);
  const visible = [...hand, ...state.zones.discard.filter(c => c.type === 'minion' && c.hp > 0),
    ...state.objectives.flatMap(o => o.attached)];
  const average = visible.reduce((n, c) => n + totalValue(state, c), 0) / Math.max(1, visible.length);
  const hypothetical = { ...exceptional, attached: hand };
  const missing = c => c.type === 'all' ? c.rules.reduce((n, r) => n + missing(r), 0)
    : c.type === 'domain' ? Math.max(0, c.amount - objectiveDomainValue(state, hypothetical, c.domain))
    : c.type === 'members' ? Math.max(0, c.min - hand.length) * average
    : c.type === 'hp' ? Math.max(0, c.amount - hand.reduce((n, c) => n + c.hp, 0)) : 0;
  const deficits = missing(exceptional.condition);
  const completionTurns = 1 + Math.ceil(deficits / Math.max(1, average * 2));
  // Two renewals budgeted for the return of victors; not an inspection of their draw positions.
  const returnTurns = 2;
  const growth = main.dangers?.growth;
  const protectedGrowth = growth && state.region.preparations.includes(growth.protection);
  const rate = growth ? protectedGrowth ? growth.protectedAmount ?? growth.amount : growth.amount : 0;
  const cap = growth ? protectedGrowth ? growth.protectedCap : growth.cap : undefined;
  const futureGrowth = cap == null ? rate * (completionTurns + returnTurns)
    : Math.min(Math.max(0, cap - (main.growth ?? 0)), rate * (completionTurns + returnTurns));
  const departureTurns = Math.max(1, Math.ceil((main.condition.amount + futureGrowth) / Math.max(1, average * 3)));
  const foodGain = exceptional.rewards.filter(r => r.type === 'gain-supplies').reduce((n, r) => n + r.amount, 0);
  const usableFood = Math.min(foodGain, Math.max(0, state.config.suppliesCap - state.resources.supplies + completionTurns));
  const requiredFood = completionTurns + returnTurns + departureTurns + 2;
  const allow = state.resources.supplies >= completionTurns + 1 && state.resources.supplies + usableFood >= requiredFood;
  return { allow, reason: allow ? 'réserve-estimée-suffisante' : 'réserve-insuffisante',
    completionTurns, returnTurns, departureTurns, requiredFood, futureGrowth, usableFood, supplies: state.resources.supplies };
}
export function rebalancePlan(engine, state, profile) {
  if (profile !== 'opportuniste' || state.phase !== 'playing') return previousPlan(engine, state, profile);
  const forecast = investmentForecast(state);
  if (forecast.allow) return previousPlan(engine, state, profile);
  // Remove only the empty optional offer from the bot's candidate set, never from the real board.
  const view = { ...state, objectives: state.objectives.filter(o => !o.exceptional || o.attached.length) };
  return previousPlan(engine, view, profile);
}
