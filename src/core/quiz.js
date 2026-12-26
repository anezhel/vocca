// Тест (24.12.2026, решение дизайнера): одно задание на всё — предложение с пропущенным словом. Экран — src/screens/drill.js.
// Предложения — примеры слов и подборок, в таблицах ответ стоит в [скобках]; у грамматики — своя таблица rule-test.tsv,
// у «3 форм глаголов» — примеры из irregular.tsv (verbs.js). Подборки — quiz-groups.js, варианты — gap.js,
// результаты и начатые тесты — test-state.js.
import { L } from '../i18n/index.js';
import { progress, update } from './store.js';
import { isLearned } from './srs.js';
import { LEVELS } from '../content/index.js';
import { ROUND, TEST, GAP, shuffle, low, plain, whole, alike, said, posOf, byLevel, spare, options } from './gap.js';
import { drillable, asks, self } from './quiz-groups.js';
import { askVerb, verbTest } from './verbs.js';

const FIXED = 2;   // столько верных ответов подряд — и слово уходит из «Моих ошибок»

// ── Слова курса ──
// Слово с несколькими значениями: «ломать; перерыв», take a [break]. Пример k — обычно на значение k, часть речи — по его переводу.
// Если соседние слова говорят другое, верим им: to [contact] us — глагол, had no [doubts] — существительное
const TO_VERB = /(^|\s)(to|will|can|could|may|might|must|should|would|don't|didn't|won't|can't|couldn't|let's|(?<!(are|were|do|did|have) )(i|we|you|they))\s$/i;
const TO_NOUN = /(^|\s)(an?|the|my|your|his|her|our|their|its|this|some|no|any|such)\s$/i, NOUN_THEN = /^([.,!?]|$|\s(of|in|on|at|for|that|was|were|is|had|has|will|would|which|to|and|about)\b)/i;
function sense(course, w, e, c) {
  const parts = (w.tr.ru || '').split(';'), uk = (w.tr.uk || '').split(';'); if (parts.length < 2 || course.inflected) return w;
  const all = parts.map((ru, i) => { const tr = { ru, uk: uk[i] }; return { ...w, tr, pos: posOf(course, { w: w.w, tr }) || w.pos }; }), x = all[w.ex.indexOf(e)] || all[0];
  const [before, after] = c.sentence.split(GAP), near = TO_VERB.test(before) ? 'verb' : TO_NOUN.test(before) && NOUN_THEN.test(after) ? 'noun' : '';
  return { ...x, pos: near && all.some((y) => y.pos === near) ? near : x.pos === 'verb' && w.pos === 'adj' && before ? w.pos : x.pos };   // Are you [afraid]: «бояться», но прилагательное
}
export function askWord(course, w, e = shuffle(w.ex.filter(whole))[0]) {
  if (!e) return null;
  const c = whole(e), x = sense(course, w, e, c);
  return { key: 'w:' + w.id, hit: { w: w.w, tr: w.tr, lvl: w.lvl }, lvl: w.lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), ...options(c, [], spare(course, x, c.right, (o) => !alike(course, o, w) && !said(o, e), c.sentence.split(GAP)[1])) };
}
// слова, для которых есть предложение с пропуском: у «vai nu … vai» его нет
export const learnedToAsk = (course) => learnedWords(course).filter((w) => w.ex.some(whole));
export const learnedWords = (course) => { const p = progress(course.id); return course.words.filter((w) => isLearned(p.cards[w.id])); };
// Раунд по выученным словам: сначала те, что давно не проверяли
function wordRound(course) {
  const p = progress(course.id), qs = [];
  for (const w of shuffle(learnedWords(course)).sort((a, b) => (p.tested[a.id] || 0) - (p.tested[b.id] || 0))) { if (qs.length === ROUND) break; const q = askWord(course, w); if (q) qs.push(q); }
  return shuffle(qs);
}

// Раунд: по одному заданию с каждого экрана или правила, потом второй круг. list(x) — задания экрана; собираем их по мере надобности,
// ради десяти заданий незачем готовить все 570 (25.12.2026)
function round(items, list, n = ROUND) {
  const qs = [], lists = new Map();
  for (let k = 0, more = true; more; k++) {
    more = false;
    for (const x of items) {
      if (qs.length === n) return shuffle(qs);
      if (!lists.has(x)) lists.set(x, list(x));
      const q = lists.get(x)[k]; if (q) { qs.push(q); more = true; }
    }
  }
  return shuffle(qs);
}
const groupRound = (course, g) => (g.type === 'irregular' ? verbTest(course, g)
  : inGrammar(course, g) ? rising(round(inTurn(course, g), (it) => asks(course, g, it), TEST)) : round(inTurn(course, g), (it) => asks(course, g, it)));
