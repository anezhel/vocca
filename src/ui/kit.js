// Компоненты Aura — по одному на компонент Figma («Aura · компоненты»). Вид задаёт CSS (src/theme/components.css), здесь только разметка.
import { html, render, useEffect, useLayoutEffect, useState, useRef } from '../../lib/preact-htm.js';
import { ICONS } from './icons.js';
import { t, L, trLang, trCodeOf, uiLang } from '../i18n/index.js';
import { tts } from '../core/tts.js';
import { getState, update } from '../core/store.js';
import { phraseForms } from '../core/forms.js';
import { plain } from '../core/gap.js';
import { loadGrammar, gramOf, gramItems } from '../core/grammar-notes.js';
import { lookup } from '../core/lookup.js';
import { ttsLang } from '../core/words.js';
import { getCourse } from '../content/index.js';

export { html };
export const cx = (...a) => a.filter(Boolean).join(' ');

export const Icon = ({ name, size = 20 }) =>
  html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" aria-hidden="true" dangerouslySetInnerHTML=${{ __html: ICONS[name] || '' }}></svg>`;

// Цветные пятна фона вверху экрана
export const Backdrop = ({ tone = 'warm' }) => html`<div class=${cx('backdrop', 'backdrop--' + tone)} aria-hidden="true"><i></i><i></i><i></i></div>`;

// ── VoiceOver (25.12.2026) ──
// Язык слов и примеров — тот, который учим: английское слово произносит английский голос, а не русский.
export const courseLang = () => ttsLang(getCourse(getState().course));
const CYR = /[А-Яа-яЁёІіЇїЄєҐґ]/;
// Слово или пример — голосом курса; если внутри есть пояснение на кириллице — голосом этого пояснения
export const wordLang = (s) => (CYR.test(s) ? trCodeOf(s) : courseLang());
// Пояснение: на языке интерфейса; в английском интерфейсе бывает на языке переводов; строка целиком на языке курса
// («It is … who / that») — его голосом
export const textLang = (s) => (CYR.test(s) ? trCodeOf(s) : uiLang() !== 'en' && /[A-Za-zÀ-ɏ]{2}/.test(s) ? courseLang() : undefined);
// Safari читает элемент одной фразой, хотя он нарисован кусками: слова примера нажимаются, перевод разбит на строки, число и подпись
// стоят отдельно. Без role="text" каждый кусок — отдельная остановка.
export const asText = (text, lang) => ({ role: 'text', 'aria-label': text, lang });
// Заголовок: по ним переходят жестом, не слушая всё подряд
export const asHead = (level) => (level ? { role: 'heading', 'aria-level': level } : {});
// Новый экран — курсор на его начало: слово, вопрос теста или заголовок; нет их — сам экран. nextFocus: 'keep' — не трогать (запуск,
// вкладки меню), { i, name } — вернулись «Назад»: на строку, с которой ушли. Обычным нажатием это не видно (рамка — только с клавиатуры, base.css).
let nextAt = 'keep', pressed = null;
export const nextFocus = (x) => { nextAt = x; };
const pressables = () => [...document.querySelectorAll('main button')];
// название кнопки без подписи: «Лучшее: 8 / 10» за время теста могло поменяться
const nameOf = (b) => { const w = document.createTreeWalker(b, 4); while (w.nextNode()) if (w.currentNode.data.trim()) return w.currentNode.data; return ''; };
export const lastPressed = () => (pressed && pressed.isConnected ? { i: pressables().indexOf(pressed), name: nameOf(pressed) } : null);
if (typeof document !== 'undefined') {
  document.addEventListener('click', (e) => { pressed = e.target.closest && e.target.closest('button'); }, true);
  const keys = (on) => () => document.documentElement.toggleAttribute('data-keys', on);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pressed = null; else if (e.key === 'Tab' || e.key.startsWith('Arrow')) keys(true)(); }, true);
  document.addEventListener('pointerdown', keys(false), true);
}
export function focusOn(el) {
  if (!el) return undefined;
  if (el.tabIndex < 0) el.tabIndex = -1;
  // сразу после смены экрана VoiceOver фокус не замечает
  const id = setTimeout(() => el.focus({ preventScroll: true }), 80);
  return () => clearTimeout(id);
}
const START = '[data-start], h1, [role="heading"]';
export const focusStart = (root) => focusOn(root && (root.querySelector(START) || root));

// Экран: прокручиваемая часть + закреплённая внизу панель с кнопкой (Bottom bar)
// Прокрутка экрана помнится в самом route: он остаётся в стеке, пока открыт следующий экран
export function useKeepScroll(route, go) {
  useEffect(() => { if (route.y) { const y = route.y; requestAnimationFrame(() => scrollTo(0, y)); } }, []);
  return (...a) => { route.y = scrollY; route.seen = true; go(...a); };
}
export function Screen({ children, bottom, cls, tone, onClick }) {
  const ref = useRef(null);
  useEffect(() => {
    const at = nextAt; nextAt = null;
    if (at === 'keep') return undefined;
    const list = at ? pressables() : [];
    const back = at && (list[at.i] && nameOf(list[at.i]) === at.name ? list[at.i] : at.name && list.find((b) => nameOf(b) === at.name));
    return back ? focusOn(back) : focusStart(ref.current);
  }, []);
  return html`<main ref=${ref} class=${cx('screen', bottom && 'screen--bar', cls)} onClick=${onClick}>
  <${Backdrop} tone=${tone} />
  <div class="screen__content">${children}</div>
  ${bottom && html`<div class="bottom-bar">${bottom}</div>`}
</main>`;
}

// Свайп по карточкам (с 19.11.2026, плавнее — 19.11.2026): вправо — предыдущая карточка, влево — следующая (только уже
// просмотренная). Карточки (всё, кроме верхней строки) идут за пальцем 1 : 1; если листать некуда — тянутся с сопротивлением.
// Отпустили дальше 20 % ширины экрана или быстрым движением — карточка уезжает за край, а новая въезжает с другой стороны
// (enterCls ниже); иначе — мягко возвращается. Пока свайп горизонтальный, страница не прокручивается по вертикали.
// В браузере свайп от самого края не ловим — там жест «назад» Safari; в приложении на экране «Домой» — ловим и от края.
// На компьютере — стрелки ← / →. onPrev / onNext = null — в эту сторону листать нельзя.
export function useSwipe(onPrev, onNext) {
  const cb = useRef({});
  cb.current = { onPrev, onNext };
  useEffect(() => {
    const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const edge = app ? 0 : 16;
    let s = null, raf = 0, busy = false, tgt = null;
    const opts = { passive: false };
    const content = () => document.querySelector('.screen__content');
    // сдвиг карточек: --swipe (px) и --swipe-o (прозрачность); mode: '' — за пальцем, 'back' — вернуться, 'out' — уехать
    const set = (x, mode = '') => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const c = content(); if (!c) return;
        c.classList.toggle('is-dragging', mode === '');
        c.classList.toggle('is-settling', mode === 'back');
        c.classList.toggle('is-leaving', mode === 'out');
        c.style.setProperty('--swipe', x + 'px');
        c.style.setProperty('--swipe-o', String(1 - Math.min(0.5, Math.abs(x) / innerWidth / 1.6)));
      });
    };
    const clear = () => { const c = content(); if (c) { c.classList.remove('is-dragging', 'is-settling', 'is-leaving'); c.style.removeProperty('--swipe'); c.style.removeProperty('--swipe-o'); } };
    const start = (e) => {
      s = null;
      if (busy || e.touches.length !== 1) return;
      const p = e.touches[0];
      if (p.clientX < edge || p.clientX > innerWidth - edge || e.target.closest('.bottom-bar, .sheet, input, textarea, [data-noswipe]')) return;
      s = { x: p.clientX, y: p.clientY, dir: null, dx: 0, pts: [[p.clientX, e.timeStamp]] };
      // iOS: если элемент под пальцем перерисуется (первая карточка — озвучка, загрузка голосов), touchmove / touchend
      // приходят только на старый, уже убранный элемент и до window не доходят — карточка не двигалась (08.12.2026).
      // Поэтому слушаем движение на самом элементе, где начался жест.
      tgt = e.target;
      tgt.addEventListener('touchmove', move, opts); tgt.addEventListener('touchend', end); tgt.addEventListener('touchcancel', end);
    };
    const untrack = () => { if (tgt) { tgt.removeEventListener('touchmove', move, opts); tgt.removeEventListener('touchend', end); tgt.removeEventListener('touchcancel', end); tgt = null; } };
    const move = (e) => {
      if (!s) return;
      const p = e.touches[0], dx = p.clientX - s.x, dy = p.clientY - s.y;
      if (!s.dir) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; s.dir = Math.abs(dx) > Math.abs(dy) ? 'h' : 'v'; }
      if (s.dir !== 'h') return;
      if (e.cancelable) e.preventDefault();          // горизонтальный свайп — страницу не прокручиваем
      s.dx = dx;
      s.pts.push([p.clientX, e.timeStamp]); if (s.pts.length > 5) s.pts.shift();
      const can = dx > 0 ? cb.current.onPrev : cb.current.onNext;
      set(can ? dx : dx / (3 + Math.abs(dx) / 40));   // некуда листать — резинка
    };
    const end = (e) => {
      untrack();
      if (!s) return;
      const { dx, dir, pts } = s; s = null;
      if (dir !== 'h') return;
      const [x0, t0] = pts[0], [x1, t1] = pts[pts.length - 1];
      const v = t1 > t0 ? (x1 - x0) / (t1 - t0) : 0;  // px/мс за последние движения
      const go = dx > 0 ? cb.current.onPrev : cb.current.onNext;
      const far = Math.abs(dx) > Math.min(innerWidth, 600) * 0.2, flick = Math.abs(dx) > 24 && Math.abs(v) > 0.3 && Math.sign(v) === Math.sign(dx);
      if (go && (far || flick)) {
        busy = true;
        set(Math.sign(dx) * innerWidth, 'out');
        setTimeout(() => { busy = false; go(); clear(); }, 170);
      } else {
        set(0, 'back');
        setTimeout(() => { if (!s && !busy) clear(); }, 260);
      }
    };
    const key = (e) => {
      if (busy || (e.target.closest && e.target.closest('input, textarea'))) return;
      const go = e.key === 'ArrowLeft' ? cb.current.onPrev : e.key === 'ArrowRight' ? cb.current.onNext : null;
      if (go) { e.preventDefault(); go(); }
    };
    addEventListener('touchstart', start, { passive: true });
    addEventListener('keydown', key);
    return () => {
      cancelAnimationFrame(raf); clear();
      removeEventListener('touchstart', start); untrack(); removeEventListener('keydown', key);
    };
  }, []);
}
// Класс экрана для въезда карточки после свайпа: 'left' — предыдущая (въезжает слева), 'right' — следующая
export const enterCls = (dir) => dir && 'screen--from-' + dir;

