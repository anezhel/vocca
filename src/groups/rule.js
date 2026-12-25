// Тип группы «rule»: правило грамматики — времена и условные предложения (макеты 3.15, 3.16; 25.11.2026).
// Одна строка таблицы = один экран: карточка правила (уровень, «ЧАС» / «УМОВНЕ РЕЧЕННЯ», название, перевод),
// «Коли вживаємо», «Як утворюється» (+ / − / ?), «Слова-підказки», «Приклади», «Не плутай з …».
// Колонки описаны в начале таблиц groups/tenses-*.tsv и groups/conditionals.tsv.
// Подсчёт «вивчено», очередь и итог 3.11 — как у добірок (relation.js).
import { html, useState } from '../../lib/preact-htm.js';
import { tri, tr3 } from '../content/index.js';
import { t, L, pn, trCodeOf } from '../i18n/index.js';
import { Overline, Example, Note, LevelTag, FormText, Icon, cx, BigWord, nb, asText, asHead, courseLang, textLang, wordLang } from '../ui/kit.js';
import { plain } from '../core/gap.js';
import relation from './relation.js';
// Подробные правила курса (rule-details.js) и подача по шагам (rule-steps.js: суть, схема, случаи, ошибки) — грузятся вместе с курсом,
// а не со всем приложением: это треть кода, а на первом экране они не нужны (24.12.2026)
const TEXT = {};
const prepare = async (course) => {
  if (TEXT[course.id]) return;
  const [d, s] = await Promise.all([import(`../content/${course.id}/rule-details.js`), import(`../content/${course.id}/rule-steps.js`)]);
  TEXT[course.id] = { det: d.default, steps: s.default };
};

const nl = (s) => s.replace(/¶/g, '\n');
const Lnb = (x) => nb(L(x));

const OLD = { Nominalization: 'Nominalisation' };   // переименованное правило: отметка «Вивчено» хранится под прежним именем
function load(rows, g, course) {
  const { det, steps } = TEXT[course.id];
  const ids = new Set();
  return rows.filter((r) => r.name).map((r) => {
    let id = OLD[r.name] || r.name; while (ids.has(id)) id += '+'; ids.add(id);
    return {
      id, name: r.name, lvl: r.level || '', kind: tr3(r, 'kind', nl), tr: tr3(r),
      use: tr3(r, 'use', nl),
      forms: [1, 2, 3].map((i) => ({ tag: r[`f${i}_tag`] || '', f: r[`f${i}`] || '', ex: r[`f${i}_ex`] || '',   // f1_ru, f1_ex_ru — русская подпись, если f1 по-украински (22.12.2026)
        tr: { uk: r[`f${i}`] || '', ru: r[`f${i}_ru`] || r[`f${i}`] || '' }, extr: { uk: r[`f${i}_ex`] || '', ru: r[`f${i}_ex_ru`] || r[`f${i}_ex`] || '' } })).filter((x) => x.f),
      markers: (r.markers || '').split('|').map((s) => s.trim()).filter(Boolean),
      ex: [1, 2, 3, 4].map((i) => tri(r, 'ex' + i)).filter((x) => x && x.en),
      vs: r.vs || '', note: tr3(r, 'note', nl), more: det[r.name] || steps[r.name] ? { ...(det[r.name] || {}), ...(steps[r.name] || {}) } : null,
    };
  });
}

// «4 правила» вместо «4 слова»
function stats(course, g) {
  const s = relation.stats(course, g);
  return s.status === 'fresh' ? { ...s, subtitle: pn(s.total, 'rules') } : s;
}

// Подробный текст правила (rule-details.js; макет 3.15, 08.12.2026): случаи с примерами (с 09.12.2026 — маркированный список одним шрифтом, без линий), четыре вида предложений, маркеры с переводом
const ex1 = (en, tr) => ({ src: true, en, uk: tr ? tr.uk : '', ru: tr ? tr.ru : '', eng: tr ? tr.en : '' });
// + и − — рисуем линиями: знаки шрифта сидят ниже центра метки на ~1,5 px (09.12.2026)
const TagIcon = (tag) => (tag === '+' || tag === '−' || tag === '-'
  ? html`<svg class="rule-tag-ico" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d=${tag === '+' ? 'M6 1v10M1 6h10' : 'M1 6h10'} stroke="currentColor" stroke-width="1.6" stroke-linecap="round" fill="none" /></svg>`
  : tag);
