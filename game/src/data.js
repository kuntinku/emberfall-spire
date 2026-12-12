// Static game data for EMBERFALL SPIRE: the card pool, enemy roster,
// relics, potions and mystery events. Pure tables only — all rules that
// interpret these numbers live in engine.js, all drawing lives in art.js.
//
// Card effect vocabulary (fx / upFx), interpreted by engine.applyCardEffects:
//   dmg, hits      damage per hit / number of hits (Strength adds per hit)
//   aoe            damage hits every living enemy instead of the target
//   block          gain Block (Dexterity adds)
//   blockDouble    double current Block (Entrench-style)
//   draw, energy   draw cards / gain energy this turn
//   vuln, weak     apply Vulnerable / Weak stacks (to target, or all with *All)
//   poison, burn   damage-over-time stacks (Poison ticks then decays, Burn ticks flat)
//   poisonDouble   double the target's Poison
//   str, dex       permanent Strength / Dexterity for this combat
//   thorns         attackers take this much damage back
//   heal           restore HP
//   exhaustSelf    the card Exhausts instead of going to the discard pile
//   hitsPerBurn    extra hits equal to the target's Burn stacks (capped)

function card(id, name, cost, type, rarity, icon, keywords, text, upText, fx, upFx, target = 'enemy') {
  return { id, name, cost, type, rarity, icon, keywords, text, upText, fx, upFx, target };
}

