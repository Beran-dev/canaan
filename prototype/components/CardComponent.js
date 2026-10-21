class CardComponent {
  constructor(card, options = {}) {
    this.card = card;
    this.onSelect = options.onSelect || (() => {});
    this.onActivate = options.onActivate || (() => {});
    this.onDragStart = options.onDragStart || (() => {});
    this.onDragEnd = options.onDragEnd || (() => {});
  }

  render() {
    const element = document.createElement('div');
    element.className = 'card';
    element.dataset.type = 'minion';
    element.dataset.cardId = this.card.id;
    element.draggable = true;
    element.id = 'card-' + this.card.id;
    element.classList.add('is-minion');
    element.classList.add(this.card.rarity === 'rare' ? 'is-rare' : 'is-common');
    element.title = `${this.card.name} • minion`;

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

    element.addEventListener('click', () => {
      this.onSelect(this.card.id);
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
