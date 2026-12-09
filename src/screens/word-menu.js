// «Повідомити про помилку» (решение дизайнера, 04.12.2026; макет 2.4e). С 05.12.2026 — в настройках (раздел «Дані»),
// меню «⋯» в занятии и «Обране» убраны, вместо меню — кнопка «Сховати / Показати переклад» в верхней панели.
// Лист «Що не так?»: что именно и комментарий. Сервера нет — сообщения хранятся на устройстве (state.reports).
import { html, useState } from '../../lib/preact-htm.js';
import { Sheet, SheetHead, Button, Icon, cx } from '../ui/kit.js';
import { update } from '../core/store.js';
import { t } from '../i18n/index.js';

export const KINDS = ['translation', 'example', 'grammar', 'audio', 'other'];
export function ReportSheet({ course, onClose, toast }) {
  const [kind, setKind] = useState('translation');
  const [text, setText] = useState('');
  const send = () => {
    update((s) => { s.reports = s.reports || []; s.reports.push({ course: course.id, kind, text: text.trim(), at: Date.now() }); });
    onClose(); toast && toast(t('menu.reportDone'));
  };
  return html`<${Sheet} onClose=${onClose}>
    <${SheetHead} title=${t('menu.reportTitle')} onClose=${onClose} />
    <div class="pick-list">${KINDS.map((k) => html`<button key=${k} class=${cx('pick', kind === k && 'pick--on')} onClick=${() => setKind(k)}>
      <span class="pick__text"><span class="t-title-m">${t('menu.k_' + k)}</span></span>
      <span class=${cx('radio', kind === k && 'radio--on')}>${kind === k && html`<${Icon} name="check" size=${16} />`}</span></button>`)}</div>
    <textarea class="report-text t-label-16" rows="3" placeholder=${t('menu.reportPh')} value=${text} onInput=${(e) => setText(e.target.value)}></textarea>
    <${Button} variant="dark" label=${t('menu.send')} onClick=${send} /></${Sheet}>`;
}
