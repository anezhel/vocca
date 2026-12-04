// Меню слова «⋯» в занятии (решение дизайнера, 04.12.2026; макеты 2.4d, 2.4e):
// «Додати в обране» / «Прибрати з обраного» — progress.fav (фильтр «Обране» во вкладке «Слова»);
// «Сховати переклад» / «Показати переклад» — state.hideTr: переводы на карточке размыты, нажатие — показать;
// «Повідомити про помилку» — лист «Що не так?»: что именно и комментарий. Сервера нет — сообщения хранятся
// на устройстве (state.reports), их можно скопировать в настройках.
import { html, useState } from '../../lib/preact-htm.js';
import { Sheet, SheetHead, Button, Icon, cx } from '../ui/kit.js';
import { getState, update, progress } from '../core/store.js';
import { t } from '../i18n/index.js';

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const isFav = (course, w) => (progress(course.id).fav || []).includes(w.id);
export function toggleFav(course, w) {
  update(() => { const p = progress(course.id); p.fav = p.fav || []; const i = p.fav.indexOf(w.id); if (i >= 0) p.fav.splice(i, 1); else p.fav.push(w.id); });
}

// строка меню — как варианты в листах выбора (bg/surface-2, через 4), слева иконка
const Row = ({ icon, label, onClick }) => html`<button class="pick menu-row" onClick=${onClick}>
  <span class="menu-row__ic"><${Icon} name=${icon} size=${22} /></span><span class="pick__text"><span class="t-title-m">${label}</span></span></button>`;

export function WordMenu({ course, w, onClose, onReport, toast }) {
  const fav = isFav(course, w), hid = !!getState().hideTr;
  return html`<${Sheet} onClose=${onClose}>
    <${SheetHead} title=${cap(w.w)} onClose=${onClose} />
    <div class="pick-list">
      <${Row} icon=${fav ? 'star-fill' : 'star'} label=${t(fav ? 'menu.unfav' : 'menu.fav')}
        onClick=${() => { toggleFav(course, w); onClose(); toast && toast(t(fav ? 'menu.unfavDone' : 'menu.favDone')); }} />
      <${Row} icon=${hid ? 'eye' : 'eye-off'} label=${t(hid ? 'menu.showTr' : 'menu.hideTr')}
        onClick=${() => { update((s) => { s.hideTr = !hid; }); onClose(); }} />
      <${Row} icon="flag" label=${t('menu.report')} onClick=${onReport} />
    </div></${Sheet}>`;
}

const KINDS = ['translation', 'example', 'grammar', 'audio', 'other'];
export function ReportSheet({ course, w, onClose, toast }) {
  const [kind, setKind] = useState('translation');
  const [text, setText] = useState('');
  const send = () => {
    update((s) => { s.reports = s.reports || []; s.reports.push({ course: course.id, word: w.id, kind, text: text.trim(), at: Date.now() }); });
    onClose(); toast && toast(t('menu.reportDone'));
  };
  return html`<${Sheet} onClose=${onClose}>
    <${SheetHead} title=${t('menu.reportTitle')} sub=${cap(w.w)} onClose=${onClose} />
    <div class="pick-list">${KINDS.map((k) => html`<button key=${k} class=${cx('pick', kind === k && 'pick--on')} onClick=${() => setKind(k)}>
      <span class="pick__text"><span class="t-title-m">${t('menu.k_' + k)}</span></span>
      <span class=${cx('radio', kind === k && 'radio--on')}>${kind === k && html`<${Icon} name="check" size=${16} />`}</span></button>`)}</div>
    <textarea class="report-text t-label-16" rows="3" placeholder=${t('menu.reportPh')} value=${text} onInput=${(e) => setText(e.target.value)}></textarea>
    <${Button} variant="dark" label=${t('menu.send')} onClick=${send} /></${Sheet}>`;
}
