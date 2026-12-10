// Ekipa — Tajniacy: state machine + S18 key, S19 board, S20 team switch
import { t } from '../copy.js';
import { h, btn, iconBtn, toast, svgUse, put } from '../ui/components.js';
import { show } from '../router.js';
import { createTimer } from '../ui/timer.js';
import { createPile, shuffle } from '../data-loader.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { acquireWakeLock } from '../wakelock.js';
import { openPause } from '../screens/pause.js';
import { showFinal } from '../screens/results.js';

const other = team => (team === 'red' ? 'blue' : 'red');
const TURN_SECONDS = 90;

export function startTajniacy(cfg) {
  const pile = createPile('tajniacy', { onReshuffle: () => toast(t('toast.deckReshuffled'), 'info') });
  const words = pile.drawMany(25).map(x => x.word);
  const starter = cfg.starter;
  const roles = shuffle([
    ...Array(9).fill(starter), ...Array(8).fill(other(starter)),
    ...Array(7).fill('neutral'), 'assassin',
  ]);
  const S = {
    cfg,
    active: starter,
    cards: words.map((word, i) => ({ word, role: roles[i], revealed: false })),
    remaining: { [starter]: 9, [other(starter)]: 8 },
    selected: -1,
    timer: null,
    over: false,
  };
  acquireWakeLock();
  board(S);
  newTurnTimer(S);
}

function newTurnTimer(S) {
  if (S.timer) S.timer.stop();
  S.timer = null;
  if (!S.cfg.timer) return;
  S.timer = createTimer({
    seconds: TURN_SECONDS,
    onTick: (rem, total) => { if (S.strip) S.strip.style.transform = `scaleX(${rem / total})`; },
    onEnd: () => { play('timeup'); vibrate('timeup'); toast(t('tajniacy.timeUp'), 'warning'); switchTeam(S); },
  });
  S.timer.start();
}

/* S19 */
function board(S) {
  const banner = h(`div.team-banner.team-banner--${S.active}.is-active-turn`, { role: 'status' },
    h('span.team-banner__title', { text: t('tajniacy.turnBanner', { team: t('team.' + S.active) }) }),
    h('span.team-banner__stat', { text: `${S.remaining.red} : ${S.remaining.blue}`, 'aria-label': `${t('team.red')} ${S.remaining.red}, ${t('team.blue')} ${S.remaining.blue}` }));
  const grid = h('div.board', { role: 'grid' });
  const actions = h('div.tj-actions');

  function renderActions() {
    if (S.selected >= 0) {
      put(actions, 
        iconBtn('close', t('tajniacy.cancelAria'), () => { S.selected = -1; render(); }),
        btn(t('tajniacy.confirmRevealBtn', { word: S.cards[S.selected].word.toUpperCase() }), { iconName: 'check', onClick: () => revealCard(S, S.selected) }));
    } else {
      put(actions, btn(t('tajniacy.endTurnBtn'), { variant: 'secondary', iconName: 'pass', onClick: () => switchTeam(S) }));
    }
  }
  function render() {
    put(grid, ...S.cards.map((c, i) => {
      const b = h('button.codename-card', {
        type: 'button',
        class: [c.revealed && 'is-revealed role-' + c.role, S.selected === i && 'is-selected', S.justRevealed === i && 'just-revealed'].filter(Boolean).join(' '),
        'aria-pressed': String(S.selected === i),
        'data-len': c.word.length > 9 ? 'l' : c.word.length > 7 ? 'm' : null,
        disabled: c.revealed,
        on: { click: () => {
          if (c.revealed || S.over) return;
          play('tap'); vibrate('tap');
          if (S.selected === i) revealCard(S, i);
          else { S.selected = i; render(); }
        } },
      }, h('span', { text: c.word }));
      if (c.revealed) b.prepend(svgUse('card-tajniacy-' + c.role, { viewBox: '0 0 100 100' }));
      return b;
    }));
    renderActions();
  }
  S.rerender = () => { render(); S.justRevealed = -1; };
  S.updateBanner = () => {
    const stat = banner.querySelector('.team-banner__stat');
    stat.textContent = `${S.remaining.red} : ${S.remaining.blue}`;
    stat.setAttribute('aria-label', `${t('team.red')} ${S.remaining.red}, ${t('team.blue')} ${S.remaining.blue}`);
  };
  render();

  const strip = S.cfg.timer ? h('div.turn-strip', { 'aria-hidden': 'true' }, h('i')) : null;
  S.strip = strip ? strip.firstChild : null;

  const el = h('div.screen.screen--fixed',
    h('div.tj-bar', iconBtn('pause', t('nav.pause'), openPause), banner, iconBtn('eye', t('tajniacy.keyAria'), () => keyView(S))),
    strip,
    grid,
    actions);
  show({
    el, game: 'tajniacy', gameplay: true, timed: !!S.cfg.timer,
    pause: () => S.timer && S.timer.pause(),
    resume: () => S.timer && S.timer.resume(),
    onExit: () => S.timer && S.timer.stop(),
  }, { anim: S.shown ? 'none' : 'in' });
  S.shown = true;
}

