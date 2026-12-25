// Экран 18 «Слова»: все слова курса с поиском и фильтрами; выученные можно вернуть в изучение.
// Отдельный экран 04a «Вивчені слова» убран 18.11.2026 — выученные показывает фильтр «Вивчено».
// В строках нет меток статуса: звук и стрелка с примерами; у выученных — «Повернути у вивчення».
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { LEVELS, exShown } from '../content/index.js';
import { t, L, pn } from '../i18n/index.js';
import { progress } from '../core/store.js';
import { status } from '../core/srs.js';
import { ttsLang, returnToLearning } from '../core/words.js';
import { Screen, Title, SearchField, Icon, IconButton, Button, Sheet, LevelTag, SpeakButton, Example, cx, TrLines, BigWord, asHead, useDialog } from '../ui/kit.js';

const PAGE = 60;

// Поиск: по слову (британское находится и по-американски) и по переводу. Сначала точное совпадение — слово, потом перевод
// (в английском интерфейсе «go» — сразу iet, а уже потом godīgs и govs; 24.12.2026), потом слова, которые начинаются с введённого,
// потом — где введённое в начале второго слова, потом — где угодно; переводы, совпавшие частично, — в конце.
// Внутри одной группы — порядок курса (от частых слов). Латышские слова находятся и без значков над буквами: maja → māja.
const norm = (s) => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’ʼ`]/g, "'").trim();
const bare = (s) => (/[^\x00-\x7f]/.test(s) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '');
function rank(q, w, tr) {
  const own = [norm(w.w), norm(w.us), bare(norm(w.w))].filter(Boolean);
  if (own.includes(q)) return 0;
  q = q.replace(/^to (?=.)/, '');   // «to go» — то же, что «go»: так переведены латышские глаголы на английский
  if (own.includes(q)) return 0;
  const parts = norm(tr).split(/[,;/()]\s*/).map((x) => x.trim().replace(/^to /, ''));
  if (parts.includes(q)) return 1;
  for (const s of own) {
    if (s.startsWith(q)) return 2;
    if (s.split(/[\s\-\/(]+/).some((part) => part.startsWith(q))) return 3;
    if (s.includes(q)) return 4;
  }
  if (parts.some((x) => x.startsWith(q) || x.split(/\s+/).some((y) => y.startsWith(q)))) return 5;
  if (norm(tr).includes(q)) return 6;
  return -1;
}

function allWords(course) {
  const p = progress(course.id);
  return [...Object.values(p.custom), ...course.words];
}

export function Words({ course, toast }) {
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
  const [query, setQuery] = useState('');
  const words = allWords(course);
  const byStatus = words.filter((w) => {
    const s = status(p.cards[w.id]);
    if (filter === 'learned' && s !== 'learned') return false;
    if (filter === 'fresh' && s === 'learned') return false;   // «Нові» — всё, что не вивчено (и пройденные сегодня)
    if (pos !== 'all' && posGroup(w.pos) !== pos) return false;
    return !levels.length || levels.includes(w.lvl);
  });
  const q = norm(query);
  // с запросом — только подходящие слова, лучшие совпадения сверху; без запроса — весь список как раньше
  const list = !q ? byStatus : byStatus.map((w, i) => [w, rank(q, w, L(w.tr)), i]).filter((x) => x[1] >= 0)
    .sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
  // набираем при закреплённом поле — результаты сразу под ним: страница встаёт так, что начало списка — под полем
  const search = (v) => { setQuery(v); setShownN(PAGE); setOpen(null);
    const sl = slotRef.current; if (!sl) return;
    const y = Math.round(sl.getBoundingClientRect().top + scrollY - pinTop());
    if (scrollY > y) requestAnimationFrame(() => scrollTo(0, y)); };
  const lang = ttsLang(course);
  const giveBack = (w) => {
    returnToLearning(course, w.id);
    setAsk(null); redraw((n) => n + 1);
    if (toast) toast(t('words.returned', { w: w.w }));
  };
  const tog = (l) => { setLevels(l === 'all' ? [] : levels.includes(l) ? levels.filter((x) => x !== l) : [...levels, l]); setShownN(PAGE); };
  const extra = levels.length + (pos !== 'all' ? 1 : 0);
  const filterBtn = html`<button class="filter-btn t-label-16" aria-expanded=${menu} aria-label=${`${t('words.filter')}: ${[t('words.' + filter), ...levels, pos !== 'all' && t('words.posGroup')[pos]].filter(Boolean).join(', ')}`} onClick=${() => setMenu(!menu)}>
      <${Icon} name="filter" size=${20} /><span>${t('words.' + filter)}</span>${extra > 0 && html`<span class="filter-btn__n t-label-11">${extra}</span>`}</button>`;
  // Заголовок — просто «Слова» (без «5 818 слів у курсі»); фильтры свёрнуты в кнопку справа вверху (решение дизайнера, 10.12.2026; макеты 4.1, 4.1b)
  return html`<${Screen} cls="screen--tab screen--words" tone="words">
    <div class="words-top">${filterBtn}</div>
    <div ref=${titleRef}><${Title} main=${t('words.title')} /></div>
    <div ref=${barRef} class=${'nav-small nav-small--words' + (small ? ' nav-small--on' : '')} aria-hidden=${small ? 'false' : 'true'}>
      <span class="t-title-m">${t('words.title')}</span><div class="nav-small__right">${small && filterBtn}</div></div>
    ${menu && html`<${FilterMenu} top=${small} filter=${filter} levels=${levels} pos=${pos} onClose=${() => setMenu(false)}
      onFilter=${(v) => { setFilter(v); setShownN(PAGE); }} onLevel=${tog} onPos=${(v) => { setPos(v); setShownN(PAGE); }} />`}
    <div class="words-search-slot" ref=${slotRef}><div class=${'words-search' + (pinned ? ' words-search--small' : '')}>
      <${SearchField} value=${query} onInput=${search} placeholder=${t('words.search')} clearLabel=${t('words.clearSearch')} closeLabel=${t('common.close')} keepScroll /></div></div>
    <p class="sr-only" role="status">${q && pn(list.length, 'words')}</p>
    <div class=${'word-list word-list--tight' + (q ? ' word-list--search' : '')}>${list.length ? list.slice(0, shownN).map((w) => html`<${ExpandRow} key=${w.id} course=${course} w=${w} lang=${lang}
      open=${open === w.id} onToggle=${() => setOpen(open === w.id ? null : w.id)}
      onReturn=${status(p.cards[w.id]) === 'learned' ? () => setAsk(w) : null} />`)
      : html`<p class="t-body-15 muted center">${q ? t('words.notFound', { q: query.trim() }) : t('words.empty')}</p>`}</div>
    ${list.length > shownN && html`<button class="more t-label-15-medium" onClick=${() => setShownN(shownN + PAGE)}>${t('common.more')}</button>`}
    ${ask && html`<${ReturnSheet} course=${course} w=${ask} onClose=${() => setAsk(null)} onYes=${() => giveBack(ask)} />`}
  </${Screen}>`;
}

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
function FilterMenu({ top, filter, levels, pos, onFilter, onLevel, onPos, onClose }) {
  const item = (on, label, onClick) => html`<button class="fmenu__item t-label-16-regular" aria-pressed=${on} onClick=${onClick}>
    <span class="fmenu__check">${on && html`<${Icon} name="check" size=${18} />`}</span>${label}</button>`;
  const ref = useDialog(onClose, false);
  return html`<div class="fmenu__dim" onClick=${onClose}></div>
    <div ref=${ref} class=${'fmenu' + (top ? ' fmenu--top' : '')} role="dialog" aria-modal="true">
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