const Uses = ({ m }) => html`<div class="card card--pad rule-more rule-uses">
      <ul class="rule-cases">${m.uses.map(([h, en, tr, d]) => html`<li class="rule-case t-body-16"><div class="rule-case__head" lang=${textLang(L(h))}>${Lnb(h)}</div>${d && html`<div class="rule-case__desc" lang=${textLang(L(d))}>${Lnb(d)}</div>`}<${Example} ex=${ex1(en, tr)} hl=${[]} /></li>`)}</ul></div>`;
// «Як утворюється» — карточки видов предложений (+ / − / ? / wh / be) под карточкой правила; шеврон в строке заголовка: свёрнуто — только схема,
// развёрнуто — пояснение (или правила «Как строится») и примеры. Схема — контурной таблицей (с 20.12.2026 во всех временах;
// пузырьки 16–20.12.2026 и плашки-формулы 12.12.2026 убраны 21.12.2026 — остались в Figma 3.15 истории версий).
// Подлежащее в ячейке — в строку через запятую: «I, you, we, they»
const subjLine = (x) => x.replace(/^@@?/, '').split('\n').map((w) => (w === 'I' ? w : w.toLowerCase())).join(', ').replace(/^./, (c) => c.toUpperCase());
// Вариант «таблица» (20.12.2026, Past Simple): формула — строка контурной таблицы, части — ячейки через линию 1 px, без «+»;
// подлежащее — в строку в ячейке фиксированной ширины; сокращение — подписью под строкой; sep — новая таблица
// pre — тире перед ответом («— Yes,», «— I, you, we, they»), 20.12.2026
const TblCell = (x, pre = '') => (x[0] === '@' ? html`<span class="tbl-cell tbl-subj">${pre}${subjLine(x)}</span>`
  : html`<span class="tbl-cell"><span>${pre}${x.replace(/\n/g, ' ').replace(/-/g, '\u2011').split(/\{([^}]*)\}/).map((p, i) => (i % 2 ? html`<span class="fhl">${p}</span>` : p))}</span></span>`);   // в таблице части в одну строку (been V-ing), дефис неразрывный — V-ing не рвётся
