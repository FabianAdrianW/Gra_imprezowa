// Ekipa — Czółko: state machine + S21 handoff, S22 countdown, S23 play, S24 flash, S25 summary
import { t } from '../copy.js';
import { h, btn, iconBtn, timerRing, toast, svgUse, scoreBadge, icon, put } from '../ui/components.js';
import { show } from '../router.js';
import { createTimer } from '../ui/timer.js';
import { createPile } from '../data-loader.js';
import { state, save } from '../state.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { acquireWakeLock } from '../wakelock.js';
import { needsPermission, hasPermission, requestPermission, startTilt } from '../sensors.js';
import { openPause } from '../screens/pause.js';
import { wordList, standingsStrip, showFinal } from '../screens/results.js';
import { CATEGORIES } from '../data-loader.js';

export function startCzolko(cfg) {
  let queue;
  if (cfg.mode === 'quick') queue = [{ id: 'q', name: t('czolko.you'), target: t('czolko.handoffQuickTarget') }];
  else if (state.players.length >= 2) queue = state.players.map(p => ({ id: p.id, name: p.name }));
  else queue = [1, 2].map(n => ({ id: 'g' + n, name: t('czolko.player', { n }) }));
  const S = {
    cfg,
    queue,
    index: 0,
    scores: Object.fromEntries(queue.map(p => [p.id, 0])),
    pile: createPile('czolko', { category: cfg.category, onReshuffle: () => toast(t('toast.deckReshuffled'), 'info') }),
    categoryName: cfg.category === 'all' ? t('setup.allCategories') : (CATEGORIES.czolko.find(c => c.id === cfg.category)?.name || ''),
  };
  handoff(S);
}

function useButtons() { return state.settings.czolkoButtons; }

