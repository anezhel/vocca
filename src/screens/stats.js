// «Прогресс» (Figma 2.6L). В «Ленте» это вкладка меню, в «Списке» и «Мозаике» внизу «Практики» стоит карточка уровней, она открывает эту страницу.
// С 25.12.2026 (вариант A «Карточки»): неделя по дням, дни подряд и выученные слова, все тесты вместе, слабые места, уровни.
import { html } from '../../lib/preact-htm.js';
import { LEVELS } from '../content/index.js';
import { t, L, plural, pn, num, uiLang } from '../i18n/index.js';
import { ttsLang } from '../core/words.js';
import { learnedStats, streak, weekStats } from '../core/stats.js';
import { allTests, weakSpots } from '../core/test-state.js';
import { Screen, TopBar, Title, SettingsRow, Overline, Icon, cx, nb, asText, asHead, useKeepScroll } from '../ui/kit.js';
import { practiceView, openItem } from './topics.js';

// доля в процентах: 245 из 3 447 → «7%»; меньше половины процента, но не ноль → «<1%»
export const share = (a, b) => (!a || !b ? 0 : (a / b) * 100);
export const pctText = (v) => (v > 0 && v < 0.5 ? '<1%' : `${Math.round(v)}%`);
const wordsPerLevel = (course) => Object.fromEntries(LEVELS.map((l) => [l, course.words.filter((w) => w.lvl === l).length]));

// Доля выученных слов по уровням. onOpen — заголовок открывает «Прогресс» целиком («Практика» в «Списке» и «Мозаике»)
export function LevelStats({ course, title, onOpen }) {
  const { byLevel } = learnedStats(course), per = wordsPerLevel(course);
  const head = html`<span class="t-label-16-strong" ...${asHead(2)}>${title}</span>`;
  return html`<div class="card learned-levels">
    ${onOpen ? html`<button class="learned-levels__top learned-levels__open" onClick=${onOpen}>${head}<${Icon} name="chevron-right" size=${20} /></button>` : html`<div class="learned-levels__top">${head}</div>`}
    <div class="level-bars">${LEVELS.map((l) => {
      const v = share(byLevel[l], per[l]);
      return html`<div key=${l} class="level-bars__row" ...${asText(`${l}: ${pctText(v)}`)}><span class="t-label-13-strong level-bars__lvl">${l}</span>
        <span class="level-bars__track">${v > 0 && html`<i data-level=${l} style=${`width:${Math.max(v, 8)}%`}></i>`}</span>
        <span class="t-label-13-strong level-bars__pct">${pctText(v)}</span></div>`;
    })}</div></div>`;
}

// Неделя: сумма, сравнение с прошлой и столбик на каждый день. Высота — от самого большого дня, но не меньше 10 слов: одно слово не займёт весь столбик
const BAR = 88;
function Week() {
  const { days, today, total, prev } = weekStats(), top = Math.max(10, ...days);
  const name = (i, weekday) => new Intl.DateTimeFormat(uiLang(), { weekday }).format(new Date(2024, 0, 1 + i));   // 1 января 2024 — понедельник
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const words = t('progress.week', { w: plural(total, 'words') }), chip = total > prev && prev ? t('progress.more', { n: num(total - prev) }) : prev ? t('progress.was', { n: num(prev) }) : '';
  return html`<section class="card week">
    <div class="week__head" ...${asText([`${num(total)} ${words}`, chip].filter(Boolean).join(', '))}><div class="week__sum"><div class="t-stat-l">${num(total)}</div><div class="t-label-14 muted">${words}</div></div>
      ${chip && html`<span class=${cx('week__chip t-label-13-strong', total > prev && 'week__chip--up')}>${chip}</span>`}</div>
    <div class="week__days">${days.map((n, i) => html`<div key=${i} class=${cx('week__day', i === today && 'is-today', i > today && 'is-next')} ...${i > today ? { 'aria-hidden': 'true' } : asText(`${name(i, 'long')}, ${pn(n, 'words')}`)}>
      <span class="t-label-12-medium week__n">${n > 0 && num(n)}</span><i style=${n > 0 ? `height:${Math.max(10, Math.round((n / top) * BAR))}px` : null}></i>
      <span class="t-label-12 week__name">${cap(name(i, 'short').replace('.', ''))}</span></div>`)}</div></section>`;
}

const Fact = ({ n, text, tone }) => html`<div class=${`fact fact--${tone}`} ...${asText(`${num(n)} ${text}`)}><span class="t-stat-m">${num(n)}</span><span class="t-label-14">${text}</span></div>`;

// Все тесты вместе: доля верных ответов от всех заданий курса, нажатие открывает выбор теста
function Tests({ course, go }) {
  const { ok, t: all, tried } = allTests(course), c = 2 * Math.PI * 34.5;
  return html`<button class="tests-card" onClick=${() => go('drill-pick')}>
    <span class="tests-card__ring"><svg viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="34.5" />
      ${ok > 0 && html`<circle class="tests-card__arc" cx="38" cy="38" r="34.5" stroke-dasharray=${`${Math.max(0.02, ok / all) * c} ${c}`} transform="rotate(-90 38 38)" />`}</svg>
      <span class="t-label-17" aria-hidden="true">${pctText(share(ok, all))}</span></span>
    <span class="tests-card__text"><span class="t-title-l">${t('progress.tests')}</span><span class="t-label-14">${tried ? t('test.last', { ok: num(ok), t: num(all) }) : t('progress.none')}</span></span>
    <${Icon} name="arrow-right" size=${20} /></button>`;
}

// Слабые места: правило открывает свою страницу (там и тест), подборка — сразу тест, прошлые ошибки в нём первые
function Weak({ course, go }) {
  const list = weakSpots(course);
  return list.length > 0 && html`<section><${Overline}>${t('progress.weak')}</${Overline}>
    <div class="card settings-card">${list.map(({ g, rule, n, lvl }) => html`<${SettingsRow} key=${rule ? rule.name : g.id} title=${rule && !rule.title ? html`<span lang=${ttsLang(course)}>${nb(rule.name)}</span>` : L((rule || g).title)} sub=${pn(n, 'mistakes')} lvl=${lvl}
      onClick=${() => (rule ? openItem(course, go, { g, rule }) : go('drill', { group: g.id }))} />`)}</div></section>`;
}

export function Stats({ course, route = {}, go: go0, back }) {
  const go = useKeepScroll(route, go0), tab = practiceView() === 'lenta', days = streak(), { total } = learnedStats(course);
  return html`<${Screen} cls=${cx('screen--tab screen--stats', !tab && !route.seen && 'screen--from-right')}>
    ${tab ? html`<div class="top-space"></div>` : html`<${TopBar} onBack=${back} />`}<${Title} main=${t('nav.stats')} />
    <${Week} />
    <div class="facts"><${Fact} n=${days} text=${t('today.statStreak', { d: plural(days, 'days') })} tone="peach" /><${Fact} n=${total} text=${t('progress.learned', { w: plural(total, 'words') })} tone="mint" /></div>
    <${Tests} course=${course} go=${go} />
    <${Weak} course=${course} go=${go} />
    <${LevelStats} course=${course} title=${t('today.statsLevels')} /></${Screen}>`;
}
