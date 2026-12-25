// Языки, которые можно учить. Новый язык = папка src/content/<код>/ (pack.js + words.tsv) и ОДНА строка в COURSES.
import en from './en/pack.js';
import { loadUk, britishRow } from './variant.js';
import lv from './lv/pack.js';   // латышский — включён 11.12.2026 (A1 полностью)

export const COURSES = [en, lv];
// Языки, которые видны на экране 01, но ещё не включены: выбрать можно, учиться пока будем английскому.
// Когда латышский будет готов — перенести lv в COURSES и убрать отсюда. count — для подписи «200+ слів».
export const PREVIEW = [];
export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2']; // C1 и C2 добавлены 16.11.2026

export const getCourse = (id) => COURSES.find((c) => c.id === id) || COURSES[0];

// Таблица с табуляцией: первая строка — названия колонок, строки с # — комментарии.
export function parseTSV(text, change) {   // change(row, line) — переписать строку (британский вариант)
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim() && !l.startsWith('#'));
  const head = lines.shift().split('\t').map((s) => s.trim());
  return lines.map((l) => {
    const cells = l.split('\t');
    const row = {};
    head.forEach((h, i) => { row[h] = (cells[i] || '').trim(); });
    return change ? change(row, l) : row;
  }).filter(Boolean);
}

export async function fetchTable(course, file, change) {
  // связь моргнула — ещё две попытки, иначе подборка молча пропала бы с экрана
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(new URL(`./${course.id}/${file}`, import.meta.url));
      if (!res.ok) throw new Error(`${course.id}/${file}: ${res.status}`);
      return parseTSV(await res.text(), change);
    } catch (e) { if (i === 2) throw e; await new Promise((r) => setTimeout(r, 700 * (i + 1))); }
  }
}

// Слово или пример с переводами из колонок «x», «x_uk», «x_ru» и «x_en» — перевод на английский, у латышского (пустые → null)
export const tri = (r, base, en = r[base]) => {
  const uk = r[base + '_uk'] || '', ru = r[base + '_ru'] || '';
  return en || uk || ru ? { src: true, en: en || '', uk: uk || ru, ru: ru || uk, eng: r[base + '_en'] || '' } : null;
};

// Примеров на экране — не больше, чем значений в переводе (через «;»): по одному на значение (10.12.2026).
// Лишние примеры остаются в данных — их берут «Порівняй» и добірки.
export const exShown = (w) => w.ex.slice(0, Math.max(1, String((w.tr && (w.tr.uk || w.tr.ru)) || '').split(';').length));

// Перевод или пояснение { uk, ru, en } из колонок «x_uk», «x_ru», «x_en» (без base — «uk», «ru», «en»); английский есть только у латышского
export const tr3 = (r, base = '', f = (s) => s) => {
  const [uk, ru, en] = ['uk', 'ru', 'en'].map((l) => r[base ? `${base}_${l}` : l] || '');
  return uk || ru ? { uk: f(uk || ru), ru: f(ru || uk), en: f(en) } : null;
};

// Неверные варианты для теста: «am, are, be» (rule-test.tsv и колонки fakes1–fakes4 в подборках)
export const fakesOf = (s) => (s || '').split(',').map((x) => x.trim()).filter(Boolean);
// Тест по грамматике: название правила → предложения с пропуском
function testsBy(rows) {
  const by = new Map();
  for (const r of rows) { if (!by.has(r.rule)) by.set(r.rule, []); by.get(r.rule).push({ ...tri(r, 'ex'), fakes: fakesOf(r.fakes), lvl: r.lvl || '' }); }
  return by;
}

function wordFromRow(r, seen) {
  let id = r.id || r._id || r.word;
  while (seen.has(id)) id += '+';
  seen.add(id);
  // по примеру на каждое значение перевода (через «;»), в том же порядке; до четырёх (example3 — с 26.11.2026, example4 — с 09.12.2026)
  const ex = [tri(r, 'example'), tri(r, 'example2'), tri(r, 'example3'), tri(r, 'example4')].filter((x) => x && x.en);
  return {
    id, w: r.word, us: r._id && r._id !== r.word ? r._id : '', ipa: r.ipa || '', pos: r.pos || '', lvl: r.level, topic: r.topic || '',
    tr: tr3(r), ex,
    def: r.def || r.def_uk || r.def_ru ? { en: r.def || '', uk: r.def_uk || r.def_ru || '', ru: r.def_ru || r.def_uk || '' } : null,
    note: tr3(r, 'note'),
  };
}

