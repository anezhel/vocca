// Формы слова на карточке занятия (25.12.2026, вариант 2C; Figma 2.3в). Род — плашка рядом с уровнем, под переводом до трёх плиток:
// «мн. число · нет · вижу», у глагола «я · он, она · вчера я», у прилагательного «мужской род · женский род».
// Сами формы — cardForms в src/content/<язык>/forms.js, подписи — formLabels в pack.js. У языка без этих таблиц карточка прежняя.
import { html, useRef, useLayoutEffect } from '../../lib/preact-htm.js';
import { L } from '../i18n/index.js';

// Строка «Формы слова» в «Показывать к слову» выключена — нет ни рода, ни плиток
export const formsFor = (course, w, hide) => (course.forms && course.formLabels && !hide.includes('irregular') && course.forms.cardForms(w.w, w.pos)) || null;

const TINT = { m: 'sky', f: 'pink', c: 'lavender', t1: 'lavender', t3: 'lavender', now: 'lavender', p1: 'peach', past: 'peach' };
const tint = (k) => (TINT[k] ? `background: var(--tint-${TINT[k]})` : null);

export const FormChips = ({ F, labels }) => [F.g, F.note].filter(Boolean).map((k) => html`<span key=${k} class="word-chip t-label-14-strong" style=${tint(k)}>${L(labels[k])}</span>`);

// Сколько плиток в ряд — по месту: три; длинные формы — буквы мельче (18 → 16); не помещаются — по две, третья во всю ширину
const FITS = ['3', '3s', '2', '2s', '1'];
export function FormTiles({ F, labels, lang }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const fit = () => { const e = ref.current; if (!e) return;
      FITS.slice(F.tiles.length > 2 ? 0 : 2).some((x) => { e.dataset.fit = x; return [...e.querySelectorAll('span')].every((s) => s.scrollWidth <= s.clientWidth + 1); }); };
    fit(); addEventListener('resize', fit);
    return () => removeEventListener('resize', fit);
  }, [F.tiles.join()]);
  return html`<div class="word-forms" ref=${ref}>${F.tiles.map(([k, form]) => html`<div key=${k} class="word-form" style=${tint(k) || tint(F.g)}>
    <span class="t-label-12-medium">${L(labels[k])}</span><span class="t-word-s" lang=${lang}>${form}</span></div>`)}</div>`;
}
