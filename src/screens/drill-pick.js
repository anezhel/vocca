// Выбор теста: 3.28 — подборки, 3.24 — темы грамматики по уровням; в каждом блоке под темами «Повторить выученное» и «Исправить ошибки». Сам тест — drill.js.
import { html } from '../../lib/preact-htm.js';
import { L, t, pn, num } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress } from '../core/store.js';
import { Screen, Overline, Icon, cx } from '../ui/kit.js';
import { TopicRow, testLine } from '../ui/test-button.js';
import { testGroups } from '../core/quiz-groups.js';
import { grammarTopics, lvlOf, learnedOf, mistakesOf } from '../core/quiz.js';
import { topicTest, testState, rightIn } from '../core/test-state.js';
import { LevelHead } from './topics.js';

// Тесты не по теме: их названия в итоге теста
export const SETS = { learned: { uk: 'Вивчене', ru: 'Выученное', en: 'Learned' }, mistakes: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' } };
const T = {
  // На кнопках — действие (26.12.2026); в итоге теста — названия из SETS
  learned: { uk: 'Повторити вивчене', ru: 'Повторить выученное', en: 'Review learned' },
  mistakes: { uk: 'Виправити помилки', ru: 'Исправить ошибки', en: 'Fix mistakes' },
  learnedNone: { uk: 'Вивченого поки немає', ru: 'Выученного пока нет', en: 'Nothing to review yet' },
  errorsNone: { uk: 'Помилок поки немає', ru: 'Ошибок пока нет', en: 'No mistakes yet' },
  none: { uk: 'поки немає', ru: 'пока нет', en: 'none yet' },
  lessons: { uk: 'Слова із занять', ru: 'Слова из занятий', en: 'Words from lessons' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
};
// Шапка — карточка рядом с «Назад», как на экране уровня; градиента на фоне нет (26.12.2026)
const head = (kind, sub, back) => html`<${LevelHead} x=${{ act: true, icon: 'question', title: t('today.trainer'), kind, sub }} back=${back} />`;
// Две кнопки блока: иконка, название и сколько там сейчас; пусто — серая, нажатие скажет почему
function BlockActions({ course, block, go, toast }) {
  const known = learnedOf(course, block).length, bad = mistakesOf(course, block).length, topics = LEVELS.includes(block) || block === 'tenses';
  return html`<div class="block-acts">${[
    { id: 'learned', icon: 'check', n: known, all: pn(known, topics ? 'topics' : 'words'), side: topics ? pn(known, 'topics') : num(known), none: T.learnedNone },
    { id: 'mistakes', icon: 'refresh', n: bad, all: pn(bad, 'mistakes'), side: num(bad), none: T.errorsNone },
  ].map((x) => html`<button key=${x.id} class=${cx('block-act', `block-act--${x.id}`, !x.n && 'is-empty')} aria-label=${`${L(T[x.id])}, ${x.n ? x.all : L(T.none)}`} onClick=${() => (x.n ? go('drill', { set: x.id, block }) : toast && toast(L(x.none)))}>
    <${Icon} name=${x.icon} size=${18} /><span class="t-label-14-strong block-act__name">${L(T[x.id])}</span><span class="t-label-13">${x.n ? x.side : L(T.none)}</span></button>`)}</div>`;
}
// Слова из «Учить слова» и «Таблица времён» тем на этих страницах не имеют: их блок — только кнопки, и только когда есть что повторять
const Extra = ({ title, ...x }) => (learnedOf(x.course, x.block).length + mistakesOf(x.course, x.block).length > 0) && html`<${Overline}>${title}</${Overline}><div class="card topic-list topic-list--acts"><${BlockActions} ...${x} /></div>`;

// 3.24 · Выбор темы граматики: блоки «Рівень A1» … C1, строка — тема, лучший результат, шеврон
export function GrammarPick({ course, route = {}, go, back, toast }) {
  const sec = route.section === 'tenses' ? 'tenses' : 'grammar';   // из «Часів» — только Present / Past / Future Tense, без уровней
  const tps = grammarTopics(course, sec);
  const open = (x) => go('drill', x.group ? { group: x.group.id } : { topic: x.topic.id });
  const blocks = sec === 'tenses' ? [{ l: null, items: tps }] : LEVELS.map((l) => ({ l, items: tps.filter((tp) => lvlOf(course, tp) === l) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right" tone="none">
    ${head(t(sec === 'tenses' ? 'today.tenses' : 'today.grammar'), pn(tps.length, 'topics'), back)}
    ${blocks.map(({ l, items }) => html`${l && html`<${Overline}>${t('today.level', { l })}</${Overline}>`}
      <div class="card topic-list">${items.map((tp) => { const x = topicTest(course, tp), s = testState(course, x); return html`<${TopicRow} key=${tp.id} title=${L(tp.title)} d=${{ a: s.ok, b: s.t, cls: 'prog--test' }}
        test=${s.on || s.last ? testLine(course, x) : L(T.never)} onClick=${() => open(x)} />`; })}<${BlockActions} course=${course} block=${l || 'tenses'} go=${go} toast=${toast} /></div>`)}
    ${sec === 'grammar' && html`<${Extra} title=${t('today.tenses')} course=${course} block="tenses" go=${go} toast=${toast} />`}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back, toast }) {
  // «Правильно 3, всего 18» и кольцо — как в списке темы
  const { tested, mistakes } = progress(course.id), result = (g) => { const ok = rightIn(course, g), n = g.items.length, tried = g.items.some((x) => `${g.id}/${x.id}` in tested || `${g.id}/${x.id}` in mistakes); return { d: { a: ok, b: n, cls: 'prog--test' }, test: tried ? t('test.last', { ok, t: n }) : L(T.never) }; };
  const groups = testGroups(course);
  const blocks = (course.topics || []).map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right" tone="none">
    ${head(t('nav.words'), pn(groups.length, 'collections'), back)}
    ${blocks.map(({ tp, items }) => html`<${Overline}>${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</${Overline}>
      <div class="card topic-list">${items.map((g) => html`<${TopicRow} key=${g.id} title=${L(g.title)} ...${result(g)}
        onClick=${() => go('drill', { group: g.id })} />`)}<${BlockActions} course=${course} block=${tp.id} go=${go} toast=${toast} /></div>`)}
    <${Extra} title=${L(T.lessons)} course=${course} block="words" go=${go} toast=${toast} />
  </${Screen}>`;
}
