import { CARD_DEFINITIONS } from "../cards.js";
/** A deliberately small reference encounter set, not the final region content. */
export const foundationContent = {
  cards: CARD_DEFINITIONS.map((def) =>
    def.type === "minion"
      ? structuredClone(def)
      : {
          ...structuredClone(def),
          commandCost: 1,
          effects:
            def.effect.action === "draw"
              ? [{ type: "draw", count: def.effect.count }]
              : def.effect.action === "return-to-hand"
                ? [{ type: "recall", count: def.effect.count }]
                : [
                    {
                      type: "boost",
                      domain: def.effect.domain,
                      amount: def.effect.value,
                      duration: "region",
                    },
                  ],
        },
  ),
  region: {
    id: "salt-foundation",
    main: {
      id: "main",
      kind: "main",
      title: "Franchir les salines",
      condition: {
        type: "all",
        rules: [
          {
            type: "preparations",
            tags: ["passage", "ouvrage", "itineraire"],
            amount: 2,
          },
          { type: "total", amount: 12 },
        ],
      },
      rewards: [],
    },
    encounters: [
      {
        id: "granary",
        kind: "secondary",
        title: "Grenier",
        condition: { type: "domain", domain: "travail", amount: 6 },
        rewards: [{ type: "gain-supplies", amount: 3 }],
      },
      {
        id: "passage",
        kind: "secondary",
        title: "Passage",
        condition: { type: "domain", domain: "guerre", amount: 7 },
        rewards: [{ type: "preparation", tag: "passage" }],
        threat: { type: "damage", amount: 1 },
      },
      {
        id: "bridge",
        kind: "secondary",
        title: "Pont",
        condition: {
          type: "all",
          rules: [
            { type: "domain", domain: "travail", amount: 4 },
            { type: "domain", domain: "science", amount: 3 },
          ],
        },
        rewards: [
          { type: "preparation", tag: "ouvrage" },
          { type: "gain-supplies", amount: 1 },
        ],
      },
      {
        id: "stelae",
        kind: "secondary",
        title: "Stèles",
        condition: {
          type: "all",
          rules: [
            { type: "domain", domain: "science", amount: 6 },
            { type: "members", min: 1 },
          ],
        },
        rewards: [{ type: "preparation", tag: "itineraire" }],
      },
    ],
  },
};
