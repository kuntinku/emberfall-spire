// EMBERFALL SPIRE game engine: run state, map generation, combat rules,
// rewards, shop, rest and events. DOM-free — ui.js renders whatever this
// module computes, and the same code runs headless in Node for bot tests.

import { createRng } from './rng.js';
import { CARD_BY_ID, CARDS, ENEMIES, ENEMY_BY_ID, MYSTERY_EVENTS, POTIONS, RELICS, STARTER_DECK } from './data.js';

export const MAX_FLOOR = 15;
export const HAND_LIMIT = 10;

let uidCounter = 1;
const nextUid = () => uidCounter++;

/** A deck entry: a card id plus whether it has been upgraded (+) . */
export function makeCardInstance(cardId, upgraded = false) {
  return { uid: nextUid(), id: cardId, upgraded };
}

export function cardDef(instance) {
  return CARD_BY_ID[instance.id];
}

export function cardCost(instance) {
  const def = cardDef(instance);
  if (instance.upgraded && def.upFx.costOverride !== undefined) return def.upFx.costOverride;
  return def.cost;
}

export function cardText(instance) {
  const def = cardDef(instance);
  return instance.upgraded ? def.upText : def.text;
}

export function cardFx(instance) {
  const def = cardDef(instance);
  return instance.upgraded ? def.upFx : def.fx;
}

// ---------------------------------------------------------------- run setup

/** Start a fresh run. heat = difficulty level 0..3 chosen on the title screen. */
export function createRun(seedText, heat = 0) {
  const rng = createRng(seedText);
  const run = {
    seed: seedText,
    heat,
    rng,
    screen: 'map', // map | combat | reward | shop | rest | event | victory | defeat
    hp: 72,
    maxHp: 72,
    gold: 99,
    floor: 0, // rows climbed (0 = before floor 1)
    deck: STARTER_DECK.map((id) => makeCardInstance(id)),
    relics: ['lantern-heart'],
    potions: ['fire-potion'],
    map: generateMap(rng),
    currentNodeId: null,
    visitedNodeIds: [],
    combat: null,
    reward: null,
    shop: null,
    event: null,
    phoenixUsed: false,
    kills: 0,
    cardsPlayed: 0,
    log: [],
  };
  if (heat >= 1) run.maxHp = run.hp = 64;
  if (heat >= 2) run.gold = 60;
  return run;
}

/**
 * Build the 15-floor branching map: 3 acts of 5 rows, 3-4 nodes per row,
 * edges fanning forward, boss alone on floor 15. Rest/shop rows are seeded
 * so every path can breathe; elites never appear on floor 1.
 */
export function generateMap(rng) {
  const rows = [];
  for (let floor = 1; floor <= MAX_FLOOR; floor++) {
    if (floor === MAX_FLOOR) {
      rows.push([{ id: `f${floor}-0`, floor, col: 1, type: 'boss', next: [] }]);
      continue;
    }
    const width = floor % 5 === 0 ? 3 : rng.pick([3, 3, 4]);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({ id: `f${floor}-${col}`, floor, col, type: rollNodeType(rng, floor), next: [] });
    }
    rows.push(row);
  }
  // Guarantee at least one rest and one shop per act.
  for (let act = 0; act < 3; act++) {
    const actRows = rows.slice(act * 5, act * 5 + 5).filter((r) => r[0].type !== 'boss');
    const flat = actRows.flat();
    if (!flat.some((n) => n.type === 'rest')) rng.pick(flat).type = 'rest';
    if (!flat.some((n) => n.type === 'shop')) rng.pick(flat.filter((n) => n.type === 'fight')).type = 'shop';
  }
  // Wire edges: each node links to 1-2 nodes in the next row near its column.
  for (let r = 0; r < rows.length - 1; r++) {
    const here = rows[r];
    const above = rows[r + 1];
    for (const node of here) {
      const sorted = [...above].sort(
        (a, b) => Math.abs(a.col - node.col) - Math.abs(b.col - node.col),
      );
      node.next = [sorted[0].id];
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    // No orphan nodes above: give every upper node at least one parent.
    for (const upper of above) {
      if (!here.some((n) => n.next.includes(upper.id))) {
        const parent = [...here].sort(
          (a, b) => Math.abs(a.col - upper.col) - Math.abs(b.col - upper.col),
        )[0];
        parent.next.push(upper.id);
      }
    }
  }
  return rows;
}

