// Весь прогресс хранится на телефоне (localStorage). Сервер не нужен.
import { CONFIG } from '../config.js';
import { dayKey } from './dates.js';

// Прогресс не должен пропасть (24.12.2026): раз в день при запуске сохраняется копия (BACKUP); если основная запись
// пропала или повреждена, берём копию. Две открытые вкладки не затирают друг друга: каждая подхватывает чужую запись.
const KEY = 'vocca:aura:v1';   // ключ прогресса не меняем при переименовании в Lalis (08.12.2026) — иначе прогресс пропадёт

const fresh = () => ({
  app: 'vocca', v: 3,
  ui: 'system',
  tr: '',                 // английский интерфейс: на какой язык переводить слова и правила — uk или ru
  appearance: 'system',   // «Тема» (21.12.2026): light · dark · system — как на телефоне
  practice: 'lenta',      // вид «Практики» (23.12.2026): list «Список» · mosaic «Мозаика» · lenta «Лента» — по умолчанию с 25.12.2026
  course: null,        // какой язык учим (id пакета)
  onboarded: false,
  autoplay: true,      // «Озвучувати слова»
  relHide: [],         // «Показувати до слова»: какие добірки НЕ показывать в карточке слова (id групп; новые добірки видны сразу)
  reminder: { on: true, time: CONFIG.reminderDefault },   // 1.6 «Нагадування» (уведомлений пока нет)
  courses: {},         // по языкам: настройки и прогресс
  log: {},             // по дням: сколько повторено, новых, секунд
});

const BACKUP = KEY + ':copy', DAY = 86400000;
// Браузер даёт приложению около 2,5 млн знаков. Запись больше миллиона (два-три выученных курса) — копию не держим: место нужнее прогрессу
const COPY_MAX = 1e6;
const dropCopy = () => { try { localStorage.removeItem(BACKUP); } catch (e) { console.warn('lalis: cannot drop the copy', e); } };
let lastRaw = null;   // что лежит в памяти телефона — по этой строке видно, что её изменила другая вкладка
const readKey = (key) => { try { return localStorage.getItem(key); } catch (e) { console.warn('lalis: cannot read progress', e); return null; } };

function parse(raw) {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw);
    return s && s.app === 'vocca' ? upgrade(Object.assign(fresh(), s)) : null;
  } catch (e) { console.warn('lalis: progress is damaged', e); return null; }
}

// Лучшие результаты теста раньше были общими для всех языков — теперь у каждого языка свои (progress().best)
function upgrade(s) {
  if (s.v < 3) { if (s.practice === 'list') s.practice = 'lenta'; s.v = 3; }   // «Список» стоял сам собой, пока «Лента» не стала основным видом; выбрали его позже — остаётся
  if (s.drillBest) {
    const c = s.courses[s.course || CONFIG.defaultCourse] = s.courses[s.course || CONFIG.defaultCourse] || {};
    c.best = { ...s.drillBest, ...(c.best || {}) };
    delete s.drillBest;
  }
  if (!s.logSplit) splitLog(s);
  delete s.freezes;
  for (const c of Object.values(s.courses)) for (const x of Object.values(c.cards || {})) if (x && x.learnedAt && x.learnedAt === x.at) delete x.learnedAt;   // то же время дважды — треть записи
  return s;
}

// Слова и минуты за день и серия дней были общими для всех языков (исправлено 24.12.2026): теперь у каждого языка свой log.
// Старые дни отдаём тому языку, слова которого в этот день отмечали; не видно, какому, — тому, где отмечено больше слов.
function splitLog(s) {
  const ids = Object.keys(s.courses || {}), at = {}, size = {};
  for (const id of ids) {
    const c = s.courses[id], marks = [...Object.values(c.cards || {}).map((x) => x && (x.at || x.last)), ...Object.values(c.skipped || {})].filter(Boolean);
    size[id] = marks.length;
    for (const t of marks) { const k = dayKey(t); at[k] = at[k] || {}; at[k][id] = (at[k][id] || 0) + 1; }
  }
  const top = (o) => Object.keys(o).sort((a, b) => o[b] - o[a])[0];
  const main = size[top(size)] ? top(size) : s.course || CONFIG.defaultCourse;
  for (const [k, d] of Object.entries(s.log || {})) {
    const id = at[k] ? top(at[k]) : main;
    const c = s.courses[id] = s.courses[id] || {};
    c.log = { ...(c.log || {}), [k]: d };
  }
  s.logSplit = true;
}

