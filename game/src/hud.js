// hud.js — the run's numbers, always on screen: level, clock, steps, key
// and how much of the garden your map has filled. A thorn penalty flashes
// the clock red so a wrong turn visibly costs something.

import { exploredPercent, totalSeconds } from './player.js';

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds - m * 60;
  return m + ':' + s.toFixed(1).padStart(4, '0');
}

export function createHud() {
  const els = {
    level: document.getElementById('hud-level'),
    time: document.getElementById('hud-time'),
    steps: document.getElementById('hud-steps'),
    key: document.getElementById('hud-key'),
    explored: document.getElementById('hud-explored'),
    goalTitle: document.getElementById('goal-title'),
    goalText: document.getElementById('goal-text'),
    footPar: document.getElementById('foot-par'),
  };
  let penaltyFlashUntil = 0;

  return {
    showLevel(index, total, level, par) {
      els.level.textContent = index + 1 + ' / ' + total;
      els.goalTitle.textContent = 'Level ' + (index + 1) + ' — ' + level.name;
      els.goalText.textContent = level.goal;
      els.footPar.textContent =
        'Par for 3 stars: ' + formatTime(par.seconds) + ' · ' + par.steps + ' steps';
    },
    flashPenalty(now) {
      penaltyFlashUntil = now + 900;
    },
    update(run, now) {
      els.time.textContent = formatTime(totalSeconds(run));
      els.time.classList.toggle('penalty', now < penaltyFlashUntil);
      els.steps.textContent = String(run.steps);
      els.key.textContent = run.maze.key ? (run.hasKey ? 'held' : 'find it') : '—';
      els.explored.textContent = exploredPercent(run) + '%';
    },
  };
}
