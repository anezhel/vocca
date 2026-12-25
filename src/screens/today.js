// Экран 2.1 «Практика» (вкладка; до 18.11.2026 — «Сьогодні»): сколько слов пройдено сегодня и минут, цель на день,
// три плитки (дні поспіль · вивчено слів · % курсу), «Вчити слова» → 2.2 «Що тренуємо», «Добірки слів» / «Граматика» — плитки или ленты (topics.js),
// карточка «Прогресс» — доля выученных слов по уровням, открывает страницу «Прогресс» (stats.js; в «Ленте» это отдельная вкладка).
import { html, useState, useEffect } from '../../lib/preact-htm.js';
import { feature } from '../config.js';
import { t, plural, pn, num } from '../i18n/index.js';
import { learnPrefs, levelsText } from '../core/session.js';
import { learnedStats, streak, todayStats } from '../core/stats.js';
import { Screen, Button, Icon, Stat, cx, SpringButton, asText } from '../ui/kit.js';
import { Flag } from '../ui/flags.js';
import { topicsOf, practiceView, Rail, tensesTile } from './topics.js';
import { LevelStats, share, pctText } from './stats.js';
import { PracticeList } from './practice-list.js';

// Вид «Практика» при возврате: открыли подборку, вернулись — прокрутка, место в лентах и раскрытые списки те же. Помним для этой «Практика»
// в стеке (route.n): переход с нижнего меню или «Закінчити» создаёт новую — она открывается сверху.
const view = { n: null, y: 0, rail: {}, list: {} };

export function Today({ course, go, route = {} }) {
  if (view.n !== route.n) Object.assign(view, { n: route.n, y: 0, rail: {}, list: {} });
  const open = (...a) => { view.y = scrollY; go(...a); };   // запомнить прокрутку перед уходом
  useEffect(() => { if (view.y) { const y = view.y; view.y = 0; requestAnimationFrame(() => scrollTo(0, y)); } }, []);
  const learned = learnedStats(course);
  const days = streak();
  const day = todayStats();
  // Заголовков «Час повторити слова» и «Сьогодні план виконано!» нет (19.11.2026): сверху только флаг языка справа,
  // и всё содержимое поднимается выше. Состояния «Обери рівні» больше нет (06.12.2026): по умолчанию выбраны все уровни, выбор — в настройках.
  // Главная кнопка ведёт на 2.2 «Що тренуємо». Цель на день выполнена — «Вчити ще», иначе «Вчити слова».
  // кнопка всегда «Вчити слова» (просьба дизайнера, 10.12.2026; раньше после цели дня — «Вчити ще»)
  // в скобках после названия — уровни из «Профиля», с которых придут слова (25.12.2026)
  const main = html`<${Button} spring="soft" cls="btn--center" label=${html`<span>${t('today.learnWords')}</span><span class="btn__sub t-label-13">(${levelsText(learnPrefs(course).levels)})</span>`} onClick=${() => go('lesson', { prefs: learnPrefs(course), n: Date.now() })} />`;
  const totalWords = course.words.length;
  const kind = practiceView();
  const [, force] = useState(0);   // «Список»: открыли один раздел — второй сворачивается
  const words = feature('groups') && topicsOf(course, 'words').length > 0;
  const grammar = topicsOf(course, 'grammar').length > 0;
  const TM = course.tenseMatrix;
  const hasTenses = !!TM && topicsOf(course, 'tenses').length > 0;
  const tensesSub = TM && [1, 0, 2].map((i) => TM.times[i][1]).join(', ');
  return html`<${Screen} cls="screen--tab screen--today" tone="today">
    ${/* справа вверху — флаг и код языка, который сейчас учат (24.12.2026; раньше чип «🔥 A2» с окном про уровень) */ ''}
    <div class="today-head"><span class="course-chip" role="img" aria-label=${course.name}><${Flag} course=${course} size=${21} />${course.code}</span></div>
    <div class=${cx('hero hero--today', day.words > 99 && 'hero--wide')} data-start
      ...${asText(`${t('today.passed').replace('\n', ' ')}: ${num(day.words)}, ${pn(day.minutes, 'minutes')}`)}><div class="t-number-xl">${num(day.words)}</div>
      <div class="hero__label"><div class="t-label-16 hero__text">${t('today.passed')}</div>
        <div class="t-label-15 muted">${t('today.about', { n: day.minutes, u: plural(day.minutes, 'minutes') })}</div></div></div>
    <div class="stats">
      <${Stat} value=${num(days)} label=${t('today.statStreak', { d: plural(days, 'days') })} />
      <${Stat} value=${num(learned.total)} label=${t('today.statLearned')} />
      <${Stat} value=${pctText(share(learned.inCourse, totalWords))} label=${t('today.statCourse')} />
    </div>
    <div class="cta-wrap">${main}</div>
    ${/* «Лента» (23.12.2026): сначала «Грамматика», первой карточкой — «Времена», потом «Подборки слов» */ ''}
    ${kind === 'lenta' ? html`${grammar && html`<${Rail} course=${course} section="grammar" title=${t('today.grammar')} go=${open} rail=${view.rail}
        first=${hasTenses && { x: tensesTile(course, tensesSub), run: () => openTenses(course, open) }} />`}
      ${words && html`<${Rail} course=${course} section="words" title=${t('today.collections')} go=${open} rail=${view.rail} />`}`
    : html`<div class="practice-rows">
      ${[words && { section: 'words', icon: 'grid', title: t('today.collections'), sub: t('today.groupsSub') },
        grammar && { section: 'grammar', icon: 'doc', tone: 'sky', title: t('today.grammar'), sub: t('today.grammarSub') }].filter(Boolean)
        .map((r) => (kind === 'list' ? html`<${PracticeList} key=${r.section} ...${r} course=${course} go=${open} mem=${view.list} onChange=${() => force((x) => x + 1)} />`
          : html`<${Row} key=${r.section} ...${r} onClick=${() => open('topics', { section: r.section })} />`))}
      ${hasTenses && html`<${Row} icon="clock" tone="pink" title=${t('today.tenses')} sub=${tensesSub} onClick=${() => openTenses(course, open)} />`}</div>`}
    ${/* в «Ленте» статистика — на своей вкладке (24.12.2026) */ kind !== 'lenta' && html`<${LevelStats} course=${course} title=${t('today.stats')} onOpen=${() => open('stats')} />`}
  </${Screen}>`;
}

