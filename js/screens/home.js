// Ekipa — S01 Splash, S02 Home
import { t, pick } from '../copy.js';
import { h, svgUse, iconBtn, tapFx } from '../ui/components.js';
import { show } from '../router.js';
import { state } from '../state.js';
import { releaseWakeLock } from '../wakelock.js';
import { openPlayers } from './players.js';
import { openSettings } from './settings.js';
import { openSetup } from './setup.js';
import { totalWords } from '../data-loader.js';
import { langToggle } from '../language.js';

export const GAMES = ['tabu', 'impostor', 'tajniacy', 'czolko'];

export function splash() {
  const el = h('div.splash', { role: 'status', 'aria-label': t('app.name') },
    svgUse('brand-logo', { cls: 'splash__logo', viewBox: '0 0 240 84' }),
    h('p.splash__line', { text: pick('loading') }),
    h('div.splash__bar', { 'aria-hidden': 'true' }, h('i')));
  document.body.appendChild(el);
  return {
    leave() {
      el.classList.add('is-leaving');
      setTimeout(() => el.remove(), 210);
    },
  };
}

export function goHome() {
  releaseWakeLock();
  const count = state.players.length;
  const tiles = GAMES.map(g => h('button.game-tile', {
    type: 'button', 'data-game': g,
    on: { click: () => { tapFx(); openSetup(g); } },
  },
  svgUse('tile-bg-' + g, { cls: 'game-tile__bg', viewBox: '0 0 360 160' }),
  h('div.game-tile__content',
    h('span.game-tile__badge', { text: t(`home.${g}.badge`) }),
    h('h2.game-tile__title', { text: t(`home.${g}.title`) }),
    h('p.game-tile__tagline', { text: t(`home.${g}.tagline`) })),
  h('div.game-tile__mascot', { 'aria-hidden': 'true' }, svgUse('mascot-' + g, { viewBox: '0 0 120 120' }))));

  tiles.forEach(tile => tile.querySelector('.game-tile__bg').setAttribute('preserveAspectRatio', 'xMidYMid slice'));

  const el = h('div.screen',
    h('header.topbar.home-bar',
      svgUse('brand-logo', { cls: 'home-bar__logo', viewBox: '0 0 240 84' }),
      h('div.home-bar__actions',
        langToggle(goHome),
        iconBtn('players', t('nav.players'), () => openPlayers(goHome), { badge: count > 0 ? String(count) : null }),
        iconBtn('settings', t('nav.settings'), () => openSettings(goHome)))),
    h('h1.home-heading', { text: t('home.heading') }),
    h('div.tile-stack', tiles),
    h('p.home-foot', { text: t('app.versionFooter', { n: totalWords() }) }));
  show({ el, game: null, onBack: null });
}