// VoiceOver читает строку таблицы целиком: «He, she, it does not V1 (doesn’t)» — это подпись первой ячейки, остальные скрыты.
// sep — что между ячейками: у схемы предложения пробел, у таблицы «Кто — какая форма» пауза
const rowText = (r, sep) => `${[...r.t.map((x) => (x[0] === '@' ? subjLine(x) : plain(x).replace(/\n/g, ' '))), r.tail].filter(Boolean).join(sep).replace(/ ([?…])$/, '$1')}${r.brace ? ` (${r.brace[2].split('\n').join(', ')})` : ''}`;
const HIDE = { 'aria-hidden': 'true' };
function SchTable({ rows: raw, sep = ' ' }) {
  const Lc = (c) => (c && typeof c === 'object' ? L(c) : c);   // ячейка { uk, ru, en } — на языке интерфейса (22.12.2026)
  const rows = raw.map((r) => ({ ...r, t: r.t.map(Lc), tail: Lc(r.tail), lang: [...r.t, r.tail].some((c) => c && typeof c === 'object') ? undefined : courseLang() }));
  // новая таблица — по sep; строка, где подлежащее в другом столбце (ответ на Wh-вопрос), идёт в той же таблице своей полосой на всю ширину
  const groups = []; rows.forEach((r) => { if (r.sep || !groups.length) groups.push([]); groups[groups.length - 1].push(r); });
  const subjAt = (r) => r.t.findIndex((x) => x[0] === '@');
  return html`<div class="sch">${groups.map((g) => {
    const s0 = subjAt(g[0]); const fits = (r) => subjAt(r) === s0;
    const n = Math.max(...g.filter(fits).map((r) => r.t.length + (r.tail ? 1 : 0)));   // столбцов в таблице; последняя ячейка строки тянется до конца
    let gr = 1;   // номер строки сетки
    return html`<div class="tbl" style=${`grid-template-columns: repeat(${n - 1}, auto) 1fr`}>${g.map((r, ri) => {
      const ans = /^(Yes|No|Jā|Nē),$/.test(r.t[0]) || (r.tail === '…' && ri > 0 && /\?$/.test(g[ri - 1].tail || ''));   // «…» — ответ, только если строкой выше вопрос   // строки ответа — голубой фон и тире в начале (20.12.2026)
      const cells = [...r.t.map((x, k) => TblCell(x, ans && !k ? '— ' : '')), ...(r.tail ? [html`<span class="tbl-cell tbl-tail">${r.tail}</span>`] : [])];
      const [a, b, txt] = r.brace || [];
      const row = gr; gr += r.brace ? 2 : 1;
      if (!fits(r)) return html`<div class=${cx('tbl-band', row > 1 && 'tbl-top', ans && 'tbl-ans')} style=${`grid-column: 1 / -1; grid-row: ${row}`} ...${asText(rowText(r, sep), r.lang)}>${cells.map((c, k) => html`<span class=${cx('tbl-slot', k && 'tbl-left', k === cells.length - 1 && 'tbl-grow')}>${c}</span>`)}</div>`;
      // сокращение (20.12.2026): части a…b — сверху через вертикальную линию, под ними пунктир и одна ячейка с сокращённой формой (didn’t); остальные ячейки — на обе строки
      const inBr = (k) => r.brace && k >= a && k <= b;
      const col = (k) => (k === cells.length - 1 ? `${k + 1} / -1` : `${k + 1}`);
      return html`${cells.map((c, k) => html`<span class=${cx('tbl-slot', row > 1 && 'tbl-top', k && 'tbl-left', inBr(k) && 'tbl-br', ans && 'tbl-ans')} style=${`grid-column: ${col(k)}; grid-row: ${row}${r.brace && !inBr(k) ? ' / span 2' : ''}`} ...${k ? HIDE : asText(rowText(r, sep), r.lang)}>${c}</span>`)}${r.brace && html`<span class=${cx('tbl-slot tbl-short tbl-br', a && 'tbl-left', ans && 'tbl-ans')} style=${`grid-column: ${a + 1} / ${b === cells.length - 1 ? -1 : b + 2}; grid-row: ${row + 1}`} ...${HIDE}><span class="tbl-cell">${txt.split('\n').join(' · ')}</span></span>`}`;
    })}</div>`; })}</div>`;
}

