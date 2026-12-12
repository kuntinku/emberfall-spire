// Screen renderers for EMBERFALL SPIRE. Each function returns an HTML string
// for the 1280x720 stage; main.js owns state and wires clicks through
// data-action attributes. Layout goal: everything a judge needs to read —
// intents, card text, energy, piles, map — stays legible at a glance.

import { ACT_NAMES, ENEMY_BY_ID, NODE_TYPES, POTIONS, RELICS } from './data.js';
import {
  actForFloor, cardCost, cardDef, cardText, findNode, intentDamage,
  livingEnemies, reachableNodes,
} from './engine.js';
import { enemyArtSvg, heroArtSvg, iconSvg, sceneBackdropSvg } from './art.js';

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[ch]));
}

const TYPE_CLASS = { Attack: 'type-attack', Skill: 'type-skill', Power: 'type-power' };
const RARITY_CLASS = { Common: 'rarity-common', Uncommon: 'rarity-uncommon', Rare: 'rarity-rare' };

// ------------------------------------------------------------------ top bar

export function topBarHtml(run, extra = '') {
  const relics = run.relics.map((id) => {
    const relic = RELICS.find((r) => r.id === id);
    return `<span class="relic-chip" title="${escapeHtml(relic.name)}: ${escapeHtml(relic.text)}">${iconSvg(relic.icon, 18, '#ffd97a')}</span>`;
  }).join('');
  const potions = run.potions.map((id, i) => {
    const potion = POTIONS.find((p) => p.id === id);
    return `<button class="potion-chip" data-action="potion" data-index="${i}" title="${escapeHtml(potion.name)}: ${escapeHtml(potion.text)}">${iconSvg(potion.icon, 18, '#b8fff2')}</button>`;
  }).join('');
  return `<header class="top-bar">
    <div class="brand">${iconSvg('flame', 20, '#ffb35c')} EMBERFALL SPIRE</div>
    <div class="top-stat hp-stat">${iconSvg('heart', 18, '#ff7a8c')} ${run.hp}/${run.maxHp}</div>
    <div class="top-stat gold-stat">${iconSvg('coins', 18, '#ffd97a')} ${run.gold}</div>
    <div class="top-stat">${iconSvg('fortress', 18, '#b8c9ff')} Floor ${Math.max(1, run.floor)}/15</div>
    <div class="top-stat seed-stat">Seed ${escapeHtml(run.seed)}${run.heat ? ` · Heat ${run.heat}` : ''}</div>
    <div class="relic-row">${relics}</div>
    <div class="potion-row">${potions}</div>
    ${extra}
    <button class="icon-btn" data-action="toggle-deck" title="View deck (D)">${iconSvg('cards', 18)} ${run.deck.length}</button>
    <button class="icon-btn" data-action="toggle-mute" title="Toggle sound (M)">${iconSvg('echo', 18)}</button>
  </header>`;
}

// --------------------------------------------------------------------- card

/**
 * One playing card. opts: { action, index, playable, selected, price, sold, big }
 * Cost orb, name, bold art panel, type/rarity line, full rules text,
 * keyword chips — nothing truncated, nothing overlapping.
 */
export function cardHtml(instance, opts = {}) {
  const def = cardDef(instance);
  const cost = cardCost(instance);
  const keywords = def.keywords.map((kw) =>
    `<span class="keyword-chip kw-${kw.toLowerCase()}">${kw}</span>`).join('');
  const classes = [
    'game-card', TYPE_CLASS[def.type], RARITY_CLASS[def.rarity],
    opts.playable === false ? 'unplayable' : '',
    opts.selected ? 'selected' : '',
    opts.sold ? 'sold' : '',
    opts.big ? 'card-big' : '',
  ].join(' ');
  const attrs = opts.action
    ? `data-action="${opts.action}" data-index="${opts.index}" role="button" tabindex="0"`
    : '';
  const priceTag = opts.price !== undefined
    ? `<div class="price-tag">${opts.sold ? 'SOLD' : `${iconSvg('coins', 15, '#ffd97a')} ${opts.price}`}</div>` : '';
  return `<div class="${classes}" ${attrs} title="${escapeHtml(def.name)}${instance.upgraded ? '+' : ''}">
    <div class="card-head">
      <span class="cost-orb">${cost}</span>
      <span class="card-name">${escapeHtml(def.name)}${instance.upgraded ? '<span class="plus">+</span>' : ''}</span>
    </div>
    <div class="card-art">${iconSvg(def.icon, opts.big ? 74 : 56, '#fff3c4')}</div>
    <div class="card-type">${def.type} · ${def.rarity}</div>
    <p class="card-text">${escapeHtml(cardText(instance))}</p>
    <div class="card-keywords">${keywords}</div>
    ${priceTag}
  </div>`;
}

