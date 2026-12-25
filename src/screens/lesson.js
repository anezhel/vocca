// Занятие «Вчити слова» (с 18.11.2026): очередь собирается по выбору на 2.2 «Що тренуємо».
// 2.3 — новое слово (‹ · «Уже знаю» · ›; › — слово остаётся новым и уходит в конец круга), 2.4 — повторение выученных (‹ · «Повернути в нові» · ›), в конце 2.5 итог.
// Свайп вправо — предыдущая карточка (и с итога 2.5 — последняя), влево — обратно вперёд. На пройденной карточке выбранный
// ответ ярче, остальные бледнее; другой ответ меняет статус слова (reanswer) и ведёт к следующей карточке.
import { html, useState, useEffect } from '../../lib/preact-htm.js';
import { CONFIG } from '../config.js';
import { t, L, plural, pn, uiLang } from '../i18n/index.js';
import { getState } from '../core/store.js';
import { startLesson, answer, reanswer, finishLesson, learnPrefs, levelsLeft } from '../core/session.js';
import { wordById, ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Button, SpeakButton, LevelTag, Overline, Example, markRegExp, ConfirmSheet, useSwipe, enterCls, cx, Icon, Note, hideTrCls, revealTr, TrLines, BigWord, Chip, asHead, textLang } from '../ui/kit.js';
import { Ring } from '../groups/done.js';
// Ссылка «Граматика» под примером — только у курса с грамматикой (у латышского её пока нет, 11.12.2026)
const gramOn = () => !!getCourse(getState().course).grammar;
import { VerbCard, VerbExamplesCard } from '../groups/irregular.js';
import { LEVELS, exShown, getCourse } from '../content/index.js';
import { phraseForms } from '../core/forms.js';
import { knownToast } from '../ui/known.js';
import { formsFor, FormChips, FormTiles } from '../ui/word-forms.js';
import { LevelDone, learnMore, range } from './level-done.js';

export function Lesson({ course, route, go, back , toast }) {
  const [lesson] = useState(() => startLesson(course, route.prefs || learnPrefs(course)));
  const [, redraw] = useState(0);
  const [sheet, setSheet] = useState(null);
  const [view, setView] = useState(null);     // индекс в lesson.history — смотрим пройденную карточку; null — текущая
  const [enter, setEnter] = useState(null);   // откуда въезжает карточка после свайпа
  const item = lesson.queue[0];
  const hist = lesson.history;
  const undoKnown = (e) => () => { reanswer(course, lesson, e, 'new'); redraw((n) => n + 1); };   // «Отменить» в окне «Уже знаю»
  const show = (i, dir) => { setView(i); setEnter(dir); scrollTo(0, 0); };
  const at = view == null ? hist.length : view;
  // Ответ на текущую карточку; dir — откуда въедет следующая ('right' — свайпом / стрелкой ›)
  const answerCur = (st, dir = null) => { answer(course, lesson, item, st); lesson.queue.shift(); setEnter(dir); redraw((n) => n + 1); scrollTo(0, 0); };
  // › и свайп влево на текущей карточке — одно и то же: новое слово → Важкі, повторение → на ступень выше
  const forward = () => answerCur(item.kind === 'new' ? 'new' : 'learned', 'right');   // новое — остаётся новым и уходит в конец круга; повторение — «помню»
  // Свайп в обе стороны без ограничений (решение дизайнера, 25.11.2026): вперёд можно и с карточки, которую ещё не прошли —
  // как ›. Раньше вперёд листались только уже пройденные карточки.
  useSwipe(at > 0 && !sheet ? () => show(at - 1, 'left') : null,
    sheet ? null : view != null ? () => show(view + 1 < hist.length ? view + 1 : null, 'right') : item ? forward : null);

  useEffect(() => { if (!item && !lesson.finished && lesson.total) { lesson.finished = true; finishLesson(lesson); redraw((n) => n + 1); } }, [item]);
  if (!lesson.total) return html`<${LevelDone} course=${course} go=${go} />`;
  const bar = { onClose: () => (lesson.done ? setSheet('exit') : back()), total: lesson.total, eye: true };
  // «⋯» — меню слова: обране, сховати переклад, повідомити про помилку (решение дизайнера, 04.12.2026; макеты 2.4d, 2.4e)
  const menus = () => null;   // меню «⋯» убрано 05.12.2026: вместо него кнопка «Сховати / Показати переклад», «Повідомити про помилку» — в настройках
  const exit = sheet === 'exit' && html`<${ConfirmSheet} title=${t('lesson.exitTitle')} text=${t('lesson.exitText')} yes=${t('lesson.exit')} no=${t('lesson.stay')}
      onYes=${() => { lesson.finished = true; finishLesson(lesson); go('today', {}, true); }} onNo=${() => setSheet(null)} />`;

  // Пройденная карточка: тот же вид, выбранный ответ ярче; другой ответ меняет статус, дальше — следующая карточка
  if (view != null) {
    const e = hist[view];
    const w = wordById(course, e.item.id);
    // «Уже знаю» и «Учить снова» на новом слове — остаёмся на этой карточке (21.12.2026); остальные ответы — дальше, как раньше
    const onAnswer = (st) => {
      const was = e.st, isNew = e.item.kind === 'new';
      reanswer(course, lesson, e, st);
      if (isNew && st === 'learned' && was !== 'learned') { knownToast(course, toast, [e.item.id], undoKnown(e)); redraw((n) => n + 1); return; }
      if (isNew && was === 'learned' && st === 'new') { redraw((n) => n + 1); return; }
      show(view + 1 < hist.length ? view + 1 : null, null);
    };
    return html`<${WordCard} key=${'h' + view} course=${course} w=${w} lesson=${lesson} bar=${{ ...bar, done: view, count: `${view + 1} / ${lesson.total}` }}
      item=${e.item} chosen=${e.st} enter=${enter} onAnswer=${onAnswer}
      onPrev=${view > 0 ? () => show(view - 1, 'left') : null} onNext=${() => show(view + 1 < hist.length ? view + 1 : null, 'right')} />${exit}${menus(w)}`;
  }
  if (!item) return html`<${Summary} course=${course} lesson=${lesson} go=${go} enter=${enter} />`;

  const w = wordById(course, item.id);
  if (!w) { lesson.queue.shift(); lesson.total--; redraw((n) => n + 1); return null; }
  // «Уже знаю» — окно с «Отменить»; на следующее слово НЕ переходим (21.12.2026): остаёмся на этой карточке (уже как пройденной),
  // дальше — по «›». Остальные ответы — как раньше.
  const onAnswer = (st) => {
    if (st === 'learned' && item.kind === 'new') {
      answer(course, lesson, item, st); lesson.queue.shift();
      const e = lesson.history[lesson.history.length - 1];
      knownToast(course, toast, [item.id], undoKnown(e));
      setView(lesson.history.length - 1); setEnter(null); return;
    }
    answerCur(st);
  };
  // key = 'h' + индекс: после «Уже знаю» карточка остаётся той же (без перемонтирования и повторной озвучки, 21.12.2026)
  // › на новой карточке — начать учить слово (→ Важкі; с 25.11.2026, раньше — дальше без ответа), ‹ — к предыдущей карточке
  return html`<${WordCard} key=${'h' + hist.length} course=${course} w=${w} lesson=${lesson} bar=${{ ...bar, done: lesson.done }} item=${item} enter=${enter} onAnswer=${onAnswer}
    onPrev=${hist.length ? () => show(hist.length - 1, 'left') : null} onNext=${forward} />
    ${exit}${menus(w)}`;
}

