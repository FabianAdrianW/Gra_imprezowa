// Ekipa — Tabu: state machine + S10 handoff, S11 play, S12 review
import { t } from '../copy.js';
import { h, btn, iconBtn, scoreBadge, timerRing, toast, svgUse, setBtnLabel, put } from '../ui/components.js';
import { show } from '../router.js';
import { createTimer } from '../ui/timer.js';
import { createPile } from '../data-loader.js';
import { playerById } from '../state.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { acquireWakeLock } from '../wakelock.js';
import { openPause } from '../screens/pause.js';
import { wordList, showFinal } from '../screens/results.js';

const POINTS = (status, penalty) => status === 'correct' ? 1 : status === 'tabu' ? (penalty ? -1 : 0) : 0;

export function startTabu(cfg) {
  const S = {
    cfg,
    round: 1,
    active: 'red',
    scores: { red: 0, blue: 0 },
    idx: { red: 0, blue: 0 },
    pile: createPile('tabu', { category: cfg.category, onReshuffle: () => toast(t('toast.deckReshuffled'), 'info') }),
  };
  handoff(S);
}

function describer(S) {
  if (!S.cfg.teams) return t('team.' + S.active);
  const ids = S.cfg.teams[S.active];
  return playerById(ids[S.idx[S.active] % ids.length])?.name || t('team.' + S.active);
}

function teamScores(S) {
  return [scoreBadge(t('team.red'), S.scores.red, 'red'), scoreBadge(t('team.blue'), S.scores.blue, 'blue')];
}

/* S10 */
function handoff(S) {
  const el = h('section.handoff', { 'aria-label': t('nav.passPhone') },
    h('div.handoff-top',
      h('span.progress-pill', { text: t('tabu.roundPill', { current: S.round, total: S.cfg.rounds }) }),
      iconBtn('pause', t('nav.pause'), openPause)),
    h(`span.score-badge.score-badge--${S.active}.handoff__team`, h('span.score-badge__label', { text: t('team.' + S.active) })),
    svgUse('spot-handoff', { cls: 'handoff__art', viewBox: '0 0 180 150' }),
    h('h1.handoff__target', { text: describer(S) }),
    h('p.handoff__sub', { text: t('tabu.handoffSub') }),
    h('div.handoff__scores', teamScores(S)),
    h('div.handoff__cta', btn(t('tabu.handoffCta'), { size: 'lg', iconName: 'play', onClick: () => playTurn(S) })));
  show({ el, game: 'tabu', gameplay: true });
}

