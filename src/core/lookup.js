// Перевод слова из примера по нажатию (решение дизайнера, 04.12.2026): «слово — переклад».
// Ищем в словаре курса (с основой: went → go, cats → cat, easily → easy), служебные слова и сокращения — свой список ниже.
import { getCourse } from '../content/index.js';
const U = (uk, ru) => ({ uk, ru });
const FW = {
  the: U('означений артикль', 'определённый артикль'), a: U('неозначений артикль', 'неопределённый артикль'), an: U('неозначений артикль (перед голосною)', 'неопределённый артикль (перед гласной)'),
  be: U('бути', 'быть'), to: U('до; частка перед дієсловом', 'к; частица перед глаголом'), of: U('родовий відмінок: «чого?»; про', 'родительный падеж: «чего?»; о'),
  i: U('я', 'я'), you: U('ти, ви', 'ты, вы'), he: U('він', 'он'), she: U('вона', 'она'), it: U('воно, це', 'оно, это'), we: U('ми', 'мы'), they: U('вони', 'они'),
  me: U('мене, мені', 'меня, мне'), him: U('його, йому', 'его, ему'), her: U('її, їй', 'её, ей'), us: U('нас, нам', 'нас, нам'), them: U('їх, їм', 'их, им'),
  my: U('мій', 'мой'), your: U('твій, ваш', 'твой, ваш'), his: U('його', 'его'), its: U('його, її (про речі)', 'его, её (о вещах)'), our: U('наш', 'наш'), their: U('їхній', 'их'),
  mine: U('мій', 'мой'), yours: U('твій, ваш', 'твой, ваш'), ours: U('наш', 'наш'), theirs: U('їхній', 'их'),
  myself: U('себе (сам)', 'себя (сам)'), yourself: U('себе', 'себя'), himself: U('себе (він сам)', 'себя (он сам)'), herself: U('себе (вона сама)', 'себя (она сама)'), themselves: U('себе (вони самі)', 'себя (они сами)'), ourselves: U('себе (ми самі)', 'себя (мы сами)'), itself: U('себе (саме)', 'себя (само)'),
  this: U('цей, це', 'этот, это'), that: U('той, що', 'тот, что'), these: U('ці', 'эти'), those: U('ті', 'те'),
  not: U('не', 'не'), no: U('ні; жодного', 'нет; никакого'), will: U('майбутній час: буде', 'будущее время: будет'), would: U('би (умовність)', 'бы (условность)'),
  can: U('могти, уміти', 'мочь, уметь'), could: U('могти (минуле або ввічливо)', 'мочь (прошлое или вежливо)'), should: U('слід, варто', 'следует, стоит'), must: U('мусити, треба', 'должен, надо'),
  may: U('можливо; можна', 'возможно; можно'), might: U('можливо', 'возможно'), shall: U('чи…? (пропозиція)', 'давай…? (предложение)'),
  by: U('біля; до (часу); ким', 'у; к (сроку); кем'), into: U('в, у (всередину)', 'в (внутрь)'), onto: U('на (поверх)', 'на (поверх)'), out: U('назовні', 'наружу'),
  up: U('вгору', 'вверх'), down: U('вниз', 'вниз'), off: U('геть, від', 'прочь, от'), over: U('над, понад', 'над, свыше'), away: U('геть, далеко', 'прочь, далеко'),
  lot: U('a lot — багато', 'a lot — много'), and: U('і, та', 'и'), or: U('або', 'или'), but: U('але', 'но'), so: U('тому; так', 'поэтому; так'), if: U('якщо', 'если'),
  there: U('там; there is — є', 'там; there is — есть'), here: U('тут', 'здесь'), do: U('робити; допоміжне дієслово', 'делать; вспомогательный глагол'),
  have: U('мати', 'иметь'), get: U('отримувати', 'получать'),
};
const BE = { is: 'be', am: 'be', are: 'be', was: 'be', were: 'be', been: 'be', being: 'be', has: 'have', had: 'have', does: 'do', did: 'do', done: 'do' };
const CONTR = { "it's": 'it is', "i'm": 'I am', "he's": 'he is', "she's": 'she is', "we're": 'we are', "you're": 'you are', "they're": 'they are', "that's": 'that is', "there's": 'there is', "what's": 'what is',
  "i'll": 'I will', "you'll": 'you will', "we'll": 'we will', "he'll": 'he will', "she'll": 'she will', "they'll": 'they will', "it'll": 'it will',
  "i'd": 'I would / I had', "you'd": 'you would', "we'd": 'we would', "they'd": 'they would', "he'd": 'he would', "she'd": 'she would',
  "i've": 'I have', "you've": 'you have', "we've": 'we have', "they've": 'they have',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not', "weren't": 'were not',
  "can't": 'cannot', "couldn't": 'could not', "won't": 'will not', "wouldn't": 'would not', "shouldn't": 'should not', "mustn't": 'must not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not', "let's": 'let us' };
