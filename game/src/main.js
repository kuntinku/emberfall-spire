// EMBERFALL SPIRE entry point: owns the view state, wires mouse/keyboard
// input to engine calls, renders the current screen, and provides the
// deterministic ?shot= states used for screenshots.

import { ENEMY_BY_ID } from './data.js';
import {
  buyShopItem, cardDef, claimReward, createRun, endTurn, enterNode,
  findNode, leaveToMap, livingEnemies, makeCardInstance, playCard,
  reachableNodes, removeCardAtShop, resolveEvent, restHeal, restUpgrade,
  startCombat, usePotion,
} from './engine.js';
import {
  combatScreenHtml, deckOverlayHtml, endScreenHtml, eventScreenHtml,
  mapScreenHtml, restScreenHtml, rewardScreenHtml, shopScreenHtml,
  titleScreenHtml,
} from './ui.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { createRng, randomSeedCode } from './rng.js';

const stage = document.getElementById('stage');

const view = {
  screen: 'title', // title | run (run.screen decides the rest)
  seed: 'EMBER-1042',
  heat: 0,
  run: null,
  selectedCard: null,
  selectedPotion: null,
  showDeck: false,
  upgrading: false,
  removing: false,
  shake: false,
};

// ------------------------------------------------------------------ render

function render() {
  let html;
  if (view.screen === 'title' || !view.run) {
    html = titleScreenHtml(view);
  } else {
    const run = view.run;
    switch (run.screen) {
      case 'combat': html = combatScreenHtml(run, view); break;
      case 'reward': html = rewardScreenHtml(run); break;
      case 'shop': html = shopScreenHtml(run, view); break;
      case 'rest': html = restScreenHtml(run, view); break;
      case 'event': html = eventScreenHtml(run); break;
      case 'victory': html = endScreenHtml(run, true); break;
      case 'defeat': html = endScreenHtml(run, false); break;
      default: html = mapScreenHtml(run);
    }
    if (view.showDeck) html += deckOverlayHtml(run);
  }
  stage.innerHTML = html;
  stage.classList.toggle('shake', view.shake);
  view.shake = false;
}

/** Scale the fixed 1280x720 stage to fit any window, letterboxed. */
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  stage.style.transform = `translate(-50%, -50%) scale(${scale})`;
}
window.addEventListener('resize', fitStage);

// ------------------------------------------------------------------- input

function clearSelection() {
  view.selectedCard = null;
  view.selectedPotion = null;
}

function afterAction(sound) {
  if (sound) sound();
  render();
}

function tryPlayCard(handIndex) {
  const run = view.run;
  const instance = run.combat.hand[handIndex];
  if (!instance) return;
  const def = cardDef(instance);
  if (def.target === 'enemy' && livingEnemies(run).length > 1) {
    view.selectedCard = view.selectedCard === handIndex ? null : handIndex;
    view.selectedPotion = null;
    sfx.click();
    render();
    return;
  }
  const result = playCard(run, handIndex, 0);
  clearSelection();
  afterAction(result.ok ? (def.type === 'Attack' ? sfx.hit : sfx.cardPlay) : sfx.error);
  if (run.screen === 'victory') sfx.victory();
}

function tryUsePotion(potionIndex) {
  const run = view.run;
  if (!run.combat) { sfx.error(); return; }
  const needsTarget = ['fire-potion', 'poison-potion'].includes(run.potions[potionIndex]);
  if (needsTarget && livingEnemies(run).length > 1) {
    view.selectedPotion = potionIndex;
    view.selectedCard = null;
    sfx.click();
    render();
    return;
  }
  usePotion(run, potionIndex, 0);
  clearSelection();
  afterAction(sfx.heal);
}

