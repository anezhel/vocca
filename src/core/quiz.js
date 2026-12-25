// Тест (24.12.2026, решение дизайнера): одно задание на всё — предложение с пропущенным словом. Экран — src/screens/drill.js.
// Предложения — примеры слов и подборок, в таблицах ответ стоит в [скобках]; у грамматики — своя таблица rule-test.tsv,
// у «3 форм глаголов» — примеры из irregular.tsv (verbs.js). Как подбираются варианты — gap.js.
import { L } from '../i18n/index.js';
import { progress, update } from './store.js';
import { isLearned } from './srs.js';
import { kindOf, inflect } from './forms.js';
import { memo } from './memo.js';
import { LEVELS } from '../content/index.js';
import { ROUND, TEST, shuffle, low, uniq, plain, marks, cut, whole, near, alike, byLevel, posOf, asKind, verbal, spare, options } from './gap.js';
import { askVerb, verbTest, verbById, VERB_TEST } from './verbs.js';

const FIXED = 2;   // столько верных ответов подряд — и слово уходит из «Моих ошибок»
const forms = (list) => list.map((form) => ({ form }));

// ── Слова курса ──
function askWord(course, w) {
  const e = shuffle(w.ex.filter(whole))[0]; if (!e) return null;
  const c = whole(e);
  return { key: 'w:' + w.id, hit: { w: w.w, tr: w.tr, lvl: w.lvl }, lvl: w.lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), ...options(c, [], spare(course, w, c.right, (o) => !alike(course, o, w))) };
}
export const learnedWords = (course) => { const p = progress(course.id); return course.words.filter((w) => isLearned(p.cards[w.id])); };
// Раунд по выученным: сначала те, что давно не проверяли
function wordRound(course) {
  const p = progress(course.id), qs = [];
  for (const w of shuffle(learnedWords(course)).sort((a, b) => (p.tested[a.id] || 0) - (p.tested[b.id] || 0))) { if (qs.length === ROUND) break; const q = askWord(course, w); if (q) qs.push(q); }
  return shuffle(qs);
}

// ── Подборки ──
// part — что пропускаем: tail — предлог или частицу (depend ___), head — глагол или усилитель (___ a decision),
//   prefix — латышскую приставку (___gājām); без part — всё выделенное.
// own — слова того же экрана тоже идут в варианты: big — small, quiet — quite. У синонимов нельзя: они подошли бы.
// any — варианты любой части речи и только из этой подборки: связки, фразы, идиомы
// Написанные заранее неверные варианты (колонки fakes1–fakes4 в таблице) важнее всего этого.
const GAPS = {
  synonyms: {}, 'strong-adjectives': {}, formal: {}, linkers: { any: true }, hedging: { any: true }, situations: { any: true }, idioms: { any: true }, binomials: { any: true },
  antonyms: { own: true }, confusing: { own: true }, similar: { own: true }, 'false-friends': { own: true }, 'word-family': { own: true }, affixes: { own: true }, diminutives: { own: true },
  comparatives: { own: true }, pronouns: { own: true }, numbers: { own: true }, 'phrasal-nouns': { own: true }, 'british-american': { own: true, any: true }, plurals: { own: true }, 'irregular-verbs': { own: true },
  phrasal: { part: 'tail' }, prepositions: { part: 'tail' }, 'adj-prepositions': { part: 'tail' }, 'noun-prepositions': { part: 'tail' }, 'verb-case': { part: 'tail' },
  collocations: { part: 'head' }, 'make-do': { part: 'head' }, intensifiers: { part: 'head' }, prefixes: { part: 'prefix' },
};
export const drillable = (g) => g.type === 'irregular' || !!GAPS[g.id];
const TAILS = { en: ['up', 'down', 'in', 'out', 'on', 'off', 'away', 'back', 'over', 'for', 'at', 'to', 'of', 'with', 'about', 'from', 'by'], lv: ['ar', 'par', 'uz', 'pie', 'no', 'pēc', 'pa'] };
const also = (course, k, w) => (((course.also || {})[k] || {})[low(w)] || '').split(' ');   // тоже верно, хотя в подборке этого нет: content/en/also.js
const word = (o) => o && o.w && !/^-|-$| … /.test(o.w);   // «un-» и «either … or» — не вариант
const self = (it) => ({ w: it.w, tr: it.tr || (it.targets.find((o) => !o.w) || {}).tr, lvl: it.lvl });   // у идиом перевод — в первой колонке без слова
const all = (it) => [self(it), ...it.targets].filter(word);
const at = (it, slot) => (slot === -1 ? self(it) : it.targets[slot]);

