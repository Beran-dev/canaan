function objectiveProgressValue(objective) {
  const cards = objective.attached || [];
  if (!objective.condition) {
    return cards.reduce((sum, card) => sum + (card && card.domains ? Object.values(card.domains).reduce((innerSum, value) => innerSum + (Number(value) || 0), 0) : 0), 0);
  }

  if (objective.condition.mode === 'sum-domain') {
    return cards.reduce((sum, card) => sum + ((card && card.domains && card.domains[objective.condition.domain]) || 0), 0);
  }

  if (objective.condition.mode === 'sum-total') {
    return cards.reduce((sum, card) => sum + (card && card.domains ? Object.values(card.domains).reduce((innerSum, value) => innerSum + (Number(value) || 0), 0) : 0), 0);
  }

  if (objective.condition.mode === 'count-minions') {
    return cards.filter((card) => card.type === 'minion').length;
  }

  if (objective.condition.mode === 'sum-hp') {
    return cards.reduce((sum, card) => sum + (Number(card && card.hp) || 0), 0);
  }

  return 0;
}

class ObjectiveComponent {
  constructor(objective, options = {}) {
    this.objective = objective;
    this.onDrop = options.onDrop || (() => {});
  }

  getRewardLabel(reward) {
    if (!reward) return '';

    if (reward.type === 'draw') {
      const count = reward.count || 1;
      return `+${count} carte${count > 1 ? 's' : ''}`;
    }

    if (reward.type === 'health') {
      return `+${reward.amount || 1} PV`;
    }

    if (reward.type === 'domain') {
      return `+${reward.amount || 1} ${reward.domain || 'réseau'}`;
    }

    if (reward.type === 'reduce-main') {
      return reward.label || `−${reward.amount || 1} difficulté principale`;
    }

    return reward.label || 'Récompense';
  }

  getEffectMeta(effect) {
    if (!effect || !effect.label) return null;

    const label = effect.label.toLowerCase();
    const isPositive = effect.type === 'draw' || label.includes('carte') || label.includes('gain') || label.includes('renfort');
    const isNegative = effect.type === 'wound-random' || label.includes('blessure') || label.includes('difficult') || label.includes('malus') || label.includes('perte');

    if (isNegative) {
      return {
        tone: 'negative',
        symbol: '−',
        label: effect.label,
        keyword: `−${effect.amount || 1} PV`
      };
    }

    if (effect.type === 'main-threshold') {
      return {
        tone: 'negative',
        symbol: '!',
        label: effect.label,
        keyword: `+${effect.amount || 1} PRINCIPAL`
      };
    }

    if (isPositive) {
      return {
        tone: 'positive',
        symbol: '+',
        label: effect.label
      };
    }

    return {
      tone: 'neutral',
      symbol: '•',
      label: effect.label
    };
  }