// Aura/CTA — чёрная кнопка с лаймовым кругом-стрелкой. secondary — белая. outline — контурная.
// variant: cta — чёрная со стрелкой в кружке (шаг вперёд); dark — чёрная без стрелки (Aura/Button primary: «Застосувати», «Зрозуміло» в листах); accent — лаймовая с иконкой в белом кружке (04: «Повторити слова, які вчу»)
// spring — пружинка при нажатии, как у пузырька меню (useSpringPress ниже); переход — после отскока
export function Button({ label, onClick, variant = 'cta', disabled, icon = 'arrow-right', cls, small, spring }) {
  const arrow = variant === 'cta' || variant === 'accent';
  const [ref, click] = useSpringPress(spring, onClick);
  return html`<button ref=${ref} class=${cx('btn', 'btn--' + variant, small && 'btn--small', spring && 'btn--spring', cls)} onClick=${click} disabled=${disabled}>
    <span class="btn__label">${label}</span>
    ${arrow && html`<span class="btn__circle"><${Icon} name=${icon} size=${22} /></span>`}
  </button>`;
}

// Aura/Icon button — Style × Size
const ICON_SIZE = { 30: 16, 32: 16, 36: 16, 40: 20, 44: 20, 48: 22, 52: 22, 56: 24 };
export const IconButton = ({ icon, kind = 'glass', size = 44, onClick, label, disabled, cls }) => html`<button
  class=${cx('ib', 'ib--' + kind, cls)} style=${`--ib:${size}px`} onClick=${onClick} aria-label=${label || icon} disabled=${disabled}>
  <${Icon} name=${icon} size=${ICON_SIZE[size] || 20} /></button>`;

export function SpeakButton({ text, lang, kind = 'grey', size = 40 }) {
  return html`<${IconButton} icon="speaker" kind=${kind} size=${size} label=${`${t('common.listen')}: ${text}`}
    onClick=${(e) => { e.stopPropagation(); tts.speak(text, lang); }} />`;
}

// Aura/Level tag
// Перевод слова: каждый вариант значения — с новой строки, после всех кроме последнего «;» (10.12.2026 — «Слова», 11.12.2026 — и в занятии, и в добірках).
// Делим по «;» и по запятым вне скобок; запятую перед союзом («при условии, что», «на случай, если») не трогаем.
const CONJ = new Set(['что', 'если', 'как', 'чтобы', 'когда', 'що', 'якщо', 'як', 'щоб', 'коли', 'ніж', 'чем']);
const PHRASE = /\?$|(^|, )(пожалуйста|будь ласка|please)(?=[,!?]|$)/;   // целая фраза («извините, где …?», «счёт, пожалуйста») — одной строкой (24.12.2026)
export function trLines(s) {
  if (PHRASE.test(s)) return String(s).split(';').map((x) => x.trim()).filter(Boolean);
  const out = []; let d = 0, cur = '';
  for (const ch of String(s || '')) {
    if (ch === '(') d++; if (ch === ')') d--;
    if ((ch === ';' || ch === ',') && d === 0) { out.push(cur.trim()); cur = ''; continue; }
    cur += ch;
  }
  out.push(cur.trim());
  return out.filter(Boolean).reduce((a, x) => (a.length && CONJ.has(x.toLowerCase()) ? (a[a.length - 1] += ', ' + x, a) : [...a, x]), []);
}

// say — что прочитает VoiceOver, если это не сам перевод
export const TrLines = ({ text, cap, say }) => html`<span ...${asText(say || text, trCodeOf(text))}>${trLines(text).map((x, i, a) => html`<span class="tr-line">${cap && !i ? x.charAt(0).toUpperCase() + x.slice(1) : x}${i < a.length - 1 ? ';' : ''}</span>`)}</span>`;

// Крупное слово на карточке: если длинное слово не помещается в строку (Misunderstanding, Meklētājprogramma), шрифт уменьшается
// ровно настолько, чтобы оно влезло и не заходило под кнопку озвучки (25.12.2026). Высота строки прежняя — карточка не прыгает.
// h — уровень заголовка для VoiceOver, lang — язык слова
export function BigWord({ text, cls = 't-word-xl', h, lang }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const fit = () => {
      const e = ref.current; if (!e) return;
      e.style.fontSize = '';
      if (e.scrollWidth > e.clientWidth + 1) e.style.fontSize = Math.max(12, Math.floor(parseFloat(getComputedStyle(e).fontSize) * e.clientWidth / e.scrollWidth)) + 'px';
    };
    fit(); addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [text]);
  return html`<div class=${cls} ref=${ref} lang=${lang} ...${asHead(h)}>${text}</div>`;
}

// Подпись связки («≈ синонимы», «→ степени», «🇺🇸 в США»): знак VoiceOver читал бы как «приблизительно равно», «стрелка», «флаг» — от него он скрыт («+ make» остаётся)
export function Chip({ text }) {
  const sign = (/^([≈↔≠=→]|[\u{1F1E6}-\u{1F1FF}]{2})\s/u.exec(text) || [''])[0];
  return html`<span>${sign && html`<span aria-hidden="true">${sign}</span>`}${text.slice(sign.length)}</span>`;
}
// quiet — VoiceOver уровень здесь не читает: он уже сказан в другом месте строки
export const LevelTag = ({ lvl, size, quiet }) => lvl ? html`<span class=${cx('level-tag', size && 'level-tag--' + size)} data-level=${lvl} aria-hidden=${quiet ? 'true' : undefined}>${lvl}</span>` : null;


// Подпись над карточкой — заголовок раздела; h=${0} — просто подпись («Повторение» рядом с уровнем)
export const Overline = ({ children, cls, h = 2, lang }) => html`<div class=${cx('t-overline overline', cls)} ...${asHead(h)} lang=${lang || (typeof children === 'string' ? textLang(children) : undefined)}>${children}</div>`;