// › на повторении — «помню»: статус на ступень выше (Важкі → Майже вивчені → Вивчено)

const counter = (lesson) => `${Math.min(lesson.done + 1, lesson.total)} / ${lesson.total}`;
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

// 2.3 · Нове слово / 2.4 · Повторення (макет 19.11.2026): серый фон с лавандовым и розовым пятнами. Белая карточка слова:
// вверху тег уровня и «НОВЕ СЛОВО» / «ПОВТОРЕННЯ», слово Word/XL, транскрипция, озвучка (серый круг), перевод; часть речи не показываем.
// Если слово есть в добірках — их карточки сразу под словом (relatedOf ниже). Дальше «Приклади» и «Пояснення слова»,
// в конце — «Порівняй» и «У чому різниця» из добірок; карточки через 16 px.
function WordCard({ course, w, lesson, bar, item, chosen, enter, onAnswer, onPrev, onNext }) {
  const lang = ttsLang(course);
  const word = w.w;
  useEffect(() => { if (getState().autoplay) tts.speak(word, lang); }, [w.id]);
  const isNew = item.kind === 'new';
  // «Показувати до слова» в настройках (29.11.2026): скрытые добірки и «3 форми дієслів» в карточке слова не показываем
  const hide = getState().relHide || [];
  const rel = relatedOf(course, w).filter((r) => !hide.includes(r.g.id));
  const verb = hide.includes('irregular') ? null : irregularOf(course, w);
  // Латышский (25.12.2026): род и формы — прямо на карточке слова; отдельной карточки «3 формы глагола» под ней тогда нет, примеры к ней остаются
  const F = formsFor(course, w, hide);
  // Есть и свои примеры слова, и примеры добірок — отдельного «Приклади» нет: свои примеры идут первыми в «Приклади · Порівняй» (20.11.2026)
  const ownEx = !verb && w.ex.length > 0;
  // «Пояснення слова» — после всех примеров, перед «У чому різниця» (решение дизайнера, 25.11.2026; раньше — сразу после карточек слова)
  const def = w.def && html`<div class="card card--lesson card--def"><${Overline}>${t('lesson.meaning')}</${Overline}>
      ${w.def.en && html`<p class="t-body-16-medium" lang=${lang}>${w.def.en}</p>`}<p class="t-label-14 muted">${L(w.def)}</p></div>`;
  const relEx = rel.some((r) => r.ex.length > 0);
  // Нижний ряд (25.11.2026): ‹ · кнопка · › — как в добірках (макет 3.8): все 48, стрелки чёрные 72, кнопка лавандовая. Новое слово: «Уже знаю» → Вивчено, › = начать учить (→ Важкі).
  // Повторение: «Вивчати знов» (RU «Учить снова»; было «Повернути у вивчення») → Важкі, › = помню (Важкі → Майже вивчені → Вивчено). Раньше: «Важко» · «Легко» · «Вивчено».
  // На пройденной карточке (вернулись назад) все кнопки активные, как обычно (решение дизайнера, 25.11.2026; раньше невыбранные бледнели).
  const bottom = html`<div class="row-arrows row-arrows--compact">
      <button class="nav-arrow" disabled=${!onPrev} onClick=${onPrev} aria-label=${t('lesson.prevWord')}><${Icon} name="chevron-left" size=${22} /></button>
      ${isNew && chosen !== 'learned' ? html`<${Button} variant="secondary" label=${t('lesson.alreadyKnow')} onClick=${() => onAnswer('learned')} />`
        : html`<${Button} variant="secondary" label=${t('lesson.backToNew')} onClick=${() => onAnswer('new')} />`}
      <button class="nav-arrow" onClick=${onNext} aria-label=${t('lesson.nextWord')}><${Icon} name="chevron-right" size=${22} /></button></div>`;
  // «Сховати переклад» (меню «⋯», 04.12.2026): переводы размыты, нажатие на размытый — показать
  // «Сховати переклад» (05.12.2026): переводов не видно совсем; нажатие на пример — перевод этого примера,
  // на другую карточку (слово, связанные слова) — переводы этой карточки. Остальные остаются скрытыми.
  return html`<${Screen} cls=${cx('screen--lesson', hideTrCls(), enterCls(enter))} tone="today" bottom=${bottom} onClick=${revealTr}>
    <${TopBar} onClose=${bar.onClose} total=${bar.total} done=${bar.done + 1} count=${bar.count || counter(lesson)} sound eye=${bar.eye} />
    <div class="word-pair">
      <div class="card word-main">
        ${/* у нового слова рядом с уровнем подписи нет — только тег (решение дизайнера, 03.12.2026); у повторения «ПОВТОРЕННЯ» осталось */ ''}
        <div class="word-main__top"><span class="word-main__tags"><${LevelTag} lvl=${w.lvl} size="m" />${F && html`<${FormChips} F=${F} labels=${course.formLabels} />`}</span>${!isNew && html`<${Overline} h=${0}>${t('lesson.cardReview')}</${Overline}>`}</div>
        <div class="new-head"><div class="new-head__text">
          <${BigWord} text=${word.charAt(0).toUpperCase() + word.slice(1)} h=${1} lang=${lang} />
          ${w.ipa && html`<div class="t-label-16-regular muted" aria-hidden="true">/${w.ipa}/</div>`}</div>
          <${SpeakButton} text=${word} lang=${lang} /></div>
        <div class="t-translation-m tr"><${TrLines} text=${L(w.tr)} cap /></div>
        ${F && F.tiles.length > 0 && html`<${FormTiles} F=${F} labels=${course.formLabels} lang=${lang} />`}
      </div>
      ${verb && !F && html`<span class="word-pair__link t-label-12-medium" ...${asHead(2)}>${t('lesson.formsLink')}</span><${VerbCard} v=${verb} lang=${lang} compact />`}
      ${rel.map((r) => html`<${RelCard} r=${r} lang=${lang} w=${w.w} />`)}
    </div>
    <${Examples} w=${w} rel=${rel} verb=${verb && verb.ex.length > 0 ? verb : null} own=${ownEx ? exShown(w) : null} ownCard=${ownEx && !relEx} def=${def} />
  </${Screen}>`;
}

