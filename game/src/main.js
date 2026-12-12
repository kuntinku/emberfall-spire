// EMBERFALL SPIRE boot: start the ember backdrop, show the title, and stage the
// screenshot scenes (?shot=combat|map|reward|boss&seed=N) from real run state.
(function () {
  'use strict';
  const EF = window.EF;
  const params = new URLSearchParams(location.search);

  function enrichRun(run) {
    const extra = ['uppercut', 'cleave', 'inflame', 'shrug', 'dart', 'boomerang', 'shockwave', 'entrench'];
    for (const id of extra) EF.addCardToDeck(run, id);
    run.deck[0].up = true;
    for (const id of ['wardrum', 'lantern', 'scales', 'goldidol']) EF.gainRelic(run, id);
    run.gold = 214;
    run.potions = ['firepotion', 'energypotion', null];
  }
  function markPath(run, upToFloor) {
    let node = run.map[0][1] || run.map[0][0];
    run.visited = [node.id];
    while (node.floor < upToFloor && node.next.length) {
      node = EF.nodeById(run, node.next[Math.min(1, node.next.length - 1)]);
      run.visited.push(node.id);
    }
    run.floor = node.floor;
    run.nodeId = node.id;
    return node;
  }
  function stageCombat(seed, boss) {
    EF.startRun(seed, 0);
    const run = EF.ui.run;
    enrichRun(run);
    markPath(run, boss ? 13 : 6);
    run.hp = boss ? 47 : 58;
    const node = boss
      ? run.map[14][0]
      : { id: 'shot', floor: 6, col: 1, type: 'elite', next: [] };
    run.floor = node.floor; run.nodeId = node.id;
    const combat = EF.startCombat(run, node);
    if (!boss && combat.enemies.length === 1) {
      // stage a second foe through the same spawn path the Tyrant's summon uses
      const extraNode = { id: 'shot2', floor: 6, col: 2, type: 'combat', next: [] };
      const spare = EF.startCombat(run, extraNode);
      combat.enemies.push(spare.enemies[0]);
    }
    combat.hand = boss
      ? [{ id: 'bludgeon', up: true }, { id: 'shockwave', up: false }, { id: 'entrench', up: false }, { id: 'immolate', up: false }, { id: 'strike', up: true }]
      : [{ id: 'uppercut', up: true }, { id: 'cleave', up: false }, { id: 'inflame', up: false }, { id: 'shrug', up: false }, { id: 'dart', up: false }];
    combat.energy = 3;
    combat.playerBlock = boss ? 18 : 11;
    combat.st.str = 3; combat.st.dex = 1;
    combat.turn = boss ? 7 : 3;
    combat.log = boss
      ? ['The Ember Tyrant: Gathering the Pyre…', 'Played Ashen Shockwave', 'The Ember Tyrant roars — phase 2!']
      : ['Brute of Bells: Bell Slam', 'Played Cinder Arc', 'Played Inner Furnace'];
    if (combat.enemies[0]) { combat.enemies[0].st.vuln = 2; combat.enemies[0].st.poison = 4; combat.enemies[0].hp = Math.floor(combat.enemies[0].maxHp * (boss ? 0.55 : 0.68)); }
    if (boss) { combat.enemies[0].phase = 2; combat.enemies[0].st.str = 3; }
    if (combat.enemies[1]) combat.enemies[1].st.weak = 1;
    if (!boss) for (const e of combat.enemies) {
      const atk = EF.ENEMY_BY_ID[e.defId].moves.find((mv) => mv.kind === 'attack');
      if (atk) e.intent = atk;
    }
    EF.ui.combat = combat;
    EF.ui.screen = 'combat';
    EF.renderCombat();
    // a couple of floating damage numbers, as a real hit would leave behind
    setTimeout(() => {
      const stage = document.querySelector('#stage');
      const mk = (sel, text, cls, dx) => {
        const el = document.querySelector(sel);
        if (!el) return;
        const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
        const f = document.createElement('div');
        f.className = 'floater ' + cls; f.textContent = text;
        f.style.left = (r.left - s.left + r.width / 2 + dx) + 'px';
        f.style.top = (r.top - s.top + r.height * 0.3) + 'px';
        f.style.animationDuration = '2.4s';
        stage.appendChild(f);
      };
      mk('[data-enemy="0"]', boss ? '-42' : '-27', 'dmg', -18);
      if (combat.enemies[1]) mk('[data-enemy="1"]', '-11', 'dmg', 14);
      mk('#fighter-hero', '🛡 +11', 'block', 26);
    }, 60);
  }
  function stageShot(name, seed) {
    if (name === 'combat') stageCombat(seed, false);
    else if (name === 'boss') stageCombat(seed, true);
    else if (name === 'map') {
      EF.startRun(seed, 0);
      enrichRun(EF.ui.run);
      EF.ui.run.hp = 54;
      markPath(EF.ui.run, 7);
      EF.showMap('Floor 8 — the road forks. Elite ☠ for a relic, or rest ♨ before the climb steepens?');
    } else if (name === 'reward') {
      EF.startRun(seed, 0);
      const run = EF.ui.run;
      enrichRun(run);
      markPath(run, 5);
      run.hp = 51;
      EF.gainRelic(run, 'pennib');
      ui_rewards(run);
    } else if (name === 'shop') {
      EF.startRun(seed, 0);
      enrichRun(EF.ui.run);
      markPath(EF.ui.run, 4);
      EF.ui.shop = EF.genShop(EF.ui.run);
      EF.showShop();
    } else EF.showTitle();
  }
  function ui_rewards(run) {
    EF.ui.rewards = {
      gold: 47, choices: ['immolate', 'demonform', 'reaper'], relic: 'pennib',
      potion: 'strengthpotion', node: { type: 'elite', floor: 5 },
    };
    EF.showRewards();
  }

  EF.stageShot = stageShot;
  EF.startBackdrop();
  const shot = params.get('shot');
  if (shot) stageShot(shot, params.get('seed') || 'EMBER-1042');
  else EF.showTitle();
})();