function load() {
  const raw = readKey(KEY), s = parse(raw);
  let copy = null;
  try { copy = JSON.parse(readKey(BACKUP) || 'null'); } catch (e) { console.warn('lalis: the copy is damaged', e); }
  if (!s) return parse(copy && copy.raw) || fresh();
  lastRaw = raw;
  try {
    if (raw.length > COPY_MAX) dropCopy();
    else if (!copy || Date.now() - copy.at > DAY) localStorage.setItem(BACKUP, JSON.stringify({ at: Date.now(), raw }));
  } catch (e) { console.warn('lalis: cannot save the copy', e); }
  return s;
}

let state = load();
const subs = new Set();
let timer, dirty = false;

export const getState = () => state;
export function flush() {
  clearTimeout(timer);
  if (!dirty) return;
  const raw = JSON.stringify(state), put = () => { localStorage.setItem(KEY, raw); lastRaw = raw; dirty = false; };
  try { put(); } catch (e) {   // место кончилось — освобождаем: копия не важнее самой записи
    dropCopy();
    try { put(); } catch (e2) { console.warn('lalis: cannot save', e2); }
  }
}
// Полсекунды — чтобы запись большого прогресса не попадала на движение карточки; при уходе со страницы сохраняем сразу (ниже)
const save = () => { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 500); };
const emit = () => subs.forEach((f) => f());

export function update(fn) { fn(state); save(); emit(); }

// Копия в файл (25.12.2026, экран «Копия прогресса»). Чужой или повреждённый файл — null. restored — когда прогресс взяли из файла:
// по этой метке приложение переносит переименованные слова, как при запуске
export const toFile = () => JSON.stringify({ app: 'lalis', at: Date.now(), state });
export function fromFile(text) {
  try {
    const x = JSON.parse(text), s = x && x.app === 'lalis' && x.state && x.state.courses ? parse(JSON.stringify(x.state)) : null;
    return s && { at: x.at || Date.now(), state: s };
  } catch (e) { return null; }
}
export function replaceWith(s) { state = { ...s, onboarded: true, restored: Date.now() }; dirty = true; flush(); emit(); }
export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };

// Прогресс изменился в другой вкладке: берём его, если здесь нет несохранённого
function pull() {
  if (dirty) return;
  const raw = readKey(KEY);
  if (!raw || raw === lastRaw) return;
  const s = parse(raw);
  if (s) { state = s; lastRaw = raw; emit(); }
}

// Настройки и прогресс одного языка
export function progress(id = state.course) {
  if (!state.courses[id]) state.courses[id] = {};
  const c = state.courses[id];
  // уровни слов: выбирают на шаге 1.3 (24.12.2026). Добавили второй язык — начинаем с A1–A2, меняется в «Профиле»;
  // у старых записей без уровней — все
  if (!c.levels || !c.levels.length) c.levels = Object.keys(c.cards || {}).length ? ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] : ['A1', 'A2'];
  c.practice = c.practice || null;                        // выбор на «Що тренуємо» (2.2); null — ещё не меняли
  c.variant = c.variant || 'us';
  c.cards = c.cards || {};     // слово → карточка повторения
  c.custom = c.custom || {};   // слова из групп, которых нет в words.tsv
  c.queue = c.queue || [];     // добавлены кнопкой «Вчити» — идут первыми среди новых
  c.skipped = c.skipped || {}; // новые слова, пропущенные кнопкой «Пізніше» (слово → время) — идут в конце своего уровня
  c.groups = c.groups || {};   // группа → { seen: { экран: время } }
  c.verbs = c.verbs || {};     // неправильный глагол → карточка
  c.log = c.log || {};         // день → сколько слов пройдено и секунд занятий (на этом языке)
  c.best = c.best || {};       // лучший результат теста: подборка или «g:тема» → число
  c.last = c.last || {};       // прошлый результат теста — для «В прошлый раз — 6 из 10»
  c.test = c.test || {};       // начатый длинный тест → { ids: задания, marks: ответы }: можно закрыть и продолжить (core/quiz.js)
  c.mistakes = c.mistakes || {};   // «Мои ошибки» (core/quiz.js)
  c.wrong = c.wrong || {};     // «g:тема» → предложения грамматики с ошибкой: они будут в следующем тесте
  c.tested = c.tested || {};   // слово, глагол («irregular/go») или экран подборки → когда его проверяли в тесте
  return c;
}

export function resetCourse(id) { update((s) => { delete s.courses[id]; }); }

export function dayLog(key) {
  const log = progress().log;
  return log[key] = log[key] || { reviews: 0, fresh: 0, sec: 0 };
}

addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else pull(); });
addEventListener('storage', (e) => { if (e.key === KEY) pull(); });