// Aura/Toggle — рисунок; нажимается вся строка (SettingsRow), она и есть переключатель для VoiceOver
const Toggle = ({ on }) => html`<span class=${cx('toggle', on && 'toggle--on')}><i></i></span>`;

// Aura/Stat
export const Stat = ({ value, label }) => html`<div class="stat card" ...${asText(`${value} ${label}`)}><div class="t-stat-m">${value}</div><div class="t-label-12 muted">${label}</div></div>`;

// Шаги вверху занятия: штрих на каждое слово. Больше 16 — сплошная полоса.
// solid — одна сплошная линия (экраны групп), иначе отрезки; больше 16 шагов — всегда линия
export function Steps({ total, done, solid }) {
  const say = asText(t('common.card', { n: Math.min(done, total), t: total }));
  if (solid || total > 16) return html`<div class=${cx('steps-bar', solid && 'steps-bar--full')} ...${say}><i style=${`width:${Math.round((done / Math.max(1, total)) * 100)}%`}></i></div>`;
  return html`<div class="steps" ...${say}>${Array.from({ length: Math.max(1, total) }, (_, i) => html`<i class=${i <= done ? 'on' : ''}></i>`)}</div>`;
}

// Верхняя панель: крестик или «назад», шаги с подписью, справа — место под иконку
// count — счётчик «4 / 8» справа; с ним прогресс рисуется сплошной линией (экраны групп 11, 19–27)
// Звук в верхней строке (решение дизайнера, 26.11.2026): включён — при перелистывании слово озвучивается само, выключен — тихо.
// Это та же настройка, что «Озвучувати слова» в настройках (state.autoplay).
export function SoundToggle() {
  const on = getState().autoplay !== false;
  return html`<${IconButton} icon=${on ? 'speaker' : 'speaker-off'} cls="sound-toggle" label=${t(on ? 'common.soundOff' : 'common.soundOn')}
    onClick=${() => { if (on) tts.stop(); update((s) => { s.autoplay = !on; }); }} />`;
}

// sound — справа от счётчика кнопка звука (экраны со словами: занятие, добірки, карточки глаголов)
// title — заголовок страницы в одной строке с «Назад» (страницы настроек, 09.12.2026; макеты 4.2c, 4.2d, 4.2f–4.2h)
export function TopBar({ onClose, onBack, label, total, done, right, count, sound, eye, title }) {
  useEscape(onClose || onBack);
  return html`<div class=${cx('top-bar', title && 'top-bar--titled')}>
  ${onClose && html`<${IconButton} icon="close" onClick=${onClose} label=${t('common.close')} />`}
  ${onBack && html`<${IconButton} icon="arrow-left" size=${48} onClick=${onBack} label=${t('common.back')} />`}
  ${title && html`<h1 class="top-bar__title t-title-l">${title}</h1>`}
  <div class=${cx('top-bar__mid', total != null && 'top-bar__mid--line')}>${label && html`<div class="t-label-13 muted">${label}</div>`}${total != null && html`<${Steps} total=${total} done=${done} solid=${!!count} />`}</div>
  ${/* счётчик «13 / 20» убран — только линия прогресса (решение дизайнера, 04.12.2026) */ ''}
  ${/* при счётчике правого блока нет совсем — иначе лишний отступ 12 между линией и кнопкой звука (04.12.2026) */ ''}
  ${!count && html`<div class="top-bar__right">${right || ''}</div>`}
  ${sound && html`<${SoundToggle} />`}
  ${eye && html`<${IconButton} icon=${getState().hideTr ? 'eye-off' : 'eye'} cls="sound-toggle" label=${t(getState().hideTr ? 'menu.showTr' : 'menu.hideTr')}
    onClick=${() => { document.querySelectorAll('.tr--shown').forEach((x) => x.classList.remove('tr--shown')); update((s) => { s.hideTr = !s.hideTr; }); }} />`}
</div>`;
}

// «Сховати переклад» — на всех экранах со словами и примерами (занятие, добірки, неправильні дієслова; 07.12.2026).
// Переводы — элементы с классом .tr; экран с hideTr получает .hide-tr. Нажатие на пример — перевод этого примера,
// на другую карточку (слово, связанные слова) — переводы этой карточки; остальные остаются скрытыми.
export const hideTrCls = () => getState().hideTr && 'hide-tr';
export const revealTr = (e) => {
  if (!getState().hideTr || !e.target.closest) return;
  // строка связанного слова (фразовые, синонимы…) — только её перевод, не всей длинной карточки (07.12.2026);
  // нажатие на кнопку озвучки перевод не открывает
  if (e.target.closest('.speak-btn, button')) return;
  const box = e.target.closest('.example') || e.target.closest('.syn-row') || e.target.closest('.card');
  if (box) box.querySelectorAll('.tr').forEach((x) => x.classList.add('tr--shown'));
};

// Заголовок экрана: строка + курсивная вторая строка (Heading H1 + H1 Accent)
// у самого h1 тот же стиль, что у строк: иначе высота строки браузера по умолчанию раздвигает их (Figma: 34 / 34)
export const Title = ({ main, accent, cls }) => html`<h1 class=${cx('title t-heading-h1', cls)}><span ...${asText(accent ? `${main} ${accent}` : main)}><span class="t-heading-h1">${main}</span>${accent && html`<br /><span class="t-heading-h1-accent">${accent}</span>`}</span></h1>`;

// Переключатель-сегменты
// Пружинка как у пузырька нижнего меню: жёсткость 420, затухание 0,62 — переезжает с лёгким перелётом.
export const SPRING = { k: 420, zeta: 0.62 };

// Пружинка при нажатии на кнопку — в духе пузырька меню: палец вниз — кнопка быстро чуть сжимается (до 0,95),
// отпустил — возвращается на той же пружине (420 / 0,62) с лёгким перелётом (~1,02). Действие кнопки выполняется через
// PRESS_DELAY мс — в момент отскока, иначе экран сменится раньше, чем пружинку видно. С клавиатуры — тот же отскок.
// Если в системе «Уменьшить движение» — без анимации и без задержки.
// Сильнее (22.12.2026, просьба дизайнера): сжатие до 0,9 (было 0,95), отскок мягче и с бо́льшим перелётом (~1,05; было ~1,02),
// пружина отскока 360 / 0,42 (было 420 / 0,62), действие — через 240 мс (было 180), чтобы отскок успел быть виден.
// 22.12.2026, вторая правка: 0,9 / ~1,07 оказалось слишком сильно — середина: сжатие 0,93, перелёт ~1,03, пружина 400 / 0,5, 200 мс
// (до усиления было 0,95 / ~1,02, 420 / 0,62, 180 мс).
const PRESS_DELAY = 200;
const PRESS = { scale: 0.93, k: 400, zeta: 0.5, kick: 3.8 };
// spring="soft" — слабее, для большой «Вчити слова» (22.12.2026): сжатие 0,96, перелёт ~1,015
const PRESS_SOFT = { scale: 0.96, k: 420, zeta: 0.55, kick: 2.8 };
// spring="tap" — карточки «Ленты» (25.12.2026): ряд листается пальцем, поэтому сжимаем только нажатие. Палец едет — карточка стоит:
// сжатие начинается через TAP_WAIT мс и отменяется, как только палец сдвинулся; отмена — без толчка наружу
const PRESS_TAP = { scale: 0.95, k: 400, zeta: 0.5, kick: 2.4 };
const TAP_WAIT = 80, TAP_MOVE = 6;
// part — что сжимается (селектор внутри кнопки, напр. шеврон строки); delay — через сколько выполнить действие (раскрытие — сразу, 0)
function useSpringPress(on, onClick, part, delay = PRESS_DELAY) {
  const ref = useRef(null), st = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el) return undefined;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tap = on === 'tap', P = tap ? PRESS_TAP : on === 'soft' ? PRESS_SOFT : PRESS;
    const s = (st.current = { x: 1, v: 0, target: 1, pressed: false, raf: 0, last: 0, reduce, busy: false });
    const tgt = () => (part && el.querySelector(part)) || el;
    const draw = () => { tgt().style.transform = Math.abs(s.x - 1) < 0.0005 ? '' : `scale(${s.x.toFixed(4)})`; };
    const step = (time) => {
      const dt = Math.min(0.032, (time - (s.last || time)) / 1000); s.last = time;
      const k = s.pressed ? 900 : P.k, c = 2 * Math.sqrt(k) * (s.pressed ? 0.95 : P.zeta);
      s.v += (k * (s.target - s.x) - c * s.v) * dt; s.x += s.v * dt; draw();
      if (s.pressed || Math.abs(s.v) > 0.002 || Math.abs(s.target - s.x) > 0.0005) s.raf = requestAnimationFrame(step);
      else { s.x = s.target; s.v = 0; s.raf = 0; s.last = 0; draw(); }
    };
    s.kick = () => { if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(step); } };
    const press = () => { s.pressed = true; s.target = P.scale; s.kick(); };
    let wait = 0, from = null;
    const down = (e) => {
      if (reduce || e.button > 0 || el.disabled) return;
      if (!tap) { press(); return; }
      from = e; clearTimeout(wait); wait = setTimeout(press, TAP_WAIT);
    };
    // отпустил — толчок наружу: кнопка на миг чуть больше обычной (~1,02) и пружинит обратно
    const up = (e) => {
      clearTimeout(wait); from = null;
      if (!s.pressed) return;
      s.pressed = false; s.target = 1;
      if (!tap) s.v += P.kick; else if (e.type === 'pointerup') s.v += P.kick * Math.min(1, (1 - s.x) / (1 - P.scale));   // коротко нажали — толчок слабее
      s.kick();
    };
    const move = (e) => { if (from && Math.hypot(e.clientX - from.clientX, e.clientY - from.clientY) > TAP_MOVE) up(e); };
    el.addEventListener('pointerdown', down);
    if (tap) el.addEventListener('pointermove', move);
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.addEventListener(t, up);
    return () => {
      clearTimeout(wait); cancelAnimationFrame(s.raf); tgt().style.transform = '';
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) el.removeEventListener(t, up);
    };
  }, [on]);
  const click = !on || !onClick ? onClick : (e) => {
    const s = st.current;
    if (!s || s.reduce) { onClick(e); return; }
    if (s.busy) return;   // второе нажатие во время отскока не повторяет действие
    s.busy = true;
    if (!s.pressed && s.x > 0.98) { s.v = -2.2; s.kick(); }   // с клавиатуры или быстрое касание карточки — короткий толчок
    if (!delay) { s.busy = false; onClick(e); return; }
    setTimeout(() => { s.busy = false; onClick(e); }, delay);
  };
  return [ref, click];
}
// Кнопка с пружинкой (11.12.2026): «Вчити» на «Практиці», строки с шевроном (part — сжимается только шеврон, delay 0 — раскрывается сразу)
export function SpringButton({ cls, onClick, part, delay, spring = true, children, ...rest }) {
  const [ref, click] = useSpringPress(spring, onClick, part, delay);
  return html`<button ref=${ref} class=${cls} onClick=${click} ...${rest}>${children}</button>`;
}

