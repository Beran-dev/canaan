import { objectiveDomainValue, totalValue } from "./modifiers.js";
export const conditions = {
  domain: (s, o, c) =>
    objectiveDomainValue(s, o, c.domain) >=
    c.amount,
  total: (s, o, c) =>
    o.attached.reduce((n, m) => n + totalValue(s, m), 0) >= c.amount,
  hp: (_s, o, c) => o.attached.reduce((n, m) => n + m.hp, 0) >= c.amount,
  members: (_s, o, c) =>
    o.attached.length >= c.min &&
    (c.max === undefined || o.attached.length <= c.max),
  all: (s, o, c, evaluate) => c.rules.every((rule) => evaluate(s, o, rule)),
  any: (s, o, c, evaluate) => c.rules.some((rule) => evaluate(s, o, rule)),
  preparations: (s, _o, c) =>
    new Set(s.region.preparations.filter((p) => c.tags.includes(p))).size >=
    c.amount,
};
