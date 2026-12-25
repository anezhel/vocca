// Перевод латышского слова из примера по нажатию (25.12.2026): «ērta (ērts) — удобный».
// Слово в предложении стоит в падеже или лице, поэтому ищем по всем формам слов курса (forms.js); чего в курсе нет — в gloss.js.
import { formsOf } from './forms.js';
import { GLOSS } from './gloss.js';

const low = (s) => s.toLowerCase().replace(/’/g, "'").trim();
const clean = (s) => low(s).replace(/[…?!.,;:«»"“”()]+/g, ' ').replace(/\s+/g, ' ').trim();
const DEF = ['ais', 'ā', 'ajam', 'o', 'ajā', 'ie', 'ajiem', 'os', 'ajos', 'ās', 'ajai', 'ajām', 'ajās'];
const END = ['s', 'š', 'a', 'am', 'u', 'ā', 'i', 'iem', 'us', 'os', 'as', 'ai', 'ām', 'ās'];
const adjAll = (b) => [...END, ...DEF].map((e) => b + e);
// Чего нет в таблице форм: превосходная степень (vislabākais), наречия (ātri, ātrāk), причастия (strādājošs, lasāms, runājot, lasīdams)
function more(w, pos, f) {
  if (pos === 'adj') { const b = w.replace(/(ais|[sš])$/, ''), k = [...adjAll(b + 'āk'), b + 'āk']; return [b + 'i', ...k, ...k.map((x) => 'vis' + x)]; }
  if (pos === 'adv') { const b = w.replace(/[iu]$/, ''); return [b + 'āk', 'vis' + b + 'āk']; }
  if (pos !== 'verb') return [];
  const refl = /ties$/.test(w), act = refl ? w.slice(0, -3) : w, inf = act.slice(0, -1), a = f.t4 || '', r = a.replace(/[aā]m(ies)?$/, ''), th = /ām/.test(a) ? 'ā' : 'a';
  const out = [...adjAll(inf + 'dam'), inf + 'damies', inf + 'damās', act + 'ies'];
  if (r) out.push(...adjAll(r + 'oš'), ...adjAll(r + th + 'm'), r + 'ot', r + 'oties', r + th + 'mies', r + 'am', r + 'ām');
  out.push(...(refl ? ['šanās', 'šanos'] : ['šana', 'šanas', 'šanai', 'šanu', 'šanā']).map((e) => inf + e));   // smēķēšana ← smēķēt
  const h = (f.af || '').replace(/us(i|ies)$/, ''); if (h) out.push(...adjAll(h + 'uš'), h + 'ušās', h + 'ušos', h + 'ušies', h + 'ušiem');
  return out;
}
const caches = new WeakMap();
function* build(course) {
  const map = new Map(), phrases = new Map();
  const put = (m, k, e) => { const l = m.get(k); if (!l) m.set(k, [e]); else if (!l.includes(e)) l.push(e); };
  const add = (w, pos, tr, far = 0, src = null) => {   // src — слово курса: другие языки перевода докачиваются позже
    if (!w || !tr || (typeof tr !== 'string' && !tr.ru && !tr.uk)) return;
    const base = clean(w), show = w.replace(/[…?!.]+$/, '').trim(), e = { w: base, show, tr, far, src }, no = { ...e, kind: 'no' }, must = { ...e, kind: 'must' }, m = base.includes(' ') ? phrases : map; put(m, base, e);
    let f = null; try { f = formsOf(base, pos); } catch (_) { f = null; }
    const forms = [...(f ? Object.values(f) : []), ...(m === map ? more(base, pos, f || {}) : [])].filter(Boolean).map(low);
    for (const x of forms) { put(m, x, pos === 'verb' && x.startsWith('jā') && x !== base ? must : e); if (pos === 'verb' && !/^(ne|jā)/.test(x)) put(m, 'ne' + x, no); }
  };
  let n = 0;
  for (const w of course.words) { add(w.w, w.pos, w.tr, 0, w); if (++n % 40 === 0) yield; }
  for (const g of course.groupList || []) for (const it of g.items || []) {
    const P = g.type === 'irregular' ? 'verb' : it.pos;
    add(it.v1 || it.w, P, it.tr && (it.tr.ru || it.tr.uk) ? it.tr : it.hint, 1); for (const x of it.targets || []) add(x.w, x.pos || P, x.tr, 1);
    if (++n % 40 === 0) yield;
  }
  for (const l of GLOSS.trim().split('\n')) { const [ws, ru, uk, en, pos] = l.split('|'); for (const w of ws.split(' ')) add(w.replaceAll('_', ' '), pos, { ru, uk, en }, pos ? 0 : -1); }
  return { map, phrases };
}
// Таблица форм — около 150 тысяч строк. Собираем её заранее, понемногу, пока человек смотрит на экран; нажали раньше — достраиваем сразу
const steps = (course) => { if (!caches.has(course.words)) caches.set(course.words, { gen: build(course), out: null }); return caches.get(course.words); };
function index(course) { const s = steps(course); while (!s.out) { const r = s.gen.next(); if (r.done) s.out = r.value; } return s.out; }
export function warm(course) {
  if (!course.loaded) { setTimeout(() => warm(course), 500); return; }
  const s = steps(course), t = Date.now();
  while (!s.out && Date.now() - t < 6) { const r = s.gen.next(); if (r.done) s.out = r.value; }
  if (!s.out) setTimeout(() => warm(course), 30);
}
// Несколько значений — берём то, что есть в переводе предложения
const stem = (w) => (w.length > 4 ? w.slice(0, Math.max(4, w.length - 2)) : w);
const senses = (s) => (s || '').split(';').map((x) => x.trim()).filter(Boolean);
const inCtx = (s, ctx) => senses(s).find((x) => x.replace(/\([^)]*\)/g, '').toLowerCase().split(/[\s,/]+/).some((p) => p.length > 2 && ctx.includes(' ' + stem(p)))) || '';
const text = ({ tr: own, src }, lang) => { const tr = src ? src.tr : own; return (typeof tr === 'string' ? tr : tr[lang] || tr.ru || tr.uk || ''); };

// nevaru — «не мочь», jāstrādā — «нужно работать»
const KIND = {
  no: { ru: (t) => 'не ' + t, uk: (t) => 'не ' + t, en: (t) => (t === 'can' ? 'cannot' : 'not ' + t) },
  must: { ru: (t) => 'нужно ' + t, uk: (t) => 'треба ' + t, en: (t) => 'have to ' + t.replace(/^to /, '') },
};
function best(list, token, lang, ctx) {
  if (!list) return null;
  const x = low(token), rank = (e) => (e.far < 0 ? 0 : (inCtx(text(e, lang), ctx) ? 0 : 2) + (e.w === x ? 0 : 0.5) + e.far * 0.25);
  const e = [...list].sort((a, b) => rank(a) - rank(b))[0], s = text(e, lang);
  const t = inCtx(s, ctx) || senses(s)[0] || '';
  if (e.kind && t) return { word: token.trim(), base: e.show, tr: KIND[e.kind][lang === 'en' || lang === 'uk' ? lang : 'ru'](t.split(',')[0].trim()) };
  return { word: token.trim(), base: e.w === x ? '' : e.show, tr: t };
}
export function lookup(course, token, lang, atStart, ctx = '') {
  const { map, phrases } = index(course), k = clean(token), c = ' ' + (ctx || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ');
  if (k.includes(' ')) {
    const p = best(phrases.get(k), token, lang, c); if (p) return p;
    // фразы нет в словаре — переводим по словам: «saklāj gultu — заправлять, кровать»
    const tr = [...new Set(k.split(' ').map((w) => best(map.get(w), w, lang, c)).filter((r) => r && r.tr).map((r) => r.tr.split(',')[0]))];
    return { word: token.trim(), base: '', tr: tr.join(' + ') };
  }
  if (k === 'vai' && atStart) return { word: token, tr: { ru: 'начинает вопрос', uk: 'починає питання', en: 'starts a question' }[lang] || '' };
  const r = best(map.get(k), token, lang, c); if (r) return r;
  if (/^\p{Lu}/u.test(token) && !atStart) return { word: token, tr: { ru: 'имя собственное', uk: 'власна назва', en: 'proper name' }[lang] || '' };
  return { word: token, tr: '' };
}