// «Таблица времён» (Figma 3.15b): сразу правило, по умолчанию Present Simple; время и вид выбирают в листе из шапки — ui/tense-switch.js.
// Сетка — tenseMatrix в pack.js: в каждой клетке правило темы с таким коротким названием
function openTenses(course, go) {
  const { times, kinds, first } = course.tenseMatrix, topics = topicsOf(course, 'tenses');
  const rule = (id, name) => ((topics.find((b) => b.id === id) || { items: [] }).items.find((x) => x.rule && x.rule.short === name));
  const rows = kinds.map((k) => ({ k, cells: times.map(([id]) => rule(id, k.name)) })), all = rows.flatMap((r) => r.cells).filter(Boolean);
  if (!all.length) return;
  go('collection', { groups: [...new Set(all.map((x) => x.g.id))], from: (all.find((x) => x.rule.name === first) || all[0]).rule.id, review: true, tabs: true, only: all.map((x) => x.rule.id),
    title: t('today.tenses'), matrix: { times: times.map(([, l]) => l), kinds: rows.map(({ k, cells }) => ({ ...k, ids: cells.map((x) => x && x.rule.id) })) } });
}

// Aura/Choice row: иконка, название, подпись, стрелка; пружинит стрелка
const Row = ({ icon, title, sub, tone, onClick }) => html`<${SpringButton} cls=${cx('choice-row', tone && 'choice-row--' + tone)} part=".ib--outline" onClick=${onClick}>
  <span class="ib ib--white" style="--ib:48px"><${Icon} name=${icon} size=${22} /></span>
  <span class="choice-row__text"><span class="t-title-l">${title}</span><span class="t-label-13">${sub}</span></span>
  <span class="ib ib--outline" style="--ib:40px"><${Icon} name="arrow-right" size=${20} /></span></${SpringButton}>`;
