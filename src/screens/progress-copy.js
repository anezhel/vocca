// 4.2l · «Копия прогресса» (25.12.2026): файл со всем, что хранит приложение, — слова, тесты и настройки по всем языкам.
// Сервера и аккаунтов нет, поэтому перенести прогресс на другой телефон можно только так.
import { html, useRef, useState } from '../../lib/preact-htm.js';
import { t, pn, uiLang, setUiLang } from '../i18n/index.js';
import { getState, toFile, fromFile, replaceWith } from '../core/store.js';
import { dayKey } from '../core/dates.js';
import { isLearned } from '../core/srs.js';
import { SettingsRow, ConfirmSheet } from '../ui/kit.js';
import { SubPage } from './settings.js';

const learnedIn = (s) => Object.values(s.courses).reduce((n, c) => n + Object.values((c && c.cards) || {}).filter(isLearned).length, 0);
const dateOf = (at) => { const d = new Date(at), now = new Date(); return new Intl.DateTimeFormat(uiLang(), { day: 'numeric', month: 'long', ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }) }).format(d); };

// Телефон — системное меню («Сохранить в Файлы», почта, мессенджер), компьютер или браузер без такого меню — скачивание
async function send(file) {
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file] }); return; }
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}

export function ProgressCopy({ back, go, toast }) {
  const input = useRef(null);
  const [copy, setCopy] = useState(null);   // выбранный файл { at, state } — ждёт подтверждения
  const save = () => send(new File([toFile()], `lalis-${dayKey()}.json`, { type: 'application/json' }))
    .then(() => toast(t('copy.saved')), (e) => { if (!e || e.name !== 'AbortError') toast(t('copy.failed')); });   // AbortError — меню закрыли
  const pick = async (e) => {
    const file = e.target.files[0]; e.target.value = ''; if (!file) return;
    const c = fromFile(await file.text().catch(() => ''));
    if (c) setCopy(c); else toast(t('copy.wrong'));
  };
  const restore = () => { replaceWith(copy.state); setUiLang(copy.state.ui, copy.state.tr); go('today', {}, true); toast(t('copy.done')); };   // язык — из копии, тост уже на нём
  return html`<${SubPage} title=${t('settings.copy')} back=${back}>
    <div class="card settings-card">
      <${SettingsRow} icon="download" title=${t('copy.save')} sub=${t('copy.saveSub')} trailing="none" onClick=${save} />
      <${SettingsRow} icon="refresh" title=${t('copy.load')} sub=${t('copy.loadSub')} trailing="none" onClick=${() => input.current.click()} /></div>
    <input ref=${input} type="file" accept=".json,application/json" hidden onChange=${pick} />
    <p class="t-label-14 settings-note">${t('copy.note')}</p>
    ${copy && html`<${ConfirmSheet} title=${t('copy.title')} text=${t('copy.text', { d: dateOf(copy.at), n: pn(learnedIn(copy.state), 'words'), m: learnedIn(getState()) })}
      yes=${t('copy.yes')} no=${t('common.cancel')} onYes=${restore} onNo=${() => setCopy(null)} />`}
  </${SubPage}>`;
}
