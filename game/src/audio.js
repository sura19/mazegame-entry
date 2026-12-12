// audio.js — soft WebAudio chimes, synthesized live. No audio files, no
// network: a step ticks, a key rings, thorns sting, the gate sings.

let context = null;
let enabled = true;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) context = new AudioCtor();
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type, volume) {
  const ctx = ensureContext();
  if (!ctx || !enabled) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + length + 0.02);
}

export function setSoundEnabled(on) {
  enabled = on;
}

export function isSoundEnabled() {
  return enabled;
}

// Called on the first user gesture so the browser allows sound at all.
export function wakeAudio() {
  ensureContext();
}

export function playStep() {
  tone(320 + Math.random() * 40, 0, 0.07, 'sine', 0.05);
}

export function playBump() {
  tone(120, 0, 0.12, 'triangle', 0.09);
}

export function playKeyPickup() {
  tone(880, 0, 0.16, 'sine', 0.12);
  tone(1318, 0.09, 0.22, 'sine', 0.12);
}

export function playDoorOpen() {
  tone(392, 0, 0.2, 'triangle', 0.12);
  tone(523, 0.12, 0.2, 'triangle', 0.12);
  tone(659, 0.24, 0.3, 'triangle', 0.12);
}

export function playThornSting() {
  tone(220, 0, 0.16, 'sawtooth', 0.07);
  tone(185, 0.1, 0.2, 'sawtooth', 0.07);
}

export function playGateFanfare() {
  [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'sine', 0.13));
}