function revealCard(S, i) {
  const c = S.cards[i];
  if (c.revealed || S.over) return;
  c.revealed = true;
  S.selected = -1;
  S.justRevealed = i;
  const me = S.active;
  if (c.role === 'assassin') {
    play('gameover'); vibrate('assassin');
    return end(S, other(me), true);
  }
  if (c.role === me) {
    play('correct'); vibrate('correct');
    S.remaining[me]--;
    if (S.remaining[me] === 0) return end(S, me);
    S.rerender(); S.updateBanner();
    return;
  }
  if (c.role === 'neutral') { play('skip'); vibrate('skip'); }
  else {
    play('buzzer'); vibrate('buzzer');
    S.remaining[c.role]--;
    if (S.remaining[c.role] === 0) return end(S, c.role);
  }
  switchTeam(S);
}

/* S20 */
function switchTeam(S) {
  if (S.over) return;
  S.active = other(S.active);
  S.selected = -1;
  board(S);
  newTurnTimer(S);
  if (S.timer) S.timer.pause();
  const banner = h(`div.team-banner.team-banner--${S.active}`, h('span.team-banner__title', { text: t('tajniacy.switchTitle', { team: t('team.' + S.active) }) }));
  const overlay = h('div.interstitial', { role: 'status' }, banner, h('p', { text: t('tajniacy.switchSub') }));
  let gone = false;
  const dismiss = () => { if (gone) return; gone = true; overlay.remove(); if (S.timer) S.timer.resume(); };
  overlay.addEventListener('pointerdown', dismiss);
  document.getElementById('modal-portal').appendChild(overlay);
  setTimeout(dismiss, 1200);
}

/* S18 */
function keyView(S) {
  let holding = false;
  const slot = h('div.key-view');
  const shield = () => put(slot, 
    h('div.handoff', { style: { minHeight: 'auto', padding: '0' } },
      h('span.handoff__eyebrow', { text: t('tajniacy.keyEyebrow') }),
      svgUse('card-tajniacy-back', { cls: 'handoff__art', viewBox: '0 0 100 100' }),
      h('h1.handoff__target', { text: t('tajniacy.keyTitle') }),
      h('p.handoff__sub', { text: t('tajniacy.keySub') })));
  const keycard = () => put(slot, 
    h('div.keycard', S.cards.map(c => h('i', { class: `k-${c.role}${c.revealed ? ' is-done' : ''}` }))),
    h('div.legend',
      h('span.score-badge.score-badge--red', h('span.score-badge__label', { text: `${t('team.red')}: ${S.remaining.red}` })),
      h('span.score-badge.score-badge--blue', h('span.score-badge__label', { text: `${t('team.blue')}: ${S.remaining.blue}` })),
      h('span.score-badge', h('span.score-badge__label', { text: t('tajniacy.legendAssassin') }))));
  shield();

  const hold = btn(t('tajniacy.keyHoldBtn'), { variant: 'paper', size: 'lg', iconName: 'eye', cls: 'hold-btn' });
  const on = (e) => { e.preventDefault(); try { hold.setPointerCapture(e.pointerId); } catch (_) { /* */ } holding = true; keycard(); play('reveal'); vibrate('reveal'); };
  const off = () => { if (!holding) return; holding = false; shield(); };
  hold.addEventListener('pointerdown', on);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => hold.addEventListener(ev, off));
  hold.addEventListener('contextmenu', e => e.preventDefault());

  const el = h('div.screen',
    h('div.hud', iconBtn('pause', t('nav.pause'), openPause), h('span.progress-pill', { text: t('tajniacy.keyAria') }), h('span.topbar__spacer')),
    h('div.screen__body', { style: { justifyContent: 'center' } }, slot),
    h('div.bottombar.bottombar--stack', hold, btn(t('tajniacy.keyBackBtn'), { variant: 'secondary', iconName: 'back', onClick: () => board(S) })));
  show({
    el, game: 'tajniacy', gameplay: true, timed: !!S.cfg.timer,
    onHide: off, onLeave: off,
    pause: () => { off(); S.timer && S.timer.pause(); },
    resume: () => S.timer && S.timer.resume(),
    onExit: () => S.timer && S.timer.stop(),
  });
}

function end(S, winner, assassin = false) {
  S.over = true;
  if (S.timer) S.timer.stop();
  const found = { red: 0, blue: 0 };
  S.cards.forEach(c => { if (c.revealed && (c.role === 'red' || c.role === 'blue')) found[c.role]++; });
  showFinal({
    game: 'tajniacy',
    rows: [{ name: t('team.red'), score: found.red }, { name: t('team.blue'), score: found.blue }],
    outcome: assassin ? 'lose' : 'win',
    loseKey: 'results.lose.0',
    winnerName: t('tajniacy.wins', { team: t('team.' + winner) }),
    onRematch: () => startTajniacy({ ...S.cfg, starter: S.cfg.starterSetting === 'random' || !S.cfg.starterSetting ? (Math.random() < 0.5 ? 'red' : 'blue') : S.cfg.starter }),
  });
}
