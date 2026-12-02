import { HEROES } from "../../content/v2/heroes.js";
import { campaignContent } from "../../content/v2/campaign.js";
import { cardIllustrationKey, illustrationUrl } from "../../infrastructure/illustrations.js";
import { icon } from "../icons.js";
import { html, escapeHtml as esc } from "../dom.js";

export function HeroChoices({ selected, onSelect, onBack, onStart, onSettings }) {
  const el = html('<main class="hero-selection-screen"><header class="hero-selection-header"><button class="secondary-button" data-hero-back>← Votre caravane</button><span class="eyebrow">PRÉPARER LE DÉPART · 2 / 2</span><button class="quiet-button" data-settings>Paramètres</button></header><section class="hero-selection"><h1 tabindex="-1">Choisissez votre héros</h1><div class="hero-selection-grid" role="group" aria-label="Héros de la campagne"></div><section class="hero-selected-details" aria-live="polite" aria-atomic="true"></section><footer class="hero-selection-footer"><p>À 0 PV, le héros met fin à la tentative.<br>Son actif est disponible une fois par région.</p><button class="primary-button" data-hero-depart></button></footer></section></main>');
  const show = id => {
    const h = HEROES[id];
    for (const b of el.querySelectorAll('[data-hero-choice]')) b.setAttribute('aria-pressed', String(b.dataset.heroChoice === id));
    const details = el.querySelector('.hero-selected-details');
    details.setAttribute('aria-label', `Talents de ${h.name}`);
    details.innerHTML = `<div class="hero-talent-copy"><h2>Passif</h2><p>${esc(h.passive)}</p></div><div class="hero-talent-copy"><h2>Actif</h2><p>${esc(h.active)}</p></div>`;
    el.querySelector('[data-hero-depart]').textContent = `Partir avec ${h.name} →`;
  };
  el.querySelector('.hero-selection-grid').after(html('<p class="hero-gallery-hint">Faites défiler les portraits pour découvrir les cinq héros.</p>'));
  for (const [id, h] of Object.entries(HEROES)) {
    const c = { ...campaignContent.cards.find(c => c.id === h.cardId), heroId: id };
    const b = html(`<button type="button" class="hero-option" data-hero-choice="${id}" aria-pressed="${selected === id}" aria-label="Choisir ${esc(h.name)}, ${esc(h.talent)}"><span class="hero-portrait-frame"><span class="hero-portrait-window"><img src="${illustrationUrl(cardIllustrationKey(c))}" alt="Portrait de ${esc(h.name)}" width="180" height="220"></span><span class="hero-selected-seal" aria-hidden="true">✓</span></span><strong class="hero-option-name">${esc(h.name)}</strong><span class="hero-option-talent">${esc(h.talent)}</span><span class="hero-choice-stats">${["guerre", "science", "travail"].map(d => `<span class="${d}" aria-label="${d} ${c.domains[d]}">${icon(d)}<b>${c.domains[d]}</b></span>`).join('')}<span class="hero-hp" aria-label="${c.hp} points de vie">${icon('hp')}<b>${c.hp}</b></span></span></button>`);
    b.onclick = () => { onSelect(id); show(id); };
    b.onkeydown = event => {
      const ids = Object.keys(HEROES), index = ids.indexOf(id);
      const next = { ArrowRight: ids[(index + 1) % ids.length], ArrowLeft: ids[(index + ids.length - 1) % ids.length], Home: ids[0], End: ids.at(-1) }[event.key];
      if (!next) return;
      event.preventDefault();
      const target = el.querySelector(`[data-hero-choice="${next}"]`);
      target.click(); target.focus({ preventScroll: true }); target.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    };
    el.querySelector('.hero-selection-grid').append(b);
  }
  show(selected);
  requestAnimationFrame(() => {
    if (!el.isConnected) return;
    const gallery = el.querySelector(".hero-selection-grid"), chosen = el.querySelector(`[data-hero-choice="${selected}"]`);
    if (gallery.scrollWidth > gallery.clientWidth) gallery.scrollLeft = chosen.offsetLeft - gallery.offsetLeft - (gallery.clientWidth - chosen.offsetWidth) / 2;
  });
  el.querySelector('[data-hero-back]').onclick = onBack;
  el.querySelector('[data-hero-depart]').onclick = onStart;
  el.querySelector('[data-settings]').onclick = onSettings;
  return el;
}
