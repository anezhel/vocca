// Вид «Практики» «Список» (Figma 2.1a–2.1c; до 23.12.2026 — единственный): строки «Подборки слов» и «Грамматика» раскрываются на месте.
// Открыт только один список, в нём — один уровень и одна тема; свернули — свернулось и всё внутри. Другие виды — topics.js.
// mem — память экрана «Практика» ({ sec, lv, topic }): вернулись из подборки — раскрыто то же.
import { html, useState } from '../../lib/preact-htm.js';
import { LEVELS } from '../content/index.js';
import { t, L } from '../i18n/index.js';
import { Icon, SpringButton, cx } from '../ui/kit.js';
import { topicsOf, openItem, openTabs, openTrainer } from './topics.js';

const CHEV = '.chev-ib';   // при нажатии на строку пружинит её шеврон
const chev = (on) => html`<${Icon} name=${on ? 'chevron-up' : 'chevron-down'} size=${20} />`;
const Go = ({ title, onClick }) => html`<${SpringButton} cls="learn-arrow" aria-label=${`${t('groups.learn')}: ${title}`} onClick=${onClick}><${Icon} name="arrow-right" size=${20} /></${SpringButton}>`;

export function PracticeList({ course, go, mem, section, icon, tone, title, sub, onChange }) {
  const [, force] = useState(0);
  const set = (v) => { Object.assign(mem, v); force((x) => x + 1); onChange(); };
  const open = mem.sec === section;
  const blocks = topicsOf(course, section);

  // тема: с табами или из одной подборки — сразу стрелка, остальные раскрываются
  const topic = (b) => {
    const one = b.tabs ? () => openTabs(go, b) : b.direct ? () => openItem(course, go, b.items[0]) : null;
    if (one) return html`<div key=${b.id} class="coll-block"><div class="coll-block__head"><span class="t-label-16-strong">${b.title}</span><span class="grow"></span><${Go} title=${b.title} onClick=${one} /></div></div>`;
    const on = mem.topic === b.id;
    return html`<div key=${b.id} class="coll-block">
      <${SpringButton} cls="coll-block__head" part=${CHEV} delay=${0} aria-expanded=${on} onClick=${() => set({ topic: on ? null : b.id })}>
        <span class="t-label-16-strong">${b.title}</span><span class="grow"></span><span class="ib ib--grey chev-ib" style="--ib:40px">${chev(on)}</span></${SpringButton}>
      ${on && html`<div class="coll-rows">${b.items.map((x) => html`<div key=${x.rule ? x.rule.id : x.g.id} class="coll-row"><div class="coll-row__head">
        <div class="coll-row__text"><span class="t-label-16-strong">${x.rule ? x.rule.short : L(x.g.title)}</span>
          ${!x.rule && html`<span class="t-label-12-medium muted">${t('groups.learnedOf', { a: x.s.learned, b: x.s.total })}</span>`}</div>
        <${Go} title=${x.rule ? x.rule.short : L(x.g.title)} onClick=${() => openItem(course, go, x)} /></div></div>`)}</div>`}
    </div>`;
  };
  // «Грамматика» — карточки уровней, внутри темы; «Подборки» — каждая тема своей карточкой
  const cards = section === 'grammar'
    ? LEVELS.map((l) => ({ l, bs: blocks.filter((b) => b.lvl === l) })).filter((x) => x.bs.length).map(({ l, bs }) => {
      const on = mem.lv === l;
      return html`<div key=${l} class="card coll-list coll-level">
        <${SpringButton} cls="coll-block__head coll-level__head" part=${CHEV} delay=${0} aria-expanded=${on} onClick=${() => set({ lv: on ? null : l, topic: null })}>
          <span class="t-label-16-strong">${t('today.level', { l })}</span><span class="grow"></span><span class="ib ib--grey chev-ib" style="--ib:40px">${chev(on)}</span></${SpringButton}>
        ${on && bs.map(topic)}</div>`;
    })
    : blocks.map((b) => html`<div key=${b.id} class="card coll-list">${topic(b)}</div>`);

  return html`<div class="colls-wrap"><${SpringButton} cls=${cx('choice-row', tone && 'choice-row--' + tone, open && 'is-open')} part=${CHEV} delay=${0} aria-expanded=${open}
      onClick=${() => set({ sec: open ? null : section, lv: null, topic: null })}>
      <span class="ib ib--white" style="--ib:48px"><${Icon} name=${icon} size=${22} /></span>
      <span class="choice-row__text"><span class="t-title-l">${title}</span><span class="t-label-13">${sub}</span></span>
      <span class="ib ib--outline chev-ib" style="--ib:40px">${chev(open)}</span></${SpringButton}>
    ${open && html`<div class=${cx('colls', tone && 'colls--' + tone)}><div class="coll-levels">${cards}</div>
      <button class="trainer-btn t-label-16-strong" onClick=${() => openTrainer(go, section)}>${t('today.trainer')}</button></div>`}</div>`;
}
