// minimap.js — the map that fills as you go. Only paths you have walked
// are drawn, in warm gold on dark parchment; the golden gate, key and
// locked gate are marked once seen (the gate always glimmers, so the goal
// is never in doubt). Your lantern dot pulses where you stand.

import { cellKey } from './maze-gen.js';

export function drawMinimap(ctx, canvas, maze, run, time) {
  const pad = 10;
  const cell = Math.min((canvas.width - pad * 2) / maze.cols, (canvas.height - pad * 2) / maze.rows);
  const ox = (canvas.width - cell * maze.cols) / 2;
  const oy = (canvas.height - cell * maze.rows) / 2;

  ctx.fillStyle = '#0a1122';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // unexplored garden: barely-there dots, so the shape hints but hides
  ctx.fillStyle = 'rgba(90,110,170,0.16)';
  for (let y = 0; y < maze.rows; y++) {
    for (let x = 0; x < maze.cols; x++) {
      ctx.fillRect(ox + x * cell + cell * 0.32, oy + y * cell + cell * 0.32, cell * 0.36, cell * 0.36);
    }
  }

  // walked paths with their hedge walls
  for (const key of run.explored) {
    const [x, y] = key.split(',').map(Number);
    const px = ox + x * cell;
    const py = oy + y * cell;
    ctx.fillStyle = '#3d5a34';
    ctx.fillRect(px, py, cell + 0.5, cell + 0.5);
    ctx.fillStyle = '#d9b96a';
    ctx.fillRect(px + cell * 0.14, py + cell * 0.14, cell * 0.72, cell * 0.72);
    const walls = maze.at(x, y).walls;
    ctx.fillStyle = '#173d2a';
    const w = Math.max(1.5, cell * 0.2);
    if (walls.n) ctx.fillRect(px, py, cell, w);
    if (walls.s) ctx.fillRect(px, py + cell - w, cell, w);
    if (walls.w) ctx.fillRect(px, py, w, cell);
    if (walls.e) ctx.fillRect(px + cell - w, py, w, cell);
  }

  const marker = (cellPos, color, radius) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(ox + (cellPos.x + 0.5) * cell, oy + (cellPos.y + 0.5) * cell, radius, 0, Math.PI * 2);
    ctx.fill();
  };

  if (maze.door && run.explored.has(cellKey(maze.door.x, maze.door.y))) {
    marker(maze.door, run.doorOpen ? '#8a9a5b' : '#e05a3a', cell * 0.34);
  }
  if (maze.key && !run.hasKey && run.explored.has(cellKey(maze.key.x, maze.key.y))) {
    marker(maze.key, '#ffcf4d', cell * 0.3);
  }
  // the gate always glimmers on the map — the way out is worth finding
  const pulse = 0.32 + Math.sin(time * 3) * 0.07;
  marker(maze.exit, '#ffcf4d', cell * pulse);
  marker(maze.exit, '#fff3cf', cell * 0.16);

  // you, with your lantern
  const px = ox + (run.drawX + 0.5) * cell;
  const py = oy + (run.drawY + 0.5) * cell;
  const glow = ctx.createRadialGradient(px, py, 1, px, py, cell * 1.7);
  glow.addColorStop(0, 'rgba(255,224,150,0.85)');
  glow.addColorStop(1, 'rgba(255,180,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(px - cell * 2, py - cell * 2, cell * 4, cell * 4);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(px, py, Math.max(2.5, cell * 0.24), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#274690';
  ctx.lineWidth = 2;
  ctx.stroke();
}
