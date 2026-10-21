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
    drawBtn: document.getElementById('draw-btn'),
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
      createMinion('m12', 'Scribe de la caravane', { guerre: 0, science: 2, travail: 2 }, 2)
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
    return {
      id: 'main',
      type: 'main',
      title: 'Périmètre sacré',
      condition: { mode: 'sum-total', threshold: 18 + (level - 1) * 2 },
      attached: [],
      status: 'active',
      requiredSecondaryCount: Math.min(3, 2 + Math.max(0, level - 2))
    };
  }

  function createSecondaryObjective(level, index) {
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
        effect: { type: 'main-threshold', amount: 1, label: '+1 difficulté principale' }
      },
      {
        title: 'Forge du camp',
        mode: 'sum-domain',
        domain: 'travail',
        threshold: 7,
        effect: { type: 'draw', amount: 1, label: '+1 carte' }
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
        effect: { type: 'main-threshold', amount: 2, label: '+2 difficulté principale' }
      },
      {
        title: 'Rangée de soldats',
        mode: 'count-minions',
        threshold: 4,
        effect: { type: 'draw', amount: 1, label: '+1 carte' }
      }
    ];

    const config = pool[index % pool.length];
    const levelOffset = Math.max(0, level - 1);

    return {
      id: 'sec' + index,
      type: 'secondary',
      title: config.title,
      condition: {
        mode: config.mode,
        domain: config.domain,
        threshold: config.threshold + levelOffset
      },
      attached: [],
      status: 'active',
      reward: { type: 'draw', count: 1 },
      effect: config.effect
    };
  }

  async function loadLevel(level){
    state.level = level;
    state.turn = 1;
    state.objectives = [createMainObjective(level)];
    for (let i = 0; i < 6; i += 1) {
      state.objectives.push(createSecondaryObjective(level, i));
    }
    log(`Niveau ${level} : la promesse se rapproche...`);
  }

  function drawToHand(count){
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
    render();
  }

  function renderStats(){
    ui.level.textContent = String(state.level);
    ui.turnCount.textContent = String(state.turn);
    ui.deckCount.textContent = String(state.deck.length);
    ui.discardCount.textContent = String(state.discard.length);
    ui.deckCount2.textContent = String(state.deck.length);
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
      const objectiveComponent = new ObjectiveComponent(objective, {
        onDrop: handleDrop
      });
      ui.objectives.appendChild(objectiveComponent.render());
    });
  }

  function renderLog(){
    ui.log.innerHTML = `<div>Tour ${state.turn} • Main: ${state.hand.length} • Deck: ${state.deck.length} • Défausse: ${state.discard.length}</div>`;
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
    if(!cardId || !objectiveId) return;

    const objective = getObjectiveById(objectiveId);
    if(!objective) return;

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
    log(`${removedCard.name} affecté à ${objective.title}`);
    playSfx('play');
    render();
    const placedObjective = document.getElementById('obj-' + objectiveId);
    if (placedObjective) {
      placedObjective.classList.add('is-card-drop');
      window.setTimeout(() => placedObjective.classList.remove('is-card-drop'), 560);
    }
    checkObjectives();
  }

  function activateCard(cardId){
    const card = getCardById(cardId);
    if(!card || card.type !== 'power') return;

    const cardIndex = state.hand.findIndex((item) => item.id === cardId);
    if(cardIndex !== -1) {
      const [usedCard] = state.hand.splice(cardIndex, 1);
      state.discard.push(usedCard);
    }

    if(card.effect.action === 'draw'){
      drawToHand(card.effect.count || 1);
      log(`${card.name} : pioche ${card.effect.count || 1}`);
    }

    if(card.effect.action === 'boost-domain'){
      const domain = card.effect.domain;
      const value = card.effect.value || 1;
      state.hand.forEach((minion) => {
        if(minion.type === 'minion') minion.domains[domain] += value;
      });
      state.objectives.forEach((objective) => {
        objective.attached.forEach((minion) => {
          if (minion.type === 'minion') minion.domains[domain] += value;
        });
      });
      log(`${card.name} : +${value} ${domain} sur les minions`);
    }

    if(card.effect.action === 'return-to-hand'){
      const recoverable = state.discard.filter((item) => item.type === 'minion').slice(0, card.effect.count || 1);
      recoverable.forEach((minion) => {
        const discardIndex = state.discard.findIndex((item) => item.id === minion.id);
        if (discardIndex >= 0) state.discard.splice(discardIndex, 1);
        state.hand.push(minion);
      });
      log(`${card.name} : retour d'un minion dans la main`);
    }

    render();
    checkObjectives();
  }

  function countCompletedSecondaryObjectives(){
    return state.objectives.filter((objective) => objective.type === 'secondary' && objective.status === 'completed').length;
  }

  function isObjectiveComplete(objective){
    const currentValue = objectiveProgressValue(objective);
    const threshold = objective.condition && objective.condition.threshold ? objective.condition.threshold : objective.threshold;
    return currentValue >= threshold;
  }

  function checkObjectives(){
    state.objectives.forEach((objective, index) => {
      if (objective.status !== 'active') return;

      if (objective.type === 'main') {
        const completedSecondaries = countCompletedSecondaryObjectives();
        const neededSecondaries = objective.requiredSecondaryCount || 2;
        if (completedSecondaries < neededSecondaries) return;
      }

      if (isObjectiveComplete(objective)) {
        objective.status = 'resolving';
        const objectiveElement = document.getElementById('obj-' + objective.id);
        if (objectiveElement) objectiveElement.classList.add('is-completing');
        window.setTimeout(() => {
          if (objective.type === 'secondary') {
            onSecondaryComplete(index);
          } else {
            onMainComplete();
          }
        }, 700);
      }
    });
  }

  function onSecondaryComplete(index){
    const objective = state.objectives[index];
    if (!objective || objective.status !== 'resolving') return;
    objective.status = 'completed';

    const attached = objective.attached.slice();
    state.discard.push(...attached);
    objective.attached = [];
    log(`Objectif secondaire validé : ${objective.title}`);
    playSfx('secondary');

    if (objective.reward && objective.reward.type === 'draw') {
      drawToHand(objective.reward.count || 1);
    }

    state.objectives[index] = createSecondaryObjective(state.level, index);
    render();
    showPopup('Objectif validé', [{ label: 'Continuer', action: () => hidePopup() }]);
    checkObjectives();
  }

  function onMainComplete(){
    const main = state.objectives[0];
    if (!main || main.status !== 'resolving') return;
    main.status = 'completed';

    state.objectives.forEach((objective) => {
      if (objective && objective.attached && objective.attached.length) {
        state.discard.push(...objective.attached);
        objective.attached = [];
      }
    });

    log('Objectif principal validé ! La promesse est atteinte.');
    playSfx('main');

    state.level += 1;
    loadLevel(state.level).then(() => {
      drawToHand(2);
      render();
      showPopup('Niveau suivant !', [{ label: 'Avancer', action: () => hidePopup() }]);
    });
  }

  function applyObjectivePenalty(objective){
    if (!objective || !objective.attached.length) return;

    const target = objective.attached[Math.floor(Math.random() * objective.attached.length)];
    if (target && target.type === 'minion') {
      target.hp -= 1;
      if (target.hp <= 0) {
        target.status = 'exhausted';
        state.exhausted.push(target);
        objective.attached = objective.attached.filter((card) => card.id !== target.id);
        log(`${target.name} a été épuisé par ${objective.title}`);
      } else {
        log(`${target.name} a pris 1 blessure sur ${objective.title}`);
      }
    }
  }

  function applyObjectiveEffects(){
    const mainObjective = state.objectives.find((objective) => objective.type === 'main');

    state.objectives.forEach((objective) => {
      if (!objective || objective.status !== 'active' || objective.type === 'main') return;
      if (objective.attached.length === 0 || !objective.effect) return;
      if (isObjectiveComplete(objective)) return;

      const effect = objective.effect;

      if (effect.type === 'wound-random') {
        const livingTargets = objective.attached.filter((card) => card && card.type === 'minion' && card.hp > 0);
        if (!livingTargets.length) return;
        const target = livingTargets[Math.floor(Math.random() * livingTargets.length)];
        target.hp -= effect.amount || 1;
        log(`${objective.title} : ${target.name} reçoit ${effect.amount || 1} blessure.`);

        if (target.hp <= 0) {
          target.status = 'exhausted';
          state.exhausted.push(target);
          objective.attached = objective.attached.filter((card) => card.id !== target.id);
          log(`${target.name} est épuisé et retiré de l'objectif.`);
        }
      }

      if (effect.type === 'main-threshold') {
        if (mainObjective) {
          mainObjective.condition.threshold += effect.amount || 1;
          log(`${objective.title} : difficulté principale +${effect.amount || 1}.`);
        }
      }

      if (effect.type === 'draw') {
        drawToHand(effect.amount || 1);
        log(`${objective.title} : +${effect.amount || 1} carte.`);
      }
    });
  }

  function endTurn(){
    state.turn += 1;

    if (state.hand.length < 5) {
      drawToHand(1);
    }

    applyObjectiveEffects();
    render();
    checkObjectives();
  }

  function showPopup(title, choices){
    ui.popup.innerHTML = '';
    const titleElement = document.createElement('div');
    titleElement.className = 'title';
    titleElement.textContent = title;
    ui.popup.appendChild(titleElement);

    if(choices && choices.length){
      const choiceRow = document.createElement('div');
      choiceRow.className = 'choices';

      choices.forEach((choice) => {
        const button = document.createElement('div');
        button.className = 'choice';
        button.textContent = choice.label;
        button.addEventListener('click', choice.action);
        choiceRow.appendChild(button);
      });

      ui.popup.appendChild(choiceRow);
    }

    ui.popup.classList.add('show');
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
      if(state.hand.length === 0) return;

      if(event.key === 'ArrowRight'){
        if(state.selectedCardIndex < 0) state.selectedCardIndex = 0;
        else state.selectedCardIndex = Math.min(state.hand.length - 1, state.selectedCardIndex + 1);
        highlightSelected();
      }

      if(event.key === 'ArrowLeft'){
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
    ui.drawBtn.addEventListener('click', () => drawToHand(1));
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

  async function init(){
    state.deck = createDeck();
    shuffle(state.deck);
    state.discard = [];
    state.exhausted = [];
    state.hand = [];
    state.selectedCardIndex = -1;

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
  window.__PROTO = { state, endTurn, activateCard };
})();
