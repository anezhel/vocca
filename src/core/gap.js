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
  return { sentence: before + GAP + plain(en.slice(to)), right, up: start ? (s) => s.charAt(0).toUpperCase() + s.slice(1) : (s) => s };
}
export const whole = (e) => { const ms = marks(e.en); return ms.length === 1 ? cut(e.en, ms[0].index, ms[0].index + ms[0][0].length, ms[0][1]) : null; };

// ── Похожие значения: такой вариант тоже был бы верным ──
const bits = (s) => low((s || '').replace(/\([^)]*\)/g, '')).split(/[;,/]/).map((x) => x.trim()).filter(Boolean);
// в английском интерфейсе сравниваем и английские переводы (латышский курс)
export const near = (a, b) => !!a && !!b && (uiLang() === 'en' ? ['uk', 'ru', 'en'] : ['uk', 'ru']).some((l) => { const x = bits(a[l]); return bits(b[l]).some((y) => x.includes(y)); });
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
// Часть речи в этом значении — по переводу: check — и «чек», и «проверять», flat — и «плоский», и «квартира»
const first = (s) => (s || '').replace(/\([^)]*\)/g, '').split(/[;,/]/)[0].trim().split(' ')[0];
export function posOf(course, x) {
  const pos = listed(course, x.w) || x.pos, tr = x.tr || {}, ru = first(tr.ru), uk = first(tr.uk);
  if (pos && !/^(noun|verb|adj)$/.test(pos) || !ru) return pos;
  if (/(ть|ти|чь)(ся|сь)?$/.test(ru) && /ти(ся|сь)?$/.test(uk) && ru !== 'дети') return 'verb';
  if (!pos) return /(ый|ий|ой|ые|ие)$/.test(ru) ? 'adj' : undefined;
  return pos === 'verb' || (pos === 'adj' && !/(ый|ий|ой|ая|яя|ое|ее|ые|ие|ен|на|но|ны)$/.test(ru)) ? 'noun' : pos;
}
const size = (s) => s.split(' ').length;
const close = (a, b) => Math.abs(LEVELS.indexOf(a || 'B1') - LEVELS.indexOf(b || 'B1')) <= 1;

// Формы слов из их примеров: company → [companies], galds → [galdā]
const seen = (course) => memo(course, 'forms', () => course.words.flatMap((w) => w.ex.map(whole).filter(Boolean).map((c) => {
  const form = w.w === low(w.w) ? c.right.charAt(0).toLowerCase() + c.right.slice(1) : c.right;
  return { w: w.w, tr: w.tr, lvl: w.lvl, pos: w.pos, form, base: low(form) === low(w.w), kind: course.inflected ? null : kindOf(w.w, form) };
})));
const VERB = new Set(['ing', 'past', 'pp', 'done']);
// Английское слово в нужной форме. Глаголы изменяем сами; у остальных — только форма, которая встретилась в примере: informations не бывает.
// sure — слово с того же экрана подборки: форма точно есть, а если это другая часть речи — берём как есть (invented — invention)
export function asKind(course, o, kind, sure) {
  if (!kind) return o.w;
  const pos = posOf(course, o) || (verbal(course, o.w) ? 'verb' : '');
  if (VERB.has(kind)) return pos === 'verb' ? inflect(o.w, kind) : sure ? o.w : null;
  if (pos === 'verb' || sure) return inflect(o.w, kind, pos !== 'verb');
  const s = seen(course).find((z) => z.kind === kind && low(z.w) === low(o.w)); return s && s.form;
}
// Фраза начинается с глагола: break the ice — да, on cloud nine — нет
export const verbal = (course, w) => { const v = low(w).split(' ')[0]; return w.includes(' ') && (isVerb(v) || listed(course, v) === 'verb'); };
// Слова курса той же части речи в той же форме, что ответ: сначала самые похожие — близкий уровень, столько же слов. fit(o) — точно не подойдёт
const VERBAL = /^(would|excuse|bless|see|never)\b/;   // would like, excuse me — по лицам и временам не изменяем
export function spare(course, x, right, fit) {
  const kind = course.inflected ? null : kindOf(x.w, right), pos = VERB.has(kind) && listed(course, x.w) !== 'phr' ? 'verb' : posOf(course, x), out = new Map(), add = (o, form) => { if (form && low(form) !== low(right) && !out.has(low(form))) out.set(low(form), { ...o, form }); };
  if (course.inflected) {   // латышский: то же окончание — māju → grāmatu, pilsētu
    const base = low(right) === low(x.w), all = shuffle(seen(course).filter((o) => (!pos || o.pos === pos) && (base || !o.base) && fit(o)).map((o) => ({ ...o, form: base ? o.w : o.form })));
    const same = (n) => (o) => size(o.form) === size(right) && o.form.slice(-n) === right.slice(-n);
    for (const f of [(o) => same(2)(o) && close(o.lvl, x.lvl), same(2), (o) => same(1)(o) && close(o.lvl, x.lvl), same(1), () => true]) { all.filter(f).forEach((o) => add(o, o.form)); if (out.size > 2) break; }
    return [...out.values()];
  }
  const suf = kind === null && /(ly|ness)$/.exec(right);   // quiet → [quietly], deft → [deftness]
  if (suf) return shuffle(course.words.filter((o) => o.w.endsWith(suf[0]) && fit(o))).sort((a, b) => close(b.lvl, x.lvl) - close(a.lvl, x.lvl)).slice(0, 3).map((o) => ({ ...o, form: o.w }));
  const all = shuffle(course.words.filter((o) => (!pos || o.pos === pos) && fit(o) && (pos !== 'phr' || !kind || (listed(course, o.w.split(' ')[0]) === 'verb' && !VERBAL.test(o.w)))));
  for (const f of [(o) => close(o.lvl, x.lvl) && size(o.w) === size(x.w), (o) => close(o.lvl, x.lvl), () => true]) {
    for (const o of all.filter(f)) { if (out.size > 2) break; add({ w: o.w, tr: o.tr, lvl: o.lvl }, pos === 'phr' && kind ? inflect(o.w, kind) : asKind(course, o, kind)); }
  }
  // clean — прилагательное, а в примере «She’s [cleaning]»: такие формы — у глаголов
  if (out.size < 3) for (const o of shuffle(seen(course).filter((s) => s.kind === kind && fit(s)))) { if (out.size > 2) break; add(o, o.form); }
  return [...out.values()];
}
// Ответ, свои варианты и запасные — всего четыре. owner: вариант → чьё это слово, для объяснения
export function options(c, own, extra = []) {
  const list = new Map();
  for (const o of [...shuffle(own), ...extra]) { if (list.size === 3) break; if (o.form && low(o.form) !== low(c.right) && !list.has(low(o.form))) list.set(low(o.form), o); }
  return { opts: shuffle([c.right, ...[...list.values()].map((o) => c.up(o.form))]), owner: Object.fromEntries([...list].filter(([, o]) => o.w)) };
}