const PLUR = { children: 'child', women: 'woman', men: 'man', teeth: 'tooth', feet: 'foot', people: 'person', mice: 'mouse' };
// Доп. словарь для подсказок (07.12.2026): слова из примеров, которых нет среди слов курса (fridge, sofa, grandma…)
import { GLOSS } from '../content/en/gloss.js';
import { american, british } from '../content/variant.js';
import { memo } from './memo.js';
const gl = (w) => GLOSS[w] || GLOSS[american(w)];   // словарь записан по-американски
const irr = (c) => memo(c, 'irr', () => new Map(c.groupList.filter((g) => g.type === 'irregular').flatMap((g) => g.items || [])
  .flatMap((v) => [...v.v2.split('/'), ...v.v3.split('/')].map((f) => [f.trim().toLowerCase(), v.v1]))));
// из чего могло получиться слово: leaves → leave и leaf, cutest → cut и cute
function tries0(w) {
  const tries = [];
  if (/ies$/.test(w)) tries.push(w.slice(0, -3) + 'y');
  if (/es$/.test(w)) tries.push(w.slice(0, -2));
  if (/s$/.test(w)) tries.push(w.slice(0, -1));
  if (/ied$/.test(w)) tries.push(w.slice(0, -3) + 'y');
  if (/ed$/.test(w)) tries.push(w.slice(0, -2), w.slice(0, -1));   // удвоенная согласная — ниже: barking — не bar
  if (/ing$/.test(w)) tries.push(w.slice(0, -3), w.slice(0, -3) + 'e');
  if (/ily$/.test(w)) tries.push(w.slice(0, -3) + 'y');
  if (/ly$/.test(w)) tries.push(w.slice(0, -2), w.slice(0, -2) + 'le');
  if (/ier$|iest$/.test(w)) tries.push(w.replace(/iest$|ier$/, 'y'));
  if (/er$|est$/.test(w)) tries.push(w.replace(/est$|er$/, ''), w.replace(/st$|r$/, ''));
  if (/'s$/.test(w)) tries.push(w.slice(0, -2));
  // 07.12.2026: bigger / biggest / stopped / running — удвоенная согласная; lying → lie; parents' → parent; thieves → thief
  if (/([b-df-hj-np-tv-z])\1(er|est|ed|ing)$/.test(w)) tries.push(w.replace(/([b-df-hj-np-tv-z])\1(er|est|ed|ing)$/, '$1'));
  if (/ying$/.test(w)) tries.push(w.slice(0, -4) + 'ie');
  if (/ck(ed|ing)$/.test(w)) tries.push(w.replace(/k(ed|ing)$/, ''));   // panicked → panic
  if (/s'$/.test(w)) tries.push(w.slice(0, -2), w.slice(0, -1));
  if (/ves$/.test(w)) tries.push(w.slice(0, -3) + 'f', w.slice(0, -3) + 'fe');
  return tries;
}
function lemma(c, w) {
  const has = (x) => x && c.byText.has(x);
  if (has(w)) return w;
  if (BE[w]) return BE[w];
  if (PLUR[w]) return PLUR[w];
  const i = irr(c).get(w); if (i && has(i)) return i;
  const tries = tries0(w), hit = tries.find(has);
  if (hit) return hit;
  // форма от слова, которое есть только в доп. словаре (reached → reach)
  return tries.find((x) => gl(x)) || null;
}
// Слово с несколькими значениями (court — «суд; корт»; 08.12.2026): берём то значение, что есть в переводе примера
// («Клуб отремонтировал теннисный корт» → корт). Не нашли — первое значение.
let CTX = '';
const stem = (w) => { const x = w.toLowerCase().replace(/[^а-яёіїєґa-z’'-]/g, ''); return x.length > 4 ? x.slice(0, Math.max(4, x.length - 2)) : x; };
const senses = (s) => (s || '').split(';').map((x) => x.trim()).filter(Boolean);
// значение, которое есть в переводе примера; нет такого — ''
const inCtx = (s) => {
  const ctx = CTX.toLowerCase(); if (!ctx) return '';
  return senses(s).find((sn) => sn.replace(/\([^)]*\)/g, '').split(',').some((part) => { const w = part.trim().split(/\s+/)[0]; return w && stem(w).length >= 3 && ctx.includes(stem(w)); })) || '';
};
const first = (s) => { const all = senses(s); return (all.length > 1 && inCtx(s)) || all[0] || ''; };
// все строки словаря с этим словом: у mean, light, fat есть и прилагательное, и глагол или существительное
const rowsOf = (c) => memo(c, 'rowsOf', () => { const m = new Map(); for (const w of c.words) { const k = w.w.toLowerCase(); if (m.has(k)) m.get(k).push(w); else m.set(k, [w]); } return m; });
// → { word, base, tr } или null; base — словарная форма, если отличается (went → go)
// Фразы целиком (by accident, look for, a lot of; 08.12.2026): слова курса, слова добірок и их цели
const AUX = new Set(['have', 'has', 'had', "haven't", "hasn't", "hadn't", 'will', "won't", 'would', "wouldn't", "'d", 'be', 'been', 'being', 'is', 'are', 'am', 'was', 'were', "isn't", "aren't", "wasn't", "weren't",
  'do', 'does', 'did', "don't", "doesn't", "didn't", 'going', 'to', 'not', 'there', 'than', 'more', 'most', 'the', 'a', 'an', 'my', 'our', 'your', 'his', 'her', 'their']);
const phr = (c) => memo(c, 'phr', () => {
  const PHR = new Map();
  const add = (w, tr) => { const k = nk(w); if (k.includes(' ') && tr && (typeof tr === 'string' || tr.uk || tr.ru) && !PHR.has(k)) PHR.set(k, tr); };
  for (const w of c.words) add(w.w, w.tr);
  // парные выражения (safe and sound) — значение в hint; фразы ситуаций (Can I have…?) — без «…?»
  for (const g of c.groupList) for (const it of g.items || []) { add(it.w, it.tr || it.hint); for (const tg of it.targets || []) add(tg.w, tg.tr); }
  return PHR;
});
const nk = (w) => (w || '').toLowerCase().replace(/’/g, "'").replace(/[…?!.,;:]+/g, ' ').replace(/\s+/g, ' ').trim();
// возможные словарные формы первого слова фразы: moving → move, dressed → dress, cares → care, laid → lay
const bases = (c, h) => { const t = [h, irr(c).get(h)];
  if (/ing$/.test(h)) t.push(h.slice(0, -3), h.slice(0, -3) + 'e', h.slice(0, -4));
  if (/ied$/.test(h)) t.push(h.slice(0, -3) + 'y');
  if (/ed$/.test(h)) t.push(h.slice(0, -2), h.slice(0, -1), h.slice(0, -3));
  if (/ies$/.test(h)) t.push(h.slice(0, -3) + 'y');
  if (/s$/.test(h)) t.push(h.slice(0, -1), h.slice(0, -2));
  return t.filter(Boolean); };
const trOf = (tr, lang) => first(typeof tr === 'string' ? tr : tr[lang] || tr.uk || tr.ru);
function lookupPhrase(c, raw, lang) {
  const w = nk(raw), m = phr(c);
  if (m.has(w)) return trOf(m.get(w), lang);
  if (gl(w)) return gl(w)[lang === 'ru' ? 1 : 0];
  // looked for → look for, gave up → give up: словарная форма первого слова
  const [h, ...rest] = w.split(' ');
  for (const b of bases(c, h)) { const k = [b, ...rest].join(' '); if (m.has(k)) return trOf(m.get(k), lang); }
  // фраза начинается со слова из добірки (kept his promise → keep a promise): ищем фразу с тем же глаголом и последним словом
  const last = rest[rest.length - 1];
  for (const b of bases(c, h)) for (const [k, v] of m) { const p = k.split(' '); if (p[0] === b && p[p.length - 1] === last && p.length <= rest.length + 2) return trOf(v, lang); }
  return null;
}
export function lookup(token, lang, atStart, ctx, alt) {
  const c = getCourse('en'); if (!c || !c.byText) return null;
  if (ctx !== undefined) CTX = ctx || '';   // перевод примера — чтобы выбрать нужное значение
  if (/\s/.test(token.trim())) {
    const tr = lookupPhrase(c, token, lang);
    if (tr) return { word: token.trim(), tr };
    // форма времени (had left, will be driving, more interesting than): перевод главного слова — последнего не служебного
    const main = token.trim().split(/\s+/).reverse().find((x) => !AUX.has(x.toLowerCase().replace(/’/g, "'")));
    // глагол в форме времени: left → leave, driving → drive (а не «налево», «вождение»)
    const lw = main && main.toLowerCase().replace(/’/g, "'");
    const vb = lw && (irr(c).get(lw) || (/(ing|ed)$/.test(lw) ? bases(c, lw).slice(1).find((x) => c.byText.has(x) || gl(x)) : null));
    const r = main ? lookup(vb || main, lang, false) : null;
    return { word: token.trim(), base: r && (vb || r.base || lw), tr: r ? r.tr : '' };
  }
  const raw = token.replace(/’/g, "'"), w = raw.toLowerCase();
  if (CONTR[w]) return { word: token, tr: '= ' + CONTR[w] };
  if (FW[w] && !c.byText.has(w)) return { word: token, tr: FW[w][lang] || FW[w].uk };
  // Одно слово могло получиться из разных (leaves — от leave и от leaf) или стоять в словаре несколько раз (light — «свет» и «лёгкий»):
  // сначала берём то, чей перевод есть в переводе примера (24.12.2026)
  // Формы на -ed, -ing — только от глаголов, -er, -est — от прилагательных и наречий, -ly не трогаем (partly — «частично», а не part)
  const tr1 = (e) => e.tr[lang] || e.tr.uk, all = rowsOf(c), kind = /(ed|ing)$/.test(w) ? /verb/ : /(er|est)$/.test(w) ? /adj|adv/ : /ly$/.test(w) ? /^$/ : /./;
  for (const b of new Set([w, irr(c).get(w), PLUR[w], ...tries0(w)])) for (const e of (b && all.get(b)) || []) {
    if (b !== w && !kind.test(e.pos)) continue;
    const x = inCtx(tr1(e)); if (x) return { word: token, base: b !== w ? b : '', tr: x };
  }
  // слово есть в доп. словаре — не выводим его из похожего (center — не cent, builder — не build)
  const l = gl(w) && !c.byText.has(w) ? null : lemma(c, w);
  if (l && c.byText.has(l)) { const e = c.byText.get(l); return { word: token, base: l !== w ? l : '', tr: first(e.tr[lang] || e.tr.uk) }; }
  if (l && FW[l]) return { word: token, base: l !== w ? l : '', tr: FW[l][lang] || FW[l].uk };
  const gk = gl(w) ? w : l && gl(l) ? l : null;
  if (gk) return { word: token, base: gk !== w ? gk : '', tr: inCtx(gl(gk)[lang === 'ru' ? 1 : 0]) || gl(gk)[lang === 'ru' ? 1 : 0] };
  // другое написание: practised → practiced → practice; colors в таблице «Британия и США» → colours
  if (!alt) for (const x of [american(raw), british(raw)]) if (x !== raw) { const r = lookup(x, lang, atStart, undefined, true); if (r && r.tr) return { ...r, word: token }; }
  if (/^[A-Z]/.test(raw) && !atStart) return { word: token, tr: lang === 'ru' ? 'имя собственное' : 'власна назва' };
  return { word: token, tr: '' };
}
