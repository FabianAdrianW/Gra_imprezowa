// Ekipa — Web Audio API synth (8 SFX, zero audio files)
import { state } from './state.js';

let ctx = null;
let master = null;

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -12;
  comp.ratio.value = 4;
  master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(comp);
  comp.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const once = () => { ensure(); window.removeEventListener('pointerdown', once, true); };
  window.addEventListener('pointerdown', once, true);
}

function env(g, t, peak, attack, end) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.001, t + end);
}

function osc(type, freq, t0, { peak = 0.3, attack = 0.005, decay = 0.16, to = null, glide = 0, dest = master, detune = 0 } = {}) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (detune) o.detune.value = detune;
  if (to) o.frequency.exponentialRampToValueAtTime(to, t0 + (glide || decay));
  env(g, t0, peak, attack, decay);
  o.connect(g); g.connect(dest);
  o.start(t0); o.stop(t0 + decay + 0.05);
  return o;
}

function filter(type, freq, q = 1) {
  const f = ctx.createBiquadFilter();
  f.type = type; f.frequency.value = freq; f.Q.value = q;
  f.connect(master);
  return f;
}

const SFX = {
  tap(t) { osc('triangle', 520, t, { peak: 0.28, attack: 0.003, decay: 0.045, to: 260, glide: 0.035 }); },
  reveal(t) { osc('triangle', 660, t, { peak: 0.22, attack: 0.004, decay: 0.12, to: 990, glide: 0.08 }); },
  correct(t) {
    const lp = filter('lowpass', 3600);
    osc('triangle', 587.33, t, { peak: 0.32, decay: 0.11, dest: lp });
    osc('triangle', 880, t + 0.075, { peak: 0.36, decay: 0.18, dest: lp });
  },
  skip(t) { osc('sine', 420, t, { peak: 0.26, attack: 0.008, decay: 0.16, to: 240, glide: 0.14 }); },
  buzzer(t) {
    const lp = filter('lowpass', 900, 2);
    [[145, 152, 0, 0.11], [125, 131, 0.14, 0.14]].forEach(([a, b, off, len]) => {
      osc('sawtooth', a, t + off, { peak: 0.28, attack: 0.005, decay: len, dest: lp });
      osc('sawtooth', b, t + off, { peak: 0.28, attack: 0.005, decay: len, dest: lp });
    });
  },
  tick(t) {
    const bp = filter('bandpass', 1000, 4);
    osc('sine', 1050, t, { peak: 0.3, attack: 0.002, decay: 0.055, to: 780, glide: 0.025, dest: bp });
  },
  start(t) {
    [523.25, 659.25, 1046.5].forEach((f, i) => osc('triangle', f, t + i * 0.06, { peak: 0.3, decay: i === 2 ? 0.26 : 0.16 }));
  },
  timeup(t, low = false) {
    const lp = filter('lowpass', 1400);
    const base = low ? 220 : 440;
    [0, 0.18, 0.36].forEach((off, i) => {
      const last = i === 2;
      const len = last ? 0.28 : 0.13;
      const to = last ? (low ? 146.8 : 330) : null;
      osc('square', base, t + off, { peak: 0.2, decay: len, to, glide: len, dest: lp });
      osc('sawtooth', base, t + off, { peak: 0.05, decay: len, to, glide: len, dest: lp });
    });
  },
  gameover(t) { SFX.timeup(t, true); },
  win(t) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, i) => {
      osc('triangle', f, t + i * 0.08, { peak: 0.26, decay: 0.14 });
      osc('sine', f / 2, t + i * 0.08, { peak: 0.08, decay: 0.14 });
    });
    notes.forEach(f => osc('triangle', f, t + 0.34, { peak: 0.13, attack: 0.01, decay: 0.55 }));
  },
};

export function play(name) {
  if (!state.settings.sound) return;
  try {
    if (!ensure() || !SFX[name]) return;
    SFX[name](ctx.currentTime + 0.005);
  } catch (e) { /* ignore */ }
}