export const CARDS = [
  // ---- Starter / common attacks ----
  card('strike', 'Ember Strike', 1, 'Attack', 'Common', 'sword', [],
    'Deal 7 damage.', 'Deal 10 damage.', { dmg: 7 }, { dmg: 10 }),
  card('guard', 'Ashen Guard', 1, 'Skill', 'Common', 'shield', [],
    'Gain 6 Block.', 'Gain 9 Block.', { block: 6 }, { block: 9 }, 'self'),
  card('cinder-jab', 'Cinder Jab', 0, 'Attack', 'Common', 'flame', ['Burn'],
    'Deal 3 damage. Apply 2 Burn.', 'Deal 4 damage. Apply 3 Burn.',
    { dmg: 3, burn: 2 }, { dmg: 4, burn: 3 }),
  card('twin-fangs', 'Twin Fangs', 1, 'Attack', 'Common', 'fangs', [],
    'Deal 4 damage twice.', 'Deal 6 damage twice.', { dmg: 4, hits: 2 }, { dmg: 6, hits: 2 }),
  card('shoulder-check', 'Shoulder Check', 1, 'Attack', 'Common', 'ram', ['Vulnerable'],
    'Deal 7 damage. Apply 1 Vulnerable.', 'Deal 9 damage. Apply 2 Vulnerable.',
    { dmg: 7, vuln: 1 }, { dmg: 9, vuln: 2 }),
  card('sweep', 'Lantern Sweep', 1, 'Attack', 'Common', 'lantern', [],
    'Deal 5 damage to ALL enemies.', 'Deal 8 damage to ALL enemies.',
    { dmg: 5, aoe: true }, { dmg: 8, aoe: true }, 'all'),
  card('venom-dart', 'Venom Dart', 1, 'Attack', 'Common', 'dart', ['Poison'],
    'Deal 4 damage. Apply 4 Poison.', 'Deal 5 damage. Apply 6 Poison.',
    { dmg: 4, poison: 4 }, { dmg: 5, poison: 6 }),
  card('quick-step', 'Quick Step', 0, 'Skill', 'Common', 'boot', [],
    'Gain 3 Block. Draw 1 card.', 'Gain 5 Block. Draw 1 card.',
    { block: 3, draw: 1 }, { block: 5, draw: 1 }, 'self'),
  card('brace', 'Brace', 1, 'Skill', 'Common', 'wall', [],
    'Gain 8 Block.', 'Gain 12 Block.', { block: 8 }, { block: 12 }, 'self'),
  card('kindle', 'Kindle', 1, 'Skill', 'Common', 'spark', ['Burn'],
    'Apply 5 Burn to an enemy.', 'Apply 8 Burn to an enemy.',
    { burn: 5 }, { burn: 8 }),
  card('trip-wire', 'Trip Wire', 1, 'Skill', 'Common', 'wire', ['Weak'],
    'Apply 2 Weak. Draw 1 card.', 'Apply 3 Weak. Draw 1 card.',
    { weak: 2, draw: 1 }, { weak: 3, draw: 1 }),
  card('pommel', 'Pommel Blow', 1, 'Attack', 'Common', 'hammer', [],
    'Deal 8 damage. Draw 1 card.', 'Deal 10 damage. Draw 2 cards.',
    { dmg: 8, draw: 1 }, { dmg: 10, draw: 2 }),

  // ---- Uncommon ----
  card('flurry', 'Ash Flurry', 1, 'Attack', 'Uncommon', 'wind', [],
    'Deal 3 damage 3 times.', 'Deal 4 damage 3 times.', { dmg: 3, hits: 3 }, { dmg: 4, hits: 3 }),
  card('uppercut', 'Bell Uppercut', 2, 'Attack', 'Uncommon', 'bell', ['Weak', 'Vulnerable'],
    'Deal 13 damage. Apply 1 Weak and 1 Vulnerable.',
    'Deal 16 damage. Apply 2 Weak and 2 Vulnerable.',
    { dmg: 13, weak: 1, vuln: 1 }, { dmg: 16, weak: 2, vuln: 2 }),
  card('entrench', 'Entrench', 2, 'Skill', 'Uncommon', 'fortress', [],
    'Double your Block.', 'Double your Block. Costs 1.',
    { blockDouble: true }, { blockDouble: true, costOverride: 1 }, 'self'),
  card('inflame', 'Inflame', 1, 'Power', 'Uncommon', 'muscle', [],
    'Gain 2 Strength.', 'Gain 3 Strength.', { str: 2 }, { str: 3 }, 'self'),
  card('footwork', 'Footwork', 1, 'Power', 'Uncommon', 'feather', [],
    'Gain 2 Dexterity.', 'Gain 3 Dexterity.', { dex: 2 }, { dex: 3 }, 'self'),
  card('nocturne', 'Nocturne Veil', 1, 'Skill', 'Uncommon', 'moon', ['Weak'],
    'Apply 1 Weak to ALL enemies. Gain 6 Block.',
    'Apply 2 Weak to ALL enemies. Gain 8 Block.',
    { weakAll: 1, block: 6 }, { weakAll: 2, block: 8 }, 'all'),
  card('catalyst', 'Catalyst', 1, 'Skill', 'Uncommon', 'vial', ['Poison', 'Exhaust'],
    'Double an enemy\'s Poison. Exhaust.', 'Triple an enemy\'s Poison. Exhaust.',
    { poisonDouble: 2, exhaustSelf: true }, { poisonDouble: 3, exhaustSelf: true }),
  card('second-wind', 'Second Wind', 1, 'Skill', 'Uncommon', 'leaf', ['Exhaust'],
    'Heal 8 HP. Exhaust.', 'Heal 13 HP. Exhaust.',
    { heal: 8, exhaustSelf: true }, { heal: 13, exhaustSelf: true }, 'self'),
  card('offering', 'Burnt Offering', 0, 'Skill', 'Uncommon', 'offering', ['Exhaust'],
    'Gain 2 Energy. Draw 2 cards. Exhaust.', 'Gain 2 Energy. Draw 3 cards. Exhaust.',
    { energy: 2, draw: 2, exhaustSelf: true }, { energy: 2, draw: 3, exhaustSelf: true }, 'self'),
  card('thornmail', 'Thornmail', 1, 'Power', 'Uncommon', 'thorns', [],
    'Gain 4 Thorns.', 'Gain 6 Thorns.', { thorns: 4 }, { thorns: 6 }, 'self'),
  card('riposte', 'Riposte', 1, 'Attack', 'Uncommon', 'rapier', [],
    'Gain 5 Block. Deal 7 damage.', 'Gain 7 Block. Deal 10 damage.',
    { block: 5, dmg: 7 }, { block: 7, dmg: 10 }),
  card('searing-wounds', 'Searing Wounds', 2, 'Attack', 'Uncommon', 'wound', ['Burn', 'Vulnerable'],
    'Deal 10 damage. Apply 3 Burn and 1 Vulnerable.',
    'Deal 13 damage. Apply 4 Burn and 2 Vulnerable.',
    { dmg: 10, burn: 3, vuln: 1 }, { dmg: 13, burn: 4, vuln: 2 }),
  card('acrobatics', 'Acrobatics', 1, 'Skill', 'Uncommon', 'cards', [],
    'Draw 3 cards.', 'Draw 4 cards.', { draw: 3 }, { draw: 4 }, 'self'),
  card('shrug', 'Shrug It Off', 1, 'Skill', 'Uncommon', 'cloak', [],
    'Gain 8 Block. Draw 1 card.', 'Gain 11 Block. Draw 1 card.',
    { block: 8, draw: 1 }, { block: 11, draw: 1 }, 'self'),
  card('deadly-poison', 'Deadly Poison', 1, 'Skill', 'Uncommon', 'skull', ['Poison'],
    'Apply 7 Poison.', 'Apply 10 Poison.', { poison: 7 }, { poison: 10 }),
  card('whirlwind', 'Ember Whirlwind', 2, 'Attack', 'Uncommon', 'cyclone', [],
    'Deal 7 damage to ALL enemies twice.', 'Deal 9 damage to ALL enemies twice.',
    { dmg: 7, hits: 2, aoe: true }, { dmg: 9, hits: 2, aoe: true }, 'all'),

  // ---- Rare ----
  card('immolate', 'Immolate', 2, 'Attack', 'Rare', 'inferno', ['Burn'],
    'Deal 16 damage to ALL enemies. Apply 3 Burn to ALL.',
    'Deal 20 damage to ALL enemies. Apply 4 Burn to ALL.',
    { dmg: 16, aoe: true, burnAll: 3 }, { dmg: 20, aoe: true, burnAll: 4 }, 'all'),
  card('bludgeon', 'Cathedral Bell', 3, 'Attack', 'Rare', 'greatbell', [],
    'Deal 32 damage.', 'Deal 42 damage.', { dmg: 32 }, { dmg: 42 }),
  card('demon-form', 'Ember Ascendant', 3, 'Power', 'Rare', 'demon', [],
    'Gain 3 Strength. Gain 1 more each turn.', 'Gain 4 Strength. Gain 1 more each turn.',
    { str: 3, strPerTurn: 1 }, { str: 4, strPerTurn: 1 }, 'self'),
  card('barricade', 'Barricade', 3, 'Power', 'Rare', 'gate', [],
    'Your Block no longer expires.', 'Your Block no longer expires. Costs 2.',
    { barricade: true }, { barricade: true, costOverride: 2 }, 'self'),
  card('adrenaline', 'Adrenaline', 0, 'Skill', 'Rare', 'bolt', ['Exhaust'],
    'Gain 1 Energy. Draw 2 cards. Exhaust.', 'Gain 2 Energy. Draw 2 cards. Exhaust.',
    { energy: 1, draw: 2, exhaustSelf: true }, { energy: 2, draw: 2, exhaustSelf: true }, 'self'),
  card('corruption', 'Pyre Heart', 2, 'Power', 'Rare', 'heart', ['Burn'],
    'At the start of your turn, apply 4 Burn to ALL enemies.',
    'At the start of your turn, apply 6 Burn to ALL enemies.',
    { burnAura: 4 }, { burnAura: 6 }, 'self'),
  card('finisher', 'Last Lantern', 2, 'Attack', 'Rare', 'lantern', ['Burn'],
    'Deal 5 damage. Repeat for each Burn stack on the target (max 6).',
    'Deal 7 damage. Repeat for each Burn stack on the target (max 6).',
    { dmg: 5, hitsPerBurn: 6 }, { dmg: 7, hitsPerBurn: 6 }),
  card('wraith-form', 'Wraith Form', 3, 'Power', 'Rare', 'ghost', [],
    'Gain 12 Block. Gain 2 Dexterity.', 'Gain 16 Block. Gain 3 Dexterity.',
    { block: 12, dex: 2 }, { block: 16, dex: 3 }, 'self'),
  card('double-tap', 'Echoing Toll', 1, 'Skill', 'Rare', 'echo', ['Exhaust'],
    'Your next Attack this turn hits twice. Exhaust.',
    'Your next 2 Attacks this turn hit twice. Exhaust.',
    { doubleTap: 1, exhaustSelf: true }, { doubleTap: 2, exhaustSelf: true }, 'self'),
  card('glass-cannon', 'Glass Cannon', 2, 'Attack', 'Rare', 'cannon', ['Vulnerable'],
    'Deal 24 damage. Apply 2 Vulnerable to yourself.',
    'Deal 30 damage. Apply 2 Vulnerable to yourself.',
    { dmg: 24, selfVuln: 2 }, { dmg: 30, selfVuln: 2 }),
  card('phoenix', 'Phoenix Down', 2, 'Skill', 'Rare', 'phoenix', ['Exhaust'],
    'Heal 16 HP. Gain 10 Block. Exhaust.', 'Heal 22 HP. Gain 14 Block. Exhaust.',
    { heal: 16, block: 10, exhaustSelf: true }, { heal: 22, block: 14, exhaustSelf: true }, 'self'),
  card('storm-of-steel', 'Storm of Steel', 2, 'Attack', 'Rare', 'storm', [],
    'Deal 4 damage 5 times.', 'Deal 5 damage 5 times.',
    { dmg: 4, hits: 5 }, { dmg: 5, hits: 5 }),
  card('cinder-rain', 'Cinder Rain', 2, 'Attack', 'Uncommon', 'storm', ['Burn'],
    'Deal 6 damage to ALL enemies. Apply 2 Burn to ALL.',
    'Deal 8 damage to ALL enemies. Apply 3 Burn to ALL.',
    { dmg: 6, aoe: true, burnAll: 2 }, { dmg: 8, aoe: true, burnAll: 3 }, 'all'),
  card('aegis-strike', 'Aegis Strike', 2, 'Attack', 'Rare', 'shield', [],
    'Gain 8 Block. Deal 12 damage.', 'Gain 11 Block. Deal 16 damage.',
    { block: 8, dmg: 12 }, { block: 11, dmg: 16 }),
  card('focus', 'Focus', 0, 'Skill', 'Common', 'eye', ['Exhaust'],
    'Draw 2 cards. Exhaust.', 'Draw 3 cards. Exhaust.',
    { draw: 2, exhaustSelf: true }, { draw: 3, exhaustSelf: true }, 'self'),
  card('furnace', 'Furnace Heart', 2, 'Power', 'Uncommon', 'inferno', ['Burn'],
    'At the start of your turn, apply 2 Burn to ALL enemies.',
    'At the start of your turn, apply 3 Burn to ALL enemies.',
    { burnAura: 2 }, { burnAura: 3 }, 'self'),
];