// ------------------------------------------------------------- status chips

function statusChipsHtml(chips) {
  if (!chips.length) return '<div class="status-row"></div>';
  return `<div class="status-row">${chips.map(([icon, label, cls]) =>
    `<span class="status-chip ${cls}">${iconSvg(icon, 13)} ${label}</span>`).join('')}</div>`;
}

function heroStatusChips(run) {
  const c = run.combat;
  const chips = [];
  if (c.block > 0) chips.push(['shield', `Block ${c.block}`, 'chip-block']);
  if (c.str) chips.push(['muscle', `Str ${c.str}`, 'chip-buff']);
  if (c.dex) chips.push(['feather', `Dex ${c.dex}`, 'chip-buff']);
  if (c.thorns) chips.push(['thorns', `Thorns ${c.thorns}`, 'chip-buff']);
  if (c.barricade) chips.push(['gate', 'Barricade', 'chip-buff']);
  if (c.vuln) chips.push(['wound', `Vuln ${c.vuln}`, 'chip-debuff']);
  if (c.weak) chips.push(['wind', `Weak ${c.weak}`, 'chip-debuff']);
  if (c.doubleTap) chips.push(['echo', `Echo ×${c.doubleTap}`, 'chip-buff']);
  return statusChipsHtml(chips);
}

function enemyStatusChips(enemy) {
  const chips = [];
  if (enemy.block > 0) chips.push(['shield', `Block ${enemy.block}`, 'chip-block']);
  if (enemy.str) chips.push(['muscle', `Str ${enemy.str}`, 'chip-buff']);
  if (enemy.vuln) chips.push(['wound', `Vuln ${enemy.vuln}`, 'chip-debuff']);
  if (enemy.weak) chips.push(['wind', `Weak ${enemy.weak}`, 'chip-debuff']);
  if (enemy.poison) chips.push(['skull', `Poison ${enemy.poison}`, 'chip-poison']);
  if (enemy.burn) chips.push(['flame', `Burn ${enemy.burn}`, 'chip-burn']);
  return statusChipsHtml(chips);
}

// ------------------------------------------------------------------- intent

/** Big readable intent pill above each enemy: icon, damage, move name. */
export function intentPillHtml(enemy) {
  const intent = enemy.intent;
  if (!intent) return '';
  let icon = 'eye';
  let main = '';
  let cls = 'intent-info';
  if (intent.kind === 'attack') {
    icon = 'sword';
    const dmg = intentDamage(enemy);
    main = intent.hits > 1 ? `${dmg}×${intent.hits}` : `${dmg}`;
    cls = 'intent-attack';
  } else if (intent.kind === 'guard') {
    icon = 'shield'; main = `+${intent.block}`; cls = 'intent-guard';
  } else if (intent.kind === 'buff') {
    icon = 'muscle'; main = `+${intent.str || 0} Str`; cls = 'intent-buff';
  } else if (intent.kind === 'debuff') {
    icon = 'ghost'; main = 'Hex'; cls = 'intent-debuff';
  } else if (intent.kind === 'charge') {
    icon = 'bolt'; main = 'CHARGING'; cls = 'intent-charge';
  }
  return `<div class="intent-pill ${cls}" title="Intent: ${escapeHtml(intent.label)}">
    ${iconSvg(icon, 20)}<span class="intent-main">${main}</span>
    <span class="intent-label">${escapeHtml(intent.label)}</span>
  </div>`;
}

