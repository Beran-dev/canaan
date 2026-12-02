// Presentation only: these stories add no commands, rewards or saved state.
export const JOURNEY_PROLOGUE = Object.freeze({
  title: "Un nom devant nous",
  text: "Rester était devenu impossible. Alors on a rassemblé quelques outils, des graines et ce que chacun pouvait porter. Sur la route, un nom revient : Canaan. Personne ne sait encore quelle vie nous attend là-bas, mais c’est en espérant un avenir meilleur pour nos enfants que nous partîmes.",
});

export const REGION_EPILOGUES = Object.freeze(Object.fromEntries(Object.entries({
  "salt-region": {title:"Au-delà du sel",text: "La caravane a franchi Namar. Le vent efface les traces dans le sel ; bientôt, rien ne dira qu’un peuple est passé ici. À la halte, les voix se rapprochent autour du feu. On y parle encore des maisons laissées derrière."},
  marsh: {title:"La terre sous nos pas",text: "La dernière digue est franchie. Sur la terre ferme, les mains restent un moment serrées, puis les charges remontent sur les épaules. Les roseaux cachent bientôt le passage. Il faudra encore marcher avant de trouver un lieu où rester."},
  pass: {title:"L’écho du passage",text: "Le passage est ouvert. Les coups d’outil cessent, et le silence laisse entendre les souffles courts. La caravane s’engage entre les parois, lentement, sans triomphe. De l’autre côté, le chemin continue."},
  oasis: {title:"La piste retrouvée",text: "La piste retrouvée s’éloigne des palmiers. Sous leur ombre, les sacs étaient ouverts et l’on avait recommencé à parler du lendemain. Il faut les refermer. La caravane quitte Tazir avec la peine de ceux qui auraient voulu rester encore."},
  ruins: {title:"Des portes pour demain",text: "Les portes de Méren s’ouvrent sur la poussière. Dans ces rues, on a vécu, attendu le soir, cru que les murs tiendraient toujours. La caravane traverse sans s’attarder. Les outils qu’elle emporte doivent encore servir à bâtir."},
  highlands: {title:"La promesse prend forme",text: "Au-delà de la crête, l’eau apparaît enfin. La caravane s’arrête ; les derniers rangs se rapprochent pour voir. Après tant de jours à regarder le sol devant leurs pieds, les voyageurs peinent à croire que la promesse puisse être si proche."},
  canaan: {title:"Ce qui commence ici",text: "Aux portes de Canaan, les charges tombent des épaules et les premiers rires éclatent. On s’embrasse, on s’appelle, on laisse couler les larmes retenues sur la route. Ce soir, les sacs peuvent rester ouverts. Demain, il y aura des maisons à bâtir et des graines à semer. Pour la première fois depuis longtemps, on voudrait que demain arrive."},
}).map(([id,story])=>[id,Object.freeze(story)])));

export function regionEpilogue(state) {
  if (state.phase === "camp") return REGION_EPILOGUES[state.region.id] ?? null;
  if (state.phase === "won" && state.region.id === "canaan") return REGION_EPILOGUES.canaan;
  return null;
}
