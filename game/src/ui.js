// EMBERFALL SPIRE interface: title, map, combat, rewards, shop, rest, events and the run's end.
// The engine owns the rules; this file owns pixels, clicks, keys and juice (floaters, shake, banners).
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const ui = {
    run: null, combat: null, screen: 'title', selected: -1, armedPotion: -1,
    busy: false, shop: null, rewards: null, event: null, pickMode: null, pickDone: null,
    meta: loadMeta(), lastLog: [],
  };
  EF.ui = ui;

  function loadMeta() {
    try {
      const raw = localStorage.getItem('emberfall-meta');
      if (raw) return Object.assign({ embers: 0, runs: 0, wins: 0, bestScore: 0, maxHeat: 0 }, JSON.parse(raw));
    } catch (e) { /* fresh meta */ }
    return { embers: 0, runs: 0, wins: 0, bestScore: 0, maxHeat: 0 };
  }
  function saveMeta() { try { localStorage.setItem('emberfall-meta', JSON.stringify(ui.meta)); } catch (e) { /* ignore */ } }

  // ---------- card text, printed from the same spec the engine resolves ----------
  function cardText(spec) {
    const lines = [];
    const hits = spec.hits || 1;
    if (spec.dmg) lines.push(`Deal <b>${spec.dmg}</b> damage${hits > 1 ? ` <b>${hits}</b> times` : ''}${spec.target === 'all' ? ' to <b>ALL</b> enemies' : spec.target === 'random' ? ' to a random enemy' : ''}.`);
    if (spec.block) lines.push(`Gain <b>${spec.block}</b> Block.`);
    if (spec.doubleBlock) lines.push('Double your Block.');
    if (spec.vuln) lines.push(`Apply <b>${spec.vuln}</b> Vulnerable${spec.target === 'all' ? ' to ALL enemies' : ''}.`);
    if (spec.weak) lines.push(`Apply <b>${spec.weak}</b> Weak${spec.target === 'all' ? ' to ALL enemies' : ''}.`);
    if (spec.poison) lines.push(`Apply <b>${spec.poison}</b> Poison${spec.target === 'all' ? ' to ALL enemies' : ''}.`);
    if (spec.enemyStr) lines.push(`Enemy loses <b>${-spec.enemyStr}</b> Strength.`);
    if (spec.str) lines.push(`Gain <b>${spec.str}</b> Strength${spec.strTemp ? ' this turn' : ''}.`);
    if (spec.dex) lines.push(`Gain <b>${spec.dex}</b> Dexterity.`);
    if (spec.regen) lines.push(`Gain <b>${spec.regen}</b> Regen.`);
    if (spec.thorns) lines.push(`Gain <b>${spec.thorns}</b> Thorns${spec.thornsTemp ? ' this turn' : ''}.`);
    if (spec.doubleStr) lines.push('Double your Strength.');
    if (spec.power) {
      if (spec.power.fumes) lines.push(`At the start of your turn, apply <b>${spec.power.fumes}</b> Poison to ALL enemies.`);
      if (spec.power.strPerTurn) lines.push(`At the start of your turn, gain <b>${spec.power.strPerTurn}</b> Strength.`);
      if (spec.power.barricade) lines.push('Block is not removed at the start of your turn.');
      if (spec.power.juggernaut) lines.push(`Whenever you gain Block, deal <b>${spec.power.juggernaut}</b> damage to a random enemy.`);
      if (spec.power.rageBlock) lines.push(`Whenever you play an Attack, gain <b>${spec.power.rageBlock}</b> Block.`);
    }
    if (spec.heal) lines.push(`Heal <b>${spec.heal}</b> HP.`);
    if (spec.healPerHit) lines.push('Heal HP equal to unblocked damage dealt.');
    if (spec.maxHpOnKill) lines.push(`If this kills, gain <b>${spec.maxHpOnKill}</b> Max HP.`);
    if (spec.selfDmg) lines.push(`Lose <b>${spec.selfDmg}</b> HP.`);
    if (spec.energy) lines.push(`Gain <b>${spec.energy}</b> Energy.`);
    if (spec.draw) lines.push(`Draw <b>${spec.draw}</b> card${spec.draw > 1 ? 's' : ''}.`);
    if (spec.noDraw) lines.push('You cannot draw more cards this turn.');
    if (spec.exhaustHand) lines.push(`Exhaust all non-Attack cards in your hand. Gain <b>${spec.exhaustHand}</b> Block for each.`);
    if (spec.addBurn) lines.push('Add a Burn to your discard pile.');
    if (spec.endTurnDmg) lines.push(`Unplayable. At end of turn, take <b>${spec.endTurnDmg}</b> damage.`);
    if (spec.endTurnWeak) lines.push(`Unplayable. At end of turn, gain <b>${spec.endTurnWeak}</b> Weak.`);
    if (spec.unplayable && !spec.endTurnDmg && !spec.endTurnWeak) lines.push('Unplayable.');
    if (spec.ethereal) lines.push('Ethereal.');
    if (spec.exhaust) lines.push('Exhaust.');
    return lines.join(' ');
  }
  function cardHtml(inst, opts) {
    opts = opts || {};
    const spec = EF.cardSpec(inst);
    const playable = opts.playable !== false;
    const fan = opts.fan ? `style="transform:rotate(${opts.fan.rot}deg) translateY(${opts.fan.y}px)"` : '';
    return `<div class="card ${spec.type} rarity-${spec.rarity} ${playable ? 'playable' : 'unplayable'} ${opts.selected ? 'selected' : ''} ${opts.cls || ''}"
      ${fan} ${opts.attrs || ''} title="${esc(spec.flavor || '')}">
      ${spec.cost >= 0 ? `<div class="cost">${spec.cost}</div>` : ''}
      <div class="card-name">${esc(spec.name)}${inst.up ? '+' : ''}</div>
      <div class="card-art">${EF.icon(spec.icon)}</div>
      <div class="card-type">${spec.type} · ${spec.rarity}</div>
      <div class="card-text">${cardText(spec)}</div>
      <div class="card-flavor">${esc(spec.flavor || '')}</div>
      ${opts.key ? `<div class="key-hint">${opts.key}</div>` : ''}
    </div>`;
  }
  EF.cardHtml = cardHtml;
  EF.cardText = cardText;

  // ---------- chrome ----------
  function renderTopbar() {
    const run = ui.run;
    const bar = $('#topbar');
    if (!run) {
      bar.innerHTML = `<span class="brand">EMBERFALL SPIRE</span><span class="spacer"></span>
        <span class="stat">✦ ${ui.meta.embers} Embers</span>
        <button class="icon-btn" id="btn-help">? How to play</button>
        <button class="icon-btn" id="btn-mute">${EF.isMuted() ? '🔇 Sound off' : '🔊 Sound on'}</button>`;
    } else {
      const pct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));
      bar.innerHTML = `<span class="brand">EMBERFALL</span>
        <span class="stat hp">♥ ${run.hp}/${run.maxHp} <span class="hpbar"><div style="width:${pct}%"></div></span></span>
        <span class="stat gold">${EF.icon('coin')} ${run.gold}</span>
        <span class="stat">${EF.icon('stairs')} Floor ${Math.max(0, run.floor + 1)}/15 · Act ${EF.actOf(Math.max(0, run.floor))}</span>
        ${run.heat ? `<span class="stat" style="color:#ff9a5c">🔥 Heat ${run.heat}</span>` : ''}
        <span>${run.potions.map((p, i) => p
          ? `<button class="potion-slot ${ui.armedPotion === i ? 'armed' : ''}" data-potion="${i}" title="${esc(EF.POTION_BY_ID[p].name)} — ${esc(EF.POTION_BY_ID[p].text)}">${EF.icon('flask')}<span class="key">${7 + i}</span></button>`
          : `<span class="potion-slot empty">${EF.icon('flask')}</span>`).join(' ')}</span>
        <span class="spacer"></span>
        <span>${run.relics.map((id) => `<span class="relic-chip" title="${esc(EF.RELIC_BY_ID[id].name)} — ${esc(EF.RELIC_BY_ID[id].text)}">${EF.icon(EF.RELIC_BY_ID[id].icon)} ${esc(EF.RELIC_BY_ID[id].name)}</span>`).join(' ')}</span>
        <span class="stat seed">SEED ${esc(run.seed)}</span>
        <button class="icon-btn" id="btn-deck">Deck (${run.deck.length})</button>
        <button class="icon-btn" id="btn-help">?</button>
        <button class="icon-btn" id="btn-mute">${EF.isMuted() ? '🔇' : '🔊'}</button>`;
    }
    const mute = $('#btn-mute'); if (mute) mute.onclick = () => { EF.toggleMute(); renderTopbar(); };
    const help = $('#btn-help'); if (help) help.onclick = showHelp;
    const deck = $('#btn-deck'); if (deck) deck.onclick = () => showDeck(null, null);
    bar.querySelectorAll('[data-potion]').forEach((el) => { el.onclick = () => clickPotion(Number(el.dataset.potion)); });
  }
  function toast(text) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = text;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  EF.toast = toast;

  // ---------- title ----------
  let titleHeat = 0;
  function showTitle() {
    ui.screen = 'title'; ui.run = null; ui.combat = null;
    renderTopbar();
    $('#stage').innerHTML = `<div class="screen"><div class="title-wrap">
      <div class="game-title">EMBERFALL</div>
      <div class="game-subtitle">— Spire of Cinders —</div>
      <p class="title-lore">The spire burns from the inside, and something at the top keeps feeding it.
        You are the Ashwarden: climb <b>15 floors</b> of branching rooms, build a deck from the spoils,
        read every enemy's intent, and put the <b>Ember Tyrant</b> out — or join the ash.</p>
      <div class="menu">
        <button class="big-btn" id="btn-start">▶ &nbsp;Climb the Spire</button>
        <button class="big-btn secondary" id="btn-daily">☀ &nbsp;Daily Seed — ${EF.dailySeedText()}</button>
        <div class="seed-row"><input id="seed-input" maxlength="24" placeholder="CUSTOM SEED" value="${EF.randomSeedText()}">
          <button class="icon-btn" id="btn-seed-start" style="padding:10px 18px">Climb this seed</button></div>
        <div class="heat-row"><span>🔥 Heat (difficulty):</span>
          ${[0, 1, 2, 3, 4, 5].map((h) => `<button class="heat-pip ${h === titleHeat ? 'on' : ''} ${h > ui.meta.maxHeat ? 'locked' : ''}" data-heat="${h}" title="${h > ui.meta.maxHeat ? 'Win a run to unlock higher Heat' : 'Heat ' + h}">${h}</button>`).join('')}
        </div>
        <button class="big-btn secondary" id="btn-how">How to play</button>
      </div>
      <div class="meta-line">✦ <b>${ui.meta.embers}</b> Embers banked · Runs <b>${ui.meta.runs}</b> · Victories <b>${ui.meta.wins}</b> · Best score <b>${ui.meta.bestScore}</b></div>
      <div class="hint-line">Mouse or keys: <kbd>1</kbd>–<kbd>0</kbd> play cards · <kbd>Space</kbd> end turn · <kbd>7</kbd><kbd>8</kbd><kbd>9</kbd> potions · <kbd>D</kbd> deck · <kbd>M</kbd> map</div>
    </div></div>`;
    $('#btn-start').onclick = () => startRun(EF.randomSeedText(), titleHeat);
    $('#btn-daily').onclick = () => startRun(EF.dailySeedText(), titleHeat);
    $('#btn-seed-start').onclick = () => startRun(($('#seed-input').value || 'ASH-0001').trim().toUpperCase(), titleHeat);
    $('#btn-how').onclick = showHelp;
    document.querySelectorAll('[data-heat]').forEach((el) => {
      el.onclick = () => { const h = Number(el.dataset.heat); if (h <= ui.meta.maxHeat) { titleHeat = h; EF.sfx('select'); showTitle(); } };
    });
  }

  function showHelp() {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    overlay.innerHTML = `<div class="panel"><h2>How to climb</h2>
      <p>Each run is a fresh climb up a <b>branching map of 15 floors</b>. Pick your road: fights grow your deck,
      elites guard relics, rest sites heal or upgrade, shops sell power, and strange rooms offer bargains.
      The Ember Tyrant waits at the top — he fights in <b>three phases</b>.</p>
      <div class="help-cols">
        <div><b>Energy &amp; hand.</b> You draw 5 cards and gain 3 Energy each turn. Unspent Energy is lost.</div>
        <div><b>Intents.</b> The badge above each enemy is exactly what it will do next. Plan around it.</div>
        <div><b>Block</b> absorbs damage, then fades at the start of your turn (unless you find the Eternal Wall).</div>
        <div><b>Vulnerable</b> takes +50% attack damage. <b>Weak</b> deals −25%. <b>Frail</b> gains −25% Block.</div>
        <div><b>Poison</b> ticks at the start of the victim's turn, ignoring Block, then fades by 1.</div>
        <div><b>Strength / Dexterity</b> raise every attack / every Block you gain. Stack them and melt bosses.</div>
        <div><b>Deck building.</b> After fights, add 1 of 3 cards — or skip. A lean deck draws its best cards more often.</div>
        <div><b>Relics &amp; potions</b> bend the rules. Elites always drop a relic. Potions are one-shot lifelines.</div>
        <div><b>Heat</b> is ascension difficulty, unlocked by winning. <b>Seeds</b> make runs shareable and repeatable.</div>
        <div><b>Keys:</b> 1–0 select/play a card, click an enemy to aim, Space ends the turn, Esc cancels.</div>
      </div>
      <div class="choice-row"><button class="choice-btn" id="help-close">Back to the fire</button></div></div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#help-close').onclick = () => overlay.remove();
    overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  }

  function showDeck(pickMode, onPick) {
    const run = ui.run; if (!run) return;
    const overlay = document.createElement('div');
    overlay.className = 'overlay';
    const sorted = run.deck.map((c, i) => ({ c, i })).sort((a, b) => {
      const sa = EF.cardSpec(a.c), sb = EF.cardSpec(b.c);
      return sa.type.localeCompare(sb.type) || sa.cost - sb.cost || sa.name.localeCompare(sb.name);
    });
    overlay.innerHTML = `<div class="panel"><h2>${pickMode === 'upgrade' ? 'Choose a card to Upgrade' : pickMode === 'remove' ? 'Choose a card to Remove' : pickMode === 'duplicate' ? 'Choose a card to Duplicate' : 'Your deck'} (${run.deck.length})</h2>
      <p>${pickMode ? 'Click a card to choose it. This cannot be undone.' : 'Every card you have gathered on this climb.'}</p>
      <div class="deck-grid">${sorted.map(({ c, i }) => cardHtml(c, { cls: pickMode ? 'pickable' : 'static', attrs: `data-deck-index="${i}"` })).join('')}</div>
      <div class="choice-row"><button class="choice-btn" id="deck-close">${pickMode ? 'Never mind' : 'Close'}</button></div></div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('#deck-close').onclick = () => { overlay.remove(); if (onPick) onPick(-1); };
    if (pickMode) overlay.querySelectorAll('[data-deck-index]').forEach((el) => {
      el.onclick = () => { const idx = Number(el.dataset.deckIndex); overlay.remove(); EF.sfx('select'); if (onPick) onPick(idx); };
    });
  }
  EF.showDeck = showDeck;

  // ---------- run flow ----------
  function startRun(seed, heat) {
    ui.run = EF.newRun(seed, heat || 0);
    ui.combat = null; ui.selected = -1; ui.armedPotion = -1;
    ui.meta.runs += 1; saveMeta();
    EF.sfx('fire');
    showMap('Choose your first room, Ashwarden.');
  }
  EF.startRun = startRun;

  const NODE_GLYPH = { combat: '⚔', elite: '☠', rest: '♨', shop: '$', event: '?', boss: '♛' };
  const NODE_NAME = { combat: 'Fight', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Mystery', boss: 'THE TYRANT' };
  function showMap(message) {
    ui.screen = 'map'; ui.combat = null; ui.selected = -1; ui.armedPotion = -1;
    const run = ui.run;
    renderTopbar();
    const W = 680, H = 640, rowH = H / 15;
    const pos = (n) => ({ x: 90 + n.col * ((W - 180) / 3), y: H - rowH * (n.floor + 0.5) });
    const reachable = new Set(EF.reachableNodes(run).map((n) => n.id));
    let edges = '', nodes = '';
    for (const row of run.map) for (const n of row) {
      const a = pos(n);
      for (const nextId of n.next) {
        const b = pos(EF.nodeById(run, nextId));
        const taken = run.visited.includes(n.id) && run.visited.includes(nextId);
        edges += `<line class="map-edge ${taken ? 'taken' : ''}" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>`;
      }
    }
    for (const row of run.map) for (const n of row) {
      const p = pos(n);
      const cls = ['map-node', n.type === 'boss' ? 'boss-node' : '',
        run.nodeId === n.id ? 'current' : run.visited.includes(n.id) ? 'visited' : '',
        reachable.has(n.id) ? 'reachable' : ''].join(' ');
      const r = n.type === 'boss' ? 30 : n.type === 'elite' ? 23 : 20;
      nodes += `<g class="${cls}" data-node="${n.id}"><title>Floor ${n.floor + 1} — ${NODE_NAME[n.type]}</title>
        <circle class="disc" cx="${p.x}" cy="${p.y}" r="${r}"/><text x="${p.x}" y="${p.y + 1}">${NODE_GLYPH[n.type]}</text></g>`;
    }
    $('#stage').innerHTML = `<div class="screen" style="justify-content:flex-start">
      <div class="map-head"><h2>THE SPIRE OF CINDERS</h2><p>${esc(message || 'Choose your road upward.')}</p></div>
      <svg id="map-svg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
      <div class="map-legend"><span><b>⚔</b> Fight</span><span><b>☠</b> Elite (relic!)</span><span><b>♨</b> Rest</span>
        <span><b>$</b> Shop</span><span><b>?</b> Mystery</span><span><b>♛</b> The Ember Tyrant</span></div>
    </div>`;
    document.querySelectorAll('.map-node.reachable').forEach((el) => {
      el.onclick = () => enterNode(EF.nodeById(run, el.dataset.node));
    });
  }
  EF.showMap = showMap;

  function enterNode(node) {
    const run = ui.run;
    run.floor = node.floor; run.nodeId = node.id; run.visited.push(node.id);
    EF.sfx('select');
    if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
      ui.combat = EF.startCombat(run, node);
      ui.screen = 'combat';
      renderCombat();
      banner(node.type === 'boss' ? '♛ THE EMBER TYRANT ♛' : node.type === 'elite' ? '☠ ELITE ☠' : '⚔ FIGHT ⚔');
      EF.sfx(node.type === 'boss' ? 'bigHit' : 'fire');
    } else if (node.type === 'rest') showRest();
    else if (node.type === 'shop') { ui.shop = EF.genShop(run); showShop(); }
    else if (node.type === 'event') { ui.event = run.rng.pick(EF.EVENTS); showEvent(); }
  }
  EF.enterNode = enterNode;

  function banner(text) {
    const old = $('#turn-banner'); if (old) old.remove();
    const b = document.createElement('div');
    b.id = 'turn-banner'; b.textContent = text;
    $('#stage').appendChild(b);
    setTimeout(() => b.remove(), 1200);
  }
  EF.banner = banner;

  // ---------- combat rendering ----------
  function statusChips(st, powers) {
    const chips = [];
    const add = (cls, label, v) => { if (v) chips.push(`<span class="status-chip ${cls}">${label} ${v > 0 ? '+' : ''}${v}</span>`); };
    add('st-str', '💪 Str', st.str); add('st-dex', '🌀 Dex', st.dex);
    if (st.weak) chips.push(`<span class="status-chip st-weak">Weak ${st.weak}</span>`);
    if (st.vuln) chips.push(`<span class="status-chip st-vuln">Vuln ${st.vuln}</span>`);
    if (st.frail) chips.push(`<span class="status-chip st-frail">Frail ${st.frail}</span>`);
    if (st.poison) chips.push(`<span class="status-chip st-poison">☠ Poison ${st.poison}</span>`);
    if (st.thorns) chips.push(`<span class="status-chip st-thorns">Thorns ${st.thorns}</span>`);
    if (st.regen) chips.push(`<span class="status-chip st-regen">Regen ${st.regen}</span>`);
    if (st.ritual) chips.push(`<span class="status-chip st-ritual">Ritual ${st.ritual}</span>`);
    if (powers) {
      if (powers.fumes) chips.push(`<span class="status-chip st-poison">Fumes ${powers.fumes}</span>`);
      if (powers.barricade) chips.push('<span class="status-chip st-dex">Eternal Wall</span>');
      if (powers.juggernaut) chips.push(`<span class="status-chip st-str">Juggernaut ${powers.juggernaut}</span>`);
      if (powers.rageBlock) chips.push(`<span class="status-chip st-str">Rage ${powers.rageBlock}</span>`);
      if (powers.strPerTurn) chips.push(`<span class="status-chip st-str">Tyrant Form ${powers.strPerTurn}</span>`);
    }
    return chips.join('');
  }
  function intentHtml(enemy) {
    const m = enemy.intent;
    if (!m) return '';
    const dmg = EF.intentDamage(enemy);
    let main, safe = false;
    if (m.kind === 'attack') main = `⚔ ${dmg.dmg}${dmg.hits > 1 ? '×' + dmg.hits : ''}`;
    else if (m.kind === 'block') { main = `🛡 Block ${m.block}`; safe = true; }
    else if (m.kind === 'buff') { main = '⬆ Buffing'; safe = true; }
    else if (m.kind === 'debuff') main = '⬇ Debuff';
    else if (m.kind === 'curse') main = '🃏 Curse';
    else if (m.kind === 'ritual') { main = '✦ Ritual'; safe = true; }
    else if (m.kind === 'charge') main = '⚠ CHARGING';
    else if (m.kind === 'summon') main = '✚ Summoning';
    else main = m.label;
    return `<div class="intent ${safe ? 'safe' : ''}" title="${esc(m.label)}">${main} <span class="intent-label">${esc(m.label)}</span></div>`;
  }
  function fighterHtml(kind, data) {
    const run = ui.run, combat = ui.combat;
    if (kind === 'hero') {
      const pct = Math.max(0, (run.hp / run.maxHp) * 100);
      return `<div class="fighter hero" id="fighter-hero">
        <div style="height:31px"></div>
        ${EF.creatureArt('hero', 28)}
        ${combat.playerBlock > 0 ? `<div class="block-chip">🛡 ${combat.playerBlock}</div>` : ''}
        <div class="fighter-name">The Ashwarden</div>
        <div class="fighter-hp"><div class="bar"><div class="fill" style="width:${pct}%"></div><div class="num">${run.hp} / ${run.maxHp}</div></div></div>
        <div class="status-row">${statusChips(combat.st, combat.powers)}</div></div>`;
    }
    const e = data;
    const pct = Math.max(0, (e.hp / e.maxHp) * 100);
    const targetable = (ui.selected >= 0 || ui.armedPotion >= 0) && e.hp > 0;
    return `<div class="fighter ${e.boss ? 'boss' : ''} ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}" data-enemy="${combat.enemies.indexOf(e)}">
      ${e.hp > 0 ? intentHtml(e) : '<div style="height:31px"></div>'}
      ${EF.creatureArt(e.art, e.hue)}
      ${e.block > 0 ? `<div class="block-chip">🛡 ${e.block}</div>` : ''}
      <div class="fighter-name">${esc(e.name)}${e.elite ? ' ☠' : ''}${e.boss && e.phase > 1 ? ' · Phase ' + e.phase : ''}</div>
      <div class="fighter-hp"><div class="bar"><div class="fill" style="width:${pct}%"></div><div class="num">${Math.max(0, e.hp)} / ${e.maxHp}</div></div></div>
      <div class="status-row">${statusChips(e.st)}</div></div>`;
  }

  function renderCombat() {
    const run = ui.run, combat = ui.combat;
    renderTopbar();
    const hand = combat.hand;
    const mid = (hand.length - 1) / 2;
    const targeting = ui.selected >= 0 || ui.armedPotion >= 0;
    $('#stage').innerHTML = `<div id="combat">
      ${targeting ? `<div class="target-hint">🎯 Choose a target ${ui.selected >= 0 ? 'for ' + esc(EF.cardSpec(hand[ui.selected]).name) : ''} — Esc to cancel</div>` : ''}
      <div id="arena">
        <div id="combat-log">${combat.log.slice(-6).map(esc).join('<br>')}</div>
        ${fighterHtml('hero')}
        <div id="enemies">${combat.enemies.map((e) => fighterHtml('enemy', e)).join('')}</div>
      </div>
      <div id="hand-zone">
        <div id="energy-orb"><div class="num">${combat.energy}/${combat.maxEnergy}</div><div class="lbl">ENERGY</div></div>
        <button class="pile-btn" id="draw-pile" title="Draw pile"><span>🂠 Draw</span><span class="count">${combat.drawPile.length}</span></button>
        <div id="hand">${hand.map((inst, i) => cardHtml(inst, {
          playable: EF.canPlay(run, combat, inst) && !ui.busy,
          selected: i === ui.selected,
          key: String((i + 1) % 10),
          fan: { rot: (i - mid) * 3.4, y: Math.abs(i - mid) * 7 },
          attrs: `data-hand="${i}"`,
        })).join('')}</div>
        <button class="pile-btn" id="discard-pile" title="Discard pile"><span>Discard</span><span class="count">${combat.discard.length}</span></button>
        <button id="end-turn" ${ui.busy || combat.over ? 'disabled' : ''}>END TURN ⏭</button>
      </div>
    </div>`;
    document.querySelectorAll('[data-hand]').forEach((el) => { el.onclick = () => clickCard(Number(el.dataset.hand)); });
    document.querySelectorAll('[data-enemy]').forEach((el) => { el.onclick = () => clickEnemy(Number(el.dataset.enemy)); });
    $('#end-turn').onclick = clickEndTurn;
    $('#draw-pile').onclick = () => toast(`Draw pile: ${combat.drawPile.length} cards · Exhausted: ${combat.exhaustPile.length}`);
    $('#discard-pile').onclick = () => toast(`Discard pile: ${combat.discard.length} cards`);
  }
  EF.renderCombat = renderCombat;

  function floater(anchorEl, text, cls) {
    if (!anchorEl) return;
    const stage = $('#stage').getBoundingClientRect();
    const r = anchorEl.getBoundingClientRect();
    const f = document.createElement('div');
    f.className = 'floater ' + cls;
    f.textContent = text;
    f.style.left = (r.left - stage.left + r.width / 2 + (Math.random() * 44 - 22)) + 'px';
    f.style.top = (r.top - stage.top + r.height * 0.32) + 'px';
    $('#stage').appendChild(f);
    setTimeout(() => f.remove(), 1100);
  }
  function playEvents(events) {
    const combat = ui.combat;
    let delay = 0;
    for (const ev of events) {
      const at = delay; delay += 130;
      setTimeout(() => {
        if (ev.t === 'hit') {
          const el = ev.who === 'player' ? $('#fighter-hero') : document.querySelector(`[data-enemy="${combat.enemies.indexOf(ev.who)}"]`);
          if (el) { el.classList.remove('hit-flash'); void el.offsetWidth; el.classList.add('hit-flash'); }
          if (ev.amount > 0) floater(el, '-' + ev.amount, ev.who === 'player' ? 'hurt' : 'dmg');
          else if (ev.blocked > 0) floater(el, 'Blocked', 'block');
          EF.sfx(ev.amount >= 18 ? 'bigHit' : ev.who === 'player' ? 'hurt' : 'hit');
          if (ev.amount >= 16) { const c = $('#combat'); if (c) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); } }
        } else if (ev.t === 'block') { floater($('#fighter-hero'), '🛡 +' + ev.amount, 'block'); EF.sfx('block'); }
        else if (ev.t === 'heal') { floater($('#fighter-hero'), '+' + ev.amount + ' HP', 'heal'); EF.sfx('heal'); }
        else if (ev.t === 'die') EF.sfx('death');
        else if (ev.t === 'phase') { banner('♛ PHASE ' + ev.phase + ' ♛'); EF.sfx('bigHit'); }
        else if (ev.t === 'play') EF.sfx('card');
        else if (ev.t === 'potion') EF.sfx('potion');
        else if (ev.t === 'shuffle') toast('Discard shuffled into draw pile');
      }, at);
    }
    return delay;
  }

  function clickCard(i) {
    const run = ui.run, combat = ui.combat;
    if (!combat || ui.busy || combat.over) return;
    const inst = combat.hand[i];
    if (!inst) return;
    if (!EF.canPlay(run, combat, inst)) { EF.sfx('error'); toast(EF.cardSpec(inst).unplayable ? 'That card cannot be played.' : 'Not enough Energy.'); return; }
    const spec = EF.cardSpec(inst);
    if (spec.target === 'enemy') {
      if (EF.alive(combat).length === 1) resolvePlay(i, combat.enemies.indexOf(EF.alive(combat)[0]));
      else { ui.selected = ui.selected === i ? -1 : i; ui.armedPotion = -1; EF.sfx('select'); renderCombat(); }
    } else resolvePlay(i, -1);
  }
  function clickEnemy(idx) {
    const combat = ui.combat;
    if (!combat || ui.busy) return;
    if (ui.armedPotion >= 0) {
      const slot = ui.armedPotion; ui.armedPotion = -1;
      const events = EF.usePotion(ui.run, combat, slot, idx);
      afterAction(events);
    } else if (ui.selected >= 0) {
      const i = ui.selected; ui.selected = -1;
      resolvePlay(i, idx);
    }
  }
  function clickPotion(slot) {
    const run = ui.run, combat = ui.combat;
    const id = run.potions[slot];
    if (!id || ui.busy) return;
    const spec = EF.POTION_BY_ID[id];
    if (combat && spec.target === 'enemy' && EF.alive(combat).length > 1) {
      ui.armedPotion = ui.armedPotion === slot ? -1 : slot; ui.selected = -1;
      EF.sfx('select'); renderCombat(); renderTopbar();
      return;
    }
    const target = combat && EF.alive(combat).length ? combat.enemies.indexOf(EF.alive(combat)[0]) : -1;
    const events = EF.usePotion(run, combat, slot, target);
    if (combat) afterAction(events);
    else { EF.sfx('potion'); renderTopbar(); toast(spec.name + ' used.'); }
  }
  function resolvePlay(i, targetIdx) {
    const events = EF.playCard(ui.run, ui.combat, i, targetIdx);
    afterAction(events);
  }
  function afterAction(events) {
    ui.busy = true;
    renderCombat();
    const wait = playEvents(events);
    setTimeout(() => {
      ui.busy = false;
      if (ui.combat && ui.combat.over) finishCombat();
      else if (ui.combat) renderCombat();
      renderTopbar();
    }, Math.min(wait + 260, 1500));
  }
  function clickEndTurn() {
    const combat = ui.combat;
    if (!combat || ui.busy || combat.over) return;
    ui.selected = -1; ui.armedPotion = -1;
    const events = EF.endTurn(ui.run, combat);
    ui.busy = true;
    renderCombat();
    const wait = playEvents(events);
    setTimeout(() => {
      ui.busy = false;
      if (combat.over) finishCombat();
      else { renderCombat(); banner('Turn ' + combat.turn); EF.sfx('turn'); }
    }, Math.min(wait + 320, 2200));
  }

  function finishCombat() {
    const run = ui.run, combat = ui.combat;
    if (!combat.won) { EF.sfx('defeat'); showEnd(false); return; }
    EF.sfx('victory');
    const node = combat.node;
    ui.rewards = EF.combatRewards(run, node);
    ui.rewards.node = node;
    if (ui.rewards.relic) EF.gainRelic(run, ui.rewards.relic);
    showRewards();
  }
  function showRewards() {
    ui.screen = 'reward';
    const run = ui.run, r = ui.rewards;
    renderTopbar();
    const potionSlot = run.potions.indexOf(null);
    $('#stage').innerHTML = `<div class="screen"><div class="panel" style="text-align:center">
      <h2>${r.node.type === 'boss' ? '♛ THE TYRANT FALLS ♛' : r.node.type === 'elite' ? '☠ Elite slain!' : '⚔ Victory!'}</h2>
      <div class="reward-gold">+${r.gold} Gold ${EF.icon('coin')}</div>
      ${r.relic ? `<p style="margin-top:8px">Relic claimed: <b style="color:var(--gold)">${EF.icon(EF.RELIC_BY_ID[r.relic].icon)} ${esc(EF.RELIC_BY_ID[r.relic].name)}</b> — ${esc(EF.RELIC_BY_ID[r.relic].text)}</p>` : ''}
      ${r.potion ? `<p style="margin-top:6px">${potionSlot >= 0 ? `Potion found: <b style="color:var(--frost)">${esc(EF.POTION_BY_ID[r.potion].name)}</b>` : 'A potion was found, but your belt is full.'}
        ${potionSlot >= 0 ? '<button class="icon-btn" id="take-potion">Take potion</button>' : ''}</p>` : ''}
      <p style="margin-top:14px">Add a card to your deck — or skip and stay lean:</p>
      <div class="card-row">${r.choices.map((id, i) => cardHtml({ id, up: EF.hasRelic(run, 'toxic-egg') }, { cls: 'static', attrs: `data-reward="${i}"`, key: String(i + 1) })).join('')}</div>
      <div class="choice-row"><button class="choice-btn" id="skip-reward">Skip card<small>A smaller deck draws its best cards more often</small></button></div>
    </div></div>`;
    const done = () => {
      if (r.node.type === 'boss') showEnd(true);
      else showMap('The way up is open. Choose your next room.');
    };
    document.querySelectorAll('[data-reward]').forEach((el) => {
      el.onclick = () => {
        const id = r.choices[Number(el.dataset.reward)];
        EF.addCardToDeck(run, id);
        EF.sfx('coin'); toast(EF.CARD_BY_ID[id].name + ' added to your deck');
        done();
      };
    });
    $('#skip-reward').onclick = done;
    const tp = $('#take-potion');
    if (tp) tp.onclick = () => { run.potions[potionSlot] = r.potion; EF.sfx('potion'); tp.remove(); renderTopbar(); };
  }

  // ---------- rest / shop / event ----------
  function showRest() {
    ui.screen = 'rest';
    const run = ui.run;
    renderTopbar();
    const healAmt = Math.floor(run.maxHp * 0.35);
    $('#stage').innerHTML = `<div class="screen"><div class="panel" style="text-align:center">
      <div class="event-art">${EF.icon('campfire')}</div>
      <h2>Rest Site</h2>
      <p>A sheltered ledge, a small fire, and a moment where the spire is not trying to kill you. HP ${run.hp}/${run.maxHp}.</p>
      <div class="choice-row">
        <button class="choice-btn" id="rest-heal">♨ Rest<small>Heal ${healAmt} HP (35% of max)</small></button>
        <button class="choice-btn" id="rest-smith">🔨 Smith<small>Upgrade a card in your deck</small></button>
        ${EF.hasRelic(run, 'dreamcatcher') ? '<button class="choice-btn" id="rest-dream">✦ Dream<small>Dream Catcher: add a card</small></button>' : ''}
      </div></div></div>`;
    $('#rest-heal').onclick = () => { const a = EF.restHeal(run); EF.sfx('heal'); toast('Healed ' + a + ' HP'); showMap('Rested. The climb continues.'); };
    $('#rest-smith').onclick = () => showDeck('upgrade', (idx) => {
      if (idx < 0) return;
      if (run.deck[idx].up) { toast('Already upgraded — pick another.'); showRest(); return; }
      run.deck[idx].up = true; EF.sfx('coin');
      toast(EF.CARD_BY_ID[run.deck[idx].id].name + '+ forged!');
      showMap('Your deck grows sharper. Choose your next room.');
    });
    const dream = $('#rest-dream');
    if (dream) dream.onclick = () => {
      ui.rewards = { gold: 0, choices: EF.rollCardChoices(run, 3, 0), relic: null, potion: null, node: { type: 'rest' } };
      showRewards();
    };
  }

  function showShop() {
    ui.screen = 'shop';
    const run = ui.run, shop = ui.shop;
    renderTopbar();
    $('#stage').innerHTML = `<div class="screen" style="justify-content:flex-start"><div class="panel" style="width:min(98vw,1180px);max-width:1180px;text-align:center">
      <h2>$ The Ember Merchant $</h2>
      <p>“Gold for power, Ashwarden. No refunds, no questions.” &nbsp;·&nbsp; You carry <b style="color:var(--gold)">${run.gold} Gold</b></p>
      <div class="shop-grid">
        ${shop.cards.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
          ${cardHtml({ id: item.id, up: EF.hasRelic(run, 'toxic-egg') }, { cls: 'static', attrs: `data-shop-card="${i}"` })}
          <span class="price-tag">${EF.icon('coin')} ${item.price}</span></div>`).join('')}
        ${shop.relics.map((item, i) => `<div class="shop-item ${item.sold ? 'sold' : ''}">
          <div class="relic-offer" data-shop-relic="${i}" style="cursor:pointer"><div style="font-size:11px;letter-spacing:2.5px;font-weight:800">RELIC</div>
            ${EF.icon(EF.RELIC_BY_ID[item.id].icon)}<h3>${esc(EF.RELIC_BY_ID[item.id].name)}</h3><p>${esc(EF.RELIC_BY_ID[item.id].text)}</p></div>
          <span class="price-tag">${EF.icon('coin')} ${item.price}</span></div>`).join('')}
      </div>
      <div class="choice-row">
        <button class="choice-btn" id="shop-remove" ${run.gold < shop.removePrice ? 'disabled' : ''}>✂ Card Removal — ${shop.removePrice} Gold<small>Thin the deck, sharpen the draw</small></button>
        <button class="choice-btn" id="shop-heal" ${run.gold < shop.healPrice || run.hp >= run.maxHp ? 'disabled' : ''}>♥ Mending Draught — ${shop.healPrice} Gold<small>Heal ${shop.healAmount} HP now</small></button>
        <button class="choice-btn" id="shop-leave">Leave<small>Back to the climb</small></button>
      </div></div></div>`;
    document.querySelectorAll('[data-shop-card]').forEach((el) => {
      el.onclick = () => {
        const item = shop.cards[Number(el.dataset.shopCard)];
        if (item.sold) return;
        if (run.gold < item.price) { EF.sfx('error'); toast('Not enough Gold.'); return; }
        run.gold -= item.price; item.sold = true;
        EF.addCardToDeck(run, item.id); EF.sfx('coin');
        toast(EF.CARD_BY_ID[item.id].name + ' purchased');
        showShop();
      };
    });
    document.querySelectorAll('[data-shop-relic]').forEach((el) => {
      el.onclick = () => {
        const item = shop.relics[Number(el.dataset.shopRelic)];
        if (item.sold) return;
        if (run.gold < item.price) { EF.sfx('error'); toast('Not enough Gold.'); return; }
        run.gold -= item.price; item.sold = true;
        EF.gainRelic(run, item.id); EF.sfx('coin');
        toast(EF.RELIC_BY_ID[item.id].name + ' claimed!');
        showShop();
      };
    });
    $('#shop-remove').onclick = () => showDeck('remove', (idx) => {
      if (idx < 0) { showShop(); return; }
      run.gold -= shop.removePrice;
      const removed = run.deck.splice(idx, 1)[0];
      EF.sfx('coin'); toast(EF.CARD_BY_ID[removed.id].name + ' removed from your deck');
      showShop();
    });
    $('#shop-heal').onclick = () => {
      run.gold -= shop.healPrice;
      run.hp = Math.min(run.maxHp, run.hp + shop.healAmount);
      EF.sfx('heal'); showShop();
    };
    $('#shop-leave').onclick = () => showMap('The merchant waves you upward.');
  }
  EF.showShop = showShop;

  function showEvent() {
    ui.screen = 'event';
    const run = ui.run, ev = ui.event;
    renderTopbar();
    const icons = { shrine: 'pyre', forge: 'anvil', mirror: 'smoke', beggar: 'coin', library: 'trance', gamble: 'spark' };
    $('#stage').innerHTML = `<div class="screen"><div class="panel" style="text-align:center">
      <div class="event-art">${EF.icon(icons[ev.id] || 'question')}</div>
      <h2>${esc(ev.title)}</h2><p>${esc(ev.text)}</p>
      <div class="choice-row">${ev.choices.map((c, i) => `
        <button class="choice-btn" data-choice="${i}" ${c.needGold && run.gold < c.needGold ? 'disabled' : ''}>${esc(c.label)}<small>${esc(c.hint)}</small></button>`).join('')}
      </div></div></div>`;
    document.querySelectorAll('[data-choice]').forEach((el) => {
      el.onclick = () => applyEventChoice(ev.choices[Number(el.dataset.choice)]);
    });
  }
  function applyEventChoice(choice) {
    const run = ui.run;
    if (choice.costGold) run.gold -= choice.costGold;
    if (choice.hurt) run.hp -= choice.hurt;
    const back = (msg) => { if (run.hp <= 0) { EF.sfx('defeat'); showEnd(false); } else showMap(msg); };
    switch (choice.effect) {
      case 'heal': run.hp = Math.min(run.maxHp, run.hp + choice.amount); EF.sfx('heal'); back('Warmth, briefly. Choose your next room.'); break;
      case 'gold': run.gold += choice.amount; EF.sfx('coin'); back('Pockets heavier. Choose your next room.'); break;
      case 'goldHurt': run.gold += choice.amount; EF.sfx('coin'); back('Shards and gold. Choose your next room.'); break;
      case 'maxHp': run.maxHp += choice.amount; run.hp += choice.amount; EF.sfx('heal'); back('Stronger than before. Choose your next room.'); break;
      case 'upgradeRandom': {
        const pool = run.deck.filter((c) => !c.up);
        if (pool.length) { const c = run.rng.pick(pool); c.up = true; toast(EF.CARD_BY_ID[c.id].name + '+ blessed by flame'); }
        EF.sfx('coin'); back('The flame approves. Choose your next room.'); break;
      }
      case 'upgradeChoice': showDeck('upgrade', (idx) => {
        if (idx >= 0 && !run.deck[idx].up) { run.deck[idx].up = true; toast(EF.CARD_BY_ID[run.deck[idx].id].name + '+ reforged'); }
        back('The forge sings. Choose your next room.');
      }); break;
      case 'removeChoice': showDeck('remove', (idx) => {
        if (idx >= 0) run.deck.splice(idx, 1);
        back('Lighter. Choose your next room.');
      }); break;
      case 'removeHeal': showDeck('remove', (idx) => {
        if (idx >= 0) run.deck.splice(idx, 1);
        run.hp = Math.min(run.maxHp, run.hp + choice.amount);
        back('Ash and insight. Choose your next room.');
      }); break;
      case 'duplicateChoice': showDeck('duplicate', (idx) => {
        if (idx >= 0) run.deck.push({ id: run.deck[idx].id, up: run.deck[idx].up });
        back('Two of you walk on. Choose your next room.');
      }); break;
      case 'relicBurn': { const id = EF.randomRelic(run); if (id) EF.gainRelic(run, id); run.deck.push({ id: 'burn', up: false }); EF.sfx('coin'); back('A relic, and a coal that will not cool.'); break; }
      case 'relicHurt': { const id = EF.randomRelic(run); if (id) { EF.gainRelic(run, id); toast(EF.RELIC_BY_ID[id].name + ' claimed'); } EF.sfx('coin'); back('The beggar nods, satisfied.'); break; }
      case 'rareCard': case 'rareHurt': {
        const id = run.rng.pick(EF.CARDS.filter((c) => c.rarity === 'rare')).id;
        EF.addCardToDeck(run, id); toast(EF.CARD_BY_ID[id].name + ' added to your deck'); EF.sfx('coin');
        back('Power, at a price. Choose your next room.'); break;
      }
      case 'twoCards': {
        const ids = EF.rollCardChoices(run, 2, 10);
        ids.forEach((id) => EF.addCardToDeck(run, id));
        toast(ids.map((id) => EF.CARD_BY_ID[id].name).join(' + ') + ' added'); EF.sfx('coin');
        back('The library closes itself. Choose your next room.'); break;
      }
      case 'curseDoubt': run.deck.push({ id: 'doubt', up: false }); EF.sfx('error'); back('His laughter follows you up.'); break;
      case 'gamble':
        if (run.rng.chance(0.5)) { run.gold += 90; EF.sfx('coin'); toast('The dice love you: +90 Gold'); }
        else { EF.sfx('error'); toast('The dice are cold. Gold lost.'); }
        back('The figure is gone. Choose your next room.'); break;
      default: back('Nothing happens. The spire waits.');
    }
    renderTopbar();
  }

  // ---------- end of run ----------
  function showEnd(won) {
    ui.screen = 'end';
    const run = ui.run;
    const finalScore = EF.score(run, won);
    const embersEarned = Math.floor(finalScore / 90);
    ui.meta.embers += embersEarned;
    if (won) { ui.meta.wins += 1; ui.meta.maxHeat = Math.min(5, Math.max(ui.meta.maxHeat, run.heat + 1)); }
    ui.meta.bestScore = Math.max(ui.meta.bestScore, finalScore);
    saveMeta();
    renderTopbar();
    const s = run.stats;
    $('#stage').innerHTML = `<div class="screen"><div class="panel" style="text-align:center">
      <div class="event-art">${EF.icon(won ? 'crown' : 'skull')}</div>
      <h2>${won ? '♛ THE SPIRE GOES DARK ♛' : 'The ash takes another'}</h2>
      <p>${won
        ? 'The Ember Tyrant crumbles, and for the first time in a century the spire is only a tower. The Ashwardens will sing of seed <b>' + esc(run.seed) + '</b>.'
        : 'You fell on floor ' + (run.floor + 1) + ' of seed <b>' + esc(run.seed) + '</b>. The spire keeps your warmth — but every climb teaches the next.'}</p>
      <div class="end-stats">
        <div class="cell"><div class="v">${finalScore}</div><div class="k">Score</div></div>
        <div class="cell"><div class="v">${run.floor + 1}/15</div><div class="k">Floor reached</div></div>
        <div class="cell"><div class="v">✦ ${embersEarned}</div><div class="k">Embers banked</div></div>
        <div class="cell"><div class="v">${s.kills}</div><div class="k">Enemies slain</div></div>
        <div class="cell"><div class="v">${s.elites}</div><div class="k">Elites felled</div></div>
        <div class="cell"><div class="v">${run.deck.length}</div><div class="k">Cards in deck</div></div>
        <div class="cell"><div class="v">${run.relics.length}</div><div class="k">Relics held</div></div>
        <div class="cell"><div class="v">${s.cardsPlayed}</div><div class="k">Cards played</div></div>
        <div class="cell"><div class="v">${s.damageDealt}</div><div class="k">Damage dealt</div></div>
      </div>
      ${won && run.heat < 5 ? `<p>🔥 <b>Heat ${run.heat + 1}</b> unlocked — a harder spire awaits.</p>` : ''}
      <div class="choice-row">
        <button class="choice-btn" id="end-again">▶ Climb again<small>New random seed</small></button>
        <button class="choice-btn" id="end-retry">↻ Retry seed ${esc(run.seed)}<small>Same spire, wiser Ashwarden</small></button>
        <button class="choice-btn" id="end-title">Title screen</button>
      </div></div></div>`;
    $('#end-again').onclick = () => startRun(EF.randomSeedText(), run.heat);
    $('#end-retry').onclick = () => startRun(run.seed, run.heat);
    $('#end-title').onclick = showTitle;
    if (won) EF.sfx('victory');
  }
  EF.showEnd = showEnd;
  EF.showTitle = showTitle;
  EF.showRewards = showRewards;
  EF.showRest = showRest;
  EF.showEvent = showEvent;

  // ---------- keyboard ----------
  document.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const key = e.key.toLowerCase();
    if (key === 'escape') {
      ui.selected = -1; ui.armedPotion = -1;
      if (ui.screen === 'combat') renderCombat();
      return;
    }
    if (ui.screen === 'combat' && ui.combat && !ui.busy) {
      if (key === ' ' || key === 'enter') { e.preventDefault(); clickEndTurn(); return; }
      const num = parseInt(key, 10);
      if (!Number.isNaN(num)) {
        if (num >= 7 && num <= 9 && ui.run.potions[num - 7]) { clickPotion(num - 7); return; }
        const idx = num === 0 ? 9 : num - 1;
        if (idx < ui.combat.hand.length) { clickCard(idx); return; }
      }
    }
    if (key === 'd' && ui.run) showDeck(null, null);
    if (key === 'm' && ui.run && ui.screen !== 'combat') showMap('Your road so far.');
  });

  // ---------- ember particle backdrop ----------
  function startBackdrop() {
    const canvas = $('#bg');
    const ctx = canvas.getContext('2d');
    let W, H, embers = [];
    function resize() {
      W = canvas.width = window.innerWidth;
      H = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    for (let i = 0; i < 90; i++) embers.push({
      x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.6,
      vy: 0.0004 + Math.random() * 0.0016, sway: Math.random() * Math.PI * 2, hue: 18 + Math.random() * 26,
    });
    function frame(t) {
      const act = ui.run ? EF.actOf(Math.max(0, ui.run.floor)) : 1;
      const top = ['#1a0d18', '#120806', '#0d0a1c', '#160a24'][act];
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, top);
      grad.addColorStop(0.55, '#241008');
      grad.addColorStop(1, '#3d1608');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      // distant spire silhouette
      ctx.fillStyle = 'rgba(10,5,8,0.75)';
      const cx = W / 2;
      ctx.beginPath();
      ctx.moveTo(cx - W * 0.30, H);
      ctx.lineTo(cx - W * 0.055, H * 0.30);
      ctx.lineTo(cx - W * 0.028, H * 0.16);
      ctx.lineTo(cx, H * 0.05);
      ctx.lineTo(cx + W * 0.028, H * 0.16);
      ctx.lineTo(cx + W * 0.055, H * 0.30);
      ctx.lineTo(cx + W * 0.30, H);
      ctx.closePath(); ctx.fill();
      // lit windows up the spire
      ctx.fillStyle = 'rgba(255,180,80,0.85)';
      for (let i = 0; i < 15; i++) {
        const wy = H * (0.88 - i * 0.052);
        const spread = W * 0.028 + (H - wy) * 0.10;
        const wx = cx + Math.sin(i * 12.9898) * spread * 0.62;
        const flicker = 0.55 + 0.45 * Math.sin(t / 300 + i * 1.7);
        ctx.globalAlpha = flicker;
        ctx.fillRect(wx - 3, wy - 4, 6, 8);
      }
      ctx.globalAlpha = 1;
      // rising embers
      for (const p of embers) {
        p.y -= p.vy;
        p.sway += 0.012;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        const x = (p.x + Math.sin(p.sway) * 0.008) * W;
        const y = p.y * H;
        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue},100%,${58 + Math.sin(p.sway * 2) * 14}%,0.85)`;
        ctx.shadowColor = 'rgba(255,140,40,0.9)';
        ctx.shadowBlur = 9;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  EF.startBackdrop = startBackdrop;
})();
