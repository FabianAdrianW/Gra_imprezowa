// Ekipa — accurate rAF countdown (performance.now() based)
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';

export function createTimer({ seconds, ring = null, onTick = null, onEnd, tickLastFive = true }) {
  const total = seconds * 1000;
  let remaining = total;
  let startedAt = 0;
  let running = false;
  let raf = 0;
  let lastWhole = Math.ceil(remaining / 1000);
  let done = false;

  function frame() {
    if (!running) return;
    const now = performance.now();
    const rem = Math.max(0, remaining - (now - startedAt));
    const whole = Math.ceil(rem / 1000);
    if (whole !== lastWhole) {
      lastWhole = whole;
      if (tickLastFive && whole > 0 && whole <= 5) { play('tick'); vibrate('tick'); }
    }
    ring && ring.update(rem, total);
    onTick && onTick(rem, total);
    if (rem <= 0) {
      running = false; done = true; remaining = 0;
      onEnd && onEnd();
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  ring && ring.update(remaining, total);

  return {
    start() { if (running || done) return; running = true; startedAt = performance.now(); ring && ring.setPaused(false); raf = requestAnimationFrame(frame); },
    pause() {
      if (!running) return;
      remaining = Math.max(0, remaining - (performance.now() - startedAt));
      running = false; cancelAnimationFrame(raf);
      ring && ring.setPaused(true);
    },
    resume() { this.start(); },
    stop() { running = false; done = true; cancelAnimationFrame(raf); },
    get running() { return running; },
    get done() { return done; },
    remaining: () => running ? Math.max(0, remaining - (performance.now() - startedAt)) : remaining,
  };
}
