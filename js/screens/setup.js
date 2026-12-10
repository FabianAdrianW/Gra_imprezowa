// Ekipa — S06–S09 setup screens
import { t } from '../copy.js';
import { h, topbar, iconBtn, btn, stepper, toggle, segmented, chip, svgUse, tapFx, put } from '../ui/components.js';
import { show } from '../router.js';
import { state, save, playerById } from '../state.js';
import { CATEGORIES, DECKS, shuffle } from '../data-loader.js';
import { openRules } from './rules.js';
import { openPlayers } from './players.js';
import { goHome } from './home.js';
import { startTabu } from '../games/tabu.js';
import { startImpostor } from '../games/impostor.js';
import { startTajniacy } from '../games/tajniacy.js';
import { startCzolko } from '../games/czolko.js';

export function openSetup(game) {
  ({ tabu: setupTabu, impostor: setupImpostor, tajniacy: setupTajniacy, czolko: setupCzolko })[game]();
}

function frame(game, body, cta) {
  const el = h('div.screen',
    topbar({ title: t(`home.${game}.title`), onBack: goHome, right: iconBtn('info', t('nav.rules'), () => openRules(game)) }),
    h('div.screen__body', body),
    h('div.bottombar', cta));
  show({ el, game, onBack: goHome });
}

const secs = v => `${v} s`;

/* ---------- Teams (shared by Tabu & Tajniacy) ---------- */
function syncTeams() {
  const ids = state.players.map(p => p.id);
  const tm = state.teams;
  tm.red = tm.red.filter(id => ids.includes(id));
  tm.blue = tm.blue.filter(id => ids.includes(id) && !tm.red.includes(id));
  ids.forEach(id => {
    if (!tm.red.includes(id) && !tm.blue.includes(id)) (tm.red.length <= tm.blue.length ? tm.red : tm.blue).push(id);
  });
  if (!tm.red.includes(tm.bossRed)) tm.bossRed = tm.red[0] || null;
  if (!tm.blue.includes(tm.bossBlue)) tm.bossBlue = tm.blue[0] || null;
  save();
}
function shuffleTeams() {
  const ids = shuffle(state.players.map(p => p.id));
  const half = Math.floor(ids.length / 2);
  // smaller team first (red), larger team second (blue)
  state.teams.red = ids.slice(0, half);
  state.teams.blue = ids.slice(half);
  state.teams.bossRed = state.teams.red[0] || null;
  state.teams.bossBlue = state.teams.blue[0] || null;
  save();
}

function teamsPanel({ withBoss = false, quickText, quickHint }) {
  const panel = h('section.panel');
  function render() {
    syncTeams();
    const n = state.players.length;
    const head = h('div.panel__head', h('h2.panel__title', { text: t('setup.teamsHeading') }));
    if (n >= 4) {
      head.appendChild(btn(t('setup.shuffleBtn'), { variant: 'ghost', block: false, iconName: 'shuffle', onClick: () => { shuffleTeams(); render(); } }));
      const box = (team) => {
        const ids = state.teams[team];
        const bossKey = team === 'red' ? 'bossRed' : 'bossBlue';
        return h(`div.team-box.team-box--${team}`,
          h('span.team-box__name', { text: t('team.' + team) }),
          h('div.chip-wrap', ids.map(id => {
            const p = playerById(id);
            const isBoss = withBoss && state.teams[bossKey] === id;
            return chip(p, {
              selectable: true, selected: false, teamCls: 'player-chip--team-' + team,
              extra: isBoss ? h('span.boss-tag', { text: t('setup.tajniacy.bossTag') }) : null,
              onToggle: () => {
                if (withBoss) { state.teams[bossKey] = id; save(); }
                else {
                  const other = team === 'red' ? 'blue' : 'red';
                  state.teams[team] = state.teams[team].filter(x => x !== id);
                  state.teams[other].push(id);
                  save();
                }
                render();
              },
            });
          })));
      };
      const parts = [head, box('red'), box('blue')];
      if (withBoss && n % 2 === 1) parts.push(h('p.note', { text: t('setup.oddPlayersNote') }));
      put(panel, ...parts);
    } else {
      put(panel, head,
        h('p.note', { text: quickText }),
        quickHint ? h('p.muted', { text: quickHint }) : null,
        n > 0 ? h('p.note.note--warn', { text: t('setup.quickModeWarn') }) : null,
        btn(t('setup.addPlayersMin4'), { variant: 'secondary', iconName: 'players', onClick: () => openPlayers(() => openSetup(panel.dataset.game)) }));
    }
  }
  panel.render = render;
  return panel;
}