// Пример вида предложения (20.12.2026): полная форма → сокращённая (short) → перевод; у вопроса — ответы «— Yes, …» / «— No, …» с переводом
function FormEx({ e }) {
  const [en, tr, o = {}] = e;
  if (!tr) return html`<div class="t-body-18-medium">${en}</div>`;
  return html`<div class="fex"><${Example} ex=${ex1(en, tr)} alt=${o.short} hl=${[]} />${o.ans && html`<div class="fex__ans">${o.ans.map(([a, t, sh]) => html`<${Example} ex=${ex1(a, t)} alt=${sh} hl=${[]} />`)}</div>`}</div>`;
}
// Подача карточки (21.12.2026, сначала Present Simple, потом все времена): пояснение — серой плашкой, над примерами подзаголовок «Примеры»,
// примеры — одним списком через линию, на каждое правило «Как строится» свой (22.12.2026; были контурные плашки): полная форма, под ней сокращённая, ответы;
// над правилами подзаголовок «Как строится» — как «Примеры». В «Предложениях без глагола» строка полной формы в таблице — обычной высоты
function FormCard({ f }) {
  const [on, setOn] = useState(false);
  return html`<div class=${cx('card card--pad rule-more rule-kind rule-kind--box', f.tag === 'be' && 'rule-kind--be')}>
        <button class="rule-kind__head" aria-expanded=${on} onClick=${() => setOn(!on)}><span class="verb-form__tag t-label-11" aria-hidden="true">${TagIcon(f.tag)}</span><span class="t-title-l rule-kind__title">${L(f.title)}</span>
          <span class="grow"></span><span class="ib ib--grey rule-kind__chev" style="--ib:32px"><${Icon} name=${on ? 'chevron-up' : 'chevron-down'} size=${18} /></span></button>
        <${SchTable} rows=${f.scheme} />
        ${/* «Как строится» — заголовок внутри серой плашки (23.12.2026) */ ''}
        ${on && f.rules ? html`<div class="rule-kind__note rule-kind__rules">
          <div class="t-overline muted rule-kind__lbl rule-kind__lbl--in" ...${asHead(3)}>${t('grammar.how')}</div>
          <ul class="rule-kind__list">${f.rules.map((x) => html`<li class="t-body-15" ...${asText(plain(Lnb(x)), textLang(L(x)))}><${FormText} text=${Lnb(x)} /></li>`)}</ul></div>`
        : on && f.note && html`<div class="t-body-15 muted rule-kind__note">${L(f.note)}</div>`}
        ${on && html`<div class="t-overline muted rule-kind__lbl" ...${asHead(3)}>${t('grammar.examples')}</div>`}
        ${on && html`<div class="examples rule-kind__ex">${f.ex.map((e) => html`<${FormEx} e=${e} />`)}</div>`}
      </div>`;
}
// Порядок видов предложения (17.12.2026): ствердження → заперечення → питання → спеціальні питання → остальное (be, →…), во всех временах
const FORM_ORDER = ['+', '−', '?', 'wh'];
const formRank = (f) => { const i = FORM_ORDER.indexOf(f.tag); return i < 0 ? FORM_ORDER.length : i; };
// Номер раздела в подаче по шагам (22.12.2026, «Am / Is / Are»): кружок с цифрой перед заголовком
const Step = ({ n, title }) => html`<${Overline} cls="card-section__title rule-step" lang=${textLang(title)}><span class="rule-step__n" aria-hidden="true">${n}</span>${title}</${Overline}>`;
// «Хто — яка форма», «Часта помилка» — новые блоки подачи по шагам
const Who = ({ m }) => html`<div class="card card--pad rule-more"><${SchTable} rows=${m.who} sep="; " />${m.whoNote && html`<div class="t-label-14 muted rule-who__note" lang=${textLang(L(m.whoNote))}>${L(m.whoNote)}</div>`}</div>`;
// «Частая ошибка»: неправильно, с новой строки → правильно (22.12.2026)
const Mistakes = ({ m }) => html`<div class="card card--pad rule-more rule-mist">${m.mistakes.map(([bad, good, why]) => html`<div class="rule-mist__row">
  <div class="t-body-16"><span class="sr-only">${`${t('grammar.wrong')}: `}</span><span class="rule-mist__bad" lang=${wordLang(L(bad))}>${Lnb(bad)}</span></div><div class="t-body-16"><span class="sr-only">${`${t('grammar.right')}: `}</span><span aria-hidden="true">→ </span><span class="rule-mist__good" lang=${courseLang()}>${good}</span></div><div class="t-label-14 muted" lang=${textLang(L(why))}>${Lnb(why)}</div></div>`)}</div>`;
