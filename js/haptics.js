// Ekipa — navigator.vibrate wrapper
import { state } from './state.js';

export const PATTERNS = {
  tap: [18],
  toggle: [25],
  reveal: [20],
  correct: [35],
  skip: [20, 30, 20],
  buzzer: [80, 40, 80],
  tick: [15],
  start: [45],
  timeup: [120, 60, 120, 60, 200],
  assassin: [200, 80, 200],
  win: [40, 40, 40, 40, 120],
};

export const canVibrate = () => typeof navigator.vibrate === 'function';

export function vibrate(key) {
  if (!state.settings.vibration || !canVibrate()) return;
  try { navigator.vibrate(PATTERNS[key] || key); } catch (e) { /* blocked */ }
}
