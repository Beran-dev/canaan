function getCardTypeGradient(card) {
  const colors = { guerre: '#f87171', science: '#60a5fa', travail: '#4ade80' };
  if (card.type === 'power') return 'linear-gradient(135deg, #cbd5e1, #64748b)';

  const domains = Object.entries(card.domains || {})
    .filter(([, value]) => Number(value) > 0)
    .map(([domain]) => colors[domain])
    .filter(Boolean);
  if (!domains.length) return 'linear-gradient(135deg, #cbd5e1, #64748b)';

  const stops = domains.length === 1
    ? `${domains[0]}, ${domains[0]}`
    : domains.map((color, index) => `${color} ${Math.round(index / (domains.length - 1) * 100)}%`).join(', ');
  return `linear-gradient(135deg, ${stops})`;
}

class CardComponent {
  constructor(card, options = {}) {
    this.card = card;
    this.onSelect = options.onSelect || (() => {});
    this.onActivate = options.onActivate || (() => {});
    this.onDragStart = options.onDragStart || (() => {});
    this.onDragEnd = options.onDragEnd || (() => {});
  }

  getPowerDescription() {
    const effect = this.card.effect || {};
    if (effect.action === 'draw') {
      const count = effect.count || 1;
      return `Pioche ${count} carte${count > 1 ? 's' : ''}.`;
    }
    if (effect.action === 'boost-domain') {
      return `+${effect.value || 1} ${effect.domain || 'domaine'} à tous les minions présents, jusqu’à la fin du niveau. Épuisé après usage ; récupéré au niveau suivant.`;
    }
    if (effect.action === 'return-to-hand') {
      const count = effect.count || 1;
      return `Récupère ${count} minion${count > 1 ? 's' : ''} de la défausse.`;
    }
    return 'Effet inconnu.';
  }

  getPowerKeyword() {
    const effect = this.card.effect || {};
    if (effect.action === 'draw') return `PIOCHE ×${effect.count || 1}`;
    if (effect.action === 'boost-domain') {
      const shortDomain = { guerre: 'GUE', science: 'SCI', travail: 'TRA' };
      return `+${effect.value || 1} ${shortDomain[effect.domain] || 'DOM'}`;
    }
    if (effect.action === 'return-to-hand') return `REPRISE ×${effect.count || 1}`;
    return 'POUVOIR';
  }

  getTypeGradient() {
    return getCardTypeGradient(this.card);
  }

  render() {
    const isPower = this.card.type === 'power';
    const element = document.createElement('div');
    element.className = 'card';
    element.dataset.type = this.card.type;
    element.dataset.cardId = this.card.id;
    element.draggable = !isPower;
    element.tabIndex = 0;
    element.id = 'card-' + this.card.id;
    element.classList.add(isPower ? 'is-power' : 'is-minion');
    element.classList.add(this.card.rarity === 'rare' ? 'is-rare' : 'is-common');
    element.style.setProperty('--card-type-gradient', this.getTypeGradient());

    if (isPower) {
      const description = this.getPowerDescription();
      const keyword = this.getPowerKeyword();
      element.classList.add('power-card');
      element.setAttribute('role', 'button');
      element.title = `${this.card.name} • pouvoir • ${description}`;
      element.setAttribute('aria-label', `${this.card.name}. Pouvoir : ${description} Cliquer pour jouer.`);
      element.innerHTML = `
        <div class="card-top-row">
          <div class="card-name">${this.card.name}</div>
        </div>
        <div class="card-art">POUVOIR</div>
        <div class="card-power-description" title="${description}">${keyword}</div>
        <div class="card-tag">${this.card.exhaustOnUse ? 'JOUER · ÉPUISE' : 'JOUER'}</div>
      `;

      element.addEventListener('click', () => this.onActivate(this.card.id));
      element.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          event.stopPropagation();
          this.onActivate(this.card.id);
        }
      });
      return element;
    }

    element.setAttribute('role', 'button');
    const domainDetails = Object.entries(this.card.domains || {})
      .filter(([, value]) => value)
      .map(([domain, value]) => `${domain} ${value}`)
      .join(', ');
    const cardRule = `${this.card.name} · Minion · ${domainDetails || 'aucune influence'} · ${this.card.hp}/${this.card.maxHp || this.card.hp} PV. Sélectionnez puis choisissez un objectif, ou glissez la carte sur celui-ci.`;
    element.setAttribute('aria-label', cardRule);
    element.title = cardRule;
    const domains = Object.entries(this.card.domains || {}).map(([key, value]) => {
      if (!value) return '';
      const label = key.slice(0, 3).toUpperCase();
      return `<span class="domain-chip ${key}">${label} ${value}</span>`;
    }).join('');

    const maxHp = this.card.maxHp || this.card.hp || 1;
    const hpRatio = Math.max(0, Math.min(100, (this.card.hp / maxHp) * 100));

    element.innerHTML = `
      <div class="card-top-row">
        <div class="card-name">${this.card.name}</div>
      </div>
      <div class="card-hp-meter" aria-label="PV ${this.card.hp}/${maxHp}">
        <div class="card-hp-track">
          <span class="card-hp-fill" style="width:${hpRatio}%"></span>
        </div>
        <div class="card-hp-meta"><span>${this.card.hp}</span><span>/</span><span>${maxHp}</span></div>
      </div>
      <div class="card-art">MIN</div>
      <div class="card-domain-row">${domains || '<span class="domain-chip neutral">—</span>'}</div>
      <div class="card-inf">
        <span>Influence</span>
        <span class="badge">${totalInfluence(this.card)}</span>
      </div>
      <div class="card-tag">Minion</div>
    `;

    element.addEventListener('dragstart', (event) => {
      event.dataTransfer.setData('text/plain', this.card.id);
      element.classList.add('dragging');
      this.onDragStart(event, element);
    });

    element.addEventListener('dragend', () => {
      element.classList.remove('dragging');
      document.querySelectorAll('.objective.over').forEach((objective) => objective.classList.remove('over'));
      this.onDragEnd();
    });

    element.addEventListener('click', () => this.onSelect(this.card.id));
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        event.stopPropagation();
        this.onSelect(this.card.id);
      }
    });
    return element;
  }
}

function totalInfluence(card) {
  if (!card || !card.domains) return 0;
  return Object.values(card.domains).reduce((sum, value) => sum + (Number(value) || 0), 0);
}

window.CardComponent = CardComponent;
window.totalInfluence = totalInfluence;
window.getCardTypeGradient = getCardTypeGradient;
