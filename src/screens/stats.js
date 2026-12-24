// «Статистика» (24.12.2026): доля выученных слов по уровням. LevelStats — карточка с полосками:
// в видах «Список» и «Мозаика» она внизу «Практики», в «Ленте» — на отдельной вкладке (экран Stats, Figma 2.6).
import { html } from '../../lib/preact-htm.js';
import { LEVELS } from '../content/index.js';
import { t } from '../i18n/index.js';
import { learnedStats } from '../core/stats.js';
import { Screen, Title, asText, asHead } from '../ui/kit.js';

// доля в процентах: 245 из 3 447 → «7%»; меньше половины процента, но не ноль → «<1%»
export const share = (a, b) => (!a || !b ? 0 : (a / b) * 100);
export const pctText = (v) => (v > 0 && v < 0.5 ? '<1%' : `${Math.round(v)}%`);
const wordsPerLevel = (course) => Object.fromEntries(LEVELS.map((l) => [l, course.words.filter((w) => w.lvl === l).length]));

export function LevelStats({ course, title }) {
  const { byLevel } = learnedStats(course), per = wordsPerLevel(course);
  return html`<div class="card learned-levels">
    <div class="learned-levels__top"><span class="t-label-16-strong" ...${asHead(2)}>${title}</span></div>
    <div class="level-bars">${LEVELS.map((l) => {
      const v = share(byLevel[l], per[l]);
      return html`<div key=${l} class="level-bars__row" ...${asText(`${l}: ${pctText(v)}`)}><span class="t-label-13-strong level-bars__lvl">${l}</span>
        <span class="level-bars__track">${v > 0 && html`<i data-level=${l} style=${`width:${Math.max(v, 8)}%`}></i>`}</span>
        <span class="t-label-13-strong level-bars__pct">${pctText(v)}</span></div>`;
    })}</div></div>`;
}

export const Stats = ({ course }) => html`<${Screen} cls="screen--tab screen--grey">
  <div class="top-space"></div><${Title} main=${t('nav.stats')} /><${LevelStats} course=${course} title=${t('today.statsLevels')} /></${Screen}>`;
