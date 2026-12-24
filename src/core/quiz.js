// Тест, общая логика (25.12.2026): вопросы по выученным словам, «Мои ошибки», уровни и объяснение ответа.
// Вопросы по подборкам и грамматике собирает src/screens/drill.js; здесь — то, что не зависит от экрана.
import { memo } from './memo.js';
import { L, uiLang } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { progress, update } from './store.js';
import { isLearned } from './srs.js';

export const ROUND = 10;
const FIXED = 2;   // столько верных ответов подряд — и слово уходит из «Моих ошибок»

export const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
export const low = (s) => (s || '').trim().toLowerCase();
export const uniq = (a) => [...new Map(a.filter(Boolean).map((x) => [low(x), x])).values()];
export const plain = (en) => (en || '').replace(/[[\]]/g, '');
export const marked = (en) => [...(en || '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).join(' ');

// ── Похожие значения: такой вариант тоже был бы верным, поэтому в неверные его не берём ──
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
export const linked = (course, w) => links(course).get(low(w)) || new Set();

// ── Уровни: не выше следующего за тем, который человек сейчас учит (выучено меньше 60 % слов уровня) ──
export function quizLevels(course) {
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

// ── Вопросы по словам курса ──
const first = (w) => L(w.tr).split(';')[0].trim();
const lvi = (w) => LEVELS.indexOf(w.lvl);
function others(course, w, n = 3) {
  const link = linked(course, w.w);
  const ok = course.words.filter((x) => x.id !== w.id && x.pos === w.pos && !link.has(low(x.w)) && !near(x.tr, w.tr) && low(first(x)) !== low(first(w)));
  const same = (x) => Math.abs(lvi(x) - lvi(w)) <= 1, out = new Map();
  // сначала слова близкого уровня; у двух слов бывает один и тот же перевод (lai gan и kaut gan — «хотя») — берём одно из них
  for (const x of [...shuffle(ok.filter(same)), ...shuffle(ok.filter((y) => !same(y)))]) {
    if (out.size === n) break;
    if (!out.has(low(first(x)))) out.set(low(first(x)), x);
  }
  return [...out.values()];
}
export function askWord(course, w, mode, labels) {
  const base = { key: 'w:' + w.id, hit: { w: w.w, tr: w.tr, lvl: w.lvl }, lvl: w.lvl, ex: w.ex[0] || null, say: w.w };
  if (mode === 'gap') {
    // в примерах латышских слов [скобок] нет — ищем само слово; пропуск — только если оно стоит в начальной форме
    const e = w.ex.map((x) => (x.en.includes('[') ? x : { ...x, en: x.en.replace(new RegExp('(^|[^\\p{L}])(' + w.w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')(?![\\p{L}])', 'iu'), '$1[$2]') }))
      .find((x) => (x.en.match(/\[/g) || []).length === 1 && low(marked(x.en)) === low(w.w)); if (!e) return null;
    const up = /^\s*\[/.test(e.en) ? (s) => s.charAt(0).toUpperCase() + s.slice(1) : (s) => s, xs = others(course, w);
    return { ...base, mode, label: labels.gap, sentence: e.en.replace(/\[[^\]]+\]/, '___'), sub: L(e), right: up(w.w), opts: shuffle([w.w, ...xs.map((x) => x.w)].map(up)), ex: e, say: plain(e.en), own: owners(xs, (x) => up(x.w)) };
  }
  if (mode === 'listen') {   // на слух — слова, похожие по буквам
    const like = (x) => (x.w[0].toLowerCase() === w.w[0].toLowerCase() ? 0 : 2) + Math.abs(x.w.length - w.w.length);
    const xs = course.words.filter((x) => low(x.w) !== low(w.w) && Math.abs(lvi(x) - lvi(w)) <= 1).map((x) => [like(x) + Math.random(), x]).sort((a, b) => a[0] - b[0]).slice(0, 3).map((x) => x[1]);
    return { ...base, mode, label: labels.listen, word: '', sub: labels.listenQ, right: w.w, opts: shuffle(uniq([w.w, ...xs.map((x) => x.w)])), auto: true, own: owners(xs, (x) => x.w) };
  }
  const xs = others(course, w); if (xs.length < 3) return null;
  if (mode === 't2w') return { ...base, mode, label: labels.t2w, word: first(w), sub: '', right: w.w, opts: shuffle([w.w, ...xs.map((x) => x.w)]), quiet: true, own: owners(xs, (x) => x.w) };
  return { ...base, mode: 'w2t', label: labels.w2t, word: w.w, sub: '', right: first(w), opts: shuffle([first(w), ...xs.map(first)]), own: owners(xs, first) };
}
const owners = (xs, f) => Object.fromEntries(xs.map((x) => [low(f(x)), { w: x.w, tr: x.tr, lvl: x.lvl }]));   // вариант → чьё это слово

export const learnedWords = (course) => { const p = progress(course.id); return course.words.filter((w) => isLearned(p.cards[w.id])); };
// Раунд по выученным: сначала те, что давно не проверяли; задания — от узнавания к слуху
const ORDER = ['w2t', 'w2t', 'w2t', 't2w', 't2w', 't2w', 'gap', 'gap', 'gap', 'listen'];
export function wordRound(course, labels, only, sound) {
  const p = progress(course.id);
  const ws = only || shuffle(learnedWords(course)).sort((a, b) => (p.tested[a.id] || 0) - (p.tested[b.id] || 0)).slice(0, ROUND);
  const rest = shuffle(ws), qs = [];
  for (const m of ORDER.slice(0, ws.length)) {
    const kind = m === 'listen' && !sound ? 't2w' : m;
    let k = kind === 'gap' ? rest.findIndex((w) => askWord(course, w, 'gap', labels)) : 0; if (k < 0) k = 0;
    const [w] = rest.splice(k, 1), q = askWord(course, w, kind, labels) || askWord(course, w, 't2w', labels) || askWord(course, w, 'w2t', labels);
    if (q) qs.push(q);
  }
  return qs;
}

// ── «Мои ошибки»: ключ 'w:<слово>' или '<подборка>/<экран>' → сколько раз подряд уже отвечено верно ──
export function noteAnswer(course, key, ok) {
  if (!key) return;
  update(() => {
    const p = progress(course.id);
    if (key.startsWith('w:') || key.startsWith('irregular/')) p.tested[key.replace(/^w:/, '')] = Date.now();
    if (!ok) p.mistakes[key] = 0;
    else if (key in p.mistakes && ++p.mistakes[key] >= FIXED) delete p.mistakes[key];
  });
}
// Ошибки, которые ещё можно спросить: слово или экран могли убрать из курса
export function mistakesOf(course) {
  return Object.keys(progress(course.id).mistakes).map((key) => {
    if (key.startsWith('w:')) { const w = course.byId.get(key.slice(2)); return w && { key, w }; }
    const i = key.indexOf('/'), g = course.groupList.find((x) => x.id === key.slice(0, i)), it = g && g.items.find((x) => x.id === key.slice(i + 1));
    return it && { key, g, it };
  }).filter(Boolean);
}

// ── Объяснение: что значит слово и когда его говорят ──
// В пояснениях подборок каждое слово — блок «expect — ожидать.», «Используем, когда…», «Например, …»: берём вторую строку
// (в английских пояснениях латышские слова стоят в [скобках] — здесь они без выделения)
function noteOf(note, word) {
  const lines = plain(L(note || {})).split('\n').map((x) => x.replace(/\u00a0/g, ' ').trim());
  const i = lines.findIndex((x) => low(x).startsWith(low(word) + ' — ')); if (i < 0) return '';
  const next = lines[i + 1] || '';
  return /^(Используем|Використовуємо|Говорим|Говоримо|Кажемо|Used )/.test(next) ? next : lines[i].slice(word.length + 3);
}
export function explain(course, q, pick) {
  if (!pick || q.mode === 'pairs') return [];
  if (q.grammar) return q.why ? [{ w: q.answer || q.right, text: plain(L(q.why)) }] : [];
  const items = q.g ? [q.it, ...q.g.items].filter(Boolean) : [];
  const about = (word) => {
    if (!word) return null;
    for (const it of items) { const n = noteOf(it.note, word); if (n) return { w: word, text: n }; }
    for (const it of items) for (const x of [it, ...it.targets]) if (low(x.w) === low(word) && L(x.tr || {})) return { w: x.w, text: L(x.tr) };
    const d = course.byText.get(low(word)); return d ? { w: d.w, text: L(d.tr) } : null;
  };
  const mine = q.hit ? about(q.hit.w) || { w: q.hit.w, text: L(q.hit.tr || {}) } : about(q.right);
  const own = q.own && q.own[low(pick)], other = low(pick) === low(q.right) ? null : own ? { w: own.w, text: L(own.tr) } : about(q.full ? q.full(pick) : pick);
  return [mine, other].filter((x, i, a) => x && x.text && (i === 0 || !a[0] || low(a[0].w) !== low(x.w)));
}
