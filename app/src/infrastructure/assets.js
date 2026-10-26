const root = new URL("../../public/assets/", import.meta.url);
export const ASSETS = Object.freeze({
  landscape: new URL("salines.png", root).href,
  portraits: new URL("portraits.png", root).href,
  menuMusic: new URL("menu.wav", root).href,
});
export function portraitStyle(index = 0) {
  return (
    "background-image:url(" +
    ASSETS.portraits +
    ");background-size:300% 200%;background-position:" +
    (index % 3) * 50 +
    "% " +
    Math.floor(index / 3) * 100 +
    "%"
  );
}