  render() {
    const element = document.createElement('div');
    const conditionMode = this.objective.condition && this.objective.condition.mode;
    const objectiveClass = this.objective.type === 'main'
      ? 'objective--main'
      : conditionMode === 'sum-domain'
        ? ({ guerre: 'objective--guerre', science: 'objective--science', travail: 'objective--travail' }[this.objective.condition.domain] || 'objective--neutral')
        : conditionMode === 'sum-hp'
          ? 'objective--health'
          : conditionMode === 'count-minions'
            ? 'objective--minions'
            : conditionMode === 'sum-total'
              ? 'objective--total'
              : 'objective--neutral';
    element.className = `objective ${objectiveClass}`;
    element.id = 'obj-' + this.objective.id;
    element.setAttribute('role', 'group');

    const objectiveThreshold = this.objective.condition && Number.isFinite(this.objective.condition.threshold) ? this.objective.condition.threshold : this.objective.threshold;
    const condition = this.objective.condition || {};
    const domainShort = { guerre: 'GUE', science: 'SCI', travail: 'TRA' };
    const domainName = { guerre: 'Guerre', science: 'Science', travail: 'Travail' };
    const conditionLabel = condition.mode === 'sum-domain'
      ? `${domainShort[condition.domain] || 'DOM'} ≥ ${objectiveThreshold}`
      : condition.mode === 'count-minions'
        ? `MINIONS ≥ ${objectiveThreshold}`
        : condition.mode === 'sum-hp'
          ? `PV ≥ ${objectiveThreshold}`
          : `TOTAL ≥ ${objectiveThreshold}`;
    const conditionRule = condition.mode === 'sum-domain'
      ? `Influence ${domainName[condition.domain] || condition.domain} cumulée ≥ ${objectiveThreshold}`
      : condition.mode === 'count-minions'
        ? `Nombre de minions affectés ≥ ${objectiveThreshold}`
        : condition.mode === 'sum-hp'
          ? `PV cumulés des minions affectés ≥ ${objectiveThreshold}`
          : `Influence totale des cartes affectées ≥ ${objectiveThreshold}`;
    const targetText = this.objective.type === 'main'
      ? `${conditionLabel} · SEC ${this.objective.completedSecondaryCount || 0}/${this.objective.requiredSecondaryCount || 2}`
      : conditionLabel;
    const requiredSecondaryCount = this.objective.requiredSecondaryCount || 2;
    const remainingSecondaries = Math.max(0, requiredSecondaryCount - (this.objective.completedSecondaryCount || 0));
    const mainHint = this.objective.type === 'main' && this.objective.status === 'active'
      ? `<div class="objective-hint" title="${remainingSecondaries > 0
        ? `Validez encore ${remainingSecondaries} objectif${remainingSecondaries > 1 ? 's' : ''} secondaire${remainingSecondaries > 1 ? 's' : ''} avant de pouvoir terminer le principal.`
        : 'Quota de secondaires atteint. Le principal peut maintenant être validé si son seuil est atteint.'}">${remainingSecondaries > 0
        ? `SEC. RESTANTS · ${remainingSecondaries}`
        : 'PRINCIPAL DÉBLOQUÉ'}</div>`
      : '';

    const title = this.objective.type === 'main'
      ? 'OBJECTIF PRINCIPAL'
      : (this.objective.title || (this.objective.meta && this.objective.meta.desc) || 'Objectif secondaire');
    const pressureRule = this.objective.effect
      ? `Fin du tour, si occupé et incomplet : ${this.objective.effect.label}.`
      : 'Aucun effet de pression à la fin du tour.';
    const fullRule = `${conditionRule}.${this.objective.type === 'main'
      ? ` Secondaires validés : ${this.objective.completedSecondaryCount || 0}/${requiredSecondaryCount}.`
      : ` ${pressureRule} Récompense : +1 carte ou −1 au seuil principal.`}`;
    element.setAttribute('aria-label', `${title}: ${fullRule}`);
    element.title = fullRule;

    const rewardText = this.objective.type === 'secondary'
      ? '<div class="objective-reward" title="À la résolution, choisissez une carte à piocher ou réduisez de 1 le seuil de base du principal.">CHOIX · +1 CARTE / −1 PRINCIPAL</div>'
      : '';

    const effectMeta = this.getEffectMeta(this.objective.effect);
    const effectText = this.objective.type === 'secondary'
      ? (effectMeta
        ? `<div class="objective-effect ${effectMeta.tone}" title="Fin du tour, si l’objectif est occupé et incomplet : ${effectMeta.label}."><span class="objective-effect__badge">${effectMeta.symbol}</span><span>PRESSION · ${effectMeta.keyword || effectMeta.label}</span></div>`
        : '<div class="objective-effect neutral" title="Cet objectif n’applique aucun effet de pression."><span class="objective-effect__badge">•</span><span>PRESSION · AUCUNE</span></div>')
      : '';

    element.innerHTML = `
      <div class="title">${title}</div>
      <div class="objective-meta">${targetText}</div>
      ${mainHint}
      ${effectText}
      ${rewardText}
      <div class="meter"><i style="width:0%"></i></div>
      <div class="attached"></div>
    `;

    element.addEventListener('dragover', (event) => {
      event.preventDefault();
      element.classList.add('over');
    });

    element.addEventListener('dragleave', () => {
      element.classList.remove('over');
    });

    element.addEventListener('drop', (event) => {
      event.preventDefault();
      element.classList.remove('over');
      const cardId = event.dataTransfer.getData('text/plain');
      this.onDrop(cardId, this.objective.id);
    });

    const attachedArea = element.querySelector('.attached');
    this.objective.attached.forEach((card) => {
      const attachedCard = document.createElement('div');
      attachedCard.className = 'objective-card';
      attachedCard.title = `${card.name} • ${card.type} • ${card.type === 'minion' ? 'PV ' + card.hp : 'Pouvoir'}`;
      attachedCard.innerHTML = `
        <div class="objective-card__label">${card.name}</div>
      `;
      const attachedLabel = attachedCard.querySelector('.objective-card__label');
      if (window.getCardTypeGradient) {
        attachedLabel.style.setProperty('--card-type-gradient', window.getCardTypeGradient(card));
      }

      const previewCard = document.getElementById('global-card-preview') || document.createElement('div');
      if (!previewCard.id) {
        previewCard.id = 'global-card-preview';
        previewCard.className = 'objective-card__preview';
        document.body.appendChild(previewCard);
      }

      const updatePreviewContent = () => {
        previewCard.className = 'objective-card__preview ' + (card.type === 'power' ? 'is-power' : (card.rarity === 'rare' ? 'is-rare' : 'is-common') + ' is-minion');
        previewCard.innerHTML = card.type === 'power'
          ? '<div class="card-name">' + card.name + '</div><div class="card-art">PO</div><div class="card-inf"><span>Effet</span><span class="badge">✦</span></div>'
          : '<div class="card-name">' + card.name + '</div><div class="card-art">MI</div><div class="card-inf"><span>PV</span><span class="badge">' + (card.hp || 1) + '</span></div>';
      };

      updatePreviewContent();

      const positionPreview = () => {
        const rect = attachedCard.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top;
        previewCard.style.left = `${x}px`;
        previewCard.style.top = `${Math.max(24, y - 140)}px`;
      };

      attachedCard.addEventListener('mouseenter', () => {
        previewCard.style.opacity = '1';
        previewCard.style.transform = 'translate(-50%, -8px) scale(1.04)';
        positionPreview();
      });
      attachedCard.addEventListener('mouseleave', () => {
        previewCard.style.opacity = '0';
        previewCard.style.transform = 'translate(-50%, 18px) scale(0.92)';
      });
      attachedArea.appendChild(attachedCard);
    });

    const currentValue = objectiveProgressValue(this.objective);
    const percentage = objectiveThreshold <= 0 ? 100 : Math.min(100, Math.max(0, Math.round((currentValue / objectiveThreshold) * 100)));
    const meter = element.querySelector('.meter');
    meter.setAttribute('role', 'progressbar');
    meter.setAttribute('aria-label', `Progression : ${targetText}`);
    meter.setAttribute('aria-valuemin', '0');
    meter.setAttribute('aria-valuemax', String(Math.max(0, objectiveThreshold)));
    meter.setAttribute('aria-valuenow', String(Math.min(currentValue, objectiveThreshold)));
    meter.querySelector('i').style.width = percentage + '%';

    return element;
  }
}

window.ObjectiveComponent = ObjectiveComponent;
window.objectiveProgressValue = objectiveProgressValue;
