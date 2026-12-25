// Предложение с пропуском и варианты к нему (24.12.2026) — общее для всех тестов: слова, подборки, грамматика, формы глаголов.
// Вариантов четыре, в той же форме, что и ответ (went → came, ran). Верный только один: слова с тем же значением не берём.
import { memo } from './memo.js';
import { uiLang } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress } from './store.js';
import { isLearned } from './srs.js';
import { kindOf, inflect, isVerb } from './forms.js';

export const ROUND = 10;
export const TEST = 50;   // тест темы грамматики (25.12.2026); у подборок, «Выученных слов» и «Моих ошибок» — ROUND
export const GAP = '___';

export const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const low = (s) => (s || '').trim().toLowerCase();
export const uniq = (a) => [...new Map(a.filter(Boolean).map((x) => [low(x), x])).values()];
export const plain = (en) => (en || '').replace(/[[\]{}]/g, '');
export const marks = (en) => [...(en || '').matchAll(/\[([^\]]+)\]/g)];

// Вырезать из предложения кусок from…to. Пропуск в начале предложения — варианты тоже с большой буквы (up)
export function cut(en, from, to, right) {
  const before = plain(en.slice(0, from)), start = /(^|[.!?…]\s+|—\s+|“)$/.test(before) && right !== low(right);
  return { sentence: before + GAP + plain(en.slice(to)), right, an: (/(?:^|\s)(an?) $/i.exec(before) || [])[1], up: start ? (s) => s.charAt(0).toUpperCase() + s.slice(1) : (s) => s };
}
// «an ___» — варианты тоже с гласной, иначе ответ видно по артиклю (25.12.2026): an hour, но a union, a one-way ticket
const vowel = (s) => /^([aeiou]|hour|hono|honest|heir|x-)/i.test(s) && !/^(uni[^dmn]|unan|us[aeu]|ut[eio]|ura|uri|ubi|eu|on(c?e)\b)/i.test(s);
export const whole = (e) => { const ms = marks(e.en); return ms.length === 1 ? cut(e.en, ms[0].index, ms[0].index + ms[0][0].length, ms[0][1]) : null; };

// ── Похожие значения: такой вариант тоже был бы верным ──
const bits = (s) => low((s || '').replace(/\([^)]*\)/g, '')).split(/[;,/]/).map((x) => x.trim()).filter(Boolean);
// в английском интерфейсе сравниваем и английские переводы (латышский курс)
export const near = (a, b) => !!a && !!b && (uiLang() === 'en' ? ['uk', 'ru', 'en'] : ['uk', 'ru']).some((l) => { const x = bits(a[l]); return bits(b[l]).some((y) => x.includes(y)); });
// Перевод варианта уже есть в переводе предложения: «Я так рад!» — кроме happy подошло бы и glad
const line = (s) => ` ${low(s).replace(/[^\p{L}\d]+/gu, ' ')} `;
export const said = (o, e) => !!o.tr && ['uk', 'ru'].some((l) => { const s = e[l] && line(e[l]); return s && bits(o.tr[l]).some((b) => s.includes(b.length > 4 ? line(b).slice(0, -3) : line(b))); });
// слово → слова, с которыми оно стоит на одном экране подборки (синонимы, похожие…)
const links = (course) => memo(course, 'links', () => {
  const m = new Map();
  for (const g of course.groupList) if (g.type === 'relation') for (const it of g.items) {
    const all = [it.w, ...it.targets.map((x) => x.w)].map(low).filter(Boolean);
    for (const x of all) { if (!m.has(x)) m.set(x, new Set()); all.forEach((y) => m.get(x).add(y)); }
  }
  return m;
});
export const alike = (course, a, b) => low(a.w) === low(b.w) || (links(course).get(low(a.w)) || new Set()).has(low(b.w)) || near(a.tr, b.tr);

// ── Уровни: не выше следующего за тем, который человек сейчас учит (выучено меньше 60 % слов уровня) ──
function quizLevels(course) {
  const p = progress(course.id), mine = LEVELS.filter((l) => p.levels.includes(l));
  const at = mine.findIndex((l) => { const ws = course.words.filter((w) => w.lvl === l); return ws.length && ws.filter((w) => isLearned(p.cards[w.id])).length / ws.length < 0.6; });
  return at < 0 ? mine : mine.slice(0, at + 2);
}
// Экраны подборки по этим уровням; если их мало — добавляем следующие по сложности
export function byLevel(course, items, need = ROUND) {
  const lv = quizLevels(course), at = (it) => { const i = LEVELS.indexOf(it.lvl); return i < 0 ? 2 : i; };
  const ok = items.filter((it) => !it.lvl || lv.includes(it.lvl));
  if (ok.length >= need) return ok;
  return [...ok, ...items.filter((it) => !ok.includes(it)).sort((a, b) => at(a) - at(b)).slice(0, need - ok.length)];
}

