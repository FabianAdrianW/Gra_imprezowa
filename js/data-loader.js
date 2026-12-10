// Ekipa — normalizes legacy data/*.js decks (window.TABU, window.IMPOSTOR, window.TAJNIACY, window.CZOLKO)
// Raw shapes (kept untouched in data/):
//   TABU:     [{ id, name, lvl, cards: "HASŁO|z1,z2,z3,z4,z5\n..." }]
//   IMPOSTOR: [{ id, name, pairs: "HASŁO/PODOBNE,..." }]
//   TAJNIACY: ["Słowo", ...]
//   CZOLKO:   [{ id, name, icon, words: "a,b,c" }]
import { state, save } from './state.js';

const split = (s, sep = ',') => String(s || '').split(sep).map(x => x.trim()).filter(Boolean);

export const DECKS = { tabu: [], impostor: [], tajniacy: [], czolko: [] };
export const CATEGORIES = { tabu: [], impostor: [], czolko: [] };

export function loadDecks() {
  const w = window;
  if (!Array.isArray(w.TABU) || !Array.isArray(w.IMPOSTOR) || !Array.isArray(w.TAJNIACY) || !Array.isArray(w.CZOLKO)) {
    throw new Error('deck-missing');
  }
  DECKS.tabu = w.TABU.flatMap(cat => split(cat.cards, '\n').map(line => {
    const [word, rest] = line.split('|');
    return { id: `${cat.id}:${word.trim()}`, word: word.trim(), forbidden: split(rest).slice(0, 5), category: cat.id, categoryName: cat.name };
  }));
  CATEGORIES.tabu = w.TABU.map(c => ({ id: c.id, name: c.name, count: DECKS.tabu.filter(x => x.category === c.id).length }));

  DECKS.impostor = w.IMPOSTOR.flatMap(cat => split(cat.pairs).map(pair => {
    const [word, similar] = pair.split('/').map(s => s.trim());
    return { id: `${cat.id}:${word}`, word, similar, category: cat.id, categoryName: cat.name };
  }));
  CATEGORIES.impostor = w.IMPOSTOR.map(c => ({ id: c.id, name: c.name, count: DECKS.impostor.filter(x => x.category === c.id).length }));

  DECKS.tajniacy = [...new Set(w.TAJNIACY.map(s => String(s).trim()).filter(Boolean))].map(word => ({ id: word, word }));

  DECKS.czolko = w.CZOLKO.flatMap(cat => split(cat.words).map(word => ({ id: `${cat.id}:${word}`, word, category: cat.id, categoryName: cat.name })));
  CATEGORIES.czolko = w.CZOLKO.map(c => ({ id: c.id, name: c.name, count: DECKS.czolko.filter(x => x.category === c.id).length }));
  return DECKS;
}

export function totalWords() {
  return DECKS.tabu.length + DECKS.impostor.length + DECKS.tajniacy.length + DECKS.czolko.length;
}

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * A no-repeat draw pile for one game. Tracks used ids in state.usedWords[game].
 * When it runs out, it clears history for that game, reshuffles and calls onReshuffle().
 */
export function createPile(game, { category = 'all', onReshuffle } = {}) {
  const pool = DECKS[game].filter(x => category === 'all' || x.category === category);
  let queue = [];
  const visible = new Set();

  function refill(forceReset) {
    const used = new Set(state.usedWords[game] || []);
    let fresh = pool.filter(x => !used.has(x.id));
    if (forceReset || fresh.length === 0) {
      const poolIds = new Set(pool.map(x => x.id));
      state.usedWords[game] = (state.usedWords[game] || []).filter(id => !poolIds.has(id));
      save();
      fresh = pool.filter(x => !visible.has(x.id));
      if (forceReset !== 'silent' && onReshuffle) onReshuffle();
    }
    queue = shuffle(fresh);
  }

  function markUsed(item) {
    const list = state.usedWords[game] || (state.usedWords[game] = []);
    if (!list.includes(item.id)) list.push(item.id);
    save();
  }

  return {
    size: pool.length,
    draw() {
      if (!queue.length) refill(false);
      if (!queue.length) refill(true);
      const item = queue.pop();
      visible.clear(); visible.add(item.id);
      markUsed(item);
      return item;
    },
    drawMany(n) {
      const used = new Set(state.usedWords[game] || []);
      if (pool.filter(x => !used.has(x.id)).length < n) {
        const poolIds = new Set(pool.map(x => x.id));
        state.usedWords[game] = (state.usedWords[game] || []).filter(id => !poolIds.has(id));
        if (onReshuffle && used.size) onReshuffle();
      }
      const fresh = shuffle(pool.filter(x => !(state.usedWords[game] || []).includes(x.id))).slice(0, n);
      fresh.forEach(markUsed);
      return fresh;
    },
  };
}
