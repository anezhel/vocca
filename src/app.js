// Оболочка приложения: какой экран открыт, нижнее меню, тосты. Экраны перечислены в ROUTES — новый экран = одна строка.
import { html, useState, useEffect, useReducer, useRef } from '../lib/preact-htm.js';
import { CONFIG, feature } from './config.js';
import { COURSES, getCourse, loadCourse, loadRest, isLoaded } from './content/index.js';
import { GROUP_TYPES } from './groups/index.js';
import { getState, subscribe, update, progress } from './core/store.js';
import { setBusy } from './core/refresh.js';
import { dayKey } from './core/dates.js';
import { moveRenamed, moveGroups } from './core/words.js';
import { tts } from './core/tts.js';
import { initHaptics } from './core/haptics.js';
import { setUiLang, t } from './i18n/index.js';
import { Nav, Toast, Button, nextFocus, lastPressed } from './ui/kit.js';
import { Welcome, Course, Paywall, Level, Translations } from './screens/onboarding.js';
import { Today } from './screens/today.js';
import { Topics, TopicList, practiceView } from './screens/topics.js';
import { Lesson } from './screens/lesson.js';
import { Collection, GroupRoute } from './screens/collection.js';
import { Stats } from './screens/stats.js';
import { Words } from './screens/words.js';
import { Settings, RelShow, LevelsPage, PickPage, ReminderPage, ReportPage, AboutPage, PrivacyPage } from './screens/settings.js';
import { ProgressCopy } from './screens/progress-copy.js';
import { DrillPick, GrammarPick } from './screens/drill-pick.js';
import { Drill } from './screens/drill.js';

export const ROUTES = {
  welcome: Welcome, course: Course,                   // 1.1–1.2 первый запуск (дизайн v2, 18.11.2026)
  level: Level, // 1.3 (24.12.2026)
  'start-tr': Translations, // 1.2b — только английский интерфейс и английский курс (24.12.2026)
  paywall: Paywall, // скрыт, пока нет оплаты (features.paywall)
  today: Today, lesson: Lesson,                                       // 2.1 «Практика», 2.3–2.5 занятие (2.2 «Що тренуємо» убран 22.12.2026)
  topics: Topics, topic: TopicList,                                   // 2.1d–2.1g «Подборки» и «Грамматика»: плитки, списки (23.12.2026)
  collection: Collection,                                             // 3.1–3.11 занятие по добіркам
  group: GroupRoute, verbs: GroupRoute,                               // 3.12–3.14 «3 форми дієслів»: групи, картки, тренажер
  stats: Stats,                                                       // 2.6 «Статистика» — вкладка вида «Лента» (24.12.2026)
  words: Words,                                                       // 18
  settings: Settings,                                                 // 10
  'settings-rel': RelShow,                                            // 4.2c «Показувати до слова»
  'drill-pick': DrillPick, drill: Drill, 'grammar-pick': GrammarPick,                              // тест: 3.28 выбор, 3.29–3.39 задания и итог
  'settings-levels': LevelsPage,                                      // 4.2d «Рівні» — галочками, можно несколько
  'settings-pick': PickPage, 'settings-reminder': ReminderPage, 'settings-report': ReportPage,   // 4.2f–4.2h (09.12.2026)
  'settings-about': AboutPage, 'settings-privacy': PrivacyPage,       // блок «Lalis» (10.12.2026)
  'settings-copy': ProgressCopy,   // 4.2l (25.12.2026)
};

const START = ['welcome', 'course', 'start-tr', 'level', 'settings-privacy'];
// Пока слова скачиваются. Долго (слабая связь) — объясняем, что происходит
function Loading({ failed, retry }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const id = setTimeout(() => setSlow(true), 2500); return () => clearTimeout(id); }, []);
  return html`<div class="loading" role="status"><span class="t-brand-wordmark">Lalis</span>${failed ? html`<p class="t-body-16">${t('error')}</p><${Button} variant="dark" label=${t('retry')} onClick=${retry} />`
    : html`<i class="loading__bar"></i>${slow && html`<p class="t-label-14 muted">${t('loadingNote')}</p>`}`}</div>`;
}

let current = null;
// Вкладки меню. «Групи» убраны из меню 16.11.2026: группы — на главной (блоки «В процесі», «Нові», «Пройдені»).
const tabs = () => ['today', feature('wordsTab') && 'words', practiceView() === 'lenta' && 'stats', 'settings'].filter(Boolean);

// «Тема» (21.12.2026): светлая · тёмная · системная (как на телефоне — следим за сменой)
const darkMq = typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)') : null;
export const isDark = () => { const a = getState().appearance || 'system'; return a === 'dark' || a === 'graphite' || (a === 'system' && !!(darkMq && darkMq.matches)); };
if (darkMq) (darkMq.addEventListener ? darkMq.addEventListener('change', () => applyTheme()) : darkMq.addListener(() => applyTheme()));
export function applyTheme() {
  // Тёмная — «Графит» (22.12.2026). 'graphite' — значение пробного пункта (21.12.2026), у кого он остался выбранным — тоже тёмная
  // у вида «Лента» в светлой теме свои цвета, сочнее (23.12.2026)
  const th = isDark() ? 'aura-dark' : practiceView() === 'lenta' ? 'aura-lenta' : 'aura';
  document.documentElement.dataset.theme = th;
  document.documentElement.dataset.mode = th === 'aura-dark' ? 'dark' : 'light';
  try { localStorage.setItem('lalis:theme', th); } catch (e) { /* без хранилища — тема просто не запомнится до загрузки */ }
  const page = getComputedStyle(document.documentElement).getPropertyValue('--bg-page').trim();
  if (page) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', page);
}

