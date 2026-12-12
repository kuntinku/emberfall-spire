// EMBERFALL SPIRE content tables: cards, relics, potions, enemies, events.
// A card is a small effect spec; the engine resolves it and the UI prints its text
// from the same numbers, so what a card says is always what it does.
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});

  // type: attack | skill | power. target: enemy | all | none.
  // upgrade: field overrides applied when the card is upgraded at a rest site or shop.
  const CARDS = [
    // ---- starter deck ----
    { id: 'strike', name: 'Ember Strike', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', dmg: 6, icon: 'blade', flavor: 'The first lesson of the Ashwardens.', upgrade: { dmg: 9 } },
    { id: 'defend', name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'none', block: 5, icon: 'shield', flavor: 'Ash remembers being a wall.', upgrade: { block: 8 } },
    { id: 'kindle', name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', dmg: 4, vuln: 2, icon: 'spark', flavor: 'Catch, then burn.', upgrade: { dmg: 6, vuln: 3 } },
    // ---- common ----
    { id: 'cleave', name: 'Cinder Arc', cost: 1, type: 'attack', rarity: 'common', target: 'all', dmg: 8, icon: 'arc', flavor: 'One swing, every throat.', upgrade: { dmg: 11 } },
    { id: 'twinfang', name: 'Twin Fang', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 4, hits: 2, icon: 'fang', flavor: 'It bites twice because once is rude.', upgrade: { dmg: 5 } },
    { id: 'pommel', name: 'Pommel Tap', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 7, draw: 1, icon: 'pommel', flavor: 'A knock, then an idea.', upgrade: { dmg: 9, draw: 2 } },
    { id: 'shrug', name: 'Shrug It Off', cost: 1, type: 'skill', rarity: 'common', target: 'none', block: 8, draw: 1, icon: 'cloak', flavor: 'Pain is weather. Dress for it.', upgrade: { block: 11 } },
    { id: 'ironwave', name: 'Iron Wave', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 5, block: 5, icon: 'wave', flavor: 'The tide is made of doors.', upgrade: { dmg: 7, block: 7 } },
    { id: 'dart', name: 'Widow Dart', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 3, poison: 3, icon: 'dart', flavor: 'She signs her work in green.', upgrade: { dmg: 4, poison: 5 } },
    { id: 'trip', name: 'Caltrop Trip', cost: 0, type: 'skill', rarity: 'common', target: 'enemy', weak: 2, icon: 'caltrop', flavor: 'Down you go.', upgrade: { weak: 3 } },
    { id: 'siphon', name: 'Siphon Warmth', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 5, heal: 3, icon: 'siphon', flavor: 'Your heat looks better on me.', upgrade: { dmg: 7, heal: 4 } },
    { id: 'brace', name: 'Brace for Impact', cost: 2, type: 'skill', rarity: 'common', target: 'none', block: 14, icon: 'brace', flavor: 'Feet planted. Teeth set.', upgrade: { block: 18 } },
    { id: 'sparkshot', name: 'Spark Shot', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', dmg: 3, icon: 'spark', flavor: 'Small, but it starts fires.', upgrade: { dmg: 5 } },
    { id: 'smokeveil', name: 'Smoke Veil', cost: 1, type: 'skill', rarity: 'common', target: 'none', block: 6, draw: 2, exhaust: true, icon: 'smoke', flavor: 'Now you see the Ashwarden. Now—', upgrade: { block: 9 } },
    { id: 'headbutt', name: 'Bell Ringer', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', dmg: 9, weak: 1, icon: 'bell', flavor: 'Ding. Dinner is served.', upgrade: { dmg: 12 } },
    { id: 'flex', name: 'Stoke the Blood', cost: 0, type: 'skill', rarity: 'common', target: 'none', str: 2, strTemp: 2, icon: 'muscle', flavor: 'Briefly, a furnace.', upgrade: { str: 4, strTemp: 4 } },
    // ---- uncommon ----
    { id: 'uppercut', name: 'Foundry Uppercut', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 13, vuln: 2, weak: 1, icon: 'fist', flavor: 'Cast in iron. Delivered by hand.', upgrade: { dmg: 17 } },
    { id: 'inflame', name: 'Inner Furnace', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', str: 2, icon: 'furnace', flavor: 'It never really goes out.', upgrade: { str: 3 } },
    { id: 'footwork', name: 'Ember Step', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', dex: 2, icon: 'boot', flavor: 'The floor is lava. Good.', upgrade: { dex: 3 } },
    { id: 'fumes', name: 'Noxious Fumes', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', power: { fumes: 2 }, icon: 'fumes', flavor: 'Breathe deep. Regret it.', upgrade: { power: { fumes: 3 } } },
    { id: 'flamebarrier', name: 'Flame Barrier', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', block: 12, thorns: 4, thornsTemp: true, icon: 'barrier', flavor: 'Touch me and learn.', upgrade: { block: 16, thorns: 6 } },
    { id: 'bloodprice', name: 'Blood Price', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 20, selfDmg: 3, icon: 'blood', flavor: 'A fair trade, says the knife.', upgrade: { dmg: 26 } },
    { id: 'offering', name: 'Burnt Offering', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', selfDmg: 6, energy: 2, draw: 3, exhaust: true, icon: 'offering', flavor: 'The spire accepts. The spire provides.', upgrade: { draw: 5 } },
    { id: 'trance', name: 'Battle Trance', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', draw: 3, noDraw: true, icon: 'trance', flavor: 'Everything narrows to the next blow.', upgrade: { draw: 4 } },
    { id: 'disarm', name: 'Sunder Weapon', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', enemyStr: -2, exhaust: true, icon: 'sunder', flavor: 'That was your best arm, too.', upgrade: { enemyStr: -3 } },
    { id: 'boomerang', name: 'Returning Blade', cost: 1, type: 'attack', rarity: 'uncommon', target: 'random', dmg: 3, hits: 3, icon: 'boomerang', flavor: 'It always comes back. So do the screams.', upgrade: { hits: 4 } },
    { id: 'carnage', name: 'Pyre Charge', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', dmg: 20, ethereal: true, icon: 'pyre', flavor: 'Use it or lose it to the wind.', upgrade: { dmg: 26 } },
    { id: 'shockwave', name: 'Ashen Shockwave', cost: 2, type: 'skill', rarity: 'uncommon', target: 'all', vuln: 3, weak: 3, exhaust: true, icon: 'shock', flavor: 'The whole room staggers.', upgrade: { cost: 1 } },
    { id: 'entrench', name: 'Entrench', cost: 2, type: 'skill', rarity: 'uncommon', target: 'none', doubleBlock: true, icon: 'entrench', flavor: 'Dig in. Become geography.', upgrade: { cost: 1 } },
    { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', target: 'none', exhaustHand: 5, icon: 'wind', flavor: 'Burn the plans. Keep the warmth.', upgrade: { exhaustHand: 7 } },
    { id: 'poisoncloud', name: 'Venom Cloud', cost: 2, type: 'skill', rarity: 'uncommon', target: 'all', poison: 6, icon: 'cloud', flavor: 'A weather system with opinions.', upgrade: { poison: 8 } },
    { id: 'regen', name: 'Mending Embers', cost: 1, type: 'power', rarity: 'uncommon', target: 'none', regen: 3, icon: 'mend', flavor: 'Slow fire, steady hands.', upgrade: { regen: 4 } },
    { id: 'rage', name: 'Kindled Rage', cost: 0, type: 'skill', rarity: 'uncommon', target: 'none', power: { rageBlock: 3 }, icon: 'rage', flavor: 'Every blow builds the wall.', upgrade: { power: { rageBlock: 5 } } },
    // ---- rare ----
    { id: 'bludgeon', name: 'Anvil Drop', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 32, icon: 'anvil', flavor: 'Gravity, weaponised.', upgrade: { dmg: 42 } },
    { id: 'immolate', name: 'Immolate', cost: 2, type: 'attack', rarity: 'rare', target: 'all', dmg: 21, addBurn: true, icon: 'immolate', flavor: 'Everyone burns. You just get a receipt.', upgrade: { dmg: 28 } },
    { id: 'demonform', name: 'Tyrant Form', cost: 3, type: 'power', rarity: 'rare', target: 'none', power: { strPerTurn: 2 }, icon: 'tyrant', flavor: 'Become the thing at the top.', upgrade: { power: { strPerTurn: 3 } } },
    { id: 'barricade', name: 'Eternal Wall', cost: 3, type: 'power', rarity: 'rare', target: 'none', power: { barricade: 1 }, icon: 'wall', flavor: 'The wall does not sleep.', upgrade: { cost: 2 } },
    { id: 'limitbreak', name: 'Limit Break', cost: 1, type: 'skill', rarity: 'rare', target: 'none', doubleStr: true, exhaust: true, icon: 'limit', flavor: 'Limits are for other people.', upgrade: { exhaust: false } },
    { id: 'reaper', name: 'Harvest of Ash', cost: 2, type: 'attack', rarity: 'rare', target: 'all', dmg: 6, healPerHit: true, exhaust: true, icon: 'harvest', flavor: 'Reap, and be mended.', upgrade: { dmg: 8 } },
    { id: 'feed', name: 'Devour', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', dmg: 10, maxHpOnKill: 3, exhaust: true, icon: 'devour', flavor: 'The spire feeds its climbers.', upgrade: { dmg: 12, maxHpOnKill: 4 } },
    { id: 'juggernaut', name: 'Juggernaut Heart', cost: 2, type: 'power', rarity: 'rare', target: 'none', power: { juggernaut: 5 }, icon: 'heart', flavor: 'Your guard strikes back.', upgrade: { power: { juggernaut: 7 } } },
    { id: 'wraith', name: 'Wraith Shroud', cost: 3, type: 'skill', rarity: 'rare', target: 'none', block: 24, dex: 2, exhaust: true, icon: 'shroud', flavor: 'Half here. Half smoke. All trouble.', upgrade: { block: 30, dex: 3 } },
    { id: 'meteor', name: 'Falling Star', cost: 4, type: 'attack', rarity: 'rare', target: 'all', dmg: 24, vuln: 2, icon: 'meteor', flavor: 'The sky files a complaint.', upgrade: { dmg: 32 } },
    // ---- curse / status ----
    { id: 'burn', name: 'Burn', cost: -1, type: 'curse', rarity: 'curse', target: 'none', unplayable: true, endTurnDmg: 2, icon: 'burn', flavor: 'It smoulders in your hand.', upgrade: {} },
    { id: 'wound', name: 'Wound', cost: -1, type: 'curse', rarity: 'curse', target: 'none', unplayable: true, icon: 'wound', flavor: 'A reminder, in red.', upgrade: {} },
    { id: 'doubt', name: 'Doubt', cost: -1, type: 'curse', rarity: 'curse', target: 'none', unplayable: true, endTurnWeak: 1, icon: 'doubt', flavor: 'What if the spire wins?', upgrade: {} },
  ];
  const CARD_BY_ID = {};
  for (const c of CARDS) CARD_BY_ID[c.id] = c;

  const RELICS = [
    { id: 'cinderheart', name: 'Cinder Heart', icon: 'heart', text: 'Gain 10 Max HP when picked up.', onPickup: { maxHp: 10 } },
    { id: 'wardrum', name: 'War Drum', icon: 'drum', text: 'Your first Attack each combat deals 6 extra damage.' },
    { id: 'scales', name: 'Bronze Scales', icon: 'scales', text: 'Gain 3 Thorns at the start of each combat.' },
    { id: 'anchor', name: 'Sunken Anchor', icon: 'anchor', text: 'Start each combat with 10 Block.' },
    { id: 'lantern', name: 'Storm Lantern', icon: 'lantern', text: 'Gain 1 extra Energy on your first turn of each combat.' },
    { id: 'bloodvial', name: 'Blood Vial', icon: 'vial', text: 'Heal 3 HP at the start of each combat.' },
    { id: 'marbles', name: 'Bag of Marbles', icon: 'marbles', text: 'At combat start, apply 1 Vulnerable to ALL enemies.' },
    { id: 'orichalcum', name: 'Orichalcum Plate', icon: 'plate', text: 'If you end your turn with no Block, gain 6 Block.' },
    { id: 'pennib', name: 'Ember Nib', icon: 'nib', text: 'Every 5th Attack you play deals 12 extra damage.' },
    { id: 'kunai', name: 'Tri-Edge Kunai', icon: 'kunai', text: 'Every 3 Attacks played in one turn, gain 1 Dexterity.' },
    { id: 'shuriken', name: 'Tri-Edge Shuriken', icon: 'shuriken', text: 'Every 3 Attacks played in one turn, gain 1 Strength.' },
    { id: 'meat', name: 'Meat on the Bone', icon: 'meat', text: 'If you end a combat at or below half HP, heal 12 HP.' },
    { id: 'goldidol', name: 'Golden Idol', icon: 'idol', text: 'Enemies drop 30% more Gold.' },
    { id: 'wheel', name: 'Prayer Wheel', icon: 'wheel', text: 'Card rewards offer 4 choices instead of 3.' },
    { id: 'toxic-egg', name: 'Molten Egg', icon: 'egg', text: 'Cards you add to your deck arrive Upgraded.' },
    { id: 'dreamcatcher', name: 'Dream Catcher', icon: 'dream', text: 'Resting also lets you add a card to your deck.' },
    { id: 'happyflower', name: 'Sunpetal', icon: 'flower', text: 'Every 3 turns in combat, gain 1 Energy.' },
    { id: 'thread', name: 'Spool of Thread', icon: 'thread', text: 'Start each combat with 1 Dexterity.' },
  ];
  const RELIC_BY_ID = {};
  for (const r of RELICS) RELIC_BY_ID[r.id] = r;

  const POTIONS = [
    { id: 'firepotion', name: 'Fire Potion', icon: 'flask', text: 'Deal 20 damage to an enemy.', target: 'enemy', dmg: 20 },
    { id: 'blockpotion', name: 'Stone Potion', icon: 'flask', text: 'Gain 12 Block.', target: 'none', block: 12 },
    { id: 'energypotion', name: 'Spark Potion', icon: 'flask', text: 'Gain 2 Energy.', target: 'none', energy: 2 },
    { id: 'healpotion', name: 'Mending Draught', icon: 'flask', text: 'Heal 10 HP. Usable any time.', target: 'none', heal: 10 },
    { id: 'strengthpotion', name: 'Fury Potion', icon: 'flask', text: 'Gain 2 Strength.', target: 'none', str: 2 },
    { id: 'poisonpotion', name: 'Venom Flask', icon: 'flask', text: 'Apply 8 Poison to an enemy.', target: 'enemy', poison: 8 },
  ];
  const POTION_BY_ID = {};
  for (const p of POTIONS) POTION_BY_ID[p.id] = p;

  // Enemy move kinds: attack (dmg, hits), block, buff (str/dex/regen/thorns), debuff (weak/vuln/frail on player),
  // curse (add card), summon, charge (telegraphs a big hit next), ritual (str per turn).
  const ENEMIES = [
    { id: 'ashslime', name: 'Ash Slime', act: 1, hp: [28, 34], art: 'slime', hue: 95, moves: [
      { kind: 'attack', dmg: 7, w: 3, label: 'Slam' }, { kind: 'debuff', weak: 1, w: 1, label: 'Goop' }, { kind: 'block', block: 6, w: 1, label: 'Harden' }] },
    { id: 'cinderimp', name: 'Cinder Imp', act: 1, hp: [22, 28], art: 'imp', hue: 18, moves: [
      { kind: 'attack', dmg: 5, hits: 2, w: 3, label: 'Scratch' }, { kind: 'buff', str: 2, w: 1, label: 'Cackle' }, { kind: 'attack', dmg: 9, w: 2, label: 'Lunge' }] },
    { id: 'rusthound', name: 'Rust Hound', act: 1, hp: [30, 38], art: 'hound', hue: 28, moves: [
      { kind: 'attack', dmg: 10, w: 3, label: 'Bite' }, { kind: 'debuff', vuln: 1, w: 1, label: 'Snarl' }, { kind: 'attack', dmg: 4, hits: 3, w: 2, label: 'Maul' }] },
    { id: 'graverobber', name: 'Grave Robber', act: 1, hp: [34, 42], art: 'robber', hue: 45, moves: [
      { kind: 'attack', dmg: 8, w: 3, label: 'Shiv' }, { kind: 'block', block: 8, w: 1, label: 'Duck' }, { kind: 'buff', str: 2, w: 1, label: 'Pocket Courage' }] },
    { id: 'revenant', name: 'Thorn Revenant', act: 2, hp: [40, 48], art: 'revenant', hue: 140, moves: [
      { kind: 'attack', dmg: 11, w: 3, label: 'Thorn Lash' }, { kind: 'buff', thorns: 3, w: 1, label: 'Bristle' }, { kind: 'debuff', weak: 2, w: 1, label: 'Wither' }] },
    { id: 'golem', name: 'Furnace Golem', act: 2, hp: [46, 54], art: 'golem', hue: 8, moves: [
      { kind: 'attack', dmg: 14, w: 2, label: 'Furnace Fist' }, { kind: 'block', block: 14, w: 2, label: 'Plate Up' }, { kind: 'charge', w: 1, label: 'Stoking…' }, { kind: 'attack', dmg: 24, w: 0, label: 'Eruption', afterCharge: true }] },
    { id: 'acolyte', name: 'Veil Acolyte', act: 2, hp: [40, 48], art: 'acolyte', hue: 265, moves: [
      { kind: 'ritual', strPerTurn: 2, w: 1, label: 'Chant', once: true }, { kind: 'attack', dmg: 8, w: 3, label: 'Hex Bolt' }, { kind: 'curse', card: 'doubt', w: 1, label: 'Whisper Doubt' }] },
    { id: 'spider', name: 'Glass Spider', act: 2, hp: [38, 46], art: 'spider', hue: 190, moves: [
      { kind: 'attack', dmg: 6, hits: 3, w: 2, label: 'Shard Legs' }, { kind: 'debuff', frail: 2, w: 1, label: 'Web' }, { kind: 'attack', dmg: 12, w: 2, label: 'Fang Drop' }] },
    { id: 'knight', name: 'Obsidian Knight', act: 3, hp: [62, 74], art: 'knight', hue: 230, moves: [
      { kind: 'attack', dmg: 13, hits: 2, w: 2, label: 'Twin Cuts' }, { kind: 'block', block: 16, w: 1, label: 'Raise Shield' }, { kind: 'buff', str: 3, w: 1, label: 'Oath of Ash' }] },
    { id: 'herald', name: 'Storm Herald', act: 3, hp: [50, 58], art: 'herald', hue: 205, moves: [
      { kind: 'attack', dmg: 9, hits: 2, w: 2, label: 'Chain Lightning' }, { kind: 'debuff', vuln: 2, w: 1, label: 'Marked by Storm' }, { kind: 'buff', dex: 0, str: 2, w: 1, label: 'Tailwind' }] },
    { id: 'witch', name: 'Pyre Witch', act: 3, hp: [46, 54], art: 'witch', hue: 320, moves: [
      { kind: 'attack', dmg: 15, w: 2, label: 'Pyre Bolt' }, { kind: 'curse', card: 'burn', w: 1, label: 'Scatter Coals' }, { kind: 'buff', regen: 4, w: 1, label: 'Mend in Flame' }] },
    // elites
    { id: 'bellbrute', name: 'Brute of Bells', act: 0, elite: true, hp: [82, 92], art: 'brute', hue: 40, moves: [
      { kind: 'attack', dmg: 14, w: 3, label: 'Bell Slam' }, { kind: 'debuff', weak: 2, vuln: 1, w: 1, label: 'Deafening Toll' }, { kind: 'buff', str: 3, w: 1, label: 'Enrage' }] },
    { id: 'warden', name: 'Twin Warden', act: 0, elite: true, hp: [58, 66], art: 'warden', hue: 160, moves: [
      { kind: 'attack', dmg: 10, w: 3, label: 'Spear Thrust' }, { kind: 'block', block: 12, w: 1, label: 'Shieldwall' }, { kind: 'buff', str: 2, w: 1, label: 'Drill' }] },
    { id: 'saint', name: 'Hollow Saint', act: 0, elite: true, hp: [76, 86], art: 'saint', hue: 42, moves: [
      { kind: 'ritual', strPerTurn: 2, w: 1, label: 'Litany', once: true }, { kind: 'attack', dmg: 12, hits: 2, w: 2, label: 'Censer Swing' }, { kind: 'curse', card: 'wound', w: 1, label: 'Stigmata' }] },
    // boss
    { id: 'tyrant', name: 'The Ember Tyrant', act: 0, boss: true, hp: [196, 196], art: 'tyrant', hue: 12, moves: [
      { kind: 'attack', dmg: 14, hits: 2, w: 2, label: 'Tyrant’s Claws' },
      { kind: 'debuff', weak: 2, frail: 2, w: 1, label: 'Crushing Edict' },
      { kind: 'charge', w: 1, label: 'Gathering the Pyre…' },
      { kind: 'attack', dmg: 34, w: 0, label: 'WORLD ON FIRE', afterCharge: true },
      { kind: 'summon', summon: 'cinderimp', w: 1, label: 'Call the Court' },
      { kind: 'buff', str: 3, block: 20, w: 1, label: 'Crown of Cinders' }] },
  ];
  const ENEMY_BY_ID = {};
  for (const e of ENEMIES) ENEMY_BY_ID[e.id] = e;

  const EVENTS = [
    { id: 'shrine', title: 'Shrine of the First Flame', art: 'shrine', text: 'A bowl of coals that has burned since before the spire had a name. The flame leans toward you, curious.', choices: [
      { label: 'Offer 25 Gold', hint: 'Upgrade a random card', needGold: 25, effect: 'upgradeRandom', costGold: 25 },
      { label: 'Warm your hands', hint: 'Heal 14 HP', effect: 'heal', amount: 14 },
      { label: 'Take a coal', hint: 'Gain a random Relic, take a Burn', effect: 'relicBurn' }] },
    { id: 'forge', title: 'The Abandoned Forge', art: 'forge', text: 'The bellows still sigh on their own. Tools hang in perfect order, waiting for hands that will not return.', choices: [
      { label: 'Reforge a card', hint: 'Upgrade a card of your choice', effect: 'upgradeChoice' },
      { label: 'Melt down a card', hint: 'Remove a card from your deck', effect: 'removeChoice' },
      { label: 'Pocket the ingots', hint: 'Gain 60 Gold', effect: 'gold', amount: 60 }] },
    { id: 'mirror', title: 'Mirror of Smoke', art: 'mirror', text: 'Your reflection is a half-second slow, and it is smiling. It holds up a card you do not own. Yet.', choices: [
      { label: 'Trade reflections', hint: 'Duplicate a card in your deck', effect: 'duplicateChoice' },
      { label: 'Shatter it', hint: 'Gain 45 Gold, lose 6 HP', effect: 'goldHurt', amount: 45, hurt: 6 },
      { label: 'Walk away', hint: 'Nothing happens', effect: 'none' }] },
    { id: 'beggar', title: 'The Ember Beggar', art: 'beggar', text: '“A coin for the cold, Ashwarden? I know things. I know what the Tyrant dreams.”', choices: [
      { label: 'Give 30 Gold', hint: 'Gain a random Rare card', needGold: 30, effect: 'rareCard', costGold: 30 },
      { label: 'Give your warmth', hint: 'Lose 8 HP, gain a Relic', effect: 'relicHurt', hurt: 8 },
      { label: 'Refuse', hint: 'Gain a Doubt', effect: 'curseDoubt' }] },
    { id: 'library', title: 'Library of Cinders', art: 'library', text: 'Every book here burned once, and remembers it. The pages turn themselves to the good parts.', choices: [
      { label: 'Read the war histories', hint: 'Add 2 random cards', effect: 'twoCards' },
      { label: 'Study the wards', hint: 'Gain 8 Max HP', effect: 'maxHp', amount: 8 },
      { label: 'Burn a book for light', hint: 'Remove a card, heal 8', effect: 'removeHeal', amount: 8 }] },
    { id: 'gamble', title: 'The Dice of Ash', art: 'dice', text: 'A hooded figure rolls bone dice across a drum skin. “Double or nothing, climber. The spire loves a wager.”', choices: [
      { label: 'Bet 40 Gold', hint: '50%: gain 90 Gold. Else lose it', needGold: 40, effect: 'gamble', costGold: 40 },
      { label: 'Bet your blood', hint: 'Lose 10 HP, gain a Rare card', effect: 'rareHurt', hurt: 10 },
      { label: 'Decline politely', hint: 'Heal 6 HP', effect: 'heal', amount: 6 }] },
  ];

  EF.CARDS = CARDS; EF.CARD_BY_ID = CARD_BY_ID;
  EF.RELICS = RELICS; EF.RELIC_BY_ID = RELIC_BY_ID;
  EF.POTIONS = POTIONS; EF.POTION_BY_ID = POTION_BY_ID;
  EF.ENEMIES = ENEMIES; EF.ENEMY_BY_ID = ENEMY_BY_ID;
  EF.EVENTS = EVENTS;
})();