// Очередь экранов подборки (25.12.2026): сначала с ошибками, но не больше половины короткого теста, потом те, которые ещё не спрашивали, —
// карточки, которые уже посмотрели, за ними своих уровней, а когда они кончатся, следующих по сложности, — и в конце самые давние.
// Так линия подборки доходит до конца
function inTurn(course, g) {
  const { mistakes, tested, groups } = progress(course.id), key = (it) => `${g.id}/${it.id}`, items = shuffle(g.items.filter((it) => it.ex.length));
  const { seen } = groups[g.id] || { seen: {} }, bad = items.filter((it) => key(it) in mistakes).slice(0, ROUND / 2), rest = items.filter((it) => !tested[key(it)] && !bad.includes(it));
  const fresh = [...rest.filter((it) => seen[it.id]), ...byLevel(course, rest.filter((it) => !seen[it.id]))];
  return [...bad, ...fresh, ...items.filter((it) => !bad.includes(it) && !fresh.includes(it)).sort((a, b) => (tested[key(a)] || 0) - (tested[key(b)] || 0))];
}

// ── Грамматика: предложения и неверные варианты написаны заранее — rule-test.tsv ──
export const grammarTopics = (course, sec = 'grammar') => (course.topics || []).filter((tp) => (sec ? tp.section === sec : tp.section === 'grammar' || tp.section === 'tenses'));   // «Часи» — своя карточка (02.12.2026)
export function askRule(r, e) {
  const c = whole(e);
  return { grammar: true, id: `${r.name}|${e.en}`, answer: r.name, title: r.title, letters: r.letters, why: (r.more && r.more.lead) || r.use, lvl: e.lvl || r.lvl, ruleLvl: r.lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), opts: shuffle([c.right, ...e.fakes]) };
}
// Правила группы, по которым есть тест: строки таблицы или правила чтения алфавита (read с name в pack.js; title — название на языке интерфейса)
const rulesIn = (g) => (g.type === 'rule' ? g.items : (g.read || []).filter((r) => r.name).map((r) => ({ ...r, lvl: 'A1', letters: g.items })));
export function findRule(course, name) { for (const g of course.groupList) { const rule = rulesIn(g).find((r) => r.name === name); if (rule) return { g, rule }; } return null; }
const rulesOf = (course, tp) => course.groupList.filter((g) => g.topic === tp.id).flatMap(rulesIn);
export const testsOf = (course, tp) => rulesOf(course, tp).map((r) => ((course.tests && course.tests.get(r.name)) || []).map((e) => ({ r, e })));
// правил поровну, от простых предложений к сложным; предложения, где в прошлый раз была ошибка, попадают в тест первыми (25.12.2026)
function grammarRound(course, tp) {
  const wrong = progress(course.id).wrong['g:' + tp.id] || [], had = (x) => wrong.includes(`${x.r.name}|${x.e.en}`);
  return rising(round(shuffle(testsOf(course, tp)), (l) => shuffle(l).sort((a, b) => had(b) - had(a)).map(({ r, e }) => askRule(r, e)), tp.test || TEST));
}
const rising = (qs) => qs.sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl));
export const inGrammar = (course, g) => (course.topics || []).some((tp) => tp.id === g.topic && tp.section === 'grammar');   // «Местоимения» — подборка в «Грамматике»

// ── Раунд: выученное или ошибки блока, тема грамматики или подборка ──
export const makeRound = (course, { set, block, topic, group }) => (set === 'learned' ? learnedRound(course, block) : set ? mistakeRound(course, block) : topic ? grammarRound(course, topic) : groupRound(course, group));

