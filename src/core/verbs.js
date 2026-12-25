// Тест «3 формы глаголов» (25.12.2026, Figma 3.35): 150 заданий — 100 предложений с пропуском и 50 рядов «go — ___ — gone».
// Предложения — примеры ex1–ex3 из irregular.tsv, неверные варианты — остальные формы и колонка fakes. Экран — src/screens/drill.js.
// У латышских глаголов (25.12.2026) формы — начальная, настоящее и прошедшее; все лица и времена — v.F из content/lv/forms.js.
import { L } from '../i18n/index.js';
import { progress } from './store.js';
import { LEVELS } from '../content/index.js';
import { GAP, shuffle, low, uniq, plain, whole } from './gap.js';

const F = ['v1', 'v2', 'v3'];
const parts = (v, k) => v[F[k]].split('/').map((x) => x.trim());
const triple = (v) => F.map((f) => v[f]).join(' — ');

const card = (g, v) => ({ g, it: v, v, key: `${g.id}/${v.id}`, lvl: v.lvl, hit: { w: triple(v), tr: v.tr, lvl: v.lvl, say: aloud(v) } });
const aloud = (v) => F.map((f) => v[f].replace(/\s*\/\s*/g, ', ')).join(', ');

export function askVerb(g, v, form = shuffle([1, 1, 1, 2, 2, 2, 0])[0]) {   // V2 и V3 — чаще
  const e = v.ex[form], c = whole(e);
  if (v.F) return { ...card(g, v), id: `${v.id}|s${form}`, sentence: c.sentence, sub: L(e), right: c.right, form, say: plain(e.en), opts: shuffle([c.right, ...others(v, c, form).map(c.up)]) };
  const real = shuffle(uniq([0, 1, 2].flatMap((k) => parts(v, k)))).filter((x) => low(x) !== low(c.right));
  return { ...card(g, v), id: `${v.id}|s${form}`,
    sentence: c.sentence, sub: L(e), right: c.right, form, say: plain(e.en), opts: shuffle([c.right, ...uniq([...real, ...shuffle(v.fakes)]).slice(0, 3).map(c.up)]) };
}

// Ряд из трёх форм, одной не хватает. Форма, которая входит в верный ответ (got при got / gotten), в варианты не идёт
export function askForm(g, v, form = shuffle(v.F ? [1, 2] : [1, 1, 2, 2, 0])[0]) {
  const right = v[F[form]], mine = parts(v, form).map(low), other = (x) => !x.split('/').some((y) => mine.includes(low(y)));
  const wrong = (v.F ? uniq([v[F[3 - form]], ...shuffle(v.fakes), v.F[v.solo ? 'f3' : 'f1']]) : uniq([...F.map((f) => v[f]), ...shuffle(v.fakes)])).filter(other).slice(0, 3), row = F.map((f, k) => (k === form ? GAP : v[f]));
  return { ...card(g, v), id: `${v.id}|f${form}`, row, sentence: row.join(' — '), sub: L(v.tr), right, form, say: aloud(v), opts: shuffle([right, ...wrong]) };
}

// Латышское предложение (25.12.2026): варианты — другие формы того же глагола. То же лицо в другом времени подошло бы («Viņa dzer tēju» и «Viņa dzēra tēju»),
// поэтому оно идёт в варианты, только если время видно по слову: vakar, agrāk, pirms gada — прошедшее, tagad — настоящее
const PAST = /(^|[\s,])(vakar|agrāk|bērnībā|pirms|pagājuš[^\s]*)(?=[\s,])/i, NOW = /(^|[\s,])tagad(?=[\s,])/i;
const TENSE = 'itp';   // form: 0 — начальная, 1 — настоящее (t1–t5), 2 — прошедшее (p1–p5)
const SLOT = /^(inf|[tpf][1-5])$/;
export const timed = (form, text) => !form || (form === 1 ? NOW : PAST).test(text);
function others(v, c, form) {
  const { F: all } = v, right = low(c.right), slots = Object.keys(all).filter((s) => SLOT.test(s)), T = TENSE[form];
  const who = slots.filter((s) => s[0] === T && all[s] === right).map((s) => s[1]), pick = (f) => shuffle(uniq(slots.filter(f).map((s) => all[s])));
  if (!form) return pick((s) => s !== 'inf' && all[s] !== right).slice(0, 3);
  const twin = slots.filter((s) => s !== 'inf' && s[0] !== T && who.includes(s[1])).map((s) => all[s]), same = timed(form, c.sentence) ? shuffle(uniq(twin)) : [];
  const list = [same[0], pick((s) => s[0] === T)[0], all.inf, ...pick((s) => s[0] === T), ...same, ...pick((s) => /[tp][1-5]/.test(s))];
  return uniq(list.filter((x) => x && x !== right && (same.includes(x) || !twin.includes(x)))).slice(0, 3);
}

