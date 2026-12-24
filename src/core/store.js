// Весь прогресс хранится на телефоне (localStorage). Сервер не нужен.
import { CONFIG } from '../config.js';

// Прогресс не должен пропасть (24.12.2026): раз в день при запуске сохраняется копия (BACKUP); если основная запись
// пропала или повреждена, берём копию. Две открытые вкладки не затирают друг друга: каждая подхватывает чужую запись.
const KEY = 'vocca:aura:v1';   // ключ прогресса не меняем при переименовании в Lalis (08.12.2026) — иначе прогресс пропадёт

const fresh = () => ({
  app: 'vocca', v: 2,
  ui: 'system',
  appearance: 'system',   // «Тема» (21.12.2026): light · dark · system — как на телефоне
  practice: 'list',       // вид «Практики» (23.12.2026): list «Список» · mosaic «Мозаика» · lenta «Лента»
  course: null,        // какой язык учим (id пакета)
  onboarded: false,
  autoplay: true,      // «Озвучувати слова»
  relHide: [],         // «Показувати до слова»: какие добірки НЕ показывать в карточке слова (id групп; новые добірки видны сразу)
  reminder: { on: true, time: CONFIG.reminderDefault },   // 1.6 «Нагадування» (уведомлений пока нет)
  courses: {},         // по языкам: настройки и прогресс
  log: {},             // по дням: сколько повторено, новых, секунд
  freezes: { left: 1, week: '' },
});

const BACKUP = KEY + ':copy', DAY = 86400000;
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
  if (s.drillBest) {
    const c = s.courses[s.course || CONFIG.defaultCourse] = s.courses[s.course || CONFIG.defaultCourse] || {};
    c.best = { ...s.drillBest, ...(c.best || {}) };
    delete s.drillBest;
  }
  return s;
}

function load() {
  const raw = readKey(KEY), s = parse(raw);
  let copy = null;
  try { copy = JSON.parse(readKey(BACKUP) || 'null'); } catch (e) { console.warn('lalis: the copy is damaged', e); }
  if (!s) return parse(copy && copy.raw) || fresh();
  lastRaw = raw;
  try {
    if (!copy || Date.now() - copy.at > DAY) localStorage.setItem(BACKUP, JSON.stringify({ at: Date.now(), raw }));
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
  try { const raw = JSON.stringify(state); localStorage.setItem(KEY, raw); lastRaw = raw; dirty = false; } catch (e) { console.warn('lalis: cannot save', e); }
}
const save = () => { dirty = true; clearTimeout(timer); timer = setTimeout(flush, 200); };
const emit = () => subs.forEach((f) => f());

export function update(fn) { fn(state); save(); emit(); }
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
  c.best = c.best || {};       // лучший результат теста: подборка или «g:тема» → число
  c.last = c.last || {};       // прошлый результат теста — для «В прошлый раз — 6 из 10»
  c.mistakes = c.mistakes || {};   // «Мои ошибки» (core/quiz.js)
  c.tested = c.tested || {};   // слово → когда его проверяли в тесте «Выученные слова»
  return c;
}

export function resetCourse(id) { update((s) => { delete s.courses[id]; }); }

export function dayLog(key) {
  if (!state.log[key]) state.log[key] = { reviews: 0, fresh: 0, sec: 0 };
  return state.log[key];
}

addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); else pull(); });
addEventListener('storage', (e) => { if (e.key === KEY) pull(); });
