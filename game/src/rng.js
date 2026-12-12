// rng.js — tiny seeded random source so every maze is reproducible.
// A level seed always grows the same garden; "New maze" just picks a new seed.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  // mulberry32: small, fast, good enough for shuffling corridors.
  return function nextRandom() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled(rng, list) {
  const copy = list.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRandom(rng, list) {
  return list[Math.floor(rng() * list.length)];
}
