// Ekipa — Impostor: state machine + S13 handoff, S14 reveal, S15 discuss, S16 vote, S17 verdict
import { t } from '../copy.js';
import { h, btn, iconBtn, timerRing, toast, svgUse, chip, icon, scoreBadge, put } from '../ui/components.js';
import { show } from '../router.js';
import { createTimer } from '../ui/timer.js';
import { createPile, shuffle } from '../data-loader.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { acquireWakeLock } from '../wakelock.js';
import { openPause } from '../screens/pause.js';
import { showFinal } from '../screens/results.js';

// Session points survive "Rewanż!" while the same group keeps playing
let session = { key: '', scores: {} };

export function startImpostor(cfg) {
  const players = cfg.players;
  const key = players.map(p => p.id).sort().join(',');
  if (session.key !== key) session = { key, scores: Object.fromEntries(players.map(p => [p.id, 0])) };
  const pile = createPile('impostor', { category: cfg.category, onReshuffle: () => toast(t('toast.deckReshuffled'), 'info') });
  const secret = pile.draw();
  const impostorIds = shuffle(players.map(p => p.id)).slice(0, cfg.impostorCount);
  const S = { cfg, players, secret, impostorIds, revealIndex: 0 };
  acquireWakeLock();
  handoff(S);
}

const topRow = (S) => h('div.handoff-top',
  h('span.progress-pill', { text: t('impostor.playerProgress', { current: S.revealIndex + 1, total: S.players.length }) }),
  iconBtn('pause', t('nav.pause'), openPause));

/* S13 */
function handoff(S) {
  const p = S.players[S.revealIndex];
  const el = h('section.handoff', { 'aria-label': t('nav.passPhone') },
    topRow(S),
    h('span.handoff__eyebrow', { text: t('impostor.handoffEyebrow') }),
    svgUse('spot-handoff', { cls: 'handoff__art', viewBox: '0 0 180 150' }),
    h('h1.handoff__target', { text: p.name }),
    h('p.handoff__sub', { text: t('impostor.handoffSub') }),
    h('div.handoff__cta', btn(t('impostor.handoffCta', { name: p.name }), { size: 'lg', iconName: 'eye', onClick: () => reveal(S) })));
  show({ el, game: 'impostor', gameplay: true });
}

/* S14 */
function reveal(S) {
  const p = S.players[S.revealIndex];
  const isImp = S.impostorIds.includes(p.id);
  const last = S.revealIndex === S.players.length - 1;
  let holdTimer = 0;
  let peeked = false;

  const veil = h('div.word-card__veil',
    icon('eye'),
    h('span.word-card__veil-title', { text: t('impostor.veilTitle') }),
    h('span.word-card__veil-hint', { text: t('impostor.veilHint') }));
  const content = h('div.word-card__inner');
  const card = h('article.word-card.word-card--secret', { 'aria-live': 'polite', tabindex: '0', role: 'button', 'aria-label': t('impostor.veilTitle') }, content, veil);

  const next = btn(last ? t('impostor.startDiscussCta') : t('impostor.nextPlayerCta'), {
    size: 'lg', iconName: last ? 'play' : 'pass', disabled: true,
    onClick: () => { hide(); if (last) discuss(S); else { S.revealIndex++; handoff(S); } },
  });

  function mount() {
    if (isImp) {
      card.classList.add('is-impostor');
      put(content, 
        h('span.word-card__category', { text: t('impostor.yourRole') }),
        h('h2.word-card__word', { text: t('impostor.impostorBadge') }),
        h('p.word-card__sub', { text: S.cfg.hint ? t('impostor.impostorHintOn', { category: S.secret.categoryName }) : t('impostor.impostorHintOff') }));
    } else {
      put(content, 
        h('span.word-card__category', { text: S.secret.categoryName }),
        h('h2.word-card__word', { text: S.secret.word }),
        h('p.word-card__sub', { text: t('impostor.crewSub') }));
    }
    card.classList.add('is-revealed');
  }
  function hide() {
    clearTimeout(holdTimer);
    put(content);
    card.classList.remove('is-revealed', 'is-impostor');
  }
  function down(e) {
    e.preventDefault();
    try { card.setPointerCapture(e.pointerId); } catch (_) { /* */ }
    mount(); play('reveal'); vibrate('reveal');
    holdTimer = setTimeout(() => { peeked = true; next.disabled = false; }, 400);
  }
  card.addEventListener('pointerdown', down);
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => card.addEventListener(ev, hide));
  card.addEventListener('contextmenu', e => e.preventDefault());
  card.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); mount(); holdTimer = setTimeout(() => { peeked = true; next.disabled = false; }, 400); } });
  card.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') hide(); });

  const el = h('div.screen.screen--fixed',
    h('div.hud', h('span.progress-pill', { text: t('impostor.playerProgress', { current: S.revealIndex + 1, total: S.players.length }) }), iconBtn('pause', t('nav.pause'), openPause)),
    h('h1.h-xl', { text: t('impostor.roleHeading', { name: p.name }) }),
    h('div.card-stage', card),
    h('div.bottombar', next));
  void peeked;
  show({ el, game: 'impostor', gameplay: true, onHide: hide, pause: hide, onLeave: hide });
}

