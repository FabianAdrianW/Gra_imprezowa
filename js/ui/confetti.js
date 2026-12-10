// Ekipa — 24-sticker confetti burst
import { svgUse } from './components.js';

export function burst(count = 36) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const layer = document.getElementById('confetti-layer');
  const W = window.innerWidth;
  for (let i = 0; i < count; i++) {
    const id = 'cf-' + String((i % 24) + 1).padStart(2, '0');
    const el = svgUse(id, { cls: 'confetti-piece', viewBox: '0 0 32 32' });
    const x0 = Math.random() * W;
    const x1 = x0 + (Math.random() - 0.5) * 220;
    const dur = 1800 + Math.random() * 400;
    const size = 20 + Math.random() * 16;
    el.style.width = el.style.height = size + 'px';
    el.style.setProperty('--cf-x0', x0 + 'px');
    el.style.setProperty('--cf-x1', x1 + 'px');
    el.style.setProperty('--cf-rot', (Math.random() * 720 - 360) + 'deg');
    el.style.animation = `confettiFall ${dur}ms cubic-bezier(0.2, 0.7, 0.4, 1) ${Math.random() * 300}ms both`;
    layer.appendChild(el);
    setTimeout(() => el.remove(), dur + 400);
  }
}