// Слово занятия есть в добірках (19.11.2026, порядок — по макету 2.3a): сразу под карточкой слова — карточки всех его добірок,
// как на 2.3 «≈ синоніми»: чёрная плашка («≈ синоніми», «↔ антоніми», «≠ не плутай», «+ частка», «+ make»…) и белая карточка
// со словами — слово, транскрипция, перевод, озвучка. Потом «Приклади» и «Пояснення слова» самого слова, а в самом низу —
// общие «Порівняй» (примеры из добірок) и «У чому різниця» (пояснения из добірок), см. RelMore. Добірки — все, кроме «Спільнокореневі» (решено так)
// и «3 форми дієслів» (у неё своя карточка выше). Несколько строк одной добірки для слова (look after, look for…) — в один блок.
// Порядок карточек (решение дизайнера, 08.12.2026): слово → 3 формы глагола → + частица → степени сравнения → синонимы → сильнее → формальнее → антонимы → всё остальное
// (антонимы — после «сильнее» и «формальнее» с 10.12.2026)
export const REL_ORDER = ['phrasal', 'comparatives', 'synonyms', 'strong-adjectives', 'formal', 'antonyms', 'confusing', 'false-friends', 'similar', 'prepositions', 'make-do', 'adj-prepositions', 'noun-prepositions', 'plurals', 'numbers', 'linkers', 'collocations', 'intensifiers', 'hedging', 'pronouns', 'idioms'];
// Связанные слова одной добірки (из всех её строк для этого слова) — по уровню, от простого к сложному: A1 → C2,
// без уровня — в конце (решение дизайнера, 25.11.2026; раньше — в порядке строк таблицы: A1, A2, B1, A2…).
// Примеры — к каждому связанному слову и в том же порядке (раньше — первые 4 из всех строк, и у look из 12 фразовых
// примеры были только к 4). Пример к слову находим по выделенной [фразе] или по форме слова в предложении;
// не нашли — по месту в строке (ex1 ↔ to1 или ex1 — само слово, ex2 ↔ to1). Примеры с самим словом — первыми.
const LVL_RANK = (l) => { const i = LEVELS.indexOf(l); return i < 0 ? LEVELS.length : i; };
const exTarget = (e, j, it) => {
  // разорванный фразовый глагол: «[put] the milk [back]» → put back (все выделенные куски через пробел; 25.11.2026)
  const parts = [...(e.en || '').matchAll(/\[([^\]]+)\]/g)].map((x) => x[1]);
  const key = parts.length ? parts.join(' ').toLowerCase().replace(/’/g, "'") : null;
  // сначала точное совпадение (your / yours), потом формы (gave up → give up)
  const hit = key ? it.targets.find((tg) => tg.w && tg.w.toLowerCase() === key) || it.targets.find((tg) => tg.w && phraseForms(tg.w.toLowerCase()).has(key)) : null;
  if (hit || key === (it.w || '').toLowerCase()) return hit || null;
  // выделено, но форма не узналась ([broke the world record] → break a record) — слот из таблицы (groups/relation.js)
  if (key && !it.mirror && e.slot >= 0 && it.targets[e.slot]) return it.targets[e.slot];
  if (it.ex.length === it.targets.length) return it.targets[j];
  if (it.ex.length === it.targets.length + 1) return j ? it.targets[j - 1] : null;
  return null;
};
// Зеркальные добірки (07.12.2026): если house → home «не плутай», то и у home есть карточка «не плутай» с house.
// Своей строки у слова нет — собираем её из чужих строк, где слово стоит целью: цель — слово той строки,
// примеры и пояснение — те же. Для «сильніше», «формальніше» и т.п. не зеркалим — там направление важно.
const MIRROR = new Set(['synonyms', 'antonyms', 'confusing', 'similar', 'word-family']);
const mirrorItems = (g, word) => (g.items || []).filter((it) => it.targets.some((tg) => (tg.w || '').toLowerCase() === word))
  .map((it) => ({ ...it, mirror: true, w: word, targets: [{ w: it.w, ipa: it.ipa, lvl: it.lvl, tr: it.tr }] }));