// ── Варианты ──
const listed = (course, w) => (course.byText.get(low(w)) || {}).pos;
export const mainly = (course, w, pos) => !listed(course, w) || listed(course, w) === pos;   // home — прежде всего «дом», а не «отечественный»: такой вариант сбивает
// Часть речи, которую не подскажет перевод: also.js → pos
const told = (course) => memo(course, 'told', () => new Map(Object.entries((course.also || {}).pos || {}).flatMap(([p, ws]) => ws.split(' ').map((w) => [w, p]))));
// Часть речи в этом значении: у слова курса — своя, у слова подборки — по переводу. light — и «свет», и «светлый», check — и «чек», и «проверять»,
// flat — и «плоский», и «квартира». base — часть речи первого слова экрана: у синонимов и антонимов она общая (cross «сердитый» — как angry)
const head = (s) => (s || '').replace(/\([^)]*\)/g, '').split(/[;,/]/)[0].trim().replace(/^не /, '').split(' ');
export function posOf(course, x, base) {
  const ready = x.pos || told(course).get(low(x.w)); if (ready) return ready;
  const d = course.byText.get(low(x.w)), was = d && d.pos, tr = x.tr || {}, ru = head(tr.ru), uk = head(tr.uk), end = ru.at(-1), endUk = uk.at(-1);
  if (d && (!ru[0] || head(d.tr.ru).join(' ') === ru.join(' ') || head(d.tr.uk).join(' ') === uk.join(' ') || !/^(noun|verb|adj|adv|prep)$/.test(was))) return was;
  if (base) return base;
  if (!/^(adv|prep)$/.test(was) && /(ть|ти|чь)(ся|сь)?$/.test(ru[0]) && /ти(ся|сь)?$/.test(uk[0]) && !/^(дети|мать)$/.test(ru[0])) return 'verb';
  if (/(ый|ий|ой)(ся)?$/.test(end) && (/(ий|ій)$/.test(endUk) || uk[0] === 'що')) return 'adj';
  if (was === 'adj') return ru.length > 1 || /([иі]й|о|ен|на|ны|ая|ое|ее|ые|ие)$/.test(end) || /[иі]й$/.test(endUk) ? 'adj' : 'noun';
  if (was) return was === 'verb' ? 'noun' : was;   // win — «выигрыш»
  return !ru[0] || x.w.includes(' ') ? undefined : /ly$/.test(x.w) ? 'adv' : /(able|ible|ful|less|ous|ive|ish)$/.test(x.w) ? 'adj' : 'noun';
}
// Тема слова (колонка topic): варианты из той же темы похожи на ответ — вход, лестница, окно. В другом значении слова тема не та
export const topicOf = (course, w, pos) => { const d = course.byText.get(low(w)); return d && d.pos === pos ? d.topic : ''; };
const size = (s) => s.split(' ').length;
export const close = (a, b) => Math.abs(LEVELS.indexOf(a || 'B1') - LEVELS.indexOf(b || 'B1')) <= 1;

