// Тип группы «rule»: правило грамматики — времена и условные предложения (макеты 3.15, 3.16; 25.11.2026).
// Одна строка таблицы = один экран: карточка правила (уровень, «ЧАС» / «УМОВНЕ РЕЧЕННЯ», название, перевод),
// «Коли вживаємо», «Як утворюється» (+ / − / ?), «Слова-підказки», «Приклади», «Не плутай з …».
// Колонки описаны в начале таблиц groups/tenses-*.tsv и groups/conditionals.tsv.
// Подсчёт «вивчено», очередь и итог 3.11 — как у добірок (relation.js).
import { html, useState } from '../../lib/preact-htm.js';
import { tri } from '../content/index.js';
import { t, L, pn } from '../i18n/index.js';
import { Overline, Example, Note, LevelTag, FormText, Icon, cx } from '../ui/kit.js';
import relation from './relation.js';
import DETAILS from '../content/en/rule-details.js';

const nl = (s) => s.replace(/¶/g, '\n');
const two = (r, base) => (r[base + '_uk'] || r[base + '_ru'] ? { uk: nl(r[base + '_uk'] || r[base + '_ru']), ru: nl(r[base + '_ru'] || r[base + '_uk']) } : null);

function load(rows) {
  const ids = new Set();
  return rows.filter((r) => r.name).map((r) => {
    let id = r.name; while (ids.has(id)) id += '+'; ids.add(id);
    return {
      id, name: r.name, lvl: r.level || '', kind: two(r, 'kind'), tr: r.uk || r.ru ? { uk: r.uk || r.ru, ru: r.ru || r.uk } : null,
      use: two(r, 'use'),
      forms: [1, 2, 3].map((i) => ({ tag: r[`f${i}_tag`] || '', f: r[`f${i}`] || '', ex: r[`f${i}_ex`] || '' })).filter((x) => x.f),
      markers: (r.markers || '').split('|').map((s) => s.trim()).filter(Boolean),
      ex: [1, 2, 3, 4].map((i) => tri(r, 'ex' + i)).filter((x) => x && x.en),
      vs: r.vs || '', note: two(r, 'note'), more: DETAILS[r.name] || null,
    };
  });
}

// «4 правила» вместо «4 слова»
function stats(course, g) {
  const s = relation.stats(course, g);
  return s.status === 'fresh' ? { ...s, subtitle: pn(s.total, 'rules') } : s;
}

// Подробный текст правила (rule-details.js; макет 3.15, 08.12.2026): случаи с примерами (с 09.12.2026 — маркированный список одним шрифтом, без линий), четыре вида предложений, маркеры с переводом
const ex1 = (en, tr) => ({ en, uk: tr ? tr.uk : '', ru: tr ? tr.ru : '' });
// + и − — рисуем линиями: знаки шрифта сидят ниже центра метки на ~1,5 px (09.12.2026)
const TagIcon = (tag) => (tag === '+' || tag === '−' || tag === '-'
  ? html`<svg class="rule-tag-ico" width="12" height="12" viewBox="0 0 12 12" aria-label=${tag}><path d=${tag === '+' ? 'M6 1v10M1 6h10' : 'M1 6h10'} stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none" /></svg>`
  : tag);
const Uses = ({ m }) => html`<div class="card card--pad rule-more rule-uses">
      <ul class="rule-cases">${m.uses.map(([h, en, tr, d]) => html`<li class="rule-case t-body-16"><div class="rule-case__head">${L(h)}</div>${d && html`<div class="rule-case__desc">${L(d)}</div>`}<${Example} ex=${ex1(en, tr)} hl=${[]} /></li>`)}</ul></div>`;
// «Як утворюється» — карточки видов предложений (+ / − / ?) сразу под карточкой правила, через чёрную плашку (11.12.2026; раньше — «Коли вживаємо»)
// Формулы для разных местоимений — отдельными серыми плашками через 6; пояснение — под формулой и сворачивается вместе с примерами (12.12.2026).
// Шеврон в строке заголовка (12.12.2026, Figma 3.15): свёрнуто — видна только формула; нажатие на строку — пояснение и примеры
// Схема времени (16.12.2026, Figma 3.15): части-«пузырьки» через «+», '@…' — подлежащее (местоимения 13 / 16, без смайлика), скобка с сокращениями под частями
// Местоимения в строку через запятую: «I, you, we, they» (вариант схем 20.12.2026)
const subjLine = (x) => x.replace(/^@@?/, '').split('\n').map((w) => (w === 'I' ? w : w.toLowerCase())).join(', ').replace(/^./, (c) => c.toUpperCase());
const SchPart = (x, view) => {
  if (x[0] === '@' && view === 'inline') return html`<span class="sch-pill sch-subj sch-subj--line">${subjLine(x)}</span>`;   // пузырёк фиксированной ширины, текст в строку
  if (x.startsWith('@@')) return html`<span class="sch-pill sch-stack sch-subj"><span class="sch-cols">${x.slice(2)}</span></span>`;   // все лица — 2 колонки
  if (x[0] === '@') return html`<span class="sch-pill sch-stack sch-subj">${x.slice(1) || 'S'}</span>`;
  const parts = x.split(/\{([^}]*)\}/);
  return html`<span class=${cx('sch-pill', x.includes('\n') && 'sch-stack')}><span>${parts.map((p, i) => (i % 2 ? html`<span class="fhl">${p}</span>` : p))}</span></span>`;
};
// Хвост схемы: «…» серым, «?» — в кружке, как пузырёк (16.12.2026)
const SchTail = (tl) => { const q = tl.includes('?'); const dots = tl.replace('?', '').trim();
  return html`${dots && html`<span class="sch-tail">${dots}</span>`}${q && html`<span class="sch-pill sch-q">?</span>`}`; };
