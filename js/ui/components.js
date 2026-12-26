// Ekipa — reusable DOM builders
import { t } from '../copy.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';

/** Hyperscript helper: h('div.cls#id', {attrs, on:{click}}, ...children) */
/** Replace children, skipping null/false entries */
export function put(el, ...kids) {
  el.replaceChildren();
  append(el, kids);
  return el;
}

export function h(tag, props = {}, ...kids) {
  if (props instanceof Node || typeof props === 'string' || Array.isArray(props)) { kids.unshift(props); props = {}; }
  const [, name = 'div', rest = ''] = tag.match(/^([a-z0-9-]+)?(.*)$/i);
  const el = document.createElement(name);
  rest.replace(/([.#])([^.#]+)/g, (_, k, v) => { if (k === '.') el.classList.add(v); else el.id = v; });
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'on') Object.entries(v).forEach(([ev, fn]) => el.addEventListener(ev, fn));
    else if (k === 'class') String(v).split(' ').filter(Boolean).forEach(c => el.classList.add(c));
    else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k === 'text') el.textContent = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, kids);
  return el;
}
function append(el, kids) {
  kids.flat(Infinity).forEach(k => {
    if (k == null || k === false) return;
    el.appendChild(k instanceof Node ? k : document.createTextNode(String(k)));
  });
}

const NS = 'http://www.w3.org/2000/svg';
/** <svg><use href="#id"></svg> */
export function svgUse(id, { cls = '', viewBox = null, w = null, hgt = null } = {}) {
  const s = document.createElementNS(NS, 'svg');
  if (cls) s.setAttribute('class', cls);
  if (viewBox) s.setAttribute('viewBox', viewBox);
  if (w) s.setAttribute('width', w);
  if (hgt) s.setAttribute('height', hgt);
  s.setAttribute('aria-hidden', 'true');
  s.setAttribute('focusable', 'false');
  const u = document.createElementNS(NS, 'use');
  u.setAttribute('href', '#' + id);
  s.appendChild(u);
  return s;
}
export const icon = (name, cls = '') => svgUse('icon-' + name, { cls, viewBox: '0 0 24 24' });

/** Feedback on tap */
export function tapFx() { play('tap'); vibrate('tap'); }

export function btn(label, { variant = 'primary', size = '', block = true, iconName = null, onClick, disabled = false, cls = '', id } = {}) {
  const b = h('button', {
    type: 'button',
    id,
    class: ['btn', 'btn--' + variant, size && 'btn--' + size, block && 'btn--block', cls].filter(Boolean).join(' '),
    disabled,
    on: onClick ? { click: (e) => { tapFx(); onClick(e); } } : {},
  });
  if (iconName) b.appendChild(icon(iconName, 'btn__icon'));
  b.appendChild(h('span.btn__label', { text: label }));
  return b;
}
/** Split "Zgadli! (+1)" into label + small meta chip */
export function setBtnLabel(b, label) {
  const m = String(label).match(/^(.*?)\s*\(([^)]*)\)$/);
  const lab = b.querySelector('.btn__label');
  let meta = b.querySelector('.btn__meta');
  if (m) {
    lab.textContent = m[1];
    if (!meta) { meta = h('span.btn__meta'); b.appendChild(meta); }
    meta.textContent = m[2];
    b.setAttribute('aria-label', label);
  } else {
    lab.textContent = label;
    meta && meta.remove();
    b.removeAttribute('aria-label');
  }
}

export function iconBtn(name, label, onClick, { variant = '', badge = null, cls = '' } = {}) {
  const b = h('button', {
    type: 'button',
    class: ['icon-btn', variant && 'icon-btn--' + variant, cls].filter(Boolean).join(' '),
    'aria-label': label,
    on: { click: (e) => { tapFx(); onClick && onClick(e); } },
  }, icon(name, 'icon-btn__svg'));
  if (badge) b.appendChild(h('span.icon-btn__badge', { text: badge }));
  return b;
}

export function topbar({ title, onBack, right = null }) {
  return h('header.topbar',
    onBack ? iconBtn('back', t('nav.back'), onBack) : h('span.topbar__spacer'),
    h('h1.topbar__title', { text: title }),
    h('div.topbar__right', right || h('span.topbar__spacer')),
  );
}