// Формы слов из их примеров: company → [companies], galds → [galdā]
const seen = (course) => memo(course, 'forms', () => course.words.flatMap((w) => w.ex.map(whole).filter(Boolean).map((c) => {
  const form = w.w === low(w.w) ? c.right.charAt(0).toLowerCase() + c.right.slice(1) : c.right;
  return { w: w.w, tr: w.tr, lvl: w.lvl, pos: w.pos, topic: w.topic, form, base: low(form) === low(w.w), kind: course.inflected ? null : kindOf(w.w, form) };
})));
const VERB = new Set(['ing', 'past', 'pp', 'done']);
const seenAs = (course) => memo(course, 'formOf', () => new Map(seen(course).filter((z) => z.kind).reverse().map((z) => [z.kind + ' ' + low(z.w), z.form])));   // 'plural company' → companies
// Английское слово в нужной форме. Глаголы изменяем сами; у остальных — только форма, которая встретилась в примере: informations не бывает.
// sure — слово с того же экрана подборки: форма точно есть, а если это другая часть речи — берём как есть (invented — invention)
export function asKind(course, o, kind, sure) {
  if (!kind) return o.w;
  const pos = posOf(course, o) || (verbal(course, o.w) ? 'verb' : '');
  if (VERB.has(kind)) return pos === 'verb' ? inflect(o.w, kind) : sure ? o.w : null;
  if (pos === 'verb' || sure) return inflect(o.w, kind, pos !== 'verb');
  return seenAs(course).get(kind + ' ' + low(o.w));
}
// Фраза начинается с глагола: break the ice — да, on cloud nine — нет
export const verbal = (course, w) => { const v = low(w).split(' ')[0]; return w.includes(' ') && (isVerb(v) || listed(course, v) === 'verb'); };
// Варианты отдаём по одному: нужны только три, и проверять ради них все слова курса незачем (25.12.2026).
// list — слова, fit(o) — точно не подойдёт к предложению, form(o) — форма, tests — от самых похожих слов к любым
export function* take(list, fit, form, tests = [() => true]) { const all = shuffle(list); for (const f of tests) for (const o of all) if (f(o) && fit(o)) yield { w: o.w, tr: o.tr, lvl: o.lvl, form: form(o) }; }
export function* chain(...lists) { for (const l of lists) yield* l; }
// Слова курса той же части речи в той же форме, что ответ: сначала самые похожие — та же тема, близкий уровень, столько же слов
const VERBAL = /^(would|excuse|bless|see|never)\b/;   // would like, excuse me — по лицам и временам не изменяем
const proper = (w) => w !== low(w);   // Latvija, Jāņi — только к таким же
export function* spare(course, x, right, fit, after = '') {   // after — что стоит за пропуском
  const kind = course.inflected ? null : kindOf(x.w, right), pos = VERB.has(kind) && listed(course, x.w) !== 'phr' ? 'verb' : posOf(course, x), level = (o) => close(o.lvl, x.lvl);
  // та же тема — только если слов в ней хватает на разные варианты; basics — смесь наречий и служебных слов
  const topic = x.topic || topicOf(course, x.w, pos), near = (o) => o.topic === topic && level(o), theme = topic && topic !== 'basics' && course.words.filter((o) => o.pos === pos && near(o)).length > 11 ? near : () => false;
  if (course.inflected) {
    // латышский (25.12.2026): тот же падеж, род и число или то же время — uz [sienas] → uz grīdas, uz gultas
    const F = course.forms, slots = F ? F.slotsOf(x.w, pos, right, (/[^\s.,!?]+/.exec(after) || [''])[0]) : [], self = (o) => /ties$/.test(o.w) === /ties$/.test(x.w);
    if (slots.length) yield* take(course.words.filter((o) => o.pos === pos && level(o) && size(o.w) === size(x.w) && proper(o.w) === proper(x.w) && F.genderOf(o.w, pos) === F.genderOf(x.w, pos)), fit, (o) => F.formAs(o.w, pos, slots), [(o) => theme(o) && self(o), self, () => true]);
    // форму не узнали — по окончанию: māju → grāmatu, pilsētu; уровень важнее окончания
    const base = low(right) === low(x.w), form = (o) => (base ? o.w : o.form), words = (o) => size(form(o)) === size(right), same = (n) => (o) => words(o) && form(o).slice(-n) === right.slice(-n);
    yield* take(seen(course).filter((o) => (!pos || o.pos === pos) && (base || !o.base)), fit, form, [(o) => same(2)(o) && theme(o), (o) => same(2)(o) && level(o), (o) => same(1)(o) && level(o), (o) => words(o) && level(o), same(2), same(1), () => true]);
    return;
  }
  const suf = kind === null && /(ly|ness)$/.exec(right);   // quiet → [quietly], deft → [deftness]
  if (suf) { yield* take(course.words.filter((o) => o.w.endsWith(suf[0])), fit, (o) => o.w, [level, () => true]); return; }
  const phrase = (o) => pos !== 'phr' || !kind || (listed(course, o.w.split(' ')[0]) === 'verb' && !VERBAL.test(o.w));
  yield* take(course.words.filter((o) => (!pos || o.pos === pos) && phrase(o)), fit, (o) => (pos === 'phr' && kind ? inflect(o.w, kind) : asKind(course, o, kind)), [(o) => theme(o) && size(o.w) === size(x.w), (o) => level(o) && size(o.w) === size(x.w), level, () => true]);
  // clean — прилагательное, а в примере «She’s [cleaning]»: такие формы — у глаголов
  yield* take(seen(course).filter((s) => s.kind === kind), fit, (o) => o.form);
}
// Ответ, свои варианты и запасные (extra — список или генератор) — всего четыре. owner: вариант → чьё это слово, для объяснения
export function options(c, own, extra = []) {
  const list = new Map(), late = [], add = (o) => { if (list.size < 3 && o.form && low(o.form) !== low(c.right) && !list.has(low(o.form))) list.set(low(o.form), o); };
  shuffle(own).forEach(add);
  if (list.size < 3) for (const o of extra) { if (c.an && o.form && vowel(o.form) !== (low(c.an) === 'an')) late.push(o); else add(o); if (list.size === 3) break; }
  late.forEach(add);   // с тем же артиклем слов не хватило
  return { opts: shuffle([c.right, ...[...list.values()].map((o) => c.up(o.form))]), owner: Object.fromEntries([...list].filter(([, o]) => o.w)) };
}