function rollNodeType(rng, floor) {
  if (floor === 1) return 'fight';
  if (floor % 5 === 0) return rng.pickWeighted([['elite', 3], ['rest', 2], ['shop', 1]]);
  return rng.pickWeighted([
    ['fight', 46], ['elite', 12], ['mystery', 16], ['rest', 12], ['shop', 9],
  ]);
}

export function findNode(run, nodeId) {
  for (const row of run.map) {
    const found = row.find((n) => n.id === nodeId);
    if (found) return found;
  }
  return null;
}

/** Nodes the player may travel to right now. */
export function reachableNodes(run) {
  if (!run.currentNodeId) return run.map[0];
  const current = findNode(run, run.currentNodeId);
  return current.next.map((id) => findNode(run, id)).filter(Boolean);
}

export function actForFloor(floor) {
  return Math.min(3, Math.ceil(floor / 5));
}

export function hasRelic(run, relicId) {
  return run.relics.includes(relicId);
}

// ------------------------------------------------------------------- combat

function spawnEnemy(run, enemyId) {
  const def = ENEMY_BY_ID[enemyId];
  const hpScale = 1 + run.heat * 0.12;
  const hp = Math.round(run.rng.intBetween(def.hp[0], def.hp[1]) * hpScale);
  const enemy = {
    uid: nextUid(),
    defId: def.id,
    name: def.name,
    hp,
    maxHp: hp,
    block: 0,
    str: 0,
    vuln: 0,
    weak: 0,
    poison: hasRelic(run, 'venom-sac') ? 3 : 0,
    burn: 0,
    intent: null,
    moveIndex: run.rng.intBetween(0, def.moves.length - 1),
    phase: 1,
    flash: 0,
  };
  chooseIntent(run, enemy);
  return enemy;
}

/** Pick the enemy's next move. Charge moves force the big hit after them. */
export function chooseIntent(run, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  if (enemy.intent && enemy.intent.kind === 'charge') {
    const chargeAt = def.moves.findIndex((m) => m.kind === 'charge');
    enemy.intent = { ...def.moves[(chargeAt + 1) % def.moves.length] };
    return enemy.intent;
  }
  enemy.moveIndex = (enemy.moveIndex + 1) % def.moves.length;
  // Boss phases: below 66% / 33% HP it gains Strength and hits harder.
  if (def.boss) {
    const frac = enemy.hp / enemy.maxHp;
    const phase = frac > 0.66 ? 1 : frac > 0.33 ? 2 : 3;
    if (phase > enemy.phase) {
      enemy.phase = phase;
      enemy.str += 2;
      pushLog(run, `The Ember Tyrant kindles — phase ${phase}! (+2 Strength)`);
    }
  }
  enemy.intent = { ...def.moves[enemy.moveIndex] };
  return enemy.intent;
}

/** Damage the player will take from an intent, after Weak/Strength. */
export function intentDamage(enemy) {
  if (!enemy.intent || enemy.intent.kind !== 'attack') return 0;
  let dmg = (enemy.intent.dmg || 0) + enemy.str;
  if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
  return Math.max(0, dmg);
}

function pickEncounter(run, node) {
  const act = actForFloor(node.floor);
  if (node.type === 'boss') return ['ember-tyrant'];
  if (node.type === 'elite') {
    const elites = ENEMIES.filter((e) => e.elite && e.act <= act);
    return [run.rng.pick(elites).id];
  }
  const pool = ENEMIES.filter((e) => !e.elite && !e.boss && e.act === act);
  const count = node.floor <= 3 ? run.rng.pick([1, 1, 1, 2])
    : act === 3 ? run.rng.pick([1, 2, 2, 3]) : run.rng.pick([1, 2, 2, 2]);
  const picks = [];
  for (let i = 0; i < count; i++) picks.push(run.rng.pick(pool).id);
  return picks;
}

