import { CARDS, REGIONS, OBJECTIVES, EQUIPMENT } from "./names.js";

const cardAliases = new Map(Object.entries(CARDS).flatMap(([id, c]) => [[c.legacyName, id], [c.name, id]]));
export function cardDefinitionId(card) {
  const id = card.definitionId ?? card.id;
  return CARDS[id] ? id : CARDS[id?.replace(/^preview-/, "")] ? id.replace(/^preview-/, "") : cardAliases.get(card.name);
}
export const cardIdentity = (card) => CARDS[cardDefinitionId(card)];
export const cardName = (card) => cardIdentity(card)?.name ?? card.name;
export const cardRole = (card) => cardIdentity(card)?.role ?? "";
export const cardLabel = (card) => [cardName(card), cardRole(card)].filter(Boolean).join(" · ");
export const regionName = (region) => REGIONS[typeof region === "string" ? region : region.id]?.name ?? region.name ?? region;
export const objectiveName = (region, objective) => OBJECTIVES[`${typeof region === "string" ? region : region.id}:${objective.id}`]?.name ?? objective.title;
export const equipmentName = (equipment) => EQUIPMENT[equipment?.domain]?.name ?? "Équipement";
export const equipmentLabel = (equipment) => `${equipmentName(equipment)} · +${equipment.amount} ${{guerre:"Guerre",science:"Science",travail:"Travail"}[equipment.domain] ?? equipment.domain}`;

/** Translate only visible labels; never rewrite a saved command or domain state. */
export function namedText(text, regionId) {
  if (typeof text !== "string") return text;
  const aliases = [
    ...Object.values(CARDS), ...Object.values(REGIONS),
    ...Object.entries(OBJECTIVES).filter(([key]) => key.startsWith(regionId + ":")).map(([, v]) => v),
  ].filter(v => v.name !== v.legacyName).sort((a,b) => b.legacyName.length-a.legacyName.length);
  // One pass: a replacement name cannot accidentally become another alias.
  const byName = new Map(aliases.map(v => [v.legacyName, v.name]));
  // Functions are intentionally retained after a first name in compact lists.
  // Protect these complete labels from translating the function a second time.
  for (const c of Object.values(CARDS).filter(c => c.role)) {
    const label = `${c.name} · ${c.role}`;
    byName.set(label, label);
  }
  if (!byName.size) return text;
  const pattern = [...byName.keys()].sort((a,b) => b.length-a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  return text.replace(new RegExp(pattern, "g"), s => byName.get(s));
}

export function namedDecision(decision, regionId) {
  if (!decision) return decision;
  return {
    ...decision,
    title: namedText(decision.title, regionId),
    options: decision.options.map(o => ({
      ...o, label: namedText(o.label, regionId),
      ...(o.objectivePreview ? { objectivePreview: {...o.objectivePreview, title: namedText(o.objectivePreview.title, regionId)} } : {}),
    })),
  };
}