// Переключатель «Усі / Вчу / Вивчено / Нові». Чёрная «таблетка» переезжает к выбранному пункту с пружинкой,
// как пузырёк в меню; внутри неё — копия подписей белым, поэтому цвет текста меняется ровно там, где таблетка.
export function Segmented({ options, value, onChange, cls, lang }) {
  const ref = useRef(null), pillRef = useRef(null), lensRef = useRef(null), st = useRef(null);
  const idx = Math.max(0, options.findIndex((o) => o.value === value));
  const latest = useRef(idx); latest.current = idx;
  useLayoutEffect(() => {
    const el = ref.current, pill = pillRef.current, lens = lensRef.current, PADS = 4;
    const s = (st.current = { x: 0, v: 0, w: 0, u: 0, target: 0, width: 0, raf: 0, last: 0 });   // x, v — центр таблетки и его скорость; w, u — ширина
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const measure = () => { s.W = el.clientWidth; s.H = el.clientHeight; lens.style.width = s.W + 'px'; lens.style.height = s.H + 'px'; };
    // пункты бывают разной ширины (табы правил — по длине подписи), поэтому место и ширину берём у самого пункта (25.12.2026)
    const aim = (i) => { const b = el.children[i]; s.target = b.offsetLeft + b.offsetWidth / 2; s.width = b.offsetWidth; };
    const draw = () => {
      const w = s.w, h = s.H - 2 * PADS;
      pill.style.width = w + 'px'; pill.style.height = h + 'px';
      pill.style.transform = `translate(${s.x - w / 2}px, ${PADS}px)`;
      lens.style.transform = `translate(${w / 2 - s.x}px, ${-PADS}px)`;
    };
    const step = (time) => {
      const dt = Math.min(0.032, (time - (s.last || time)) / 1000); s.last = time;
      const c = 2 * Math.sqrt(SPRING.k) * (reduce ? 1 : SPRING.zeta);
      s.v += (SPRING.k * (s.target - s.x) - c * s.v) * dt; s.x += s.v * dt;
      s.u += (SPRING.k * (s.width - s.w) - 2 * Math.sqrt(SPRING.k) * s.u) * dt; s.w += s.u * dt;   // ширина — без отскока
      draw();
      if (Math.abs(s.v) > 2 || Math.abs(s.target - s.x) > 0.3 || Math.abs(s.width - s.w) > 0.3) s.raf = requestAnimationFrame(step);
      else { set(); s.raf = 0; s.last = 0; draw(); }
    };
    const set = () => { s.x = s.target; s.w = s.width; s.v = s.u = 0; };
    s.goTo = (i) => { aim(i); if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(step); } };
    const ro = new ResizeObserver(() => { measure(); cancelAnimationFrame(s.raf); s.raf = 0; aim(latest.current); set(); draw(); });
    ro.observe(el); measure(); aim(latest.current); set(); draw();
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf); };
  }, [options.length]);
  useEffect(() => { const s = st.current; if (s && s.goTo) s.goTo(idx); }, [idx]);
  return html`<div class=${cx('seg', cls)} ref=${ref} role="tablist" lang=${lang}>${options.map((o) => html`<button key=${o.value} role="tab" aria-selected=${o.value === value}
    class=${cx('seg__item', o.value === value && 'seg__item--on')} onClick=${() => onChange(o.value)}>${o.label}</button>`)}
    <div class="seg__pill" ref=${pillRef} aria-hidden="true"><div class="seg__lens" ref=${lensRef}>${options.map((o) => html`<span key=${o.value} class="seg__item">${o.label}</span>`)}</div></div>
  </div>`;
}

// Поле поиска (Aura/Search field): иконка лупы, текст, круглая кнопка очистки, когда что-то введено
// closeLabel — когда поле в фокусе (открыта клавиатура), справа круглый крестик: очищает поиск и закрывает клавиатуру (10.12.2026, Figma 4.1d)
// keepScroll — при нажатии на поле страница остаётся там, куда прокрутили (10.12.2026): поиск закреплён сверху, видны те же слова.
// На iPhone Safari при фокусе прокручивает страницу к полю — поэтому фокус ставим сами (preventScroll), а сдвиг, если он
// всё же случился, пока выезжает клавиатура, сразу возвращаем.
function holdScroll(input) {
  const y = scrollY;
  input.focus({ preventScroll: true });
  const back = () => { if (Math.abs(scrollY - y) > 1) scrollTo(0, y); };
  const vv = window.visualViewport;
  const stop = () => { removeEventListener('scroll', back); vv && vv.removeEventListener('resize', back); };
  addEventListener('scroll', back); vv && vv.addEventListener('resize', back);
  setTimeout(stop, 700);
  return stop;   // начали печатать — страницу двигает уже список результатов, не держим
}
export function SearchField({ value, onInput, placeholder, clearLabel, closeLabel, keepScroll }) {
  const ref = useRef(null), hold = useRef(null);
  const [focus, setFocus] = useState(false);
  const field = html`<label class="search">
    <${Icon} name="search" size=${20} />
    <input ref=${ref} class="search__input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off"
      autocapitalize="off" spellcheck="false" placeholder=${placeholder} aria-label=${placeholder} value=${value}
      onInput=${(e) => { if (hold.current) { hold.current(); hold.current = null; } onInput(e.currentTarget.value); }} onFocus=${() => setFocus(true)}
      onTouchEnd=${keepScroll ? (e) => { if (document.activeElement !== e.currentTarget) { e.preventDefault(); hold.current = holdScroll(e.currentTarget); } } : null} onBlur=${() => setFocus(false)}
      onKeyDown=${(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') onInput(''); }} />
    ${value && !(closeLabel && focus) && html`<button type="button" class="search__clear" aria-label=${clearLabel} onClick=${(e) => { e.preventDefault(); onInput(''); ref.current && ref.current.focus(); }}>
      <${Icon} name="close" size=${16} /></button>`}
  </label>`;
  if (!closeLabel) return field;
  return html`<div class=${cx('search-row', focus && 'search-row--open')}>${field}
    ${focus && html`<button type="button" class="ib ib--white search-row__close" style="--ib:46px" aria-label=${closeLabel}
      onPointerDown=${(e) => e.preventDefault()} onClick=${() => { onInput(''); ref.current && ref.current.blur(); }}><${Icon} name="close" size=${20} /></button>`}</div>`;
}

