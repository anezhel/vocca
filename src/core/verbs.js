// Тест «3 формы глаголов» (24.12.2026, Figma 3.35): предложение, в которое нужно вставить форму глагола.
// Предложения — примеры ex1–ex3 из irregular.tsv, неверные варианты — остальные формы и колонка fakes. Экран — src/screens/drill.js.
import { L } from '../i18n/index.js';
import { progress } from './store.js';
import { ROUND, shuffle, low, uniq, plain, whole, byLevel } from './gap.js';

const F = ['v1', 'v2', 'v3'];
const parts = (v, k) => v[F[k]].split('/').map((x) => x.trim());
const triple = (v) => F.map((f) => v[f]).join(' — ');

export function askVerb(g, v) {
  const form = shuffle([1, 1, 1, 2, 2, 2, 0])[0], e = v.ex[form], c = whole(e);   // V2 и V3 — чаще
  const real = shuffle(uniq([0, 1, 2].flatMap((k) => parts(v, k)))).filter((x) => low(x) !== low(c.right));
  return { g, it: v, v, key: `${g.id}/${v.id}`, lvl: v.lvl, hit: { w: triple(v), tr: v.tr, lvl: v.lvl, say: F.map((f) => v[f].replace(/\s*\/\s*/g, ', ')).join(', ') },
    sentence: c.sentence, sub: L(e), right: c.right, form, say: plain(e.en), opts: shuffle([c.right, ...uniq([...real, ...shuffle(v.fakes)]).slice(0, 3).map(c.up)]) };
}

// Раунд: глаголы своего уровня, сначала те, что ещё не проверяли, потом самые давние
export function verbRound(course, g) {
  const { tested } = progress(course.id), at = (v) => tested[`${g.id}/${v.id}`] || 0;
  return shuffle(byLevel(course, g.items)).sort((a, b) => at(a) - at(b)).slice(0, ROUND).map((v) => askVerb(g, v));
}

// ── Объяснение ошибки: перепутаны формы — когда какая; форма выдумана — как запомнить ряд ──
const USE = [
  { uk: 'Перша форма, V1. Використовуємо в теперішньому часі та після to, can, will, did.', ru: 'Первая форма, V1. Используем в настоящем и после to, can, will, did.', en: 'First form, V1. Used in the present and after to, can, will, did.' },
  { uk: 'Друга форма, V2. Використовуємо, коли дія вже в минулому (Past Simple).', ru: 'Вторая форма, V2. Используем, когда действие уже в прошлом (Past Simple).', en: 'Second form, V2. Used for finished actions in the past (Past Simple).' },
  { uk: 'Третя форма, V3. Використовуємо після have, has, had і після be.', ru: 'Третья форма, V3. Используем после have, has, had и после be.', en: 'Third form, V3. Used after have, has, had and after be.' },
];
const ADJ = { uk: 'Третя форма, V3. Тут це прикметник.', ru: 'Третья форма, V3. Здесь это прилагательное.', en: 'Third form, V3. Here it is an adjective.' };   // frozen vegetables
const BE = { was: { uk: 'Використовуємо з I, he, she, it.', ru: 'Используем с I, he, she, it.', en: 'Used with I, he, she, it.' }, were: { uk: 'Використовуємо з you, we, they.', ru: 'Используем с you, we, they.', en: 'Used with you, we, they.' } };
export function explainVerb(course, q, choice) {
  const v = q.v, use = (w, k, own) => ({ w, text: L(own && k === 2 && !/\b(have|has|had|haven|hasn|hadn|is|are|was|were|be|been|being)\b|[’']ve\b/i.test(q.sentence) ? ADJ : USE[k]) });
  const k = [1, 2, 0].find((x) => parts(v, x).some((y) => low(y) === low(choice)));
  if (k === q.form) return { rows: [q.right, choice].map((w) => ({ w, text: L(BE[low(w)]) })) };   // was — were
  if (k != null) return { rows: [use(q.right, q.form, true), use(choice, k)] };
  // подсказка к ряду (i → a → u) и пояснение к глаголу; у «американских» форм пояснение говорит само за себя
  const hint = v.hint !== 'us' && course.verbHints && L(course.verbHints[v.hint] || {}), note = v.note && !/[\n¶]/.test(L(v.note)) && L(v.note);
  return { tip: true, rows: [{ w: triple(v), text: [hint, note].filter(Boolean).join(' ') }] };
}
