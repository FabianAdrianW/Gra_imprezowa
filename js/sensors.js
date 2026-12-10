// Ekipa — Czółko tilt detector
// Uses gravity along the screen normal (devicemotion accelerationIncludingGravity.z).
// Phone held vertically on the forehead (screen facing the crew) => z ≈ 0.
// Tilt screen to the floor => Correct, tilt screen to the ceiling => Pass.
// Threshold 6.1 m/s² ≈ 38°, neutral re-arm below 3.1 m/s² ≈ 18°, 650 ms cooldown.
const THRESHOLD = 6.1;
const NEUTRAL = 3.1;
const COOLDOWN = 650;

const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

export function needsPermission() {
  return typeof window.DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';
}

let granted = !needsPermission();
export const hasPermission = () => granted;

export async function requestPermission() {
  if (!needsPermission()) { granted = true; return true; }
  try {
    const res = await DeviceMotionEvent.requestPermission();
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      try { await DeviceOrientationEvent.requestPermission(); } catch (e) { /* optional */ }
    }
    granted = res === 'granted';
  } catch (e) { granted = false; }
  return granted;
}

/** Start listening. Returns controller { stop, suspend(bool), sawMotion() }. */
export function startTilt({ onCorrect, onPass }) {
  let armed = false;
  let last = 0;
  let suspended = false;
  let saw = false;
  const armTimer = setTimeout(() => { armed = true; }, 300);

  const handler = (e) => {
    const g = e.accelerationIncludingGravity;
    if (!g || g.z == null) return;
    saw = true;
    if (suspended) return;
    const z = g.z * (isIOS ? -1 : 1);
    if (Math.abs(z) < NEUTRAL) { armed = true; return; }
    const now = performance.now();
    if (!armed || now - last < COOLDOWN) return;
    if (z < -THRESHOLD) { armed = false; last = now; onCorrect(); }
    else if (z > THRESHOLD) { armed = false; last = now; onPass(); }
  };
  window.addEventListener('devicemotion', handler);
  return {
    stop() { clearTimeout(armTimer); window.removeEventListener('devicemotion', handler); },
    suspend(v) { suspended = v; if (!v) armed = false; },
    sawMotion: () => saw,
  };
}