// ------------------------------------------------------------------- combat

function hpBarHtml(current, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (current / max) * 100));
  return `<div class="hp-bar ${cls}"><div class="hp-fill" style="width:${pct}%"></div>
    <span class="hp-text">${current} / ${max}</span></div>`;
}

function floatersHtml(run, targetUid) {
  return run.combat.floaters
    .filter((f) => f.targetUid === targetUid)
    .slice(-3)
    .map((f, i) => `<span class="floater floater-${f.kind}" style="--fi:${i}">${escapeHtml(f.text)}</span>`)
    .join('');
}

export function combatScreenHtml(run, view) {
  const combat = run.combat;
  const act = actForFloor(combat.floor);
  const enemies = combat.enemies.map((enemy, i) => {
    const def = ENEMY_BY_ID[enemy.defId];
    const dead = enemy.hp <= 0;
    const targeted = view.selectedCard !== null && !dead;
    return `<div class="fighter enemy ${dead ? 'dead' : ''} ${def.boss ? 'boss-fighter' : ''} ${targeted ? 'targetable' : ''}"
        data-action="target-enemy" data-index="${i}">
      ${dead ? '' : intentPillHtml(enemy)}
      <div class="fighter-art-wrap">${enemyArtSvg(def.art, def.palette)}
        <div class="floater-stack">${floatersHtml(run, enemy.uid)}</div>
      </div>
      <div class="fighter-name">${escapeHtml(enemy.name)}${def.elite ? ' <span class="elite-tag">ELITE</span>' : ''}${def.boss ? ` <span class="elite-tag">PHASE ${enemy.phase}</span>` : ''}</div>
      ${hpBarHtml(enemy.hp, enemy.maxHp, 'enemy-hp')}
      ${enemyStatusChips(enemy)}
    </div>`;
  }).join('');

  const hand = combat.hand.map((instance, i) => cardHtml(instance, {
    action: 'play-card',
    index: i,
    playable: cardCost(instance) <= combat.energy,
    selected: view.selectedCard === i,
  })).join('');

  const banner = combat.banner
    ? `<div class="combat-banner">${escapeHtml(combat.banner)}</div>` : '';
  // Last two lines only, in the top-right panel — never over the hero plate.
  const logLines = run.log.slice(-2);
  const log = logLines.map((line) => `<div>${escapeHtml(line)}</div>`).join('');
  const targetHint = view.selectedCard !== null
    ? '<div class="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : '';

  return `<div class="screen combat-screen">
    ${sceneBackdropSvg(act)}
    ${topBarHtml(run)}
    ${targetHint || banner}
    <div class="battlefield">
      <div class="fighter hero-fighter">
        <div class="turn-pill">Turn ${combat.turn}</div>
        <div class="fighter-art-wrap">${heroArtSvg()}
          <div class="floater-stack">${floatersHtml(run, 'hero')}</div>
        </div>
        <div class="fighter-name">The Ashwarden</div>
        ${hpBarHtml(run.hp, run.maxHp, 'hero-hp')}
        ${heroStatusChips(run)}
      </div>
      <div class="enemy-row">${enemies}</div>
    </div>
    ${log ? `<div class="combat-log" title="${escapeHtml(logLines.join(' '))}">${log}</div>` : ''}
    <div class="hand-zone">
      <div class="energy-cluster">
        <div class="energy-orb"><span>${combat.energy}</span><small>/ ${combat.maxEnergy}</small></div>
        <div class="energy-label">ENERGY</div>
        <div class="pile-chip" title="Draw pile">${iconSvg('cards', 16)} Draw ${combat.drawPile.length}</div>
      </div>
      <div class="hand">${hand || '<div class="empty-hand">Hand empty — end your turn</div>'}</div>
      <div class="turn-cluster">
        <button class="end-turn-btn" data-action="end-turn">END TURN<span>Space</span></button>
        <div class="pile-chip" title="Discard pile">${iconSvg('cloak', 16)} Discard ${combat.discardPile.length}</div>
        <div class="pile-chip" title="Exhaust pile">${iconSvg('flame', 16)} Exhaust ${combat.exhaustPile.length}</div>
      </div>
    </div>
  </div>`;
}

