// Круглые флаги изучаемых языков (24.12.2026) — рисуем сами: эмодзи на телефонах разные и волнистые.
// Новый язык — одна строка в FLAGS: ключ — id курса или варианта языка, рисунок в поле 36 × 36 (круг обрезает CSS, .flag).
import { html } from '../../lib/preact-htm.js';
import { variantOf } from '../core/words.js';

const STARS = [[4, 4], [9.5, 4], [15, 4], [6.8, 8.2], [12.2, 8.2], [4, 12.4], [9.5, 12.4], [15, 12.4], [6.8, 16], [12.2, 16]];
const FLAGS = {
  us: html`<path fill="#fff" d="M0 0h36v36H0z" /><path stroke="#d6404e" stroke-width="2.77" d="M0 1.4h36M0 6.9h36M0 12.5h36M0 18h36M0 23.5h36M0 29.1h36M0 34.6h36" />
    <path fill="#3b4a8c" d="M0 0h19v19.4H0z" />${STARS.map(([x, y]) => html`<circle cx=${x} cy=${y} r="1.1" fill="#fff" />`)}`,
  uk: html`<path fill="#2b3f86" d="M0 0h36v36H0z" /><path stroke="#fff" stroke-width="7" d="M0 0l36 36M36 0L0 36" /><path stroke="#d6404e" stroke-width="2.6" d="M0 0l36 36M36 0L0 36" />
    <path stroke="#fff" stroke-width="11" d="M18 0v36M0 18h36" /><path stroke="#d6404e" stroke-width="6.4" d="M18 0v36M0 18h36" />`,
  lv: html`<path fill="#9e3039" d="M0 0h36v36H0z" /><path fill="#fff" d="M0 14.4h36v7.2H0z" />`,
};

// Флаг курса: у английского — по варианту (США / Британия). Нет рисунка — серый круг.
// label — если рядом нет подписи: что прочитает VoiceOver
export const Flag = ({ course, size, variant, label }) => html`<svg class="flag" width=${size} height=${size} viewBox="0 0 36 36" fill="none" ...${label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': 'true' }}>${FLAGS[variant || (variantOf(course) || {}).id] || FLAGS[course.id]}</svg>`;
