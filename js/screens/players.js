// Ekipa — S03 Players manager
import { t } from '../copy.js';
import { h, topbar, chip, btn, iconBtn, toast, confirmModal, svgUse, scoreBadge, put } from '../ui/components.js';
import { show } from '../router.js';
import { state, addPlayer, removePlayer, clearPlayers, MAX_PLAYERS } from '../state.js';
import { vibrate } from '../haptics.js';
import { play } from '../audio.js';

export function openPlayers(back) {
  const input = h('input.add-input', {
    type: 'text', maxlength: '16', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done',
    'aria-label': t('players.inputPlaceholder'), placeholder: t('players.inputPlaceholder'),
  });
  const counter = scoreBadge(null, `${state.players.length}/${MAX_PLAYERS}`);
  const list = h('div.chip-wrap');
  const bar = h('div.bottombar');
  const empty = h('div.empty-state',
    svgUse('spot-empty-players', { cls: 'empty-state__art', viewBox: '0 0 160 140' }),
    h('h2.empty-state__title', { text: t('players.emptyTitle') }),
    h('p.empty-state__desc', { text: t('players.emptyDesc') }));

  function submit(e) {
    e && e.preventDefault();
    const res = addPlayer(input.value);
    if (res === 'ok') { input.value = ''; play('tap'); vibrate('tap'); render(); input.focus(); return; }
    vibrate('buzzer');
    if (res === 'empty') {
      toast(t('players.toastEmpty'), 'warning');
      input.classList.remove('anim-shake'); void input.offsetWidth; input.classList.add('anim-shake');
    } else if (res === 'duplicate') toast(t('players.toastDuplicate'), 'warning');
    else if (res === 'max') toast(t('players.toastMax'), 'info');
  }

  const form = h('form.add-form', { on: { submit } }, input,
    iconBtn('add', t('players.addAria'), () => submit(), { variant: 'accent' }));

  function render() {
    const n = state.players.length;
    counter.set(`${n}/${MAX_PLAYERS}`);
    const full = n >= MAX_PLAYERS;
    input.disabled = full;
    input.placeholder = full ? t('players.inputMaxPlaceholder') : t('players.inputPlaceholder');
    put(list, ...state.players.map(p => chip(p, { onRemove: () => { removePlayer(p.id); render(); } })));
    empty.hidden = n > 0;
    const done = btn(t('nav.done'), { onClick: back });
    if (n >= 2) {
      const clear = btn(t('players.clearBtn'), {
        variant: 'secondary', cls: 'is-narrow',
        onClick: async () => {
          const ok = await confirmModal({ title: t('players.clearModalTitle'), desc: t('players.clearModalDesc'), cancel: t('players.clearModalKeep'), confirm: t('players.clearModalConfirm') });
          if (ok) { clearPlayers(); render(); }
        },
      });
      put(bar, clear, done);
    } else put(bar, done);
  }

  const el = h('div.screen',
    topbar({ title: t('players.title'), onBack: back, right: counter }),
    h('div.screen__body', form, list, empty),
    bar);
  render();
  show({ el, onBack: back });
}
