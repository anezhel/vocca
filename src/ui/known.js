// Подтверждение после «Уже знаю» (21.12.2026): тост «слово — в выученных» с кнопкой «Отменить» — вернуть слова в новые.
import { t } from '../i18n/index.js';
import { wordById, shown, returnToLearning } from '../core/words.js';

// undo — своя отмена (в занятии — через reanswer, чтобы сошлась статистика занятия); без неё — returnToLearning
export function knownToast(course, toast, ids, undo = null) {
  if (!toast || !ids || !ids.length) return;
  const names = ids.map((id) => wordById(course, id)).filter(Boolean).map((w) => shown(course, w)).map((x) => x.charAt(0).toUpperCase() + x.slice(1));   // как на карточке: «Hello»
  const w = names.length > 3 ? names.slice(0, 3).join(', ') + '…' : names.join(', ');
  // Две строки (21.12.2026): слово крупно, под ним «Добавлено в выученные»
  toast(t(ids.length > 1 ? 'lesson.knownToastMany' : 'lesson.knownToast'),
    { title: w, label: t('lesson.undo'), run: () => { if (undo) undo(); else ids.forEach((id) => returnToLearning(course, id)); toast(t('lesson.knownUndone', { w }), { top: true }); } });
}
