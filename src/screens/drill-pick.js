// Выбор теста: 3.28 — «Выученные слова», «Мои ошибки» и подборки, 3.24 — темы грамматики по уровням. Сам тест — drill.js.
import { html } from '../../lib/preact-htm.js';
import { L, t, pn } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress } from '../core/store.js';
import { Screen, TopBar, Overline, Icon, cx } from '../ui/kit.js';
import { ROUND } from '../core/gap.js';
import { TopicRow, testLine } from '../ui/test-button.js';
import { drillable } from '../core/quiz-groups.js';
import { grammarTopics, learnedWords, mistakesOf } from '../core/quiz.js';
import { topicTest, testState, rightIn } from '../core/test-state.js';

// Тесты не по теме: их названия — и на плитках, и в итоге теста
export const SETS = { learned: { uk: 'Вивчені слова', ru: 'Выученные слова', en: 'Known words' }, mistakes: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' } };
const T = {
  title: { uk: 'Тест', ru: 'Тест', en: 'Test' },   // раньше «Тренажер», «Перевір себе»; кнопка — «Пройти тест» (24.12.2026)
  learnedSub: { uk: '{n} із {t}', ru: '{n} из {t}', en: '{n} of {t}' },
  learnedFew: { uk: 'Від 4 слів', ru: 'От 4 слов', en: 'From 4 words' },
  learnedNone: { uk: 'Познач «Уже знаю» хоча б 4 слова — тоді їх можна буде перевірити', ru: 'Отметь «Уже знаю» хотя бы 4 слова — тогда их можно будет проверить', en: 'Mark at least 4 words “I know it” to test them' },
  errorsNone: { uk: 'Помилок немає', ru: 'Ошибок нет', en: 'No mistakes' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
};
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
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} title=${L(T.title)} />
    ${blocks.map(({ l, items }) => html`${l && html`<${Overline}>${t('today.level', { l })}</${Overline}>`}
      <div class="card topic-list">${items.map((tp) => { const x = topicTest(course, tp), s = testState(course, x); return html`<${TopicRow} key=${tp.id} title=${L(tp.title)} d=${{ a: s.ok, b: s.t, cls: 'prog--test' }}
        test=${s.on || s.last ? testLine(course, x) : L(T.never)} onClick=${() => open(x)} />`; })}</div>`)}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back, toast }) {
  const known = learnedWords(course).length, bad = mistakesOf(course).length;
  // «Правильно 3, всего 18» и кольцо — как в списке темы
  const { tested, mistakes } = progress(course.id), result = (g) => { const ok = rightIn(course, g), n = g.items.length, tried = g.items.some((x) => `${g.id}/${x.id}` in tested || `${g.id}/${x.id}` in mistakes); return { d: { a: ok, b: n, cls: 'prog--test' }, test: tried ? t('test.last', { ok, t: n }) : L(T.never) }; };
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} title=${L(T.title)} />
    <div class="tiles quiz-tiles">${[
      { id: 'learned', icon: 'check', tone: 'lavender', title: L(SETS.learned), sub: known < 4 ? L(T.learnedFew) : L(T.learnedSub, { n: Math.min(ROUND, known), t: known }), off: known < 4 && L(T.learnedNone) },
      { id: 'mistakes', icon: 'refresh', tone: 'coral', title: L(SETS.mistakes), sub: bad ? pn(bad, 'mistakes') : L(T.errorsNone), off: !bad && L(T.errorsNone) }]
    .map((x) => html`<button key=${x.id} class=${cx('tile', 'tile--' + x.tone, x.off && 'tile--off')} onClick=${() => (x.off ? toast(x.off) : go('drill', { set: x.id }))}>
      <span class="tile__icon"><${Icon} name=${x.icon} size=${20} /></span>
      <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${x.sub}</span></span></button>`)}</div>
    ${blocks.map(({ tp, items }) => html`<${Overline}>${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</${Overline}>
      <div class="card topic-list">${items.map((g) => html`<${TopicRow} key=${g.id} title=${L(g.title)} ...${result(g)}
        onClick=${() => go('drill', { group: g.id })} />`)}</div>`)}
  </${Screen}>`;
}