/* S15 */
function discuss(S) {
  const ring = timerRing();
  const starter = S.players[Math.floor(Math.random() * S.players.length)];
  const cta = btn(t('impostor.goVoteCta'), { size: 'lg', iconName: 'check', onClick: () => vote(S) });
  const timer = createTimer({
    seconds: S.cfg.discussSeconds, ring,
    onEnd: () => {
      play('timeup'); vibrate('timeup');
      cta.querySelector('.btn__label').textContent = t('impostor.timeUpVoteCta');
      cta.classList.add('anim-shake');
    },
  });
  const el = h('div.screen.screen--fixed',
    h('div.hud',
      h('span.progress-pill', { text: S.cfg.hint ? t('impostor.categoryPill', { category: S.secret.categoryName }) : t('impostor.discussHeaderNoHint') }),
      iconBtn('pause', t('nav.pause'), openPause)),
    h('div.discuss-stage',
      ring,
      scoreBadge(null, t('impostor.discussStarter', { name: starter.name }), 'accent'),
      h('p.panel', { text: t('impostor.discussTip') })),
    h('div.bottombar', cta));
  show({
    el, game: 'impostor', gameplay: true, timed: true,
    pause: () => timer.pause(), resume: () => timer.resume(), onLeave: () => timer.stop(),
  });
  play('start'); vibrate('start');
  timer.start();
}

/* S16 */
function vote(S) {
  let selected = null;
  const grid = h('div.vote-grid');
  const go = btn(t('impostor.voteCta'), { variant: 'danger', size: 'lg', iconName: 'close', disabled: true, onClick: () => { play('reveal'); verdict(S, selected); } });
  const render = () => put(grid, ...S.players.map(p => chip(p, {
    selectable: true, selected: selected === p.id,
    onToggle: () => { selected = p.id; go.disabled = false; render(); },
  })));
  render();
  const el = h('div.screen',
    h('div.hud', h('span.progress-pill', { text: t('impostor.voteHeader') }), iconBtn('pause', t('nav.pause'), openPause)),
    h('div.screen__body',
      h('h1.h-2xl', { text: t('impostor.voteTitle') }),
      h('p.muted', { text: t('impostor.voteSub') }),
      grid),
    h('div.bottombar', go));
  show({ el, game: 'impostor', gameplay: true });
}

/* S17 */
function verdict(S, votedId) {
  const voted = S.players.find(p => p.id === votedId);
  const caught = S.impostorIds.includes(votedId);
  const impNames = S.players.filter(p => S.impostorIds.includes(p.id)).map(p => p.name).join(', ');
  const bar = h('div.bottombar');
  let finished = false;

  const finish = (impostorWon) => {
    if (finished) return;
    finished = true;
    S.players.forEach(p => {
      const isImp = S.impostorIds.includes(p.id);
      if (impostorWon && isImp) session.scores[p.id] += 2;
      if (!impostorWon && !isImp) session.scores[p.id] += 1;
    });
    if (impostorWon) { play('buzzer'); vibrate('buzzer'); } else { play('correct'); vibrate('correct'); }
    put(bar, btn(t('impostor.seeResultsBtn'), {
      size: 'lg', iconName: 'trophy',
      onClick: () => showFinal({
        game: 'impostor',
        rows: S.players.map(p => ({ name: p.name, score: session.scores[p.id] })),
        outcome: impostorWon ? 'lose' : 'win',
        loseKey: 'results.lose.1',
        winnerName: impostorWon ? `${t('impostor.impostorWin')}: ${impNames}` : t('impostor.crewWin'),
        onRematch: () => startImpostor(S.cfg),
      }),
    }));
  };

  let card;
  if (caught) {
    const wordSlot = h('div');
    const reveal = btn(t('impostor.showWordBtn'), { variant: 'paper', iconName: 'eye', onClick: () => put(wordSlot, h('div.verdict__word', { text: S.secret.word })) });
    wordSlot.appendChild(reveal);
    const choice = h('div.stack',
      btn(t('impostor.impostorGuessedBtn'), { variant: 'danger', onClick: () => { choice.remove(); finish(true); } }),
      btn(t('impostor.impostorMissedBtn'), { variant: 'success', onClick: () => { choice.remove(); finish(false); } }));
    card = h('section.verdict',
      h('span.verdict__badge', { text: t('impostor.caughtBadge'), style: { background: 'var(--semantic-success)' } }),
      svgUse('mascot-impostor', { cls: 'verdict__mascot', viewBox: '0 0 120 120' }),
      h('h1.h-2xl', { text: t('impostor.caughtTitle', { name: voted.name }) }),
      h('div.last-guess', h('p', { text: t('impostor.lastGuessPrompt') }), wordSlot, choice));
  } else {
    card = h('section.verdict',
      h('span.verdict__badge', { text: t('impostor.missedBadge'), style: { background: 'var(--semantic-danger)' } }),
      h('h1.h-2xl', { text: t('impostor.missedTitle', { name: voted.name }) }),
      h('p.muted', { text: t('impostor.trueImpostor', { names: impNames }) }),
      h('div.verdict__word', { text: t('impostor.wordWas', { word: S.secret.word }) }));
  }
  const el = h('div.screen', h('div.screen__body.verdict-body', card), bar);
  show({ el, game: 'impostor', gameplay: true });
  if (!caught) finish(true);
}
