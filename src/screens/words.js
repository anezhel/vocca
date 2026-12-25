// Экран 18 «Слова»: все слова курса с поиском и фильтрами; выученные можно вернуть в изучение.
// Отдельный экран 04a «Вивчені слова» убран 18.11.2026 — выученные показывает фильтр «Вивчено».
// В строках нет меток статуса: звук и стрелка с примерами; у выученных — «Повернути у вивчення».
import { html, useState, useEffect, useLayoutEffect, useMemo, useRef } from '../../lib/preact-htm.js';
import { LEVELS, exShown } from '../content/index.js';
import { t, L, pn } from '../i18n/index.js';
import { progress } from '../core/store.js';
import { status } from '../core/srs.js';
import { ttsLang, returnToLearning } from '../core/words.js';
import { norm, rank, byForm, findRules, findCollections } from '../core/find.js';
import { Screen, Title, Segmented, SearchField, Icon, IconButton, Button, Sheet, LevelTag, SpeakButton, Example, cx, TrLines, BigWord, asHead, useDialog } from '../ui/kit.js';

const PAGE = 60;

function allWords(course) {
  const p = progress(course.id);
  return [...Object.values(p.custom), ...course.words];
}

// Поиск находит ещё правила и подборки (25.12.2026): под полем появляется переключатель «Слова · Грамматика · Подборки» — только разделы,
// где что-то нашлось. Запрос и место на странице помнит route: открыли правило и вернулись «Назад» — всё на месте.
export function Words({ course, route, go, toast }) {
  const p = progress(course.id);
  // Фильтры: Усі · Вивчено · Нові («Вчу» убран — решение дизайнера, 01.12.2026)
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(null);
  const [ask, setAsk] = useState(null);
  const [, redraw] = useState(0);
  const [levels, setLevels] = useState([]);
  const [pos, setPos] = useState('all');        // часть речи: all · noun · verb · adj · adv · other
  const [menu, setMenu] = useState(false);
  // Прокрутили — большой заголовок ушёл: сверху светлая полоса с размытием, «Слова» мелко по центру, кнопка фильтра справа;
  // поиск закреплён под ней (просьба дизайнера, 10.12.2026; макет 4.1c)
  const titleRef = useRef(null);
  const [small, setSmall] = useState(false);
  // iPhone: при открытой клавиатуре Safari сдвигает видимую область вниз (visualViewport.offsetTop), а прокрутка страницы не меняется —
  // закреплённые полоса и поиск уезжают вверх. Сдвигаем их на столько же (--vv-top), чтобы они оставались вверху экрана (10.12.2026).
  useEffect(() => {
    const vv = window.visualViewport; if (!vv) return undefined;
    const root = document.documentElement.style;
    const set = () => root.setProperty('--vv-top', Math.max(0, Math.round(vv.offsetTop)) + 'px');
    vv.addEventListener('resize', set); vv.addEventListener('scroll', set); set();
    return () => { vv.removeEventListener('resize', set); vv.removeEventListener('scroll', set); root.removeProperty('--vv-top'); };
  }, []);
  // Поиск после прокрутки закреплён жёстко (position: fixed) под полосой — от длины списка не зависит (sticky отпускал поле,
  // когда слов мало или ничего не найдено). slotRef — место поиска в списке, pinned — поле дошло до полосы (10.12.2026).
  const slotRef = useRef(null), barRef = useRef(null);
  const [pinned, setPinned] = useState(false);
  const pinTop = () => (barRef.current ? parseFloat(getComputedStyle(barRef.current).paddingTop) || 0 : 0) + 60;
  useEffect(() => {
    const check = () => { const el = titleRef.current; if (el) setSmall(el.getBoundingClientRect().bottom < 56);
      const sl = slotRef.current; if (sl) setPinned(sl.getBoundingClientRect().top <= pinTop()); };
    check(); addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  const [shownN, setShownN] = useState(PAGE);
  const [query, setQuery] = useState(route.q || '');
  const [part, setPart] = useState(route.part || '');
  useEffect(() => { if (route.y) { const y = route.y; requestAnimationFrame(() => scrollTo(0, y)); } }, []);
  const words = allWords(course);
  const byStatus = words.filter((w) => {
    const s = status(p.cards[w.id]);
    if (filter === 'learned' && s !== 'learned') return false;
    if (filter === 'fresh' && s === 'learned') return false;   // «Нові» — всё, что не вивчено (и пройденные сегодня)
    if (pos !== 'all' && posGroup(w.pos) !== pos) return false;
    return !levels.length || levels.includes(w.lvl);
  });
  const q = norm(query);
  // с запросом — только подходящие слова, лучшие совпадения сверху (сначала само слово, потом — чья это форма); без запроса — весь список как раньше
  const forms = useMemo(() => byForm(course, q), [q, course.words]);
  const list = !q ? byStatus : byStatus.map((w, i) => { const r = rank(q, [w.w, w.us], L(w.tr)); return [w, r && forms.has(w) ? 0.5 : r, i]; }).filter((x) => x[1] >= 0)
    .sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
  // набираем при закреплённом поле — результаты сразу под ним: страница встаёт так, что начало списка — под полем
  const search = (v) => { setQuery(v); route.q = v; setShownN(PAGE); setOpen(null); if (!v) { setPart(''); route.part = ''; }
    const sl = slotRef.current; if (!sl) return;
    const y = Math.round(sl.getBoundingClientRect().top + scrollY - pinTop());
    if (scrollY > y) requestAnimationFrame(() => scrollTo(0, y)); };
  const lang = ttsLang(course);
  // разделы результатов: фильтр по уровню действует и на них
  const inLevel = (l) => !levels.length || !l || levels.includes(l);
  const found = useMemo(() => ({ grammar: q ? findRules(course, q, inLevel) : [], collections: q ? findCollections(course, q, inLevel) : [] }), [q, levels.join(), course.words]);
  const count = { words: list.length, grammar: found.grammar.length, collections: found.collections.length }, parts = ['words', 'grammar', 'collections'].filter((x) => count[x]);
  const at = parts.includes(part) ? part : parts[0] || 'words', rows = at === 'words' ? list : found[at];
  const pick = (v) => { setPart(v); route.part = v; setShownN(PAGE); };
  const openFound = (x) => { route.y = scrollY; const { group: g, open: o } = x;
    if (g ? g.type === 'irregular' : o.verbs) return go(...(g ? ['group', { group: g.id }] : ['verbs', { group: o.verbs, from: o.from }]));
    return go(o && o.group ? 'group' : 'collection', g ? { groups: [g.id], size: 'all', review: true } : o); };
  const giveBack = (w) => {
    returnToLearning(course, w.id);
    setAsk(null); redraw((n) => n + 1);
    if (toast) toast(t('words.returned', { w: w.w }));
  };
  const tog = (l) => { setLevels(l === 'all' ? [] : levels.includes(l) ? levels.filter((x) => x !== l) : [...levels, l]); setShownN(PAGE); };
  const extra = levels.length + (pos !== 'all' ? 1 : 0);
  const filterBtn = html`<button class="filter-btn t-label-13-medium" aria-expanded=${menu} aria-label=${`${t('words.filter')}: ${[t('words.' + filter), ...levels, pos !== 'all' && t('words.posGroup')[pos]].filter(Boolean).join(', ')}`} onClick=${() => setMenu(!menu)}>
      <${Icon} name="filter" size=${17} /><span>${t('words.' + filter)}</span>${extra > 0 && html`<span class="filter-btn__n t-label-11">${extra}</span>`}</button>`;
  // Заголовок — просто «Слова» (без «5 818 слів у курсі»); фильтры свёрнуты в кнопку справа вверху (решение дизайнера, 10.12.2026; макеты 4.1, 4.1b)
  return html`<${Screen} cls="screen--tab screen--words">
    <div class="words-top">${filterBtn}</div>
    <div ref=${titleRef}><${Title} main=${t('words.title')} /></div>
    <div ref=${barRef} class=${'nav-small nav-small--words' + (small ? ' nav-small--on' : '')} aria-hidden=${small ? 'false' : 'true'}>
      <span class="t-title-m">${t('words.title')}</span><div class="nav-small__right">${small && filterBtn}</div></div>
    ${menu && html`<${FilterMenu} filter=${filter} levels=${levels} pos=${pos} onClose=${() => setMenu(false)}
      onFilter=${(v) => { setFilter(v); setShownN(PAGE); }} onLevel=${tog} onPos=${(v) => { setPos(v); setShownN(PAGE); }} />`}
    <div class="words-search-slot" ref=${slotRef}><div class=${'words-search' + (pinned ? ' words-search--small' : '')}>
      <${SearchField} value=${query} onInput=${search} placeholder=${t('words.search')} clearLabel=${t('words.clearSearch')} closeLabel=${t('common.close')} keepScroll /></div></div>
    <p class="sr-only" role="status">${q && (parts.map((x) => `${t('words.part.' + x)}: ${count[x]}`).join(', ') || t('words.notFound', { q: query.trim() }))}</p>
    ${q && parts.length > 1 && html`<${Segmented} key=${parts.join()} cls="words-parts" value=${at} onChange=${pick} options=${parts.map((x) => ({ value: x, label: t('words.part.' + x) }))} />`}
    <div class=${'word-list word-list--tight' + (q ? ' word-list--search' : '')}>${rows.length && at !== 'words' ? rows.slice(0, shownN).map((x) => html`<${FoundRow} key=${x.id} x=${x} lang=${lang} onClick=${() => openFound(x)} />`)
      : list.length ? list.slice(0, shownN).map((w) => html`<${ExpandRow} key=${w.id} course=${course} w=${w} lang=${lang}
      open=${open === w.id} onToggle=${() => setOpen(open === w.id ? null : w.id)}
      onReturn=${status(p.cards[w.id]) === 'learned' ? () => setAsk(w) : null} />`)
      : html`<p class="t-body-15 muted center">${q ? t('words.notFound', { q: query.trim() }) : t('words.empty')}</p>`}</div>
    ${rows.length > shownN && html`<button class="more t-label-15-medium" onClick=${() => setShownN(shownN + PAGE)}>${t('common.more')}</button>`}
    ${ask && html`<${ReturnSheet} course=${course} w=${ask} onClose=${() => setAsk(null)} onYes=${() => giveBack(ask)} />`}
  </${Screen}>`;
}

// Найденное правило или экран подборки: уровень, название, перевод или связанные слова, название подборки
const FoundRow = ({ x, lang, onClick }) => html`<button class="learned-row card found-row" onClick=${onClick}><span class="learned-row__top">
  <span class="word-row__text word-row__text--cols">${x.lvl ? html`<${LevelTag} lvl=${x.lvl} />` : html`<span class="found-row__icon"><${Icon} name="grid" size=${16} /></span>`}
    <span class="word-row__body"><span class="t-label-17 word-row__word" lang=${x.group ? undefined : lang}>${x.title}</span>
      ${x.sub && html`<span class="t-label-14 muted" lang=${x.own ? lang : undefined}>${x.sub}</span>`}
      ${(x.more || x.group) && html`<span class="t-label-13 muted found-row__more">${x.group ? pn(x.group.items.length, x.group.type === 'irregular' ? 'verbs' : 'words') : x.more}</span>`}</span></span>
  <span class="ib ib--grey found-row__go" style="--ib:40px"><${Icon} name="chevron-right" size=${18} /></span></span></button>`;

// Строка слова с примерами (компонент Aura/Word row expand: Collapsed / Expanded) — экран 18.
// onReturn — только у выученных слов: кнопка «Повернути у вивчення».
function ExpandRow({ course, w, lang, open, onToggle, onReturn }) {
  const word = w.w;
  return html`<div class=${cx('learned-row card', open && 'learned-row--open')}>
    <div class="learned-row__top" onClick=${onToggle}>
      <div class="word-row__text word-row__text--cols"><${LevelTag} lvl=${w.lvl} quiet />
        <div class="word-row__body"><div class="word-row__head"><${BigWord} text=${word} cls="t-label-17 word-row__word" lang=${lang} />${posShort(w.pos) && html`<span class="word-row__pos t-label-12 muted" aria-hidden="true">${posShort(w.pos)}</span>`}</div>
        ${'' /* транскрипции в списке нет (решение дизайнера, 10.12.2026) — она есть в карточке слова в занятии */}
        <div class="t-label-14 muted"><${TrLines} text=${L(w.tr)} say=${`${L(w.tr)}. ${posFull(w.pos)}, ${w.lvl}`} /></div></div></div>
      <${SpeakButton} text=${word} lang=${lang} />
      <button class="ib ib--grey learned-row__chev" style="--ib:40px" aria-expanded=${open} aria-label=${`${t('words.examples')}: ${word}`}><${Icon} name="chevron-down" size=${18} /></button>
    </div>
    ${open && html`<div class="learned-row__body">
      ${w.ex.length > 0 && html`<div class="examples">${exShown(w).map((ex) => html`<${Example} ex=${ex} hl=${[w.w]} />`)}</div>`}
      ${onReturn && html`<button class="learned-row__back t-label-14-strong" onClick=${onReturn}><${Icon} name="refresh" size=${16} />${t('words.returnToLearning')}</button>`}
    </div>`}
  </div>`;
}

// Лист 04b: «Повернути у вивчення?»
function ReturnSheet({ course, w, onClose, onYes }) {
  return html`<${Sheet} onClose=${onClose}>
    <div class="sheet__head sheet__head--row"><div><div class="t-heading-h2" lang=${ttsLang(course)} ...${asHead(2)}>${w.w}</div><div class="t-label-15 muted">${L(w.tr)}</div></div>
      <${IconButton} icon="close" onClick=${onClose} label=${t('common.close')} /></div>
    <p class="t-body-15 muted">${t('words.returnText')}</p>
    <${Button} variant="dark" label=${t('words.returnToLearning')} onClick=${onYes} />
  </${Sheet}>`;
}

// Часть речи: в строке — сокращение мелко серым («дієсл.», «ім.»), в фильтре — группы (10.12.2026)
const POS_GROUPS = ['noun', 'verb', 'adj', 'adv', 'other'];
const posGroup = (p) => (['noun', 'verb', 'adj', 'adv'].includes(p) ? p : 'other');
const posShort = (p) => (p && t('words.posShort')[p]) || '';
const posFull = (p) => t('words.posFull')[p] || posShort(p);   // VoiceOver: «существительное», а не «сущ.»

// Меню фильтров (макет 4.1b): под кнопкой справа, белое, скругление 24, тень. Статус — один; рівні — несколько («Усі рівні» сбрасывает);
// частина мови — одна. Закрывается нажатием мимо меню.
function FilterMenu({ filter, levels, pos, onFilter, onLevel, onPos, onClose }) {
  const item = (on, label, onClick) => html`<button class="fmenu__item t-label-16-regular" aria-pressed=${on} onClick=${onClick}>
    <span class="fmenu__check">${on && html`<${Icon} name="check" size=${18} />`}</span>${label}</button>`;
  const ref = useDialog(onClose, false);
  // Меню — сразу под кнопкой, где бы она ни стояла: наверху, чуть прокручена или в закреплённой полосе (25.12.2026)
  const place = () => { const b = [...document.querySelectorAll('.filter-btn')].pop(); if (b && ref.current) ref.current.style.top = `${Math.max(0, b.getBoundingClientRect().bottom) + 2.5}px`; };
  useLayoutEffect(place);
  useEffect(() => { addEventListener('scroll', place, { passive: true }); addEventListener('resize', place); return () => { removeEventListener('scroll', place); removeEventListener('resize', place); }; }, []);
  return html`<div class="fmenu__dim" onClick=${onClose}></div>
    <div ref=${ref} class="fmenu" role="dialog" aria-modal="true">
      <div class="fmenu__head t-label-13 muted" ...${asHead(2)}>${t('words.statusHead')}</div>
      ${['all', 'learned', 'fresh'].map((v) => item(filter === v, t('words.' + v), () => onFilter(v)))}
      <div class="fmenu__sep"></div><div class="fmenu__head t-label-13 muted" ...${asHead(2)}>${t('words.levelHead')}</div>
      ${item(!levels.length, t('words.allLevels'), () => onLevel('all'))}
      ${LEVELS.map((l) => item(levels.includes(l), l, () => onLevel(l)))}
      <div class="fmenu__sep"></div><div class="fmenu__head t-label-13 muted" ...${asHead(2)}>${t('words.posHead')}</div>
      ${item(pos === 'all', t('words.allPos'), () => onPos('all'))}
      ${POS_GROUPS.map((g) => item(pos === g, t('words.posGroup')[g], () => onPos(g)))}
    </div>`;
}