const PART = {
  tail(course, g, it, x, e) {
    const tail = (o) => (low(o.w).startsWith(low(it.w) + ' ') ? o.w.slice(it.w.length + 1) : ''), t = tail(x), m = marks(e.en).pop(), i = m ? m[1].length - t.length : -1;
    if (!t || i < 0 || low(m[1].slice(i)) !== low(t)) return null;
    // у предлогов (arrive in — arrive at) перевод одинаковый, верный решает предложение; фразовый глагол с тем же значением не берём
    const too = also(course, 'tail', x.w), ok = (o) => !too.includes(o), have = new Set(g.items.flatMap((o) => o.targets.map((z) => low(z.w))));
    const own = it.targets.filter((o) => o !== x && tail(o) && ok(tail(o)) && (g.id !== 'phrasal' || !near(o.tr, x.tr)));
    const c = cut(e.en, m.index + 1 + i, m.index + m[0].length, t);
    return { c, full: (o) => `${it.w} ${o}`, ...options(c, forms(own.map(tail)), forms(shuffle((TAILS[course.id] || TAILS.en).filter((o) => ok(o) && !have.has(`${low(it.w)} ${o}`))))) };
  },
  head(course, g, it, x, e) {
    const m = marks(e.en)[0], head = m[1].split(' ')[0], base = x.w.split(' ')[0], rest = low(x.w.slice(base.length + 1)); if (!rest) return null;
    const c = cut(e.en, m.index + 1, m.index + 1 + head.length, head), too = also(course, 'head', rest);
    if (e.fakes) return { c, ...options(c, forms(e.fakes)) };
    const ok = (v) => too.includes(v) || g.items.some((o) => o.targets.some((z) => low(z.w) === `${v} ${rest}`));   // take a break и have a break — оба верны
    if (course.inflected) return { c, ...options(c, [], spare(course, { w: base, pos: 'verb', lvl: x.lvl || it.lvl }, low(head), (o) => !ok(low(o.w)))) };
    const kind = kindOf(base, head), heads = uniq(g.items.flatMap((o) => o.targets.filter((z) => /\s/.test(z.w)).map((z) => z.w.split(' ')[0]))).filter((v) => low(v) !== low(base) && !ok(low(v)));
    return { c, ...options(c, [], forms([...shuffle(heads), 'put', 'keep'].map((v) => inflect(v, kind)))) };
  },
  prefix(course, g, it, x, e) {   // варианты — в таблице (fakes): приставка меняет значение, и часть из них тоже подошла бы
    const p = x.w.endsWith(it.w) ? x.w.slice(0, -it.w.length) : '', m = marks(e.en)[0]; if (!p || !e.fakes || !low(m[1]).startsWith(p)) return null;
    const c = cut(e.en, m.index + 1, m.index + 1 + p.length, m[1].slice(0, p.length));
    return { c, full: (o) => low(o) + it.w, ...options(c, forms(e.fakes)) };
  },
  all(course, g, it, x, e) {
    const c = whole(e), cfg = GAPS[g.id]; if (!c || !word(x)) return null;
    if (e.fakes) return { c, ...options(c, forms(e.fakes)) };
    const me = { w: x.w, tr: x.tr || it.tr, lvl: x.lvl || it.lvl, pos: ['word-family', 'affixes', 'phrasal-nouns'].includes(g.id) ? '' : posOf(course, self(it)) }, any = cfg.any || (course.inflected && g.id === 'formal'), sibs = all(it).filter((o) => low(o.w) !== low(x.w));
    const fit = (o) => word(o) && !all(it).some((z) => alike(course, o, z)), others = shuffle(g.items.filter((o) => o !== it));
    if (g.id === 'plurals') {   // childs, childrens
      const p = it.targets[0].w, wrong = [it.w + 's', it.w + 'es', p + 's', p.replace(/en$/, 'ens')].filter((o) => (!/ss$/.test(o) || /ss$/.test(it.w)) && !/^(persons|peoples)$/.test(o));
      return { c, ...options(c, sibs.map((o) => ({ ...o, form: o.w })), forms(shuffle(wrong))) };
    }
    if (g.id === 'irregular-verbs') return { c, ...options(c, forms(it.targets.flatMap((o) => o.w.split(', ').map((s) => s.replace(/^\S+\s/, ''))).concat(it.w))) };   // «es esmu, tu esi, viņš ir» → esmu, esi, ir
    // у антонимов — только пара: у «big» два противоположных, small и little
    const own = !cfg.own ? [] : sibs.filter((o) => (g.id === 'british-american' || !near(o.tr, me.tr)) && !(g.id === 'antonyms' && low(x.w) !== low(it.w) && low(o.w) !== low(it.w)));
    if (course.inflected) {
      const form = (i, slot) => { const z = i.ex.find((y) => y.slot === slot && whole(y)); return z && low(whole(z).right); }, slotOf = (i, o) => i.targets.findIndex((y) => y.w === o.w);
      // прилагательное из пары — в том же роде и числе: liela — maza
      const stem = (w) => low(w).replace(/[sš]$/, ''), end = low(c.right).slice(stem(x.w).length), adj = (o) => posOf(course, o) === 'adj' && posOf(course, me) === 'adj' && low(c.right).startsWith(stem(x.w)) && (/^[sš]$/.test(end) ? o.w : stem(o.w) + end);
      const sib = own.map((o) => ({ ...o, form: adj(o) || form(it, slotOf(it, o)) }));
      if (any) return { c, ...options(c, [], shuffle(others.flatMap((i) => all(i).filter(fit).map((o) => ({ ...o, form: form(i, slotOf(i, o)) }))))) };
      return { c, ...options(c, sib.filter((o) => ['word-family', 'diminutives'].includes(g.id) || (o.form && o.form.slice(-2) === low(c.right).slice(-2))), spare(course, me, low(c.right), fit)) };
    }
    const kind = kindOf(x.w, c.right) || '', pos = posOf(course, me), put = (o, sure) => ({ w: o.w, tr: o.tr, lvl: o.lvl, form: !any ? asKind(course, o, kind, sure) : g.id === 'british-american' ? (kind && !/s$/.test(o.w) ? inflect(o.w, kind, true) : o.w) : kind && verbal(course, o.w) ? inflect(o.w, kind) : o.w });
    if (g.id === 'situations') return { c, ...options(c, [], shuffle(others.flatMap((i) => i.ex.filter((z) => z.slot != null && whole(z) && fit(at(i, z.slot))).map((z) => ({ ...at(i, z.slot), form: whole(z).right }))))) };   // «Can I have», а не «Can I have …?»
    const there = others.map((i) => at(i, e.slot)).filter(fit);   // слова на том же месте других экранов: better — worse
    return { c, flag: g.id === 'british-american' && (e.slot === -1 ? 'uk' : 'us'), ...options(c, own.map((o) => put(o, true)),
      // идиома в прошедшем — и варианты сначала глагольные: spilled the beans → broke the ice
      any ? [...there, ...shuffle(others.flatMap(all).filter(fit))].sort((a, b) => (kind ? verbal(course, b.w) - verbal(course, a.w) : 0)).map((o) => put(o)) : [...there.filter((o) => !pos || posOf(course, o) === pos).map((o) => put(o, !pos)), ...spare(course, me, c.right, fit)]) };
  },
};
// Предложения с пропуском с одного экрана подборки
function asks(course, g, it) {
  const { part } = GAPS[g.id];
  return shuffle(it.ex).map((e) => {
    const slot = it.targets.some((o) => o.w) ? e.slot : -1;   // у идиомы одно выражение
    const x = slot == null || (part && slot < 0) ? null : at(it, slot), r = x && x.w && PART[part || 'all'](course, g, it, x, e);
    if (!r || r.opts.length < 3) return null;
    const lvl = x.lvl || it.lvl, { c, ...rest } = r;
    return { g, it, id: `${it.id}|${e.en}`, key: `${g.id}/${it.id}`, hit: { w: x.w, tr: x.tr || it.tr, lvl }, lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), ...rest };
  }).filter(Boolean);
}
// Раунд из списков предложений: по одному с каждого экрана или правила, потом второй круг
function round(lists, n = ROUND) {
  const qs = [];
  for (let k = 0; qs.length < n && lists.some((l) => l[k]); k++) for (const l of lists) if (l[k] && qs.length < n) qs.push(l[k]);
  return shuffle(qs);
}
const groupRound = (course, g) => (g.type === 'irregular' ? verbTest(course, g)
  : inGrammar(course, g) ? rising(round(missedFirst(course, g, shuffle(g.items)).map((it) => asks(course, g, it)), TEST))
  : round(missedFirst(course, g, shuffle(byLevel(course, g.items.filter((x) => x.ex.length)))).map((it) => asks(course, g, it))));
