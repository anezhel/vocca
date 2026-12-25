// 3.32 · Итог теста: кольцо, прошлый результат и что повторить; у тем грамматики — разбор по правилам (3.38), у «3 форм глаголов» — по формам (3.39).
import { html } from '../../lib/preact-htm.js';
import { L, t } from '../i18n/index.js';
import { ttsLang } from '../core/words.js';
import { plain } from '../core/gap.js';
import { breakdown } from '../core/test-state.js';
import { Screen, Button, SpeakButton, LevelTag, cx, asHead } from '../ui/kit.js';
import { ShareRing } from '../ui/test-button.js';
import { Ring } from '../groups/done.js';

const T = {
  review: { uk: 'ВАРТО ПОВТОРИТИ', ru: 'СТОИТ ПОВТОРИТЬ', en: 'WORTH REVIEWING' },
  byRule: { uk: 'ЗА ПРАВИЛАМИ', ru: 'ПО ПРАВИЛАМ', en: 'BY RULE' },
  byForm: { uk: 'ЗА ФОРМАМИ', ru: 'ПО ФОРМАМ', en: 'BY FORM' },
  last: { uk: 'Минулого разу — {n} з {t}', ru: 'В прошлый раз — {n} из {t}', en: 'Last time: {n} of {t}' },
  again: { uk: 'Ще раз', ru: 'Ещё раз', en: 'Try again' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки', en: 'Repeat mistakes' },
  finish: { uk: 'Закінчити', ru: 'Закончить', en: 'Finish' },
  of: { uk: 'з {t} правильно', ru: 'из {t} правильно', en: 'of {t} correct' },
  great: { uk: 'Чудово!', ru: 'Отлично!', en: 'Excellent!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!', en: 'Good result!' },
  more: { uk: 'Спробуй ще раз', ru: 'Попробуй ещё раз', en: 'Try once more' },
};
const FORMS = [{ uk: 'Перша форма, V1', ru: 'Первая форма, V1', en: 'First form, V1' }, { uk: 'Друга форма, V2', ru: 'Вторая форма, V2', en: 'Second form, V2' }, { uk: 'Третя форма, V3', ru: 'Третья форма, V3', en: 'Third form, V3' }];

// 3.38, 3.39 · «По правилам» и «По формам» в итоге длинного теста (25.12.2026): сколько верно и мятное кольцо, слабые места — сверху
const Parts = ({ rows, lang }) => html`<div class="quiz-review"><div class="t-overline muted" ...${asHead(2)}>${L(rows[0].w ? T.byRule : T.byForm)}</div>
  <div class="card quiz-review__card">${rows.map((x) => html`<div key=${x.w || x.form} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word">
    <span class="t-label-17" ...${x.w ? { lang } : {}}>${x.w || L(FORMS[x.form])}</span>${x.lvl && html`<${LevelTag} lvl=${x.lvl} />`}</div><div class="t-label-14 muted">${t('test.last', x)}</div></div>
    <${ShareRing} a=${x.ok} b=${x.t} cls="prog--test" /></div>`)}</div></div>`;

// round — { qs, marks, miss, prev, only }; set — «Мои ошибки» или «Выученные слова»: там всё вперемешку, разбора по правилам нет. onRestart(список) — повторить только ошибки, onRestart(null) — новый тест
export function DrillDone({ course, set, round, onRestart, onFinish }) {
  const { qs, marks, miss, prev, only } = round, lang = ttsLang(course);
  const r = marks.filter(Boolean).length, n = qs.length, pct = r / n;
  const parts = only || set ? null : breakdown(qs, marks);
  const list = parts && parts[0].w ? [] : [...new Map(miss.map((x) => x.hit || { w: x.answer, tr: x.why, lvl: x.ruleLvl, rule: true }).map((x) => [x.w, x])).values()];
  return html`<${Screen} cls=${cx('screen--done', !list.length && !parts && 'screen--center')} tone="none" bottom=${html`<div class="done-actions">
      <${Button} label=${L(miss.length ? T.mistakes : T.again)} onClick=${() => onRestart(miss.length ? miss : null)} />
      <button class="link-btn t-title-m" onClick=${onFinish}>${L(T.finish)}</button></div>`}>
    <div class="done quiz-done">
      <${Ring} value=${r} total=${n} caption=${L(T.of, { t: n })} />
      <div class="done__head"><h1 class="t-heading-h1">${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.more)}</h1>
        ${prev && html`<p class="t-body-16 muted">${L(T.last, prev)}</p>`}</div>
      ${parts && html`<${Parts} rows=${parts} lang=${lang} />`}
      ${list.length > 0 && html`<div class="quiz-review"><div class="t-overline muted" ...${asHead(2)}>${L(T.review)}</div>
        <div class="card quiz-review__card">${list.map((x) => html`<div key=${x.w} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word"><span class="t-label-17" lang=${lang}>${x.w}</span><${LevelTag} lvl=${x.lvl} /></div>
          ${x.tr && html`<div class="t-label-14 muted">${plain(L(x.tr)).split('\n')[0]}</div>`}</div>${!x.rule && html`<${SpeakButton} text=${x.say || x.w} lang=${lang} />`}</div>`)}</div></div>`}
    </div>
  </${Screen}>`;
}
