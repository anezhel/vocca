// Цифры для главной и итогов: выучено, прогноз, серия дней, неделя.
import { LEVELS } from '../content/index.js';
import { progress } from './store.js';
import { dayKey, addDays, startOfWeek, weekday } from './dates.js';
import { isLearned } from './srs.js';
import { wordById } from './words.js';
import { memo } from './memo.js';

// total — все выученные (как в списке «Вивчені слова», вместе со словами из групп);
// inCourse и byLevel — только слова курса (words.tsv): по ним считаются «% курсу» и полоски уровней.
const inCourseSet = (course) => memo(course, 'ids', () => new Set(course.words.map((w) => w.id)));

export function learnedStats(course) {
  const p = progress(course.id);
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, 0]));
  const base = inCourseSet(course);
  let total = 0, inCourse = 0;
  for (const [id, c] of Object.entries(p.cards)) {
    if (!isLearned(c)) continue;
    const w = wordById(course, id); if (!w) continue;
    total++;
    if (!base.has(id)) continue;
    inCourse++; if (byLevel[w.lvl] != null) byLevel[w.lvl]++;
  }
  return { total, inCourse, byLevel };
}

// Всё — по выбранному языку.
// Сегодня (крупное число на «Практика»): сколько слов пройдено — повторено и выучено в «Вчити слова»
// (вместе с новыми, отмеченными «Я знаю це») и в «Повторити слова, які вчу», — и сколько минут ушло на занятия.
const dayWords = (d) => (d.reviews || 0) + (d.fresh || 0) + (d.practice || 0) + (d.knownNew || 0);
export function todayStats(now = Date.now()) {
  const d = progress().log[dayKey(now)] || {};
  // не больше 2 минут на пройденное слово — так старые записи (время от начала до конца занятия) тоже показываются разумно
  const sec = Math.min(d.sec || 0, Math.max(dayWords(d), 1) * 120);
  return { words: dayWords(d), minutes: sec > 0 ? Math.max(1, Math.round(sec / 60)) : 0 };
}

// день засчитывается в серию, если в нём было занятие: «Вчити слова» или «Повторити слова, які вчу»
const studied = (key) => { const d = progress().log[key]; return !!d && dayWords(d) > 0; };

// Серия: дни подряд с занятием. В каждой неделе один пропущенный день не прерывает серию (24.12.2026: раньше прощался один
// пропуск за всю серию, и счёт останавливался на 400 днях).
export function streak(now = Date.now()) {
  let n = 0, day = now, forgiven = '';
  if (!studied(dayKey(day))) day = addDays(day, -1);
  for (;; day = addDays(day, -1)) {
    if (studied(dayKey(day))) { n++; continue; }
    const week = dayKey(startOfWeek(day));
    if (week === forgiven || !studied(dayKey(addDays(day, -1)))) return n;
    forgiven = week;
  }
}

// Неделя для «Прогресса» (25.12.2026): слова по дням с понедельника, какой день сегодня, сумма и сколько было за прошлую неделю
export function weekStats(now = Date.now()) {
  const { log } = progress(), start = startOfWeek(now), sum = (a) => a.reduce((x, y) => x + y, 0);
  const week = (shift) => Array.from({ length: 7 }, (_, i) => dayWords(log[dayKey(addDays(start, i + shift))] || {}));
  const days = week(0);
  return { days, today: weekday(now), total: sum(days), prev: sum(week(-7)) };
}
