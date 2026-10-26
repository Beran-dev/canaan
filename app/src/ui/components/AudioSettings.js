import { html } from "../dom.js";
export function AudioSettings(
  audio,
  onClose,
  { speed = 1, onSpeed = () => {} } = {},
) {
  const p = audio.preferences;
  const el = html(
    '<section><p class="eyebrow">À votre rythme</p><h2>Paramètres</h2><label class="volume-control">Vitesse des animations <select data-speed><option value="1">Normale ×1</option><option value="2">Rapide ×2</option><option value="4">Très rapide ×4</option></select></label><p>Musique et sons du voyage</p><label class="audio-toggle"><input type="checkbox" ' +
      (p.muted ? "checked" : "") +
      '> Couper tous les sons</label><label class="volume-control">Musique <input data-volume="music" type="range" min="0" max="100" value="' +
      Math.round(p.music * 100) +
      '"></label><label class="volume-control">Effets <input data-volume="effects" type="range" min="0" max="100" value="' +
      Math.round(p.effects * 100) +
      '"></label><button class="secondary-button" data-preview>Tester les effets</button><button class="primary-button">Reprendre</button></section>',
  );
  el.querySelector("[data-speed]").value = String(speed);
  el.querySelector("[data-speed]").onchange = (e) =>
    onSpeed(Number(e.target.value));
  el.querySelector("[type=checkbox]").onchange = (e) =>
    audio.configure({ muted: e.target.checked });
  el.querySelectorAll("[data-volume]").forEach(
    (input) =>
      (input.oninput = () =>
        audio.configure({ [input.dataset.volume]: Number(input.value) / 100 })),
  );
  el.querySelector("[data-preview]").onclick = () => {
    audio.unlock();
    audio.play("science");
  };
  el.querySelector(".primary-button").onclick = onClose;
  return el;
}
