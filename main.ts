// main.ts — Lantern Maze hand-in program (Node 22, standard library only).
//
// Copies the static game and its screenshots into the output directory and
// writes dossier.json with the kit's buildDossier, exactly as the scorer
// recomputes it. Deterministic: same repository in, same bytes out.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Fail loudly instead of handing in a half-empty entry.
for (const required of ['game/index.html', 'screenshots']) {
  if (!existsSync(join(here, required))) {
    throw new Error('Lantern Maze: missing ' + required + ' next to main.ts');
  }
}

mkdirSync(outDir, { recursive: true });
// Clear yesterday's copies first so a re-run into the same directory can
// never leave stale files behind; the output must be a pure function of
// this repository.
for (const part of ['game', 'screenshots', 'dossier.json']) {
  rmSync(join(outDir, part), { recursive: true, force: true });
}
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

const shotCount = readdirSync(join(outDir, 'screenshots')).length;
console.log(
  'Lantern Maze: game + ' + shotCount + ' screenshots + dossier.json (' +
    dossier.length + ' bytes) written to ' + outDir,
);
