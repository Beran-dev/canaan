import { html } from "../dom.js";
import { icon } from "../icons.js";
export function Menu({ onStart, onResume, onAudio, onMusic, hasRun }) {
  const el = html(
    '<main class="menu"><div class="menu-header"><span class="edition">UN VOYAGE TACTIQUE</span><button class="quiet-button" data-audio>Paramètres</button></div><section class="menu-copy"><p class="eyebrow">Le bronze et le sel</p><h1>CANAAN</h1><div class="route-ornament">◇ ───── ◇ ───── ◇</div><h2>Portez l’espoir.<br>Ouvrez la route.</h2><p>Une tribu, ses savoirs, ses forces.<br>Guidez votre caravane jusqu’à la vallée des sources.</p><div class="menu-actions">' +
      (hasRun
        ? '<button class="primary-button" data-resume>Reprendre le voyage →</button>'
        : "") +
      '<button class="' +
      (hasRun ? "secondary-button" : "primary-button") +
      '" data-start>' +
      (hasRun ? "Nouvelle partie" : "Commencer le voyage →") +
      '</button><button class="quiet-button music-button" data-music>Écouter la musique du menu</button></div><div class="menu-facts"><span>3 étapes</span><span>17 cartes</span><span>Chaque affectation compte</span></div></section><footer class="menu-footer"><span>' +
      icon("guerre") +
      " Guerre</span><span>" +
      icon("science") +
      " Science</span><span>" +
      icon("travail") +
      " Travail</span><small><a href='/?engine=v2'>Essayer la nouvelle expédition</a> · Les membres épuisés reviennent à l’étape suivante.</small></footer></main>",
  );
  el.querySelector("[data-start]").onclick = onStart;
  el.querySelector("[data-resume]")?.addEventListener("click", onResume);
  el.querySelector("[data-audio]").onclick = onAudio;
  el.querySelector("[data-music]").onclick = () => {
    onMusic();
    el.querySelector("[data-music]").textContent =
      "Musique activée · volume dans les réglages";
  };
  return el;
}
