// Выбор теста: 3.28 — «Выученные слова», «Мои ошибки» и подборки, 3.24 — темы грамматики по уровням. Сам тест — drill.js.
import { html } from '../../lib/preact-htm.js';
import { L, t, pn } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress } from '../core/store.js';
import { Screen, TopBar, SettingsRow, Overline, Icon, cx } from '../ui/kit.js';
import { ROUND } from '../core/gap.js';
import { testLine } from '../ui/test-button.js';
import { drillable } from '../core/quiz-groups.js';
import { grammarTopics, learnedWords, mistakesOf } from '../core/quiz.js';
import { topicTest, testState } from '../core/test-state.js';

// Тесты не по теме: их названия — и на плитках, и в итоге теста
export const SETS = { learned: { uk: 'Вивчені слова', ru: 'Выученные слова', en: 'Known words' }, mistakes: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' } };
const T = {
  title: { uk: 'Тест', ru: 'Тест', en: 'Test' },   // раньше «Тренажер», «Перевір себе»; кнопка — «Пройти тест» (24.12.2026)
  learnedSub: { uk: '{n} із {t}', ru: '{n} из {t}', en: '{n} of {t}' },
  learnedFew: { uk: 'Від 4 слів', ru: 'От 4 слов', en: 'From 4 words' },
  learnedNone: { uk: 'Познач «Уже знаю» хоча б 4 слова — тоді їх можна буде перевірити', ru: 'Отметь «Уже знаю» хотя бы 4 слова — тогда их можно будет проверить', en: 'Mark at least 4 words “I know it” to test them' },
  errorsNone: { uk: 'Помилок немає', ru: 'Ошибок нет', en: 'No mistakes' },
  best: { uk: 'Найкраще: {n} / {t}', ru: 'Лучшее: {n} / {t}', en: 'Best: {n} / {t}' },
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
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    ${blocks.map(({ l, items }) => html`${l && html`<${Overline}>${t('today.level', { l })}</${Overline}>`}
      <div class="card settings-card">${items.map((tp) => { const x = topicTest(course, tp), s = testState(course, x); return html`<${SettingsRow} key=${tp.id} title=${L(tp.title)} light
        sub=${s.on || s.last ? testLine(course, x) : L(T.never)} onClick=${() => open(x)} />`; })}</div>`)}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back, toast }) {
  const known = learnedWords(course).length, bad = mistakesOf(course).length;
  const { best } = progress(course.id), verbs = (g) => { const s = g.type === 'irregular' && testState(course, { group: g }); return s && (s.on || s.last) && testLine(course, { group: g }); };
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    <div class="tiles quiz-tiles">${[
      { id: 'learned', icon: 'check', tone: 'lavender', title: L(SETS.learned), sub: known < 4 ? L(T.learnedFew) : L(T.learnedSub, { n: Math.min(ROUND, known), t: known }), off: known < 4 && L(T.learnedNone) },
      { id: 'mistakes', icon: 'refresh', tone: 'coral', title: L(SETS.mistakes), sub: bad ? pn(bad, 'mistakes') : L(T.errorsNone), off: !bad && L(T.errorsNone) }]
    .map((x) => html`<button key=${x.id} class=${cx('tile', 'tile--' + x.tone, x.off && 'tile--off')} onClick=${() => (x.off ? toast(x.off) : go('drill', { set: x.id }))}>
      <span class="tile__icon"><${Icon} name=${x.icon} size=${20} /></span>
      <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${x.sub}</span></span></button>`)}</div>
    ${blocks.map(({ tp, items }) => html`<${Overline}>${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</${Overline}>
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} light
        sub=${verbs(g) ? verbs(g) : best[g.id] != null ? L(T.best, { n: best[g.id], t: ROUND }) : L(T.never)} onClick=${() => go('drill', { group: g.id })} />`)}</div>`)}
  </${Screen}>`;
}
