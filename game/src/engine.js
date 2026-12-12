// EMBERFALL SPIRE engine: run state, the branching spire map, and turn-based card combat.
// No DOM in here — the UI renders state and forwards clicks; every rule lives in this file,
// which is why the same code can be play-tested headlessly in Node.
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});
  const FLOORS = 15; // rows 0..13 to climb, row 14 is the Tyrant

  function cardSpec(inst) {
    const base = EF.CARD_BY_ID[inst.id];
    if (!inst.up) return base;
    return Object.assign({}, base, base.upgrade || {});
  }
  function actOf(floor) { return floor < 5 ? 1 : floor < 10 ? 2 : 3; }

  // ---------- run setup ----------
  function newRun(seedText, heat) {
    const rng = EF.makeRng(seedText);
    const run = {
      seed: seedText, heat: heat || 0, rng,
      floor: -1, nodeId: null, map: genMap(rng),
      hp: 76, maxHp: 76, gold: 99,
      deck: [], relics: [], potions: [null, null, null],
      stats: { kills: 0, elites: 0, cardsPlayed: 0, damageDealt: 0, damageTaken: 0, goldEarned: 0, turns: 0 },
      visited: [],
    };
    if (run.heat >= 1) { run.maxHp -= 6; run.hp -= 6; }
    if (run.heat >= 3) run.gold = 60;
    const starter = ['strike', 'strike', 'strike', 'strike', 'defend', 'defend', 'defend', 'defend', 'kindle', 'sparkshot'];
    run.deck = starter.map((id) => ({ id, up: false }));
    gainRelic(run, 'cinderheart', true);
    return run;
  }

  function genMap(rng) {
    const rows = [];
    for (let f = 0; f < FLOORS; f++) {
      if (f === FLOORS - 1) { rows.push([{ id: f + '-0', floor: f, col: 1.5, type: 'boss', next: [] }]); continue; }
      const count = f === 0 ? 3 : rng.range(2, 4);
      const cols = rng.shuffle([0, 1, 2, 3]).slice(0, count).sort((a, b) => a - b);
      rows.push(cols.map((col, i) => ({ id: f + '-' + i, floor: f, col, type: 'combat', next: [] })));
    }
    // edges: each node links to the nearest node(s) above; then guarantee every node above is reachable
    for (let f = 0; f < FLOORS - 1; f++) {
      for (const node of rows[f]) {
        const above = rows[f + 1].slice().sort((a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col));
        node.next.push(above[0].id);
        if (above[1] && rng.chance(0.55) && Math.abs(above[1].col - node.col) <= 1.6) node.next.push(above[1].id);
      }
      for (const up of rows[f + 1]) {
        if (!rows[f].some((n) => n.next.includes(up.id))) {
          const nearest = rows[f].slice().sort((a, b) => Math.abs(a.col - up.col) - Math.abs(b.col - up.col))[0];
          nearest.next.push(up.id);
        }
      }
    }
    // node types by floor band, with the classic guarantees: rest before the boss, no early elites
    for (let f = 1; f < FLOORS - 1; f++) {
      for (const node of rows[f]) {
        if (f === FLOORS - 2) { node.type = 'rest'; continue; }
        const table = f < 4
          ? [['combat', 62], ['event', 18], ['shop', 8], ['rest', 12]]
          : f < 9
            ? [['combat', 48], ['elite', 14], ['event', 16], ['shop', 9], ['rest', 13]]
            : [['combat', 44], ['elite', 16], ['event', 14], ['shop', 10], ['rest', 16]];
        node.type = rng.weighted(table);
      }
      // at least one plain fight per row keeps the climb honest
      if (!rows[f].some((n) => n.type === 'combat' || n.type === 'elite')) rows[f][0].type = 'combat';
    }
    return rows;
  }
  function nodeById(run, id) {
    for (const row of run.map) for (const n of row) if (n.id === id) return n;
    return null;
  }
  function reachableNodes(run) {
    if (run.floor < 0) return run.map[0];
    const cur = nodeById(run, run.nodeId);
    return cur ? cur.next.map((id) => nodeById(run, id)) : [];
  }

  function hasRelic(run, id) { return run.relics.includes(id); }
  function gainRelic(run, id, silent) {
    if (hasRelic(run, id)) return false;
    run.relics.push(id);
    const r = EF.RELIC_BY_ID[id];
    if (r.onPickup && r.onPickup.maxHp) { run.maxHp += r.onPickup.maxHp; run.hp += r.onPickup.maxHp; }
    return true;
  }
  function randomRelic(run) {
    const pool = EF.RELICS.filter((r) => !hasRelic(run, r.id));
    return pool.length ? run.rng.pick(pool).id : null;
  }
  function addCardToDeck(run, id) {
    const up = hasRelic(run, 'toxic-egg') && EF.CARD_BY_ID[id].rarity !== 'curse';
    run.deck.push({ id, up });
  }
  function rollCardChoices(run, count, rarityBoost) {
    const out = [];
    let guard = 0;
    while (out.length < count && guard++ < 200) {
      const roll = run.rng.next() * 100;
      const rareAt = 97 - (rarityBoost || 0), uncommonAt = 62 - (rarityBoost || 0);
      const rarity = roll >= rareAt ? 'rare' : roll >= uncommonAt ? 'uncommon' : 'common';
      const pool = EF.CARDS.filter((c) => c.rarity === rarity);
      const pick = run.rng.pick(pool);
      if (!out.includes(pick.id)) out.push(pick.id);
    }
    return out;
  }

  // ---------- combat ----------
  function spawnEnemy(run, defId, floor) {
    const def = EF.ENEMY_BY_ID[defId];
    const scale = 1 + Math.max(0, floor - 4) * 0.03 + run.heat * 0.06;
    const hp = Math.round(run.rng.range(def.hp[0], def.hp[1]) * (def.boss ? 1 + run.heat * 0.08 : scale));
    return {
      defId, name: def.name, art: def.art, hue: def.hue, elite: !!def.elite, boss: !!def.boss,
      hp, maxHp: hp, block: 0, dmgMul: 0.82 + run.heat * 0.05, intent: null, charged: false, phase: 1, usedOnce: {},
      st: { str: 0, dex: 0, weak: 0, vuln: 0, frail: 0, poison: 0, thorns: 0, regen: 0, ritual: 0 },
    };
  }
  function encounterFor(run, node) {
    const act = actOf(node.floor);
    if (node.type === 'boss') return ['tyrant'];
    if (node.type === 'elite') {
      const elites = ['bellbrute', 'saint'];
      if (run.rng.chance(0.4)) return ['warden', 'warden'];
      return [run.rng.pick(elites)];
    }
    const pool = EF.ENEMIES.filter((e) => e.act === act).map((e) => e.id);
    const roll = run.rng.next();
    if (node.floor >= 3 && roll < 0.26) return [run.rng.pick(pool), run.rng.pick(pool)];
    if (node.floor >= 9 && roll < 0.34) return [run.rng.pick(pool), run.rng.pick(pool), run.rng.pick(pool)];
    return [run.rng.pick(pool)];
  }

  function startCombat(run, node) {
    const combat = {
      node, turn: 0, energy: 3, maxEnergy: 3,
      drawPile: run.rng.shuffle(run.deck.map((c) => ({ id: c.id, up: c.up }))),
      hand: [], discard: [], exhaustPile: [],
      enemies: encounterFor(run, node).map((id) => spawnEnemy(run, id, node.floor)),
      playerBlock: 0, attacksThisTurn: 0, attacksTotal: 0, firstAttackDone: false,
      st: { str: 0, dex: 0, weak: 0, vuln: 0, frail: 0, poison: 0, thorns: 0, regen: 0 },
      powers: { fumes: 0, rageBlock: 0, juggernaut: 0, barricade: 0, strPerTurn: 0 },
      strTempLoss: 0, thornsTemp: 0, noDraw: false, over: false, won: false, log: [],
    };
    if (hasRelic(run, 'anchor')) combat.playerBlock += 10;
    if (hasRelic(run, 'scales')) combat.st.thorns += 3;
    if (hasRelic(run, 'thread')) combat.st.dex += 1;
    if (hasRelic(run, 'bloodvial')) run.hp = Math.min(run.maxHp, run.hp + 3);
    if (hasRelic(run, 'marbles')) for (const e of combat.enemies) e.st.vuln += 1;
    for (const e of combat.enemies) chooseIntent(run, combat, e);
    beginPlayerTurn(run, combat, true);
    return combat;
  }

  function chooseIntent(run, combat, enemy) {
    const def = EF.ENEMY_BY_ID[enemy.defId];
    if (enemy.charged) {
      enemy.intent = def.moves.find((m) => m.afterCharge) || def.moves[0];
      enemy.charged = false;
      return;
    }
    const options = def.moves.filter((m) => m.w > 0 && !(m.once && enemy.usedOnce[m.label]) &&
      !(m.kind === 'summon' && combat.enemies.filter((e) => e.hp > 0).length >= 3));
    enemy.intent = run.rng.weighted(options.map((m) => [m, m.w]));
    if (enemy.intent.once) enemy.usedOnce[enemy.intent.label] = true;
  }
  // The damage an intent will deal right now, for the telegraph above the enemy's head.
  function intentDamage(enemy) {
    const m = enemy.intent;
    if (!m || m.kind !== 'attack') return null;
    let dmg = Math.round(m.dmg * enemy.dmgMul) + enemy.st.str;
    if (enemy.st.weak > 0) dmg = Math.floor(dmg * 0.75);
    return { dmg: Math.max(0, dmg), hits: m.hits || 1 };
  }

  function drawCards(run, combat, n, events) {
    for (let i = 0; i < n; i++) {
      if (combat.hand.length >= 10) return;
      if (!combat.drawPile.length) {
        if (!combat.discard.length) return;
        combat.drawPile = run.rng.shuffle(combat.discard);
        combat.discard = [];
        if (events) events.push({ t: 'shuffle' });
      }
      combat.hand.push(combat.drawPile.pop());
    }
  }

  function beginPlayerTurn(run, combat, first) {
    combat.turn += 1;
    run.stats.turns += 1;
    if (!first) {
      if (!combat.powers.barricade) combat.playerBlock = 0;
      if (combat.st.regen > 0) { run.hp = Math.min(run.maxHp, run.hp + combat.st.regen); combat.st.regen -= 1; }
      if (combat.powers.strPerTurn) combat.st.str += combat.powers.strPerTurn;
      if (combat.powers.fumes) for (const e of alive(combat)) e.st.poison += combat.powers.fumes;
    }
    combat.energy = combat.maxEnergy + (first && hasRelic(run, 'lantern') ? 1 : 0) +
      (hasRelic(run, 'happyflower') && combat.turn % 3 === 0 ? 1 : 0);
    combat.attacksThisTurn = 0;
    combat.noDraw = false;
    drawCards(run, combat, 5);
  }
  function alive(combat) { return combat.enemies.filter((e) => e.hp > 0); }

  function gainBlock(run, combat, amount, events) {
    let block = amount + combat.st.dex;
    if (combat.st.frail > 0) block = Math.floor(block * 0.75);
    block = Math.max(0, block);
    combat.playerBlock += block;
    if (events && block > 0) events.push({ t: 'block', who: 'player', amount: block });
    if (combat.powers.juggernaut && alive(combat).length) {
      const target = run.rng.pick(alive(combat));
      damageEnemy(run, combat, target, combat.powers.juggernaut, events, true);
    }
    return block;
  }
  function damageEnemy(run, combat, enemy, raw, events, ignoreVuln) {
    let dmg = raw;
    if (!ignoreVuln && enemy.st.vuln > 0) dmg = Math.floor(dmg * 1.5);
    const blocked = Math.min(enemy.block, dmg);
    enemy.block -= blocked;
    const hpLoss = dmg - blocked;
    enemy.hp -= hpLoss;
    run.stats.damageDealt += hpLoss;
    if (events) events.push({ t: 'hit', who: enemy, amount: hpLoss, blocked });
    if (enemy.hp <= 0 && !enemy.counted) {
      enemy.counted = true;
      run.stats.kills += 1;
      if (enemy.elite) run.stats.elites += 1;
      if (events) events.push({ t: 'die', who: enemy });
    }
    checkBossPhase(run, combat, enemy, events);
    return hpLoss;
  }
  function checkBossPhase(run, combat, enemy, events) {
    if (!enemy.boss || enemy.hp <= 0) return;
    const frac = enemy.hp / enemy.maxHp;
    const phase = frac <= 0.33 ? 3 : frac <= 0.66 ? 2 : 1;
    if (phase > enemy.phase) {
      enemy.phase = phase;
      enemy.st.str += 3;
      enemy.block += 25;
      if (events) events.push({ t: 'phase', who: enemy, phase });
      combat.log.push('The Ember Tyrant roars — phase ' + phase + '! (+3 Strength, +25 Block)');
    }
  }
  function damagePlayer(run, combat, raw, events, source) {
    const blocked = Math.min(combat.playerBlock, raw);
    combat.playerBlock -= blocked;
    const hpLoss = raw - blocked;
    run.hp -= hpLoss;
    run.stats.damageTaken += hpLoss;
    if (events) events.push({ t: 'hit', who: 'player', amount: hpLoss, blocked });
    if (source && combat.st.thorns > 0 && source.hp > 0) {
      damageEnemy(run, combat, source, combat.st.thorns, events, true);
    }
    return hpLoss;
  }

  function canPlay(run, combat, inst) {
    const spec = cardSpec(inst);
    return !spec.unplayable && spec.cost <= combat.energy && !combat.over;
  }

  function playCard(run, combat, handIndex, targetIndex) {
    const events = [];
    const inst = combat.hand[handIndex];
    if (!inst || !canPlay(run, combat, inst)) return events;
    const spec = cardSpec(inst);
    combat.hand.splice(handIndex, 1);
    combat.energy -= spec.cost;
    run.stats.cardsPlayed += 1;
    events.push({ t: 'play', card: inst });
    const targets = spec.target === 'all' ? alive(combat)
      : spec.target === 'enemy' ? [combat.enemies[targetIndex]].filter((e) => e && e.hp > 0)
      : spec.target === 'random' ? [] : [];
    if (spec.selfDmg) { run.hp -= spec.selfDmg; events.push({ t: 'hit', who: 'player', amount: spec.selfDmg, blocked: 0 }); }
    if (spec.type === 'attack') {
      combat.attacksThisTurn += 1;
      combat.attacksTotal += 1;
      let bonus = 0;
      if (!combat.firstAttackDone && hasRelic(run, 'wardrum')) bonus += 6;
      if (hasRelic(run, 'pennib') && combat.attacksTotal % 5 === 0) bonus += 12;
      combat.firstAttackDone = true;
      const hits = spec.hits || 1;
      for (let h = 0; h < hits; h++) {
        const pool = spec.target === 'random' ? (alive(combat).length ? [run.rng.pick(alive(combat))] : []) : targets;
        for (const enemy of pool) {
          if (enemy.hp <= 0) continue;
          let dmg = (spec.dmg || 0) + combat.st.str + (h === 0 ? bonus : 0);
          if (combat.st.weak > 0) dmg = Math.floor(dmg * 0.75);
          const before = enemy.hp;
          damageEnemy(run, combat, enemy, Math.max(0, dmg), events);
          if (spec.healPerHit && before > enemy.hp) run.hp = Math.min(run.maxHp, run.hp + (before - Math.max(0, enemy.hp)));
          if (spec.maxHpOnKill && before > 0 && enemy.hp <= 0) { run.maxHp += spec.maxHpOnKill; run.hp += spec.maxHpOnKill; events.push({ t: 'maxhp', amount: spec.maxHpOnKill }); }
        }
      }
      if (combat.powers.rageBlock) gainBlock(run, combat, combat.powers.rageBlock, events);
      if (combat.attacksThisTurn % 3 === 0) {
        if (hasRelic(run, 'kunai')) combat.st.dex += 1;
        if (hasRelic(run, 'shuriken')) combat.st.str += 1;
      }
    }
    for (const enemy of targets) {
      if (spec.vuln) enemy.st.vuln += spec.vuln;
      if (spec.weak) enemy.st.weak += spec.weak;
      if (spec.poison) enemy.st.poison += spec.poison;
      if (spec.enemyStr) enemy.st.str += spec.enemyStr;
    }
    if (spec.block) gainBlock(run, combat, spec.block, events);
    if (spec.doubleBlock) { combat.playerBlock *= 2; events.push({ t: 'block', who: 'player', amount: combat.playerBlock }); }
    if (spec.thorns) { combat.st.thorns += spec.thorns; if (spec.thornsTemp) combat.thornsTemp += spec.thorns; }
    if (spec.str) { combat.st.str += spec.str; if (spec.strTemp) combat.strTempLoss += spec.strTemp; }
    if (spec.dex) combat.st.dex += spec.dex;
    if (spec.regen) combat.st.regen += spec.regen;
    if (spec.doubleStr) combat.st.str *= 2;
    if (spec.power) for (const k of Object.keys(spec.power)) combat.powers[k] = (combat.powers[k] || 0) + spec.power[k];
    if (spec.heal) { run.hp = Math.min(run.maxHp, run.hp + spec.heal); events.push({ t: 'heal', amount: spec.heal }); }
    if (spec.energy) combat.energy += spec.energy;
    if (spec.exhaustHand) {
      const kept = [];
      let gained = 0;
      for (const c of combat.hand) {
        if (cardSpec(c).type !== 'attack') { combat.exhaustPile.push(c); gained += spec.exhaustHand; }
        else kept.push(c);
      }
      combat.hand = kept;
      if (gained) gainBlock(run, combat, gained, events);
    }
    if (spec.addBurn) combat.discard.push({ id: 'burn', up: false });
    if (spec.draw && !combat.noDraw) drawCards(run, combat, spec.draw, events);
    if (spec.noDraw) combat.noDraw = true;
    if (spec.exhaust || spec.type === 'power') combat.exhaustPile.push(inst);
    else combat.discard.push(inst);
    combat.log.push('Played ' + spec.name + (inst.up ? '+' : ''));
    finishCheck(run, combat, events);
    return events;
  }

  function usePotion(run, combat, slot, targetIndex) {
    const events = [];
    const id = run.potions[slot];
    if (!id) return events;
    const spec = EF.POTION_BY_ID[id];
    if (!combat && !spec.heal) return events;
    run.potions[slot] = null;
    events.push({ t: 'potion', potion: spec });
    if (spec.heal) run.hp = Math.min(run.maxHp, run.hp + spec.heal);
    if (combat) {
      if (spec.dmg) { const e = combat.enemies[targetIndex]; if (e && e.hp > 0) damageEnemy(run, combat, e, spec.dmg, events); }
      if (spec.poison) { const e = combat.enemies[targetIndex]; if (e && e.hp > 0) e.st.poison += spec.poison; }
      if (spec.block) gainBlock(run, combat, spec.block, events);
      if (spec.energy) combat.energy += spec.energy;
      if (spec.str) combat.st.str += spec.str;
      finishCheck(run, combat, events);
    }
    return events;
  }

  function endTurn(run, combat) {
    const events = [];
    // hand burns / doubts, then discard (ethereal exhausts)
    for (const inst of combat.hand) {
      const spec = cardSpec(inst);
      if (spec.endTurnDmg) { run.hp -= spec.endTurnDmg; events.push({ t: 'hit', who: 'player', amount: spec.endTurnDmg, blocked: 0 }); }
      if (spec.endTurnWeak) combat.st.weak += spec.endTurnWeak;
      if (spec.ethereal) combat.exhaustPile.push(inst); else combat.discard.push(inst);
    }
    combat.hand = [];
    if (hasRelic(run, 'orichalcum') && combat.playerBlock === 0) gainBlock(run, combat, 6, events);
    if (combat.strTempLoss) { combat.st.str -= combat.strTempLoss; combat.strTempLoss = 0; }
    if (combat.thornsTemp) { combat.st.thorns -= combat.thornsTemp; combat.thornsTemp = 0; }
    decay(combat.st);
    if (run.hp <= 0) { combat.over = true; combat.won = false; return events; }
    // enemies act
    for (const enemy of combat.enemies) {
      if (enemy.hp <= 0) continue;
      if (enemy.st.poison > 0) {
        damageEnemy(run, combat, enemy, enemy.st.poison, events, true);
        enemy.st.poison -= 1;
        if (enemy.hp <= 0) continue;
      }
      if (enemy.st.regen > 0) { enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.st.regen); enemy.st.regen -= 1; }
      if (enemy.st.ritual) enemy.st.str += enemy.st.ritual;
      enemy.block = 0;
      const move = enemy.intent;
      events.push({ t: 'enemyMove', who: enemy, move });
      combat.log.push(enemy.name + ': ' + move.label);
      if (move.kind === 'attack') {
        const hits = move.hits || 1;
        for (let h = 0; h < hits && run.hp > 0; h++) {
          let dmg = Math.round(move.dmg * enemy.dmgMul) + enemy.st.str;
          if (enemy.st.weak > 0) dmg = Math.floor(dmg * 0.75);
          if (combat.st.vuln > 0) dmg = Math.floor(dmg * 1.5);
          damagePlayer(run, combat, Math.max(0, dmg), events, enemy);
        }
      } else if (move.kind === 'block') {
        enemy.block += move.block;
      } else if (move.kind === 'buff') {
        if (move.str) enemy.st.str += move.str;
        if (move.thorns) enemy.st.thorns += move.thorns;
        if (move.regen) enemy.st.regen += move.regen;
        if (move.block) enemy.block += move.block;
      } else if (move.kind === 'debuff') {
        if (move.weak) combat.st.weak += move.weak;
        if (move.vuln) combat.st.vuln += move.vuln;
        if (move.frail) combat.st.frail += move.frail;
      } else if (move.kind === 'curse') {
        combat.discard.push({ id: move.card, up: false });
      } else if (move.kind === 'ritual') {
        enemy.st.ritual += move.strPerTurn;
      } else if (move.kind === 'charge') {
        enemy.charged = true;
      } else if (move.kind === 'summon') {
        if (alive(combat).length < 3) {
          const imp = spawnEnemy(run, move.summon, combat.node.floor);
          combat.enemies.push(imp);
          chooseIntent(run, combat, imp);
          events.push({ t: 'summon', who: imp });
        }
      }
      decay(enemy.st);
      chooseIntent(run, combat, enemy);
      if (run.hp <= 0) break;
    }
    if (finishCheck(run, combat, events)) return events;
    if (run.hp <= 0) { combat.over = true; combat.won = false; return events; }
    beginPlayerTurn(run, combat, false);
    return events;
  }
  function decay(st) {
    for (const k of ['weak', 'vuln', 'frail']) if (st[k] > 0) st[k] -= 1;
  }
  function finishCheck(run, combat, events) {
    if (combat.over) return true;
    if (run.hp <= 0) { combat.over = true; combat.won = false; events.push({ t: 'defeat' }); return true; }
    if (!alive(combat).length) { combat.over = true; combat.won = true; events.push({ t: 'victory' }); return true; }
    return false;
  }

  // ---------- rewards / shop / rest ----------
  function combatRewards(run, node) {
    const base = node.type === 'boss' ? 120 : node.type === 'elite' ? run.rng.range(35, 55) : run.rng.range(12, 26);
    let gold = Math.round(base * (hasRelic(run, 'goldidol') ? 1.3 : 1));
    run.gold += gold;
    run.stats.goldEarned += gold;
    run.hp = Math.min(run.maxHp, run.hp + 4); // the Ashwarden catches their breath
    if (hasRelic(run, 'meat') && run.hp <= run.maxHp / 2) run.hp = Math.min(run.maxHp, run.hp + 12);
    const choices = rollCardChoices(run, hasRelic(run, 'wheel') ? 4 : 3, node.type === 'elite' ? 14 : node.type === 'boss' ? 40 : 0);
    let relic = null;
    if (node.type === 'elite' || node.type === 'boss') relic = randomRelic(run);
    let potion = null;
    if (run.rng.chance(0.4)) potion = run.rng.pick(EF.POTIONS).id;
    return { gold, choices, relic, potion };
  }
  function genShop(run) {
    const cards = rollCardChoices(run, 5, 8).map((id) => ({
      id, price: Math.round(({ common: 50, uncommon: 80, rare: 150 }[EF.CARD_BY_ID[id].rarity] || 50) * run.rng.range(90, 115) / 100),
    }));
    const relics = [];
    let guard = 0;
    while (relics.length < 2 && guard++ < 50) {
      const id = randomRelic(run);
      if (id && !relics.some((r) => r.id === id)) relics.push({ id, price: run.rng.range(140, 190) });
    }
    return { cards, relics, removePrice: 75, healPrice: 40, healAmount: 25 };
  }
  function restHeal(run) {
    const amount = Math.floor(run.maxHp * 0.35);
    run.hp = Math.min(run.maxHp, run.hp + amount);
    return amount;
  }
  function score(run, won) {
    return Math.max(0, Math.round(
      (run.floor + 1) * 120 + run.stats.kills * 25 + run.stats.elites * 150 +
      run.gold + run.deck.length * 8 + run.relics.length * 60 +
      (won ? 1500 + run.hp * 10 : 0) + run.heat * 400));
  }

  EF.FLOORS = FLOORS;
  EF.cardSpec = cardSpec;
  EF.actOf = actOf;
  EF.newRun = newRun;
  EF.nodeById = nodeById;
  EF.reachableNodes = reachableNodes;
  EF.hasRelic = hasRelic;
  EF.gainRelic = gainRelic;
  EF.randomRelic = randomRelic;
  EF.addCardToDeck = addCardToDeck;
  EF.rollCardChoices = rollCardChoices;
  EF.startCombat = startCombat;
  EF.intentDamage = intentDamage;
  EF.canPlay = canPlay;
  EF.playCard = playCard;
  EF.usePotion = usePotion;
  EF.endTurn = endTurn;
  EF.alive = alive;
  EF.combatRewards = combatRewards;
  EF.genShop = genShop;
  EF.restHeal = restHeal;
  EF.score = score;
})();