export function stepper({ label, hint, value, min, max, step = 1, format = v => String(v), onChange }) {
  const id = 'st-' + Math.random().toString(36).slice(2, 7);
  const out = h('output.stepper__value', { 'aria-live': 'polite' });
  let v = value;
  const minus = iconBtn('remove', t('stepper.less', { label }), () => set(v - step), { cls: 'stepper__btn' });
  const plus = iconBtn('add', t('stepper.more', { label }), () => set(v + step), { cls: 'stepper__btn' });
  const el = h('div.stepper', { role: 'group', 'aria-labelledby': id },
    h('div.stepper__info', h('span.stepper__label', { id, text: label }), hint && h('span.stepper__hint', { text: hint })),
    h('div.stepper__controls', minus, out, plus));
  function render() {
    out.textContent = format(v);
    minus.disabled = v <= min;
    plus.disabled = v >= max;
  }
  function set(nv, silent) {
    nv = Math.max(min, Math.min(max, nv));
    if (nv === v && !silent) return render();
    v = nv; render();
    if (!silent && onChange) onChange(v);
  }
  render();
  el.setBounds = (nmin, nmax) => { min = nmin; max = nmax; set(v, true); if (onChange) onChange(v); };
  el.getValue = () => v;
  return el;
}

export function toggle({ label, hint, checked, onChange, disabled = false }) {
  const el = h('button.toggle', { type: 'button', role: 'switch', 'aria-checked': String(!!checked), disabled },
    h('span.toggle__info', h('span.toggle__label', { text: label }), hint && h('span.toggle__hint', { text: hint })),
    h('span.toggle__track', { 'aria-hidden': 'true' }, h('span.toggle__thumb')));
  el.addEventListener('click', () => {
    const v = el.getAttribute('aria-checked') !== 'true';
    el.setAttribute('aria-checked', String(v));
    onChange && onChange(v);
  });
  return el;
}

export function segmented({ label, options, value, onChange }) {
  const wrap = h('div.segmented', { role: 'radiogroup', 'aria-label': label });
  options.forEach(([val, text]) => {
    wrap.appendChild(h('button.segmented__opt', {
      type: 'button', role: 'radio', 'aria-checked': String(val === value), text,
      on: { click: () => {
        tapFx();
        wrap.querySelectorAll('.segmented__opt').forEach(o => o.setAttribute('aria-checked', 'false'));
        wrap.querySelector(`[data-v="${val}"]`).setAttribute('aria-checked', 'true');
        onChange(val);
      } },
      'data-v': val,
    }));
  });
  return h('div.stack', h('span.field-label', { text: label }), wrap);
}

export function chip(player, { onRemove, selectable, selected, onToggle, teamCls = '', extra = null } = {}) {
  const dot = h('span.player-chip__dot', { 'aria-hidden': 'true' });
  dot.style.setProperty('--chip-color', player.color || 'var(--accent)');
  if (selectable) {
    return h('button', {
      type: 'button',
      class: ['player-chip', 'player-chip--selectable', selected && 'player-chip--selected', teamCls].filter(Boolean).join(' '),
      'aria-pressed': String(!!selected),
      on: { click: () => { tapFx(); onToggle && onToggle(); } },
    }, dot, h('span.player-chip__name', { text: player.name }), extra);
  }
  const el = h('div', { class: ['player-chip', !onRemove && 'player-chip--static', teamCls].filter(Boolean).join(' ') },
    dot, h('span.player-chip__name', { text: player.name }), extra);
  if (onRemove) {
    el.appendChild(h('button.player-chip__remove', {
      type: 'button', 'aria-label': t('players.removeAria', { name: player.name }),
      on: { click: () => { tapFx(); onRemove(); } },
    }, icon('close')));
  }
  return el;
}

export function scoreBadge(label, value, variant = '') {
  const v = h('span.score-badge__value', { text: value });
  const el = h('div', { class: ['score-badge', variant && 'score-badge--' + variant].filter(Boolean).join(' ') },
    label != null && label !== '' && h('span.score-badge__label', { text: label }), v);
  el.set = (nv) => {
    if (String(nv) === v.textContent) return;
    v.textContent = nv;
    el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
  };
  return el;
}