export function relatedOf(course, w) {
  const word = (w.w || '').toLowerCase();
  return REL_ORDER.map((id) => course.groupList.find((g) => g.id === id)).filter(Boolean).map((g) => {
    let items = (g.items || []).filter((i) => (i.w || '').toLowerCase() === word);
    if (!items.length && MIRROR.has(g.id)) items = mirrorItems(g, word);
    if (!items.length) return null;
    const seen = new Map(), targets = [], baseEx = [];
    for (const it of items) for (const tg of it.targets) {
      const key = (tg.w || (tg.tr && L(tg.tr)) || '').toLowerCase();
      if (key && !seen.has(key)) { const slot = { tg, ex: [] }; seen.set(key, slot); targets.push(slot); }
    }
    if (!targets.length) return null;
    for (const it of items) it.ex.forEach((e, j) => {
      const tg = exTarget(e, j, it);
      const slot = tg && seen.get((tg.w || (tg.tr && L(tg.tr)) || '').toLowerCase());
      (slot ? slot.ex : baseEx).push(e);
    });
    const sorted = targets.map((x, i) => ({ ...x, i })).sort((a, b) => LVL_RANK(a.tg.lvl) - LVL_RANK(b.tg.lvl) || a.i - b.i);
    return { g, link: items[0].link, targets: sorted.map((x) => x.tg), ex: [...baseEx, ...sorted.flatMap((x) => x.ex)], baseEx, slots: sorted,
      notes: items.map((it) => it.note).filter(Boolean), hl: [w.w, ...sorted.map((x) => x.tg.w).filter(Boolean)] };
  }).filter(Boolean);
}

