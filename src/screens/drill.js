// Тест (решение дизайнера, 30.11.2026; новый вид — 25.12.2026, Figma 3.28–3.32).
// 3.28 старт: «Выученные слова» и «Мои ошибки», ниже подборки по темам (для грамматики — 3.24, темы по уровням) → раунд из 10 заданий.
// Задания собираются из таблиц подборок (слова, переводы, примеры, пояснения), отдельно ничего писать не нужно:
//   выбор слова (related / meaning), пропуск (gap / particle / verb), пары (pairs), на слух (listen).
// Вариантов всегда четыре: своих не хватает — берём похожие по части речи из этой же подборки, кроме тех, что тоже подошли бы.
// Ответ проверяется сразу: слово встаёт в пропуск, снизу выезжает лист — верно или нет, «Чем отличаются», «Далее».
// Ошибка попадает в «Мои ошибки» (core/quiz.js). Лучший и прошлый результат — progress().best и .last.
// «3 форми дієслів» — вставить две формы (3.33, 3.34) или форму в предложение; задания собирает core/verbs.js.
import { html, useState, useRef, useEffect, useLayoutEffect } from '../../lib/preact-htm.js';
import { L, t, pn } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { getState, update, progress } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Button, IconButton, SpeakButton, SettingsRow, ConfirmSheet, LevelTag, BigWord, Icon, cx } from '../ui/kit.js';
import { memo } from '../core/memo.js';
import { ROUND, shuffle, low, uniq, plain, marked, near, linked, byLevel, learnedWords, wordRound, askWord, noteAnswer, mistakesOf, explain } from '../core/quiz.js';
import { formOf, askVerb, verbRound, explainVerb } from '../core/verbs.js';
import { Ring } from '../groups/done.js';

