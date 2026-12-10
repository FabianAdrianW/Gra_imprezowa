// Ekipa — S05 Rules bottom sheet
import { t } from '../copy.js';
import { h, btn, openSheet } from '../ui/components.js';

export function openRules(game) {
  const items = [0, 1, 2, 3].map(i => h('li.rule-card', { text: t(`rules.${game}.${i}`) }));
  openSheet({
    title: t('rules.title', { game: t(`home.${game}.title`) }),
    body: h('ol.rule-list', items),
    footer: (close) => btn(t('rules.cta'), { onClick: close }),
  });
}