const Plus = () => html`<span class="sch-plus" aria-hidden="true">+</span>`;
function SchRow({ r, view }) {
  const [a, b, txt] = r.brace || [];
  const items = [];
  const join = (arr) => arr.flatMap((x, i) => (i ? [Plus(), SchPart(x, view)] : [SchPart(x, view)]));
  if (r.brace) {
    const before = r.t.slice(0, a), mid = r.t.slice(a, b + 1), after = r.t.slice(b + 1);
    if (before.length) items.push(...join(before), Plus());
    items.push(html`<span class="sch-group">${join(mid)}<span class="sch-brace"><svg viewBox="0 0 100 12" preserveAspectRatio="none" aria-hidden="true"><path d="M1 1 Q1 6 8 6 L44 6 Q50 6 50 11 Q50 6 56 6 L92 6 Q99 6 99 1" fill="none" vector-effect="non-scaling-stroke" /></svg><span class="sch-short t-label-14">${txt}</span></span></span>`);
    if (after.length) items.push(Plus(), ...join(after));
  } else items.push(...join(r.t));
  return html`${r.sep && html`<div class="sch-sep"></div>`}<div class="sch-row" style=${r.brace ? `margin-bottom: ${36 + 12 * txt.split('\n').length}px` : ''}>${items}${r.tail && SchTail(r.tail)}</div>`;
}
// Вариант «таблица» (20.12.2026, Past Simple): формула — строка контурной таблицы, части — ячейки через линию 1 px, без «+»;
// подлежащее — в строку в ячейке фиксированной ширины; сокращение — подписью под строкой; sep — новая таблица
// pre — тире перед ответом («— Yes,», «— I, you, we, they»), 20.12.2026
const TblCell = (x, pre = '') => (x[0] === '@' ? html`<span class="tbl-cell tbl-subj">${pre}${subjLine(x)}</span>`
  : html`<span class="tbl-cell"><span>${pre}${x.replace(/\n/g, ' ').replace(/-/g, '\u2011').split(/\{([^}]*)\}/).map((p, i) => (i % 2 ? html`<span class="fhl">${p}</span>` : p))}</span></span>`);   // в таблице части в одну строку (been V-ing), дефис неразрывный — V-ing не рвётся