/** Enter a map node and set up whatever screen it leads to. */
export function enterNode(run, node) {
  run.currentNodeId = node.id;
  run.visitedNodeIds.push(node.id);
  run.floor = node.floor;
  if (node.type === 'fight' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node);
  } else if (node.type === 'shop') {
    run.shop = generateShop(run);
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else {
    run.event = { ...run.rng.pick(MYSTERY_EVENTS), resolved: null };
    run.screen = 'event';
  }
  return run;
}

export function startCombat(run, node) {
  const drawPile = run.rng.shuffle(run.deck.map((c) => ({ ...c })));
  run.combat = {
    nodeType: node.type,
    floor: node.floor,
    turn: 0,
    energy: 3,
    maxEnergy: 3,
    block: hasRelic(run, 'iron-bark') ? 8 : 0,
    str: hasRelic(run, 'whetstone') ? 1 : 0,
    dex: hasRelic(run, 'silk-slippers') ? 1 : 0,
    thorns: hasRelic(run, 'thorn-crown') ? 3 : 0,
    vuln: 0,
    weak: 0,
    barricade: false,
    burnAura: 0,
    strPerTurn: 0,
    doubleTap: 0,
    attacksThisCombat: 0,
    firstAttackDone: false,
    drawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies: pickEncounter(run, node).map((id) => spawnEnemy(run, id)),
    floaters: [],
    banner: null,
    over: false,
  };
  run.screen = 'combat';
  pushLog(run, node.type === 'boss' ? 'The Ember Tyrant rises from the crown of the spire.'
    : node.type === 'elite' ? 'An elite guardian bars the way!'
    : 'Enemies approach through the ash.');
  beginPlayerTurn(run, true);
  return run.combat;
}

function pushLog(run, text) {
  run.log.push(text);
  if (run.log.length > 6) run.log.shift();
}

export function drawCards(run, count) {
  const combat = run.combat;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= HAND_LIMIT) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      pushLog(run, 'Discard pile shuffled into the draw pile.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, firstTurn = false) {
  const combat = run.combat;
  combat.turn += 1;
  if (!combat.barricade) combat.block = firstTurn ? combat.block : 0;
  combat.energy = combat.maxEnergy;
  if (firstTurn && hasRelic(run, 'lantern-heart')) combat.energy += 1;
  if (combat.strPerTurn > 0 && !firstTurn) combat.str += combat.strPerTurn;
  if (combat.burnAura > 0) {
    for (const enemy of livingEnemies(run)) applyBurn(run, enemy, combat.burnAura);
  }
  if (hasRelic(run, 'ember-core') && livingEnemies(run).length) {
    applyBurn(run, run.rng.pick(livingEnemies(run)), 2);
  }
  drawCards(run, 5 + (firstTurn && hasRelic(run, 'hourglass') ? 1 : 0));
  if (run.hp <= 0) return finishDefeat(run);
  checkCombatEnd(run);
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => e.hp > 0);
}

function addFloater(run, targetUid, text, kind) {
  run.combat.floaters.push({ uid: nextUid(), targetUid, text, kind });
  if (run.combat.floaters.length > 14) run.combat.floaters.shift();
}

function applyBurn(run, enemy, stacks) {
  enemy.burn += stacks;
  addFloater(run, enemy.uid, `Burn +${stacks}`, 'burn');
}

/** Deal damage to an enemy, honouring Block and Vulnerable. Returns HP lost. */
export function damageEnemy(run, enemy, rawDamage, source = 'card') {
  if (enemy.hp <= 0) return 0;
  let dmg = rawDamage;
  if (enemy.vuln > 0 && source === 'card') dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const hpLost = dmg - blocked;
  enemy.hp = Math.max(0, enemy.hp - hpLost);
  enemy.flash += 1;
  if (hpLost > 0) addFloater(run, enemy.uid, `-${hpLost}`, source === 'poison' ? 'poison' : source === 'burn' ? 'burn' : 'damage');
  else if (blocked > 0) addFloater(run, enemy.uid, 'Blocked', 'block');
  if (enemy.hp <= 0) {
    run.kills += 1;
    pushLog(run, `${enemy.name} crumbles to ash.`);
    addFloater(run, enemy.uid, 'SLAIN', 'slain');
  }
  return hpLost;
}