// Экраны, где были ошибки, — в начало (25.12.2026), но не больше половины короткого теста: остальное — то, что ещё не спрашивали
function missedFirst(course, g, items) {
  const { mistakes } = progress(course.id), bad = items.filter((it) => `${g.id}/${it.id}` in mistakes).slice(0, ROUND / 2);
  return [...bad, ...items.filter((it) => !bad.includes(it))];
}

// ── Грамматика: предложения и неверные варианты написаны заранее — rule-test.tsv ──
export const grammarTopics = (course, sec = 'grammar') => (course.topics || []).filter((tp) => (sec ? tp.section === sec : tp.section === 'grammar' || tp.section === 'tenses'));   // «Часи» — своя карточка (02.12.2026)
function askRule(r, e) {
  const c = whole(e);
  return { grammar: true, id: `${r.name}|${e.en}`, answer: r.name, why: (r.more && r.more.lead) || r.use, lvl: e.lvl || r.lvl, ruleLvl: r.lvl, sentence: c.sentence, sub: L(e), right: c.right, say: plain(e.en), opts: shuffle([c.right, ...e.fakes]) };
}
const rulesOf = (course, tp) => course.groupList.filter((g) => g.topic === tp.id && g.type === 'rule').flatMap((g) => g.items || []);
const testsOf = (course, tp) => rulesOf(course, tp).map((r) => ((course.tests && course.tests.get(r.name)) || []).map((e) => ({ r, e })));
// правил поровну, от простых предложений к сложным; предложения, где в прошлый раз была ошибка, попадают в тест первыми (25.12.2026)
function grammarRound(course, tp) {
  const wrong = progress(course.id).wrong['g:' + tp.id] || [], had = (x) => wrong.includes(`${x.r.name}|${x.e.en}`);
  return rising(round(shuffle(testsOf(course, tp)).map((l) => shuffle(l).sort((a, b) => had(b) - had(a)).map(({ r, e }) => askRule(r, e))), TEST));
}
const rising = (qs) => qs.sort((a, b) => LEVELS.indexOf(a.lvl) - LEVELS.indexOf(b.lvl));
const inGrammar = (course, g) => (course.topics || []).some((tp) => tp.id === g.topic && tp.section === 'grammar');   // «Местоимения» — подборка в «Грамматике»