function categoryPills(game, cfg) {
  const wrap = h('div.pill-wrap');
  const opts = [['all', t('setup.allCategories')], ...CATEGORIES[game].map(c => [c.id, c.name])];
  const render = () => put(wrap, ...opts.map(([id, name]) => h('button.pill', {
    type: 'button', class: cfg.category === id ? 'is-selected' : '', 'aria-pressed': String(cfg.category === id), text: name,
    on: { click: () => { tapFx(); cfg.category = id; save(); render(); } },
  })));
  render();
  return h('div.stack', h('span.field-label', { text: t('setup.categoryHeading') }), wrap);
}

/* ---------- S06 Tabu ---------- */
function setupTabu() {
  const cfg = state.config.tabu;
  const teams = teamsPanel({ quickText: t('setup.quickModeTabu') });
  teams.dataset.game = 'tabu';
  teams.render();
  frame('tabu', [
    teams,
    categoryPills('tabu', cfg),
    h('div.stack',
      stepper({ label: t('setup.tabu.timeLabel'), hint: t('setup.tabu.timeHint'), value: cfg.turnSeconds, min: 30, max: 120, step: 15, format: secs, onChange: v => { cfg.turnSeconds = v; save(); } }),
      stepper({ label: t('setup.tabu.roundsLabel'), hint: t('setup.tabu.roundsHint'), value: cfg.rounds, min: 2, max: 10, onChange: v => { cfg.rounds = v; save(); } }),
      stepper({ label: t('setup.tabu.passesLabel'), hint: t('setup.tabu.passesHint'), value: cfg.passes, min: 0, max: 5, onChange: v => { cfg.passes = v; save(); } }),
      toggle({ label: t('setup.tabu.penaltyLabel'), hint: t('setup.tabu.penaltyHint'), checked: cfg.penalty, onChange: v => { cfg.penalty = v; save(); } })),
  ], btn(t('setup.tabu.startBtn'), { size: 'lg', iconName: 'play', onClick: () => {
    const named = state.players.length >= 4;
    startTabu({ ...cfg, teams: named ? { red: [...state.teams.red], blue: [...state.teams.blue] } : null });
  } }));
}

/* ---------- S07 Impostor ---------- */
function setupImpostor() {
  const cfg = state.config.impostor;
  cfg.excluded = (cfg.excluded || []).filter(id => state.players.some(p => p.id === id));
  const active = () => state.players.filter(p => !cfg.excluded.includes(p.id));
  const maxImp = () => Math.max(1, Math.floor((active().length - 1) / 2));
  const start = btn(t('setup.impostor.startBtn'), { size: 'lg', iconName: 'play', onClick: () => {
    startImpostor({ ...cfg, impostorCount: Math.min(cfg.impostorCount, maxImp()), players: active() });
  } });
  const countStep = stepper({ label: t('setup.impostor.countLabel'), hint: t('setup.impostor.countHint'), value: cfg.impostorCount, min: 1, max: Math.min(3, maxImp()), onChange: v => { cfg.impostorCount = v; save(); } });
  const playersPanel = h('section.panel');
  function renderPlayers() {
    if (state.players.length < 3) {
      put(playersPanel, 
        h('div.panel__head', h('h2.panel__title', { text: t('setup.impostor.whoPlays') })),
        h('div.empty-state.empty-state--compact',
          svgUse('spot-empty-players', { cls: 'empty-state__art', viewBox: '0 0 160 140' }),
          h('p.empty-state__desc', { text: t('setup.impostor.min3Error') })),
        btn(t('setup.addPlayersBtn'), { variant: 'paper', iconName: 'players', onClick: () => openPlayers(setupImpostor) }));
    } else {
      put(playersPanel, 
        h('div.panel__head', h('h2.panel__title', { text: t('setup.impostor.whoPlays') }),
          btn(t('setup.editPlayersBtn'), { variant: 'ghost', block: false, onClick: () => openPlayers(setupImpostor) })),
        h('div.chip-wrap', state.players.map(p => chip(p, {
          selectable: true, selected: !cfg.excluded.includes(p.id),
          onToggle: () => {
            cfg.excluded = cfg.excluded.includes(p.id) ? cfg.excluded.filter(x => x !== p.id) : [...cfg.excluded, p.id];
            save(); renderPlayers();
          },
        }))),
        active().length < 3 ? h('p.note.note--warn', { text: t('setup.impostor.min3Error') }) : null);
    }
    start.disabled = active().length < 3;
    countStep.setBounds(1, Math.min(3, maxImp()));
  }
  renderPlayers();
  frame('impostor', [
    playersPanel,
    categoryPills('impostor', cfg),
    h('div.stack',
      countStep,
      stepper({ label: t('setup.impostor.discussLabel'), hint: t('setup.impostor.discussHint'), value: cfg.discussSeconds, min: 60, max: 300, step: 30, format: secs, onChange: v => { cfg.discussSeconds = v; save(); } }),
      toggle({ label: t('setup.impostor.hintLabel'), hint: t('setup.impostor.hintDesc'), checked: cfg.hint, onChange: v => { cfg.hint = v; save(); } })),
  ], start);
}

