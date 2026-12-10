// Ekipa — S27 Pause overlay
import { t } from '../copy.js';
import { h, btn, openModal, confirmModal, icon } from '../ui/components.js';
import { getCurrent, setPauseOpener, setPauseOpen } from '../router.js';
import { state, save } from '../state.js';
import { openRules } from './rules.js';
import { goHome } from './home.js';
import { releaseWakeLock } from '../wakelock.js';

export function openPause() {
  const scr = getCurrent();
  if (!scr) return;
  scr.pause && scr.pause();
  setPauseOpen(true);
  let soundBtn;
  const m = openModal((close, id) => {
    const resume = () => { close(); setPauseOpen(false); scr.resume && scr.resume(); };
    const soundLabel = () => (state.settings.sound ? t('pause.soundOn') : t('pause.soundOff'));
    soundBtn = btn(soundLabel(), {
      variant: 'secondary', iconName: state.settings.sound ? 'sound-on' : 'sound-off',
      onClick: () => {
        state.settings.sound = !state.settings.sound; save();
        soundBtn.querySelector('.btn__label').textContent = soundLabel();
        soundBtn.querySelector('.btn__icon').replaceWith(icon(state.settings.sound ? 'sound-on' : 'sound-off', 'btn__icon'));
      },
    });
    return [
      h('h2.modal__title', { id: id + '-t', text: t('pause.title') }),
      h('p.modal__desc', { text: t('pause.desc') }),
      h('div.modal__actions',
        btn(t('pause.resumeBtn'), { iconName: 'play', onClick: resume }),
        scr.game ? btn(t('pause.rulesBtn'), { variant: 'secondary', iconName: 'info', onClick: () => openRules(scr.game) }) : null,
        soundBtn,
        btn(t('pause.exitBtn'), {
          variant: 'danger', iconName: 'back',
          onClick: async () => {
            const ok = await confirmModal({ title: t('pause.confirmTitle'), desc: t('pause.confirmDesc'), cancel: t('pause.confirmStay'), confirm: t('pause.confirmLeave') });
            if (!ok) return;
            close(); setPauseOpen(false);
            scr.onExit && scr.onExit();
            releaseWakeLock();
            try { screen.orientation.unlock(); } catch (e) { /* ignore */ }
            goHome();
          },
        })),
    ];
  }, { cls: 'modal--pause', onEscape: (close) => { close(); setPauseOpen(false); scr.resume && scr.resume(); } });
  return m;
}

setPauseOpener(openPause);
