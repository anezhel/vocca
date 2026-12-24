// Тренажёры добірок (решение дизайнера, 30.11.2026; макеты 3.18–3.23).
// «Тренажер» в «Добірках слів» → 3.18 выбор добірки (блоки по темам, как «Показувати до слова») → раунд из 10 заданий.
// Задания собираются из таблиц добірок (слова, переводы, примеры), отдельно ничего писать не нужно. Четыре вида:
//   А «Вибери слово» (related / meaning) — слово сверху, 4 варианта;
//   Б «Встав пропущене» (gap / particle / verb) — предложение или фраза с пропуском, 2–4 варианта;
//   В «З’єднай пари» (pairs) — 4 пары, два столбика;
//   Г «Послухай і вибери» (listen) — звучит слово, выбрать из похожих.
// Ответ проверяется сразу: верный вариант мятный, ошибка коралловая (как тренажёр глаголов 3.14), ниже — правильный ответ
// с примером и переводом, «Далі». Итог 3.23: число верных, «Ще раз», «Повторити помилки», «Закінчити»; лучший результат —
// в state.drillBest и в подписи на 3.18. «3 форми дієслів» — свой тренажёр 3.14.
import { html, useState, useRef, useEffect } from '../../lib/preact-htm.js';
import { L, t } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { getState, update } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Button, SpeakButton, SettingsRow, cx } from '../ui/kit.js';
import { Ring } from '../groups/done.js';

