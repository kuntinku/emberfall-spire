// Seeded randomness for EMBERFALL SPIRE.
// Every run, map, shuffle and enemy pattern flows through one of these
// generators, so a seed string fully determines a run and the screenshot
// modes render identically on every machine.

/** Hash any seed text into a 32-bit integer (xmur3-style avalanche). */
export function hashSeedText(seedText) {
  let h = 1779033703 ^ seedText.length;
  for (let i = 0; i < seedText.length; i++) {
    h = Math.imul(h ^ seedText.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^= h >>> 16) >>> 0;
}

/** Create a mulberry32 generator object with friendly helper methods. */
export function createRng(seedText) {
  let state = hashSeedText(String(seedText)) || 1;
  const nextFloat = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    nextFloat,
    /** Integer in [min, max], both ends inclusive. */
    intBetween(min, max) {
      return min + Math.floor(nextFloat() * (max - min + 1));
    },
    /** True with the given probability (0..1). */
    chance(probability) {
      return nextFloat() < probability;
    },
    /** One element of a non-empty array. */
    pick(items) {
      return items[Math.floor(nextFloat() * items.length)];
    },
    /** Weighted pick: entries are [value, weight] pairs. */
    pickWeighted(pairs) {
      const total = pairs.reduce((sum, [, w]) => sum + w, 0);
      let roll = nextFloat() * total;
      for (const [value, weight] of pairs) {
        roll -= weight;
        if (roll <= 0) return value;
      }
      return pairs[pairs.length - 1][0];
    },
    /** In-place Fisher-Yates shuffle; returns the same array. */
    shuffle(items) {
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(nextFloat() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      return items;
    },
    /** n distinct elements sampled without replacement. */
    sample(items, n) {
      return this.shuffle([...items]).slice(0, Math.min(n, items.length));
    },
  };
}

/** A short human-friendly seed code, e.g. "EMBER-4821". */
export function randomSeedCode(rng) {
  const words = ['EMBER', 'ASHEN', 'CINDER', 'LANTERN', 'SPIRE', 'VESPER', 'HOLLOW', 'PYRE'];
  return `${rng.pick(words)}-${rng.intBetween(1000, 9999)}`;
}
