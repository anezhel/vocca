// Поиск на вкладке «Слова» (вынесен сюда 25.12.2026): слова, а кроме них — правила и подборки.
import { L } from '../i18n/index.js';
import { phraseForms } from './forms.js';

// Слово: по самому слову (британское находится и по-американски) и по переводу. Сначала точное совпадение — слово, потом перевод
// (в английском интерфейсе «go» — сразу iet, а уже потом godīgs и govs; 24.12.2026), потом слова, которые начинаются с введённого,
// потом — где введённое в начале второго слова, потом — где угодно; переводы, совпавшие частично, — в конце.
// Внутри одной группы — порядок курса (от частых слов). Латышские слова находятся и без значков над буквами: maja → māja.
export const norm = (s) => (s || '').toLowerCase().replace(/ё/g, 'е').replace(/[’ʼ`]/g, "'").trim();
const bare = (s) => (/[^\x00-\x7f]/.test(s) ? s.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : '');
export function rank(q, names, tr) {
  const own = names.flatMap((x) => [norm(x), bare(norm(x))]).filter(Boolean);
  if (own.includes(q)) return 0;
  q = q.replace(/^to (?=.)/, '');   // «to go» — то же, что «go»: так переведены латышские глаголы на английский
  if (own.includes(q)) return 0;
  const parts = norm(tr).split(/[,;/()]\s*/).map((x) => x.trim().replace(/^to /, ''));
  if (parts.includes(q)) return 1;
  const at = own.map((s) => (s.startsWith(q) ? 2 : s.split(/[\s\-\/(]+/).some((part) => part.startsWith(q)) ? 3 : s.includes(q) ? 4 : 9));
  const best = Math.min(9, ...at); if (best < 9) return best;
  if (parts.some((x) => x.startsWith(q) || x.split(/\s+/).some((y) => y.startsWith(q)))) return 5;
  return norm(tr).includes(q) ? 6 : -1;
}

// Слово по любой его форме: gāja → iet, brālim → brālis, went → go, cities → city. Перебираем слова на ту же букву и глаголы из «3 форм» —
// этого хватает, а весь словарь склонять не нужно. Английские окончания — когда такого слова нет самого (number — не форма numb);
// у латышских снимаем ne- (negribu → gribēt), а превосходную степень ищем как сравнительную (vislielākais → lielāks → liels)
export function byForm(course, query) {
  const q = norm(query), out = new Set(); if (q.length < 3) return out;
  const F = course.forms, own = course.words.some((w) => norm(w.w) === q), letter = (x) => (bare(x) || x)[0];
  const asked = !F || own ? [q] : [q, /^ne.{3}/.test(q) && q.slice(2), q.replace(/^vis(?=.{4})/, '').replace(/([āa]k)(ais|ā|ajam|ajai|ajā|ajiem|ajām|ajos|ajās|ie|o)$/, '$1s')].filter(Boolean);
  const first = new Set([...asked, q.replace(/^j[āa](?=...)/, '')].map(letter));
  const is = (x) => { const n = norm(x); return asked.includes(n) || asked.includes(bare(n)); };
  const irregular = new Map(((course.groupList.find((g) => g.type === 'irregular') || {}).items || []).map((v) => [v.v1, v.F ? Object.values(v.F) : [v.v2, v.v3].flatMap((x) => x.split(/ ?\/ ?/))]));
  for (const w of course.words) {
    const k = norm(w.w), irr = w.pos === 'verb' && irregular.get(w.w); if (k === q || (!irr && !first.has(letter(k)))) continue;
    if (irr && irr.some(is)) out.add(w);
    else if (F ? Object.values(F.formsOf(w.w, w.pos) || {}).some(is) : !own && [...phraseForms(k)].some(is)) out.add(w);
  }
  return out;
}

// Правила и подборки ищем строже, чем слова: только с начала слова («iet» — не vietniekvārdi, «ок» — не однокоренные), слова запроса
// могут стоять в любом порядке (continuous past). forms — остальные формы глагола: только целиком (gāja, jāiet). Строка группы — первой.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const starts = (text, q) => new RegExp('(^|[^\\p{L}\\p{N}])' + esc(q), 'u').test(text);
function rankIn(q, { names, tr = '', forms = [] }) {
  const own = names.flatMap((x) => [norm(x), bare(norm(x))]).filter(Boolean), t = norm(tr);
  if (own.includes(q) || forms.some((x) => norm(x) === q || bare(norm(x)) === q)) return 0;
  if (t.split(/[,;/()]\s*/).some((x) => x.trim().replace(/^to /, '') === q.replace(/^to (?=.)/, ''))) return 1;
  if (own.some((x) => x.startsWith(q))) return 2;
  if (own.some((x) => starts(x, q))) return 3;
  if (starts(t, q)) return 4;
  const all = [...own, t].join(' | '), words = q.split(/\s+/);
  return words.length > 1 && words.every((x) => starts(all, x)) ? 5 : -1;
}
const best = (q, list) => list.map((x, i) => [x, rankIn(q, x), i]).filter((x) => x[1] >= 0)
  .sort((a, b) => !!b[0].first - !!a[0].first || a[1] - b[1] || a[2] - b[2]).map((x) => x[0].row);

// Правила: по названию, переводу и теме («падежи» → все семь). Одна буква — слишком мало: нашлось бы почти всё
export function findRules(course, query, ok = () => true) {
  const q = norm(query); if (q.length < 2) return [];
  const topics = new Map((course.topics || []).map((x) => [x.id, x]));
  return best(q, course.groupList.filter((g) => g.type === 'rule' || g.type === 'alphabet').flatMap((g) => (g.type === 'alphabet' ? [g] : g.items).filter((r) => ok(r.lvl || 'A1')).map((r) => {
    const tp = topics.get(g.topic), about = tp ? [L(tp.title), L(tp.tr || {})] : [], sub = L(r.tr || {});
    if (r === g) return { names: [about[0]], tr: `${about[1]}, ${L(ALSO.alphabet)}`, row: { id: g.id, lvl: 'A1', title: about[0], sub: about[1], open: { group: g.id } } };
    return { names: [r.name], tr: [sub, L(g.title), ...about].filter(Boolean).join(', '),
      row: { id: g.id + '/' + r.id, lvl: r.lvl, title: r.name, sub, open: { groups: [g.id], from: r.id, review: true, tabs: !!(tp && tp.tabs) } } };
  })));
}

// Как ещё ищут подборку, если в её названии других слов («3 формы глаголов» — «неправильные глаголы»). По id: у английского и латышского они общие
const PREP = { uk: 'прийменники', ru: 'предлоги', en: 'prepositions' };
const ALSO = {
  irregular: { uk: 'неправильні дієслова, відмінювання', ru: 'неправильные глаголы, спряжение', en: 'irregular verbs, conjugation' },
  prepositions: PREP, 'adj-prepositions': PREP, 'noun-prepositions': PREP, 'verb-case': PREP,
  collocations: { uk: 'словосполучення', ru: 'словосочетания', en: 'collocations' }, 'make-do': { uk: 'словосполучення', ru: 'словосочетания', en: 'collocations' },
  linkers: { uk: 'сполучники', ru: 'союзы', en: 'conjunctions' }, situations: { uk: 'розмовник', ru: 'разговорник', en: 'phrasebook' },
  plurals: { uk: 'неправильна множина', ru: 'множественное число', en: 'plural nouns' }, numbers: { uk: 'числівники', ru: 'числительные', en: 'numerals' },
  'british-american': { uk: 'британська й американська англійська', ru: 'британский и американский английский', en: 'American English' },
  formal: { uk: 'неформальні', ru: 'неформальные', en: 'informal' },
  alphabet: { uk: 'букви, абетка, вимова, звуки, наголос, довгі голосні, м’які приголосні, шиплячі', ru: 'буквы, азбука, произношение, звуки, ударение, долгие гласные, мягкие согласные, шипящие', en: 'letters, pronunciation, sounds, stress, long vowels, soft consonants' },
};

// Подборки: сама подборка — по названию и ALSO, её экраны — по слову, связанным словам и переводу
export function findCollections(course, query, ok = () => true) {
  const q = norm(query); if (q.length < 2) return [];
  return best(q, course.groupList.filter((g) => g.type !== 'rule' && g.type !== 'alphabet').flatMap((g) => {
    const name = L(g.title), group = { first: true, names: [name], tr: L(ALSO[g.id] || {}), row: { id: g.id, title: name, group: g } };
    return [group, ...g.items.filter((it) => ok(it.lvl)).map((it) => {
      const row = { id: g.id + '/' + it.id, lvl: it.lvl, more: name };
      if (g.type === 'irregular') return { names: [it.v1, it.v2, it.v3].flatMap((x) => x.split(' / ')), forms: Object.values(it.F || {}).flatMap((x) => String(x).split(' / ')), tr: L(it.tr),
        row: { ...row, title: it.v1, sub: L(it.tr), open: { verbs: g.id, from: it.id } } };
      const near = it.targets.filter((x) => x.w).map((x) => x.w), tr = [it.tr, ...it.targets.map((x) => x.tr)].map((x) => L(x || {})).filter(Boolean);
      // «gave up» → give up: формы нужны, только когда ищут фразу; у латышского их нет
      const forms = q.includes(' ') && !course.forms ? near.filter((x) => x.includes(' ')).flatMap((x) => [...phraseForms(x)]) : [];
      return { names: [it.w, ...near], forms, tr: tr.join(', '),
        row: { ...row, title: it.w, sub: near.join(', ') || tr[0] || '', own: near.length > 0, open: { groups: [g.id], from: it.id, review: true, size: 'all' } } };
    })];
  }));
}
