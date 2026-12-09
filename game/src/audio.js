// Synthesised sound: no audio assets, everything from one oscillator.
// Audio starts only after a user gesture; headless runs stay silent.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (ctx || muted) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      muted = true;
      return;
    }
    ctx = new AC();
  } catch {
    muted = true;
  }
}

export function blip(freq, dur = 0.08, type = 'square', vol = 0.05) {
  if (!ctx || muted || ctx.state !== 'running') return;
  try {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.value = freq;
    g.gain.setValueAtTime(vol, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + dur);
  } catch {
    // A failed blip never stops the game.
  }
}

export const sfx = {
  flipper: () => blip(220, 0.05, 'square', 0.04),
  bumper: () => blip(520, 0.07, 'triangle', 0.07),
  bank: () => blip(660, 0.09, 'square', 0.06),
  ramp: () => {
    blip(440, 0.1, 'sine', 0.06);
    setTimeout(() => blip(660, 0.12, 'sine', 0.06), 90);
  },
  lock: () => blip(880, 0.15, 'triangle', 0.08),
  jackpot: () => {
    [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, 0.14, 'triangle', 0.08), i * 90));
  },
  drain: () => blip(160, 0.3, 'sawtooth', 0.05),
};
