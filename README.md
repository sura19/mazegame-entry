# Lantern Maze — The Night Garden

[![make.fun · best-maze-game-20261212-1200](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/sura19/mazegame-entry/rank.svg)](https://make.fun/bounty/best-maze-game-20261212-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/sura19/mazegame-entry/reward.svg)](https://make.fun/bounty/best-maze-game-20261212-1200?utm_source=github&utm_medium=readme&utm_campaign=best-maze-game-20261212-1200)

A maze game for the browser: carry your lantern through three night
gardens to the golden gate. Your lantern only lights the paths near you,
but **your map fills in as you walk** — every corridor you explore is
drawn, so a wrong turn is never wasted, only costly.

## How to play

- **Move:** WASD / arrow keys, or click any path to walk there.
- **Goal:** reach the golden EXIT gate. Every run is **timed and counted**
  (clock + steps in the HUD); beat par for 3 stars.
- **Level 1 — First Light:** learn the lantern and the map.
- **Level 2 — The Locked Gate:** a locked gate bars the way out; the brass
  key waits in a dead end, so the route bends.
- **Level 3 — Deep Garden:** bigger maze, dimmer lantern, more thorns.
- **Thorns** punish careless turns: stepping in adds **+5 seconds**.
- **R** restarts the level, **N** grows a fresh maze (seeded, always fair:
  the locked gate provably cannot be bypassed without the key).

## Structure

Plain canvas 2D, no libraries, no network, no assets — sound is
synthesized with WebAudio. One job per file under `game/src/`:

- `maze-gen.js` — recursive-backtracker maze, loops, key/door placement
  with a reachability proof, thorn scattering, route finding
- `levels.js` — the three gardens and par/star scoring
- `player.js` — the run: steps, clock, explored map, movement queue
- `render.js` — hedges, stone paths, golden gate, lantern light
- `minimap.js` — the map that fills as you go
- `hud.js` — level / time / steps / key / explored readouts
- `audio.js` — synthesized chimes
- `rng.js` — seeded randomness so mazes are reproducible
- `main.js` — game flow, input, overlays

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` via the
kit's `vendor/makefun-game.ts`. Screenshots are real captures of this
game running in a browser.