const T = {
  title: { uk: 'Тест', ru: 'Тест', en: 'Test' },   // раньше «Тренажер», «Перевір себе»; кнопка — «Пройти тест» (24.12.2026)
  best: { uk: 'Найкраще: {n} / {t}', ru: 'Лучшее: {n} / {t}', en: 'Best: {n} / {t}' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
  next: { uk: 'Далі', ru: 'Далее', en: 'Next' },
  right: { uk: 'Правильно', ru: 'Правильно', en: 'Correct' },
  wrong: { uk: 'Помилка', ru: 'Ошибка', en: 'Mistake' },
  again: { uk: 'Ще раз', ru: 'Ещё раз', en: 'Try again' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки', en: 'Repeat mistakes' },
  finish: { uk: 'Закінчити', ru: 'Закончить', en: 'Finish' },
  of: { uk: 'з {t} правильно', ru: 'из {t} правильно', en: 'of {t} correct' },
  great: { uk: 'Чудово!', ru: 'Отлично!', en: 'Excellent!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!', en: 'Good result!' },
  more: { uk: 'Варто повторити', ru: 'Стоит повторить', en: 'Worth reviewing' },
  sub: { uk: '{g} · найкраще {b} / {t}.', ru: '{g} · лучшее {b} / {t}.', en: '{g} · best {b} / {t}.' },
  subMiss: { uk: ' Повтори помилки, щоб закріпити.', ru: ' Повтори ошибки, чтобы закрепить.', en: ' Repeat the mistakes to remember them.' },
  gap: { uk: 'ВСТАВ ПРОПУЩЕНЕ', ru: 'ВСТАВЬ ПРОПУЩЕННОЕ', en: 'FILL IN THE GAP' },
  pairs: { uk: 'З’ЄДНАЙ ПАРИ', ru: 'СОЕДИНИ ПАРЫ', en: 'MATCH THE PAIRS' },
  listen: { uk: 'ПОСЛУХАЙ', ru: 'ПОСЛУШАЙ', en: 'LISTEN' },
  listenQ: { uk: 'Яке слово прозвучало?', ru: 'Какое слово прозвучало?', en: 'Which word did you hear?' },
  meaning: { uk: 'ЩО ЦЕ ОЗНАЧАЄ?', ru: 'ЧТО ЭТО ЗНАЧИТ?', en: 'WHAT DOES IT MEAN?' },
  pairsOk: { uk: 'Усі пари знайдено', ru: 'Все пары найдены', en: 'All pairs found' },
  which: { uk: 'ЯКЕ ЦЕ ПРАВИЛО?', ru: 'КАКОЕ ЭТО ПРАВИЛО?', en: 'WHICH RULE IS IT?' },
  marker: { uk: 'СЛОВО-ПІДКАЗКА', ru: 'СЛОВО-ПОДСКАЗКА', en: 'SIGNAL WORD' },
  markerQ: { uk: 'Для якого правила?', ru: 'Для какого правила?', en: 'Which rule is it for?' },
  nothing: { uk: 'У цій добірці поки замало слів для перевірки', ru: 'В этой подборке пока мало слов для проверки', en: 'Not enough words in this collection for a test yet' },
};
const tx = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', b), L(T[k]));

// Какие задания у какой добірки и подпись над словом (А) / подсказка к парам (В)
const DRILL = {
  synonyms: { modes: ['related', 'related', 'pairs'], label: { uk: 'СИНОНІМ ДО', ru: 'СИНОНИМ К', en: 'SYNONYM FOR' }, pairHint: { uk: 'Знайди синонім до кожного слова', ru: 'Найди синоним к каждому слову', en: 'Find a synonym for each word' } },
  antonyms: { modes: ['related', 'related', 'pairs'], label: { uk: 'ПРОТИЛЕЖНЕ ДО', ru: 'ПРОТИВОПОЛОЖНОЕ К', en: 'OPPOSITE OF' }, pairHint: { uk: 'Знайди протилежне до кожного слова', ru: 'Найди противоположное к каждому слову', en: 'Find the opposite of each word' } },
  'british-american': { modes: ['related', 'pairs'], label: { uk: 'У США КАЖУТЬ', ru: 'В США ГОВОРЯТ', en: 'IN THE US THEY SAY' }, pairHint: { uk: 'Знайди американське слово до британського', ru: 'Найди американское слово к британскому', en: 'Find the American word for each British one' } },
  plurals: { modes: ['plural'], label: { uk: 'МНОЖИНА', ru: 'МНОЖЕСТВЕННОЕ ЧИСЛО', en: 'PLURAL' } },
  situations: { modes: ['related'], label: { uk: 'ЯК СКАЗАТИ ВВІЧЛИВІШЕ?', ru: 'КАК СКАЗАТЬ ВЕЖЛИВЕЕ?', en: 'HOW TO SAY IT MORE POLITELY?' } },
  'false-friends': { modes: ['meaning'] },
  idioms: { modes: ['meaning'] },
  confusing: { modes: ['gap'] },
  similar: { modes: ['gap', 'listen'] },
  'word-family': { modes: ['gap'] },
  comparatives: { modes: ['gap'] },
  linkers: { modes: ['gap'] },
  pronouns: { modes: ['gap'] },
  phrasal: { modes: ['particle'] },
  prepositions: { modes: ['particle'] },
  'adj-prepositions': { modes: ['particle'] },
  collocations: { modes: ['verb'] },
  // нові добірки (01.12.2026)
  'strong-adjectives': { modes: ['related', 'related', 'pairs'], label: { uk: 'СИЛЬНІШЕ, НІЖ', ru: 'СИЛЬНЕЕ, ЧЕМ', en: 'STRONGER THAN' }, pairHint: { uk: 'Знайди сильніше слово до кожного', ru: 'Найди более сильное слово к каждому', en: 'Find a stronger word for each' } },
  formal: { modes: ['related', 'related', 'pairs'], label: { uk: 'ФОРМАЛЬНІШЕ', ru: 'ФОРМАЛЬНЕЕ', en: 'MORE FORMAL' }, pairHint: { uk: 'Знайди формальне слово до кожного', ru: 'Найди формальное слово к каждому', en: 'Find a formal word for each' } },
  'phrasal-nouns': { modes: ['related'], label: { uk: 'ІМЕННИК ВІД', ru: 'СУЩЕСТВИТЕЛЬНОЕ ОТ', en: 'NOUN FROM' } },
  'make-do': { modes: ['verb'] },
  intensifiers: { modes: ['verb'] },
  'noun-prepositions': { modes: ['particle'] },
  numbers: { modes: ['gap'] },
  affixes: { modes: ['gap'] },
  hedging: { modes: ['tmeaning'] },
  binomials: { modes: ['meaning'] },
};
export const drillable = (g) => g.type === 'irregular' || !!DRILL[g.id];
const ROUND = 10;
const PARTICLES = ['up', 'down', 'in', 'out', 'on', 'off', 'away', 'back', 'over', 'for', 'at', 'to', 'of', 'with', 'about', 'from', 'by'];

const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const low = (s) => (s || '').trim().toLowerCase();
const plain = (en) => (en || '').replace(/[[\]]/g, '');
const marked = (en) => [...(en || '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).join(' ');
const uniq = (a) => [...new Map(a.filter(Boolean).map((x) => [low(x), x])).values()];
const pad = (right, own, pool, n = 4) => shuffle(uniq([right, ...shuffle(uniq(own.filter((x) => low(x) !== low(right)))).slice(0, n - 1),
  ...shuffle(uniq(pool.filter((x) => low(x) !== low(right) && !own.some((o) => low(o) === low(x)))))]).slice(0, n));
const exOf = (it, slot) => it.ex.find((e) => e.slot === slot) || null;
const words = (it) => [it.w, ...it.targets.map((x) => x.w)].filter(Boolean);

// Одно задание по строке добірки; null — если из этой строки такое не собрать
function build(mode, it, g, items) {
  const tg = it.targets.filter((x) => x.w);
  const others = items.filter((x) => x !== it);
  if (mode === 'related' || mode === 'plural') {
    if (!tg.length) return null;
    const k = Math.floor(Math.random() * tg.length), right = tg[k].w;
    const pool = mode === 'plural' ? [it.w + 's', it.w + 'es', right + 's', right.replace(/en$/, 'ens')].filter((x) => !/ss$/.test(x) || /ss$/.test(it.w))
      : g.id === 'situations' ? others.map((x) => x.w) : others.flatMap((x) => x.targets.map((y) => y.w));
    const opts = pad(right, [], pool.filter((x) => !words(it).some((w) => low(w) === low(x))));
    return opts.length >= 2 && { mode, it, label: L(DRILL[g.id].label), word: it.w, sub: L(it.tr), right, opts, ex: exOf(it, k), say: it.w };
  }
  if (mode === 'tmeaning') {   // связанное выражение → что оно значит (Обережні формулювання)
    if (!tg.length) return null;
    const k = Math.floor(Math.random() * tg.length), x = tg[k], right = L(x.tr);
    const pool = items.flatMap((y) => y.targets.map((z) => L(z.tr))).filter((v) => v && v !== right);
    return { mode, it, label: L(T.meaning), word: x.w, sub: '', right, opts: pad(right, [], pool), ex: exOf(it, k), say: x.w, answer: x.w };
  }
  if (mode === 'meaning') {
    const right = g.meaning ? L(it.targets[0] && it.targets[0].tr) : L(it.tr);
    if (!right) return null;
    const own = g.id === 'false-friends' ? tg.map((x) => L(x.tr)) : [];          // ловушка — значение «друга»
    const pool = others.map((x) => (g.meaning ? L(x.targets[0] && x.targets[0].tr) : L(x.tr)));
    return { mode, it, label: L(T.meaning), word: it.w, sub: it.literal ? L(it.literal).replace(/^[^\n«]*\n?/, '') : '', right, opts: pad(right, own, pool), ex: exOf(it, -1) || it.ex[0], say: it.w };
  }
  if (mode === 'gap') {
    const ws = words(it).filter((w) => !/^-|-$/.test(w));   // «un-» — не вариант, только слова с ним
    const cands = it.ex.filter((e) => ws.some((w) => low(w) === low(marked(e.en))) && (e.en.match(/\[/g) || []).length === 1);
    if (!cands.length || ws.length < 2) return null;
    const e = cands[Math.floor(Math.random() * cands.length)], right = ws.find((w) => low(w) === low(marked(e.en)));
    const isStart = /^\s*\[/.test(e.en);
    const show = (w) => (isStart ? w.charAt(0).toUpperCase() + w.slice(1) : w);
    return { mode, it, label: L(T.gap), sentence: e.en.replace(/\[[^\]]+\]/, '___'), sub: '', right: show(right), opts: shuffle(uniq(ws.map(show))).slice(0, 4), ex: e, say: plain(e.en) };
  }
  if (mode === 'particle') {
    const base = low(it.w), ok = tg.filter((x) => low(x.w).startsWith(base + ' '));
    if (!ok.length) return null;
    const x = ok[Math.floor(Math.random() * ok.length)], right = x.w.slice(it.w.length + 1);
    const own = ok.map((y) => y.w.slice(it.w.length + 1));
    return { mode, it, label: L(T.gap), word: `${it.w} ___`, sub: L(x.tr), right, opts: pad(right, own, PARTICLES), ex: exOf(it, tg.indexOf(x)), say: x.w, answer: x.w };
  }
  if (mode === 'verb') {
    const tw = tg.filter((y) => /\s/.test(y.w)); const x = tw[Math.floor(Math.random() * tw.length)]; if (!x) return null;
    const right = x.w.split(' ')[0];
    const pool = items.flatMap((y) => y.targets.map((z) => (z.w || '').split(' ')[0]));
    return { mode, it, label: L(T.gap), word: `___ ${x.w.slice(right.length + 1)}`, sub: L(x.tr), right, opts: pad(right, [], pool), ex: exOf(it, tg.indexOf(x)), say: x.w, answer: x.w };
  }
  if (mode === 'listen') {
    const ws = words(it); if (ws.length < 2) return null;
    const right = ws[Math.floor(Math.random() * ws.length)];
    return { mode, it, label: L(T.listen), word: '', sub: L(T.listenQ), right, opts: pad(right, ws, others.flatMap(words), Math.max(3, Math.min(4, ws.length + 1))), ex: null, say: right, auto: true };
  }
  if (mode === 'pairs') {
    const pick = shuffle(items.filter((x) => x.targets.some((y) => y.w))).slice(0, 4);
    if (pick.length < 3) return null;
    const pairs = pick.map((x) => [x.w, x.targets.find((y) => y.w).w]);
    return { mode, it: null, label: L(T.pairs), sub: L(DRILL[g.id].pairHint), pairs, left: shuffle(pairs.map((p) => p[0])), rightCol: shuffle(pairs.map((p) => p[1])) };
  }
  return null;
}

export function makeRound(g, only) {
  const cfg = DRILL[g.id], items = g.items.filter((x) => x.targets && x.targets.length);
  const src = shuffle(only && only.length ? only : items);
  const qs = []; let pairsUsed = false; const seen = new Set();
  // экранов мало (make, do, take…) — второй и третий круг по тем же словам, без одинаковых заданий
  for (let pass = 0; pass < 3 && qs.length < ROUND; pass++) for (const it of src) {
    if (qs.length >= ROUND) break;
    for (const m of shuffle(cfg.modes)) {
      if (m === 'pairs' && (pairsUsed || only)) continue;
      const q = build(m, it, g, items);
      const key = q && [q.mode, q.word, q.sentence, q.right].join('|');
      if (q && !seen.has(key)) { seen.add(key); if (m === 'pairs') pairsUsed = true; qs.push(q); break; }
    }
  }
  return qs;
}

// ── Тренажёр граматики (решение дизайнера, 30.11.2026; макеты 3.24–3.26) ──
// «Тренажер» в «Граматиці» → 3.24 выбор темы (блоки «Рівень A1» … как в «Граматиці») → раунд из 10 заданий по правилам темы.
// Всё собирается из таблиц правил: примеры с [формой], «Як утворюється», «Коли вживаємо», «Слова-підказки», «Не плутай з».
//   «Встав пропущене» (3.25) — пример, [форма] заменена на ___, под ним перевод; варианты — та же форма с заменой
//     служебного слова (is → are, has → have, a → the, in → on…) или другой формой глагола (eaten → ate, works → working);
//     пропуск, к которому не набралось хотя бы двух таких вариантов, не задаём;
//   «Яке це правило?» (3.26) — пример целиком, варианты — правила темы (и «Не плутай з»), списком;
//   «Слово-підказка» — слово из «Слова-підказки» (только у одного правила темы), варианты — правила.
// После ответа — название правила, пример и перевод (или формула и «Коли вживаємо»). Лучший результат — drillBest['g:<тема>'].
const SWAP = [['am', 'is', 'are'], ['was', 'were'], ['has', 'have', 'had'], ['do', 'does', 'did'], ['will', 'would'], ['can', 'could'],
  ['must', 'should'], ['may', 'might'], ['a', 'an', 'the'], ['in', 'on', 'at'], ['much', 'many'], ['some', 'any'], ['few', 'little'],
  ['who', 'which', 'whose', 'where'], ['this', 'these'], ['more', 'most'], ['than', 'as'], ['both', 'either', 'neither'], ['all', 'every', 'whole'],
  ['too', 'enough'], ['me', 'my', 'mine'], ['him', 'his'], ['them', 'their'], ['us', 'our'], ["isn't", "aren't"], ["doesn't", "don't"],
  ["hasn't", "haven't"], ["wasn't", "weren't"], ['been', 'being']];
const capFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// формы глагола: неправильные — из «3 форми дієслів» (eaten → ate, eat), правильные — по окончанию (talking → talks, talked)
let IRR = null;
const irrOf = (course) => IRR || (IRR = new Map(course.groupList.filter((g) => g.type === 'irregular').flatMap((g) => g.items || [])
  .flatMap((v) => { const fs = uniq([v.v1, ...v.v2.split('/'), ...v.v3.split('/')].map((x) => x.trim())); return fs.map((x) => [low(x), fs]); })));
let VOC = null;
const vocOf = (course) => VOC || (VOC = new Set(course.words.filter((w) => w.pos === 'verb').map((w) => low(w.w))));   // только глаголы
const C = (ch) => ch && !'aeiou'.includes(ch);
const short = (b) => b.length <= 4 && C(b.at(-1)) && !'wxy'.includes(b.at(-1)) && !C(b.at(-2)) && C(b.at(-3));   // stop → stopping
const sForm = (b) => (/(s|sh|ch|x|z|o)$/.test(b) ? b + 'es' : /y$/.test(b) && C(b.at(-2)) ? b.slice(0, -1) + 'ies' : b + 's');
const edForm = (b) => (/e$/.test(b) ? b + 'd' : /y$/.test(b) && C(b.at(-2)) ? b.slice(0, -1) + 'ied' : short(b) ? b + b.at(-1) + 'ed' : b + 'ed');
const ingForm = (b) => (/ie$/.test(b) ? b.slice(0, -2) + 'ying' : /[^e]e$/.test(b) ? b.slice(0, -1) + 'ing' : short(b) ? b + b.at(-1) + 'ing' : b + 'ing');
// базовая форма — только если она есть в словаре курса (иначе live → liv)
const baseOf = (w, course) => {
  const voc = vocOf(course), c = [w];
  if (/ing$/.test(w)) { const s = w.slice(0, -3); c.push(s, s + 'e', s.slice(0, -1)); }
  if (/ed$/.test(w)) { const s = w.slice(0, -2); c.push(s, w.slice(0, -1), s.slice(0, -1), /i$/.test(s) ? s.slice(0, -1) + 'y' : ''); }
  if (/s$/.test(w)) { c.push(w.slice(0, -1), w.slice(0, -2), /ies$/.test(w) ? w.slice(0, -3) + 'y' : ''); }
  return c.find((x) => x && x.length > 1 && voc.has(x)) || null;
};
const verbForms = (w, course) => {
  const lw = low(w), irr = irrOf(course).get(lw);
  if (irr) return irr.filter((x) => low(x) !== lw);
  const b = baseOf(lw, course) || (irrOf(course).has(lw.replace(/(ing|e?s)$/, '')) ? lw.replace(/(ing|e?s)$/, '') : null); if (!b) return [];
  const ir = irrOf(course).get(b);                                   // doing → do, does, did, done
  return uniq([b, sForm(b), ...(ir ? ir.slice(1) : [edForm(b)]), ingForm(b)]).filter((x) => x !== lw);
};
const variants = (ans, course) => {
  const ws = ans.split(' '), out = [];
  const last = ws[ws.length - 1];
  if (!SWAP.some((x) => x.includes(low(last)))) for (const v of verbForms(last.replace(/[^A-Za-z]/g, ''), course)) out.push([...ws.slice(0, -1), v].join(' '));
  ws.forEach((w, i) => { const set = SWAP.find((x) => x.includes(low(w))); if (!set) return;
    for (const o of set) if (o !== low(w)) { const r = [...ws]; r[i] = /^[A-Z]/.test(w) ? capFirst(o) : o; out.push(r.join(' ')); } });
  if (ws.length > 1 && SWAP.some((x) => x.includes(low(ws[0]))) && low(ws[1]) !== 'not') out.push(ws.slice(1).join(' '));   // без вспомогательного: is going → going
  return out;
};
const firstLine = (x) => (x ? { uk: (x.uk || '').split('\n')[0], ru: (x.ru || '').split('\n')[0] } : {});
export const grammarTopics = (course, sec = 'grammar') => (course.topics || []).filter((tp) => (sec ? tp.section === sec : tp.section === 'grammar' || tp.section === 'tenses'));   // «Часи» — своя карточка (02.12.2026)
const rulesOf = (course, tp) => course.groupList.filter((g) => g.topic === tp.id && g.type === 'rule').flatMap((g) => g.items || []);
const lvlOf = (course, tp) => {
  const its = course.groupList.filter((g) => g.topic === tp.id).flatMap((g) => g.items || []);
  return LEVELS.find((l) => its.some((it) => it.lvl === l)) || LEVELS[0];
};

export function makeGrammarRound(course, tp, only) {
  if (only && only.length) return shuffle(only).map((q) => ({ ...q, opts: shuffle(q.opts) }));
  const rules = rulesOf(course, tp);
  const names = uniq([...rules.map((r) => r.name), ...rules.map((r) => r.vs).filter((v) => v && v.length < 40)]);
  const info = (r) => ({ en: r.forms[0] ? L(r.forms[0].tr) : '', ...firstLine(r.use) });   // подпись формы — на языке интерфейса (22.12.2026)
  const gaps = [], whiches = [], hints = [];
  for (const r of rules) {
    for (const e of r.ex) {
      const ms = [...e.en.matchAll(/\[([^\]]+)\]/g)];
      if (ms.length) {
        const m = ms[Math.floor(Math.random() * ms.length)], right = m[1];
        const sentence = plain(e.en.slice(0, m.index)) + '___' + plain(e.en.slice(m.index + m[0].length));
        const start = m.index === 0;
        const fix = (x) => (start ? capFirst(x) : x.charAt(0).toLowerCase() + x.slice(1));
        const own = shuffle(uniq(variants(right, course).map(fix).filter((x) => low(x) !== low(right)))).slice(0, 3);
        const opts = shuffle([right, ...own]);   // только «близкие» варианты: 3–4 штуки
        if (own.length >= 2 && opts.length >= 3) gaps.push({ mode: 'gap', grammar: true, label: L(T.gap), sentence, sub: L(e), right, opts, answer: r.name, ex: e, say: plain(e.en) });
      }
      if (names.length >= 2) {
        const opts = shuffle(uniq([r.name, ...shuffle(names.filter((n) => n !== r.name)).slice(0, 3)]));
        whiches.push({ mode: 'which', grammar: true, list: true, label: L(T.which), sentence: plain(e.en), sub: L(e), right: r.name, opts, ex: info(r), say: plain(e.en) });
      }
    }
    if (names.length >= 2) for (const mk of r.markers) {
      if (rules.some((x) => x !== r && x.markers.some((y) => low(y) === low(mk)))) continue;
      const opts = shuffle(uniq([r.name, ...shuffle(names.filter((n) => n !== r.name)).slice(0, 3)]));
      hints.push({ mode: 'marker', grammar: true, list: true, label: L(T.marker), word: mk, sub: L(T.markerQ), right: r.name, opts, ex: info(r) });
    }
  }
  // по очереди: пропуск, правило, пропуск, подсказка… — пока не наберётся 10
  const lists = [shuffle(gaps), shuffle(whiches), shuffle(hints)].filter((x) => x.length);
  const qs = []; let k = 0;
  while (qs.length < ROUND && lists.some((x) => x.length)) { const l = lists[k++ % lists.length]; if (l.length) qs.push(l.shift()); }
  return qs.map((q) => Object.assign(q, { it: q }));
}

// 3.24 · Выбор темы граматики: блоки «Рівень A1» … C1, строка — тема, лучший результат, шеврон
export function GrammarPick({ course, route = {}, go, back }) {
  const best = getState().drillBest || {};
  const sec = route.section === 'tenses' ? 'tenses' : 'grammar';   // из «Часів» — только Present / Past / Future Tense, без уровней
  const tps = grammarTopics(course, sec);
  const open = (tp) => {
    const rel = course.groupList.find((g) => g.topic === tp.id && g.type !== 'rule' && DRILL[g.id]);   // «Pronouns» — тренажёр добірки
    return rel ? go('drill', { group: rel.id }) : go('drill', { topic: tp.id });
  };
  const key = (tp) => { const rel = course.groupList.find((g) => g.topic === tp.id && g.type !== 'rule' && DRILL[g.id]); return rel ? rel.id : 'g:' + tp.id; };
  const blocks = sec === 'tenses' ? [{ l: null, items: tps }] : LEVELS.map((l) => ({ l, items: tps.filter((tp) => lvlOf(course, tp) === l) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    ${blocks.map(({ l, items }) => html`${l && html`<div class="t-overline overline">${t('today.level', { l })}</div>`}
      <div class="card settings-card">${items.map((tp) => html`<${SettingsRow} key=${tp.id} title=${L(tp.title)} light
        sub=${best[key(tp)] != null ? tx('best', { n: best[key(tp)], t: ROUND }) : L(T.never)} onClick=${() => open(tp)} />`)}</div>`)}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back }) {
  const best = getState().drillBest || {};
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  const open = (g) => (g.type === 'irregular' ? go('verbs', { group: g.id, train: true }) : go('drill', { group: g.id }));
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    ${blocks.map(({ tp, items }) => html`<div class="t-overline overline">${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</div>
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} light
        sub=${best[g.id] != null ? tx('best', { n: best[g.id], t: ROUND }) : L(T.never)} onClick=${() => open(g)} />`)}</div>`)}
  </${Screen}>`;
}

// 3.19–3.23 · Раунд тренажёра одной добірки
export function Drill({ course, route, back, toast }) {
  const tp = route.topic && grammarTopics(course, null).find((x) => x.id === route.topic);
  const g = tp ? { id: 'g:' + tp.id, title: tp.title } : course.groupList.find((x) => x.id === route.group);
  const lang = ttsLang(course);
  const R = useRef(null);
  const start = (only) => { R.current = { qs: tp ? makeGrammarRound(course, tp, only) : makeRound(g, only), right: 0, miss: [] }; };
  if (!R.current && g) start();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);           // выбранный вариант (А, Б, Г)
  const [pairSel, setPairSel] = useState(null);     // В: выбранное слово слева
  const [pairDone, setPairDone] = useState([]);     // В: найденные пары (слова слева)
  const [pairBad, setPairBad] = useState(null);     // В: неверная пара — подсветить на миг
  const [pairErr, setPairErr] = useState(0);
  const [done, setDone] = useState(false);
  const [, force] = useState(0);
  const qs = R.current ? R.current.qs : [];
  const q = qs[i];
  useEffect(() => { if (!g || qs.length < 3) { toast && toast(L(T.nothing)); back(); } }, []);
  useEffect(() => { if (q && q.auto) setTimeout(() => tts.speak(q.say, lang), 250); }, [i, done]);
  if (!g || !q && !done) return null;
  const n = qs.length;
  const answered = q && (q.mode === 'pairs' ? pairDone.length === q.pairs.length : pick != null);

  const choose = (o) => {
    if (pick != null) return;
    setPick(o);
    const ok = low(o) === low(q.right);
    if (ok) R.current.right++; else if (q.it) R.current.miss.push(q.it);
    if (getState().autoplay && q.mode !== 'listen' && (!q.grammar || q.say)) tts.speak(q.grammar ? q.say : q.answer || (q.mode === 'gap' ? q.say : q.right), lang);
  };
  const tapLeft = (w) => { if (!pairDone.includes(w)) setPairSel(w); };
  const tapRight = (w) => {
    if (!pairSel) return;
    const p = q.pairs.find((x) => x[0] === pairSel);
    if (p && p[1] === w) {
      const nd = [...pairDone, pairSel]; setPairDone(nd); setPairSel(null);
      if (nd.length === q.pairs.length && pairErr === 0) R.current.right++;
    } else { setPairBad(w); setPairErr(pairErr + 1); setTimeout(() => setPairBad(null), 500); }
  };
  const next = () => {
    if (i + 1 >= n) {
      const best = Math.max((getState().drillBest || {})[g.id] || 0, R.current.right);
      update((s) => { s.drillBest = { ...(s.drillBest || {}), [g.id]: best }; });
      setDone(true); scrollTo(0, 0); return;
    }
    setI(i + 1); setPick(null); setPairSel(null); setPairDone([]); setPairErr(0); scrollTo(0, 0);
  };
  const restart = (only) => { start(only); setI(0); setPick(null); setPairSel(null); setPairDone([]); setPairErr(0); setDone(false); force((x) => x + 1); scrollTo(0, 0); };

  if (done) {
    const r = R.current.right, best = (getState().drillBest || {})[g.id] || r;
    const miss = [...new Set(R.current.miss)];
    const pct = r / n;
    // 3.23 — как итог добірки 3.11: кольцо, заголовок, кнопки внизу
    return html`<${Screen} cls="screen--done screen--center" tone="none" bottom=${html`<div class="done-actions">
        <${Button} label=${L(T.again)} onClick=${() => restart()} />
        ${miss.length > 0 && html`<${Button} variant="secondary" label=${L(T.mistakes)} onClick=${() => restart(miss)} />`}
        <button class="link-btn t-title-m" onClick=${back}>${L(T.finish)}</button></div>`}>
      <div class="done">
        <${Ring} value=${r} total=${n} caption=${tx('of', { t: n })} />
        <div class="done__head"><h1 class="t-heading-h1">${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.more)}</h1>
          <p class="t-body-16 muted">${tx('sub', { g: L(g.title), b: best, t: n })}${miss.length ? L(T.subMiss) : ''}</p></div>
      </div>
    </${Screen}>`;
  }

  const ok = pick != null && low(pick) === low(q.right);
  const st = (o) => (pick == null ? '' : low(o) === low(q.right) ? 'correct' : o === pick ? 'wrong' : 'dim');
  const long = q.list || (q.opts || []).some((o) => o.length > 16);
  return html`<${Screen} cls="screen--drill screen--grey" tone="sky" bottom=${html`<${Button} label=${L(T.next)} onClick=${next} disabled=${!answered} />`}>
    <${TopBar} onClose=${back} total=${n} done=${i + (answered ? 1 : 0)} count=${`${i + 1} / ${n}`} />
    <div class="card drill-card">
      <div class="drill-card__head"><div class="drill-card__text">
        <span class="t-overline muted">${q.label}</span>
        ${q.sentence ? html`<span class="t-word-l drill-sentence">${q.sentence}</span>` : q.word && html`<span class="t-word-xl">${q.word}</span>`}
        ${q.sub && html`<span class="t-translation-m muted">${q.sub}</span>`}</div>
        ${q.say && q.mode !== 'pairs' && (q.mode === 'listen' || q.mode === 'related' || q.mode === 'meaning' || q.mode === 'tmeaning' || q.mode === 'plural')
          && html`<${SpeakButton} text=${q.say} lang=${lang} />`}</div>
      ${answered && q.mode !== 'pairs' && html`<span class=${cx('pill', ok ? 'pill--lime' : 'pill--coral')}>${L(ok ? T.right : T.wrong)}</span>`}
    </div>
    ${answered && q.mode !== 'pairs' && html`<div class="card drill-result">
      <span class="t-label-16-strong">${q.answer || q.right}</span>
      ${q.ex && html`${q.ex.en && html`<p class="t-label-14">${plain(q.ex.en)}</p>`}${L(q.ex) && html`<p class="t-label-14 muted">${L(q.ex)}</p>`}`}</div>`}
    ${q.mode === 'pairs' ? html`<div class="drill-pairs">
        <div class="drill-pairs__col">${q.left.map((w) => html`<button key=${w} class=${cx('dopt', pairDone.includes(w) && 'dopt--dim', pairSel === w && 'dopt--sel')} onClick=${() => tapLeft(w)}>${w}</button>`)}</div>
        <div class="drill-pairs__col">${q.rightCol.map((w) => {
          const got = q.pairs.some((p) => p[1] === w && pairDone.includes(p[0]));
          return html`<button key=${w} class=${cx('dopt', got && 'dopt--dim', pairBad === w && 'dopt--wrong')} onClick=${() => !got && tapRight(w)}>${w}</button>`;
        })}</div></div>
        ${answered && html`<div class="card drill-result"><span class=${cx('pill', pairErr ? 'pill--coral' : 'pill--lime')}>${L(pairErr ? T.wrong : T.right)}</span>
          <span class="t-label-14 muted">${L(T.pairsOk)}</span></div>`}`
      : html`<div class=${cx('drill-opts', long && 'drill-opts--list')}>${q.opts.map((o) => html`<button key=${o} class=${cx('dopt', st(o) && 'dopt--' + st(o))} onClick=${() => choose(o)}>${o}</button>`)}</div>`}
  </${Screen}>`;
}
