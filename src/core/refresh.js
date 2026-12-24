// Новая версия приложения скачалась: страницу нужно один раз перезагрузить. Посреди занятия или теста не перезагружаем —
// ждём, пока человек вернётся на вкладку (Практика, Слова, Профіль), иначе раунд теста пропадёт (24.12.2026).
let busy = false, waiting = null;
export function refreshWhenFree(run) { if (busy) waiting = run; else run(); }
export function setBusy(on) { busy = on; if (!busy && waiting) { const run = waiting; waiting = null; run(); } }