// Весь тест: сначала глаголы с ошибками (25.12.2026), потом те, которые ещё не проверяли, потом самые давние; внутри — от простых к сложным, каждое третье задание — ряд
const SENTENCES = 100, ROWS = 50;
export const VERB_TEST = SENTENCES + ROWS;
export function verbTest(course, g) {
  const { tested, mistakes, verbs = {} } = progress(course.id), key = (v) => `${g.id}/${v.id}`, at = (v) => (key(v) in mistakes ? -1 : tested[key(v)] || 0), easy = (a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl);
  // не проверяли, но карточку уже смотрели — такие глаголы спрашиваем в начале теста
  const looked = (a, b) => [a, b].map((v) => (!tested[key(v)] && verbs[v.id] ? 0 : 1)).reduce((x, y) => x - y), order = (a, b) => looked(a, b) || easy(a, b);
  const vs = shuffle(g.items).sort((a, b) => at(a) - at(b) || looked(a, b)), said = vs.slice(0, SENTENCES).sort(order);
  const rows = [...vs.slice(SENTENCES), ...shuffle(said)].sort(looked).slice(0, ROWS).sort(order);
  return rows.flatMap((v, i) => [...said.slice(i * 2, i * 2 + 2).map((x) => askVerb(g, x)), askForm(g, v)]);
}
// Задание по его id — для продолжения начатого теста
export function verbById(g, id) {
  const [w, x] = id.split('|'), v = g.items.find((y) => y.id === w); if (!v || !x) return null;
  return (x[0] === 's' ? askVerb : askForm)(g, v, +x[1]);
}

// ── Объяснение ошибки: перепутаны формы — когда какая; форма выдумана — как запомнить ряд ──
// Форма, метка и название: у английских V1–V3, у латышских — в pack.js (forms)
const NAMES = [{ uk: 'Перша форма', ru: 'Первая форма', en: 'First form' }, { uk: 'Друга форма', ru: 'Вторая форма', en: 'Second form' }, { uk: 'Третя форма', ru: 'Третья форма', en: 'Third form' }].map((name, k) => ({ tag: `V${k + 1}`, name }));
export const verbForms = (g) => (g && g.forms) || NAMES;
const USE = [
  { uk: 'Перша форма, V1. Використовуємо в теперішньому часі та після to, can, will, did.', ru: 'Первая форма, V1. Используем в настоящем и после to, can, will, did.', en: 'First form, V1. Used in the present and after to, can, will, did.' },
  { uk: 'Друга форма, V2. Використовуємо, коли дія вже в минулому (Past Simple).', ru: 'Вторая форма, V2. Используем, когда действие уже в прошлом (Past Simple).', en: 'Second form, V2. Used for finished actions in the past (Past Simple).' },
  { uk: 'Третя форма, V3. Використовуємо після have, has, had і після be.', ru: 'Третья форма, V3. Используем после have, has, had и после be.', en: 'Third form, V3. Used after have, has, had and after be.' },
];
const ADJ = { uk: 'Третя форма, V3. Тут це прикметник.', ru: 'Третья форма, V3. Здесь это прилагательное.', en: 'Third form, V3. Here it is an adjective.' };   // frozen vegetables
const BE = { was: { uk: 'Використовуємо з I, he, she, it.', ru: 'Используем с I, he, she, it.', en: 'Used with I, he, she, it.' }, were: { uk: 'Використовуємо з you, we, they.', ru: 'Используем с you, we, they.', en: 'Used with you, we, they.' } };
// Латышская форма словами: «Настоящее время. Viņš iet.»; выдуманная — ''
const WHO = ['es', 'tu', 'viņš', 'mēs', 'jūs'], FUTURE = { uk: 'Майбутній час', ru: 'Будущее время', en: 'Future' }, INF = { uk: 'Використовуємо після gribu, varu, vajag.', ru: 'Используем после gribu, varu, vajag.', en: 'Used after gribu, varu, vajag.' };
function sayForm(g, v, w, form) {
  const x = low(w), all = Object.keys(v.F).filter((s) => SLOT.test(s) && v.F[s] === x), mine = all.filter((s) => s[0] === TENSE[form]), use = mine.length ? mine : all.some((s) => s !== 'inf') ? all.filter((s) => s !== 'inf') : all;
  if (!use.length) return '';
  const T = use[0][0], k = TENSE.indexOf(T); if (T === 'i') return `${L(g.forms[0].name)}. ${L(INF)}`;
  const say = v.solo ? (k > 0 ? v.more[k] : x) : uniq(use.filter((s) => s[0] === T).map((s) => `${WHO[s[1] - 1]} ${x}`)).join(', ');
  return `${L(k > 0 ? g.forms[k].name : FUTURE)}. ${say[0].toUpperCase()}${say.slice(1)}.`;
}
export function explainVerb(course, q, choice) {
  const lv = q.v.F && [q.right, choice].map((w, i) => ({ w, text: sayForm(q.g, q.v, w, i ? null : q.form) }));
  if (lv && lv[1].text) return { rows: lv };
  const v = q.v, use = (w, k, own) => ({ w, text: L(own && k === 2 && !q.row && !/\b(have|has|had|haven|hasn|hadn|is|are|was|were|be|been|being)\b|[’']ve\b/i.test(q.sentence) ? ADJ : USE[k]) });
  const k = v.F ? null : [1, 2, 0].find((x) => [v[F[x]], ...parts(v, x)].some((y) => low(y) === low(choice)));
  if (k === q.form) return { rows: [q.right, choice].map((w) => ({ w, text: L(BE[low(w)]) })) };   // was — were
  if (k != null) return { rows: [use(q.right, q.form, true), use(choice, k)] };
  // подсказка к ряду (i → a → u) и пояснение к глаголу; у «американских» форм пояснение говорит само за себя
  const hint = v.hint !== 'us' && course.verbHints && L(course.verbHints[v.hint] || {}), note = v.note && !/[\n¶]/.test(L(v.note)) && L(v.note);
  return { tip: true, rows: [{ w: triple(v), text: [hint, note].filter(Boolean).join(' ') }] };
}
