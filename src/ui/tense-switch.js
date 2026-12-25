// «Таблица времён»: как выбирают время (25.12.2026, Figma 3.15b, 3.15h, 3.15i; раньше — два ряда кнопок над правилом).
// В шапке — крестик и кнопка, она открывает лист: шкала Past · Present · Future и виды со знаками. Время меняет страницу сразу,
// лист остаётся открытым; вид меняет страницу и закрывает лист. Прокрутили — шапка закреплена, в кнопке вместо «Таблица времён» название времени.
// m — { times: ['Past', …], kinds: [{ name, sign, forms, ids }] }: forms и ids — в порядке times, ids — правила (сетка — tenseMatrix в pack.js).
import { html, useState, useRef, useEffect } from '../../lib/preact-htm.js';
import { t } from '../i18n/index.js';
import { Sheet, SheetHead, Segmented, IconButton, BigWord, Icon, cx, courseLang, useEscape, focusStart } from './kit.js';

// Знак вида на оси времени: точка — событие, полоса — процесс, черта справа (-tick) — момент, к которому есть результат
function Sign({ kind, w = 64 }) {
  const tick = kind.endsWith('-tick');
  return html`<svg class="tense-sign" width=${w} height=${w / 4} viewBox="0 0 64 16" aria-hidden="true"><path class="tense-sign__axis" d="M1 8h62" />
    ${kind.startsWith('dot') ? html`<circle cx=${tick ? 20 : 32} cy="8" r="6" />` : html`<rect x=${tick ? 10 : 14} y="4" width="36" height="8" rx="4" />`}
    ${tick && html`<rect x="48" width="3" height="16" rx="1.5" />`}</svg>`;
}

function TenseSheet({ m, time, kind, onTime, onKind, onClose }) {
  const lang = courseLang();
  return html`<${Sheet} onClose=${onClose}>
    <${SheetHead} title=${t('grammar.pickTense')} onClose=${onClose} />
    <div class="tense-axis"><${Segmented} cls="seg--axis" lang=${lang} value=${time} onChange=${onTime} options=${m.times.map((label, value) => ({ value, label }))} />
      <svg class="tense-axis__end" width="20" height="14" viewBox="0 0 20 14" aria-hidden="true"><path d="M0 7h18M12.5 1.5L18 7l-5.5 5.5" /></svg></div>
    <div class="tense-kinds">${m.kinds.filter((k) => k.ids[time]).map((k) => html`<button key=${k.name} class=${cx('tense-kind', k === kind && 'is-on')} aria-pressed=${String(k === kind)} lang=${lang} onClick=${() => onKind(k)}>
      <${Sign} kind=${k.sign} /><span class="t-label-16">${k.name}</span><span class="t-label-14">${k.forms[time]}</span></button>`)}</div>
  </${Sheet}>`;
}

// id и name — открытое правило, title — название экрана; onPick(id) — показать другое правило с начала страницы
export function TenseBar({ m, id, name, title, onPick, onClose }) {
  const [open, setOpen] = useState(false), [pin, setPin] = useState(false), [small, setSmall] = useState(false);
  const bar = useRef(null), top = useRef(null), moved = useRef(false);
  useEscape(onClose);
  const kind = m.kinds.find((k) => k.ids.includes(id)) || m.kinds[0], time = Math.max(0, kind.ids.indexOf(id));
  // Закреплённая шапка появляется, когда кнопки обычной доехали до её места, — подмены не видно
  const check = () => {
    const a = bar.current, b = top.current, h = document.querySelector('main [aria-level="1"]'); if (!a || !b) return;
    setPin(a.getBoundingClientRect().top + (a.offsetHeight - 44) / 2 <= parseFloat(getComputedStyle(b).paddingTop));
    setSmall(!!h && h.getBoundingClientRect().bottom < b.offsetHeight);
  };
  useEffect(() => { addEventListener('scroll', check, { passive: true }); return () => removeEventListener('scroll', check); }, []);
  // лист закрыли, а правило уже другое — курсор VoiceOver на его название
  useEffect(() => { check(); if (!open && moved.current) { moved.current = false; focusStart(document.querySelector('main')); } }, [id, open]);
  const pick = (next) => { if (next && next !== id) { moved.current = true; onPick(next); } };
  const head = () => html`<${IconButton} icon="close" onClick=${onClose} label=${t('common.close')} />
    <button class="tense-btn" aria-haspopup="dialog" aria-expanded=${String(open)} aria-label=${`${title}: ${name}`} onClick=${() => setOpen(true)}>
      ${!small && html`<${Sign} kind=${kind.sign} w=${36} />`}<${BigWord} text=${small ? name : title} cls="tense-btn__text t-title-l" /><${Icon} name="chevron-down" size=${20} /></button>`;   // длинное (Future Perfect Continuous) — на всю кнопку и, если нужно, мельче
  return html`<div ref=${bar} class="top-bar top-bar--titled">${head()}</div>
    <div ref=${top} class=${cx('nav-small nav-small--tense', pin && 'nav-small--on')} aria-hidden=${String(!pin)}>${pin && head()}</div>
    ${open && html`<${TenseSheet} m=${m} time=${time} kind=${kind} onClose=${() => setOpen(false)}
      onTime=${(i) => pick(kind.ids[i] || (m.kinds.find((k) => k.ids[i]) || kind).ids[i])} onKind=${(k) => { pick(k.ids[time]); setOpen(false); }} />`}`;
}