// Подача по шагам (22.12.2026, вся грамматика): карточка правила с сутью → разделы по порядку, номера — по тем, что есть:
// схема / «Хто — яка форма» (who) → «Як утворюється» (+ / − / ?) → «Коли вживаємо» → слова-подсказки → «Часта помилка» (или «Не плутай з …»)
function Steps({ item, group, m, test }) {
  const secs = [
    m.who && [m.whoTitle ? L(m.whoTitle) : t(m.whoKey === 'who' ? 'grammar.who' : 'grammar.scheme'), html`<${Who} m=${m} />`],
    m.forms && m.forms.length ? [null, html`<${Forms} m=${m} />`]   // «Как образуется» — без заголовка и номера (22.12.2026)
      : !m.who && item.forms.length > 0 && [null, html`<${RowForms} item=${item} />`],
    m.uses && m.uses.length ? [t('grammar.use'), html`<${Uses} m=${m} />`]
      : item.use && [t('grammar.use'), html`<div class="card card--pad"><${Note} text=${useRest(L(item.use))} /></div>`],
    !(m.uses && m.uses.length) && item.ex.length > (m.leadEx ? 0 : 1) && [t('grammar.examples'), html`<div class="card card--pad"><div class="examples">${item.ex.slice(m.leadEx ? 0 : 1).map((ex) => html`<${Example} ex=${ex} hl=${[]} />`)}</div></div>`],
    m.markers && [m.markersTitle ? L(m.markersTitle) : t('grammar.markers'), html`<div class="card card--pad"><div class="rule-marks">${m.markers.map((x) => (x.head ? html`<div class="t-overline rule-marks__head" ...${asHead(3)} lang=${textLang(L(x.head))}>${L(x.head)}</div>`
        : html`<div class="t-label-15 muted"><span class="t-label-16 rule-marks__en" lang=${courseLang()}>${x[0]}</span><span aria-hidden="true"> — </span><span class="tr" lang=${trCodeOf(L(x[1]))}>${L(x[1])}</span></div>`))}</div></div>`],
    m.mistakes && m.mistakes.length && [t('grammar.mistakes'), html`<${Mistakes} m=${m} />`],
    !m.mistakes && item.note && [item.vs ? t('grammar.vs', { x: item.vs }) : t('lesson.difference'), html`<div class="card card--pad"><${Note} text=${L(item.note)} /></div>`],
  ].filter(Boolean);
  return html`<div class="verb-stack rule rule--steps">
    <div class="card word-main">
      <div class="word-main__top"><${LevelTag} lvl=${item.lvl} size="m" />${(item.kind || group.kind) && html`<${Overline} h=${0}>${L(item.kind || group.kind)}</${Overline}>`}</div>
      <${BigWord} text=${nb(item.name)} h=${1} lang=${courseLang()} />
      ${(m.tr || item.tr) && html`<div class="t-translation-m tr" lang=${textLang(L(m.tr || item.tr))}>${Lnb(m.tr || item.tr)}</div>`}
      ${m.lead && html`<div class="rule-lead"><div class="t-body-16" lang=${textLang(L(m.lead))}>${Lnb(m.lead)}</div>${m.leadEx ? html`<${Example} ex=${ex1(m.leadEx[0], m.leadEx[1])} hl=${[]} />`
        : item.ex[0] && html`<${Example} ex=${item.ex[0]} hl=${[]} />`}</div>`}
    </div>
    ${test /* «Пройти тест» — между карточкой правила и первым разделом (25.12.2026; было внизу страницы) */}
    ${(() => { let n = 0; return secs.map(([title, body]) => html`<section class="card-section">${title && html`<${Step} n=${String(++n)} title=${title} />`}${body}</section>`); })()}   
  </div>`;
}
// первая строка use — суть, она уже в карточке правила (m.lead); остаётся остальное
const useRest = (x) => { const p = x.split('\n'); return p.length > 1 ? p.slice(1).join('\n') : x; };
// схема из строки таблицы (f1–f3) — латышские правила без rule-details (22.12.2026)
const RowForms = ({ item }) => html`<div class="card card--pad rule-forms"><div class="verb-forms verb-forms--compact rule-forms__list">${item.forms.map((x) => html`<div class="verb-form"><div class="verb-form__head">
        <span class="verb-form__tag t-label-11" lang=${wordLang(x.tag)}>${x.tag}</span>
        <div class="verb-form__text"><div class="t-word-m" lang=${textLang(L(x.tr))}>${Lnb(x.tr)}</div>${x.ex && html`<div class="t-label-14 muted" ...${asText(plain(L(x.extr)), textLang(L(x.extr)))}><${FormText} text=${L(x.extr).replace(/\[/g, '{').replace(/\]/g, '}')} /></div>`}</div>
      </div></div>`)}</div></div>`;   // [форма] → подсветка
const Forms = ({ m }) => html`<div class="rule-cards">${[...m.forms].sort((a, b) => formRank(a) - formRank(b)).map((f) => html`<${FormCard} key=${f.tag} f=${f} />`)}</div>`;
// ниже — «Коли вживаємо» обычным заголовком над карточкой, потом маркеры и «Не плутай» (11.12.2026)
function More({ group, item, m }) {
  return html`
    <section class="card-section"><${Overline} cls="card-section__title">${t('grammar.use')}</${Overline}><${Uses} m=${m} /></section>
    ${m.markers && html`<section class="card-section"><${Overline} cls="card-section__title">${m.markersTitle ? L(m.markersTitle) : t('grammar.markers')}</${Overline}>
      <div class="card card--pad"><div class="rule-marks">${m.markers.map((x) => (x.head ? html`<div class="t-overline rule-marks__head" ...${asHead(3)} lang=${textLang(L(x.head))}>${L(x.head)}</div>`
        : html`<div class="t-label-15 muted"><span class="t-label-16 rule-marks__en" lang=${courseLang()}>${x[0]}</span><span aria-hidden="true"> — </span><span class="tr" lang=${trCodeOf(L(x[1]))}>${L(x[1])}</span></div>`))}</div></div></section>`}
    ${item.note && html`<div class="card card--pad"><${Overline}>${item.vs ? t('grammar.vs', { x: item.vs }) : t('lesson.difference')}</${Overline}><${Note} text=${L(item.note)} /></div>`}`;
}