const actions = {
  'start-run': () => {
    const input = document.getElementById('seed-input');
    const seed = (input && input.value.trim()) || view.seed;
    view.run = createRun(seed, view.heat);
    view.screen = 'run';
    clearSelection();
    afterAction(sfx.victory);
  },
  'new-run': () => {
    view.screen = 'title';
    view.seed = randomSeedCode(createRng(String(Date.now())));
    view.run = null;
    afterAction(sfx.click);
  },
  'set-heat': (el) => { view.heat = Number(el.dataset.index); afterAction(sfx.click); },
  travel: (el) => {
    const node = findNode(view.run, el.dataset.node);
    if (!node || !reachableNodes(view.run).includes(node)) return;
    view.upgrading = false;
    view.removing = false;
    clearSelection();
    enterNode(view.run, node);
    afterAction(node.type === 'boss' || node.type === 'elite' ? sfx.bigHit : sfx.click);
  },
  'play-card': (el) => tryPlayCard(Number(el.dataset.index)),
  'target-enemy': (el) => {
    const run = view.run;
    const livingIndex = livingEnemies(run).indexOf(run.combat.enemies[Number(el.dataset.index)]);
    if (livingIndex < 0) return;
    if (view.selectedCard !== null) {
      const def = cardDef(run.combat.hand[view.selectedCard]);
      const result = playCard(run, view.selectedCard, livingIndex);
      clearSelection();
      afterAction(result.ok ? (def.type === 'Attack' ? sfx.hit : sfx.cardPlay) : sfx.error);
    } else if (view.selectedPotion !== null) {
      usePotion(run, view.selectedPotion, livingIndex);
      clearSelection();
      afterAction(sfx.burn);
    }
  },
  potion: (el) => tryUsePotion(Number(el.dataset.index)),
  'end-turn': () => {
    const run = view.run;
    const hpBefore = run.hp;
    clearSelection();
    endTurn(run);
    if (hpBefore - run.hp >= 12) view.shake = true;
    afterAction(run.screen === 'defeat' ? sfx.defeat : sfx.turnEnd);
    if (run.screen === 'reward') sfx.coin();
    if (run.screen === 'victory') sfx.victory();
  },
  'claim-card': (el) => {
    claimReward(view.run, Number(el.dataset.index));
    afterAction(sfx.coin);
  },
  'buy-card': (el) => afterAction(buyShopItem(view.run, 'cards', Number(el.dataset.index)) ? sfx.coin : sfx.error),
  'buy-relic': (el) => afterAction(buyShopItem(view.run, 'relics', Number(el.dataset.index)) ? sfx.coin : sfx.error),
  'buy-potion': (el) => afterAction(buyShopItem(view.run, 'potions', Number(el.dataset.index)) ? sfx.coin : sfx.error),
  'toggle-removal': () => { view.removing = !view.removing; afterAction(sfx.click); },
  'remove-card': (el) => {
    if (removeCardAtShop(view.run, Number(el.dataset.index))) view.removing = false;
    afterAction(sfx.burn);
  },
  'rest-heal': () => { restHeal(view.run); afterAction(sfx.heal); },
  'rest-upgrade': () => { view.upgrading = true; afterAction(sfx.click); },
  'cancel-upgrade': () => { view.upgrading = false; afterAction(sfx.click); },
  'upgrade-card': (el) => {
    if (restUpgrade(view.run, Number(el.dataset.index))) view.upgrading = false;
    afterAction(sfx.coin);
  },
  'event-choice': (el) => { resolveEvent(view.run, Number(el.dataset.index)); afterAction(sfx.click); },
  leave: () => { leaveToMap(view.run); view.removing = false; afterAction(sfx.click); },
  'toggle-deck': () => { view.showDeck = !view.showDeck; afterAction(sfx.click); },
  'toggle-mute': () => { setMuted(!isMuted()); afterAction(sfx.click); },
  noop: () => {},
};

stage.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const handler = actions[el.dataset.action];
  if (handler) handler(el, event);
});

document.addEventListener('keydown', (event) => {
  if (event.target.tagName === 'INPUT') {
    if (event.key === 'Enter') actions['start-run']();
    return;
  }
  const run = view.run;
  if (event.key === 'Escape') { clearSelection(); view.showDeck = false; render(); return; }
  if (event.key === 'd' || event.key === 'D') { if (run) actions['toggle-deck'](); return; }
  if (event.key === 'm' || event.key === 'M') { actions['toggle-mute'](); return; }
  if (!run || run.screen !== 'combat') return;
  if (event.key === ' ' || event.key === 'Enter') {
    event.preventDefault();
    actions['end-turn']();
  } else if (/^[1-9]$/.test(event.key)) {
    tryPlayCard(Number(event.key) - 1);
  }
});

// ------------------------------------------------------- screenshot states
// ?shot=combat|map|reward|boss&seed=EMBER-1042 renders a rich, deterministic
// mid-run state — the exact frames used for the entry's screenshots.

function shotEnemy(id, hp, intent, statuses = {}) {
  const def = ENEMY_BY_ID[id];
  return {
    uid: `shot-${id}`,
    defId: id,
    name: def.name,
    hp,
    maxHp: def.hp[1],
    block: 0, str: 0, vuln: 0, weak: 0, poison: 0, burn: 0,
    intent, moveIndex: 0, phase: 1, flash: 0,
    ...statuses,
  };
}