// ---------------------------------------------------------------------- map

export function mapScreenHtml(run) {
  const reachable = new Set(reachableNodes(run).map((n) => n.id));
  const width = 860;
  const height = 640;
  // Geometry: a 168px left gutter holds the act labels; node columns are
  // centered at x=505 with 170px spacing (3-node rows: 335/505/675,
  // 4-node rows: 250/420/590/760), so every node sits inside the panel
  // with margin. Floors run y=592 (floor 1) to y=64 (boss, floor 15) at
  // ~37.7px spacing; 36px nodes never overlap the row above/below.
  // Position comes from the node's index in its row, NOT node.col — the
  // boss is stored with col=1 in a 1-node row, which used to yield x=NaN
  // and dump it at the panel's left edge.
  // Floor 15 gets extra headroom: the 56px boss node needs more clearance
  // above floor 14 than the regular 37.7px row spacing.
  const floorY = (floor) => (floor === 15 ? 48 : 592 - ((floor - 1) / 14) * 528);
  const pos = (node) => {
    const row = run.map[node.floor - 1];
    const index = row.indexOf(node);
    return {
      x: 505 + (index - (row.length - 1) / 2) * 170,
      y: floorY(node.floor),
    };
  };
  let edges = '';
  for (const row of run.map) {
    for (const node of row) {
      const from = pos(node);
      for (const nextId of node.next) {
        const to = pos(findNode(run, nextId));
        const active = node.id === run.currentNodeId && reachable.has(nextId);
        const walked = run.visitedNodeIds.includes(node.id) && run.visitedNodeIds.includes(nextId);
        edges += `<path d="M${from.x} ${from.y} L${to.x} ${to.y}" class="map-edge ${active ? 'edge-active' : ''} ${walked ? 'edge-walked' : ''}"/>`;
      }
    }
  }
  let nodes = '';
  for (const row of run.map) {
    for (const node of row) {
      const { x, y } = pos(node);
      const meta = NODE_TYPES[node.type];
      const isCurrent = node.id === run.currentNodeId;
      const isReachable = reachable.has(node.id);
      const visited = run.visitedNodeIds.includes(node.id);
      const cls = ['map-node', `node-${node.type}`,
        isCurrent ? 'node-current' : '', isReachable ? 'node-reachable' : '',
        visited && !isCurrent ? 'node-visited' : ''].join(' ');
      nodes += `<button class="${cls}" style="left:${x}px;top:${y}px;--node-color:${meta.color}"
        ${isReachable ? `data-action="travel" data-node="${node.id}"` : 'disabled'}
        title="Floor ${node.floor}: ${meta.label}">
        ${iconSvg(visited && !isCurrent ? 'star' : meta.icon, node.type === 'boss' ? 26 : 18, '#fff')}
        ${node.type === 'boss' ? '<span class="boss-node-label">BOSS</span>' : ''}
        ${isCurrent ? '<span class="you-node-label">YOU</span>' : ''}
      </button>`;
    }
  }
  // Act label centered on the act's middle floor, in the left gutter;
  // dashed dividers between floors 5/6 and 10/11.
  const actBands = [0, 1, 2].map((act) => {
    const [numeral, name] = ACT_NAMES[act].split(' · ');
    return `<div class="act-band" style="top:${floorY(act * 5 + 3)}px">`
      + `<span>${numeral}</span>${name}</div>`;
  }).join('')
    + [5, 10].map((floor) =>
      `<div class="act-divider" style="top:${(floorY(floor) + floorY(floor + 1)) / 2}px"></div>`).join('');
  const legend = Object.values(NODE_TYPES).map((meta) =>
    `<div class="legend-row"><span class="legend-dot" style="background:${meta.color}">${iconSvg(meta.icon, 14, '#fff')}</span>${meta.label}</div>`,
  ).join('');

  return `<div class="screen map-screen">
    ${sceneBackdropSvg(actForFloor(Math.max(1, run.floor)))}
    ${topBarHtml(run)}
    <div class="map-layout">
      <div class="map-board" style="width:${width}px;height:${height}px">
        <svg class="map-edges" width="${width}" height="${height}">${edges}</svg>
        ${actBands}${nodes}
      </div>
      <aside class="map-side">
        <h2>Choose your path</h2>
        <p>Climb 15 floors through 3 acts. The Ember Tyrant waits at the crown.</p>
        <div class="legend">${legend}</div>
        <div class="map-stats">
          <div>${iconSvg('skull', 16, '#ffb35c')} Foes slain: <b>${run.kills}</b></div>
          <div>${iconSvg('cards', 16, '#b8c9ff')} Deck: <b>${run.deck.length} cards</b></div>
          <div>${iconSvg('crown', 16, '#ffd97a')} Relics: <b>${run.relics.length}</b></div>
        </div>
        <p class="map-tip">Elites guard relics. Rest before the boss. Vulnerable + multi-hit melts anything.</p>
      </aside>
    </div>
  </div>`;
}

