// Экран 2.1 «Практика» (вкладка; до 18.11.2026 — «Сьогодні»): сколько слов пройдено сегодня и минут, цель на день,
// три плитки (дні поспіль · вивчено слів · % курсу), «Вчити слова» → 2.2 «Що тренуємо», «Добірки слів» / «Граматика» — плитки или ленты (topics.js),
// карточка «Статистика» — доля выученных слов по уровням (stats.js; в «Ленте» — отдельная вкладка).
import { html, useState, useEffect } from '../../lib/preact-htm.js';
import { feature } from '../config.js';
import { t, plural, pn, num } from '../i18n/index.js';
import { learnPrefs } from '../core/session.js';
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
  const main = html`<${Button} spring="soft" cls="btn--center" label=${t('today.learnWords')} onClick=${() => go('lesson', { prefs: learnPrefs(course), n: Date.now() })} />`;
  const totalWords = course.words.length;
  const kind = practiceView();
  const [, force] = useState(0);   // «Список»: открыли один раздел — второй сворачивается
  const words = feature('groups') && topicsOf(course, 'words').length > 0;
  const grammar = topicsOf(course, 'grammar').length > 0;
  const TM = course.tenseMatrix;
  const hasTenses = topicsOf(course, 'tenses').length > 0;
  const tensesSub = TM ? [1, 0, 2].map((i) => TM.times[i][1]).join(', ') : t('today.tensesSub');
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
    ${/* в «Ленте» статистика — на своей вкладке (24.12.2026) */ kind !== 'lenta' && html`<${LevelStats} course=${course} title=${t('today.stats')} />`}
  </${Screen}>`;
}

// «Часи» (Figma 3.15b): строка со стрелкой → сразу экран времён с двумя переключателями — Past · Present · Future и
// Simple · Continuous · Perfect · Perfect Continuous (по умолчанию Present Simple). У латышского сетка своя (pack.js tenseMatrix).
const TENSE_MATRIX = { times: [['tense-past', 'Past'], ['tense-present', 'Present'], ['tense-future', 'Future']], aspects: ['Simple', 'Continuous', 'Perfect', 'Perfect Continuous'], first: 'Present Simple' };
function openTenses(course, go) {
  const TM = course.tenseMatrix || TENSE_MATRIX;
  const topics = topicsOf(course, 'tenses');
  const rule = (id, asp) => ((topics.find((b) => b.id === id) || { items: [] }).items.find((x) => x.rule && x.rule.short === asp));
  const aspects = TM.aspects.filter((asp) => TM.times.some(([id]) => rule(id, asp)));
  const all = aspects.flatMap((asp) => TM.times.map(([id]) => rule(id, asp)).filter(Boolean));
  if (!all.length) return;
  const first = all.find((x) => x.rule.name === TM.first) || all[0];
  const ids = Object.fromEntries(TM.times.map(([id, l]) => [l, Object.fromEntries(aspects.map((asp) => [asp, rule(id, asp)?.rule.id]).filter(([, v]) => v))]));
  go('collection', { groups: [...new Set(all.map((x) => x.g.id))], from: first.rule.id, review: true, tabs: true, only: all.map((x) => x.rule.id),
    matrix: { times: TM.times.map(([, l]) => l), aspects, ids }, title: t('today.tenses') });
}

// Aura/Choice row: иконка, название, подпись, стрелка; пружинит стрелка
const Row = ({ icon, title, sub, tone, onClick }) => html`<${SpringButton} cls=${cx('choice-row', tone && 'choice-row--' + tone)} part=".ib--outline" onClick=${onClick}>
  <span class="ib ib--white" style="--ib:48px"><${Icon} name=${icon} size=${22} /></span>
  <span class="choice-row__text"><span class="t-title-l">${title}</span><span class="t-label-13">${sub}</span></span>
  <span class="ib ib--outline" style="--ib:40px"><${Icon} name="arrow-right" size=${20} /></span></${SpringButton}>`;