const T = {
  title: { uk: 'Тест', ru: 'Тест', en: 'Test' },   // раньше «Тренажер», «Перевір себе»; кнопка — «Пройти тест» (24.12.2026)
  learned: { uk: 'Вивчені слова', ru: 'Выученные слова', en: 'Known words' },
  learnedSub: { uk: '{n} із {t}', ru: '{n} из {t}', en: '{n} of {t}' },
  learnedFew: { uk: 'Від 4 слів', ru: 'От 4 слов', en: 'From 4 words' },
  learnedNone: { uk: 'Познач «Уже знаю» хоча б 4 слова — тоді їх можна буде перевірити', ru: 'Отметь «Уже знаю» хотя бы 4 слова — тогда их можно будет проверить', en: 'Mark at least 4 words “I know it” to test them' },
  errors: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' },
  errorsNone: { uk: 'Помилок немає', ru: 'Ошибок нет', en: 'No mistakes' },
  almost: { uk: 'Майже', ru: 'Почти', en: 'Not quite' },
  rightIs: { uk: 'Правильно — {w}', ru: 'Верно — {w}', en: 'Correct: {w}' },
  differ: { uk: 'ЧИМ ВІДРІЗНЯЮТЬСЯ', ru: 'ЧЕМ ОТЛИЧАЮТСЯ', en: 'HOW THEY DIFFER' },
  means: { uk: 'ЩО ОЗНАЧАЄ', ru: 'ЧТО ЗНАЧИТ', en: 'WHAT IT MEANS' },
  when: { uk: 'КОЛИ ВЖИВАЄМО', ru: 'КОГДА ИСПОЛЬЗУЕМ', en: 'WHEN WE USE IT' },
  forms: { uk: 'ВСТАВ ДВІ ФОРМИ', ru: 'ВСТАВЬ ДВЕ ФОРМЫ', en: 'FILL IN TWO FORMS' },
  remember: { uk: 'ЯК ЗАПАМ’ЯТАТИ', ru: 'КАК ЗАПОМНИТЬ', en: 'HOW TO REMEMBER' },
  undo: { uk: 'Прибрати {w}', ru: 'Убрать {w}', en: 'Remove {w}' },
  last: { uk: 'Минулого разу — {n} з {t}', ru: 'В прошлый раз — {n} из {t}', en: 'Last time: {n} of {t}' },
  review: { uk: 'ВАРТО ПОВТОРИТИ', ru: 'СТОИТ ПОВТОРИТЬ', en: 'WORTH REVIEWING' },
  how: { uk: 'ЯК СКАЗАТИ?', ru: 'КАК СКАЗАТЬ?', en: 'HOW DO YOU SAY IT?' },
  leave: { uk: 'Вийти з тесту?', ru: 'Выйти из теста?', en: 'Leave the test?' },
  leaveText: { uk: 'Помилки збережено, а результат цього раунду — ні.', ru: 'Ошибки сохранены, а результат этого раунда — нет.', en: 'Your mistakes are saved, but the result of this round is not.' },
  best: { uk: 'Найкраще: {n} / {t}', ru: 'Лучшее: {n} / {t}', en: 'Best: {n} / {t}' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
  next: { uk: 'Далі', ru: 'Далее', en: 'Next' },
  right: { uk: 'Правильно', ru: 'Правильно', en: 'Correct' },
  again: { uk: 'Ще раз', ru: 'Ещё раз', en: 'Try again' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки', en: 'Repeat mistakes' },
  finish: { uk: 'Закінчити', ru: 'Закончить', en: 'Finish' },
  of: { uk: 'з {t} правильно', ru: 'из {t} правильно', en: 'of {t} correct' },
  great: { uk: 'Чудово!', ru: 'Отлично!', en: 'Excellent!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!', en: 'Good result!' },
  more: { uk: 'Спробуй ще раз', ru: 'Попробуй ещё раз', en: 'Try once more' },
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
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const PARTICLES = ['up', 'down', 'in', 'out', 'on', 'off', 'away', 'back', 'over', 'for', 'at', 'to', 'of', 'with', 'about', 'from', 'by'];

const pad = (right, own, pool, n = 4) => shuffle(uniq([right, ...shuffle(uniq(own.filter((x) => low(x) !== low(right)))).slice(0, n - 1),
  ...shuffle(uniq(pool.filter((x) => low(x) !== low(right) && !own.some((o) => low(o) === low(x)))))]).slice(0, n));
const SAME = new Set(['linkers']);
// тоже говорят, хотя в подборке этого нет: take a rest, have a shower
const ALSO = { 'a rest': ['take', 'have'], 'a break': ['take', 'have'], 'a shower': ['take', 'have'], 'a bath': ['take', 'have'], 'a look': ['take', 'have'], 'a nap': ['take', 'have'], 'a party': ['have', 'throw', 'make'], 'a seat': ['take', 'have'], 'a walk': ['take', 'have', 'go'], home: ['get', 'go', 'come'] };
const exOf = (it, slot) => it.ex.find((e) => e.slot === slot) || null;
const words = (it) => [it.w, ...it.targets.map((x) => x.w)].filter(Boolean);
const all = (it) => [{ w: it.w, tr: it.tr, lvl: it.lvl }, ...it.targets].filter((x) => x.w);
const posOf = (course, w) => (course.byText.get(low(w)) || {}).pos;

// Одно задание по экрану подборки; null — если из него такое не собрать
function build(mode, it, g, items, course) {
  const tg = it.targets.filter((x) => x.w), others = items.filter((x) => x !== it);
  const mk = (x, q) => ({ mode, it, g, key: `${g.id}/${it.id}`, hit: { w: x.w, tr: x.tr || it.tr, lvl: x.lvl || it.lvl }, lvl: x.lvl || it.lvl, ...q });
  // чужие слова, которые точно не подошли бы: не с этого экрана, не синонимы и с другим переводом
  const alien = (list, x) => list.filter((o) => o.w && !words(it).some((w) => low(w) === low(o.w)) && !linked(course, it.w).has(low(o.w)) && !linked(course, x.w).has(low(o.w)) && !near(o.tr, x.tr) && !near(o.tr, it.tr));
  // та же часть речи, что у ответа; мало таких в подборке — берём слова курса близкого уровня
  const like = (list, x, spare = false) => {
    const p = posOf(course, x.w) || posOf(course, it.w), same = list.filter((o) => p && posOf(course, o.w) === p);
    if (uniq(same.map((o) => o.w)).length >= 3) return same;
    return spare || !p ? list : [...same, ...alien(course.words.filter((o) => o.pos === p && o.lvl === (x.lvl || it.lvl || 'A2')), x)];
  };
  const own = (list, f = (o) => o.w) => Object.fromEntries(list.map((o) => [low(f(o)), { w: o.w, tr: o.tr, lvl: o.lvl }]));
  if (mode === 'related' || mode === 'plural') {
    if (!tg.length) return null;
    const k = Math.floor(Math.random() * tg.length), x = tg[k], right = x.w;
    const list = g.id === 'situations' ? alien(others, x) : like(alien(others.flatMap((o) => o.targets), x), x, g.id === 'british-american');
    const pool = mode === 'plural' ? [it.w + 's', it.w + 'es', right + 's', right.replace(/en$/, 'ens')].filter((o) => (!/ss$/.test(o) || /ss$/.test(it.w)) && !/^(persons|peoples)$/.test(o)) : list.map((o) => o.w);
    const opts = pad(right, [], pool);
    return opts.length >= 3 && mk(x, { label: L(DRILL[g.id].label), word: it.w, sub: L(it.tr), right, opts, ex: exOf(it, k), say: it.w, own: mode === 'plural' ? {} : own(list) });
  }
  if (mode === 'tmeaning') {   // связанное выражение → что оно значит (Обережні формулювання)
    if (!tg.length) return null;
    const k = Math.floor(Math.random() * tg.length), x = tg[k], right = L(x.tr), list = alien(others.flatMap((o) => o.targets), x).filter((o) => o.tr);
    return mk(x, { label: L(T.meaning), word: x.w, sub: '', right, opts: pad(right, [], list.map((o) => L(o.tr))), ex: exOf(it, k), say: x.w, own: own(list, (o) => L(o.tr)) });
  }
  if (mode === 'meaning') {
    const trOf = (o) => (g.meaning ? o.targets[0] && o.targets[0].tr : o.tr), right = L(trOf(it) || {});
    if (!right) return null;
    const mine = g.id === 'false-friends' ? tg : [];          // ловушка — значение «друга»
    const list = others.map((o) => ({ w: o.w, tr: trOf(o), lvl: o.lvl })).filter((o) => o.tr && !near(o.tr, trOf(it)));
    return mk({ w: it.w, tr: trOf(it), lvl: it.lvl }, { label: L(T.meaning), word: it.w, sub: it.literal ? L(it.literal).replace(/^[^\n«]*\n?/, '') : '', right,
      opts: pad(right, mine.map((o) => L(o.tr)), list.map((o) => L(o.tr))), ex: exOf(it, -1) || it.ex[0], say: it.w, own: own([...list, ...mine], (o) => L(o.tr)) });
  }
  if (mode === 'gap') {
    const mine = all(it).filter((o) => !/^-|-$/.test(o.w));   // «un-» — не вариант, только слова с ним
    const one = it.ex.filter((e) => (e.en.match(/\[/g) || []).length === 1);
    // латышский: в примере форма слова ([guļ] — gulēt), поэтому варианты — тоже формы из примеров этого и соседних экранов
    if (course.inflected) {
      const form = (o) => (e) => ({ e, x: e.slot >= 0 ? o.targets[e.slot] : e.slot === -1 ? { w: o.w, tr: o.tr, lvl: o.lvl } : null, form: low(marked(e.en)) });
      const here = one.map(form(it)).filter((o) => o.x && o.x.w); if (!here.length) return null;
      const c = here[Math.floor(Math.random() * here.length)], up = /^\s*\[/.test(c.e.en) ? cap : (w) => w;
      const far = others.flatMap((o) => o.ex.filter((e) => (e.en.match(/\[/g) || []).length === 1).map(form(o))).filter((o) => o.x && o.x.w && posOf(course, o.x.w) === posOf(course, c.x.w) && alien([o.x], c.x).length);
      return mk(c.x, { label: L(T.gap), sentence: c.e.en.replace(/\[[^\]]+\]/, '___'), sub: L(c.e), right: up(c.form), opts: pad(c.form, SAME.has(g.id) ? [] : here.map((o) => o.form), far.map((o) => o.form)).map(up), ex: c.e, say: plain(c.e.en),
        own: Object.fromEntries([...far, ...here].map((o) => [o.form, { w: o.x.w, tr: o.x.tr, lvl: o.x.lvl }])) });
    }
    const cands = one.filter((e) => mine.some((o) => low(o.w) === low(marked(e.en))));
    if (!cands.length || mine.length < 2) return null;
    const e = cands[Math.floor(Math.random() * cands.length)], x = mine.find((o) => low(o.w) === low(marked(e.en)));
    const list = like(alien(others.flatMap(all), x).filter((o) => !/^-|-$/.test(o.w)), x);
    const sibs = SAME.has(g.id) ? [] : mine;   // слова-связки одного экрана значат одно и то же — в варианты не берём
    const up = /^\s*\[/.test(e.en) ? cap : (w) => w;
    return mk(x, { label: L(T.gap), sentence: e.en.replace(/\[[^\]]+\]/, '___'), sub: L(e), right: up(x.w), opts: pad(x.w, sibs.map((o) => o.w), list.map((o) => o.w)).map(up), ex: e, say: plain(e.en), own: own(list) });
  }
  if (mode === 'particle') {
    const base = low(it.w), ok = tg.filter((o) => low(o.w).startsWith(base + ' '));
    if (!ok.length) return null;
    const x = ok[Math.floor(Math.random() * ok.length)], tail = (o) => o.w.slice(it.w.length + 1), right = tail(x);
    return mk(x, { label: L(T.gap), word: `${it.w} ___`, sub: L(x.tr), right, opts: pad(right, ok.filter((o) => !near(o.tr, x.tr)).map(tail), PARTICLES.filter((o) => !ok.some((y) => low(tail(y)) === o))), ex: exOf(it, tg.indexOf(x)), say: x.w, answer: x.w, full: (o) => `${it.w} ${o}` });
  }
  if (mode === 'verb') {
    const tw = tg.filter((o) => /\s/.test(o.w)), x = tw[Math.floor(Math.random() * tw.length)]; if (!x) return null;
    const right = x.w.split(' ')[0], rest = x.w.slice(right.length + 1);
    const pool = items.flatMap((o) => o.targets.map((z) => (z.w || '').split(' ')[0])).filter((v) => !(ALSO[rest] || []).includes(v) && !items.some((o) => o.targets.some((z) => low(z.w) === low(`${v} ${rest}`))));   // take a break и have a break — оба верны
    return mk(x, { label: L(T.gap), word: `___ ${rest}`, sub: L(x.tr), right, opts: pad(right, [], pool), ex: exOf(it, tg.indexOf(x)), say: x.w, answer: x.w });
  }
  if (mode === 'listen') {
    const mine = all(it); if (mine.length < 2) return null;
    const x = mine[Math.floor(Math.random() * mine.length)];
    return mk(x, { label: L(T.listen), word: '', sub: L(T.listenQ), right: x.w, opts: pad(x.w, mine.map((o) => o.w), others.flatMap(words)), ex: null, say: x.w, auto: true });
  }
  if (mode === 'pairs') {
    const pick = [];   // без повторов и близких значений: у каждого слова слева — одна верная пара
    for (const o of shuffle(items.filter((y) => y.targets.some((z) => z.w)))) {
      if (pick.length === 4) break;
      const z = o.targets.find((y) => y.w);
      if (pick.every((a) => ![o.w, z.w].some((w) => linked(course, a.o.w).has(low(w)) || linked(course, a.z.w).has(low(w))) && !near(a.o.tr, o.tr) && !near(a.z.tr, z.tr))) pick.push({ o, z });
    }
    if (pick.length < 3) return null;
    const pairs = pick.map(({ o, z }) => [o.w, z.w]);
    return { mode, g, it: null, items: pick.map(({ o }) => o), label: L(T.pairs), sub: L(DRILL[g.id].pairHint), pairs, left: shuffle(pairs.map((p) => p[0])), rightCol: shuffle(pairs.map((p) => p[1])) };
  }
  return null;
}

export function makeRound(course, g) {
  if (g.type === 'irregular') return verbRound(course, g, LABELS());
  const cfg = DRILL[g.id], items = g.items.filter((x) => x.targets && x.targets.length);
  const src = shuffle(byLevel(course, items));
  const qs = []; let pairsUsed = false; const seen = new Set();
  // экранов мало (make, do, take…) — второй и третий круг по тем же словам, без одинаковых заданий
  for (let pass = 0; pass < 3 && qs.length < ROUND; pass++) for (const it of src) {
    if (qs.length >= ROUND) break;
    for (const m of shuffle(cfg.modes)) {
      if (m === 'pairs' && pairsUsed) continue;
      const q = build(m, it, g, m === 'pairs' ? src : items, course);
      const key = q && [q.mode, q.word, q.sentence, q.right].join('|');
      if (q && !seen.has(key)) { seen.add(key); if (m === 'pairs') pairsUsed = true; qs.push(q); break; }
    }
  }
  const hard = { pairs: 1, listen: 2 };   // от узнавания — к парам и заданиям на слух
  return qs.sort((a, b) => (hard[a.mode] || 0) - (hard[b.mode] || 0));
}

// «Мои ошибки»: слова курса и экраны подборок вперемешку
const LABELS = () => ({ forms: L(T.forms), gap: L(T.gap), listen: L(T.listen), listenQ: L(T.listenQ), t2w: L(T.how), w2t: L(T.meaning) });
function mistakeRound(course) {
  return shuffle(mistakesOf(course)).slice(0, ROUND).map((m) => {
    if (m.w) return askWord(course, m.w, shuffle(['w2t', 't2w', 'gap'])[0], LABELS()) || askWord(course, m.w, 'w2t', LABELS());
    if (m.g.type === 'irregular') return askVerb(m.g, m.it, shuffle(['forms', 'gap'])[0], LABELS());
    const items = m.g.items.filter((x) => x.targets && x.targets.length);
    for (const mode of shuffle((DRILL[m.g.id] || { modes: [] }).modes.filter((x) => x !== 'pairs' && x !== 'listen'))) { const q = build(mode, m.it, m.g, items, course); if (q) return q; }
    return null;
  }).filter(Boolean);
}

// ── Тренажёр граматики (решение дизайнера, 30.11.2026; макеты 3.24–3.26) ──
// «Тренажер» в «Граматиці» → 3.24 выбор темы (блоки «Рівень A1» … как в «Граматиці») → раунд из 10 заданий по правилам темы.
// Всё собирается из таблиц правил: примеры с [формой], «Як утворюється», «Коли вживаємо», «Слова-підказки», «Не плутай з».
//   «Встав пропущене» (3.25) — пример, [форма] заменена на ___, под ним перевод; варианты — та же форма с заменой
//     служебного слова (is → are, has → have, a → the, in → on…) или другой формой глагола (eaten → ate, works → working);
//     пропуск, к которому не набралось хотя бы двух таких вариантов, не задаём;
//   «Яке це правило?» (3.26) — пример целиком, варианты — правила темы (и «Не плутай з»), списком;
//   «Слово-підказка» — слово из «Слова-підказки» (только у одного правила темы), варианты — правила.
// После ответа — название правила, пример и перевод (или формула и «Коли вживаємо»). Лучший результат — best['g:<тема>'].
const SWAP = [['am', 'is', 'are'], ['was', 'were'], ['has', 'have', 'had'], ['do', 'does', 'did'], ['will', 'would'], ['can', 'could'],
  ['must', 'should'], ['may', 'might'], ['a', 'an', 'the'], ['in', 'on', 'at'], ['much', 'many'], ['some', 'any'], ['few', 'little'],
  ['who', 'which', 'whose', 'where'], ['this', 'these'], ['more', 'most'], ['than', 'as'], ['both', 'either', 'neither'], ['all', 'every', 'whole'],
  ['too', 'enough'], ['me', 'my', 'mine'], ['him', 'his'], ['them', 'their'], ['us', 'our'], ["isn't", "aren't"], ["doesn't", "don't"],
  ["hasn't", "haven't"], ["wasn't", "weren't"], ['been', 'being']];
// формы глагола: неправильные — из «3 форми дієслів» (eaten → ate, eat), правильные — по окончанию (talking → talks, talked)
const irrOf = (course) => memo(course, 'forms', () => new Map(course.groupList.filter((g) => g.type === 'irregular').flatMap((g) => g.items || [])
  .flatMap((v) => { const fs = uniq([v.v1, ...v.v2.split('/'), ...v.v3.split('/')].map((x) => x.trim())); return fs.map((x) => [low(x), fs]); })));
const vocOf = (course) => memo(course, 'verbs', () => new Set(course.words.filter((w) => w.pos === 'verb').map((w) => low(w.w))));   // только глаголы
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
    for (const o of set) if (o !== low(w)) { const r = [...ws]; r[i] = /^[A-Z]/.test(w) ? cap(o) : o; out.push(r.join(' ')); } });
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

export function makeGrammarRound(course, tp) {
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
        const fix = (x) => (start ? cap(x) : x.charAt(0).toLowerCase() + x.slice(1));
        const own = shuffle(uniq(variants(right, course).map(fix).filter((x) => low(x) !== low(right)))).slice(0, 3);
        const opts = shuffle([right, ...own]);   // только «близкие» варианты: 3–4 штуки
        if (own.length >= 2 && opts.length >= 3) gaps.push({ mode: 'gap', grammar: true, label: L(T.gap), sentence, sub: L(e), right, opts, answer: r.name, why: firstLine(r.use), lvl: r.lvl, ex: e, say: plain(e.en) });
      }
      if (names.length >= 2) {
        const opts = shuffle(uniq([r.name, ...shuffle(names.filter((n) => n !== r.name)).slice(0, 3)]));
        whiches.push({ mode: 'which', grammar: true, list: true, label: L(T.which), sentence: plain(e.en), sub: L(e), right: r.name, opts, why: firstLine(r.use), lvl: r.lvl, ex: info(r), say: plain(e.en) });
      }
    }
    if (names.length >= 2) for (const mk of r.markers) {
      if (rules.some((x) => x !== r && x.markers.some((y) => low(y) === low(mk)))) continue;
      const opts = shuffle(uniq([r.name, ...shuffle(names.filter((n) => n !== r.name)).slice(0, 3)]));
      hints.push({ mode: 'marker', grammar: true, list: true, label: L(T.marker), word: mk, sub: L(T.markerQ), right: r.name, opts, why: firstLine(r.use), lvl: r.lvl, ex: info(r) });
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
  const best = progress(course.id).best;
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
export function DrillPick({ course, go, back, toast }) {
  const known = learnedWords(course).length, bad = mistakesOf(course).length;
  const best = progress(course.id).best;
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    <div class="tiles quiz-tiles">${[
      { id: 'learned', icon: 'check', tone: 'lavender', title: L(T.learned), sub: known < 4 ? L(T.learnedFew) : tx('learnedSub', { n: Math.min(ROUND, known), t: known }), off: known < 4 && L(T.learnedNone) },
      { id: 'mistakes', icon: 'refresh', tone: 'coral', title: L(T.errors), sub: bad ? pn(bad, 'words') : L(T.errorsNone), off: !bad && L(T.errorsNone) }]
    .map((x) => html`<button key=${x.id} class=${cx('tile', 'tile--' + x.tone, x.off && 'tile--off')} onClick=${() => (x.off ? toast(x.off) : go('drill', { set: x.id }))}>
      <span class="tile__icon"><${Icon} name=${x.icon} size=${20} /></span>
      <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${x.sub}</span></span></button>`)}</div>
    ${blocks.map(({ tp, items }) => html`<div class="t-overline overline">${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</div>
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} light
        sub=${best[g.id] != null ? tx('best', { n: best[g.id], t: ROUND }) : L(T.never)} onClick=${() => go('drill', { group: g.id })} />`)}</div>`)}
  </${Screen}>`;
}

// Деления вместо линии: верно — чёрное, ошибка — коралловое, впереди — пустое
const Marks = ({ marks, n }) => html`<div class="quiz-marks" role="img" aria-label=${`${marks.length} / ${n}`}>${Array.from({ length: n }, (_, i) => html`<i key=${i} class=${marks[i] == null ? '' : marks[i] ? 'ok' : 'err'}></i>`)}</div>`;
const Filled = ({ text, word }) => { const [a, b] = text.split('___'); return html`${a}<span class="quiz-fill">${word}</span>${b}`; };

// 3.30, 3.31 · Лист с ответом: выезжает снизу поверх пустого места, варианты не двигаются
function Answer({ ok, title, sub, rows, head, say, lang, onNext }) {
  const ref = useRef(null);
  useLayoutEffect(() => { const s = ref.current.closest('.screen'); s.style.setProperty('--quiz-sheet', ref.current.offsetHeight + 'px'); return () => s.style.removeProperty('--quiz-sheet'); }, []);
  return html`<div class="quiz-sheet" ref=${ref}>
    <div class="quiz-sheet__head" role="status"><span class=${cx('quiz-sheet__icon', ok ? 'quiz-sheet__icon--ok' : 'quiz-sheet__icon--err')}><${Icon} name=${ok ? 'check' : 'close'} size=${22} /></span>
      <div class="quiz-sheet__text"><div class="t-title-l">${title}</div>${sub && html`<div class="t-label-14 muted">${sub}</div>`}</div>
      ${say && html`<${SpeakButton} text=${say} lang=${lang} />`}</div>
    ${rows.length > 0 && html`<div class="quiz-why"><div class="t-overline muted">${head}</div>
      ${rows.map((x) => html`<div key=${x.w} class="quiz-why__row"><div class="t-label-16-strong">${x.w}</div><div class="t-label-14 muted">${x.text}</div></div>`)}</div>`}
    <${Button} label=${L(T.next)} onClick=${onNext} /></div>`;
}

// 3.29–3.32 · Раунд: подборка (route.group), тема грамматики (route.topic), «Выученные слова» и «Мои ошибки» (route.set)
export function Drill({ course, route, back, toast }) {
  const tp = route.topic && grammarTopics(course, null).find((x) => x.id === route.topic);
  const g = tp ? { id: 'g:' + tp.id, title: tp.title } : route.set ? { id: route.set } : course.groupList.find((x) => x.id === route.group);
  const lang = ttsLang(course);
  const R = useRef(null);
  const start = (only) => {
    const qs = only ? shuffle(only).map((q) => (q.opts ? { ...q, opts: shuffle(q.opts) } : q))
      : tp ? makeGrammarRound(course, tp) : route.set === 'learned' ? wordRound(course, LABELS(), null, tts.has(lang)) : route.set ? mistakeRound(course) : makeRound(course, g);
    R.current = { qs, marks: [], miss: [], prev: progress(course.id).last[g.id] };
  };
  if (!R.current && g) start();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);           // выбранный вариант
  const [slots, setSlots] = useState([]);           // 3 формы: выбранное по порядку
  const [pairSel, setPairSel] = useState(null);     // пары: выбранное слово слева
  const [pairDone, setPairDone] = useState([]);     // найденные пары (слова слева)
  const [pairBad, setPairBad] = useState(null);     // неверная пара — подсветить на миг
  const [pairErr, setPairErr] = useState(0);
  const [done, setDone] = useState(false);
  const [leave, setLeave] = useState(false);
  const { qs = [], marks = [], miss = [] } = R.current || {};
  const q = qs[i], n = qs.length;
  useEffect(() => { if (!g || n < (route.set ? 1 : 3)) { toast && toast(L(T.nothing)); back(); } }, []);
  useEffect(() => { if (q && q.auto) setTimeout(() => tts.speak(q.say, lang), 250); }, [i, done]);
  if (!g || !q && !done) return null;
  const forms = q && q.mode === 'forms';
  const answered = q && (q.mode === 'pairs' ? pairDone.length === q.pairs.length : forms ? slots.length === 2 : pick != null);
  const same = (a) => q.right.map((w, k) => low(a[k]) === low(w));   // 3 формы: какая из двух верна

  const result = (ok) => { marks.push(ok); if (!ok) miss.push(q); };
  const choose = (o) => {
    if (pick != null) return;
    const ok = low(o) === low(q.right);
    result(ok); noteAnswer(course, q.key, ok); setPick(o);
    if (getState().autoplay && q.mode !== 'listen' && (!q.grammar || q.say)) tts.speak(q.say, lang);
  };
  // выбранный вариант остаётся активным: следующая форма бывает такой же (had — had)
  const put = (o) => {
    if (answered) return;
    const s = [...slots, o]; setSlots(s); if (s.length < 2) return;
    const ok = same(s).every(Boolean);
    result(ok); noteAnswer(course, q.key, ok);
    if (getState().autoplay) tts.speak(q.say, lang);
  };
  const tapLeft = (w) => { if (!pairDone.includes(w)) setPairSel(w); };
  const tapRight = (w) => {
    if (!pairSel) return;
    const p = q.pairs.findIndex((x) => x[0] === pairSel), key = `${q.g.id}/${q.items[p].id}`;
    if (q.pairs[p][1] === w) {
      const nd = [...pairDone, pairSel]; setPairDone(nd); setPairSel(null);
      if (nd.length === q.pairs.length) result(pairErr === 0);
    } else { noteAnswer(course, key, false); setPairBad(w); setPairErr(pairErr + 1); setTimeout(() => setPairBad(null), 500); }
  };
  const clear = () => { setPick(null); setSlots([]); setPairSel(null); setPairDone([]); setPairErr(0); scrollTo(0, 0); };
  const next = () => {
    if (i + 1 >= n) {
      const r = marks.filter(Boolean).length;
      if (n >= ROUND / 2) update(() => { const p = progress(course.id); p.best[g.id] = Math.max(p.best[g.id] || 0, r); p.last[g.id] = { n: r, t: n }; });
      setDone(true); clear(); return;
    }
    setI(i + 1); clear();
  };
  const restart = (only) => { start(only); setI(0); setDone(false); clear(); };

  if (done) {   // 3.32 · Итог
    const r = marks.filter(Boolean).length, pct = r / n, prev = R.current.prev;
    const list = [...new Map(miss.flatMap((x) => (x.mode === 'pairs' ? x.pairs.map(([a, b], k) => ({ w: `${a} — ${b}`, tr: x.items[k].tr, lvl: x.items[k].lvl })) : x.hit ? [x.hit] : [{ w: x.answer || x.right, tr: x.why, lvl: x.lvl }])).map((x) => [x.w, x])).values()];
    return html`<${Screen} cls=${cx('screen--done', !list.length && 'screen--center')} tone="none" bottom=${html`<div class="done-actions">
        <${Button} label=${L(miss.length ? T.mistakes : T.again)} onClick=${() => restart(miss.length ? miss : null)} />
        <button class="link-btn t-title-m" onClick=${back}>${L(T.finish)}</button></div>`}>
      <div class="done quiz-done">
        <${Ring} value=${r} total=${n} caption=${tx('of', { t: n })} />
        <div class="done__head"><h1 class="t-heading-h1">${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.more)}</h1>
          ${prev && html`<p class="t-body-16 muted">${tx('last', prev)}</p>`}</div>
        ${list.length > 0 && html`<div class="quiz-review"><div class="t-overline muted">${L(T.review)}</div>
          <div class="card quiz-review__card">${list.map((x) => html`<div key=${x.w} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word"><span class="t-label-17">${x.w}</span><${LevelTag} lvl=${x.lvl} /></div>
            ${x.tr && html`<div class="t-label-14 muted">${L(x.tr)}</div>`}</div>${(x.say || !/ — /.test(x.w)) && !tp && html`<${SpeakButton} text=${x.say || x.w} lang=${lang} />`}</div>`)}</div></div>`}
      </div>
    </${Screen}>`;
  }

  const pairs = q.mode === 'pairs', ok = pairs ? pairErr === 0 : forms ? answered && same(slots).every(Boolean) : low(pick) === low(q.right);
  const st = (o) => (forms ? (!answered ? '' : q.right.some((w) => low(w) === low(o)) ? 'correct' : slots.includes(o) ? 'wrong' : 'dim') : pick == null ? '' : low(o) === low(q.right) ? 'correct' : o === pick ? 'wrong' : 'dim');
  const long = q.list || (q.opts || []).some((o) => o.length > 16);
  const why = answered && !ok && q.v ? explainVerb(course, q, forms ? slots : [pick]) : null;
  const rows = why ? why.rows : answered && !ok ? explain(course, q, pick) : [];
  const full = forms ? q.right.join(', ') : q.answer || q.right, tr = !q.grammar && q.hit && L(q.hit.tr || {});
  const text = q.sentence || q.word || '', gap = text.includes('___');
  const loud = ['listen', 'related', 'meaning', 'tmeaning', 'plural', 'w2t'].includes(q.mode);
  return html`<${Screen} cls=${cx('screen--drill screen--quiz screen--grey', answered && 'is-answered')} tone="sky">
    <div class="top-bar"><${IconButton} icon="close" onClick=${() => (marks.length ? setLeave(true) : back())} label=${t('common.close')} /><div class="top-bar__mid top-bar__mid--line"><${Marks} marks=${marks} n=${n} /></div></div>
    <div class=${cx('card quiz-card', pairs && 'quiz-card--low')}>
      <div class="quiz-card__top"><span class="t-overline muted">${q.label}</span><${LevelTag} lvl=${q.lvl} /></div>
      <div class="quiz-card__main"><div class="quiz-card__text">
        ${forms && html`<div class="vforms">${[0, 1, 2].map((k) => { const b = q.blanks.indexOf(k), w = formOf(q.v, k), my = slots[b];
          return html`<div key=${k} class="vforms__row t-word-m"><span class="verb-form__tag t-label-11">V${k + 1}</span>
            ${b < 0 ? w : answered ? html`${low(my) !== low(w) && html`<s class="muted">${my}</s>`}<span class="quiz-fill">${w}</span>`
              : my ? html`<button class="vforms__slot vforms__slot--on" onClick=${() => setSlots([])} aria-label=${tx('undo', { w: my })}>${my}</button>`
              : html`<span class=${cx('vforms__slot', b === slots.length && 'vforms__slot--next')}></span>`}</div>`; })}</div>`}
        ${text && (gap || q.sentence ? html`<div class=${cx('quiz-sentence', text.length > 60 ? 't-word-m' : 't-word-l')}>${gap && answered ? html`<${Filled} text=${text} word=${q.right} />` : text}</div>` : html`<${BigWord} key=${text} text=${text} />`)}
        ${q.sub && html`<div class="t-translation-m muted">${q.sub}</div>`}</div>
        ${loud && html`<${SpeakButton} text=${q.say} lang=${lang} />`}</div>
    </div>
    ${pairs ? html`<div class="drill-pairs">
        <div class="drill-pairs__col">${q.left.map((w) => html`<button key=${w} class=${cx('dopt', pairDone.includes(w) && 'dopt--dim', pairSel === w && 'dopt--sel')} onClick=${() => tapLeft(w)}>${w}</button>`)}</div>
        <div class="drill-pairs__col">${q.rightCol.map((w) => {
          const got = q.pairs.some((p) => p[1] === w && pairDone.includes(p[0]));
          return html`<button key=${w} class=${cx('dopt', got && 'dopt--dim', pairBad === w && 'dopt--wrong')} onClick=${() => !got && tapRight(w)}>${w}</button>`;
        })}</div></div>`
      : html`<div class=${cx('drill-opts', long && 'drill-opts--list')}>${q.opts.map((o) => html`<button key=${o} class=${cx('dopt', st(o) && 'dopt--' + st(o))} onClick=${() => (forms ? put(o) : choose(o))}>${o}</button>`)}</div>`}
    ${answered && html`<${Answer} key=${i} ok=${ok} title=${L(ok ? T.right : T.almost)} rows=${rows} head=${L(why ? (why.tip ? T.remember : T.when) : q.grammar ? T.when : rows.length > 1 ? T.differ : T.means)} say=${pairs || q.grammar && !q.say ? '' : q.say} lang=${lang} onNext=${next}
      sub=${pairs ? L(T.pairsOk) : ok ? (q.v ? q.hit.w : q.grammar ? q.answer || '' : tr && low(tr) !== low(full) ? `${q.hit.w} — ${tr}` : full) : tx('rightIs', { w: full === q.answer && q.grammar ? q.right : full })} />`}
    ${leave && html`<${ConfirmSheet} title=${L(T.leave)} text=${L(T.leaveText)} yes=${t('lesson.exit')} no=${t('lesson.stay')} onYes=${back} onNo=${() => setLeave(false)} />`}
  </${Screen}>`;
}