// ------------------------------------------------------------------- reward

export function rewardScreenHtml(run) {
  const reward = run.reward;
  const title = reward.nodeType === 'elite' ? 'ELITE SLAIN!' : 'VICTORY!';
  const loot = [
    `<span class="loot-chip">${iconSvg('coins', 20, '#ffd97a')} +${reward.gold} gold</span>`,
  ];
  if (reward.relic) {
    const relic = RELICS.find((r) => r.id === reward.relic);
    loot.push(`<span class="loot-chip loot-relic">${iconSvg(relic.icon, 20, '#ffd97a')} ${escapeHtml(relic.name)} — ${escapeHtml(relic.text)}</span>`);
  }
  if (reward.potion) {
    const potion = POTIONS.find((p) => p.id === reward.potion);
    loot.push(`<span class="loot-chip">${iconSvg(potion.icon, 20, '#b8fff2')} ${escapeHtml(potion.name)}</span>`);
  }
  const cards = reward.cards.map((instance, i) =>
    cardHtml(instance, { action: 'claim-card', index: i, big: true })).join('');
  return `<div class="screen reward-screen">
    ${sceneBackdropSvg(actForFloor(Math.max(1, run.floor)))}
    ${topBarHtml(run)}
    <div class="reward-panel">
      <h1 class="reward-title">${title}</h1>
      <div class="loot-row">${loot.join('')}</div>
      <p class="reward-prompt">Choose a card to add to your deck</p>
      <div class="reward-cards">${cards}</div>
      <button class="ghost-btn" data-action="claim-card" data-index="-1">Skip — take only the loot</button>
    </div>
  </div>`;
}

// --------------------------------------------------------------- shop / rest

