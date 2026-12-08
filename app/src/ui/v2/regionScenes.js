// The wide painted scene behind the board, one per region (Annexes/decors-scenes).
// Campaign chapters set in a journey region reuse that region's scene.
const ALIASES = Object.freeze({
  "sarel-flight": "marsh",
  "tazir-refuge": "oasis",
  "meren-archives": "ruins",
  "remat-crossing": "highlands",
});
export const REGION_SCENES = Object.freeze([
  "salt-region", "marsh", "pass", "oasis", "ruins", "highlands", "canaan",
  "canaan-siege", "quarry-captives", "water-sanctuary", "pass-fortress", "oath-house", "pursuer-camp",
  "canaan-lands", "canaan-liberation",
]);

export function regionScene(regionId) {
  const key = ALIASES[regionId] ?? regionId;
  return REGION_SCENES.includes(key)
    ? new URL(`../../../public/assets/ui/scenes/scene-${key}.webp`, import.meta.url).href
    : null;
}
