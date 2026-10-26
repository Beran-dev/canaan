// Prototype minimal: deck, hand, objectives, drag-drop, level progression
(function(){
  const ui = {
    level: document.getElementById('level'),
    turnCount: document.getElementById('turn-count'),
    deckCount: document.getElementById('deck-count'),
    discardCount: document.getElementById('discard-count'),
    deckCount2: document.getElementById('deck-count-2'),
    objectives: document.getElementById('objectives'),
    hand: document.getElementById('hand-cards'),
    log: document.getElementById('log'),
    endTurnBtn: document.getElementById('end-turn-btn'),
    enableAudioBtn: document.getElementById('enable-audio'),
    popup: document.getElementById('popup'),
    popupBackdrop: document.getElementById('popup-backdrop'),
    effectFeedback: document.getElementById('effect-feedback')
  };

  const DOMAINS = ['guerre', 'science', 'travail'];

  const state = {
    level: 1,
    turn: 1,
    deck: [],
    discard: [],
    exhausted: [],
    hand: [],
    objectives: [],
    completedSecondaryCount: 0,
    secondaryObjectiveGeneration: 0,
    status: 'playing',
    resolvingTurn: false,
    selectedCardIndex: -1,
    audioContext: null,
    pendingFeedback: []
  };

  function cloneDomains(values = {}) {
    return { guerre: 0, science: 0, travail: 0, ...values };
  }

  function domainLabel(domain) {
    if (!domain) return 'Total';
    return domain.charAt(0).toUpperCase() + domain.slice(1);
  }

  function sumDomain(cards, domain) {
    return cards.reduce((sum, card) => sum + ((card && card.domains && card.domains[domain]) || 0), 0);
  }

  function totalInfluence(card) {
    if (!card || !card.domains) return 0;
    return Object.values(card.domains).reduce((sum, value) => sum + (Number(value) || 0), 0);
  }

  function objectiveProgressValue(objective) {
    const cards = objective.attached || [];
    if (!objective.condition) {
      return cards.reduce((sum, card) => sum + totalInfluence(card), 0);
    }

    if (objective.condition.mode === 'sum-domain') {
      return sumDomain(cards, objective.condition.domain);
    }

    if (objective.condition.mode === 'sum-total') {
      return cards.reduce((sum, card) => sum + totalInfluence(card), 0);
    }

    if (objective.condition.mode === 'count-minions') {
      return cards.filter((card) => card.type === 'minion').length;
    }

    if (objective.condition.mode === 'sum-hp') {
      return cards.reduce((sum, card) => sum + (Number(card && card.hp) || 0), 0);
    }

    return 0;
  }

  function initAudio(){
    if(state.audioContext) return;
    try {
      state.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      state.audioContext = null;
    }
  }

  function playSfx(name, opts = {}){
    initAudio();
    if(!state.audioContext) return;
    if (state.audioContext.state === 'suspended') state.audioContext.resume().catch(() => {});

    const now = state.audioContext.currentTime;

    if (name === 'draw' || name === 'reward' || name === 'power' || name === 'damage' || name === 'pressure' || name === 'exhausted' || name === 'defeat') {
      const profiles = {
        draw: { notes: [660, 880], wave: 'sine', peak: 0.09, duration: 0.2 },
        reward: { notes: [740, 988], wave: 'triangle', peak: 0.12, duration: 0.28 },
        power: { notes: [420, 760], wave: 'sawtooth', peak: 0.07, duration: 0.22 },
        damage: { notes: [190, 130], wave: 'triangle', peak: 0.1, duration: 0.24 },
        pressure: { notes: [240, 180], wave: 'sawtooth', peak: 0.07, duration: 0.32 },
        exhausted: { notes: [160], wave: 'triangle', peak: 0.1, duration: 0.34 },
        defeat: { notes: [330, 247, 165], wave: 'triangle', peak: 0.12, duration: 0.62 }
      };
      const profile = profiles[name];
      profile.notes.forEach((frequency, index) => {
        const oscillator = state.audioContext.createOscillator();
        const gain = state.audioContext.createGain();
        const start = now + index * (profile.duration / (profile.notes.length + 0.2));
        oscillator.type = profile.wave;
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(profile.peak, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + profile.duration);
        oscillator.connect(gain);
        gain.connect(state.audioContext.destination);
        oscillator.start(start);
        oscillator.stop(start + profile.duration + 0.02);
      });
      return;
    }

    if(name === 'play'){
      const oscillator = state.audioContext.createOscillator();
      const gain = state.audioContext.createGain();
      oscillator.type = 'sine';
      oscillator.frequency.value = opts.freq || 640;
      gain.gain.value = 0.0001;
      oscillator.connect(gain);
      gain.connect(state.audioContext.destination);
      gain.gain.linearRampToValueAtTime(0.12, now + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      oscillator.start(now);
      oscillator.stop(now + 0.2);
      return;
    }

    if(name === 'secondary'){
      const oscillator = state.audioContext.createOscillator();
      const gain = state.audioContext.createGain();
      oscillator.type = 'triangle';
      oscillator.frequency.value = opts.freq || 840;
      oscillator.connect(gain);
      gain.connect(state.audioContext.destination);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      oscillator.start(now);
      oscillator.stop(now + 0.32);
      return;
    }

    if(name === 'main'){
      const toneA = state.audioContext.createOscillator();
      const toneB = state.audioContext.createOscillator();
      const gain = state.audioContext.createGain();
      toneA.type = 'sine';
      toneB.type = 'sine';
      toneA.frequency.value = 560;
      toneB.frequency.value = 760;
      gain.gain.value = 0.0001;
      const merger = state.audioContext.createGain();
      toneA.connect(merger);
      toneB.connect(merger);
      merger.connect(gain);
      gain.connect(state.audioContext.destination);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      toneA.start(now);
      toneB.start(now);
      toneA.stop(now + 0.5);
      toneB.stop(now + 0.5);
    }
  }

  function shuffle(items){
    for(let i = items.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
  }

  function createMinion(id, name, domains, hp, rarity = 'common') {
    return {
      id,
      name,
      type: 'minion',
      rarity,
      domains: cloneDomains(domains),
      baseDomains: cloneDomains(domains),
      hp,
      maxHp: hp,
      status: 'active'
    };
  }

  function createPower(id, name, effect, rarity = 'common') {
    return {
      id,
      name,
      type: 'power',
      exhaustOnUse: effect.action === 'boost-domain',
      rarity,
      domains: cloneDomains(),
      effect,
      status: 'ready'
    };
  }

  function createDeck(){
    const cards = [
      createMinion('m1', 'Pion d’escouade', { guerre: 3, science: 0, travail: 0 }, 2),
      createMinion('m2', 'Gardien du fossé', { guerre: 2, science: 0, travail: 1 }, 4),
      createMinion('m3', 'Champion de la route', { guerre: 4, science: 0, travail: 0 }, 3),
      createMinion('m4', 'Héraut de bataille', { guerre: 2, science: 1, travail: 0 }, 2),
      createMinion('m5', 'Archiviste du camp', { guerre: 0, science: 3, travail: 0 }, 2),
      createMinion('m6', 'Veilleur du scriptorium', { guerre: 0, science: 4, travail: 0 }, 2),
      createMinion('m7', 'Ingénieur de la voie', { guerre: 0, science: 3, travail: 1 }, 3),
      createMinion('m8', 'Éclaireur des lueurs', { guerre: 1, science: 2, travail: 0 }, 2),
      createMinion('m9', 'Forgeron du pont', { guerre: 0, science: 0, travail: 3 }, 3),
      createMinion('m10', 'Bâtisseur de cité', { guerre: 0, science: 0, travail: 4 }, 4),
      createMinion('m11', 'Collecteur de rails', { guerre: 1, science: 0, travail: 3 }, 2),
      createMinion('m12', 'Scribe de la caravane', { guerre: 0, science: 2, travail: 2 }, 2),
      createPower('p1', 'Appel de la caravane', { action: 'draw', count: 2 }),
      createPower('p2', 'Consigne des armes', { action: 'boost-domain', domain: 'guerre', value: 2 }),
      createPower('p3', 'Analyse du terrain', { action: 'boost-domain', domain: 'science', value: 2 }),
      createPower('p4', 'Rituel de la pierre', { action: 'boost-domain', domain: 'travail', value: 2 }),
      createPower('p5', 'Renvoi au camp', { action: 'return-to-hand', count: 1 })
    ];

    return cards;
  }

  function log(message){
    const entry = document.createElement('div');
    entry.textContent = '> ' + message;
    ui.log.prepend(entry);
  }

  function queueEffectFeedback(type, message, targetIds = []) {
    state.pendingFeedback.push({ type, message, targetIds: Array.isArray(targetIds) ? targetIds : [targetIds] });
    initAudio();
    if (state.audioContext && state.audioContext.state === 'suspended') state.audioContext.resume().catch(() => {});
  }

  function flushEffectFeedback() {
    if (!state.pendingFeedback.length) return;
    const effects = state.pendingFeedback.splice(0);
    effects.forEach((effect, index) => {
      while (ui.effectFeedback.children.length >= 3) ui.effectFeedback.firstElementChild.remove();
      const toast = document.createElement('div');
      toast.className = `effect-toast effect-toast--${effect.type}`;
      toast.textContent = effect.message;
      ui.effectFeedback.appendChild(toast);
      window.setTimeout(() => toast.remove(), 2600);

      effect.targetIds.filter(Boolean).forEach((targetId) => {
        const target = targetId === 'board'
          ? document.getElementById('board')
          : targetId === 'hand'
            ? document.getElementById('hand')
            : document.getElementById('obj-' + targetId);
        if (!target) return;
        const className = `fx-${effect.type}`;
        target.classList.remove(className);
        void target.offsetWidth;
        target.classList.add(className);
        window.setTimeout(() => target.classList.remove(className), 950);
      });

      window.setTimeout(() => playSfx(effect.type), index * 150);
    });
  }

  function getCardById(id) {
    return state.hand.find((card) => card.id === id)
      || state.deck.find((card) => card.id === id)
      || state.discard.find((card) => card.id === id)
      || state.exhausted.find((card) => card.id === id)
      || null;
  }

  function createMainObjective(level) {
    const baseThreshold = 18 + (level - 1) * 2;
    return {
      id: 'main',
      type: 'main',
      title: 'Périmètre sacré',
      baseThreshold,
      condition: { mode: 'sum-total', threshold: baseThreshold },
      attached: [],
      status: 'active',
      requiredSecondaryCount: Math.min(3, 2 + Math.max(0, level - 2))
    };
  }

  function createSecondaryObjective(level, index, poolIndex = index) {
    const pool = [
      {
        title: 'Contrôle du champ',
        mode: 'sum-domain',
        domain: 'guerre',
        threshold: 7,
        effect: { type: 'wound-random', amount: 1, label: '1 blessure aléatoire' }
      },
      {
        title: 'Étude du camp',
        mode: 'sum-domain',
        domain: 'science',
        threshold: 7,
        effect: { type: 'main-threshold', amount: 1, label: '+1 pression sur le principal tant que l’objectif reste incomplet' }
      },
      {
        title: 'Forge du camp',
        mode: 'sum-domain',
        domain: 'travail',
        threshold: 7,
        effect: null
      },
      {
        title: 'Périmètre vital',
        mode: 'sum-hp',
        threshold: 12,
        effect: { type: 'wound-random', amount: 1, label: '1 blessure aléatoire' }
      },
      {
        title: 'Flux global',
        mode: 'sum-total',
        threshold: 12,
        effect: { type: 'main-threshold', amount: 2, label: '+2 pression sur le principal tant que l’objectif reste incomplet' }
      },
      {
        title: 'Rangée de soldats',
        mode: 'count-minions',
        threshold: 4,
        effect: null
      }
    ];

    const config = pool[poolIndex % pool.length];
    const levelOffset = Math.max(0, level - 1);

    return {
      id: 'sec' + index,
      type: 'secondary',
      title: config.title,
      meta: { desc: config.title },
      condition: {
        mode: config.mode,
        domain: config.domain,
        threshold: config.threshold + levelOffset
      },
      attached: [],
      status: 'active',
      effect: config.effect
    };
  }

  async function loadLevel(level){
    // Reinforcements last for the current level, including in hand and discard.
    [state.hand, state.deck, state.discard, state.exhausted].forEach((zone) => {
      zone.forEach((card) => {
        if (card.type === 'minion') card.domains = cloneDomains(card.baseDomains);
      });
    });
    state.level = level;
    state.turn = 1;
    state.completedSecondaryCount = 0;
    state.secondaryObjectiveGeneration = 4;
    state.status = 'playing';
    state.objectives = [createMainObjective(level)];
    for (let i = 0; i < 4; i += 1) {
      state.objectives.push(createSecondaryObjective(level, i));
    }
    log(`NIVEAU ${level} · NOUVEL OBJECTIF`);
  }

  function drawToHand(count, renderAfter = true){
    let drawn = 0;
    for(let i = 0; i < count; i += 1){
      if(state.deck.length === 0){
        if(state.discard.length === 0) break;
        state.deck = state.discard.splice(0);
        shuffle(state.deck);
        log('PIOCHE · DÉFAUSSE MÉLANGÉE');
      }

      const card = state.deck.shift();
      if(card) {
        state.hand.push(card);
        drawn += 1;
      }
    }
    if (renderAfter) render();
    return drawn;
  }

  function renderStats(){
    ui.level.textContent = String(state.level);
    ui.turnCount.textContent = String(state.turn);
    ui.deckCount.textContent = String(state.deck.length);
    ui.discardCount.textContent = String(state.discard.length);
    document.getElementById('exhausted-count').textContent = String(state.exhausted.length);
    ui.deckCount2.textContent = String(state.deck.length);
    const canEndTurn = state.status === 'playing' && !state.resolvingTurn;
    ui.endTurnBtn.disabled = !canEndTurn;
    ui.endTurnBtn.setAttribute('aria-disabled', String(!canEndTurn));
  }

  function renderHand(){
    ui.hand.innerHTML = '';

    state.hand.forEach((card) => {
      const cardComponent = new CardComponent(card, {
        onSelect: (cardId) => {
          state.selectedCardIndex = state.hand.findIndex((item) => item.id === cardId);
          highlightSelected();
          applyHandTransforms();
        },
        onActivate: (cardId) => activateCard(cardId),
        onDragStart: () => applyHandTransforms(),
        onDragEnd: () => applyHandTransforms()
      });

      ui.hand.appendChild(cardComponent.render());
    });

    applyHandTransforms();
  }

  function renderObjectives(){
    document.querySelectorAll('.objective-card__preview').forEach((preview) => preview.remove());
    ui.objectives.innerHTML = '';

    state.objectives.forEach((objective) => {
      if (objective.type === 'main') objective.completedSecondaryCount = state.completedSecondaryCount;
      const objectiveComponent = new ObjectiveComponent(objective, {
        onDrop: handleDrop
      });
      ui.objectives.appendChild(objectiveComponent.render());
    });
  }

  function renderLog(){
    let summary = ui.log.querySelector('.log-summary');
    if (!summary) {
      summary = document.createElement('div');
      summary.className = 'log-summary';
    }
    summary.textContent = `Tour ${state.turn} • Main: ${state.hand.length} • Deck: ${state.deck.length} • Défausse: ${state.discard.length}`;
    ui.log.insertBefore(summary, ui.log.firstChild);
  }

  function render(){
    renderStats();
    renderHand();
    renderObjectives();
    renderLog();
    flushEffectFeedback();
  }

  function getObjectiveById(objectiveId){
    return state.objectives.find((objective) => objective.id === objectiveId);
  }

  function clearDragState(){
    document.querySelectorAll('.card.dragging').forEach((card) => card.classList.remove('dragging'));
    document.querySelectorAll('.objective.over').forEach((objective) => objective.classList.remove('over'));
  }

  function handleDrop(cardId, objectiveId){
    if (state.status !== 'playing' || state.resolvingTurn || !cardId || !objectiveId) return;

    const objective = getObjectiveById(objectiveId);
    if (!objective || objective.status !== 'active') return;

    const card = getCardById(cardId);
    if (!card) return;
    if (card.type !== 'minion') {
      log('ACTION IMPOSSIBLE · Un pouvoir ne se pose pas sur un objectif.');
      return;
    }

    const cardIndex = state.hand.findIndex((item) => item.id === cardId);
    if(cardIndex === -1) return;

    const [removedCard] = state.hand.splice(cardIndex, 1);
    objective.attached.push(removedCard);
    state.selectedCardIndex = -1;
    log(`POSE · ${removedCard.name} → ${objective.title}`);
    playSfx('play');
    render();
    const placedObjective = document.getElementById('obj-' + objectiveId);
    if (placedObjective) {
      placedObjective.classList.add('is-card-drop');
      window.setTimeout(() => placedObjective.classList.remove('is-card-drop'), 560);
    }
  }

  function activateCard(cardId){
    if (state.status !== 'playing' || state.resolvingTurn) return;
    const cardIndex = state.hand.findIndex((item) => item.id === cardId);
    if (cardIndex < 0) return;

    const card = state.hand[cardIndex];
    if (card.type !== 'power' || !card.effect) return;
    const action = card.effect.action;
    if (!['draw', 'boost-domain', 'return-to-hand'].includes(action)) {
      log(`INDISPONIBLE · ${card.name}`);
      return;
    }

    // Keep a power in hand when its effect has no legal target.
    if (action === 'boost-domain' && !state.objectives.some((objective) =>
      objective.status === 'active' && objective.attached.some((minion) =>
        minion.type === 'minion' && Object.prototype.hasOwnProperty.call(minion.domains, card.effect.domain)))) {
      log('POUVOIR CONSERVÉ · Affectez un minion avant de le renforcer.');
      return;
    }
    if (action === 'return-to-hand' && !state.discard.some((item) => item.type === 'minion')) {
      log('POUVOIR CONSERVÉ · Aucun minion dans la défausse.');
      return;
    }

    const [usedCard] = state.hand.splice(cardIndex, 1);
    if (usedCard.exhaustOnUse) {
      usedCard.status = 'exhausted';
      state.exhausted.push(usedCard);
      log('POUVOIR ÉPUISÉ · ' + usedCard.name + ' · retour au prochain niveau');
      queueEffectFeedback('exhausted', 'POUVOIR ÉPUISÉ · ' + usedCard.name, 'hand');
    } else {
      state.discard.push(usedCard);
    }
    state.selectedCardIndex = -1;

    if (action === 'draw') {
      const count = card.effect.count || 1;
      const drawn = drawToHand(count, false);
      log(`PIOCHE · +${drawn}`);
      queueEffectFeedback('draw', drawn ? `PIOCHE · +${drawn}` : 'PIOCHE · VIDE', 'hand');
    }

    if (action === 'boost-domain') {
      const domain = card.effect.domain;
      const value = card.effect.value || 1;
      let boostedCount = 0;
      const boostedObjectives = [];
      state.objectives.forEach((objective) => {
        let affected = false;
        objective.attached.forEach((minion) => {
          if (minion.type === 'minion' && Object.prototype.hasOwnProperty.call(minion.domains, domain)) {
            minion.domains[domain] += value;
            boostedCount += 1;
            affected = true;
          }
        });
        if (affected) boostedObjectives.push(objective.id);
      });
      log(boostedCount ? `POUVOIR · +${value} ${domainLabel(domain)} · ${boostedCount} minion${boostedCount > 1 ? 's' : ''}` : 'POUVOIR · AUCUNE CIBLE');
      queueEffectFeedback('power', boostedCount ? `POUVOIR · +${value} ${domainLabel(domain)}` : 'POUVOIR · AUCUNE CIBLE', boostedObjectives);
    }

    if (action === 'return-to-hand') {
      const count = card.effect.count || 1;
      const recoverable = state.discard.filter((item) => item.type === 'minion').slice(0, count);
      recoverable.forEach((minion) => {
        const discardIndex = state.discard.findIndex((item) => item.id === minion.id);
        if (discardIndex >= 0) state.discard.splice(discardIndex, 1);
        state.hand.push(minion);
      });
      log(recoverable.length ? `REPRISE · ${recoverable.length} MINION${recoverable.length > 1 ? 'S' : ''}` : 'REPRISE · AUCUNE CIBLE');
      queueEffectFeedback('power', recoverable.length
        ? `REPRISE · ${recoverable.length} MINION${recoverable.length > 1 ? 'S' : ''}`
        : 'Aucun minion à récupérer', recoverable.length ? 'hand' : []);
    }

    render();
  }

  function countCompletedSecondaryObjectives(){
    return state.completedSecondaryCount;
  }

  function isObjectiveComplete(objective){
    const currentValue = objectiveProgressValue(objective);
    const threshold = objective.condition && Number.isFinite(objective.condition.threshold) ? objective.condition.threshold : objective.threshold;
    return currentValue >= threshold;
  }

  function applyObjectiveRewardChoice(objective, choice){
    if (choice === 'draw') {
      const drawn = drawToHand(1, false);
      log(`RÉCOMPENSE · +${drawn} CARTE`);
      queueEffectFeedback('reward', drawn ? 'RÉCOMPENSE · +1 CARTE' : 'RÉCOMPENSE · PIOCHE VIDE', 'hand');
      return;
    }

    if (choice === 'reduce-main') {
      const mainObjective = state.objectives.find((item) => item.type === 'main');
      if (!mainObjective) return;
      mainObjective.baseThreshold = Math.max(0, mainObjective.baseThreshold - 1);
      mainObjective.condition.threshold = Math.max(0, mainObjective.condition.threshold - 1);
      log('RÉCOMPENSE · PRINCIPAL −1');
      queueEffectFeedback('reward', 'RÉCOMPENSE · PRINCIPAL −1', 'main');
    }
  }

  function resolveSecondaryObjective(objective){
    if (!objective || objective.status !== 'active' || !isObjectiveComplete(objective)) return false;

    objective.status = 'completed';
    state.completedSecondaryCount += 1;
    const attached = objective.attached.slice();
    state.discard.push(...attached);
    objective.attached = [];
    log(`SECONDAIRE VALIDÉ · ${objective.title}`);
    queueEffectFeedback('secondary', `SECONDAIRE · VALIDÉ · ${objective.title}`, 'board');

    const index = state.objectives.indexOf(objective);
    if (index >= 0) {
      const slot = index - 1;
      state.objectives[index] = createSecondaryObjective(state.level, slot, state.secondaryObjectiveGeneration);
      state.secondaryObjectiveGeneration += 1;
    }
    return true;
  }

  function onMainComplete(){
    const main = state.objectives.find((objective) => objective.type === 'main');
    if (!main || main.status !== 'active') return;
    main.status = 'completed';

    state.objectives.forEach((objective) => {
      if (objective && objective.attached && objective.attached.length) {
        state.discard.push(...objective.attached);
        objective.attached = [];
      }
    });

    state.exhausted.forEach((card) => {
      if (card.type === 'minion') card.hp = card.maxHp;
      card.status = card.type === 'power' ? 'ready' : 'active';
      state.discard.push(card);
    });
    state.exhausted = [];

    log(`PRINCIPAL VALIDÉ · NIVEAU ${state.level}`);
    queueEffectFeedback('main', `PRINCIPAL · VALIDÉ · NIV ${state.level}`, 'board');

    if (state.level >= 3) {
      state.status = 'won';
      render();
      showPopup('Victoire ! La Terre promise est atteinte.', [{ label: 'Recommencer', action: restartRun }]);
      return;
    }

    state.level += 1;
    loadLevel(state.level).then(() => {
      drawToHand(Math.max(0, 5 - state.hand.length), false);
      state.status = 'between-levels';
      render();
      showPopup('Niveau suivant !', [{
        label: 'Avancer',
        action: () => {
          state.status = 'playing';
          hidePopup();
        }
      }]);
    });
  }

  function applyObjectiveEffect(objective){
    if (!objective || objective.status !== 'active' || objective.type !== 'secondary') return;
    if (!objective.attached.length || !objective.effect || isObjectiveComplete(objective)) return;

    const effect = objective.effect;
    if (effect.type === 'wound-random') {
      const livingTargets = objective.attached.filter((card) => card && card.type === 'minion' && card.hp > 0);
      if (!livingTargets.length) return;
      const target = livingTargets[Math.floor(Math.random() * livingTargets.length)];
      const amount = effect.amount || 1;
      target.hp -= amount;
      log(`BLESSURE · ${target.name} −${amount} PV`);
      queueEffectFeedback('damage', `BLESSURE · ${target.name} · −${amount} PV`, objective.id);

      if (target.hp <= 0) {
        target.status = 'exhausted';
        state.exhausted.push(target);
        objective.attached = objective.attached.filter((card) => card.id !== target.id);
        log(`ÉPUISÉ · ${target.name}`);
        queueEffectFeedback('exhausted', `ÉPUISÉ · ${target.name}`, objective.id);
      }
      return;
    }

    if (effect.type === 'main-threshold') {
      const amount = effect.amount || 1;
      log(`PRESSION · ${objective.title} +${amount} PRINCIPAL`);
      queueEffectFeedback('pressure', `PRESSION · ${objective.title} · +${amount} PRINCIPAL`, 'main');
    }
  }

  function updateMainPressure(pressuredObjectives){
    const mainObjective = state.objectives.find((objective) => objective.type === 'main');
    if (!mainObjective || mainObjective.status !== 'active') return;
    const previousThreshold = mainObjective.condition.threshold;

    const pressure = pressuredObjectives.reduce((total, objective) => {
      if (objective.status !== 'active' || !objective.attached.length || isObjectiveComplete(objective)) return total;
      if (objective.effect && objective.effect.type === 'main-threshold') {
        return total + (objective.effect.amount || 1);
      }
      return total;
    }, 0);

    mainObjective.condition.threshold = Math.max(0, mainObjective.baseThreshold + pressure);
    if (mainObjective.condition.threshold < previousThreshold) {
      queueEffectFeedback('reward', `PRESSION LEVÉE · ${previousThreshold} → ${mainObjective.condition.threshold}`, 'main');
    }
  }

  function hasUsableMinion(){
    const isAvailable = (card) => card && card.type === 'minion' && card.hp > 0 && card.status !== 'exhausted';
    const availableInZones = [state.hand, state.deck, state.discard].some((zone) => zone.some(isAvailable));
    if (availableInZones) return true;

    return state.objectives.some((objective) => objective.status === 'active'
      && objective.attached.some(isAvailable));
  }

  function checkRunDefeat(){
    if (state.status !== 'playing') return false;
    const mainObjective = state.objectives.find((objective) => objective.type === 'main');
    if (!mainObjective || mainObjective.status !== 'active' || hasUsableMinion()) return false;

    state.status = 'lost';
    log('DÉFAITE · AUCUN MINION DISPONIBLE');
    queueEffectFeedback('defeat', 'DÉFAITE · AUCUN MINION', 'board');
    render();
    showPopup('Défaite', [{ label: 'Recommencer', action: restartRun }]);
    return true;
  }

  function finishEndOfTurn(activeSecondaries, turnLevel){
    const mainObjective = state.objectives.find((objective) => objective.type === 'main');
    if (mainObjective
      && mainObjective.status === 'active'
      && countCompletedSecondaryObjectives() >= mainObjective.requiredSecondaryCount
      && isObjectiveComplete(mainObjective)) {
      onMainComplete();
    }

    if (state.status !== 'playing' || state.level !== turnLevel) return;
    activeSecondaries.forEach((objective) => applyObjectiveEffect(objective));
    updateMainPressure(activeSecondaries);
    checkRunDefeat();
    if (state.status !== 'playing' || state.level !== turnLevel) return;

    state.turn += 1;
    const drawn = drawToHand(Math.max(0, 5 - state.hand.length), false);
    if (drawn) queueEffectFeedback('draw', `PIOCHE · +${drawn}`, 'hand');
    render();
  }

  function resolveRewardChoices(objectives, index, onComplete){
    if (index >= objectives.length) {
      onComplete();
      return;
    }

    const objective = objectives[index];
    showPopup(`Objectif validé : ${objective.title}`, [
      { label: 'PIOCHE +1', description: 'Piochez une carte. Si le deck est vide, la défausse est mélangée.', action: () => {
        applyObjectiveRewardChoice(objective, 'draw');
        hidePopup();
        render();
        resolveRewardChoices(objectives, index + 1, onComplete);
      }},
      { label: 'PRINCIPAL −1', description: 'Réduit de 1 le seuil de base du principal pour ce niveau.', action: () => {
        applyObjectiveRewardChoice(objective, 'reduce-main');
        hidePopup();
        render();
        resolveRewardChoices(objectives, index + 1, onComplete);
      }}
    ], 'RÉCOMPENSE · choisissez une option.');
  }

  function resolveEndOfTurn(){
    const turnLevel = state.level;
    const activeSecondaries = state.objectives.filter((objective) => objective.type === 'secondary' && objective.status === 'active');
    const resolved = activeSecondaries.filter((objective) => resolveSecondaryObjective(objective));
    if (resolved.length) {
      state.resolvingTurn = true;
      render();
      resolveRewardChoices(resolved, 0, () => {
        state.resolvingTurn = false;
        finishEndOfTurn(activeSecondaries, turnLevel);
      });
      return;
    }
    finishEndOfTurn(activeSecondaries, turnLevel);
  }

  function endTurn(){
    if (state.status !== 'playing' || state.resolvingTurn) return;
    resolveEndOfTurn();
  }

  function showPopup(title, choices, description = ''){
    ui.popup.innerHTML = '';
    ui.popup.setAttribute('role', 'dialog');
    ui.popup.setAttribute('aria-modal', 'true');
    const titleElement = document.createElement('div');
    titleElement.className = 'title';
    titleElement.textContent = title;
    ui.popup.appendChild(titleElement);

    if (description) {
      const descriptionElement = document.createElement('p');
      descriptionElement.className = 'popup-description';
      descriptionElement.textContent = description;
      ui.popup.appendChild(descriptionElement);
    }

    if(choices && choices.length){
      const choiceRow = document.createElement('div');
      choiceRow.className = 'choices';

      choices.forEach((choice) => {
        const button = document.createElement('button');
        button.className = 'choice';
        button.textContent = choice.label;
        button.title = choice.description || choice.label;
        button.setAttribute('aria-label', choice.description || choice.label);
        button.addEventListener('click', choice.action);
        choiceRow.appendChild(button);
      });

      ui.popup.appendChild(choiceRow);
    }

    ui.popup.classList.add('show');
    ui.popupBackdrop.classList.add('is-visible');
    const firstChoice = ui.popup.querySelector('button.choice');
    if (firstChoice) firstChoice.focus();
  }

  function hidePopup(){
    ui.popup.classList.remove('show');
    ui.popupBackdrop.classList.remove('is-visible');
    if (state.status === 'playing' && !state.resolvingTurn) focusGameControl();
  }

  function focusGameControl(){
    const firstCard = ui.hand.querySelector('.card');
    (firstCard || ui.endTurnBtn).focus();
  }

  function highlightSelected(){
    const cards = Array.from(ui.hand.querySelectorAll('.card'));
    cards.forEach((card) => card.classList.remove('selected'));

    const selectedCard = cards[state.selectedCardIndex];
    if(selectedCard) selectedCard.classList.add('selected');

    applyHandTransforms();
  }

  function applyHandTransforms(){
    const cards = Array.from(ui.hand.querySelectorAll('.card'));
    cards.forEach((card, index) => {
      const selected = card.classList.contains('selected') || index === state.selectedCardIndex;
      card.style.zIndex = selected ? '2' : '1';
      card.style.transform = selected ? 'translateY(-4px)' : '';
    });
  }

  function bindKeyboardControls(){
    document.addEventListener('keydown', (event) => {
      if (event.target.closest('input, select, textarea, button')) return;
      if(state.hand.length === 0) return;

      if(event.key === 'ArrowRight'){
        event.preventDefault();
        if(state.selectedCardIndex < 0) state.selectedCardIndex = 0;
        else state.selectedCardIndex = Math.min(state.hand.length - 1, state.selectedCardIndex + 1);
        highlightSelected();
      }

      if(event.key === 'ArrowLeft'){
        event.preventDefault();
        if(state.selectedCardIndex < 0) state.selectedCardIndex = 0;
        else state.selectedCardIndex = Math.max(0, state.selectedCardIndex - 1);
        highlightSelected();
      }

      if(event.key === 'Enter'){
        const selectedCard = state.hand[state.selectedCardIndex >= 0 ? state.selectedCardIndex : 0];
        if(selectedCard && selectedCard.type === 'power') activateCard(selectedCard.id);
      }

      if(/^\d$/.test(event.key)){
        const objectiveIndex = Number(event.key) - 1;
        const objective = state.objectives[objectiveIndex];
        const selectedCard = state.hand[state.selectedCardIndex >= 0 ? state.selectedCardIndex : 0];

        if(objective && selectedCard && selectedCard.type === 'minion'){
          handleDrop(selectedCard.id, objective.id);
        }
      }
    });
  }

  function bindUI(){
    ui.endTurnBtn.addEventListener('click', () => endTurn());
    document.getElementById('start-game-btn').addEventListener('click', () => {
      document.getElementById('welcome-screen').classList.add('is-hidden');
      state.status = 'playing';
      render();
      focusGameControl();
    });
    document.getElementById('help-btn').addEventListener('click', () => {
      showPopup('Comment jouer', [{ label: 'Reprendre', action: hidePopup }],
        'Affectez vos minions aux objectifs secondaires pour atteindre leurs conditions. Terminez le tour pour les résoudre : chaque secondaire validé vous laisse choisir entre piocher 1 carte et réduire de 1 le seuil du principal. Les secondaires occupés mais incomplets appliquent leur pression. Validez le quota de secondaires, puis remplissez l’objectif principal.');
    });
    if (ui.enableAudioBtn) {
      ui.enableAudioBtn.addEventListener('click', () => {
        initAudio();
        if(state.audioContext && state.audioContext.state === 'suspended'){
          state.audioContext.resume().then(() => log('Audio activé'));
        } else {
          log('Audio prêt');
        }
      });
    }
  }

  function restartRun(){
    state.level = 1;
    state.turn = 1;
    state.deck = createDeck();
    shuffle(state.deck);
    state.discard = [];
    state.exhausted = [];
    state.hand = [];
    state.objectives = [];
    state.completedSecondaryCount = 0;
    state.secondaryObjectiveGeneration = 0;
    state.selectedCardIndex = -1;
    state.resolvingTurn = false;
    state.status = 'playing';
    ui.log.innerHTML = '';
    hidePopup();

    loadLevel(1).then(() => {
      drawToHand(5, false);
      render();
    });
  }

  async function init(){
    state.deck = createDeck();
    shuffle(state.deck);
    state.discard = [];
    state.exhausted = [];
    state.hand = [];
    state.selectedCardIndex = -1;
    state.completedSecondaryCount = 0;
    state.status = 'playing';

    const themeSelect = document.getElementById('theme-select');
    if(themeSelect && window.ThemeManager){
      themeSelect.addEventListener('change', (event) => {
        window.ThemeManager.applyTheme(event.target.value);
      });
      window.ThemeManager.applyTheme(themeSelect.value || 'default');
    }

    await loadLevel(state.level);
    drawToHand(5);
    bindUI();
    bindKeyboardControls();
    state.status = 'intro';
    render();
  }

  init();
  window.__PROTO = { state, endTurn, activateCard, restartRun };
})();
