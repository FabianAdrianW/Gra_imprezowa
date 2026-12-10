// Ekipa — S25 Round summary helpers, S26 Final results
import { t, pick } from '../copy.js';
import { h, btn, svgUse, scoreBadge, put } from '../ui/components.js';
import { show } from '../router.js';
import { play } from '../audio.js';
import { vibrate } from '../haptics.js';
import { burst } from '../ui/confetti.js';
import { releaseWakeLock } from '../wakelock.js';
import { goHome } from './home.js';

const STATUS = {
  correct: { cls: 'correct', key: 'tabu.statusCorrect' },
  pass: { cls: 'pass', key: 'tabu.statusPass' },
  tabu: { cls: 'tabu', key: 'tabu.statusTabu' },
};
const CZ_STATUS = { correct: 'summary.correct', pass: 'summary.pass' };

/** Tappable list of played words. cycle = array of statuses to rotate through. */
export function wordList(log, { cycle, czolko = false, onChange }) {
  const list = h('div.word-list');
  const render = () => put(list, ...log.map((item) => {
    const st = STATUS[item.status];
    const label = czolko ? t(CZ_STATUS[item.status]) : t(st.key);
    return h('button.word-row', {
      type: 'button',
      'aria-label': `${item.word}: ${label}`,
      on: { click: () => {
        play('tap'); vibrate('tap');
        item.status = cycle[(cycle.indexOf(item.status) + 1) % cycle.length];
        render(); onChange && onChange();
      } },
    }, h('span', { text: item.word }), h(`span.status-pill.status-pill--${st.cls}`, { text: label }));
  }));
  render();
  return list;
}

export function standingsStrip(rows) {
  return h('div.standings', [...rows].sort((a, b) => b.score - a.score).map(r => scoreBadge(r.name, r.score, r.variant || '')));
}

/**
 * S26 — rows: [{ name, score }], outcome: 'win' | 'draw' | 'lose', loseKey optional
 */
export function showFinal({ game, rows, outcome = 'win', loseKey = null, winnerName = null, onRematch }) {
  releaseWakeLock();
  try { screen.orientation.unlock(); } catch (e) { /* ignore */ }
  const sorted = [...rows].sort((a, b) => b.score - a.score);
  const title = outcome === 'lose' && loseKey ? t(loseKey) : pick('results.' + outcome);
  const winner = winnerName ?? (outcome === 'draw' ? null : sorted[0]?.name);
  let pos = 0, prev = null;
  const el = h('div.screen',
    h('div.podium-hero',
      svgUse('spot-podium', { cls: 'podium-hero__art', viewBox: '0 0 200 130' }),
      h('h1.h-2xl', { text: title }),
      winner ? h('div.winner-pill', { text: winner }) : null),
    h('div.rank-list', sorted.map((r, i) => {
      if (r.score !== prev) { pos = i + 1; prev = r.score; }
      return h('div.rank-row', { class: pos === 1 && outcome !== 'draw' ? 'is-first' : '' },
        h('span.rank-row__pos', { text: pos + '.' }),
        h('span', { text: r.name }),
        h('span.rank-row__score', { text: `${r.score} ${t('results.pointsSuffix')}` }));
    })),
    h('div.bottombar.bottombar--stack',
      btn(t('results.rematchBtn'), { iconName: 'undo', onClick: onRematch }),
      btn(t('results.otherGameBtn'), { variant: 'secondary', iconName: 'back', onClick: goHome })));
  show({ el, game, onBack: goHome });
  play('win'); vibrate('win');
  burst(40);
}
