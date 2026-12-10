// Ekipa — screen router: single mounted screen, History back-guard, auto-pause
// A screen is { el, game?, gameplay?, timed?, onBack?, pause?, resume?, onHide?, onLeave?, anim? }
let current = null;
let pauseOpener = null;
let pauseOpen = false;

export const getCurrent = () => current;
export function setPauseOpener(fn) { pauseOpener = fn; }
export function setPauseOpen(v) { pauseOpen = v; }
export const isPauseOpen = () => pauseOpen;

export function show(screen, { anim = screen.gameplay ? 'fade' : 'in' } = {}) {
  const app = document.getElementById('app');
  if (current && current.onLeave) { try { current.onLeave(); } catch (e) { console.error(e); } }
  current = screen;
  if ('game' in screen) {
    if (screen.game) document.body.dataset.game = screen.game;
    else delete document.body.dataset.game;
  }
  const main = document.createElement('main');
  main.appendChild(screen.el);
  if (anim === 'in') screen.el.classList.add('anim-screen-in');
  else if (anim === 'fade') screen.el.classList.add('anim-fade-in');
  app.replaceChildren(main);
  window.scrollTo(0, 0);
  // Close stray sheets when screens change
  document.getElementById('sheet-portal').replaceChildren();
  const h1 = screen.el.querySelector('h1');
  if (h1 && !screen.gameplay) { h1.setAttribute('tabindex', '-1'); }
  return screen;
}

function openTopmostClose() {
  const modal = document.querySelector('#modal-portal .modal-backdrop:last-child');
  const sheet = document.querySelector('#sheet-portal .sheet-backdrop:last-child');
  if (sheet) { sheet.querySelector('.sheet__header .icon-btn')?.click(); return true; }
  if (modal && !pauseOpen) {
    const cancel = modal.querySelector('.modal__actions .btn--secondary');
    if (cancel) { cancel.click(); return true; }
  }
  return !!modal;
}

export function initRouter() {
  history.replaceState({ ekipa: 'root' }, '');
  history.pushState({ ekipa: 'trap' }, '');
  window.addEventListener('popstate', () => {
    history.pushState({ ekipa: 'trap' }, '');
    if (openTopmostClose()) return;
    if (!current) return;
    if (current.gameplay) { if (!pauseOpen && pauseOpener) pauseOpener(); return; }
    if (current.onBack) current.onBack();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || !current) return;
    if (current.onHide) current.onHide();
    if (current.gameplay && current.timed && !pauseOpen && pauseOpener) pauseOpener();
  });

  window.addEventListener('beforeunload', (e) => {
    if (current && current.gameplay) { e.preventDefault(); e.returnValue = ''; }
  });
}