/** Deal damage to the hero, honouring Block, Vulnerable and the Phoenix Feather. */
export function damageHero(run, rawDamage) {
  const combat = run.combat;
  let dmg = rawDamage;
  if (combat && combat.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = combat ? Math.min(combat.block, dmg) : 0;
  if (combat) combat.block -= blocked;
  const hpLost = dmg - blocked;
  run.hp -= hpLost;
  if (combat && hpLost > 0) addFloater(run, 'hero', `-${hpLost}`, 'hero-damage');
  if (run.hp <= 0 && hasRelic(run, 'phoenix-feather') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    run.hp = 15;
    if (combat) combat.banner = 'Phoenix Feather! You rise from the ashes at 15 HP.';
    pushLog(run, 'The Phoenix Feather burns — you refuse to die.');
  }
  return hpLost;
}

function healHero(run, amount) {
  const healed = Math.min(run.maxHp - run.hp, amount);
  run.hp += healed;
  if (run.combat && healed > 0) addFloater(run, 'hero', `+${healed} HP`, 'heal');
  return healed;
}

/**
 * Play a card from hand. targetIndex picks the enemy for single-target
 * cards. Returns { ok, reason } — the UI shakes the card when not ok.
 */
export function playCard(run, handIndex, targetIndex = 0) {
  const combat = run.combat;
  if (!combat || combat.over) return { ok: false, reason: 'no combat' };
  const instance = combat.hand[handIndex];
  if (!instance) return { ok: false, reason: 'no card' };
  const cost = cardCost(instance);
  if (cost > combat.energy) return { ok: false, reason: 'not enough energy' };
  const def = cardDef(instance);
  const living = livingEnemies(run);
  let target = living[Math.min(targetIndex, living.length - 1)];
  if (def.target === 'enemy' && !target) return { ok: false, reason: 'no target' };

  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  run.cardsPlayed += 1;
  const fx = cardFx(instance);
  const repeats = def.type === 'Attack' && combat.doubleTap > 0 ? 2 : 1;
  if (repeats === 2) combat.doubleTap -= 1;

  for (let r = 0; r < repeats; r++) {
    applyCardEffects(run, instance, fx, target);
    if (livingEnemies(run).length === 0) break;
    if (target && target.hp <= 0) target = livingEnemies(run)[0];
  }
  if (def.type === 'Attack') {
    combat.attacksThisCombat += 1;
    if (!combat.firstAttackDone && hasRelic(run, 'ember-ring') && target && target.hp > 0) {
      applyBurn(run, target, 3);
    }
    combat.firstAttackDone = true;
  }
  if (fx.exhaustSelf || def.type === 'Power') combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  pushLog(run, `Played ${def.name}${instance.upgraded ? '+' : ''}.`);
  if (run.hp <= 0) finishDefeat(run);
  else checkCombatEnd(run);
  return { ok: true };
}

function applyCardEffects(run, instance, fx, target) {
  const combat = run.combat;
  const def = cardDef(instance);
  if (fx.blockDouble) combat.block *= 2;
  if (fx.block) {
    combat.block += fx.block + combat.dex;
    addFloater(run, 'hero', `+${fx.block + combat.dex} Block`, 'block');
  }
  if (fx.str) combat.str += fx.str;
  if (fx.dex) combat.dex += fx.dex;
  if (fx.thorns) combat.thorns += fx.thorns;
  if (fx.barricade) combat.barricade = true;
  if (fx.burnAura) combat.burnAura += fx.burnAura;
  if (fx.strPerTurn) combat.strPerTurn += fx.strPerTurn;
  if (fx.doubleTap) combat.doubleTap += fx.doubleTap;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) healHero(run, fx.heal);
  if (fx.selfVuln) combat.vuln += fx.selfVuln;

  const targets = fx.aoe || def.target === 'all' ? livingEnemies(run) : target ? [target] : [];
  if (fx.dmg) {
    let hits = fx.hits || 1;
    if (fx.hitsPerBurn && target) hits = 1 + Math.min(fx.hitsPerBurn, target.burn);
    for (const foe of targets) {
      for (let h = 0; h < hits && foe.hp > 0; h++) {
        let dmg = fx.dmg + combat.str;
        if (combat.weak > 0) dmg = Math.floor(dmg * 0.75);
        if (hasRelic(run, 'war-drum') && (combat.attacksThisCombat + 1) % 3 === 0 && h === 0) dmg += 6;
        damageEnemy(run, foe, Math.max(0, dmg));
      }
    }
  }
  for (const foe of targets) {
    if (foe.hp <= 0) continue;
    if (fx.vuln) { foe.vuln += fx.vuln; addFloater(run, foe.uid, `Vuln +${fx.vuln}`, 'debuff'); }
    if (fx.weak) { foe.weak += fx.weak; addFloater(run, foe.uid, `Weak +${fx.weak}`, 'debuff'); }
    if (fx.poison) { foe.poison += fx.poison; addFloater(run, foe.uid, `Poison +${fx.poison}`, 'poison'); }
    if (fx.burn) applyBurn(run, foe, fx.burn);
    if (fx.poisonDouble) foe.poison *= fx.poisonDouble;
  }
  if (fx.vulnAll) for (const foe of livingEnemies(run)) foe.vuln += fx.vulnAll;
  if (fx.weakAll) for (const foe of livingEnemies(run)) foe.weak += fx.weakAll;
  if (fx.burnAll) for (const foe of livingEnemies(run)) applyBurn(run, foe, fx.burnAll);
  if (fx.draw) drawCards(run, fx.draw);
}

