// Состояние тестов: сколько заданий, последний результат, начатый тест, разбор итога и ошибки по грамматике (25.12.2026).
// Всё хранится в progress(): last, test, wrong. x — { topic } или { group }. Сами задания собирает quiz.js.
import { progress, update } from './store.js';
import { memo } from './memo.js';
import { ROUND, TEST } from './gap.js';
import { drillable, asks, testGroups } from './quiz-groups.js';
import { testsOf, askRule, inGrammar, findRule, grammarTopics } from './quiz.js';
import { verbById, VERB_TEST } from './verbs.js';
import { LEVELS } from '../content/index.js';

export const testId = ({ set, block, topic, group }) => (topic ? 'g:' + topic.id : set ? `${set}:${block}` : group && group.id);
export function testSize(course, { topic, group }) {
  if (topic) return Math.min(topic.test || TEST, testsOf(course, topic).reduce((a, l) => a + l.length, 0));
  if (group.type === 'irregular') return VERB_TEST;
  return inGrammar(course, group) ? memo(course, 'size:' + group.id, () => { let n = 0; for (const it of group.items) if (n < TEST) n += asks(course, group, it).length; return Math.min(TEST, n); }) : ROUND;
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
// Подборки: сколько слов (экранов) отвечено в тестах верно (25.12.2026). Ошибка убирает слово из счёта, пока оно в «Моих ошибках»
export function rightIn(course, g, items = g.items) {
  const { tested, mistakes } = progress(course.id);
  return items.filter((x) => tested[`${g.id}/${x.id}`] && !(`${g.id}/${x.id}` in mistakes)).length;
}
export function saveTest(course, x, qs, marks) { update(() => { const p = progress(course.id), id = testId(x); if (qs) p.test[id] = { ids: qs.map((q) => q.id), marks: [...marks] }; else delete p.test[id]; }); }
// Разбор итога (25.12.2026): у грамматики — по правилам, у «3 форм глаголов» — по формам (form 0–2). Сначала то, где доля верных меньше, а формы — по порядку.
// У подборок разбирать нечего: null
export function breakdown(qs, marks) {
  const by = new Map();
  qs.forEach((q, i) => {
    const key = q.grammar ? q.answer : q.v ? q.form : null; if (key == null) return;
    const x = by.get(key) || { w: q.answer, title: q.title, form: q.form, lvl: q.ruleLvl, ok: 0, t: 0 };
    x.t++; if (marks[i]) x.ok++; by.set(key, x);
  });
  return by.size ? [...by.values()].sort((a, b) => (a.lvl ? a.ok / a.t - b.ok / b.t : a.form - b.form)) : null;
}
// Продолжить: те же задания. Если какого-то предложения больше нет (обновились таблицы, сменили вариант английского) — null, тест начнётся заново
export function resumeTest(course, x) {
  const s = progress(course.id).test[testId(x)]; if (!s || !s.marks.length) return null;
  const { topic, group } = x, by = new Map();
  if (topic) testsOf(course, topic).flat().forEach(({ r, e }) => by.set(`${r.name}|${e.en}`, () => askRule(r, e)));
  else if (group.type !== 'irregular') group.items.filter((it) => s.ids.some((id) => id.startsWith(it.id + '|'))).flatMap((it) => asks(course, group, it)).forEach((q) => by.set(q.id, () => q));
  const qs = s.ids.map((id) => (by.size ? by.has(id) && by.get(id)() : verbById(group, id)));
  return qs.every(Boolean) ? { qs, marks: [...s.marks] } : null;
}

// Предложение грамматики с ошибкой запоминаем до верного ответа в следующем тесте. «Повторить ошибки» (only) не в счёт: ответ только что видели
export function noteRule(course, topic, q, ok, only) {
  const id = 'g:' + topic.id, old = progress(course.id).wrong[id] || [], has = old.includes(q.id);
  if (ok ? !has || only : has) return;
  update(() => { const { wrong } = progress(course.id); if (!ok) wrong[id] = [...old, q.id]; else if (old.length > 1) wrong[id] = old.filter((x) => x !== q.id); else delete wrong[id]; });
}

// ── Для «Прогресса» (25.12.2026) ──
// Все тесты вместе (26.12.2026): верные ответы от всех заданий, а не только от пройденных. Грамматика и времена — задания тестов,
// подборки — слова (как на страницах «Пройти тест»). «Повторить выученное» и «Исправить ошибки» не в счёт: там те же слова. tried — хоть один тест начат
export function allTests(course) {
  const { last, test } = progress(course.id), out = { ok: 0, t: 0, tried: Object.keys(last).length + Object.keys(test).length > 0 };
  for (const tp of grammarTopics(course, null)) { const s = testState(course, topicTest(course, tp)); out.ok += s.ok; out.t += s.t || TEST; }   // предложения ещё скачиваются — считаем, что заданий 50
  for (const g of testGroups(course)) { out.ok += rightIn(course, g); out.t += g.items.length; }
  return out;
}
// Слабые места: правила и подборки, где больше всего неисправленных ошибок. Слова курса («w:…») сюда не входят, они в «Моих ошибках».
// Ошибка по грамматике хранится как «правило|предложение», по подборке — «подборка/экран»
export function weakSpots(course, limit = 3) {
  const { wrong, mistakes } = progress(course.id), by = new Map();
  const add = (key, x, lvl) => { const y = by.get(key) || { ...x, n: 0, lvl }; y.n++; if (LEVELS.indexOf(lvl) < LEVELS.indexOf(y.lvl)) y.lvl = lvl; by.set(key, y); };
  for (const id of Object.values(wrong).flat()) {
    const name = id.split('|')[0], x = findRule(course, name);
    if (x) add('r:' + name, x, x.rule.lvl);
  }
  for (const id of Object.keys(mistakes)) {
    const at = id.indexOf('/'), g = !id.startsWith('w:') && at > 0 && course.groupList.find((y) => y.id === id.slice(0, at));
    if (g) add('g:' + g.id, { g }, (g.items.find((i) => i.id === id.slice(at + 1)) || {}).lvl);
  }
  return [...by.values()].sort((a, b) => b.n - a.n).slice(0, limit);
}
