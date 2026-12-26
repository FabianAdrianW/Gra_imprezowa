// Ekipa — language switching: persists the choice, swaps decks, updates the document
import { state, save } from './state.js';
import { t, getLang, applyDocumentLang } from './copy.js';
import { loadDecks } from './data-loader.js';
import { h, tapFx } from './ui/components.js';

export function setLanguage(lang) {
  if (lang === getLang()) return;
  state.settings.lang = lang;
  loadDecks();
  save();
  applyDocumentLang();
}

/** Compact PL/EN pill for the home bar; one tap flips the language */
export function langToggle(onChange) {
  const lang = getLang();
  return h('button.lang-toggle', {
    type: 'button', 'aria-label': t('lang.switchAria'),
    on: { click: () => { tapFx(); setLanguage(lang === 'pl' ? 'en' : 'pl'); onChange(); } },
  }, ['pl', 'en'].map(l => h('span.lang-toggle__opt', { class: l === lang ? 'is-active' : '', 'aria-hidden': 'true', text: l.toUpperCase() })));
}
