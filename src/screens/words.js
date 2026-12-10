// Экран 18 «Слова»: все слова курса с поиском и фильтрами; выученные можно вернуть в изучение.
// Отдельный экран 04a «Вивчені слова» убран 18.11.2026 — выученные показывает фильтр «Вивчено».
// В строках нет меток статуса: звук и стрелка с примерами; у выученных — «Повернути у вивчення».
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { LEVELS, exShown } from '../content/index.js';
import { t, L, num, plural } from '../i18n/index.js';
import { progress } from '../core/store.js';
import { status } from '../core/srs.js';
import { shown, ttsLang, returnToLearning } from '../core/words.js';
import { Screen, Title, SearchField, Icon, IconButton, Button, Sheet, LevelTag, SpeakButton, Example, cx } from '../ui/kit.js';

const PAGE = 60;
const DAY = 86400;

// Поиск: по английскому слову (и британскому написанию) и по переводу. Сначала точное совпадение,
// потом слова, которые начинаются с введённого, потом — где введённое в начале второго слова, потом — где угодно;
// переводы — после английских совпадений. Внутри одной группы — порядок курса (от частых слов).
const norm = (s) => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’ʼ`]/g, "'").trim();
function rank(q, w, tr) {
  for (const raw of [w.w, w.wUk]) {
    const s = norm(raw); if (!s) continue;
    if (s === q) return 0;
    if (s.startsWith(q)) return 1;
    if (s.split(/[\s\-\/(]+/).some((part) => part.startsWith(q))) return 2;
    if (s.includes(q)) return 3;
  }
  const parts = norm(tr).split(/[,;/()]\s*/).map((x) => x.trim());
  if (parts.some((x) => x === q)) return 4;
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
    if (toast) toast(t('words.returned', { w: shown(course, w) }));
  };
  const tog = (l) => { setLevels(l === 'all' ? [] : levels.includes(l) ? levels.filter((x) => x !== l) : [...levels, l]); setShownN(PAGE); };
  const extra = levels.length + (pos !== 'all' ? 1 : 0);
  const filterBtn = html`<button class="filter-btn t-label-16" aria-expanded=${menu} aria-label=${t('words.filter')} onClick=${() => setMenu(!menu)}>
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
// Перевод во вкладке «Слова»: каждый вариант значения — с новой строки, после всех кроме последнего «;» (10.12.2026).
// Делим по «;» и по запятым вне скобок; запятую перед союзом («при условии, что», «на случай, если») не трогаем.
const CONJ = new Set(['что', 'если', 'как', 'чтобы', 'когда', 'що', 'якщо', 'як', 'щоб', 'коли', 'ніж', 'чем']);
export function trLines(s) {
  const out = []; let d = 0, cur = '';
  for (const ch of String(s || '')) {
    if (ch === '(') d++; if (ch === ')') d--;
    if ((ch === ';' || ch === ',') && d === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean).reduce((a, x) => (a.length && CONJ.has(x.toLowerCase()) ? (a[a.length - 1] += ', ' + x, a) : [...a, x]), []);
}

function ExpandRow({ course, w, lang, open, onToggle, onReturn }) {
  const word = shown(course, w);
  return html`<div class=${cx('learned-row card', open && 'learned-row--open')}>
    <div class="learned-row__top" onClick=${onToggle}>
      <div class="word-row__text word-row__text--cols"><${LevelTag} lvl=${w.lvl} />
        <div class="word-row__body"><div class="word-row__head"><span class="t-label-17">${word}</span>${posShort(w.pos) && html`<span class="word-row__pos t-label-12 muted">${posShort(w.pos)}</span>`}</div>
        ${'' /* транскрипции в списке нет (решение дизайнера, 10.12.2026) — она есть в карточке слова в занятии */}
        <div class="t-label-14 muted">${trLines(L(w.tr)).map((x, i, a) => html`<div>${x}${i < a.length - 1 ? ';' : ''}</div>`)}</div></div></div>
      <${SpeakButton} text=${word} lang=${lang} />
      <span class="ib ib--grey learned-row__chev" style="--ib:40px" role="button" aria-expanded=${open} aria-label=${t('words.examples')}><${Icon} name="chevron-down" size=${18} /></span>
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
    <div class="sheet__head sheet__head--row"><div><div class="t-heading-h2">${shown(course, w)}</div><div class="t-label-15 muted">${L(w.tr)}</div></div>
      <${IconButton} icon="close" onClick=${onClose} label=${t('common.close')} /></div>
    <p class="t-body-15 muted">${t('words.returnText')}</p>
    <${Button} variant="dark" label=${t('words.returnToLearning')} onClick=${onYes} />
  </${Sheet}>`;
}

// Часть речи: в строке — сокращение мелко серым («дієсл.», «ім.»), в фильтре — группы (10.12.2026)
const POS_GROUPS = ['noun', 'verb', 'adj', 'adv', 'other'];
const posGroup = (p) => (['noun', 'verb', 'adj', 'adv'].includes(p) ? p : 'other');
const posShort = (p) => (p && t('words.posShort')[p]) || '';

// Меню фильтров (макет 4.1b): под кнопкой справа, белое, скругление 24, тень. Статус — один; рівні — несколько («Усі рівні» сбрасывает);
// частина мови — одна. Закрывается нажатием мимо меню.
function FilterMenu({ top, filter, levels, pos, onFilter, onLevel, onPos, onClose }) {
  const item = (on, label, onClick) => html`<button class="fmenu__item t-label-16-regular" aria-pressed=${on} onClick=${onClick}>
    <span class="fmenu__check">${on && html`<${Icon} name="check" size=${18} />`}</span>${label}</button>`;
  return html`<div class="fmenu__dim" onClick=${onClose}></div>
    <div class=${'fmenu' + (top ? ' fmenu--top' : '')} role="menu">
      <div class="fmenu__head t-label-13 muted">${t('words.statusHead')}</div>
      ${['all', 'learned', 'fresh'].map((v) => item(filter === v, t('words.' + v), () => onFilter(v)))}
      <div class="fmenu__sep"></div><div class="fmenu__head t-label-13 muted">${t('words.levelHead')}</div>
      ${item(!levels.length, t('words.allLevels'), () => onLevel('all'))}
      ${LEVELS.map((l) => item(levels.includes(l), l, () => onLevel(l)))}
      <div class="fmenu__sep"></div><div class="fmenu__head t-label-13 muted">${t('words.posHead')}</div>
      ${item(pos === 'all', t('words.allPos'), () => onPos('all'))}
      ${POS_GROUPS.map((g) => item(pos === g, t('words.posGroup')[g], () => onPos(g)))}
    </div>`;
}
