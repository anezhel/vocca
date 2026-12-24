// Формы слова для выделения в примерах (25.11.2026): «smile» выделяется и в «She always smiles», «decide» — в «We decided…».
// Правила английского: -s / -es / -ed / -ing / -er / -est / -ly, smile → smiling, try → tries / tried, stop → stopped,
// knife → knives; неправильные глаголы — из таблицы «3 форми дієслів» (go → went, gone), несколько неправильных множественных.
// Во фразах («give up», «video game») меняется первое или последнее слово: gave up, video games.

const IRR = new Map();   // v1 → [формы]; заполняет groups/irregular.js при загрузке таблицы
const IRR3 = new Map();  // v1 → { past: [V2], pp: [V3] }
export const addIrregular = (v1, past, pp) => { IRR.set(v1.toLowerCase(), [...past, ...pp].map((f) => f.toLowerCase())); IRR3.set(v1.toLowerCase(), { past, pp }); };
// Неправильные глаголы курса, которых нет в «3 формах»: одна форма — V2 и V3 одинаковые
Object.entries({ bear: 'bore borne', bid: 'bid', bleed: 'bled', broadcast: 'broadcast', cast: 'cast', creep: 'crept', deal: 'dealt', flee: 'fled', forecast: 'forecast', grind: 'ground', hit: 'hit', lay: 'laid', rid: 'rid', sew: 'sewed sewn',
  shed: 'shed', show: 'showed shown', shrink: 'shrank shrunk', speed: 'sped', spring: 'sprang sprung', strive: 'strove striven', sweep: 'swept', undergo: 'underwent undergone', weave: 'wove woven', wind: 'wound' })
  .forEach(([v, f]) => { const [a, b = a] = f.split(' '); addIrregular(v, [a], [b]); });
const PLURAL = { child: 'children', man: 'men', woman: 'women', person: 'people', foot: 'feet', tooth: 'teeth', mouse: 'mice', goose: 'geese' };
const MORE = { burn: ['burnt'] };   // вторая форма рядом с обычной burned
const V = 'aeiou';

export function wordForms(word) {
  const w = word.toLowerCase(), out = new Set([w]);
  const irr = IRR.get(w);
  if (irr) irr.forEach((f) => out.add(f));
  if (PLURAL[w]) out.add(PLURAL[w]);
  (MORE[w] || []).forEach((f) => out.add(f));
  if (w.length <= 2) return out;                         // be, go, do, us — только сами и неправильные формы
  const add = (...xs) => xs.forEach((x) => out.add(x));
  add(w + 's', w + 'es', w + 'ing', w + 'er', w + 'est', w + 'ly', w + "'s");
  if (!irr) add(w + 'ed');
  if (w.endsWith('e')) { add(w.slice(0, -1) + 'ing', w.slice(0, -1) + 'er', w.slice(0, -1) + 'est'); if (!irr) add(w + 'd'); }
  if (w.endsWith('ie')) add(w.slice(0, -2) + 'ying');
  if (w.endsWith('le')) add(w.slice(0, -1) + 'y');
  if (w.endsWith('ic')) add(w + 'ally');
  if (w.endsWith('f')) add(w.slice(0, -1) + 'ves');
  if (w.endsWith('fe')) add(w.slice(0, -2) + 'ves');
  const [a, b, c] = [w.at(-3), w.at(-2), w.at(-1)];
  if (c === 'y' && !V.includes(b)) { const s = w.slice(0, -1); add(s + 'ies', s + 'ier', s + 'iest', s + 'ily'); if (!irr) add(s + 'ied'); }
  if (!(V + 'wxy').includes(c) && V.includes(b) && !V.includes(a)) { const d = w + c; add(d + 'ing', d + 'er', d + 'est'); if (!irr) add(d + 'ed'); }
  return out;
}

// Все формы слова или фразы — для регулярного выражения в Mark
export function phraseForms(p) {
  const t = p.trim().split(/\s+/);
  if (t.length === 1) return wordForms(t[0]);
  const out = new Set();
  for (const f of wordForms(t[0])) out.add([f, ...t.slice(1)].join(' '));
  for (const f of wordForms(t[t.length - 1])) out.add([...t.slice(0, -1), f].join(' '));
  return out;
}

