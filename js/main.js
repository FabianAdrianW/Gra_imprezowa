// Ekipa — bootstrap: SW registration, SVG sprite injection, splash → home, deep links
import { t, applyDocumentLang } from './copy.js';
import { loadDecks } from './data-loader.js';
import { initRouter } from './router.js';
import { unlockAudio } from './audio.js';
import { h, btn, openModal } from './ui/components.js';
import { splash, goHome, GAMES } from './screens/home.js';
import { openSetup } from './screens/setup.js';
import './screens/pause.js';

const SPRITES = ['sprite-icons', 'brand', 'mascots', 'tiles', 'tajniacy-cards', 'spots', 'confetti'];

async function injectSprites() {
  const holder = document.getElementById('svg-sprites');
  const texts = await Promise.all(SPRITES.map(name =>
    fetch(`./assets/svg/${name}.svg`).then(r => (r.ok ? r.text() : '')).catch(() => '')));
  holder.innerHTML = texts.join('');
}

function deckError() {
  openModal((close, id) => [
    h('h2.modal__title', { id: id + '-t', text: t('error.deckLoadTitle') }),
    h('p.modal__desc', { text: t('error.deckLoadDesc') }),
    h('div.modal__actions', btn(t('error.reloadBtn'), { onClick: () => location.reload() })),
  ]);
}

async function boot() {
  const started = performance.now();
  applyDocumentLang();
  const sp = splash();
  unlockAudio();
  initRouter();
  let ok = true;
  const work = Promise.all([
    injectSprites(),
    document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve(),
    Promise.resolve().then(() => loadDecks()).catch(() => { ok = false; }),
  ]);
  await Promise.race([work, new Promise(r => setTimeout(r, 1500))]);
  const wait = Math.max(0, 700 - (performance.now() - started));
  await new Promise(r => setTimeout(r, wait));
  sp.leave();
  if (!ok) { deckError(); return; }
  const hash = location.hash.replace('#', '');
  if (GAMES.includes(hash)) { history.replaceState(history.state, '', location.pathname); openSetup(hash); }
  else goHome();
}

boot();

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
}