/* S11 */
function playTurn(S) {
  acquireWakeLock();
  play('start'); vibrate('start');
  let passesLeft = S.cfg.passes;
  const log = [];
  let card = null;
  let busy = false;

  const ring = timerRing();
  const delta = scoreBadge(null, '+0', 'accent');
  const cardEl = h('article.word-card.word-card--tabu', { 'aria-live': 'polite' });
  const btnOk = btn(t('tabu.btnCorrect'), { variant: 'success', size: 'lg', iconName: 'check', onClick: () => act('correct') });
  const btnTabu = btn(S.cfg.penalty ? t('tabu.btnTabuPenalty') : t('tabu.btnTabuZero'), { variant: 'danger', iconName: 'close', onClick: () => act('tabu') });
  const btnPass = btn(t('tabu.btnPass', { count: passesLeft }), { variant: 'secondary', iconName: 'pass', onClick: () => act('pass'), disabled: passesLeft === 0 });

  [btnOk, btnTabu, btnPass].forEach(b => setBtnLabel(b, b.querySelector('.btn__label').textContent));

  function draw() {
    card = S.pile.draw();
    cardEl.classList.remove('is-correct', 'is-skipped', 'is-buzzed');
    put(cardEl, h('div.word-card__inner.anim-card-in',
      h('div.word-card__head',
        h('span.word-card__category', { text: card.categoryName }),
        h('h2.word-card__word', { text: card.word })),
      h('span.forbidden-label', { text: t('tabu.dontSay') }),
      h('ul.word-card__forbidden', card.forbidden.map(w => h('li', { text: w })))));
  }

  function updateDelta() {
    const sum = log.reduce((a, x) => a + POINTS(x.status, S.cfg.penalty), 0);
    delta.set((sum >= 0 ? '+' : '') + sum);
  }

  function act(status) {
    if (busy || !timer.running) return;
    if (status === 'pass' && passesLeft <= 0) return;
    busy = true;
    log.push({ word: card.word, status });
    if (status === 'correct') { play('correct'); vibrate('correct'); cardEl.classList.add('is-correct'); }
    if (status === 'tabu') { play('buzzer'); vibrate('buzzer'); cardEl.classList.add('is-buzzed'); }
    if (status === 'pass') {
      play('skip'); vibrate('skip'); cardEl.classList.add('is-skipped');
      passesLeft--;
      setBtnLabel(btnPass, passesLeft > 0 ? t('tabu.btnPass', { count: passesLeft }) : t('tabu.passesOut'));
      btnPass.disabled = passesLeft === 0;
    }
    updateDelta();
    setTimeout(() => { busy = false; if (timer.running) draw(); }, status === 'tabu' ? 240 : 160);
  }

  const timer = createTimer({
    seconds: S.cfg.turnSeconds, ring,
    onEnd: () => { play('timeup'); vibrate('timeup'); review(S, log); },
  });

  const el = h('div.screen.screen--fixed',
    h('div.hud',
      h('div.hud__side', iconBtn('pause', t('nav.pause'), openPause)),
      ring,
      h('div.hud__side.hud__side--right', delta)),
    h('div.card-stage', cardEl),
    h('div.action-deck', btnOk, btnTabu, btnPass));

  draw();
  show({
    el, game: 'tabu', gameplay: true, timed: true,
    pause: () => timer.pause(),
    resume: () => timer.resume(),
    onLeave: () => timer.stop(),
  });
  timer.start();
}

/* S12 */
function review(S, log) {
  const badge = scoreBadge(null, '');
  badge.classList.add('review-score');
  const recalc = () => {
    const sum = log.reduce((a, x) => a + POINTS(x.status, S.cfg.penalty), 0);
    badge.set(`${sum >= 0 ? '+' : ''}${sum} ${t('results.pointsSuffix')}`);
    return sum;
  };
  recalc();
  const body = log.length
    ? wordList(log, { cycle: ['correct', 'pass', 'tabu'], onChange: recalc })
    : h('div.empty-state',
      svgUse('spot-empty-turn', { cls: 'empty-state__art', viewBox: '0 0 160 140' }),
      h('p.empty-state__desc', { text: t('tabu.reviewEmpty') }));

  const el = h('div.screen',
    h('div.stack', { style: { paddingTop: 'calc(var(--safe-top) + 16px)' } },
      h('h1.h-2xl', { text: t('tabu.reviewTitle') }),
      h('div.row', h(`span.score-badge.score-badge--${S.active}`, h('span.score-badge__label', { text: describer(S) })), badge)),
    h('div.screen__body', { style: { marginTop: '16px' } }, body),
    h('div.bottombar', btn(t('tabu.reviewCta'), { size: 'lg', iconName: 'check', onClick: () => commit(S, recalc()) })));
  show({ el, game: 'tabu', gameplay: true });
}

function commit(S, sum) {
  S.scores[S.active] += sum;
  S.idx[S.active]++;
  if (S.active === 'red') S.active = 'blue';
  else { S.active = 'red'; S.round++; }
  if (S.round > S.cfg.rounds) {
    const { red, blue } = S.scores;
    showFinal({
      game: 'tabu',
      rows: [{ name: t('team.red'), score: red }, { name: t('team.blue'), score: blue }],
      outcome: red === blue ? 'draw' : 'win',
      onRematch: () => startTabu(S.cfg),
    });
    return;
  }
  handoff(S);
}
