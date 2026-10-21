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
    popup: document.getElementById('popup')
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
    selectedCardIndex: -1,
    audioContext: null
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

    const now = state.audioContext.currentTime;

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
        effect: { type: 'wound-random', amount: 1, label: '1 blessure aléatoire' },
        reward: { type: 'draw', count: 1 }
      },
      {
        title: 'Étude du camp',
        mode: 'sum-domain',
        domain: 'science',
        threshold: 7,
        effect: { type: 'main-threshold', amount: 1, label: '+1 pression sur le principal tant que l’objectif reste incomplet' },
        reward: { type: 'reduce-main', amount: 1, label: '−1 difficulté principale' }
      },
      {
        title: 'Forge du camp',
        mode: 'sum-domain',
        domain: 'travail',
        threshold: 7,
        effect: null,
        reward: { type: 'draw', count: 1 }
      },
      {
        title: 'Périmètre vital',
        mode: 'sum-hp',
        threshold: 12,
        effect: { type: 'wound-random', amount: 1, label: '1 blessure aléatoire' },
        reward: { type: 'draw', count: 1 }
      },
      {
        title: 'Flux global',
        mode: 'sum-total',
        threshold: 12,
        effect: { type: 'main-threshold', amount: 2, label: '+2 pression sur le principal tant que l’objectif reste incomplet' },
        reward: { type: 'draw', count: 1 }
      },
      {
        title: 'Rangée de soldats',
        mode: 'count-minions',
        threshold: 4,
        effect: null,
        reward: { type: 'draw', count: 1 }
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
      reward: config.reward || { type: 'draw', count: 1 },
      effect: config.effect
    };
  }

  async function loadLevel(level){
    state.level = level;
    state.turn = 1;
    state.completedSecondaryCount = 0;
    state.secondaryObjectiveGeneration = 4;
    state.status = 'playing';
    state.objectives = [createMainObjective(level)];
    for (let i = 0; i < 4; i += 1) {
      state.objectives.push(createSecondaryObjective(level, i));
    }
    log(`Niveau ${level} : la promesse se rapproche...`);
  }

  function drawToHand(count, renderAfter = true){
    for(let i = 0; i < count; i += 1){
      if(state.deck.length === 0){
        if(state.discard.length === 0) break;
        state.deck = state.discard.splice(0);
        shuffle(state.deck);
        log('Mélange du discard dans le deck');
      }

      const card = state.deck.shift();
      if(card) state.hand.push(card);
    }
    if (renderAfter) render();
  }

  function renderStats(){
    ui.level.textContent = String(state.level);
    ui.turnCount.textContent = String(state.turn);
    ui.deckCount.textContent = String(state.deck.length);
    ui.discardCount.textContent = String(state.discard.length);
    ui.deckCount2.textContent = String(state.deck.length);
    ui.endTurnBtn.disabled = state.status !== 'playing';
    ui.endTurnBtn.setAttribute('aria-disabled', String(state.status !== 'playing'));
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
    bindHoverHandlers();
  }

  function bindHoverHandlers(){
    const handContainer = ui.hand;
    if(handContainer && !handContainer._hoverHandlerAdded){
      handContainer._hoverHandlerAdded = true;
      handContainer.addEventListener('pointermove', (event) => {
        const cards = Array.from(handContainer.querySelectorAll('.card'));
        if(cards.length === 0) return;

        let bestIndex = 0;
        let bestDistance = Infinity;

        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const centerX = rect.left + rect.width / 2;
          const distance = Math.abs(centerX - event.clientX);
          if(distance < bestDistance){
            bestDistance = distance;
            bestIndex = index;
          }
        });

        cards.forEach((card, index) => {
          card.classList.toggle('hovered', index === bestIndex);
        });

        applyHandTransforms();
      });

      handContainer.addEventListener('pointerleave', () => {
        const cards = Array.from(handContainer.querySelectorAll('.card'));
        cards.forEach((card) => card.classList.remove('hovered'));
        applyHandTransforms();
      });
    }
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
  }

  function getObjectiveById(objectiveId){
    return state.objectives.find((objective) => objective.id === objectiveId);
  }

  function clearDragState(){
    document.querySelectorAll('.card.dragging').forEach((card) => card.classList.remove('dragging'));
    document.querySelectorAll('.objective.over').forEach((objective) => objective.classList.remove('over'));
  }

  function handleDrop(cardId, objectiveId){
    if (state.status !== 'playing' || !cardId || !objectiveId) return;

    const objective = getObjectiveById(objectiveId);
    if (!objective || objective.status !== 'active') return;

    const card = getCardById(cardId);
    if (!card) return;
    if (card.type !== 'minion') {
      log('Un pouvoir ne peut pas être affecté à un objectif.');
      return;
    }

    const cardIndex = state.hand.findIndex((item) => item.id === cardId);
    if(cardIndex === -1) return;

    const [removedCard] = state.hand.splice(cardIndex, 1);
    objective.attached.push(removedCard);
    state.selectedCardIndex = -1;
    log(`${removedCard.name} affecté à ${objective.title}`);
    playSfx('play');
    render();
    const placedObjective = document.getElementById('obj-' + objectiveId);
    if (placedObjective) {
      placedObjective.classList.add('is-card-drop');
      window.setTimeout(() => placedObjective.classList.remove('is-card-drop'), 560);
    }
  }

  function activateCard(cardId){
    if (state.status !== 'playing') return;
    const cardIndex = state.hand.findIndex((item) => item.id === cardId);
    if (cardIndex < 0) return;

    const card = state.hand[cardIndex];
    if (card.type !== 'power' || !card.effect) return;
    const action = card.effect.action;
    if (!['draw', 'boost-domain', 'return-to-hand'].includes(action)) {
      log(`${card.name} : effet non disponible dans ce prototype.`);
      return;
    }

    const [usedCard] = state.hand.splice(cardIndex, 1);
    state.discard.push(usedCard);
    state.selectedCardIndex = -1;

    if (action === 'draw') {
      const count = card.effect.count || 1;
      drawToHand(count, false);
      log(`${card.name} : pioche ${count} carte${count > 1 ? 's' : ''}.`);
    }

    if (action === 'boost-domain') {
      const domain = card.effect.domain;
      const value = card.effect.value || 1;
      let boostedCount = 0;
      state.objectives.forEach((objective) => {
        objective.attached.forEach((minion) => {
          if (minion.type === 'minion' && Object.prototype.hasOwnProperty.call(minion.domains, domain)) {
            minion.domains[domain] += value;
            boostedCount += 1;
          }
        });
      });
      log(boostedCount
        ? `${card.name} : +${value} ${domain} sur ${boostedCount} minion${boostedCount > 1 ? 's' : ''} présent${boostedCount > 1 ? 's' : ''}.`
        : `${card.name} : aucun minion sur le terrain à renforcer.`);
    }

    if (action === 'return-to-hand') {
      const count = card.effect.count || 1;
      const recoverable = state.discard.filter((item) => item.type === 'minion').slice(0, count);
      recoverable.forEach((minion) => {
        const discardIndex = state.discard.findIndex((item) => item.id === minion.id);
        if (discardIndex >= 0) state.discard.splice(discardIndex, 1);
        state.hand.push(minion);
      });
      log(recoverable.length
        ? `${card.name} : ${recoverable.length} minion${recoverable.length > 1 ? 's' : ''} revient dans la main.`
        : `${card.name} : aucun minion dans la défausse à récupérer.`);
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

  function applyObjectiveReward(objective){
    const reward = objective.reward;
    if (!reward) return;

    if (reward.type === 'draw') {
      drawToHand(reward.count || 1, false);
      log(`${objective.title} : pioche ${reward.count || 1} carte.`);
      return;
    }

    if (reward.type === 'reduce-main') {
      const mainObjective = state.objectives.find((item) => item.type === 'main');
      if (!mainObjective) return;
      const amount = reward.amount || 1;
      mainObjective.baseThreshold = Math.max(0, mainObjective.baseThreshold - amount);
      mainObjective.condition.threshold = Math.max(0, mainObjective.condition.threshold - amount);
      log(`${objective.title} : difficulté principale −${amount}.`);
    }
  }

  function resolveSecondaryObjective(objective){
    if (!objective || objective.status !== 'active' || !isObjectiveComplete(objective)) return false;

    objective.status = 'completed';
    state.completedSecondaryCount += 1;
    const attached = objective.attached.slice();
    state.discard.push(...attached);
    objective.attached = [];
    applyObjectiveReward(objective);
    log(`Objectif secondaire validé : ${objective.title}`);
    playSfx('secondary');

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
      card.hp = card.maxHp;
      card.status = 'active';
      state.discard.push(card);
    });
    state.exhausted = [];

    log('Objectif principal validé ! La promesse se rapproche.');
    playSfx('main');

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
      log(`${objective.title} : ${target.name} reçoit ${amount} blessure.`);

      if (target.hp <= 0) {
        target.status = 'exhausted';
        state.exhausted.push(target);
        objective.attached = objective.attached.filter((card) => card.id !== target.id);
        log(`${target.name} est épuisé et retiré de l'objectif.`);
      }
      return;
    }

    if (effect.type === 'main-threshold') {
      const amount = effect.amount || 1;
      log(`${objective.title} : pression de +${amount} sur le principal tant que cet objectif reste incomplet.`);
    }
  }

  function updateMainPressure(pressuredObjectives){
    const mainObjective = state.objectives.find((objective) => objective.type === 'main');
    if (!mainObjective || mainObjective.status !== 'active') return;

    const pressure = pressuredObjectives.reduce((total, objective) => {
      if (objective.status !== 'active' || !objective.attached.length || isObjectiveComplete(objective)) return total;
      if (objective.effect && objective.effect.type === 'main-threshold') {
        return total + (objective.effect.amount || 1);
      }
      return total;
    }, 0);

    mainObjective.condition.threshold = Math.max(0, mainObjective.baseThreshold + pressure);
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
    log('Défaite : il ne reste aucun minion vivant pour poursuivre les objectifs.');
    render();
    showPopup('Défaite', [{ label: 'Recommencer', action: restartRun }]);
    return true;
  }

  function resolveEndOfTurn(){
    const turnLevel = state.level;
    const activeSecondaries = state.objectives.filter((objective) => objective.type === 'secondary' && objective.status === 'active');

    activeSecondaries.forEach((objective) => resolveSecondaryObjective(objective));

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
  }

  function endTurn(){
    if (state.status !== 'playing') return;
    const turnLevel = state.level;
    resolveEndOfTurn();
    if (state.status !== 'playing' || state.level !== turnLevel) return;

    state.turn += 1;
    drawToHand(Math.max(0, 5 - state.hand.length), false);
    render();
  }

  function showPopup(title, choices){
    ui.popup.innerHTML = '';
    ui.popup.setAttribute('role', 'dialog');
    ui.popup.setAttribute('aria-modal', 'true');
    const titleElement = document.createElement('div');
    titleElement.className = 'title';
    titleElement.textContent = title;
    ui.popup.appendChild(titleElement);

    if(choices && choices.length){
      const choiceRow = document.createElement('div');
      choiceRow.className = 'choices';

      choices.forEach((choice) => {
        const button = document.createElement('button');
        button.className = 'choice';
        button.textContent = choice.label;
        button.addEventListener('click', choice.action);
        choiceRow.appendChild(button);
      });

      ui.popup.appendChild(choiceRow);
    }

    ui.popup.classList.add('show');
    const firstChoice = ui.popup.querySelector('button.choice');
    if (firstChoice) firstChoice.focus();
  }

  function hidePopup(){
    ui.popup.classList.remove('show');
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
    const center = (cards.length - 1) / 2;
    const offsetStep = 46;

    cards.forEach((card, index) => {
      const offset = index - center;
      const tx = offset * offsetStep;
      let scale = 1;

      if(card.classList.contains('dragging')){
        scale = 1;
      } else if(card.classList.contains('hovered') || card.classList.contains('selected') || index === state.selectedCardIndex){
        scale = card.classList.contains('selected') ? 1.04 : 1.02;
        card.style.zIndex = String(200 + index);
      } else {
        card.style.zIndex = String(100 + index);
      }

      card.style.transform = `translateX(${tx}px) scale(${scale})`;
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
    render();
  }

  init();
  window.__PROTO = { state, endTurn, activateCard, restartRun };
})();
