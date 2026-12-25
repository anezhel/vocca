// Запуск: загрузить слова выбранного языка, показать приложение, включить работу без интернета.
import { html, render } from '../lib/preact-htm.js';
import { CONFIG } from './config.js';
import { getCourse, loadCourse, loadRest } from './content/index.js';
import { GROUP_TYPES } from './groups/index.js';
import { getState, flush, progress } from './core/store.js';
import { refreshWhenFree } from './core/refresh.js';
import { watchTextSize } from './core/textsize.js';
import { setUiLang } from './i18n/index.js';
import { App, applyTheme } from './app.js';

const s = getState();
setUiLang(s.ui, s.tr);
applyTheme();
watchTextSize();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

// Экран открываем сразу: первый запуск и заставка слов не ждут
const root = document.getElementById('app');
root.replaceChildren();   // убрать заставку из index.html
render(html`<${App} />`, root);
const first = getCourse(s.course || CONFIG.defaultCourse);
const words = loadCourse(first, GROUP_TYPES, progress(first.id).variant).then(loadRest).catch(() => {});

// Работа без интернета: sw.js кладёт приложение в кэш телефона. Включаем после слов, всех переводов и тестов, чтобы не делить с ними слабую связь.
// При обновлении скачиваются только изменившиеся файлы (список с отпечатками — в sw.js).
// Обновление: при запуске и при каждом возвращении в приложение проверяем, нет ли новой версии на сайте.
// Новая версия скачивается в фоне и сразу берёт управление — тогда страница один раз перезагружается сама,
// и на телефоне сразу новая версия (раньше она появлялась только после полного перезапуска приложения).
// Во время занятия или теста перезагрузка ждёт возвращения на вкладку (core/refresh.js).
if ('serviceWorker' in navigator && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  const hadOld = !!navigator.serviceWorker.controller;   // первый запуск — перезагружать не нужно
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadOld || reloading) return;
    reloading = true;
    refreshWhenFree(() => { flush(); location.reload(); });
  });
  words.then(() => navigator.serviceWorker.register('./sw.js')).then((reg) => {
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
    addEventListener('focus', check);
  }).catch((e) => console.warn('sw', e));
}