// chipFor — своя подпись для части слов добірки (числа: «родственные числа», а не «как читать»; 07.12.2026)
const chipOf = (r, w) => (r.g.chipFor && r.g.chipFor.words.includes((w || '').toLowerCase()) ? r.g.chipFor.chip : r.g.chip);
const RelCard = ({ r, lang, w }) => html`<span class="word-pair__link t-label-12-medium" ...${asHead(2)} lang=${textLang(L(chipOf(r, w), { link: r.link }))}><${Chip} text=${L(chipOf(r, w), { link: r.link })} /></span>
  <div class="card syn-card">${r.targets.map((s) => html`<div class="syn-row">${s.w && s.lvl && html`<span class="syn-row__lvl t-label-11" data-level=${s.lvl}>${s.lvl}</span>`}<div class="syn-row__text">
    <span class="t-word-m" lang=${s.w && lang}>${s.w || L(s.tr)}</span>${s.w && s.ipa && html`<span class="t-label-14 muted" aria-hidden="true">/${s.ipa}/</span>`}
    ${s.w && s.tr && L(s.tr) && html`<span class="t-label-14 muted tr"><${TrLines} text=${L(s.tr)} /></span>`}</div>
    ${s.w && html`<${SpeakButton} text=${s.w} lang=${lang} />`}</div>`)}</div>`;