// ── Та же форма у другого слова (24.12.2026, тест): «She [went] home» → варианты came, ran, а не come и run ──
// Форма: '' — начальная, s, ing, past (V2), pp (V3), done — V2 и V3 совпали, er, est; null — не узнали.
const ES = new Set(['go', 'do', 'undergo', 'undo', 'redo', 'outdo', 'echo', 'veto', 'potato', 'tomato', 'hero', 'mosquito']);   // у остальных на -o просто -s: photos
const VES = new Set(['knife', 'wife', 'life', 'half', 'leaf', 'shelf', 'wolf', 'thief', 'loaf', 'scarf', 'calf', 'elf', 'self']);
const TWICE = new Set(['admit', 'prefer', 'occur', 'refer', 'commit', 'permit', 'regret', 'control', 'begin', 'forget', 'upset', 'submit', 'omit', 'transfer', 'equip', 'compel', 'expel', 'patrol', 'quit', 'infer', 'confer', 'deter', 'incur', 'transmit', 'embed', 'kidnap', 'abhor', 'dispel']);   // ударение на конце: admitted
const S3 = { have: 'has', be: 'is', stomach: 'stomachs' };
const cons = (ch) => !!ch && !V.includes(ch);
const twice = (w) => TWICE.has(w) || (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w));   // stop → stopped
const cut = (w) => (/[^eoy]e$/.test(w) ? w.slice(0, -1) : twice(w) ? w + w.at(-1) : w);
const MAKE = {
  s: (w) => S3[w] || PLURAL[w] || (VES.has(w) ? w.replace(/fe?$/, 'ves') : /(s|sh|ch|x|z)$/.test(w) || ES.has(w) ? w + 'es' : w.endsWith('y') && cons(w.at(-2)) ? w.slice(0, -1) + 'ies' : w + 's'),
  ing: (w) => (w.endsWith('ie') ? w.slice(0, -2) + 'ying' : w.endsWith('ic') ? w + 'king' : cut(w) + 'ing'),
  ed: (w) => (w.endsWith('e') ? w + 'd' : w.endsWith('y') && cons(w.at(-2)) ? w.slice(0, -1) + 'ied' : w.endsWith('ic') ? w + 'ked' : cut(w) + 'ed'),
  er: (w) => (w === 'shy' ? 'shyer' : w.endsWith('y') && cons(w.at(-2)) ? w.slice(0, -1) + 'ier' : (w.endsWith('e') ? w.slice(0, -1) : cut(w)) + 'er'),
  est: (w) => MAKE.er(w).slice(0, -1) + 'st',
};
// prepay — как pay, misunderstand — как understand
const PRE = /^(over|mis|re|un|pre|out|under|with|up|fore)(?=.{3})/;
const irr = (w, k) => { const x = IRR3.get(w), p = !x && PRE.exec(w), y = p && IRR3.get(w.slice(p[0].length)); return x ? x[k][0] : y ? p[0] + y[k][0] : ''; };
export const isVerb = (w) => IRR3.has(w);   // есть в «3 формах глаголов»
const past = (w, k) => irr(w, k) || MAKE.ed(w);
const one = (w, k) => (k === 'past' || k === 'pp' ? past(w, k) : k === 'done' ? (past(w, 'past') === past(w, 'pp') ? past(w, 'pp') : null) : MAKE[k](w));
const same = (a, b) => a.toLowerCase().replace(/’/g, "'") === b.toLowerCase().replace(/’/g, "'");
const kind1 = (w, f) => {
  const x = IRR3.get(w), a = x ? x.past.some((y) => same(y, f)) : same(past(w, 'past'), f), b = x ? x.pp.some((y) => same(y, f)) : same(past(w, 'pp'), f);
  if (a || b) return a && b ? 'done' : a ? 'past' : 'pp';
  return ['s', 'ing', 'er', 'est'].find((k) => same(MAKE[k](w), f)) || null;
};
export function kindOf(base, form) {
  if (same(base, form)) return '';
  const b = base.toLowerCase().split(' '), f = form.split(' ');
  const i = b.length === f.length ? b.findIndex((x, j) => !same(x, f[j])) : -1;   // во фразе меняется одно слово: gave up, video games
  return i < 0 ? null : !b.some((x, j) => j !== i && !same(x, f[j])) ? kind1(b[i], f[i]) : i === 0 && b.length > 2 ? kind1(b[0], f[0]) : null;   // pull someone’s leg → pulling your leg
}
// noun — у существительных из нескольких слов меняется последнее (video games), у глаголов — первое (gave up)
export function inflect(base, kind, noun) {
  if (!kind) return kind === '' ? base : null;
  const w = base.split(' '), i = noun ? w.length - 1 : 0, f = one(w[i].toLowerCase(), kind);
  if (!f) return null;
  w[i] = f; return w.join(' ');
}
