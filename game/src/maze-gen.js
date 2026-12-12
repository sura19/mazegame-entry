// maze-gen.js — grows a night-garden maze and places its gate, key and thorns.
//
// The grid is cells with walls between them (classic recursive backtracker),
// then a few extra walls are knocked down so the garden has loops: a wrong
// turn can still recover, but it costs time. The golden gate sits in the
// far corner; on key levels a locked gate blocks the only short way to it,
// and the brass key waits in a dead end you must detour to.

import { makeRng, shuffled } from './rng.js';

export const DIRS = [
  { name: 'north', dx: 0, dy: -1, wall: 'n', opposite: 's' },
  { name: 'east', dx: 1, dy: 0, wall: 'e', opposite: 'w' },
  { name: 'south', dx: 0, dy: 1, wall: 's', opposite: 'n' },
  { name: 'west', dx: -1, dy: 0, wall: 'w', opposite: 'e' },
];

export function cellKey(x, y) {
  return x + ',' + y;
}

function carvePassages(rng, cols, rows) {
  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      cells.push({ x, y, walls: { n: true, e: true, s: true, w: true }, visited: false });
    }
  }
  const at = (x, y) => cells[y * cols + x];
  const stack = [at(0, rows - 1)];
  stack[0].visited = true;
  while (stack.length) {
    const current = stack[stack.length - 1];
    const options = shuffled(rng, DIRS).filter((d) => {
      const nx = current.x + d.dx;
      const ny = current.y + d.dy;
      return nx >= 0 && ny >= 0 && nx < cols && ny < rows && !at(nx, ny).visited;
    });
    if (!options.length) {
      stack.pop();
      continue;
    }
    const dir = options[0];
    const next = at(current.x + dir.dx, current.y + dir.dy);
    current.walls[dir.wall] = false;
    next.walls[dir.opposite] = false;
    next.visited = true;
    stack.push(next);
  }
  return cells;
}

// Knock down a few interior walls so routes loop instead of dead-ending
// everywhere. More loops on later levels = more tempting wrong turns.
function openLoops(rng, cells, cols, rows, count) {
  let opened = 0;
  let guard = 0;
  while (opened < count && guard++ < count * 40) {
    const x = Math.floor(rng() * cols);
    const y = Math.floor(rng() * rows);
    const dir = DIRS[Math.floor(rng() * 2)]; // north or east: each wall once
    const nx = x + dir.dx;
    const ny = y + dir.dy;
    if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
    const cell = cells[y * cols + x];
    if (!cell.walls[dir.wall]) continue;
    cell.walls[dir.wall] = false;
    cells[ny * cols + nx].walls[dir.opposite] = false;
    opened++;
  }
}