export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** The Ashwarden's starting deck: 5 strikes, 4 guards, 1 signature. */
export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard', 'shoulder-check',
];

// Enemy move vocabulary: { kind, label, dmg, hits, block, str, weak, vuln, heal }
// kind: 'attack' | 'guard' | 'buff' | 'debuff' | 'charge' (telegraphs a big hit next)
function move(kind, label, extra = {}) {
  return { kind, label, ...extra };
}

function enemy(id, name, act, hp, art, palette, moves, opts = {}) {
  return { id, name, act, hp, art, palette, moves, ...opts };
}

// art: silhouette key drawn by art.js. palette: [main, accent, glow].
export const ENEMIES = [
  enemy('censer-acolyte', 'Censer Acolyte', 1, [31, 37], 'acolyte', ['#7a4a8c', '#e8b34b', '#ffd97a'], [
    move('attack', 'Censer Swing', { dmg: 6 }),
    move('attack', 'Twin Censers', { dmg: 4, hits: 2 }),
    move('debuff', 'Choking Incense', { weak: 1 }),
  ]),
  enemy('bell-brute', 'Bell Brute', 1, [45, 53], 'brute', ['#8c5a3a', '#d98e4a', '#ffb35c'], [
    move('attack', 'Bell Slam', { dmg: 9 }),
    move('guard', 'Tolling Guard', { block: 10 }),
    move('charge', 'Winding Up', {}),
    move('attack', 'Deafening Peal', { dmg: 13 }),
  ]),
  enemy('hollow-saint', 'Hollow Saint', 1, [29, 35], 'saint', ['#cfd8e6', '#e8b34b', '#fff3c4'], [
    move('attack', 'Halo Shards', { dmg: 3, hits: 3 }),
    move('buff', 'False Benediction', { str: 2 }),
    move('attack', 'Judgement', { dmg: 8 }),
  ]),
  enemy('ash-rat', 'Ash Rat', 1, [19, 23], 'rat', ['#5a5f6e', '#c46a5a', '#ff9a7a'], [
    move('attack', 'Gnaw', { dmg: 5 }),
    move('attack', 'Scurry Bite', { dmg: 3, hits: 2 }),
  ]),
  enemy('moth-swarm', 'Candle Moths', 1, [24, 29], 'moth', ['#d9c9a3', '#e8863a', '#ffd97a'], [
    move('attack', 'Fluttering Wings', { dmg: 2, hits: 4 }),
    move('debuff', 'Dust Veil', { weak: 1, vuln: 1 }),
  ]),
  enemy('gargoyle', 'Rain Gargoyle', 2, [52, 61], 'gargoyle', ['#4a7a7c', '#7fd4c9', '#b8fff2'], [
    move('attack', 'Stone Claws', { dmg: 10 }),
    move('guard', 'Petrify', { block: 14 }),
    move('attack', 'Dive Bomb', { dmg: 7, hits: 2 }),
  ]),
  enemy('veiled-duelist', 'Veiled Duelist', 2, [43, 50], 'duelist', ['#3a4a8c', '#c94a6a', '#ff8fab'], [
    move('attack', 'Rapier Flurry', { dmg: 4, hits: 3 }),
    move('debuff', 'Feint', { vuln: 2 }),
    move('attack', 'Heartseeker', { dmg: 13 }),
  ]),
  enemy('pyre-knight', 'Pyre Knight', 2, [59, 68], 'knight', ['#6e3a3a', '#e85a3a', '#ffb35c'], [
    move('attack', 'Flamebrand', { dmg: 12 }),
    move('buff', 'Stoke the Pyre', { str: 3 }),
    move('guard', 'Ember Aegis', { block: 12 }),
  ]),
  enemy('choir-wraith', 'Choir Wraith', 2, [40, 47], 'wraith', ['#8ca8d9', '#c9e2ff', '#ffffff'], [
    move('attack', 'Dirge', { dmg: 7, weak: 1 }),
    move('attack', 'Crescendo', { dmg: 3, hits: 3 }),
    move('buff', 'Harmonize', { str: 2, heal: 8 }),
  ]),
  enemy('thorn-hag', 'Thorn Hag', 2, [48, 56], 'hag', ['#4a6e3a', '#a8d94a', '#e2ffb8'], [
    move('debuff', 'Hex of Thorns', { weak: 2 }),
    move('attack', 'Briar Lash', { dmg: 5, hits: 2 }),
    move('attack', 'Cauldron Splash', { dmg: 11 }),
  ]),
  enemy('obsidian-warden', 'Obsidian Warden', 3, [84, 96], 'warden', ['#2e2a3a', '#9a6ae8', '#c9a8ff'], [
    move('attack', 'Void Maul', { dmg: 15 }),
    move('guard', 'Obsidian Shell', { block: 18 }),
    move('charge', 'Gathering Dark', {}),
    move('attack', 'Eclipse Slam', { dmg: 22 }),
  ]),
  enemy('seraph-husk', 'Seraph Husk', 3, [72, 84], 'seraph', ['#e6d9c9', '#e8b34b', '#fff3c4'], [
    move('attack', 'Wing Blades', { dmg: 6, hits: 3 }),
    move('buff', 'Burning Halo', { str: 3 }),
    move('attack', 'Smite', { dmg: 16 }),
  ]),
  enemy('mirror-mime', 'Mirror Mime', 3, [60, 70], 'mime', ['#d9d9e6', '#6a6ae8', '#a8a8ff'], [
    move('attack', 'Mirrored Strike', { dmg: 9 }),
    move('debuff', 'Stolen Face', { vuln: 2, weak: 1 }),
    move('attack', 'Shatter', { dmg: 7, hits: 2 }),
  ]),
  // Elites: bigger HP, relic reward.
  enemy('elite-bell', 'Grand Bellkeeper', 1, [105, 115], 'brute', ['#5a3a6e', '#e8b34b', '#ffd97a'], [
    move('attack', 'Grand Peal', { dmg: 8, hits: 2 }),
    move('buff', 'Rouse the Bells', { str: 3 }),
    move('charge', 'Raising the Hammer', {}),
    move('attack', 'Cathedral Toll', { dmg: 20 }),
  ], { elite: true }),
  enemy('elite-duelist', 'The Pale Duelist', 2, [120, 132], 'duelist', ['#e6e2d9', '#c94a6a', '#ff8fab'], [
    move('attack', 'Six Cuts', { dmg: 4, hits: 4 }),
    move('debuff', 'En Garde', { vuln: 2 }),
    move('attack', 'Coup de Grâce', { dmg: 19 }),
  ], { elite: true }),
  enemy('elite-warden', 'Warden of the Deep', 3, [150, 165], 'warden', ['#1e2a3a', '#3ad4c9', '#b8fff2'], [
    move('attack', 'Abyssal Maul', { dmg: 17 }),
    move('guard', 'Deep Shell', { block: 22 }),
    move('attack', 'Twin Tides', { dmg: 11, hits: 2 }),
    move('buff', 'Pressure Rising', { str: 3 }),
  ], { elite: true }),
  // Boss: the Ember Tyrant, three phases (engine escalates its pattern).
  enemy('ember-tyrant', 'THE EMBER TYRANT', 3, [260, 260], 'tyrant', ['#4a1e2e', '#e85a3a', '#ffd97a'], [
    move('attack', 'Crownfire', { dmg: 8, hits: 2 }),
    move('debuff', 'Tyrant\'s Gaze', { weak: 1, vuln: 1 }),
    move('charge', 'Wings of Cinder', {}),
    move('attack', 'Spirefall', { dmg: 26 }),
    move('buff', 'Kindled Crown', { str: 3 }),
  ], { boss: true }),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Relic effect keys are checked by name in engine.js.
export const RELICS = [
  { id: 'lantern-heart', name: 'Lantern Heart', icon: 'lantern', text: 'Start each combat with 1 extra Energy on turn 1.' },
  { id: 'ember-ring', name: 'Ember Ring', icon: 'ring', text: 'Your first Attack each combat applies 3 Burn.' },
  { id: 'iron-bark', name: 'Iron Bark', icon: 'bark', text: 'Start each combat with 8 Block.' },
  { id: 'whetstone', name: 'Whetstone', icon: 'stone', text: 'Start each combat with 1 Strength.' },
  { id: 'silk-slippers', name: 'Silk Slippers', icon: 'boot', text: 'Start each combat with 1 Dexterity.' },
  { id: 'blood-vial', name: 'Blood Vial', icon: 'vial', text: 'Heal 3 HP after each combat.' },
  { id: 'coin-purse', name: 'Coin Purse', icon: 'coins', text: 'Gain 25% more gold from combats.' },
  { id: 'brass-key', name: 'Brass Key', icon: 'key', text: 'Shop prices are 20% cheaper.' },
  { id: 'thorn-crown', name: 'Thorn Crown', icon: 'crown', text: 'Start each combat with 3 Thorns.' },
  { id: 'venom-sac', name: 'Venom Sac', icon: 'sac', text: 'Enemies start combat with 3 Poison.' },
  { id: 'phoenix-feather', name: 'Phoenix Feather', icon: 'phoenix', text: 'Once per run, survive death at 15 HP.' },
  { id: 'hourglass', name: 'Cracked Hourglass', icon: 'hourglass', text: 'Draw 1 extra card on turn 1.' },
  { id: 'war-drum', name: 'War Drum', icon: 'drum', text: 'Every 3rd Attack you play deals 6 extra damage.' },
  { id: 'moon-pearl', name: 'Moon Pearl', icon: 'pearl', text: 'Rest sites heal 12 extra HP.' },
  { id: 'soul-candle', name: 'Soul Candle', icon: 'candle', text: 'Elites drop an extra potion.' },
  { id: 'ember-core', name: 'Ember Core', icon: 'core', text: 'At the start of your turn, apply 2 Burn to a random enemy.' },
];

export const POTIONS = [
  { id: 'fire-potion', name: 'Fire Potion', icon: 'flame', text: 'Deal 20 damage to an enemy.', fx: { dmg: 20 } },
  { id: 'block-potion', name: 'Stone Potion', icon: 'shield', text: 'Gain 14 Block.', fx: { block: 14 } },
  { id: 'energy-potion', name: 'Spark Potion', icon: 'bolt', text: 'Gain 2 Energy.', fx: { energy: 2 } },
  { id: 'poison-potion', name: 'Venom Potion', icon: 'skull', text: 'Apply 10 Poison to an enemy.', fx: { poison: 10 } },
  { id: 'strength-potion', name: 'Giant Potion', icon: 'muscle', text: 'Gain 2 Strength.', fx: { str: 2 } },
  { id: 'heal-potion', name: 'Ember Draught', icon: 'heart', text: 'Heal 14 HP.', fx: { heal: 14 } },
];

export const MYSTERY_EVENTS = [
  {
    id: 'shrine', title: 'Shrine of Cinders', icon: 'flame',
    body: 'A brazier burns without fuel. Offerings of ash ring its base, and the flame leans toward you, curious.',
    choices: [
      { label: 'Offer 40 gold — gain a relic', effect: 'buy-relic' },
      { label: 'Breathe the smoke — heal 18 HP', effect: 'heal' },
      { label: 'Leave it be', effect: 'leave' },
    ],
  },
  {
    id: 'fountain', title: 'Moonlit Fountain', icon: 'moon',
    body: 'Silver water mirrors a sky that is not above you. Something glints at the bottom.',
    choices: [
      { label: 'Drink deep — heal 24 HP', effect: 'heal-big' },
      { label: 'Fish for the glint — gain 70 gold, take 6 damage', effect: 'gold-hurt' },
      { label: 'Walk on', effect: 'leave' },
    ],
  },
  {
    id: 'forge', title: 'Abandoned Forge', icon: 'hammer',
    body: 'The coals are still warm. One good strike could reforge a card into something greater.',
    choices: [
      { label: 'Upgrade a random card', effect: 'upgrade' },
      { label: 'Take the tools — gain 55 gold', effect: 'gold' },
      { label: 'Leave', effect: 'leave' },
    ],
  },
  {
    id: 'gambler', title: 'The Ash Gambler', icon: 'dice',
    body: '"One roll, warden. The spire loves a wager." His dice are carved from knucklebones.',
    choices: [
      { label: 'Wager 50 gold — double or nothing', effect: 'gamble' },
      { label: 'Decline politely', effect: 'leave' },
    ],
  },
];

export const NODE_TYPES = {
  fight: { label: 'Fight', icon: 'sword', color: '#e85a6a' },
  elite: { label: 'Elite', icon: 'skull', color: '#e8b34b' },
  rest: { label: 'Rest', icon: 'campfire', color: '#5ad49a' },
  shop: { label: 'Shop', icon: 'coins', color: '#e8d44b' },
  mystery: { label: 'Mystery', icon: 'question', color: '#b48ce8' },
  boss: { label: 'BOSS', icon: 'crown', color: '#ff5a3a' },
};

export const ACT_NAMES = ['I · The Ashen Nave', 'II · The Drowned Choir', 'III · The Crown of Cinders'];
