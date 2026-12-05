// Статус слова. С 18.11.2026 интервального повторения нет: статус ставит сам человек кнопками на карточке,
// а что и когда тренировать, выбирает на экране 2.2 «Що тренуємо».
// С 05.12.2026 (решение дизайнера) статусов два:
//   new     — «Нові»: все слова, кроме отмеченных «Уже знаю». Слова ходят по кругу: › на новом слове оставляет его новым
//             и отправляет в конец его уровня (карточка { st: 'new', at — когда видели }).
//   learned — «Вивчено»: только «Уже знаю» (на новом слове или на экранах добірок).
// Старые статусы «Важкі» / «Майже вивчені» (hard / almost) считаются новыми.
// Карточка: { st, at — когда отметили, n — сколько раз отмечали, learnedAt — когда стало «Вивчено» }.

const DAY = 86400;
export const BUCKETS = ['new', 'learned'];

// Статус карточки. Карточки до 18.11.2026 (интервалы) переводятся так: выучено или интервал от 21 дня — «Вивчено»,
// от 7 дней — «Майже вивчені», остальные — «Важкі».
export function bucket(card) {
  if (!card) return 'new';
  if (card.st) return card.st === 'learned' ? 'learned' : 'new';
  const ivl = card.ivl || 0;
  return card.known || ivl >= 21 * DAY ? 'learned' : 'new';
}

// Новая карточка со статусом st (предыдущая — чтобы сохранить счётчик и дату «Вивчено»)
export function mark(card, st, now = Date.now()) {
  const was = bucket(card);
  const c = { st, at: now, n: ((card && (card.n || card.reps)) || 0) + 1 };
  if (st === 'learned') c.learnedAt = was === 'learned' && card.learnedAt ? card.learnedAt : now;
  return c;
}
export const markKnown = (now = Date.now()) => mark(null, 'learned', now);

export const isLearned = (card) => bucket(card) === 'learned';
// Для фильтра «Усі / Вчу / Вивчено / Нові» на вкладке «Слова»: «Вчу» — это «Важкі» и «Майже вивчені»
export const status = (card) => { const b = bucket(card); return b === 'new' ? 'fresh' : b === 'learned' ? 'learned' : 'learning'; };
