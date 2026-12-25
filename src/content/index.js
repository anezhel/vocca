// Языки, которые можно учить. Новый язык = папка src/content/<код>/ (pack.js + words.tsv) и ОДНА строка в COURSES.
import { uiLang, trLang } from '../i18n/index.js';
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

async function fetchText(course, file, cache) {
  // связь моргнула — ещё две попытки, иначе подборка молча пропала бы с экрана
  for (let i = 0; ; i++) {
    try {
      const res = await fetch(new URL(`./${course.id}/${file}`, import.meta.url), { cache });
      if (!res.ok) throw new Error(`${course.id}/${file}: ${res.status}`);
      return await res.text();
    } catch (e) { if (i === 2) throw e; await new Promise((r) => setTimeout(r, 700 * (i + 1))); }
  }
}
export const fetchTable = async (course, file, change) => parseTSV(await fetchText(course, file), change);

// ── Слова (25.12.2026) ── words.tsv разделена по языкам перевода (tools/make_words.py): сначала скачиваем base и язык интерфейса,
// остальные языки — после (loadRest). Первая строка каждого файла — метка: у всех частей она должна быть одна, иначе строки не совпадут.
const wordLangs = (course) => (course.english ? ['uk', 'ru', 'en'] : ['uk', 'ru']);
const firstLang = (course) => (course.english ? uiLang() : trLang());
// have — уже скачанные части { имя: текст }
async function fetchParts(course, langs, have = {}) {
  for (const cache of ['default', 'reload']) {   // метки разные — сайт только что обновился: берём всё заново мимо кэша браузера
    const names = ['base', ...langs], texts = await Promise.all(names.map((x) => (cache === 'default' && have[x]) || fetchText(course, `${course.files.words}/${x}.tsv`, cache)));
    if (new Set(texts.map((x) => x.slice(0, x.indexOf('\n')))).size === 1) return Object.fromEntries(names.map((x, k) => [x, texts[k]]));
  }
  throw new Error(`${course.id}: parts of words do not match`);
}
// Части → слова: строки склеиваем обратно и разбираем как одну таблицу
function wordsFrom(files, change) {
  const seen = new Set(), parts = Object.values(files).map((x) => x.split('\n').slice(1, -1));
  return parseTSV(parts[0].map((l, i) => parts.map((p) => p[i]).join('\t')).join('\n'), change).filter((r) => r.word && LEVELS.includes(r.level)).map((r) => wordFromRow(r, seen));
}
// Остальные переводы — в те же слова: на них уже ссылаются подборки и экраны
function fillWords(words, full) {
  const put = (o, x) => (o && x ? Object.assign(o, x) : x);
  const by = new Map(full.map((f) => [f.id, f]));
  for (const w of words) {
    const f = by.get(w.id); if (!f) continue;
    w.tr = put(w.tr, f.tr); w.def = put(w.def, f.def); w.note = put(w.note, f.note);
    w.ex.forEach((e, k) => { if (f.ex[k] && f.ex[k].en === e.en) Object.assign(e, f.ex[k]); });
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
export const fakesOf = (s) => (s || '').split((s || '').includes('|') ? '|' : ',').map((x) => x.trim()).filter(Boolean);   // запятая внутри варианта — тогда через «|»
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
  const forms = course.inflected ? import(`./${course.id}/forms.js`) : Promise.resolve(null);   // падежи и времена — для теста и карточки слова (25.12.2026)
  forms.catch(() => {});
  // перевод слова из примера по нажатию: у английского — core/lookup.js, у языка с падежами — свой; не ждём
  if (course.inflected && !course.lookup) import(`./${course.id}/lookup.js`).then((m) => { course.lookup = (...a) => m.lookup(course, ...a); setTimeout(() => m.warm(course), 1500); }).catch(() => {});
  // Скачиваем таблицы одновременно, а разбираем по порядку, неправильные глаголы — первыми: по ним узнаются формы в примерах
  // (broke down). Раньше порядок зависел от сети, и часть примеров иногда пропадала (24.12.2026).
  const tables = (course.groups || []).filter((g) => groupTypes[g.type] && g.file)
    .map((g) => ({ g, rows: table(g.file, g.id === 'british-american').catch((e) => { console.warn('lalis: group', g.id, e); return null; }) }))
    .sort((a, b) => (b.g.type === 'irregular') - (a.g.type === 'irregular'));
  // Собираем отдельно и подставляем курсу целиком в конце: пока грузится новый вариант, старый не портится
  const next = Object.create(course), items = new Map();
  const parts = await fetchParts(course, [firstLang(course)]);
  next.words = wordsFrom(parts, uk ? britishRow : undefined);
  next.byId = new Map(next.words.map((w) => [w.id, w]));
  next.byText = new Map();
  for (const w of next.words) if (!next.byText.has(w.w.toLowerCase())) next.byText.set(w.w.toLowerCase(), w);
  await extra; next.forms = await forms;
  for (const { g, rows: wait } of tables) {
    try {
      const rows = await wait;
      if (rows) items.set(g, groupTypes[g.type].load(rows, g, next));
    } catch (e) { console.warn('lalis: group', g.id, e); }
  }
  if (course.wait && course.wait.variant !== variant) return course;   // пока грузили, выбрали другой вариант
  items.forEach((list, g) => { g.items = list; });
  const groupList = course.groups ? course.groups.filter((g) => items.has(g) && items.get(g).length) : [];
  Object.assign(course, { words: next.words, byId: next.byId, byText: next.byText, forms: next.forms, tests: null, groupList, loaded: true, variant });
  course.parts = parts;
  loadRest(course).catch((e) => console.warn('lalis: rest', e));   // уже не ждём: главная открывается раньше
  return course;
}
// Для главной и занятий хватает одного языка перевода. Остальные языки и предложения для тестов по грамматике (170 КБ) нужны тестам
// (по обоим переводам видно, что вариант тоже подошёл бы) и при смене языка — скачиваем после слов и подборок (25.12.2026).
// Не скачалось — следующий вызов попробует снова. Пока не всё, course.tests — null
export function loadRest(course) {
  if (course.tests) return Promise.resolve();
  const { variant, words } = course;
  if (course.rest && course.rest.words === words) return course.rest;
  const change = variant === 'uk' ? britishRow : undefined;
  const wait = course.rest = Object.assign(Promise.all([fetchParts(course, wordLangs(course), course.parts), fetchTable(course, course.files.tests, change)])
    .then(([parts, tests]) => { if (course.words === words) { fillWords(words, wordsFrom(parts, change)); course.tests = testsBy(tests); course.parts = null; } }), { words });
  const done = () => { if (course.rest === wait) course.rest = null; };
  wait.then(done, done);
  return wait;
}