/** Use a potion from the belt. Potions are free actions. */
export function usePotion(run, potionIndex, targetIndex = 0) {
  const combat = run.combat;
  if (!combat || combat.over) return { ok: false };
  const potionId = run.potions[potionIndex];
  if (!potionId) return { ok: false };
  const potion = POTIONS.find((p) => p.id === potionId);
  const target = livingEnemies(run)[targetIndex] || livingEnemies(run)[0];
  const fx = potion.fx;
  if (fx.dmg && target) damageEnemy(run, target, fx.dmg, 'potion');
  if (fx.poison && target) target.poison += fx.poison;
  if (fx.block) combat.block += fx.block;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.str) combat.str += fx.str;
  if (fx.heal) healHero(run, fx.heal);
  run.potions.splice(potionIndex, 1);
  pushLog(run, `Used ${potion.name}.`);
  checkCombatEnd(run);
  return { ok: true };
}

/** End the player turn: discard hand, tick damage-over-time, enemies act. */
export function endTurn(run) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of livingEnemies(run)) {
    if (enemy.poison > 0) {
      damageEnemy(run, enemy, enemy.poison, 'poison');
      enemy.poison = Math.max(0, enemy.poison - 1);
    }
    if (enemy.hp > 0 && enemy.burn > 0) damageEnemy(run, enemy, enemy.burn, 'burn');
  }
  if (checkCombatEnd(run)) return;

  for (const enemy of livingEnemies(run)) {
    enemy.block = 0;
    performIntent(run, enemy);
    if (run.hp <= 0) return finishDefeat(run);
    if (enemy.hp > 0) chooseIntent(run, enemy);
    // Status durations tick down after the enemy has acted.
    enemy.vuln = Math.max(0, enemy.vuln - 1);
    enemy.weak = Math.max(0, enemy.weak - 1);
  }
  combat.vuln = Math.max(0, combat.vuln - 1);
  combat.weak = Math.max(0, combat.weak - 1);
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}