// ── «Мои ошибки»: ключ 'w:<слово>' или '<подборка>/<экран>' → сколько раз подряд уже отвечено верно ──
export function noteAnswer(course, key, ok) {
  if (!key) return;
  update(() => {
    const p = progress(course.id);
    p.tested[key.replace(/^w:/, '')] = Date.now();
    if (!ok) p.mistakes[key] = 0;
    else if (key in p.mistakes && ++p.mistakes[key] >= FIXED) delete p.mistakes[key];
  });
}
// Ошибки, которые ещё можно спросить: слово, экран или предложение могли убрать из курса.
// Предложения грамматики (25.12.2026) — из progress().wrong: уходят после одного верного ответа (noteRule в test-state.js)
function allMistakes(course) {
  const { mistakes, wrong } = progress(course.id);
  const rules = grammarTopics(course, null).flatMap((tp) => { const ids = wrong['g:' + tp.id]; return ids ? testsOf(course, tp).flat().filter(({ r, e }) => ids.includes(`${r.name}|${e.en}`)).map((x) => ({ ...x, tp })) : []; });
  return [...rules, ...Object.keys(mistakes).map((key) => {
    if (key.startsWith('w:')) { const w = course.byId.get(key.slice(2)); return w && { key, w }; }
    const i = key.indexOf('/'), g = course.groupList.find((x) => x.id === key.slice(0, i)), it = g && drillable(g) && g.items.find((x) => x.id === key.slice(i + 1));
    return it && { key, g, it };
  }).filter(Boolean)];
}
// ── Блок на странице «Пройти тест» (26.12.2026): «Повторить выученное» и «Исправить ошибки» — свои в каждом ──
// block — тема подборок (verbs), уровень грамматики (A1), 'tenses' — «Таблица времён», 'words' — слова из «Учить слова»
export const lvlOf = (course, tp) => { const its = course.groupList.filter((g) => g.topic === tp.id).flatMap((g) => g.items || []); return LEVELS.find((l) => its.some((it) => it.lvl === l)) || LEVELS[0]; };
const topicsIn = (course, block) => (course.topics || []).filter((tp) => (block === 'tenses' ? tp.section === 'tenses' : LEVELS.includes(block) ? tp.section === 'grammar' && lvlOf(course, tp) === block : tp.id === block));
export function mistakesOf(course, block) {
  if (!block) return allMistakes(course);
  if (block === 'words') return allMistakes(course).filter((m) => m.w);
  const ids = new Set(topicsIn(course, block).map((tp) => tp.id));
  return allMistakes(course).filter((m) => (m.tp ? ids.has(m.tp.id) : m.g && ids.has(m.g.topic)));
}
// Выученное: слова — из «Учить слова»; в подборках — то, на что в тесте ответили верно; в грамматике — темы, тест которых пройден до конца
export function learnedOf(course, block) {
  if (block === 'words') return learnedToAsk(course).map((w) => ({ w }));
  const { last, tested, mistakes } = progress(course.id);
  return topicsIn(course, block).flatMap((tp) => (last['g:' + tp.id] ? [{ tp }] : course.groupList.filter((g) => g.topic === tp.id && drillable(g)).flatMap((g) => (tp.section === 'grammar'
    ? (last[g.id] ? [{ g }] : []) : g.items.filter((it) => tested[`${g.id}/${it.id}`] && !(`${g.id}/${it.id}` in mistakes)).map((it) => ({ g, it }))))));
}
function learnedRound(course, block) {
  if (block === 'words') return wordRound(course);
  const { tested, wrong } = progress(course.id), at = (x) => (x.it && tested[`${x.g.id}/${x.it.id}`]) || 0;   // сначала то, что давно не проверяли
  return round(shuffle(learnedOf(course, block)).sort((a, b) => at(a) - at(b)), ({ tp, g, it }) => (tp
    ? shuffle(testsOf(course, tp).flat().filter(({ r, e }) => !(wrong['g:' + tp.id] || []).includes(`${r.name}|${e.en}`))).slice(0, ROUND).map(({ r, e }) => ({ ...askRule(r, e), topic: tp }))
    : !it ? shuffle(g.items).slice(0, ROUND).map((y) => asks(course, g, y)[0]).filter(Boolean) : g.type === 'irregular' ? [askVerb(g, it)] : asks(course, g, it)));
}
const mistakeRound = (course, block) => round(shuffle(mistakesOf(course, block)), (m) => [m.tp ? { ...askRule(m.r, m.e), topic: m.tp } : m.w ? askWord(course, m.w) : m.g.type === 'irregular' ? askVerb(m.g, m.it) : asks(course, m.g, m.it)[0]]);

// ── Объяснение: что значит слово и когда его говорят ──
// В пояснениях подборок каждое слово — блок «expect — ожидать.», «Используем, когда…», «Например, …»: берём вторую строку
// (в английских пояснениях латышские слова стоят в [скобках] — здесь они без выделения)
function noteOf(note, w) {
  const lines = plain(L(note || {})).split('\n').map((x) => x.replace(/\u00a0/g, ' ').trim());
  const i = lines.findIndex((x) => low(x).startsWith(low(w) + ' — ')); if (i < 0) return '';
  const next = lines[i + 1] || '';
  return /^(Используем|Використовуємо|Говорим|Говоримо|Кажемо|Used )/.test(next) ? next : lines[i].slice(w.length + 3);
}
export function explain(course, q, choice) {
  if (q.letters) {   // алфавит: буквы, которые стоят на одном месте в верном слове и в выбранном (māja — maja: Ā и A)
    const k = [...q.right].findIndex((c, i) => low(c) !== low(choice[i]));
    return [q.right[k], choice[k]].map((c) => q.letters.find((x) => low(x.id) === low(c))).map((x) => ({ w: x.id, text: `${L(x.name)}. ${L(x.sound)}.` }));
  }
  if (q.grammar) return [{ w: q.answer, text: plain(L(q.why)).split('\n')[0] }];
  const items = q.g ? [q.it, ...q.g.items] : [];
  const about = (w, tr) => {
    for (const it of items) { const n = noteOf(it.note, w); if (n) return { w, text: n }; }
    for (const it of items) for (const x of [self(it), ...it.targets]) if (low(x.w) === low(w) && L(x.tr || {})) return { w: x.w, text: L(x.tr) };
    const d = course.byText.get(low(w)); return { w: d ? d.w : w, text: d ? L(d.tr) : L(tr || {}) };
  };
  const o = q.owner[low(choice)], mine = about(q.hit.w, q.hit.tr), other = o ? about(o.w, o.tr) : about(q.full ? q.full(choice) : choice);
  return [mine, other].filter((x, i) => x.text && (!i || low(x.w) !== low(mine.w)));
}