/* ---------- S08 Tajniacy ---------- */
function setupTajniacy() {
  const cfg = state.config.tajniacy;
  const teams = teamsPanel({ withBoss: true, quickText: t('setup.quickModeTajniacy'), quickHint: t('setup.quickModeTajniacyHint') });
  teams.dataset.game = 'tajniacy';
  teams.render();
  frame('tajniacy', [
    teams,
    segmented({
      label: t('setup.tajniacy.starterLabel'), value: cfg.starter,
      options: [['random', t('team.random')], ['red', t('team.red')], ['blue', t('team.blue')]],
      onChange: v => { cfg.starter = v; save(); },
    }),
    toggle({ label: t('setup.tajniacy.timerLabel'), hint: t('setup.tajniacy.timerHint'), checked: cfg.timer, onChange: v => { cfg.timer = v; save(); } }),
  ], btn(t('setup.tajniacy.startBtn'), { size: 'lg', iconName: 'play', onClick: () => {
    let starter = cfg.starter;
    if (starter === 'random') {
      const r = state.teams.red.length, b = state.teams.blue.length;
      // larger team gets the 8-card (second) side
      starter = state.players.length >= 4 && r !== b ? (r < b ? 'red' : 'blue') : (Math.random() < 0.5 ? 'red' : 'blue');
    }
    startTajniacy({ ...cfg, starterSetting: cfg.starter, starter });
  } }));
}

/* ---------- S09 Czółko ---------- */
function setupCzolko() {
  const cfg = state.config.czolko;
  const grid = h('div.cat-grid');
  const opts = [{ id: 'all', name: t('setup.allCategories'), count: DECKS.czolko.length }, ...CATEGORIES.czolko];
  const render = () => put(grid, ...opts.map(c => h('button.cat-card', {
    type: 'button', class: cfg.category === c.id ? 'is-selected' : '', 'aria-pressed': String(cfg.category === c.id),
    on: { click: () => { tapFx(); cfg.category = c.id; save(); render(); } },
  }, h('span.cat-card__name', { text: c.name }), h('span.cat-card__count', { text: String(c.count) }))));
  render();
  frame('czolko', [
    h('div.stack', h('span.field-label', { text: t('setup.categoryHeading') }), grid),
    stepper({ label: t('setup.czolko.timeLabel'), hint: t('setup.czolko.timeHint'), value: cfg.roundSeconds, min: 30, max: 120, step: 15, format: secs, onChange: v => { cfg.roundSeconds = v; save(); } }),
    segmented({
      label: t('setup.czolko.modeLabel'), value: cfg.mode,
      options: [['crew', t('setup.czolko.modeCrew')], ['quick', t('setup.czolko.modeQuick')]],
      onChange: v => { cfg.mode = v; save(); },
    }),
    toggle({ label: t('setup.czolko.buttonsLabel'), hint: t('setup.czolko.buttonsHint'), checked: state.settings.czolkoButtons, onChange: v => { state.settings.czolkoButtons = v; save(); } }),
  ], btn(t('setup.czolko.startBtn'), { size: 'lg', iconName: 'play', onClick: () => startCzolko({ ...cfg }) }));
}