// Пока открыт лист или окно, страница под ним не прокручивается (просьба дизайнера, 05.12.2026).
// На iPhone overflow: hidden у body не держит прокрутку пальцем — поэтому body закрепляется (position: fixed) на текущем месте,
// а после закрытия возвращается туда же. Прокручивается только содержимое окна.
let locks = 0, savedY = 0;
function lockScroll() {
  if (locks++ === 0) { savedY = scrollY; Object.assign(document.body.style, { position: 'fixed', top: `-${savedY}px`, left: '0', right: '0', overflow: 'hidden' }); }
  return () => { if (--locks === 0) { Object.assign(document.body.style, { position: '', top: '', left: '', right: '', overflow: '' }); scrollTo(0, savedY); } };
}
// Страницу — в начало. Под открытым окном тоже: закроется — останемся в начале, а не там, где были
export function toTop() { if (locks) { savedY = 0; document.body.style.top = '0px'; } else scrollTo(0, 0); }

// Escape, он же жест «назад» в VoiceOver (зигзаг двумя пальцами): закрывает окно, а если окна нет — экран
export function useEscape(run, dialog) {
  const cb = useRef(null); cb.current = run;
  useEffect(() => {
    const k = (e) => {
      if (e.key !== 'Escape' || !cb.current) return;
      if (!dialog && (document.querySelector('[aria-modal]') || (e.target.closest && e.target.closest('input, textarea')))) return;
      cb.current();
    };
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, []);
}
// Открытое окно: страница под ним стоит (lock), курсор VoiceOver — на заголовке окна, после закрытия — снова на кнопке,
// которая его открыла; клавиша Tab из окна не выходит
export function useDialog(onClose, lock = true) {
  const ref = useRef(null);
  useEffect(() => (lock ? lockScroll() : undefined), []);
  useEscape(onClose, true);
  useEffect(() => {
    const box = ref.current, from = pressed && pressed.isConnected ? pressed : document.activeElement, off = focusStart(box), head = box.querySelector('[role="heading"]');
    if (head) box.setAttribute('aria-label', head.textContent);
    const tab = (e) => {
      if (e.key !== 'Tab') return;
      const all = [...box.querySelectorAll('button, input, textarea, a[href]')].filter((x) => !x.disabled), i = all.indexOf(document.activeElement);
      if (all.length && (e.shiftKey ? i <= 0 : i === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    };
    box.addEventListener('keydown', tab);
    return () => { off && off(); if (from && from.isConnected) focusOn(from); };
  }, []);
  return ref;
}

// Нижний лист (bottom sheet)
export function Sheet({ onClose, children, cls }) {
  const ref = useDialog(onClose);
  return html`<div class="sheet-wrap" onClick=${onClose}>
    <div ref=${ref} class=${cx('sheet', cls)} role="dialog" aria-modal="true" onClick=${(e) => e.stopPropagation()}><div class="sheet__grab"></div>${children}</div>
  </div>`;
}

// Модальное окно по центру экрана (например, «20 слів пройдено» в группах)
export function Modal({ onClose, children, cls }) {
  const ref = useDialog(onClose);
  return html`<div class="modal-wrap" onClick=${onClose}>
    <div ref=${ref} class=${cx('modal', cls)} role="dialog" aria-modal="true" onClick=${(e) => e.stopPropagation()}>${children}</div>
  </div>`;
}

// Шапка листа выбора: заголовок (+ подпись) и крестик — закрыть без изменений
export const SheetHead = ({ title, sub, onClose }) => html`<div class="sheet__head sheet__head--row">
  <div class="sheet__titles"><div class="t-heading-h2" ...${asHead(2)}>${title}</div>${sub && html`<div class="t-label-14 muted">${sub}</div>`}</div>
  <${IconButton} icon="close" kind="grey" onClick=${onClose} label=${t('common.close')} /></div>`;


// Подтверждение (выйти из занятия, сбросить прогресс)
// Текст — с переносами строк из перевода (\n); от текста до кнопок 28 (11.12.2026, было 14)
export const ConfirmSheet = ({ title, text, yes, no, danger, onYes, onNo, onClose = onNo }) => html`<${Sheet} onClose=${onClose}>
  <div class="sheet__head confirm-head"><div class="t-heading-h2" ...${asHead(2)}>${title}</div>${text && html`<p class="t-body-15 muted confirm-text">${text}</p>`}</div>
  <div class="row-2 confirm-row"><${Button} variant="secondary" label=${no} onClick=${onNo} /><${Button} variant=${danger ? 'danger' : 'dark'} label=${yes} onClick=${onYes} /></div>
</${Sheet}>`;

// Пример с выделением: «Can I [borrow] your pen?» → borrow подчёркнуто. Без скобок выделяются слова из hl.
// Слово выделяется и в изменённой форме: smiles, decided, went (см. core/forms.js; 25.11.2026)
const markRe = new Map();
export function markRegExp(hl) {
  const key = hl.join('|');
  if (!markRe.has(key)) {
    const words = [...new Set(hl.flatMap((w) => [...phraseForms(w)]))].sort((a, b) => b.length - a.length)
      .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]"));
    // границы слова — по буквам любого языка: \b не видит латышские ā, š, ž, и слово ātri не выделялось (24.12.2026)
    markRe.set(key, words.length ? new RegExp(`(?<![\\p{L}\\d_])(${words.join('|')})(?![\\p{L}\\d_])`, 'giu') : null);
  }
  return markRe.get(key);
}
// {…} в тексте — части, которые соответствуют формуле времени («She speak{s}», «I {am} work{ing}»): фиолетовый level/a2-text,
// только в «Як утворюється» (11.12.2026). Фигурные скобки убираем, а места запоминаем — подсветка может быть внутри слова.
function formMarks(text) {
  if (!text || !text.includes('{')) return { text, paint: null };
  const rs = []; let out = '';
  for (const ch of text) { if (ch === '{') rs.push([out.length, out.length]); else if (ch === '}') rs[rs.length - 1][1] = out.length; else out += ch; }
  const paint = (str, start) => {
    const res = []; let cur = '', on = false;
    const push = () => { if (cur) res.push(on ? html`<span class="fhl">${cur}</span>` : cur); cur = ''; };
    for (let j = 0; j < str.length; j++) { const p = start + j, h = rs.some(([a, b]) => p >= a && p < b); if (h !== on) { push(); on = h; } cur += str[j]; }
    push(); return res;
  };
  return { text: out, paint };
}
// Окончание не отрывается от дефиса при переносе строки: «-us → -um», «Divdabis -dams, -dama» (24.12.2026)
export const nb = (s) => (s || '').replace(/(^|[\s{(/+→])-(?=\p{L})/gu, '$1\u2011');
export const FormText = ({ text }) => { const f = formMarks(text); return f.paint ? f.paint(f.text, 0) : text; };
export function Mark({ text: raw, hl = [], tap, active, onTap }) {
  if (!raw) return null;
  const { text, paint } = formMarks(raw);
  if (paint && !text.includes('[')) {   // пример с формулой: каждое слово нажимается, подсветка — по местам
    if (!tap) return paint(text, 0);
    let n = 0, pos = 0;
    return text.split(/([ap]\.m\.|[A-Za-zÀ-ɏ’'][A-Za-zÀ-ɏ’'-]*)/i).map((x, i) => {
      const st = pos; pos += x.length;
      if (!(i % 2)) return paint(x, st);
      const k = n++;
      return html`<span class=${cx('tw', active === k && 'tw--on')} data-tw=${k} onClick=${(e) => { e.stopPropagation(); onTap(k, x, e.currentTarget); }}>${paint(x, st)}</span>`;
    });
  }
  let parts;
  if (text.includes('[')) parts = text.split(/(\[[^\]]+\])/).map((p) => (p.startsWith('[') ? { b: p.slice(1, -1) } : p));
  else {
    const re = markRegExp(hl.filter(Boolean));
    parts = re ? text.split(re).map((p, i) => (i % 2 ? { b: p } : p)) : [text];
  }
  if (!tap) return parts.map((p) => (typeof p === 'string' ? p : html`<b class="mark">${p.b}</b>`));
  // каждое слово нажимается (04.12.2026): <span class="tw"> с номером; нажатое — жёлтое (bg/accent)
  let n = 0;
  const words = (str) => str.split(/([ap]\.m\.|[A-Za-zÀ-ɏ’'][A-Za-zÀ-ɏ’'-]*)/i).map((x, i) => {   // a.m. / p.m. — одним словом (10.12.2026)
    if (!(i % 2)) return x;
    const k = n++;
    return html`<span class=${cx('tw', active === k && 'tw--on')} data-tw=${k} onClick=${(e) => { e.stopPropagation(); onTap(k, x, e.currentTarget); }}>${x}</span>`;
  });
  // выделенная фраза из нескольких слов (by accident) — нажимается целиком: подсветка, перевод и озвучка всей фразы (08.12.2026)
  const whole = (str) => { const k = n++; return html`<span class=${cx('tw', active === k && 'tw--on')} data-tw=${k} onClick=${(e) => { e.stopPropagation(); onTap(k, str, e.currentTarget); }}>${str}</span>`; };
  return parts.map((p) => (typeof p === 'string' ? words(p) : html`<b class="mark">${/\s/.test(p.b.trim()) ? whole(p.b) : words(p.b)}</b>`));
}

// Тултип «слово — переклад» над нажатым словом примера (решение дизайнера, 04.12.2026; макет 2.4 «Нове слово»):
// чёрная плашка bg/inverse, белый Label/14, поля 8 / 12, скругление 10; над словом через 6, не выходит за края примера.
function useWordTip(ctx = '') {   // ctx — перевод предложения: по нему выбираем значение слова (court: суд или корт)
  const [tip, setTip] = useState(null);   // { k, info, el }
  const box = useRef(null), tipRef = useRef(null);
  useEffect(() => {
    if (!tip) return undefined;
    const off = (e) => { if (!tipRef.current || !tipRef.current.contains(e.target)) setTip(null); };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [tip]);
  useLayoutEffect(() => {
    const t = tipRef.current, b = box.current; if (!tip || !t || !b) return;
    const br = b.getBoundingClientRect(), wr = tip.el.getBoundingClientRect();
    const x = Math.max(0, Math.min(br.width - t.offsetWidth, wr.left - br.left + wr.width / 2 - t.offsetWidth / 2));
    t.style.left = x + 'px'; t.style.top = (wr.top - br.top - t.offsetHeight - 6) + 'px'; t.style.visibility = 'visible';
  });
  const onTap = (k, word, el) => {
    if (tip && tip.k === k) return setTip(null);
    // нажатое слово ещё и произносится (просьба дизайнера, 06.12.2026) — вместо кнопки озвучки всего предложения
    // одиночную заглавную (I) iPhone читает как «capital I» — произносим строчной (06.12.2026)
    const say = word.replace(/[^A-Za-zÀ-ɏ’' -]/g, '').trim(), course = getCourse(getState().course);
    tts.speak(/^[A-Z]$/.test(say) ? say.toLowerCase() : say, ttsLang(course));   // голосом того языка, который учим (латышское слово читал английский голос, 24.12.2026)
    setTip({ k, el, info: course.lookup ? course.lookup(word, uiLang() === 'en' ? 'en' : trLang(), k === 0, ctx) : course.id === 'en' ? lookup(word, trLang(), k === 0, ctx) : null });   // k === 0: первое слово с заглавной — ещё не имя
  };
  const view = tip && tip.info && html`<div class="word-tip t-label-14" ref=${tipRef} style="visibility:hidden">
    ${tip.info.word}${tip.info.base ? html` <span class="word-tip__base">(${tip.info.base})</span>` : ''}${tip.info.tr ? (tip.info.tr[0] === '=' ? ' ' : ' — ') + tip.info.tr : ''}</div>`;
  return { box, active: tip ? tip.k : -1, onTap, view };
}

// Пример: строка по-английски + перевод
// pre — метка перед предложением: серая V1 / V2 / V3 с чёрным текстом, размер как у меток форм (решение дизайнера, 29.11.2026;
// было «V1 · » тем же шрифтом, 25.11.2026)
// gram — показывать ссылку «Граматика» (только в занятии: новое слово и повторение — решение дизайнера, 04.12.2026)
// Метка формы глагола: V1–V3, у латышского — inf., tag., pag. (25.12.2026): у слов ширина одна, чтобы текст рядом стоял ровно
export const FormTag = ({ tag, cls = 'verb-form__tag' }) => html`<span class=${cx(cls, 't-label-11', !/\d/.test(tag) && 'is-word')}>${tag}</span>`;
export function Example({ ex, hl, pre, gram, alt }) {
  const w = useWordTip(L(ex));
  // предложение — 18 / 24 Medium (было 16 / 22). Кнопки озвучки предложения нет (с 06.12.2026; была с 04.12.2026):
  // нажатие на слово — подсветка, перевод в тултипе и произношение этого слова
  const line = (en) => ({ class: 't-body-18-medium example__en', ...asText(plain(en), courseLang()) });   // целиком и своим голосом
  const tr = html`<div class="t-label-14 muted tr" lang=${trCodeOf(L(ex))}>${L(ex)}</div>`;
  const sent = html`<div class="example__line"><div ...${line(ex.en)}><${Mark} text=${ex.en} hl=${hl} tap active=${w.active} onTap=${w.onTap} /></div></div>`
  // alt — сокращённая форма под полной (20.12.2026, примеры в правилах времён): полная → сокращённая → перевод
  const sentAlt = alt ? html`${sent}<div class="example__line example__alt"><div ...${line(alt)}><${Mark} text=${alt} hl=${hl} tap active=${w.active} onTap=${w.onTap} /></div></div>` : sent;
  return pre
  // с меткой: метка слева, предложение и перевод — одной колонкой, выровнены по левому краю текста (решение дизайнера, 29.11.2026)
  ? html`<div class="example example--tagged" ref=${w.box}><${FormTag} tag=${pre} cls="example__tag" /><div class="example__body">
      ${sentAlt}${tr}${gram && html`<${GramLink} ex=${ex} />`}</div>${w.view}</div>`
  : html`<div class="example" ref=${w.box}>${sentAlt}
  ${tr}${gram && html`<${GramLink} ex=${ex} />`}${w.view}</div>`;
}

// Грамматика примера (решение дизайнера, 04.12.2026; макет 2.4 и модальное окно 2.4c): под переводом — ссылка «Граматика»
// с пунктирным подчёркиванием; по нажатию — модальное окно со всеми правилами предложения. Окно рендерится в body
// (внутри карточек есть transform от свайпа — position: fixed там не работает).
let gramHost = null;
// «Формула» и «Когда» — подзаголовки (просьба дизайнера, 05.12.2026); формула — каждая часть до «;» (и после «.» / «?») с новой строки, без точки в конце
const gramParts = (l, t) => (l === 'Формула' ? t.split(/;\s+|(?<=[.?])\s+/).map((x) => x.replace(/\.$/, '')) : [t]);
function openGrammar(ex) {
  loadGrammar().then(() => {
    if (!gramHost) { gramHost = document.createElement('div'); document.body.appendChild(gramHost); }
    const close = () => render(null, gramHost);
    const items = gramItems(gramOf(ex.en), trLang(), ex.en);
    render(html`<${Modal} cls="gram-modal" onClose=${close}>
      <div class="gram-modal__head"><div class="t-heading-h2" ...${asHead(2)}>${t('lesson.grammar')}</div><${IconButton} icon="close" kind="grey" onClick=${close} label=${t('common.close')} /></div>
      ${/* заголовок и крестик на месте, прокручивается только содержимое (просьба дизайнера, 08.12.2026) */ ''}
      <div class="gram-modal__body"><${GramEx} ex=${ex} />
      <div class="gram-modal__list">${items.map((it) => html`<div class="gram-item"><div class="t-label-16-strong gram-item__title" ...${asHead(3)}>${it.title}</div>${it.lines ? it.lines.map(([l, t]) => (l ? html`<div class="gram-item__sub t-overline">${l}</div>${l === 'Формула' ? html`<div class="gram-formula">${gramParts(l, t).map((x) => html`<div class="t-label-15-medium">${nb(x)}</div>`)}</div>` : html`<div class="t-body-15">${nb(t)}</div>`}` : html`<div class="t-body-15">${nb(t)}</div>`)) : html`<div class="t-body-15">${nb(it.text)}</div>`}</div>`)}</div></div>
    </${Modal}>`, gramHost);
  });
}
// Пример в окне: слова нажимаются — тултип с переводом, как в карточке (просьба дизайнера, 05.12.2026).
// При «Сховати переклад» перевод примера скрыт и здесь; нажатие на пример — показать.
function GramEx({ ex }) {
  const w = useWordTip(L(ex));
  return html`<div class=${cx('gram-modal__ex', getState().hideTr && 'hide-tr')} ref=${w.box} onClick=${(e) => { const x = e.currentTarget.querySelector('.tr'); if (x) x.classList.add('tr--shown'); }}>
    <div class="t-body-18-medium" ...${asText(plain(ex.en), courseLang())}><${Mark} text=${ex.en} tap active=${w.active} onTap=${w.onTap} /></div><div class="t-label-14 muted tr" lang=${trCodeOf(L(ex))}>${L(ex)}</div>${w.view}</div>`;
}
const GramLink = ({ ex }) => html`<button class="gram-link t-label-14" onClick=${(e) => { e.stopPropagation(); openGrammar(ex); }}>${t('lesson.grammar')}</button>`;

// Пояснення («У чому різниця», «Як це працює»…): строка «word — пояснение» — слово до тире жирным
// (решение дизайнера, 25.11.2026). Жирным — только если до тире есть латиница и это короткий кусок (слово, фраза, «huge і enormous»).
// Первая строка «Протилежне до …» / «Противоположное к …» (антонимы) — заголовок: жирный, отдельным абзацем,
// под ним отступ чуть больше обычного (решение дизайнера, 25.11.2026).
const NOTE_HEAD = /^(Протилежне до|Противоположное к) /;
// noEx — без строк-примеров (английское предложение без кириллицы): в занятии примеры уже в карточках «Приклади» (06.12.2026).
// Каждая новая мысль — с новой строки: предложения внутри строки разбиваются (просьба дизайнера, 06.12.2026).
// Окончания (-y, -es, -ies, -f, -ves…) в пояснениях — жирным (просьба дизайнера, 07.12.2026):
// «-» + латиница в начале строки или после пробела / скобки / кавычки; «well-known» не трогаем.
// Английские вставки в русской / украинской строке — тоже жирным (spend money, a lot of work; 07.12.2026).
// Строка целиком по-английски (пример) — без выделения. В пояснениях на английском латышские слова стоят в [скобках]:
// по буквам их от английских не отличить.
const ends = (str) => (str.includes('[') ? str.split(/\[([^\]]+)\]/) : !CYR.test(str) ? str.split(/((?:^|(?<=[\s(«]))-[a-z]+)/)
  : str.split(/((?:^|(?<=[\s(«]))-[a-z]+|[A-Za-zÀ-ɏ][A-Za-zÀ-ɏ'’-]*(?:[ …]+[A-Za-zÀ-ɏ][A-Za-zÀ-ɏ'’-]*)*)/)).map((p, i) => (i % 2 ? html`<b>${nb(p)}</b>` : nb(p)));
export const Note = ({ text, noEx }) => {
  // неразрывный пробел после точки не разбивает: «було дешево.\u00a0Однак…» — одна ситуация в две фразы (07.12.2026)
  let lines = (text || '').split('\n').flatMap((l) => l.split(/(?<=[.!?])[ \t]+(?=[«“[A-ZА-ЯЁІЇЄҐ])/));
  // пример — английское предложение: с заглавной, без кириллицы и без « — »; пары слов (potato — potatoes) остаются
  if (noEx) lines = lines.filter((l) => !/^[A-Z][^—]*[.!?]$/.test(l) || CYR.test(l));
  const head = NOTE_HEAD.test(lines[0]) ? lines[0] : null;
  if (head) lines = lines.slice(1);
  // Каждое слово с пояснением и его примером — отдельным блоком с отступом (решение дизайнера, 29.11.2026):
  // новый блок начинается со строки «word — …»; строки без него (пример, «Не кажуть …») остаются в блоке слова.
  // жирным — только английское слово или фраза (можно «huge і enormous»), не «Так же tomato» / «Но photo» (06.12.2026)
  const boldOf = (line) => { const m = /^(.{1,40}?) — /.exec(line); return m && /[A-Za-zÀ-ɏ]/.test(m[1]) && !CYR.test(m[1].replace(/ (і|и|й|та|or|and) /g, ' ')) ? m[1] : null; };
  const blocks = [];
  for (const line of lines) { if (!blocks.length || boldOf(line)) blocks.push([]); blocks[blocks.length - 1].push(line); }
  return html`<div class="note">${head && html`<p class="t-body-15 note-head">${head}</p>`}
    ${blocks.map((bl) => html`<p class="t-body-15 pre-line note-text">${bl.map((line, i) => {
      const b = boldOf(line);
      const rest = b ? line.slice(b.length) : line;
      // VoiceOver: слово своим голосом, дальше вся строка целиком (без остановок на каждом английском слове внутри)
      return html`${i ? '\n' : ''}${b && html`<b lang=${wordLang(b)}>${b}</b>`}<span ...${asText(plain(rest).replace(/^ — /, ''), textLang(rest))}>${ends(rest)}</span>`;
    })}</p>`)}</div>`;
};

// Aura/Tab bar — стеклянная капсула. За активной вкладкой — светло-розовый пузырёк (nav/active-bg),
// иконка и подпись в нём красно-розовые. При смене вкладки пузырёк переезжает с лёгкой пружинкой, не увеличиваясь;
// его можно тянуть пальцем — вкладка выбирается, когда палец отпущен. Нажатие на вкладку — обычный click.
// Движение — пружина в requestAnimationFrame; стили пишутся прямо в DOM, без перерисовки на каждом кадре.
// «Групи» в меню нет с 16.11.2026. С 18.11.2026 (Aura/Tab bar v2): в капсуле «Практика · Слова» (до 18.11.2026 — «Сьогодні»);
// третья вкладка — «Статистика» (19.11.2026, раньше «Прогрес»), есть только в виде «Лента» (24.12.2026). Капсула — на ширину контента. С 19.11.2026 «Налаштування» — внутри капсулы, справа: иконка без подписи в сером круге 56 px. Пузырёк к нему
// не едет (ездит только между вкладками): когда открыты настройки, пузырька нет, а круг становится розовым, цвета пузырька.
// С 10.12.2026 «Налаштування» — обычная третья вкладка с подписью: пузырёк ездит и к ней (во всех направлениях, как между «Практикою» и «Словами»).
const TABS = [['today', 'bolt'], ['words', 'cards'], ['stats', 'chart'], ['settings', 'user']];
const PAD = 4, SET = 104 + 4;   // капсула настроек 104 px + 4 px до вкладок (10.12.2026; был круг 56)
const NavItems = ({ items, cls, set }) => [...items.map(([name, icon]) => html`<span key=${name} class=${cls}><${Icon} name=${icon} size=${24} />
  <span class="nav__label">${t('nav.' + name)}</span></span>`), set && html`<span key="set" class="nav__set-slot"></span>`];

export function Nav({ active, onNav, tabs }) {
  const items = TABS.filter(([n]) => tabs.includes(n));
  const hasSet = false;   // отдельной капсулы настроек больше нет — это вкладка (10.12.2026)
  const idx = items.findIndex(([n]) => n === active);   // -1 — открыты «Налаштування»: пузырька в капсуле нет
  const barRef = useRef(null), bubRef = useRef(null), lensRef = useRef(null), st = useRef(null);
  const latest = useRef(null); latest.current = { items, idx, active, onNav, hasSet };

  useEffect(() => {
    const bar = barRef.current, bub = bubRef.current, lens = lensRef.current;
    const s = (st.current = { x: 0, v: 0, target: 0, pressed: false, raf: 0, last: 0 });
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const n = () => latest.current.items.length;
    const measure = () => { s.W = bar.clientWidth; s.H = bar.clientHeight; s.tw = (s.W - 2 * PAD - (latest.current.hasSet ? SET : 0)) / n(); lens.style.width = s.W + 'px'; lens.style.height = s.H + 'px'; };
    const center = (i) => PAD + s.tw * (i + 0.5);
    const clampX = (x) => Math.min(Math.max(x, PAD + s.tw / 2), PAD + s.tw * (n() - 0.5));   // круг настроек пузырёк не заезжает
    // пузырёк всегда размером с вкладку; внутри — копия иконок и подписей в цвете nav/active, сдвинутая под пузырёк
    const draw = () => {
      const w = s.tw, h = s.H - 2 * PAD;
      bub.style.width = w + 'px'; bub.style.height = h + 'px';
      bub.style.transform = `translate(${s.x - w / 2}px, ${PAD}px)`;
      lens.style.transform = `translate(${w / 2 - s.x}px, ${-PAD}px)`;
    };
    const step = (time) => {
      const dt = Math.min(0.032, (time - (s.last || time)) / 1000); s.last = time;
      const k = s.pressed ? 900 : SPRING.k, c = 2 * Math.sqrt(k) * (reduce ? 1 : s.pressed ? 0.95 : SPRING.zeta);
      s.v += (k * (s.target - s.x) - c * s.v) * dt; s.x += s.v * dt;
      draw();
      if (s.pressed || Math.abs(s.v) > 2 || Math.abs(s.target - s.x) > 0.3) s.raf = requestAnimationFrame(step);
      else { s.x = s.target; s.v = 0; s.raf = 0; s.last = 0; draw(); }
    };
    const kick = () => { if (!s.raf) { s.last = 0; s.raf = requestAnimationFrame(step); } };
    s.goTo = (i) => { s.target = center(i); kick(); };
    const at = (e) => e.clientX - bar.getBoundingClientRect().left;
    // Обычное нажатие — стандартный click кнопки (надёжно на iPhone). Свои обработчики — только для
    // перетаскивания пузырька: оно начинается, когда палец сдвинулся больше чем на 8 px.
    const down = (e) => { if (e.button > 0 || e.target.closest('.nav__set')) return; s.pressed = true; s.dragging = false; s.startX = e.clientX; s.pid = e.pointerId; };
    const move = (e) => {
      if (!s.pressed) return;
      if (!s.dragging && Math.abs(e.clientX - s.startX) > 8) { s.dragging = true; try { bar.setPointerCapture(s.pid); } catch (_) { /* касание уже закончилось */ } }
      if (s.dragging) { s.target = clampX(at(e)); kick(); }
    };
    const up = () => {
      if (!s.pressed) return; s.pressed = false;
      if (!s.dragging) return;   // это было нажатие — вкладку переключит click
      s.dragging = false; s.skipClick = Date.now();
      const { items: list, active: cur, onNav: nav } = latest.current;
      const i = Math.max(0, Math.min(list.length - 1, Math.round((s.target - PAD) / s.tw - 0.5)));
      s.goTo(i); if (list[i][0] !== cur) nav(list[i][0]);
    };
    const cancel = () => { if (!s.pressed) return; s.pressed = false; if (s.dragging) { s.dragging = false; s.goTo(Math.max(0, latest.current.idx)); } };
    bar.addEventListener('pointerdown', down); bar.addEventListener('pointermove', move);
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', cancel);
    const home = () => center(Math.max(0, latest.current.idx));
    const ro = new ResizeObserver(() => { measure(); s.x = s.target = home(); draw(); });
    ro.observe(bar); measure(); s.x = s.target = home(); draw();
    return () => { ro.disconnect(); cancelAnimationFrame(s.raf); bar.removeEventListener('pointerdown', down); bar.removeEventListener('pointermove', move);
      bar.removeEventListener('pointerup', up); bar.removeEventListener('pointercancel', cancel); };
  }, [items.length]);
  // нажатие на вкладку (и Enter / пробел с клавиатуры); сразу после перетаскивания click игнорируем
  const tap = (name) => { const s = st.current; if (s && Date.now() - (s.skipClick || 0) < 400) return; if (name !== active) onNav(name); };
  // вкладку сменили не через меню (например, «На головну» на итоге) — пузырёк переезжает сам
  useEffect(() => { const s = st.current; if (s && s.goTo && !s.pressed && idx >= 0) s.goTo(idx); }, [idx]);

  return html`<div class="nav-dock">
    <nav class=${cx('nav', idx < 0 && 'nav--none', hasSet && 'nav--set')} ref=${barRef} aria-label=${t('nav.label')} style=${`--tabs:${items.length}`}>
      <div class="nav__row">${items.map(([name, icon]) => html`<button key=${name} class="nav__tab" aria-current=${active === name ? 'page' : null}
        onClick=${() => tap(name)}><${Icon} name=${icon} size=${24} /><span class="nav__label">${t('nav.' + name)}</span></button>`)}
        ${hasSet && html`<button class=${cx('nav__set', active === 'settings' && 'is-active')} aria-label=${t('nav.settings')}
          aria-current=${active === 'settings' ? 'page' : null} onClick=${() => active !== 'settings' && onNav('settings')}><${Icon} name="settings" size=${22} /><span class="nav__label">${t('nav.settings')}</span></button>`}</div>
      <div class="nav__bubble" ref=${bubRef} aria-hidden="true"><div class="nav__lens" ref=${lensRef}><${NavItems} items=${items} cls="nav__tab" set=${hasSet} /></div></div>
    </nav>
  </div>`;
}

// Aura/Settings row
// glyph — значок текстом вместо иконки (≈, ↔, +, V…): строки «Показувати до слова» (29.11.2026)
// light — название обычным начертанием (16 Regular), «Показувати до слова» (29.11.2026)
// Название строки — обычным шрифтом Label/16 Regular (просьба дизайнера, 09.12.2026; было Semibold)
// lvl — метка уровня перед стрелкой («Стоит повторить» в «Прогрессе», 25.12.2026)
export const SettingsRow = ({ icon, glyph, title, sub, value, lvl, trailing = 'chevron', on, onToggle, onClick, dim }) => html`<button
  class=${cx('srow', dim && 'srow--dim', trailing === 'check' && 'srow--pick')} onClick=${trailing === 'toggle' ? () => onToggle(!on) : onClick} disabled=${dim}
  ...${trailing === 'check' ? { 'aria-pressed': String(!!on) } : trailing === 'toggle' ? { role: 'switch', 'aria-checked': String(!!on) } : {}}>
  ${(icon || glyph) && html`<span class=${cx('ib ib--grey srow__icon', glyph && 'srow__glyph')} style="--ib:40px">${glyph || html`<${Icon} name=${icon} size=${20} />`}</span>`}
  <span class="srow__text"><span class="t-label-16-regular">${title}</span>${sub && html`<span class="t-label-12 muted">${sub}</span>`}</span>
  ${value != null && html`<span class="t-label-14 muted srow__value">${value}</span>`}${lvl && html`<${LevelTag} lvl=${lvl} />`}
  ${trailing === 'chevron' && html`<span class="srow__chev"><${Icon} name="chevron-right" size=${18} /></span>`}
  ${trailing === 'external' && html`<span class="srow__chev"><${Icon} name="arrow-up-right" size=${18} /></span>`}
  ${trailing === 'toggle' && html`<${Toggle} on=${on} />`}
  ${trailing === 'soon' && html`<span class="status-tag status-tag--soon">${t('common.soon')}</span>`}
  ${trailing === 'check' && html`<span class="srow__check">${on && html`<${Icon} name="check" size=${20} />`}</span>`}
</button>`;


// Тост — короткое сообщение внизу
// action: { label, run } — кнопка и зелёная галочка; { top: true } — просто сверху (21.12.2026)
export const Toast = ({ text, action, onAction, onClose }) => html`<div class=${cx('toast', action && 'toast--top', action && action.run && 'toast--action')}>${action && action.run && html`<span class="toast__ok" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>`}${action && action.run ? html`<span class="toast__body"><span class="toast__lines">${action.title && html`<span class="toast__title">${action.title}</span>`}<span class="toast__text">${text}</span></span><span class="toast__btns"><button class="toast__btn" onClick=${onAction}>${action.label}</button><button class="toast__btn toast__btn--ok" onClick=${onClose}>${t('common.ok')}</button></span></span>` : html`<span class="toast__text">${text}</span>`}</div>`;