function shotRun(seed) {
  const run = createRun(seed, 0);
  run.hp = 58;
  run.gold = 213;
  run.relics = ['lantern-heart', 'ember-ring', 'iron-bark', 'blood-vial', 'thorn-crown'];
  run.potions = ['fire-potion', 'energy-potion'];
  run.deck.push(
    makeCardInstance('flurry', true), makeCardInstance('searing-wounds'),
    makeCardInstance('shrug'), makeCardInstance('venom-dart'),
    makeCardInstance('offering'), makeCardInstance('inflame'),
    makeCardInstance('whirlwind'), makeCardInstance('catalyst'),
  );
  return run;
}

function setShotCombat(run, floor, handIds, piles = [8, 6]) {
  run.floor = floor;
  startCombat(run, { type: floor === 15 ? 'boss' : 'fight', floor });
  const combat = run.combat;
  combat.hand = handIds.map(([id, up]) => makeCardInstance(id, up));
  combat.drawPile = Array.from({ length: piles[0] }, () => makeCardInstance('strike'));
  combat.discardPile = Array.from({ length: piles[1] }, () => makeCardInstance('guard'));
  combat.exhaustPile = [makeCardInstance('offering')];
  return combat;
}

function applyShotMode(shot, seed) {
  const run = shotRun(seed);
  view.run = run;
  view.screen = 'run';

  if (shot === 'combat') {
    const combat = setShotCombat(run, 7, [
      ['flurry', true], ['searing-wounds', false], ['shrug', false],
      ['venom-dart', false], ['offering', false],
    ]);
    combat.turn = 3;
    combat.energy = 4;
    combat.maxEnergy = 3;
    combat.block = 12;
    combat.str = 2;
    combat.thorns = 3;
    combat.enemies = [
      shotEnemy('censer-acolyte', 31, { kind: 'attack', label: 'Twin Censers', dmg: 4, hits: 2 },
        { vuln: 2, burn: 3 }),
      shotEnemy('bell-brute', 47, { kind: 'attack', label: 'Bell Slam', dmg: 9 },
        { poison: 4, weak: 1 }),
    ];
    combat.banner = 'Combo ready: Vulnerable makes every Flurry hit land 50% harder!';
    run.log = ['Censer Acolyte is Vulnerable and Burning.', 'Bell Brute will slam for 9 — block up!'];
  } else if (shot === 'map') {
    run.floor = 6;
    run.hp = 51;
    let node = run.map[5][1] || run.map[5][0];
    run.currentNodeId = node.id;
    const visited = [node.id];
    for (let floor = 5; floor >= 1; floor--) {
      const parent = run.map[floor - 1].find((n) => n.next.includes(node.id)) || run.map[floor - 1][0];
      visited.unshift(parent.id);
      node = parent;
    }
    run.visitedNodeIds = visited;
    run.kills = 9;
    run.screen = 'map';
  } else if (shot === 'reward') {
    run.floor = 10;
    run.hp = 44;
    run.screen = 'reward';
    run.reward = {
      gold: 87,
      nodeType: 'elite',
      relic: 'ember-core',
      potion: 'strength-potion',
      cards: [
        makeCardInstance('immolate'),
        makeCardInstance('demon-form'),
        makeCardInstance('storm-of-steel'),
      ],
    };
  } else if (shot === 'boss') {
    run.hp = 41;
    run.gold = 156;
    run.relics.push('ember-core', 'whetstone');
    const combat = setShotCombat(run, 15, [
      ['bludgeon', false], ['entrench', true], ['adrenaline', false],
      ['flurry', true], ['second-wind', false],
    ], [11, 9]);
    combat.nodeType = 'boss';
    combat.turn = 6;
    combat.energy = 3;
    combat.block = 18;
    combat.str = 3;
    combat.dex = 1;
    combat.enemies = [
      shotEnemy('ember-tyrant', 148, { kind: 'charge', label: 'Wings of Cinder' },
        { vuln: 1, burn: 5, poison: 3, str: 2, phase: 2 }),
    ];
    combat.enemies[0].maxHp = 260;
    combat.banner = 'PHASE 2 — The Ember Tyrant is charging Spirefall (26 damage)!';
    run.log = ['The Tyrant kindles — phase 2! (+2 Strength)', 'Block up or finish it now.'];
  }
}

// --------------------------------------------------------------------- boot

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotMode(shot, params.get('seed') || 'EMBER-1042');
} else if (params.get('seed')) {
  view.seed = params.get('seed');
}
fitStage();
render();