// ── Сколько заданий в тесте, последний результат и начатый тест (25.12.2026). x — { topic } или { group } ──
export const testId = ({ set, topic, group }) => (topic ? 'g:' + topic.id : set || (group && group.id));
export function testSize(course, { topic, group }) {
  if (topic) return Math.min(TEST, testsOf(course, topic).reduce((a, l) => a + l.length, 0));
  if (group.type === 'irregular') return VERB_TEST;
  return inGrammar(course, group) ? memo(course, 'size:' + group.id, () => Math.min(TEST, group.items.reduce((a, it) => a + asks(course, group, it).length, 0))) : ROUND;
}
// последний пройденный тест: { n, t }; не проходили — null
export const lastTest = (course, x) => progress(course.id).last[testId(x)] || null;
// тест темы: у темы с правилами — свой, у темы-подборки («Местоимения») — тест подборки
export const topicTest = (course, tp) => { const group = course.groupList.find((g) => g.topic === tp.id && g.type !== 'rule' && drillable(g)); return group ? { group } : { topic: tp }; };
export const startedTest = (course, x) => { const s = progress(course.id).test[testId(x)]; return s && s.marks.length ? { n: s.marks.length, t: s.ids.length, ok: s.marks.filter(Boolean).length } : null; };
// Что показывать в списках и на кнопке (25.12.2026): начатый тест важнее последнего пройденного. ok — верно, k — пройдено, t — всего
export function testState(course, x) {
  const on = startedTest(course, x), last = lastTest(course, x);
  return on ? { ok: on.ok, k: on.n, t: on.t, on: true } : last ? { ok: last.n, t: last.t, last: true } : { ok: 0, t: testSize(course, x) };
}
export function saveTest(course, x, qs, marks) { update(() => { const p = progress(course.id), id = testId(x); if (qs) p.test[id] = { ids: qs.map((q) => q.id), marks: [...marks] }; else delete p.test[id]; }); }
// Разбор итога (25.12.2026): у грамматики — по правилам, у «3 форм глаголов» — по формам (form 0–2). Сначала то, где доля верных меньше.
// Одно правило на весь тест — разбирать нечего: null
export function breakdown(qs, marks) {
  const by = new Map();
  qs.forEach((q, i) => {
    const key = q.grammar ? q.answer : q.v ? q.form : null; if (key == null) return;
    const x = by.get(key) || { w: q.answer, form: q.form, lvl: q.ruleLvl, ok: 0, t: 0 };
    x.t++; if (marks[i]) x.ok++; by.set(key, x);
  });
  return by.size > 1 ? [...by.values()].sort((a, b) => a.ok / a.t - b.ok / b.t) : null;
}
// Продолжить: те же задания. Если какого-то предложения больше нет (обновились таблицы, сменили вариант английского) — null, тест начнётся заново
export function resumeTest(course, x) {
  const s = progress(course.id).test[testId(x)]; if (!s || !s.marks.length) return null;
  const { topic, group } = x, by = new Map();
  if (topic) testsOf(course, topic).flat().forEach(({ r, e }) => by.set(`${r.name}|${e.en}`, () => askRule(r, e)));
  else if (group.type !== 'irregular') group.items.flatMap((it) => asks(course, group, it)).forEach((q) => by.set(q.id, () => q));
  const qs = s.ids.map((id) => (by.size ? by.has(id) && by.get(id)() : verbById(group, id)));
  return qs.every(Boolean) ? { qs, marks: [...s.marks] } : null;
}