// Загружает слова и группы выбранного языка. Группа без своей таблицы просто не показывается.
// variant — «США» или «Британия» (у курса с variants): при смене курс загружается заново.
export const isLoaded = (course, variant) => !!course.loaded && (!course.variants || course.variant === variant);
export function loadCourse(course, groupTypes, variant) {
  if (isLoaded(course, variant)) return Promise.resolve(course);
  if (course.wait && course.wait.variant === variant) return course.wait;   // уже грузится
  const wait = course.wait = Object.assign(load(course, groupTypes, variant), { variant });
  const done = () => { if (course.wait === wait) course.wait = null; };
  wait.then(done, done);
  return wait;
}
async function load(course, groupTypes, variant) {
  const uk = !!course.variants && variant === 'uk';
  if (uk) await loadUk(new URL(`./${course.id}/uk.tsv`, import.meta.url));
  const table = (file, own) => fetchTable(course, file, uk && !own ? britishRow : undefined);
  // подробные тексты правил и другое, что нужно типам групп этого курса
  const extra = Promise.all([...new Set((course.groups || []).map((g) => groupTypes[g.type]))].map((x) => x && x.prepare && x.prepare(course)));
  extra.catch(() => {});
  // Скачиваем таблицы одновременно, а разбираем по порядку, неправильные глаголы — первыми: по ним узнаются формы в примерах
  // (broke down). Раньше порядок зависел от сети, и часть примеров иногда пропадала (24.12.2026).
  const tables = (course.groups || []).filter((g) => groupTypes[g.type] && g.file)
    .map((g) => ({ g, rows: table(g.file, g.id === 'british-american').catch((e) => { console.warn('lalis: group', g.id, e); return null; }) }))
    .sort((a, b) => (b.g.type === 'irregular') - (a.g.type === 'irregular'));
  // Собираем отдельно и подставляем курсу целиком в конце: пока грузится новый вариант, старый не портится
  const next = Object.create(course), seen = new Set(), items = new Map();
  next.words = (await table(course.files.words)).filter((r) => r.word && LEVELS.includes(r.level)).map((r) => wordFromRow(r, seen));
  next.byId = new Map(next.words.map((w) => [w.id, w]));
  next.byText = new Map();
  for (const w of next.words) if (!next.byText.has(w.w.toLowerCase())) next.byText.set(w.w.toLowerCase(), w);
  await extra;
  for (const { g, rows: wait } of tables) {
    try {
      const rows = await wait;
      if (rows) items.set(g, groupTypes[g.type].load(rows, g, next));
    } catch (e) { console.warn('lalis: group', g.id, e); }
  }
  if (course.wait && course.wait.variant !== variant) return course;   // пока грузили, выбрали другой вариант
  items.forEach((list, g) => { g.items = list; });
  const groupList = course.groups ? course.groups.filter((g) => items.has(g) && items.get(g).length) : [];
  Object.assign(course, { words: next.words, byId: next.byId, byText: next.byText, tests: null, groupList, loaded: true, variant });
  loadTests(course).catch((e) => console.warn('lalis: tests', e));   // уже не ждём: главная открывается раньше
  return course;
}
// Предложения для тестов по грамматике (170 КБ) нужны только в тесте — скачиваем после слов и подборок (25.12.2026).
// Не скачались — следующий вызов попробует снова. Пока их нет, course.tests — null
export function loadTests(course) {
  if (course.tests) return Promise.resolve();
  const { variant } = course;
  if (course.testsWait && course.testsWait.variant === variant) return course.testsWait;
  const wait = course.testsWait = Object.assign(fetchTable(course, course.files.tests, variant === 'uk' ? britishRow : undefined)
    .then((rows) => { if (course.variant === variant) course.tests = testsBy(rows); }), { variant });
  const done = () => { if (course.testsWait === wait) course.testsWait = null; };
  wait.then(done, done);
  return wait;
}