// времена: в карточке «Present Simple Tense» (11.12.2026); Be going to — конструкция, без Tense
function Item({ group, item, test }) {
  const m = item.more;
  if (m && m.lead) return html`<${Steps} item=${item} group=${group} m=${m} test=${test} />`;
  // карточка правила и «Як утворюється» — парой через 8 с чёрной плашкой посередине, как «≈ синоніми» в добірках
  // (09.12.2026 — с «Коли вживаємо»; 11.12.2026 — блоки поменяли местами, «Коли вживаємо» ниже с обычным заголовком)
  if (m) return html`<div class="verb-stack rule">
    <div class="rel__pair rule-pair">
      <div class="card word-main">
        ${(item.kind || group.kind) ? html`<div class="word-main__top"><${LevelTag} lvl=${item.lvl} size="m" /><${Overline} h=${0}>${L(item.kind || group.kind)}</${Overline}></div>
        <${BigWord} text=${nb(item.name)} h=${1} lang=${courseLang()} />`
        : html`<div class="rule-title"><${BigWord} text=${nb(item.name)} h=${1} lang=${courseLang()} /><${LevelTag} lvl=${item.lvl} size="m" /></div>`}
        <div class="t-translation-m tr" lang=${textLang(L(m.tr || item.tr))}>${Lnb(m.tr || item.tr)}</div>
      </div>
      <${Forms} m=${m} />
    </div>
    <${More} group=${group} item=${item} m=${m} />
  </div>`;
  return html`<div class="verb-stack rule">
    <div class="card word-main">
      <div class="word-main__top"><${LevelTag} lvl=${item.lvl} size="m" />${(item.kind || group.kind) && html`<${Overline} h=${0}>${L(item.kind || group.kind)}</${Overline}>`}</div>
      <${BigWord} text=${nb(item.name)} h=${1} lang=${courseLang()} />
      ${item.tr && html`<div class="t-translation-m tr" lang=${textLang(L(item.tr))}>${L(item.tr)}</div>`}
    </div>
    ${item.forms.length > 0 && html`<div class="card card--pad rule-forms"><${Overline}>${t('grammar.forms')}</${Overline}>
      <div class="verb-forms verb-forms--compact rule-forms__list">${item.forms.map((x) => html`<div class="verb-form"><div class="verb-form__head">
        <span class="verb-form__tag t-label-11" lang=${wordLang(x.tag)}>${x.tag}</span>
        <div class="verb-form__text"><div class="t-word-m" lang=${textLang(L(x.tr))}>${Lnb(x.tr)}</div>${x.ex && html`<div class="t-label-14 muted" ...${asText(plain(L(x.extr)), textLang(L(x.extr)))}><${FormText} text=${L(x.extr)} /></div>`}</div>
      </div></div>`)}</div></div>`}
    ${item.use && html`<div class="card card--pad"><${Overline}>${t('grammar.use')}</${Overline}><${Note} text=${L(item.use)} /></div>`}
    ${item.markers.length > 0 && html`<div class="card card--pad"><${Overline}>${t('grammar.markers')}</${Overline}>
      <div class="rule-chips">${item.markers.map((m) => html`<span class="rule-chip t-label-15-medium">${m}</span>`)}</div></div>`}
    ${item.ex.length > 0 && html`<div class="card card--pad"><${Overline}>${t('grammar.examples')}</${Overline}>
      <div class="examples">${item.ex.map((ex) => html`<${Example} ex=${ex} hl=${[]} />`)}</div></div>`}
    ${item.note && html`<div class="card card--pad"><${Overline}>${item.vs ? t('grammar.vs', { x: item.vs }) : t('lesson.difference')}</${Overline}><${Note} text=${L(item.note)} /></div>`}
  </div>`;
}

export default { ...relation, load, prepare, stats, Item, unit: 'rules', knownWords: () => [] };   // у правила слов нет — «Уже знаю» просто дальше