// ── Раунд: «Выученные слова», «Мои ошибки», тема грамматики или подборка ──
export const makeRound = (course, { set, topic, group }) => (set === 'learned' ? wordRound(course) : set ? mistakeRound(course) : topic ? grammarRound(course, topic) : groupRound(course, group));

// Предложение грамматики с ошибкой запоминаем до верного ответа в следующем тесте. «Повторить ошибки» (only) не в счёт: ответ только что видели
export function noteRule(course, topic, q, ok, only) {
  const id = 'g:' + topic.id, old = progress(course.id).wrong[id] || [], has = old.includes(q.id);
  if (ok ? !has || only : has) return;
  update(() => { const { wrong } = progress(course.id); if (!ok) wrong[id] = [...old, q.id]; else if (old.length > 1) wrong[id] = old.filter((x) => x !== q.id); else delete wrong[id]; });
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
    const i = key.indexOf('/'), g = course.groupList.find((x) => x.id === key.slice(0, i)), it = g && drillable(g) && g.items.find((x) => x.id === key.slice(i + 1));
    return it && { key, g, it };
  }).filter(Boolean);
}
const mistakeRound = (course) => shuffle(mistakesOf(course)).map((m) => (m.w ? askWord(course, m.w) : m.g.type === 'irregular' ? askVerb(m.g, m.it) : asks(course, m.g, m.it)[0])).filter(Boolean).slice(0, ROUND);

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
