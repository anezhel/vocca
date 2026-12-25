// Слово для показа: учитывает вариант английского (США / Британия) и язык интерфейса.
import { mark, isLearned } from './srs.js';
import { progress, update } from './store.js';
import { L } from '../i18n/index.js';
import { dayKey as dayKeyOf } from './dates.js';

export const wordById = (course, id) => course.byId.get(id) || progress(course.id).custom[id] || null;

export const variantOf = (course) => (course.variants || []).find((v) => v.id === progress(course.id).variant) || (course.variants || [])[0];
export const ttsLang = (course) => (variantOf(course) || {}).tts || course.tts || 'en-US';

export const trOf = (w) => L(w.tr);

// «+ Вчити» в группе: слово попадает в ежедневное занятие первым среди новых.
// Если такого слова нет в words.tsv, оно сохраняется в прогрессе вместе с переводом и примером.
export function addToLearning(course, item) {
  const key = item.w.toLowerCase();
  const known = course.byText.get(key);
  let id = known ? known.id : 'my:' + key;
  update(() => {
    const p = progress(course.id);
    if (!known && !p.custom[id]) p.custom[id] = { id, w: item.w, ipa: item.ipa || '', pos: item.pos || '', lvl: item.lvl || '', tr: item.tr, ex: item.ex || [], custom: true };
    if (!p.cards[id] && !p.queue.includes(id)) p.queue.push(id);
  });
  return id;
}

export function isAdded(course, text) {
  const p = progress(course.id);
  const known = course.byText.get(text.toLowerCase());
  const id = known ? known.id : 'my:' + text.toLowerCase();
  return p.queue.includes(id) || !!p.cards[id];
}

// Слово переименовано или убрано как повтор (renamed в pack.js: старое → новое) — отметка «Вивчено» переходит на новое
export function moveRenamed(course) {
  const p = progress(course.id);
  const old = Object.keys(course.renamed || {}).filter((id) => p.cards[id] || p.skipped[id] || p.queue.includes(id));
  if (!old.length) return;
  update(() => {
    for (const id of old) {
      const to = course.renamed[id];
      if (p.cards[id] && (!p.cards[to] || (isLearned(p.cards[id]) && !isLearned(p.cards[to])))) p.cards[to] = p.cards[id];
      if (p.skipped[id] && !p.skipped[to]) p.skipped[to] = p.skipped[id];
      delete p.cards[id]; delete p.skipped[id];
      p.queue = [...new Set(p.queue.map((x) => (x === id ? to : x)))].filter((x) => !p.cards[x]);
    }
  });
}

// Подборка сменила название (was в pack.js: «irregular-verbs» → «irregular», 25.12.2026) — просмотренные глаголы, ответы и ошибки переходят
export function moveGroups(course) {
  const p = progress(course.id);
  for (const g of course.groupList.filter((x) => x.was)) {
    const old = p.groups[g.was], from = g.was + '/', keys = [p.tested, p.mistakes].map((o) => Object.keys(o).filter((k) => k.startsWith(from)));
    if (!old && !keys.flat().length) continue;
    update(() => {
      for (const [id, at] of Object.entries((old && old.seen) || {})) if (!p.verbs[id]) p.verbs[id] = { seen: at };
      [p.tested, p.mistakes].forEach((o, i) => keys[i].forEach((k) => { const to = `${g.id}/${k.slice(from.length)}`; if (!(to in o)) o[to] = o[k]; delete o[k]; }));
      delete p.groups[g.was]; delete p.best[g.was]; delete p.last[g.was]; delete p.test[g.was];
    });
  }
}

// «Повернути у вивчення»: выученное слово снова в «Важкі» и попадёт в занятие, если выбрать «Важкі»
export function returnToLearning(course, id, now = Date.now()) {
  update(() => {
    const p = progress(course.id), c = p.cards[id] || {};
    const today = new Date(now).toDateString();
    const learnedAt = c.learnedAt || (c.known ? c.last : c.at);
    if (learnedAt && new Date(learnedAt).toDateString() === today) { const d = p.log[dayKeyOf(now)]; if (d && d.learned) d.learned--; }
    p.cards[id] = mark(c, 'new', now);
  });
}
