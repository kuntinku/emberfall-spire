// Seeded randomness for EMBERFALL SPIRE: every run is reproducible from its seed string,
// so a daily seed gives every player the same spire, the same shuffles, the same shops.
(function () {
  'use strict';
  const EF = (window.EF = window.EF || {});

  // xmur3-style string hash -> 32-bit seed, then a mulberry32 stream.
  function hashSeed(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^= h >>> 16) >>> 0;
  }

  function makeRng(seedText) {
    let state = hashSeed(String(seedText)) || 1;
    function next() {
      state = (state + 0x6d2b79f5) >>> 0;
      let t = state;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    return {
      next,
      range(lo, hi) { return lo + Math.floor(next() * (hi - lo + 1)); },
      chance(p) { return next() < p; },
      pick(list) { return list[Math.floor(next() * list.length)]; },
      shuffle(list) {
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
      },
      weighted(pairs) {
        let total = 0;
        for (const p of pairs) total += p[1];
        let roll = next() * total;
        for (const p of pairs) { roll -= p[1]; if (roll <= 0) return p[0]; }
        return pairs[pairs.length - 1][0];
      },
    };
  }

  const SEED_WORDS = ['ASH', 'EMBER', 'CINDER', 'PYRE', 'FLINT', 'SMOKE', 'BRAND', 'COAL',
    'FLAME', 'SPARK', 'HEARTH', 'FURNACE', 'OBSIDIAN', 'MAGMA', 'SOOT', 'BLAZE'];
  function randomSeedText() {
    const w = SEED_WORDS[Math.floor(Math.random() * SEED_WORDS.length)];
    return w + '-' + Math.floor(1000 + Math.random() * 9000);
  }
  function dailySeedText(date) {
    const d = date || new Date();
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return 'DAILY-' + y + m + day;
  }

  EF.hashSeed = hashSeed;
  EF.makeRng = makeRng;
  EF.randomSeedText = randomSeedText;
  EF.dailySeedText = dailySeedText;
})();
