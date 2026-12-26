// Выбор теста: 3.28 — «Выученные слова», «Мои ошибки» и подборки, 3.24 — темы грамматики по уровням. Сам тест — drill.js.
import { html } from '../../lib/preact-htm.js';
import { L, t, pn } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress } from '../core/store.js';
import { Screen, Overline, Icon, cx } from '../ui/kit.js';
import { TopicRow, testLine } from '../ui/test-button.js';
import { testGroups } from '../core/quiz-groups.js';
import { grammarTopics, learnedToAsk, mistakesOf } from '../core/quiz.js';
import { topicTest, testState, rightIn } from '../core/test-state.js';
import { LevelHead } from './topics.js';

// Тесты не по теме: их названия — и на плитках, и в итоге теста
export const SETS = { learned: { uk: 'Вивчені слова', ru: 'Выученные слова', en: 'Known words' }, mistakes: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' } };
const T = {
  // На плитках — действие (26.12.2026); в итоге теста — названия из SETS
  learned: { uk: 'Повторити вивчене', ru: 'Повторить выученное', en: 'Review known words' },
  mistakes: { uk: 'Виправити помилки', ru: 'Исправить ошибки', en: 'Fix mistakes' },
  learnedNone: { uk: 'Вивчених слів поки немає', ru: 'Выученных слов пока нет', en: 'No known words yet' },
  errorsNone: { uk: 'Помилок поки немає', ru: 'Ошибок пока нет', en: 'No mistakes yet' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
};
// Шапка — карточка рядом с «Назад», как на экране уровня; градиента на фоне нет (26.12.2026)
const head = (kind, sub, back) => html`<${LevelHead} x=${{ act: true, icon: 'question', title: t('today.trainer'), kind, sub }} back=${back} />`;
const lvlOf = (course, tp) => {
  const its = course.groupList.filter((g) => g.topic === tp.id).flatMap((g) => g.items || []);
  return LEVELS.find((l) => its.some((it) => it.lvl === l)) || LEVELS[0];
};

// 3.24 · Выбор темы граматики: блоки «Рівень A1» … C1, строка — тема, лучший результат, шеврон
export function GrammarPick({ course, route = {}, go, back }) {
  const sec = route.section === 'tenses' ? 'tenses' : 'grammar';   // из «Часів» — только Present / Past / Future Tense, без уровней
  const tps = grammarTopics(course, sec);
  const open = (x) => go('drill', x.group ? { group: x.group.id } : { topic: x.topic.id });
  const blocks = sec === 'tenses' ? [{ l: null, items: tps }] : LEVELS.map((l) => ({ l, items: tps.filter((tp) => lvlOf(course, tp) === l) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right" tone="none">
    ${head(t(sec === 'tenses' ? 'today.tenses' : 'today.grammar'), pn(tps.length, 'topics'), back)}
    ${blocks.map(({ l, items }) => html`${l && html`<${Overline}>${t('today.level', { l })}</${Overline}>`}
      <div class="card topic-list">${items.map((tp) => { const x = topicTest(course, tp), s = testState(course, x); return html`<${TopicRow} key=${tp.id} title=${L(tp.title)} d=${{ a: s.ok, b: s.t, cls: 'prog--test' }}
        test=${s.on || s.last ? testLine(course, x) : L(T.never)} onClick=${() => open(x)} />`; })}</div>`)}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back, toast }) {
  const known = learnedToAsk(course).length, bad = mistakesOf(course).length;
  // «Правильно 3, всего 18» и кольцо — как в списке темы
  const { tested, mistakes } = progress(course.id), result = (g) => { const ok = rightIn(course, g), n = g.items.length, tried = g.items.some((x) => `${g.id}/${x.id}` in tested || `${g.id}/${x.id}` in mistakes); return { d: { a: ok, b: n, cls: 'prog--test' }, test: tried ? t('test.last', { ok, t: n }) : L(T.never) }; };
  const groups = testGroups(course);
  const blocks = (course.topics || []).map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right" tone="none">
    ${head(t('nav.words'), pn(groups.length, 'collections'), back)}
    <div class="tiles quiz-tiles">${[
      { id: 'learned', icon: 'check', tone: 'lavender', title: L(T.learned), sub: known ? pn(known, 'words') : L(T.learnedNone), off: !known && L(T.learnedNone) },
      { id: 'mistakes', icon: 'refresh', tone: 'coral', title: L(T.mistakes), sub: bad ? pn(bad, 'mistakes') : L(T.errorsNone), off: !bad && L(T.errorsNone) }]
    .map((x) => html`<button key=${x.id} class=${cx('tile', 'tile--' + x.tone, x.off && 'tile--off')} onClick=${() => (x.off ? toast(x.off) : go('drill', { set: x.id }))}>
      <span class="tile__icon"><${Icon} name=${x.icon} size=${20} /></span>
      <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${x.sub}</span></span></button>`)}</div>
    ${blocks.map(({ tp, items }) => html`<${Overline}>${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</${Overline}>
      <div class="card topic-list">${items.map((g) => html`<${TopicRow} key=${g.id} title=${L(g.title)} ...${result(g)}
        onClick=${() => go('drill', { group: g.id })} />`)}</div>`)}
  </${Screen}>`;
}
