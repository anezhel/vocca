// «Пройти тест» (25.12.2026, Figma 3.15f, 3.12): фиолетовая карточка — кольцо последнего результата, сколько заданий, стрелка.
// На странице правила стоит между карточкой правила и «1 Схема», у «3 форм глаголов» — над группами. x — { topic } или { group }.
import { html } from '../../lib/preact-htm.js';
import { t } from '../i18n/index.js';
import { testState } from '../core/test-state.js';
import { Icon, cx } from './kit.js';

// «Правильно 3, пройдено 5, всего 50», пройден до конца — «Правильно 30, всего 50» (25.12.2026)
export const testLine = (course, x) => { const s = testState(course, x); return t(s.on ? 'test.on' : 'test.last', s); };

// Кольцо 32: доля верных ответов от всех заданий, у тестов — мятная (prog--test); всё верно — мятный круг с галочкой
export function ShareRing({ a, b, cls }) {
  if (b && a >= b) return html`<span class=${cx('prog prog--done', cls)}><${Icon} name="check" size=${18} /></span>`;
  const c = 2 * Math.PI * 13;
  return html`<svg class=${cx('prog', cls)} viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><circle cx="16" cy="16" r="13" />
    ${a > 0 && html`<circle class="prog__arc" cx="16" cy="16" r="13" stroke-dasharray=${`${Math.max(0.03, a / b) * c} ${c}`} transform="rotate(-90 16 16)" />`}</svg>`;
}

// Строка темы или подборки: кольцо, название, подписи — одна и та же в списке темы и на страницах «Тест» (25.12.2026)
// d — { a, b, cls } для кольца, sub — подпись, test — строка с результатом теста
export const TopicRow = ({ title, sub, test, d, onClick }) => html`<button class="srow topic-row" onClick=${onClick}><${ShareRing} ...${d} />
  <span class="srow__text"><span class="t-label-16">${title}</span>${sub && html`<span class="t-label-14 muted">${sub}</span>`}${test && html`<span class="t-label-14 muted test-line">${test}</span>`}</span>
  <span class="srow__chev"><${Icon} name="chevron-right" size=${18} /></span></button>`;

export function TestButton({ course, x, go }) {
  const s = testState(course, x);
  if (!s.t) return null;
  return html`<button class="test-btn" onClick=${() => go('drill', x.topic ? { topic: x.topic.id } : { group: x.group.id })}>
    <${ShareRing} a=${s.ok} b=${s.t} cls="prog--test" />
    <span class="test-btn__text"><span class="t-label-17">${t(s.on ? 'test.go' : 'today.trainer')}</span><span class="t-label-14 test-line">${s.on || s.last ? testLine(course, x) : t('test.size', { n: s.t })}</span></span>
    <${Icon} name="arrow-right" size=${20} /></button>`;
}