function SchTable({ rows }) {
  // новая таблица — по sep; строка, где подлежащее в другом столбце (ответ на Wh-вопрос), идёт в той же таблице своей полосой на всю ширину
  const groups = []; rows.forEach((r) => { if (r.sep || !groups.length) groups.push([]); groups[groups.length - 1].push(r); });
  const subjAt = (r) => r.t.findIndex((x) => x[0] === '@');
  return html`<div class="sch">${groups.map((g) => {
    const s0 = subjAt(g[0]); const fits = (r) => subjAt(r) === s0;
    const n = Math.max(...g.filter(fits).map((r) => r.t.length + (r.tail ? 1 : 0)));   // столбцов в таблице; последняя ячейка строки тянется до конца
    let gr = 1;   // номер строки сетки
    return html`<div class="tbl" style=${`grid-template-columns: repeat(${n - 1}, auto) 1fr`}>${g.map((r) => {
      const ans = r.t[0] === 'Yes,' || r.t[0] === 'No,' || r.tail === '…';   // строки ответа — голубой фон и тире в начале (20.12.2026)
      const cells = [...r.t.map((x, k) => TblCell(x, ans && !k ? '— ' : '')), ...(r.tail ? [html`<span class="tbl-cell tbl-tail">${r.tail}</span>`] : [])];
      const [a, b, txt] = r.brace || [];
      const row = gr; gr += r.brace ? 2 : 1;
      if (!fits(r)) return html`<div class=${cx('tbl-band', row > 1 && 'tbl-top', ans && 'tbl-ans')} style=${`grid-column: 1 / -1; grid-row: ${row}`}>${cells.map((c, k) => html`<span class=${cx('tbl-slot', k && 'tbl-left', k === cells.length - 1 && 'tbl-grow')}>${c}</span>`)}</div>`;
      // сокращение (20.12.2026): части a…b — сверху через вертикальную линию, под ними пунктир и одна ячейка с сокращённой формой (didn’t); остальные ячейки — на обе строки
      const inBr = (k) => r.brace && k >= a && k <= b;
      const col = (k) => (k === cells.length - 1 ? `${k + 1} / -1` : `${k + 1}`);
      return html`${cells.map((c, k) => html`<span class=${cx('tbl-slot', row > 1 && 'tbl-top', k && 'tbl-left', inBr(k) && 'tbl-br', ans && 'tbl-ans')} style=${`grid-column: ${col(k)}; grid-row: ${row}${r.brace && !inBr(k) ? ' / span 2' : ''}`}>${c}</span>`)}${r.brace && html`<span class=${cx('tbl-slot tbl-short tbl-br', a && 'tbl-left', ans && 'tbl-ans')} style=${`grid-column: ${a + 1} / ${b === cells.length - 1 ? -1 : b + 2}; grid-row: ${row + 1}`}><span class="tbl-cell">${txt.split('\n').join(' · ')}</span></span>`}`;
    })}</div>`; })}</div>`;
}
// С 20.12.2026 все времена — таблицей; пузырьки остаются вариантом (schemeView: 'bubbles' / 'inline' у времени)
const Scheme = ({ rows, view }) => (!view || view === 'table' ? html`<${SchTable} rows=${rows} />`
  : html`<div class="sch">${rows.map((r, i) => html`<${SchRow} key=${i} r=${r} view=${view} />`)}</div>`);

// Пример вида предложения (20.12.2026): полная форма → сокращённая (short) → перевод; у вопроса — ответы «— Yes, …» / «— No, …» с переводом
function FormEx({ e }) {
  const [en, tr, o = {}] = e;
  if (!tr) return html`<div class="t-body-18-medium">${en}</div>`;
  return html`<div class=${cx('fex', !o.short && !o.ans && 'fex--solo')}><${Example} ex=${ex1(en, tr)} alt=${o.short} hl=${[]} />${o.ans && html`<div class="fex__ans">${o.ans.map(([a, t, sh]) => html`<${Example} ex=${ex1(a, t)} alt=${sh} hl=${[]} />`)}</div>`}</div>`;
}
// formView: 'box' (21.12.2026, вариант в Present Simple): пояснение — серой плашкой, над примерами подзаголовок «Примеры»,
// каждый пример — контурная плашка как таблица схемы: полная форма / пунктир / сокращённая, ответы — голубыми строками
function FormCard({ f, view, fv }) {
  const [on, setOn] = useState(false);
  const box = fv === 'box';
  return html`<div class=${cx('card card--pad rule-more rule-kind', box && 'rule-kind--box', f.tag === 'be' && 'rule-kind--be')}>
        <button class="rule-kind__head" aria-expanded=${on} onClick=${() => setOn(!on)}><span class="verb-form__tag t-label-11">${TagIcon(f.tag)}</span><span class="t-title-l rule-kind__title">${L(f.title)}</span>
          <span class="grow"></span><span class="ib ib--grey rule-kind__chev" style="--ib:32px"><${Icon} name=${on ? 'chevron-up' : 'chevron-down'} size=${18} /></span></button>
        ${f.scheme ? html`<${Scheme} rows=${f.scheme} view=${view} />` : html`<div class="rule-kind__formulas">${f.formula.split('\n').map((x) => html`<div class="gram-formula t-label-15 rule-kind__formula">${x}</div>`)}</div>`}
        ${on && box && f.rules && html`<div class="t-overline muted rule-kind__lbl">${t('grammar.how')}</div>`}
        ${on && box && f.rules ? html`<div class="rule-kind__note rule-kind__rules">
          <ul class="rule-kind__list">${f.rules.map((x) => html`<li class="t-body-15"><${FormText} text=${L(x)} /></li>`)}</ul></div>`
        : on && f.note && html`<div class="t-body-15 muted rule-kind__note">${L(f.note)}</div>`}
        ${on && box && html`<div class="t-overline muted rule-kind__lbl">${t('grammar.examples')}</div>`}
        ${on && html`<div class="examples rule-kind__ex">${f.ex.map((e) => html`<${FormEx} e=${e} />`)}</div>`}
      </div>`;
}
// Порядок видов предложения (17.12.2026): ствердження → заперечення → питання → спеціальні питання → остальное (be, →…), во всех временах
const FORM_ORDER = ['+', '−', '?', 'wh'];
const formRank = (f) => { const i = FORM_ORDER.indexOf(f.tag); return i < 0 ? FORM_ORDER.length : i; };
const Forms = ({ m }) => html`<div class="rule-cards">${[...m.forms].sort((a, b) => formRank(a) - formRank(b)).map((f) => html`<${FormCard} key=${f.tag} f=${f} view=${m.schemeView} fv=${m.formView} />`)}</div>`;
// ниже — «Коли вживаємо» обычным заголовком над карточкой, потом маркеры и «Не плутай» (11.12.2026)
function More({ group, item, m }) {
  return html`
    <section class="card-section"><${Overline} cls="card-section__title">${t('grammar.use')}</${Overline}><${Uses} m=${m} /></section>
    ${m.markers && html`<section class="card-section"><${Overline} cls="card-section__title">${m.markersTitle ? L(m.markersTitle) : t('grammar.markers')}</${Overline}>
      <div class="card card--pad"><div class="rule-marks">${m.markers.map((x) => (x.head ? html`<div class="t-overline rule-marks__head">${L(x.head)}</div>`
        : html`<div class="t-label-15 muted"><span class="t-label-16 rule-marks__en">${x[0]}</span> — <span class="tr">${L(x[1])}</span></div>`))}</div></div></section>`}
    ${item.note && html`<div class="card card--pad"><${Overline}>${item.vs ? t('grammar.vs', { x: item.vs }) : t('lesson.difference')}</${Overline}><${Note} text=${L(item.note)} /></div>`}`;
}