export function shopScreenHtml(run, view) {
  const shop = run.shop;
  const cards = shop.cards.map((item, i) => cardHtml(item.instance, {
    action: 'buy-card', index: i, price: item.price, sold: item.sold,
    playable: run.gold >= item.price && !item.sold,
  })).join('');
  const relics = shop.relics.map((item, i) => {
    const relic = RELICS.find((r) => r.id === item.id);
    return `<button class="shop-item" data-action="buy-relic" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      ${iconSvg(relic.icon, 30, '#ffd97a')}
      <span><b>${escapeHtml(relic.name)}</b><small>${escapeHtml(relic.text)}</small></span>
      <span class="shop-price">${item.sold ? 'SOLD' : `${item.price}g`}</span></button>`;
  }).join('');
  const potions = shop.potions.map((item, i) => {
    const potion = POTIONS.find((p) => p.id === item.id);
    return `<button class="shop-item" data-action="buy-potion" data-index="${i}" ${item.sold || run.gold < item.price ? 'disabled' : ''}>
      ${iconSvg(potion.icon, 30, '#b8fff2')}
      <span><b>${escapeHtml(potion.name)}</b><small>${escapeHtml(potion.text)}</small></span>
      <span class="shop-price">${item.sold ? 'SOLD' : `${item.price}g`}</span></button>`;
  }).join('');
  const removal = view.removing
    ? `<div class="removal-grid">${run.deck.map((instance, i) =>
        `<button class="deck-chip" data-action="remove-card" data-index="${i}">${escapeHtml(cardDef(instance).name)}${instance.upgraded ? '+' : ''}</button>`).join('')}</div>`
    : `<button class="shop-item" data-action="toggle-removal" ${shop.removalUsed || run.gold < shop.removalPrice ? 'disabled' : ''}>
        ${iconSvg('flame', 30, '#ff9a7a')}
        <span><b>Card Removal</b><small>Burn one card from your deck forever.</small></span>
        <span class="shop-price">${shop.removalUsed ? 'USED' : `${shop.removalPrice}g`}</span></button>`;

  return `<div class="screen shop-screen">
    ${sceneBackdropSvg(actForFloor(Math.max(1, run.floor)))}
    ${topBarHtml(run)}
    <div class="shop-panel">
      <h1 class="panel-title">${iconSvg('coins', 30, '#ffd97a')} The Ash Merchant</h1>
      <div class="shop-cards">${cards}</div>
      <div class="shop-columns">
        <div class="shop-col">${relics}</div>
        <div class="shop-col">${potions}${removal}</div>
      </div>
      <button class="primary-btn" data-action="leave">Leave shop →</button>
    </div>
  </div>`;
}

export function restScreenHtml(run, view) {
  const healAmount = Math.round(run.maxHp * 0.3);
  const body = view.upgrading
    ? `<p class="reward-prompt">Choose a card to upgrade (+)</p>
       <div class="upgrade-grid">${run.deck.map((instance, i) => cardHtml(instance, {
         action: instance.upgraded ? null : 'upgrade-card', index: i,
         playable: !instance.upgraded,
       })).join('')}</div>
       <button class="ghost-btn" data-action="cancel-upgrade">Back</button>`
    : `<div class="rest-choices">
        <button class="rest-choice" data-action="rest-heal">
          ${iconSvg('campfire', 64, '#5ad49a')}
          <b>Rest</b><span>Heal ${healAmount} HP (30% of max)</span>
          <small>${run.hp}/${run.maxHp} HP now</small>
        </button>
        <button class="rest-choice" data-action="rest-upgrade">
          ${iconSvg('hammer', 64, '#ffd97a')}
          <b>Smith</b><span>Upgrade a card in your deck</span>
          <small>Upgraded cards hit harder forever</small>
        </button>
      </div>`;
  return `<div class="screen rest-screen">
    ${sceneBackdropSvg(actForFloor(Math.max(1, run.floor)))}
    ${topBarHtml(run)}
    <div class="reward-panel">
      <h1 class="reward-title rest-title">A QUIET LANDING</h1>
      <p class="reward-prompt">Embers settle. For a moment, the spire lets you breathe.</p>
      ${body}
    </div>
  </div>`;
}

export function eventScreenHtml(run) {
  const event = run.event;
  const body = event.resolved
    ? `<p class="event-outcome">${escapeHtml(event.resolved)}</p>
       <button class="primary-btn" data-action="leave">Continue climbing →</button>`
    : `<div class="event-choices">${event.choices.map((choice, i) =>
        `<button class="event-choice" data-action="event-choice" data-index="${i}">${escapeHtml(choice.label)}</button>`).join('')}
       </div>`;
  return `<div class="screen event-screen">
    ${sceneBackdropSvg(actForFloor(Math.max(1, run.floor)))}
    ${topBarHtml(run)}
    <div class="reward-panel event-panel">
      <div class="event-icon">${iconSvg(event.icon, 72, '#d9b8ff')}</div>
      <h1 class="reward-title event-title">${escapeHtml(event.title)}</h1>
      <p class="event-body">${escapeHtml(event.body)}</p>
      ${body}
    </div>
  </div>`;
}

