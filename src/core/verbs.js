// Тест «3 формы глаголов» (24.12.2026, Figma 3.33, 3.34): вставить две формы из четырёх вариантов или одну форму в предложение.
// Предложения — примеры ex2 и ex3 из irregular.tsv, неверные варианты — колонка fakes. Экран — src/screens/drill.js.
import { CONFIG } from '../config.js';
import { L } from '../i18n/index.js';
import { progress } from './store.js';
import { ROUND, shuffle, low, uniq, plain, marked, byLevel } from './quiz.js';

const F = ['v1', 'v2', 'v3'];
export const formOf = (v, k) => v[F[k]];
const parts = (v, k) => v[F[k]].split('/').map((x) => x.trim());
const triple = (v) => F.map((f) => v[f]).join(' — ');
const PLAN = ['forms', 'forms', 'gap', 'forms', 'forms', 'gap', 'forms', 'gap', 'forms', 'gap'];

// Одно задание. forms — дана 1-я форма (иногда 2-я или 3-я), выбрать две другие; gap — предложение с пропуском
export function askVerb(g, v, mode, labels) {
  const say = F.map((f) => v[f].replace(/\s*\/\s*/g, ', ')).join(', ');
  const base = { g, it: v, v, key: `${g.id}/${v.id}`, lvl: v.lvl, hit: { w: triple(v), tr: v.tr, lvl: v.lvl, say } };
  const form = 1 + Math.floor(Math.random() * 2), e = v.ex[form];
  if (mode === 'gap' && e) {
    const right = marked(e.en), up = /^\s*\[/.test(e.en) ? (s) => s.charAt(0).toUpperCase() + s.slice(1) : (s) => s;
    const real = shuffle(uniq([0, 1, 2].flatMap((k) => parts(v, k)))).filter((x) => low(x) !== low(right));
    return { ...base, mode, label: labels.gap, sentence: e.en.replace(/\[[^\]]+\]/, '___'), sub: L(e), right, form, say: plain(e.en),
      opts: shuffle([right, ...uniq([...real, ...shuffle(v.fakes)]).slice(0, 3)]).map(up) };
  }
  const given = Math.random() < CONFIG.verbOtherGiven ? form : 0;
  const blanks = [0, 1, 2].filter((k) => k !== given), right = blanks.map((k) => v[F[k]]), own = uniq(right);
  return { ...base, mode: 'forms', label: labels.forms, sub: L(v.tr), blanks, right, say, opts: shuffle([...own, ...shuffle(v.fakes).slice(0, 4 - own.length)]) };
}

// Раунд: глаголы своего уровня, сначала те, что ещё не проверяли, потом самые давние
export function verbRound(course, g, labels) {
  const { tested } = progress(course.id), at = (v) => tested[`${g.id}/${v.id}`] || 0;
  return shuffle(byLevel(course, g.items)).sort((a, b) => at(a) - at(b)).slice(0, ROUND).map((v, i) => askVerb(g, v, PLAN[i], labels));
}

// ── Объяснение ошибки: перепутаны формы — когда какая; форма выдумана — как запомнить ряд ──
const USE = [
  { uk: 'Перша форма, V1. Використовуємо в теперішньому часі та після to, can, will, did.', ru: 'Первая форма, V1. Используем в настоящем и после to, can, will, did.', en: 'First form, V1. Used in the present and after to, can, will, did.' },
  { uk: 'Друга форма, V2. Використовуємо, коли дія вже в минулому (Past Simple).', ru: 'Вторая форма, V2. Используем, когда действие уже в прошлом (Past Simple).', en: 'Second form, V2. Used for finished actions in the past (Past Simple).' },
  { uk: 'Третя форма, V3. Використовуємо після have, has, had і після be.', ru: 'Третья форма, V3. Используем после have, has, had и после be.', en: 'Third form, V3. Used after have, has, had and after be.' },
];
const ADJ = { uk: 'Третя форма, V3. Тут це прикметник.', ru: 'Третья форма, V3. Здесь это прилагательное.', en: 'Third form, V3. Here it is an adjective.' };   // frozen vegetables
const BE = { was: { uk: 'Використовуємо з I, he, she, it.', ru: 'Используем с I, he, she, it.', en: 'Used with I, he, she, it.' }, were: { uk: 'Використовуємо з you, we, they.', ru: 'Используем с you, we, they.', en: 'Used with you, we, they.' } };
export function explainVerb(course, q, picks) {
  const v = q.v, use = (w, k, own) => ({ w, text: L(own && k === 2 && !/\b(have|has|had|haven|hasn|hadn|is|are|was|were|be|been|being)\b|[’']ve\b/i.test(q.sentence || 'have') ? ADJ : USE[k]) });
  if (q.mode === 'forms' && low(q.right[0]) !== low(q.right[1]) && low(picks[0]) === low(q.right[1]) && low(picks[1]) === low(q.right[0])) return { rows: q.blanks.map((k) => use(v[F[k]], k)) };
  if (q.mode === 'gap') {
    const k = [1, 2, 0].find((x) => parts(v, x).some((y) => low(y) === low(picks[0])));
    if (k === q.form) return { rows: [q.right, picks[0]].map((w) => ({ w, text: L(BE[low(w)]) })) };   // was — were
    if (k != null) return { rows: [use(q.right, q.form, true), use(picks[0], k)] };
  }
  // подсказка к ряду (i → a → u) и пояснение к глаголу; у «американских» форм пояснение говорит само за себя
  const hint = v.hint !== 'us' && course.verbHints && L(course.verbHints[v.hint] || {}), note = v.note && !/[\n¶]/.test(L(v.note)) && L(v.note);
  return { tip: true, rows: [{ w: triple(v), text: [hint, note].filter(Boolean).join(' ') }] };
}