export function App() {
  const [, force] = useReducer((x) => x + 1, 0);
  useEffect(() => subscribe(force), []);
  useEffect(() => tts.onChange(force), []);
  useEffect(() => { initHaptics(); }, []);
  // Приложение осталось открытым со вчера: вернулись — «Слов сегодня» и серия дней считаются заново (24.12.2026)
  useEffect(() => {
    let day = dayKey();
    const check = () => { if (document.visibilityState === 'visible' && day !== dayKey()) { day = dayKey(); force(); } };
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  const s = getState();
  setUiLang(s.ui, s.tr);
  useEffect(applyTheme, [s.appearance, s.practice]);

  const course = getCourse(s.course || CONFIG.defaultCourse);
  current = course;
  const variant = progress(course.id).variant;   // «США» или «Британия»: смена загружает слова заново
  const [loading, setLoading] = useState(!isLoaded(course, variant));
  const [failed, setFailed] = useState(false);
  const fetchCourse = () => {
    setFailed(false);
    if (isLoaded(course, variant)) return;
    setLoading(true);
    // не загрузился (нет интернета) — остаёмся на прежнем языке, прогресс обоих языков на месте; первый запуск — кнопка «Повторить»
    loadCourse(course, GROUP_TYPES, variant).then(() => { setLoading(false); force(); }).catch((e) => {
      console.warn('lalis: course', course.id, e);
      if (course.loaded) { update(() => { progress(course.id).variant = course.variant; }); setLoading(false); toast(t('error')); return; }
      const old = COURSES.find((c) => c.loaded);
      if (old) { update((st) => { st.course = old.id; }); setLoading(false); toast(t('error')); } else setFailed(true);
    });
  };
  useEffect(fetchCourse, [course.id, variant]);
  useEffect(() => { if (course.loaded) { moveRenamed(course); moveGroups(course); } }, [course.id, loading, s.restored]);

  const [stack, setStack] = useState(() => [{ name: s.onboarded && s.course ? 'today' : 'welcome', n: 0 }]);
  const [msg, setMsg] = useState(null);
  const timer = useRef(0);
  const route = stack[stack.length - 1];

  const isTab = tabs().includes(route.name);

  const go = (name, params = {}, replace = false) => {
    const next = { name, ...params, n: Date.now() };
    route.pressed = lastPressed(); nextFocus(null);   // «Назад» вернёт курсор VoiceOver на эту кнопку
    if (tabs().includes(name) && !params.pick) setStack([next]);
    else setStack(replace ? [...stack.slice(0, -1), next] : [...stack, next]);
    scrollTo(0, 0);
  };
  const back = () => { nextFocus((stack[stack.length - 2] || {}).pressed); setStack(stack.length > 1 ? stack.slice(0, -1) : [{ name: 'today', n: Date.now() }]); scrollTo(0, 0); };
  // action — кнопка в тосте ({ label, run }), напр. «Отменить» после «Уже знаю» (21.12.2026); с кнопкой тост держится дольше
  const toast = (text, action = null) => { setMsg({ text, action }); clearTimeout(timer.current); timer.current = setTimeout(() => setMsg(null), action && action.run ? 2600 : 2200); };

  // «Уже знаю» (21.12.2026): закрывается само или по стрелкам «‹» / «›» (касание не перехватываем — переход тоже срабатывает)
  useEffect(() => {
    if (!(msg && msg.action && msg.action.run)) return;
    const off = (e) => { if (e.target.closest && e.target.closest('.nav-arrow')) { clearTimeout(timer.current); setMsg(null); } };
    document.addEventListener('pointerdown', off, true);
    return () => document.removeEventListener('pointerdown', off, true);
  }, [msg]);
  useEffect(() => { setBusy(!isTab || !s.onboarded); }, [route.name, s.onboarded]);
  const ready = !loading && isLoaded(course, variant);
  // Второй язык перевода и предложения для тестов скачиваются последними: пришли — обновляем экран. Тест открыли раньше — ждём
  const full = !!course.tests, waiting = ready && route.name === 'drill' && !full;
  useEffect(() => {
    if (!ready || full) return;
    loadRest(course).then(force, () => { if (waiting) { toast(t('error')); back(); } });
  }, [ready, full, waiting, variant, s.ui, s.tr]);
  // Первый запуск словам не мешает: шаги 1.1–1.3 открываются сразу, слова в это время скачиваются
  if (!ready && !(START.includes(route.name) && !s.onboarded)) return html`<${Loading} failed=${failed} retry=${fetchCourse} />`;
  if (waiting) return html`<${Loading} />`;
  const Screen = ROUTES[route.name] || Today;
  // Тост — ПЕРВЫМ и в постоянной обёртке: иначе при смене экрана Preact переставляет его узел в DOM, и CSS-анимация
  // проигрывается заново («Уже знаю» открывался снова на следующем слове, 21.12.2026)
  return html`
    <div class="toast-host" role="status">${msg && html`<${Toast} key=${msg.text} text=${msg.text} action=${msg.action} onAction=${() => { clearTimeout(timer.current); setMsg(null); msg.action.run(); }}
      onClose=${() => { clearTimeout(timer.current); setMsg(null); }} />`}</div>
    <${Screen} key=${route.name + route.n} course=${course} route=${route} go=${go} back=${back} toast=${toast} />
    ${isTab && s.onboarded && html`<${Nav} active=${route.name} onNav=${(x) => { go(x); nextFocus('keep'); }} tabs=${tabs()} />`}`;
}