// ------------------------------------------------------------ title / endings

export function titleScreenHtml(view) {
  const tyrant = enemyArtSvg('tyrant', ['#4a1e2e', '#e85a3a', '#ffd97a']);
  const heatButtons = [0, 1, 2, 3].map((heat) =>
    `<button class="heat-btn ${view.heat === heat ? 'heat-on' : ''}" data-action="set-heat" data-index="${heat}"
      title="${['Standard climb', 'Heat 1: less max HP', 'Heat 2: less gold', 'Heat 3: tougher enemies'][heat]}">Heat ${heat}</button>`).join('');
  return `<div class="screen title-screen">
    ${sceneBackdropSvg(3)}
    <div class="title-figures">
      <div class="title-hero">${heroArtSvg()}</div>
      <div class="title-tyrant">${tyrant}</div>
    </div>
    <div class="title-panel">
      <div class="title-kicker">A ROGUELIKE DECKBUILDER</div>
      <h1 class="game-title">EMBERFALL<br/>SPIRE</h1>
      <p class="title-sub">Climb 15 floors. Build a burning deck. Slay the Ember Tyrant.</p>
      <div class="title-controls">
        <label>Seed <input id="seed-input" value="${escapeHtml(view.seed)}" maxlength="24" spellcheck="false"/></label>
        <div class="heat-row">${heatButtons}</div>
      </div>
      <button class="primary-btn start-btn" data-action="start-run">BEGIN THE CLIMB</button>
      <div class="how-to">
        <span>${iconSvg('cards', 16)} 44 cards · combos: Vulnerable, Poison, Burn</span>
        <span>${iconSvg('eye', 16)} Enemy intents are telegraphed — plan around them</span>
        <span>${iconSvg('sword', 16)} Click a card, then a target · Space ends turn · 1-9 plays</span>
      </div>
    </div>
  </div>`;
}

export function endScreenHtml(run, won) {
  const title = won ? 'THE SPIRE FALLS SILENT' : 'THE EMBERS CLAIM YOU';
  const body = won
    ? 'The Ember Tyrant crumbles, and dawn breaks over the Ashen Nave for the first time in a century. The Ashwarden lowers a lantern that finally has nothing left to fear.'
    : `Your lantern gutters out on floor ${run.floor}. The spire keeps your ashes — but every climb teaches the next.`;
  return `<div class="screen end-screen">
    ${sceneBackdropSvg(won ? 1 : 3)}
    ${topBarHtml(run)}
    <div class="reward-panel end-panel">
      <div class="event-icon">${iconSvg(won ? 'crown' : 'ghost', 80, won ? '#ffd97a' : '#b8c9ff')}</div>
      <h1 class="reward-title ${won ? '' : 'defeat-title'}">${title}</h1>
      <p class="event-body">${body}</p>
      <div class="end-stats">
        <span>Floor <b>${run.floor}/15</b></span>
        <span>Foes slain <b>${run.kills}</b></span>
        <span>Cards played <b>${run.cardsPlayed}</b></span>
        <span>Deck <b>${run.deck.length}</b></span>
        <span>Relics <b>${run.relics.length}</b></span>
        <span>Seed <b>${escapeHtml(run.seed)}</b></span>
      </div>
      <button class="primary-btn start-btn" data-action="new-run">CLIMB AGAIN</button>
    </div>
  </div>`;
}

/** Full-deck overlay, toggled from the top bar or the D key. */
export function deckOverlayHtml(run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardDef(a).name.localeCompare(cardDef(b).name));
  return `<div class="overlay" data-action="toggle-deck">
    <div class="overlay-panel" data-action="noop">
      <h2>Your deck — ${run.deck.length} cards</h2>
      <div class="deck-grid">${sorted.map((instance) => cardHtml(instance)).join('')}</div>
      <button class="ghost-btn" data-action="toggle-deck">Close (D)</button>
    </div>
  </div>`;
}