// «Порівняй» и «У чому різниця» — по одной карточке на все добірки слова, в самом низу (макет 2.3a, 19.11.2026).
// Примеры всех добірок подряд; пример только с самим словом («They live in a big house», «This is a big box») — один раз.
// Подписи: одна добірка — её собственные («Як запам’ятати», «Чому саме make»…; «Приклади» — с названием добірки,
// чтобы не путать с примерами слова), несколько добірок — общие «Порівняй» и «У чому різниця».
// все выделенные куски через пробел: «It's hard to [get] my idea [across]» — это get across, а не get (26.11.2026)
// Пояснения нескольких добірок: само слово описано один раз (07.12.2026; было «come — прийти…» и «come — двигаться…»).
// Блок «word — …» (до следующей строки «другое слово — …»); описания самого слова берём из одного пояснения — самого подробного.
const HEAD = /^[A-Za-zÀ-ɏ][^—\n]{0,40} — /;   // латиница с диакритикой — латышский (ēdiens, ātri; 11.12.2026)
// eng — пояснения на английском (латышский курс): после «слово — » латиница, но это описание, а не формы
export function oneDef(texts, word, eng) {
  const key = (word || '').toLowerCase() + ' — ';
  // «good — better — best» (формы) — не описание слова, его не трогаем
  const isOwn = (line) => line.toLowerCase().startsWith(key) && (eng || !/^[A-Za-zÀ-ɏ]/.test(line.slice(key.length)));
  const split = (t) => t.split('\n').reduce((bl, line) => { if (!bl.length || HEAD.test(line)) bl.push([]); bl[bl.length - 1].push(line); return bl; }, []);
  const all = texts.map(split);
  const own = all.flatMap((bls, i) => bls.map((b, j) => ({ i, j, len: b.join(' ').length, own: isOwn(b[0]) }))).filter((x) => x.own);
  // описания из одного пояснения оставляем все (у слова может быть несколько значений: free — свободный, free — бесплатный);
  // из нескольких пояснений — то, где описание слова подробнее всего
  if (!own.length) return texts;
  const sum = new Map(); own.forEach((x) => sum.set(x.i, (sum.get(x.i) || 0) + x.len));
  const keepI = [...sum].reduce((a, b) => (b[1] > a[1] ? b : a))[0];
  // само слово — первым в своём пояснении (на странице free: сначала free, потом busy; 08.12.2026)
  const ownFirst = (bls) => [...bls.filter((b) => isOwn(b[0])), ...bls.filter((b) => !isOwn(b[0]))];
  return all.map((bls, i) => (i === keepI ? ownFirst(bls) : bls.filter((b) => !isOwn(b[0]))).map((b) => b.join('\n')).join('\n'))
    .filter((t) => t.trim());
}
// Порядок в «В чём разница» — как в карточках и примерах (решение дизайнера, 08.12.2026): сначала само слово (все значения),
// потом связанные слова в том же порядке, что карточки (+ частка → ступені → синоніми → антоніми…, внутри — по уровню).
// Вступление без «слово — …» остаётся в начале своего пояснения. Слово из двух добірок описано один раз — в первой.
// trs — переводы, которые показаны на странице: { слово: «перевод на карточке» } (09.12.2026). Описываем только эти значения:
// на странице near у close — только «близкий» (карточка), без «закрывать»; у самого слова — значения из перевода наверху, в том же порядке.
// Для каждого значения карточки берём лучшие описания: точно то же значение → общее слово → общий корень (4 буквы).
// Ни одно описание не совпало — оставляем первое.
const toks = (s) => ((s || '').toLowerCase().match(/[a-zа-яёіїєґ’']{3,}/g) || []);
const norm = (s) => toks(s).join(' ');
const tier = (def, m) => (norm(def) === norm(m) ? 3 : toks(def).some((x) => toks(m).includes(x)) ? 2
  : toks(def).some((x) => toks(m).some((y) => y.slice(0, 4) === x.slice(0, 4))) ? 1 : 0);
const meaningIx = (def, tr) => { const ms = (tr || '').split(';'); let best = -1, bt = 0; ms.forEach((m, i) => { const t = tier(def, m); if (t > bt) { bt = t; best = i; } }); return best; };
export function orderDef(texts, word, targets, trs, eng) {
  const key = (word || '').toLowerCase();
  const headOf = (b) => { const m = (b[0] || '').match(HEAD); return m ? m[0].slice(0, -3).trim().toLowerCase() : null; };
  const isOwn = (b) => headOf(b) === key && (eng || !/^[A-Za-zÀ-ɏ]/.test((b[0] || '').slice(key.length + 3)));   // «hot — hotter — hottest» — формы, не описание
  const tix = (b) => {
    const h = headOf(b); if (!h) return -1;
    const i = targets.findIndex((t) => { const x = (t || '').toLowerCase(); return h === x || h.split(/ і | и | and |, | \/ /).includes(x); });
    return i < 0 ? targets.length : i;
  };
  const split = (t) => t.split('\n').reduce((bl, line) => { if (!bl.length || HEAD.test(line)) bl.push([]); bl[bl.length - 1].push(line); return bl; }, []);
  let all = texts.map(split);
  const defOf = (b) => (b[0] || '').replace(HEAD, '').replace(/\.\s*$/, '');
  if (trs) {
    const heads = {};
    all.forEach((bls) => bls.forEach((b) => { const h = headOf(b); if (h && trs[h] != null && (h !== key || isOwn(b))) (heads[h] = heads[h] || []).push(b); }));
    const drop = new Set();
    for (const [h, bs] of Object.entries(heads)) {
      const hit = new Set();
      for (const m of trs[h].split(';')) { const sc = bs.map((b) => tier(defOf(b), m)); const top = Math.max(0, ...sc); if (top) bs.forEach((b, i) => sc[i] === top && hit.add(b)); }
      (hit.size ? bs.filter((b) => !hit.has(b)) : bs.slice(1)).forEach((b) => drop.add(b));
    }
    all = all.map((bls) => bls.filter((b) => !drop.has(b)));
  }
  let own = all.flatMap((bls) => bls.filter(isOwn));
  if (trs && trs[key]) own = own.map((b, j) => ({ b, j, k: meaningIx(defOf(b), trs[key]) })).sort((a, c) => (a.k - c.k) || (a.j - c.j)).map((x) => x.b);
  // слово из двух добірок (boiling — синоніми и сильні слова) описываем один раз — в первой
  // описываем только слова, которые есть на странице (само слово и слова карточек; 08.12.2026): в зеркальной карточке
  // after ↔ before строка before → after, later — later на странице after нет, его описание убираем.
  // make в «make the bed» — часть слова карточки, остаётся.
  const tw = targets.map((t) => (t || '').toLowerCase()).filter(Boolean);
  const shown = (b) => { const h = headOf(b); if (!h || h === key) return true;
    const words = ' ' + (h.match(/[\p{L}’']+/gu) || []).join(' ') + ' ';   // «quiet /ˈkwaɪ.ət/, quite /kwaɪt/» → quiet quite
    return words.includes(' ' + key + ' ') || tw.some((t) => words.includes(' ' + t + ' ') || t.split(' ').includes(h)); };
  const seen = new Set();
  const rest = all.map((bls) => { const here = new Set(); const out = bls.filter((b) => { const h = headOf(b); if (isOwn(b) || !shown(b) || (h && seen.has(h))) return false; if (h) here.add(h); return true; }); here.forEach((h) => seen.add(h)); return out; })
    .map((bls) => bls.map((b, j) => ({ b, j, k: tix(b) }))
    .sort((a, c) => (a.k < 0 || c.k < 0 ? a.j - c.j : a.k - c.k || a.j - c.j)).map((x) => x.b.join('\n')).join('\n')).filter((t) => t.trim());
  return own.length ? [own.map((b) => b.join('\n')).join('\n'), ...rest] : rest;
}
const marked = (en) => [...(en || '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).join(' ').toLowerCase();
// own — свои примеры слова (когда есть и примеры добірок): идут первыми, одинаковые предложения — один раз,
// заголовок — «Приклади · Порівняй» (одна добірка: «Приклади · <её подпись>», а если подпись и так «Приклади» — «Приклади · <добірка>»).
const plain = (en) => (en || '').replace(/[[\]]/g, '').trim().toLowerCase();
// Примеры (решение дизайнера, 25.11.2026): ровно одно предложение с самим словом — первым, и по одному на каждое связанное
// слово (синоним, антоним, сталий вираз…) — в том порядке, что и слова в карточках. Предложение для самого слова — своё
// из words.tsv, где нет связанных слов (photo: не «Can you take a photo of us?» — это пример к take a photo); своего нет —
// пример добірки, где выделено само слово. В предложении самого слова выделено только оно. Раньше шли все свои примеры
// и все примеры добірок (у photo — два примера к take a photo и ни одного просто к photo).
export function lessonExamples(rel, w, own, skipBase) {
  const base = (w.w || '').toLowerCase();
  const tws = rel.flatMap((r) => r.targets.map((x) => x.w).filter(Boolean));
  const tre = markRegExp(tws);
  const hasTarget = (e) => { if (!tre) return false; tre.lastIndex = 0; const hit = tre.test(plain(e.en)); tre.lastIndex = 0; return hit; };
  const ex = [], seen = new Set();
  const add = (e, main, r) => { seen.add(plain(e.en)); ex.push({ e, main, r }); };
  // Сам глагол — тоже первым, чтобы было с чем сравнивать (решение дизайнера, 26.11.2026; с PR #101 у неправильных глаголов
  // его здесь не было — он в «Приклади · 3 форми дієслова»). У глагола (skipBase — его примеры форм) берём другое предложение:
  // сначала из добірок (lie → «The cat likes to lie in the sun.»), не повторяя примеры форм.
  const avoid = new Set((Array.isArray(skipBase) ? skipBase : []).map((e) => plain(e.en)));
  const ok = (e) => e && !avoid.has(plain(e.en));
  const mine = (own || (skipBase ? w.ex : null) || []).filter(ok);   // у глагола своих примеров в own нет — берём из words.tsv
  const fromGroups = rel.flatMap((r) => r.baseEx).concat(rel.flatMap((r) => r.ex).filter((e) => marked(e.en) === base)).filter(ok);
  const pick = skipBase
    ? fromGroups.find((e) => !hasTarget(e)) || mine.find((e) => !hasTarget(e)) || fromGroups[0] || mine[0]
    : mine.find((e) => !hasTarget(e)) || fromGroups.find((e) => !hasTarget(e)) || mine[0] || fromGroups[0];
  // Несколько значений в переводе («чайові; порада») — по своему предложению на каждое (решение дизайнера, 26.11.2026):
  // свои примеры слова идут по порядку значений, берём их все, а не одно.
  const meanings = ((w.tr && (w.tr.uk || w.tr.ru)) || '').split(';').length;
  if (meanings > 1 && !skipBase && mine.length >= meanings) for (const e of mine.slice(0, meanings)) add(e, true);
  else if (pick) add(pick, true);
  for (const r of rel) for (const s of r.slots) {
    const e = s.ex.find((x) => !seen.has(plain(x.en)));
    if (e) add(e, false, r);
  }
  return ex;
}
// Карточка примеров (решение дизайнера, 29.11.2026): заголовок просто «Приклади», под ним — предложения с самим словом;
// с 06.12.2026 «Приклади» — над карточкой, предложения с самим словом — под подзаголовком «Зазвичай вживаємо»;
// примеры каждой добірки — под своим подзаголовком тем же стилем (Overline): «Фразові дієслова», «Синоніми»…
// Раньше — один заголовок «Приклади · Порівняй» / «Приклади · Фразові дієслова» над всеми примерами подряд.
// С 06.12.2026 (просьба дизайнера): один заголовок «Приклади» над всеми примерами, каждый блок — своя карточка через 8:
// «3 форми дієслова» (если есть) → «Зазвичай вживаємо» → «Синоніми», «Фразові дієслова»… Потом, как обычно,
// «Пояснення слова» и «У чому різниця» (промежуток между карточками экрана).
// В заголовке «Чому take» слово — жирным (06.12.2026)
const titleBold = (title, link) => {
  const i = link ? title.indexOf(link) : -1;
  return i < 0 ? title : html`${title.slice(0, i)}<b class="overline-b">${link}</b>${title.slice(i + link.length)}`;
};
// переводы, показанные на странице: само слово (наверху) и слова карточек добірок
export function shownTr(w, rel, lang) {
  const tr = (x) => (x ? (lang ? x[lang] : L(x)) || '' : '');
  const m = { [(w.w || '').toLowerCase()]: tr(w.tr) };
  for (const r of rel) for (const t of r.targets) if (t.w) { const k = t.w.toLowerCase(); m[k] = [m[k], tr(t.tr)].filter(Boolean).join('; '); }
  return m;
}
function Examples({ w, rel, verb, own, ownCard, def }) {
  const ex = rel.length ? lessonExamples(rel, w, own && !ownCard ? own : null, verb ? verb.ex : null) : [];
  const hl = [w.w, ...rel.flatMap((r) => r.targets.map((x) => x.w).filter(Boolean))];
  const notes = rel.filter((r) => r.g.lessonNote !== false).flatMap((r) => r.notes);   // lessonNote: false — без пояснений в занятии (числа)
  const one = rel.length === 1 ? rel[0] : null;
  const noteTitle = one ? L(one.g.note, { link: one.link }) : t('lesson.difference');
  const eng = uiLang() === 'en' && notes.some((n) => n.en);   // пояснения на английском (латышский курс): строки целиком латиницей — не примеры
  const mainEx = ownCard ? own.map((e) => ({ e })) : ex.filter((x) => x.main);
  const groups = rel.map((r) => ({ r, ex: ex.filter((x) => !x.main && x.r === r) })).filter((g) => g.ex.length);
  const card = (title, list, hlw, extra) => html`<div class="card card--lesson"><${Overline} h=${3}>${title}</${Overline}>
    <div class="examples">${list.map(({ e }) => html`<${Example} ex=${e} hl=${hlw} gram=${gramOn()} />`)}</div></div>`;
  const cards = [
    verb && html`<${VerbExamplesCard} v=${verb} gram=${gramOn()} />`,
    mainEx.length > 0 && card(t('lesson.basicUse'), mainEx, [w.w]),
    // lessonTitle — своя подпись карточки в занятии вместо названия добірки («Сочетания с do» вместо «Make, do, take, have»); слово — жирным
    ...groups.map(({ r, ex: gex }) => card(r.g.lessonTitle ? titleBold(L(r.g.lessonTitle, { word: w.w }), w.w) : L(r.g.title), gex, hl)),
  ].filter(Boolean);
  const texts = notes.length ? orderDef(oneDef(notes.map((n) => L(n)), w.w, eng), w.w, rel.filter((r) => r.g.lessonNote !== false).flatMap((r) => r.targets.map((t) => t.w)), shownTr(w, rel), eng) : [];
  return html`
    ${cards.length > 0 && html`<div class="card-section"><${Overline} cls="card-section__title">${t('lesson.examples')}</${Overline}><div class="ex-cards">${cards}</div></div>`}
    ${def}
    ${/* «У чому різниця» (или своя подпись добірки) — над карточкой, как «Приклади»; в карточке заголовка нет (просьба дизайнера, 06.12.2026) */ ''}
    ${texts.length > 0 && html`<div class="card-section"><${Overline} cls="card-section__title">${titleBold(noteTitle, one && one.link)}</${Overline}><div class="card card--lesson card--def">
      ${texts.map((n) => html`<${Note} text=${n} noEx=${!eng} />`)}</div></div>`}`;
}

// 2.3b · Новое слово — неправильный глагол (макет 20.11.2026): под карточкой слова чип «3 форми дієслова» и три карточки V1–V3,
// как на 3.13 (VerbCard из groups/irregular.js), но компактнее: без перевода у V1 (он в карточке слова), форма Label/17, транскрипция 14. «Приклади» самого слова не показываем:
// примеры есть у каждой формы. Карточки других добірок слова, «Пояснення слова», «Порівняй» / «У чому різниця» — как обычно.
// Глагол берётся из группы «3 форми дієслів» (groups/irregular.tsv), если слово занятия — глагол с тем же написанием.
export function irregularOf(course, w) {
  if (w.pos !== 'verb') return null;
  const word = w.w.toLowerCase();
  return (course.groupList.find((g) => g.id === 'irregular')?.items || []).find((v) => v.v1.toLowerCase() === word) || null;
}

// 2.5 · Підсумок заняття: полное лаймовое кольцо — сколько слов пройдено. «Продовжити» — ещё заход с тем же выбором,
// «Закінчити» — на «Практика» («Змінити налаштування» убрано вместе с экраном 2.2, 22.12.2026).
// На уровнях осталось меньше слов, чем на одно занятие, — предлагаем добавить следующий (2.5c, 24.12.2026): иначе по кругу идут одни и те же.
function Summary({ course, lesson, go, enter }) {
  const n = lesson.done - lesson.stats.skipped;   // пропущенные слова в итог не идут
  const { mine, left, next } = levelsLeft(course), few = left > 0 && left < CONFIG.practiceDefault.size && next;
  return html`<${Screen} cls=${cx('screen--done screen--center', enterCls(enter))} tone="none" bottom=${html`<div class="done-actions">
      <${Button} label=${t('common.continue')} onClick=${() => go('lesson', { prefs: lesson.prefs, n: Date.now() }, true)} />
      ${few && html`<${Button} variant="secondary" label=${t('done.add', { l: next })} onClick=${() => learnMore(course, go, next)} />`}
      <button class="link-btn t-title-m" onClick=${() => go('today', {}, true)}>${t('practice.finish')}</button></div>`}>
    <div class="done">
      <${Ring} value=${n} total=${n} caption=${plural(n, 'words')} cls="ring--lime" />
      <div class="done__head"><h1 class="t-heading-h1">${t('groups.wellDone')}</h1>
        ${few && html`<p class="t-body-16 muted">${t(mine.length > 1 ? 'done.fewMany' : 'done.few', { l: range(mine), x: pn(left, 'words'), n: next })}</p>`}</div>
    </div>
  </${Screen}>`;
}
