# emberfall-spire

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kuntinku/emberfall-spire/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/kuntinku/emberfall-spire/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**EMBERFALL SPIRE** — a complete roguelike deckbuilder in the browser. You are the Ashwarden,
climbing a burning spire of 15 branching floors across 3 acts: fights, elites, rest sites, a shop,
and strange bargain-rooms, all on the road to the Ember Tyrant, who fights in three phases.

- **46 cards** (starter/common/uncommon/rare/curses) with upgrades, exhaust, ethereal, powers,
  multi-hit, AoE, poison, vulnerable, weak, frail, strength, dexterity, thorns and regen
- **18 relics** and **6 potions** that bend the rules; elites always drop a relic
- **15 enemy types** with telegraphed intents and distinct move patterns — chargers, summoners,
  ritualists, curse-slingers — plus a 3-phase final boss
- Branching node map, card rewards (choose 1 of 3, or skip), gold economy, card removal,
  rest-site healing or smithing, and 6 choice-driven mystery events
- Seeded runs (shareable seed + daily seed), Heat 0–5 ascension difficulty unlocked by winning,
  and persistent meta-progression (Embers, victories, best score) in localStorage
- Hand-drawn inline-SVG creatures, ember particle backdrop, floating damage numbers, screen
  shake, and a fully synthesized WebAudio soundscape — no assets, no network, no build step
- Playable with mouse or keyboard (1–0 cards, Space end turn, 7–9 potions, D deck, M map)

## Run it

```sh
node serve.ts        # then open http://localhost:8080
# or simply open game/index.html in a desktop browser
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in: copies game/ + screenshots/, writes out/dossier.json
```

Screenshot scenes are staged from real run state: `game/index.html?shot=combat|map|reward|boss&seed=EMBER-1042`.

## Layout

- `game/index.html` + `game/style.css` — the page and its burning-tower styling
- `game/src/data.js` — cards, relics, potions, enemies, events (effect specs the engine resolves)
- `game/src/engine.js` — run state, map generation, and all combat rules (DOM-free, Node-testable)
- `game/src/ui.js` — every screen, card rendering, floaters, shake, keyboard, particle backdrop
- `game/src/art.js` — inline-SVG creatures and icons; `game/src/audio.js` — WebAudio synth SFX
- `game/src/rng.js` — seeded RNG so every run is reproducible from its seed
- `main.ts` — Node 22 hand-in program; `vendor/makefun-game.ts` — the kit's dossier builder, unchanged
- `screenshots/` — real browser captures of the game (combat, map, reward, boss)

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
