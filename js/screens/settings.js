// Ekipa — S04 Settings
import { t, getLang } from '../copy.js';
import { totalWords } from '../data-loader.js';
import { setLanguage } from '../language.js';
import { h, topbar, toggle, segmented, btn, toast, confirmModal } from '../ui/components.js';
import { show } from '../router.js';
import { state, save, resetHistory, resetAll } from '../state.js';
import { play } from '../audio.js';
import { canVibrate } from '../haptics.js';

export function openSettings(back) {
  const vib = canVibrate();
  const el = h('div.screen',
    topbar({ title: t('settings.title'), onBack: back }),
    h('div.screen__body',
      h('div.stack', { style: { gap: '14px' } },
        segmented({
          label: t('settings.langLabel'), value: getLang(), options: [['pl', 'Polski'], ['en', 'English']],
          onChange: v => { setLanguage(v); openSettings(back); toast(t('lang.changed'), 'success'); },
        }),
        toggle({
          label: t('settings.soundLabel'), hint: t('settings.soundHint'), checked: state.settings.sound,
          onChange: v => { state.settings.sound = v; save(); if (v) play('tap'); },
        }),
        toggle({
          label: t('settings.vibeLabel'), hint: vib ? t('settings.vibeHint') : t('settings.vibeUnsupported'),
          checked: vib && state.settings.vibration, disabled: !vib,
          onChange: v => { state.settings.vibration = v; save(); if (v) try { navigator.vibrate([25]); } catch (e) { /* */ } },
        }),
        toggle({
          label: t('settings.czolkoBtnLabel'), hint: t('settings.czolkoBtnHint'), checked: state.settings.czolkoButtons,
          onChange: v => { state.settings.czolkoButtons = v; save(); },
        })),
      h('div.stack', { style: { marginTop: '24px' } },
        h('span.section-label', { text: t('settings.dataSection') }),
        btn(t('settings.resetHistoryBtn'), { variant: 'secondary', onClick: () => { resetHistory(); toast(t('settings.resetHistoryToast'), 'success'); } }),
        btn(t('settings.resetAllBtn'), {
          variant: 'danger',
          onClick: async () => {
            const ok = await confirmModal({ title: t('settings.resetAllTitle'), desc: t('settings.resetAllDesc'), cancel: t('nav.cancel'), confirm: t('settings.resetAllConfirm') });
            if (ok) { resetAll(); openSettings(back); }
          },
        })),
      h('p.footer-note', { text: t('app.versionFooter', { n: totalWords() }) })));
  show({ el, onBack: back });
}