async function enterLandscape() {
  try {
    if (document.documentElement.requestFullscreen && !document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch (e) { /* ignore */ }
  try { await screen.orientation.lock('landscape'); } catch (e) { /* iOS ignores */ }
}
function leaveLandscape() {
  try { screen.orientation.unlock(); } catch (e) { /* ignore */ }
  try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* ignore */ }
}

/* S21 */
function handoff(S) {
  const p = S.queue[S.index];
  const extra = h('div.handoff__extra');
  const renderExtra = () => {
    const parts = [];
    if (!useButtons() && needsPermission() && !hasPermission()) {
      parts.push(btn(t('czolko.sensorBtn'), { variant: 'paper', iconName: 'vibration', onClick: async () => {
        const ok = await requestPermission();
        if (!ok) { state.settings.czolkoButtons = true; save(); toast(t('czolko.sensorDeniedToast'), 'warning'); }
        renderExtra();
      } }));
    }
    put(extra, ...parts);
  };
  renderExtra();
  const ctas = [btn(t('czolko.handoffCta'), { size: 'lg', iconName: 'play', onClick: async () => {
    if (!useButtons() && needsPermission() && !hasPermission()) {
      const ok = await requestPermission();
      if (!ok) { state.settings.czolkoButtons = true; save(); toast(t('czolko.sensorDeniedToast'), 'warning'); }
    }
    acquireWakeLock();
    enterLandscape();
    countdown(S);
  } })];
  if (S.queue.length > 1) {
    ctas.push(btn(t('czolko.skipPlayerBtn'), { variant: 'ghost', onClick: () => {
      S.queue.splice(S.index, 1);
      if (S.index >= S.queue.length) return finalResults(S);
      handoff(S);
    } }));
  }
  const el = h('section.handoff', { 'aria-label': t('nav.passPhone') },
    h('div.handoff-top', h('span.progress-pill', { text: S.categoryName }), iconBtn('pause', t('nav.pause'), openPause)),
    h('span.handoff__eyebrow', { text: t('czolko.handoffEyebrow') }),
    svgUse('mascot-czolko', { cls: 'handoff__art', viewBox: '0 0 120 120' }),
    h('h1.handoff__target', { text: p.target || p.name }),
    h('p.handoff__sub', { text: t('czolko.handoffSub') }),
    extra,
    h('div.handoff__cta', ctas));
  show({ el, game: 'czolko', gameplay: true });
}

/* S22 */
function countdown(S) {
  const num = h('span.countdown__num.anim-countdown', { text: '3' });
  const el = h('div.landscape-game', h('div.countdown', num, h('span.countdown__hint', { text: t('czolko.countdownHint') })));
  let n = 3;
  let tm = 0;
  let paused = false;
  const step = () => {
    if (paused) return;
    if (n === 0) { playRound(S); return; }
    num.textContent = String(n);
    num.classList.remove('anim-countdown'); void num.offsetWidth; num.classList.add('anim-countdown');
    play('tick'); vibrate('tick');
    n--;
    tm = setTimeout(step, 900);
  };
  show({
    el, game: 'czolko', gameplay: true, timed: true,
    pause: () => { paused = true; clearTimeout(tm); },
    resume: () => { paused = false; step(); },
    onLeave: () => clearTimeout(tm),
    onExit: leaveLandscape,
  }, { anim: 'none' });
  step();
}

/* S23 + S24 */
function playRound(S) {
  play('start'); vibrate('start');
  const log = [];
  let word = null;
  let busy = false;
  let tilt = null;
  const ring = timerRing();
  const score = scoreBadge(null, '+0', 'accent');
  const card = h('article.word-card.word-card--forehead', { 'aria-live': 'polite' });
  const stage = h('div.fh-stage');
  const root = h('div.landscape-game',
    h('div.fh-top', iconBtn('pause', t('nav.pause'), openPause), ring, score),
    stage);

  const edge = (kind) => h(`button.edge-btn.edge-btn--${kind}`, {
    type: 'button', text: kind === 'ok' ? t('czolko.btnCorrect') : t('czolko.btnPass'),
    on: { click: () => act(kind === 'ok' ? 'correct' : 'pass') },
  });
  const layout = (buttons) => put(stage, ...(buttons ? [edge('pass'), card, edge('ok')] : [card]));
  layout(useButtons());

  function draw() {
    word = S.pile.draw();
    put(card, h('h2.word-card__word.anim-card-in', { text: word.word }));
  }

  function act(status) {
    if (busy || !timer.running) return;
    busy = true;
    log.push({ word: word.word, status });
    const ok = status === 'correct';
    if (ok) { play('correct'); vibrate('correct'); } else { play('skip'); vibrate('skip'); }
    score.set('+' + log.filter(x => x.status === 'correct').length);
    const flash = h(`div.flash.flash--${ok ? 'ok' : 'pass'}`, { role: 'status' }, icon(ok ? 'check' : 'pass'), h('span', { text: ok ? t('czolko.flashCorrect') : t('czolko.flashPass') }));
    root.appendChild(flash);
    setTimeout(() => { flash.remove(); busy = false; if (timer.running) draw(); }, 500);
  }

  const timer = createTimer({
    seconds: S.cfg.roundSeconds, ring,
    onEnd: () => {
      play('timeup'); vibrate('timeup');
      if (tilt) tilt.stop();
      leaveLandscape();
      summary(S, log);
    },
  });

  if (!useButtons()) {
    tilt = startTilt({ onCorrect: () => act('correct'), onPass: () => act('pass') });
    setTimeout(() => {
      if (tilt && !tilt.sawMotion() && timer.running) { toast(t('czolko.sensorMissing'), 'warning'); layout(true); }
    }, 1500);
  }

  draw();
  show({
    el: root, game: 'czolko', gameplay: true, timed: true,
    pause: () => { timer.pause(); tilt && tilt.suspend(true); },
    resume: () => { timer.resume(); tilt && tilt.suspend(false); },
    onLeave: () => { timer.stop(); tilt && tilt.stop(); },
    onExit: leaveLandscape,
  }, { anim: 'none' });
  timer.start();
}

/* S25 */
function summary(S, log) {
  const p = S.queue[S.index];
  const title = h('h1.h-2xl');
  const standSlot = h('div');
  const pts = () => log.filter(x => x.status === 'correct').length;
  const rows = () => S.queue.map(q => ({ name: q.name, score: S.scores[q.id] + (q.id === p.id ? pts() : 0) }));
  const update = () => {
    title.textContent = t('summary.points', { name: p.name, points: pts() });
    put(standSlot, h('span.section-label', { text: t('summary.standings') }), standingsStrip(rows()));
  };
  update();
  const last = S.index >= S.queue.length - 1;
  const el = h('div.screen',
    h('div.stack', { style: { paddingTop: 'calc(var(--safe-top) + 20px)' } }, title),
    h('div.screen__body', { style: { marginTop: '16px' } },
      log.length ? wordList(log, { cycle: ['correct', 'pass'], czolko: true, onChange: update })
        : h('div.empty-state', svgUse('spot-empty-turn', { cls: 'empty-state__art', viewBox: '0 0 160 140' }), h('p.empty-state__desc', { text: t('tabu.reviewEmpty') })),
      S.queue.length > 1 ? standSlot : null),
    h('div.bottombar', btn(last ? t('summary.finalResultsBtn') : t('summary.nextPlayerBtn'), {
      size: 'lg', iconName: last ? 'trophy' : 'pass',
      onClick: () => {
        S.scores[p.id] += pts();
        S.index++;
        if (S.index >= S.queue.length) finalResults(S);
        else handoff(S);
      },
    })));
  show({ el, game: 'czolko', gameplay: true });
}

function finalResults(S) {
  const rows = S.queue.map(q => ({ name: q.name, score: S.scores[q.id] }));
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  showFinal({
    game: 'czolko', rows,
    outcome: rows.length > 1 && sorted[0].score === sorted[1].score ? 'draw' : 'win',
    onRematch: () => startCzolko(S.cfg),
  });
}