// Breadth-first distances over open passages. `blocked` is a Set of cell
// keys treated as impassable (used to prove the locked gate really locks).
export function floodDistances(maze, start, blocked) {
  const dist = new Map([[cellKey(start.x, start.y), 0]]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift();
    const d = dist.get(cellKey(current.x, current.y));
    for (const dir of DIRS) {
      if (maze.at(current.x, current.y).walls[dir.wall]) continue;
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      const key = cellKey(nx, ny);
      if (dist.has(key) || (blocked && blocked.has(key))) continue;
      dist.set(key, d + 1);
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

// Shortest walking route (list of cells after `start`) or null.
export function findRoute(maze, start, goal, blocked) {
  const prev = new Map([[cellKey(start.x, start.y), null]]);
  const queue = [start];
  while (queue.length) {
    const current = queue.shift();
    if (current.x === goal.x && current.y === goal.y) break;
    for (const dir of DIRS) {
      if (maze.at(current.x, current.y).walls[dir.wall]) continue;
      const nx = current.x + dir.dx;
      const ny = current.y + dir.dy;
      const key = cellKey(nx, ny);
      if (prev.has(key) || (blocked && blocked.has(key))) continue;
      prev.set(key, current);
      queue.push({ x: nx, y: ny });
    }
  }
  if (!prev.has(cellKey(goal.x, goal.y))) return null;
  const route = [];
  let node = goal;
  while (node && !(node.x === start.x && node.y === start.y)) {
    route.unshift({ x: node.x, y: node.y });
    node = prev.get(cellKey(node.x, node.y));
  }
  return route;
}

function openNeighbours(maze, cell) {
  return DIRS.filter((d) => !cell.walls[d.wall]).length;
}

// Place a locked gate on the solution route, then prove the exit cannot be
// reached without passing it, and put the key in a dead end on the start
// side. Returns null when this seed cannot host a fair lock.
function placeKeyAndDoor(rng, maze, start, exit) {
  const route = findRoute(maze, start, exit, null);
  if (!route || route.length < 10) return null;
  // Try gate spots from the exit backwards: the lock should guard the last
  // stretch, forcing a real detour for the key.
  for (let i = route.length - 3; i >= Math.floor(route.length * 0.45); i--) {
    const door = route[i];
    const blocked = new Set([cellKey(door.x, door.y)]);
    const reachable = floodDistances(maze, start, blocked);
    if (reachable.has(cellKey(exit.x, exit.y))) continue; // a loop bypasses it
    const deadEnds = maze.cells.filter(
      (c) =>
        openNeighbours(maze, c) === 1 &&
        reachable.has(cellKey(c.x, c.y)) &&
        reachable.get(cellKey(c.x, c.y)) >= 6 &&
        !(c.x === start.x && c.y === start.y),
    );
    if (!deadEnds.length) continue;
    deadEnds.sort((a, b) => reachable.get(cellKey(b.x, b.y)) - reachable.get(cellKey(a.x, a.y)));
    const keyCell = deadEnds[Math.floor(rng() * Math.min(3, deadEnds.length))];
    return {
      door: { x: door.x, y: door.y },
      key: { x: keyCell.x, y: keyCell.y },
      solutionSteps: route.length,
    };
  }
  return null;
}

// Thorns wait in dead ends and quiet corners: stepping in costs +5 seconds.
// They never sit on the start, exit, key, door, or the solution's doorstep.
function scatterThorns(rng, maze, count, keepClear) {
  const dist = floodDistances(maze, maze.start, null);
  const spots = maze.cells.filter((c) => {
    const key = cellKey(c.x, c.y);
    return !keepClear.has(key) && dist.get(key) >= 5 && openNeighbours(maze, c) <= 2;
  });
  return shuffled(rng, spots)
    .slice(0, count)
    .map((c) => ({ x: c.x, y: c.y }));
}

export function generateMaze(level, seed) {
  // Retry with nudged seeds until a key level gets a fair lock; the maze a
  // player sees is always solvable, with or without the key detour.
  for (let attempt = 0; attempt < 60; attempt++) {
    const rng = makeRng(seed + attempt * 7919);
    const cells = carvePassages(rng, level.cols, level.rows);
    openLoops(rng, cells, level.cols, level.rows, level.loops);
    const maze = {
      cols: level.cols,
      rows: level.rows,
      cells,
      start: { x: 0, y: level.rows - 1 },
      exit: { x: level.cols - 1, y: 0 },
      door: null,
      key: null,
      thorns: [],
      solutionSteps: 0,
      at(x, y) {
        return cells[y * level.cols + x];
      },
    };
    if (level.needsKey) {
      const placed = placeKeyAndDoor(rng, maze, maze.start, maze.exit);
      if (!placed) continue;
      maze.door = placed.door;
      maze.key = placed.key;
      maze.solutionSteps = placed.solutionSteps;
    } else {
      const route = findRoute(maze, maze.start, maze.exit, null);
      maze.solutionSteps = route ? route.length : 0;
    }
    const keepClear = new Set([
      cellKey(maze.start.x, maze.start.y),
      cellKey(maze.exit.x, maze.exit.y),
    ]);
    if (maze.door) keepClear.add(cellKey(maze.door.x, maze.door.y));
    if (maze.key) keepClear.add(cellKey(maze.key.x, maze.key.y));
    maze.thorns = scatterThorns(rng, maze, level.thorns, keepClear);
    maze.seed = seed + attempt * 7919;
    return maze;
  }
  throw new Error('could not grow a fair maze');
}
