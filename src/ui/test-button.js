// «Пройти тест» (25.12.2026, Figma 3.15f, 3.12): чёрная карточка — кольцо последнего результата, сколько заданий, стрелка.
// На странице правила стоит между карточкой правила и «1 Схема», у «3 форм глаголов» — над группами. x — { topic } или { group }.
import { html } from '../../lib/preact-htm.js';
import { t } from '../i18n/index.js';
import { lastTest, startedTest, testSize } from '../core/quiz.js';
import { Icon, cx } from './kit.js';

// «Тест: 30/50 правильно», а если ещё не проходили — «Тест: 0/50»
export const testLine = (course, x) => { const r = lastTest(course, x); return r ? t('test.last', r) : t('test.none', { t: testSize(course, x) }); };

// Кольцо 32: доля верных ответов; всё верно — мятный круг с галочкой
export function ShareRing({ a, b, cls }) {
  if (b && a >= b) return html`<span class=${cx('prog prog--done', cls)}><${Icon} name="check" size=${18} /></span>`;
  const c = 2 * Math.PI * 13;
  return html`<svg class=${cx('prog', cls)} viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><circle cx="16" cy="16" r="13" />
    ${a > 0 && html`<circle class="prog__arc" cx="16" cy="16" r="13" stroke-dasharray=${`${Math.max(0.06, a / b) * c} ${c}`} transform="rotate(-90 16 16)" />`}</svg>`;
}

export function TestButton({ course, x, go }) {
  const last = lastTest(course, x), on = startedTest(course, x), size = testSize(course, x);
  if (!size) return null;
  const sub = on ? t('test.on', on) : last ? t('test.last', last) : t('test.size', { n: size });
  return html`<button class="test-btn" onClick=${() => go('drill', x.topic ? { topic: x.topic.id } : { group: x.group.id })}>
    <${ShareRing} a=${last ? last.n : 0} b=${last ? last.t : size} />
    <span class="test-btn__text"><span class="t-label-17">${t(on ? 'test.go' : 'today.trainer')}</span><span class="t-label-14">${sub}</span></span>
    <${Icon} name="arrow-right" size=${20} /></button>`;
}