function performIntent(run, enemy) {
  const combat = run.combat;
  const intent = enemy.intent;
  if (!intent) return;
  if (intent.kind === 'attack') {
    const hits = intent.hits || 1;
    for (let h = 0; h < hits; h++) {
      damageHero(run, intentDamage(enemy));
      if (combat.thorns > 0 && enemy.hp > 0) damageEnemy(run, enemy, combat.thorns, 'thorns');
      if (run.hp <= 0) return;
    }
    if (intent.weak) combat.weak += intent.weak;
    pushLog(run, `${enemy.name} uses ${intent.label}.`);
  } else if (intent.kind === 'guard') {
    enemy.block += intent.block || 0;
    pushLog(run, `${enemy.name} guards (+${intent.block} Block).`);
  } else if (intent.kind === 'buff') {
    enemy.str += intent.str || 0;
    if (intent.heal) enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.heal);
    pushLog(run, `${enemy.name}: ${intent.label} (+${intent.str || 0} Strength).`);
  } else if (intent.kind === 'debuff') {
    combat.weak += intent.weak || 0;
    combat.vuln += intent.vuln || 0;
    pushLog(run, `${enemy.name}: ${intent.label}.`);
  } else if (intent.kind === 'charge') {
    combat.banner = `${enemy.name} is charging a devastating blow!`;
    pushLog(run, `${enemy.name} winds up…`);
  }
}

function checkCombatEnd(run) {
  const combat = run.combat;
  if (!combat || combat.over) return true;
  if (run.hp <= 0) { finishDefeat(run); return true; }
  if (livingEnemies(run).length > 0) return false;
  combat.over = true;
  if (combat.nodeType === 'boss') {
    run.screen = 'victory';
    return true;
  }
  if (hasRelic(run, 'blood-vial')) healHero(run, 3);
  run.reward = rollReward(run, combat.nodeType);
  run.screen = 'reward';
  return true;
}

function finishDefeat(run) {
  if (run.combat) run.combat.over = true;
  run.screen = 'defeat';
}

// ------------------------------------------------------------------ rewards

export function rollCardChoices(run, count = 3, rareBoost = 0) {
  const choices = [];
  const used = new Set();
  while (choices.length < count) {
    const rarity = run.rng.pickWeighted([
      ['Common', 55], ['Uncommon', 35], ['Rare', 10 + rareBoost],
    ]);
    const pool = CARDS.filter((c) => c.rarity === rarity && !used.has(c.id));
    if (!pool.length) continue;
    const picked = run.rng.pick(pool);
    used.add(picked.id);
    choices.push(makeCardInstance(picked.id));
  }
  return choices;
}

function rollReward(run, nodeType) {
  let gold = nodeType === 'elite' ? run.rng.intBetween(65, 95) : run.rng.intBetween(18, 38);
  if (hasRelic(run, 'coin-purse')) gold = Math.round(gold * 1.25);
  const reward = {
    gold,
    cards: rollCardChoices(run, 3, nodeType === 'elite' ? 25 : 0),
    relic: null,
    potion: null,
    nodeType,
  };
  if (nodeType === 'elite') {
    const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
    if (unowned.length) reward.relic = run.rng.pick(unowned).id;
    if (hasRelic(run, 'soul-candle')) reward.potion = run.rng.pick(POTIONS).id;
  }
  if (!reward.potion && run.rng.chance(0.35)) reward.potion = run.rng.pick(POTIONS).id;
  return reward;
}

/** Claim the reward screen: optionally take one of the offered cards. */
export function claimReward(run, cardIndex = -1) {
  const reward = run.reward;
  if (!reward) return;
  run.gold += reward.gold;
  if (reward.relic && !run.relics.includes(reward.relic)) run.relics.push(reward.relic);
  if (reward.potion && run.potions.length < 3) run.potions.push(reward.potion);
  if (cardIndex >= 0 && reward.cards[cardIndex]) run.deck.push(reward.cards[cardIndex]);
  run.reward = null;
  run.combat = null;
  run.screen = 'map';
}

// ------------------------------------------------------------- shop / rest

