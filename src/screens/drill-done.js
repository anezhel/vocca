// 3.32 · Итог теста (25.12.2026, Figma, вариант B): фиолетовая карточка с кольцом, три числа, ниже — плитки правил (3.38),
// форм глагола (3.39) или слова, которые стоит повторить. Плитка правила открывает его страницу, «Назад» возвращает к итогу.
import { html, useState } from '../../lib/preact-htm.js';
import { L, t, plural, pn } from '../i18n/index.js';
import { ttsLang } from '../core/words.js';
import { plain } from '../core/gap.js';
import { ROUND } from '../core/gap.js';
import { learnedOf, mistakesOf, findRule } from '../core/quiz.js';
import { breakdown, rightIn } from '../core/test-state.js';
import { LEVELS } from '../content/index.js';
import { verbForms } from '../core/verbs.js';
import { Screen, TopBar, Button, SpeakButton, LevelTag, Stat, Icon, cx, nb, asHead, asText, useKeepScroll } from '../ui/kit.js';
import { Bar, tilesOf, tensesTile, topicsOf, openItem } from './topics.js';

const T = {
  review: { uk: 'ВАРТО ПОВТОРИТИ', ru: 'СТОИТ ПОВТОРИТЬ', en: 'WORTH REVIEWING' },
  byRule: { uk: 'ЗА ПРАВИЛАМИ', ru: 'ПО ПРАВИЛАМ', en: 'BY RULE' },
  oneRule: { uk: 'ПРАВИЛО', ru: 'ПРАВИЛО', en: 'RULE' },
  byForm: { uk: 'ЗА ФОРМАМИ', ru: 'ПО ФОРМАМ', en: 'BY FORM' },
  again: { uk: 'Ще раз', ru: 'Ещё раз', en: 'Try again' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки', en: 'Repeat mistakes' },
  finish: { uk: 'Закінчити', ru: 'Закончить', en: 'Finish' },
  of: { uk: 'з {t}', ru: 'из {t}', en: 'of {t}' },
  great: { uk: 'Чудово!', ru: 'Отлично!', en: 'Excellent!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!', en: 'Good result!' },
  tryMore: { uk: 'Спробуй ще раз', ru: 'Попробуй ещё раз', en: 'Try once more' },
  clean: { uk: 'Без помилок', ru: 'Без ошибок', en: 'No mistakes' },
  few: { uk: 'Нові вивчені слова потраплять у наступний тест', ru: 'Новые выученные слова попадут в следующий тест', en: 'New known words will join the next test' },   // выучено не больше, чем в одном тесте: других слов пока нет
  others: { uk: 'Наступний тест візьме інші слова', ru: 'Следующий тест возьмёт другие слова', en: 'The next test will take other words' },
  twice: { uk: 'Слово зникне з помилок після двох правильних відповідей', ru: 'Слово уйдёт из ошибок после двух верных ответов', en: 'A word leaves your mistakes after two correct answers' },
  showMore: { uk: 'Показати ще {n}', ru: 'Показать ещё {n}', en: 'Show {n} more' },
  // подписи под числами: сколько к прошлому разу и какая доля верных ответов во всём разделе
  toLast: { uk: 'до минулого', ru: 'к прошлому', en: 'vs last time' },
  tenses: { uk: 'усіх часів', ru: 'всех времён', en: 'of all tenses' },
  level: { uk: 'рівня {l}', ru: 'уровня {l}', en: 'of level {l}' },
  group: { uk: 'добірки', ru: 'подборки', en: 'of the list' },
  verbs: { uk: 'дієслів', ru: 'глаголов', en: 'of the verbs' },
  left: { uk: 'залишилось', ru: 'осталось', en: 'left' },
  known: { uk: 'вивчено', ru: 'выучено', en: 'known words' },
};
const FEW = 5;   // слов в списке сразу; остальные — «Показать ещё»

// Кольцо 126 на фиолетовом: доля верных — мятная дуга
function Result({ r, n, title }) {
  const c = 2 * Math.PI * 58.5;
  return html`<section class="result">
    <div class="result__ring" ...${asText(t('test.last', { ok: r, t: n }))}><svg viewBox="0 0 126 126" aria-hidden="true"><circle cx="63" cy="63" r="58.5" />
      ${r > 0 && html`<circle class="result__arc" cx="63" cy="63" r="58.5" stroke-dasharray=${`${(r / n) * c} ${c}`} transform="rotate(-90 63 63)" />`}</svg>
      <div class="result__num"><span class=${cx('t-number-l', r > 99 && 'result__long')}>${r}</span><span class="t-label-13">${L(T.of, { t: n })}</span></div></div>
    <div class="result__text"><h2 class="t-heading-h2">${title}</h2><div class="t-label-13" aria-hidden="true">${t('test.last', { ok: r, t: n })}</div></div></section>`;
}

// Плитка правила или формы: чем меньше верных, тем теплее цвет; без ошибок — мятная с галочкой
const toneOf = (x) => (x.ok === x.t ? 'mint' : x.ok / x.t >= 0.8 ? 'lime' : x.ok / x.t >= 0.6 ? 'peach' : 'coral');
function Part({ x, group, lang, onClick }) {
  const bad = x.t - x.ok, form = !x.w && verbForms(group)[x.form], body = html`<span class="tile__top">${x.w ? html`<${LevelTag} lvl=${x.lvl} size="white" />` : html`<span class="level-tag level-tag--white">${form.tag}</span>`}
      ${(onClick || !bad) && html`<${Icon} name=${bad ? 'chevron-right' : 'check'} size=${18} />`}</span>
    <span class="tile__text"><span class="tile__title" lang=${x.w && !x.title ? lang : undefined}>${x.title ? L(x.title) : x.w ? nb(x.w) : L(form.name)}</span><span class="t-label-13">${bad ? pn(bad, 'mistakes').replace('\u00a0', ' ') : L(T.clean)}</span><${Bar} share=${x.ok / x.t} /></span>`;
  const cls = cx('tile part-tile', 'tile--' + toneOf(x));
  return onClick ? html`<button class=${cls} onClick=${onClick}>${body}</button>` : html`<div class=${cls}>${body}</div>`;
}

// Три числа: ошибки, разница с прошлым разом, доля верных ответов в разделе (у ошибок — сколько осталось, у выученных — сколько их)
function numbers(course, { set, block, topic, group }, { marks, prev, only }) {
  const n = marks.length, r = marks.filter(Boolean).length, d = prev && prev.t === n && !only ? r - prev.n : null;
  const pct = (v) => `${Math.max(v > 0 ? 1 : 0, Math.round(v * 100))}%`, tp = topic || (group && (course.topics || []).find((x) => x.id === group.topic));
  const list = [{ v: n - r, l: plural(n - r, 'mistakes') }];
  if (d != null) list.push({ v: d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '±0', l: L(T.toLast) });
  const sec = tp && tp.section;
  if (set) list.push(set === 'learned' ? { v: learnedOf(course, block).length, l: LEVELS.includes(block) || block === 'tenses' ? plural(learnedOf(course, block).length, 'topics') : L(T.known) } : { v: mistakesOf(course, block).length, l: L(T.left) });
  else if (sec === 'tenses') list.push({ v: pct(tensesTile(course).share), l: L(T.tenses) });
  else if (sec === 'grammar') { const { lvl } = topicsOf(course, 'grammar').find((b) => b.id === tp.id), tile = tilesOf(course, 'grammar').find((x) => x.id === lvl); list.push({ v: pct(tile.share), l: L(T.level, { l: lvl }) }); }
  else list.push({ v: pct(rightIn(course, group) / group.items.length), l: L(group.type === 'irregular' ? T.verbs : T.group) });
  return list;
}

// x — { set, topic, group }; round — { qs, marks, miss, prev, only }. onRestart(список) — повторить только ошибки, onRestart(null) — новый тест
export function DrillDone({ course, x, title, round, route, go: go0, onRestart, onFinish }) {
  const go = useKeepScroll(route, go0), [all, setAll] = useState(false);
  const { qs, marks, miss } = round, lang = ttsLang(course);
  const r = marks.filter(Boolean).length, n = qs.length, pct = r / n;
  const parts = x.set ? null : breakdown(qs, marks), rules = parts && parts[0].w;
  const words = rules ? [] : [...new Map(miss.map((q) => q.hit || { w: q.answer, tr: q.why, lvl: q.ruleLvl, rule: true }).map((w) => [w.w, w])).values()];
  const list = all || words.length <= FEW + 2 ? words : words.slice(0, FEW);
  const open = (name) => openItem(course, go, findRule(course, name));
  const stats = numbers(course, x, round);
  return html`<${Screen} tone="sky" bottom=${html`<div class="done-actions">
      <${Button} label=${L(miss.length ? T.mistakes : T.again)} onClick=${() => onRestart(miss.length ? miss : null)} />
      <button class="link-btn t-title-m" onClick=${onFinish}>${L(T.finish)}</button></div>`}>
    <${TopBar} onClose=${onFinish} title=${title} />
    <div class="quiz-done">
      <${Result} r=${r} n=${n} title=${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.tryMore)} />
      <div class="stats" style=${`grid-template-columns:repeat(${stats.length},1fr)`}>${stats.map((s) => html`<${Stat} key=${s.l} value=${s.v} label=${s.l} />`)}</div>
      ${parts && html`<div class="t-overline muted quiz-done__head" ...${asHead(2)}>${L(rules ? (parts.length > 1 ? T.byRule : T.oneRule) : T.byForm)}</div>
        <div class=${cx('tiles part-tiles', !rules && 'part-tiles--3')}>${parts.map((p) => html`<${Part} key=${p.w || p.form} x=${p} group=${x.group} lang=${lang} onClick=${rules && (() => open(p.w))} />`)}</div>`}
      ${!parts && !miss.length && html`<div class="tile tile--mint part-tile part-tile--note"><span class="tile__top"><span class="tile__title">${L(T.clean)}</span><${Icon} name="check" size=${18} /></span><span class="t-label-13">${L(x.set === 'mistakes' ? T.twice : x.set === 'learned' && x.block === 'words' && learnedOf(course, 'words').length <= ROUND ? T.few : T.others)}</span></div>`}
      ${list.length > 0 && html`<div class="t-overline muted quiz-done__head" ...${asHead(2)}>${L(T.review)}</div>
        <div class="card quiz-review">${list.map((w) => html`<div key=${w.w} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word"><span class="t-label-17" lang=${lang}>${w.w}</span><${LevelTag} lvl=${w.lvl} /></div>
          ${w.tr && html`<div class="t-label-14 muted">${plain(L(w.tr)).split('\n')[0]}</div>`}</div>${!w.rule && html`<${SpeakButton} text=${w.say || w.w} lang=${lang} />`}</div>`)}
          ${list.length < words.length && html`<button class="quiz-review__more t-label-16-strong" onClick=${() => setAll(true)}>${L(T.showMore, { n: words.length - list.length })}</button>`}</div>`}
    </div>
  </${Screen}>`;
}
