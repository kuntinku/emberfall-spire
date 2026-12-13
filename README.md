# 🔥 EMBERFALL SPIRE

A roguelike deckbuilder above the clouds. Climb 9 floors of a burning
cathedral-spire, build a deck card by card, collect relics, and face
**The Ember Sovereign** at the summit.

![Emberfall Spire](screenshots/1-cover.jpg)

## How to play

- **Pick a difficulty** (Wanderer / Ember Knight / Sovereign) and begin the climb.
- **Choose your path** on the branching map: battles ⚔️, elites 👹 (they guard
  relics), campfires 🏕️, merchants 🛒, and mystery events ❓.
- **Combat:** each turn draw 5 cards and gain 3 Energy. Click a card to play
  it — attacks ask you to click a target. Keys **1–9** play cards, **E** ends
  the turn.
- **Read enemy intent:** the pill above each foe telegraphs its next move
  (⚔️ attack, 🛡️ defend, ⬆️ buff, ⬇️ debuff). Block absorbs damage and fades
  each turn.
- **Statuses:** Burn 🔥 and Poison ☠️ tick every turn, Vulnerable 💔 means
  +50% damage taken, Weak 🥀 means −25% damage dealt, Strength 💪 adds to
  every hit.
- HP, gold, deck and relics persist between floors. Rest to heal or smith a
  card cheaper; spend gold at the merchant; thin your deck to draw your best
  combos more often.

## Features

- 44 cards across common / uncommon / rare, with multi-hit, AoE, exhaust,
  energy, draw, execute, block-scaling and self-damage effects
- 16 hand-drawn SVG enemies (slimes, witches, drakes, a fallen seraph…) plus
  a two-phase final boss who enrages below half HP
- 14 relics, 4 story events with real choices, shop with card removal,
  campfire rest/smith/dig, elite relic drops
- Branching 9-floor map, 3 difficulties, run stats on victory/defeat
- Animated dawn-cathedral scene: parallax backdrop, rising embers, floating
  damage numbers, screen shake, lunges, hit flashes and death dissolves
- Single self-contained `game/index.html` — no assets, no CDN, no build step

## Run it

```sh
node serve.ts        # then open http://localhost:8080
node main.ts         # package game/ + screenshots/ into the output dir
```

Screenshot scenes: `?shot=cover`, `?shot=map`, `?shot=combat`, `?shot=boss`.

MIT licensed — see [LICENSE](LICENSE).

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kuntinku/emberfall-spire/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kuntinku/emberfall-spire/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