export function generateShop(run) {
  const discount = hasRelic(run, 'brass-key') ? 0.8 : 1;
  const price = (base) => Math.round(base * discount);
  const cards = rollCardChoices(run, 5, 10).map((instance) => ({
    instance,
    price: price({ Common: 48, Uncommon: 82, Rare: 145 }[cardDef(instance).rarity]),
    sold: false,
  }));
  const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
  const relics = run.rng.sample(unowned, 2).map((r) => ({ id: r.id, price: price(160), sold: false }));
  const potions = run.rng.sample(POTIONS, 2).map((p) => ({ id: p.id, price: price(52), sold: false }));
  return { cards, relics, potions, removalPrice: price(75), removalUsed: false };
}

export function buyShopItem(run, kind, index) {
  const shop = run.shop;
  const item = shop[kind][index];
  if (!item || item.sold || run.gold < item.price) return false;
  if (kind === 'potions' && run.potions.length >= 3) return false;
  run.gold -= item.price;
  item.sold = true;
  if (kind === 'cards') run.deck.push(item.instance);
  if (kind === 'relics') run.relics.push(item.id);
  if (kind === 'potions') run.potions.push(item.id);
  return true;
}

/** Remove a deck card at the shop (once per shop). */
export function removeCardAtShop(run, deckIndex) {
  const shop = run.shop;
  if (shop.removalUsed || run.gold < shop.removalPrice || run.deck.length <= 5) return false;
  run.gold -= shop.removalPrice;
  shop.removalUsed = true;
  run.deck.splice(deckIndex, 1);
  return true;
}

export function restHeal(run) {
  const amount = Math.round(run.maxHp * 0.3) + (hasRelic(run, 'moon-pearl') ? 12 : 0);
  healHero(run, amount);
  run.screen = 'map';
  return amount;
}

export function restUpgrade(run, deckIndex) {
  const instance = run.deck[deckIndex];
  if (!instance || instance.upgraded) return false;
  instance.upgraded = true;
  run.screen = 'map';
  return true;
}

/** Resolve a mystery event choice; returns a short outcome line. */
export function resolveEvent(run, choiceIndex) {
  const event = run.event;
  const choice = event.choices[choiceIndex];
  if (!choice) return '';
  let outcome = 'You move on through the ash.';
  switch (choice.effect) {
    case 'buy-relic': {
      if (run.gold < 40) { outcome = 'You cannot afford the offering.'; break; }
      run.gold -= 40;
      const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
      if (unowned.length) {
        const relic = run.rng.pick(unowned);
        run.relics.push(relic.id);
        outcome = `The flame gifts you the ${relic.name}.`;
      } else outcome = 'The flame bows, but has nothing left to give.';
      break;
    }
    case 'heal': healHero(run, 18); outcome = 'Warmth spreads through your chest. +18 HP.'; break;
    case 'heal-big': healHero(run, 24); outcome = 'The silver water knits your wounds. +24 HP.'; break;
    case 'gold-hurt':
      run.gold += 70; run.hp = Math.max(1, run.hp - 6);
      outcome = 'A jeweled chalice! +70 gold, but the water bites. -6 HP.';
      break;
    case 'upgrade': {
      const candidates = run.deck.filter((c) => !c.upgraded);
      if (candidates.length) {
        const picked = run.rng.pick(candidates);
        picked.upgraded = true;
        outcome = `The forge reforges your ${cardDef(picked).name}+.`;
      } else outcome = 'Every card already gleams.';
      break;
    }
    case 'gold': run.gold += 55; outcome = 'Fine tools, sold later. +55 gold.'; break;
    case 'gamble':
      if (run.gold < 50) { outcome = 'You have nothing to wager.'; break; }
      if (run.rng.chance(0.5)) { run.gold += 50; outcome = 'The bones favor you! +50 gold.'; }
      else { run.gold -= 50; outcome = 'The gambler grins. -50 gold.'; }
      break;
    default: break;
  }
  event.resolved = outcome;
  return outcome;
}

export function leaveToMap(run) {
  run.shop = null;
  run.event = null;
  run.combat = null;
  run.screen = 'map';
}