// времена: в карточке «Present Simple Tense» (11.12.2026); Be going to — конструкция, без Tense
function Item({ group, item }) {
  const m = item.more;
  // карточка правила и «Як утворюється» — парой через 8 с чёрной плашкой посередине, как «≈ синоніми» в добірках
  // (09.12.2026 — с «Коли вживаємо»; 11.12.2026 — блоки поменяли местами, «Коли вживаємо» ниже с обычным заголовком)
  if (m) return html`<div class="verb-stack rule">
    <div class="rel__pair rule-pair">
      <div class="card word-main">
        ${(item.kind || group.kind) ? html`<div class="word-main__top"><${LevelTag} lvl=${item.lvl} size="m" /><${Overline}>${L(item.kind || group.kind)}</${Overline}></div>
        <div class="t-word-xl">${item.name}</div>`
        : html`<div class="rule-title"><div class="t-word-xl">${item.name}</div><${LevelTag} lvl=${item.lvl} size="m" /></div>`}
        <div class="t-translation-m tr">${L(m.tr || item.tr)}</div>
      </div>
      <${Forms} m=${m} />
    </div>
    <${More} group=${group} item=${item} m=${m} />
  </div>`;
  return html`<div class="verb-stack rule">
    <div class="card word-main">
      <div class="word-main__top"><${LevelTag} lvl=${item.lvl} size="m" />${(item.kind || group.kind) && html`<${Overline}>${L(item.kind || group.kind)}</${Overline}>`}</div>
      <div class="t-word-xl">${item.name}</div>
      ${item.tr && html`<div class="t-translation-m tr">${L(item.tr)}</div>`}
    </div>
    ${item.forms.length > 0 && html`<div class="card card--pad rule-forms"><${Overline}>${t('grammar.forms')}</${Overline}>
      <div class="verb-forms verb-forms--compact rule-forms__list">${item.forms.map((x) => html`<div class="verb-form"><div class="verb-form__head">
        <span class="verb-form__tag t-label-11">${x.tag}</span>
        <div class="verb-form__text"><div class="t-word-m">${x.f}</div>${x.ex && html`<div class="t-label-14 muted"><${FormText} text=${x.ex} /></div>`}</div>
      </div></div>`)}</div></div>`}
    ${item.use && html`<div class="card card--pad"><${Overline}>${t('grammar.use')}</${Overline}><${Note} text=${L(item.use)} /></div>`}
    ${item.markers.length > 0 && html`<div class="card card--pad"><${Overline}>${t('grammar.markers')}</${Overline}>
      <div class="rule-chips">${item.markers.map((m) => html`<span class="rule-chip t-label-15-medium">${m}</span>`)}</div></div>`}
    ${item.ex.length > 0 && html`<div class="card card--pad"><${Overline}>${t('grammar.examples')}</${Overline}>
      <div class="examples">${item.ex.map((ex) => html`<${Example} ex=${ex} hl=${[]} />`)}</div></div>`}
    ${item.note && html`<div class="card card--pad"><${Overline}>${item.vs ? t('grammar.vs', { x: item.vs }) : t('lesson.difference')}</${Overline}><${Note} text=${L(item.note)} /></div>`}
  </div>`;
}

export default { ...relation, load, stats, Item, unit: 'rules', knownWords: () => [] };   // у правила слов нет — «Уже знаю» просто дальше
