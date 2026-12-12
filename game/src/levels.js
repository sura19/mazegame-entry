// levels.js — the three gardens of the night, each harder for a reason.
// Level 1 teaches the lantern and the map. Level 2 adds a locked gate, so
// the route bends through a key detour, and thorns punish careless turns.
// Level 3 is bigger, darker (smaller lantern light) and thornier.

export const LEVELS = [
  {
    name: 'First Light',
    cols: 15,
    rows: 11,
    loops: 5,
    needsKey: false,
    thorns: 3,
    lanternRadius: 3.4,
    seed: 1207,
    goal:
      'Reach the golden gate. Your lantern only lights the paths near you, ' +
      'but every step you take is drawn on your map.',
  },
  {
    name: 'The Locked Gate',
    cols: 19,
    rows: 13,
    loops: 7,
    needsKey: true,
    thorns: 6,
    lanternRadius: 3.0,
    seed: 4513,
    goal:
      'A locked gate bars the way to the exit. Find the brass key first — ' +
      'it waits in a dead end. Mind the thorns: each patch adds +5 seconds.',
  },
  {
    name: 'Deep Garden',
    cols: 23,
    rows: 15,
    loops: 9,
    needsKey: true,
    thorns: 10,
    lanternRadius: 2.6,
    seed: 9021,
    goal:
      'The deepest garden: a bigger maze, a dimmer lantern, thorns in the ' +
      'quiet corners. Trust your map — it remembers every path you walk.',
  },
];

// Par is derived from the true solution length, so stars stay fair on any
// seed: 3 stars for a clean run, 2 for a good one, 1 for finishing at all.
export function parFor(solutionSteps) {
  return {
    steps: Math.round(solutionSteps * 1.35),
    seconds: Math.round(solutionSteps * 0.55 + 12),
  };
}

export function starsFor(run, par) {
  if (run.seconds <= par.seconds && run.steps <= par.steps) return 3;
  if (run.seconds <= par.seconds * 1.8 && run.steps <= par.steps * 1.8) return 2;
  return 1;
}
