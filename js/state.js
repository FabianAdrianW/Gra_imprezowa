// Ekipa — persistent store (localStorage) + pub/sub
const KEY = 'ekipa_state_v2';
export const MAX_PLAYERS = 12;
export const PLAYER_COLORS = ['#FF4D6D', '#B388FF', '#3DDC97', '#FFD23F', '#4D8BFF', '#FF8A4C'];

const DEFAULTS = () => ({
  players: [],
  settings: { sound: true, vibration: true, czolkoButtons: false, lang: 'pl' },
  config: {
    tabu: { turnSeconds: 60, rounds: 4, passes: 2, penalty: true, category: 'all' },
    impostor: { impostorCount: 1, discussSeconds: 180, hint: true, category: 'all', excluded: [] },
    tajniacy: { starter: 'random', timer: false },
    czolko: { roundSeconds: 60, mode: 'crew', category: 'all' },
  },
  teams: { red: [], blue: [], bossRed: null, bossBlue: null },
  usedWords: { tabu: [], impostor: [], tajniacy: [], czolko: [] },
});

function load() {
  const d = DEFAULTS();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (!raw) return d;
    return {
      ...d, ...raw,
      settings: { ...d.settings, ...(raw.settings || {}) },
      config: Object.fromEntries(Object.keys(d.config).map(k => [k, { ...d.config[k], ...((raw.config || {})[k] || {}) }])),
      teams: { ...d.teams, ...(raw.teams || {}) },
      usedWords: { ...d.usedWords, ...(raw.usedWords || {}) },
    };
  } catch (e) { return d; }
}

export const state = load();
const subs = new Set();

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* private mode */ }
  subs.forEach(fn => { try { fn(state); } catch (e) { console.error(e); } });
}
export function subscribe(fn) { subs.add(fn); return () => subs.delete(fn); }

export function addPlayer(name) {
  const clean = name.trim().replace(/\s+/g, ' ').slice(0, 16);
  if (!clean) return 'empty';
  if (state.players.length >= MAX_PLAYERS) return 'max';
  if (state.players.some(p => p.name.toLowerCase() === clean.toLowerCase())) return 'duplicate';
  const used = new Set(state.players.map(p => p.color));
  const color = PLAYER_COLORS.find(c => !used.has(c)) || PLAYER_COLORS[state.players.length % PLAYER_COLORS.length];
  state.players.push({ id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: clean, color });
  save();
  return 'ok';
}
export function removePlayer(id) {
  state.players = state.players.filter(p => p.id !== id);
  save();
}
export function clearPlayers() { state.players = []; save(); }
export function playerById(id) { return state.players.find(p => p.id === id); }

export function resetHistory() {
  state.usedWords = DEFAULTS().usedWords;
  save();
}
export function resetAll() {
  const d = DEFAULTS();
  d.settings.lang = state.settings.lang; // a reset should not switch the interface language
  Object.keys(state).forEach(k => delete state[k]);
  Object.assign(state, d);
  save();
}