export function timerRing() {
  const el = h('div.timer-ring', { role: 'timer', 'aria-live': 'off', 'aria-label': t('timer.aria') });
  el.innerHTML = `<svg class="timer-ring__svg" viewBox="0 0 96 96" aria-hidden="true">
    <circle class="timer-ring__bg" cx="48" cy="48" r="38"></circle>
    <circle class="timer-ring__track" cx="48" cy="48" r="38"></circle>
    <circle class="timer-ring__progress" cx="48" cy="48" r="38" pathLength="100" stroke-dasharray="100" stroke-dashoffset="0"></circle>
  </svg><span class="timer-ring__value"></span>`;
  const prog = el.querySelector('.timer-ring__progress');
  const val = el.querySelector('.timer-ring__value');
  el.update = (remainingMs, totalMs) => {
    const s = Math.ceil(remainingMs / 1000);
    val.textContent = s;
    prog.setAttribute('stroke-dashoffset', String(100 - Math.max(0, remainingMs / totalMs) * 100));
    el.classList.toggle('is-urgent', s <= 10 && remainingMs > 0);
  };
  el.setPaused = (p) => el.classList.toggle('is-paused', p);
  return el;
}

/* ---------------- Toast ---------------- */
export function toast(text, variant = 'info') {
  const region = document.getElementById('toast-portal');
  const iconName = variant === 'success' ? 'check' : variant === 'danger' ? 'close' : 'info';
  const el = h('div', { class: `toast toast--${variant}`, role: 'status' }, icon(iconName, 'toast__icon'), h('span.toast__text', { text }));
  region.appendChild(el);
  while (region.children.length > 2) region.firstChild.remove();
  setTimeout(() => {
    el.classList.add('is-exiting');
    setTimeout(() => el.remove(), 160);
  }, 2600);
}

/* ---------------- Focus trap helpers ---------------- */
const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';
function trap(container, onEscape) {
  const prev = document.activeElement;
  const keydown = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); onEscape(); return; }
    if (e.key !== 'Tab') return;
    const f = [...container.querySelectorAll(FOCUSABLE)];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', keydown);
  setTimeout(() => { const f = container.querySelector(FOCUSABLE); f && f.focus({ preventScroll: true }); }, 30);
  return () => {
    document.removeEventListener('keydown', keydown);
    if (prev && prev.focus && document.contains(prev)) prev.focus({ preventScroll: true });
  };
}

/* ---------------- Modal ---------------- */
/** Generic modal. Returns { close }. build(close) returns array of nodes for .modal */
export function openModal(build, { cls = '', onEscape } = {}) {
  const portal = document.getElementById('modal-portal');
  const id = 'm-' + Math.random().toString(36).slice(2, 7);
  const modal = h('div', { class: 'modal ' + cls, role: 'alertdialog', 'aria-modal': 'true', 'aria-labelledby': id + '-t' });
  const backdrop = h('div.modal-backdrop', modal);
  let release;
  const close = () => { release && release(); backdrop.remove(); };
  append(modal, build(close, id));
  portal.appendChild(backdrop);
  release = trap(modal, () => (onEscape ? onEscape(close) : close()));
  return { close, el: backdrop };
}

/** Confirm modal → Promise<boolean> */
export function confirmModal({ title, desc, cancel, confirm, danger = true }) {
  return new Promise(resolve => {
    openModal((close, id) => [
      h('h2.modal__title', { id: id + '-t', text: title }),
      desc && h('p.modal__desc', { text: desc }),
      h('div.modal__actions',
        btn(cancel, { variant: 'secondary', onClick: () => { close(); resolve(false); } }),
        btn(confirm, { variant: danger ? 'danger' : 'primary', onClick: () => { close(); resolve(true); } })),
    ], { onEscape: (close) => { close(); resolve(false); } });
  });
}

/* ---------------- Bottom sheet ---------------- */
export function openSheet({ title, body, footer }) {
  const portal = document.getElementById('sheet-portal');
  const id = 's-' + Math.random().toString(36).slice(2, 7);
  let release;
  const close = () => { release && release(); backdrop.remove(); };
  const sheet = h('section.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': id },
    h('div.sheet__handle', { 'aria-hidden': 'true' }),
    h('header.sheet__header', h('h2.sheet__title', { id, text: title }), iconBtn('close', t('nav.close'), () => close())),
    h('div.sheet__body', body),
    h('footer.sheet__footer', typeof footer === 'function' ? footer(close) : footer));
  const backdrop = h('div.sheet-backdrop', { on: { click: (e) => { if (e.target === backdrop) close(); } } }, sheet);
  portal.appendChild(backdrop);
  release = trap(sheet, close);
  return { close };
}
