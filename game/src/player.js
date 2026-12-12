// player.js — the lantern-bearer's run: position, steps, clock, explored
// map, key, thorn penalties, and smooth cell-to-cell movement.
//
// Movement answers at once: a key press starts the step in the same frame,
// and holding a direction (or clicking a path) queues the next steps so the
// walk never stutters. The map fills exactly where feet have been.

import { DIRS, cellKey, findRoute } from './maze-gen.js';

const STEP_SECONDS = 0.13; // one cell of walking

export function createRun(maze) {
  return {
    maze,
    x: maze.start.x,
    y: maze.start.y,
    drawX: maze.start.x,
    drawY: maze.start.y,
    fromX: maze.start.x,
    fromY: maze.start.y,
    stepProgress: 1,
    queue: [],
    heldDir: null,
    steps: 0,
    elapsed: 0,
    penaltySeconds: 0,
    hasKey: false,
    doorOpen: !maze.door,
    explored: new Set([cellKey(maze.start.x, maze.start.y)]),
    trail: [{ x: maze.start.x, y: maze.start.y }],
    finished: false,
    lastEvent: null,
  };
}

export function exploredPercent(run) {
  return Math.round((run.explored.size / (run.maze.cols * run.maze.rows)) * 100);
}

function isThorn(run, x, y) {
  return run.maze.thorns.some((t) => t.x === x && t.y === y);
}

// One attempted step. Returns an event name for sound/feedback, or null.
export function tryStep(run, dirName) {
  if (run.finished || run.stepProgress < 1) return null;
  const dir = DIRS.find((d) => d.name === dirName);
  const cell = run.maze.at(run.x, run.y);
  if (cell.walls[dir.wall]) {
    run.lastEvent = 'bump';
    return 'bump';
  }
  const nx = run.x + dir.dx;
  const ny = run.y + dir.dy;
  if (run.maze.door && !run.doorOpen && nx === run.maze.door.x && ny === run.maze.door.y) {
    if (!run.hasKey) {
      run.lastEvent = 'locked';
      return 'locked';
    }
    run.doorOpen = true;
    run.lastEvent = 'door';
  }
  run.fromX = run.x;
  run.fromY = run.y;
  run.x = nx;
  run.y = ny;
  run.stepProgress = 0;
  run.steps++;
  run.explored.add(cellKey(nx, ny));
  run.trail.push({ x: nx, y: ny });
  if (run.trail.length > 400) run.trail.shift();

  if (run.maze.key && !run.hasKey && nx === run.maze.key.x && ny === run.maze.key.y) {
    run.hasKey = true;
    run.lastEvent = 'key';
    return 'key';
  }
  if (isThorn(run, nx, ny)) {
    run.penaltySeconds += 5;
    run.lastEvent = 'thorn';
    return 'thorn';
  }
  if (nx === run.maze.exit.x && ny === run.maze.exit.y) {
    run.finished = true;
    run.lastEvent = 'finish';
    return 'finish';
  }
  run.lastEvent = 'step';
  return run.doorOpen && run.lastEvent === 'door' ? 'door' : 'step';
}

// Click-to-walk: route around walls (and the locked gate until it opens),
// then queue the directions. Returns false when no route exists.
export function queueRouteTo(run, goal) {
  const blocked = new Set();
  if (run.maze.door && !run.doorOpen && !run.hasKey) {
    blocked.add(cellKey(run.maze.door.x, run.maze.door.y));
  }
  const route = findRoute(run.maze, { x: run.x, y: run.y }, goal, blocked);
  if (!route) return false;
  run.queue = [];
  let cx = run.x;
  let cy = run.y;
  for (const cell of route) {
    const dir = DIRS.find((d) => cx + d.dx === cell.x && cy + d.dy === cell.y);
    if (dir) run.queue.push(dir.name);
    cx = cell.x;
    cy = cell.y;
  }
  return true;
}

// Advance the clock and the walking tween. Returns events that happened
// this frame so main.js can play sounds and flash messages.
export function updateRun(run, dt, running) {
  const events = [];
  if (running && !run.finished) run.elapsed += dt;
  if (run.stepProgress < 1) {
    run.stepProgress = Math.min(1, run.stepProgress + dt / STEP_SECONDS);
    const t = run.stepProgress;
    const ease = t * t * (3 - 2 * t);
    run.drawX = run.fromX + (run.x - run.fromX) * ease;
    run.drawY = run.fromY + (run.y - run.fromY) * ease;
  } else {
    run.drawX = run.x;
    run.drawY = run.y;
    if (!run.finished) {
      const next = run.queue.length ? run.queue.shift() : run.heldDir;
      if (next) {
        const event = tryStep(run, next);
        if (event) events.push(event);
        if (event === 'bump' || event === 'locked') run.queue = [];
      }
    }
  }
  return events;
}

export function totalSeconds(run) {
  return run.elapsed + run.penaltySeconds;
}
