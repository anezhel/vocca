// Тест (решение дизайнера, 30.11.2026; вид — 25.12.2026, Figma 3.28–3.39). С 24.12.2026 задание одно: предложение, в которое нужно
// вставить пропущенное слово; заголовка над ним нет, только уровень. Задания собирает core/quiz.js.
// 3.28 старт: «Выученные слова» и «Мои ошибки», ниже подборки по темам (для грамматики — 3.24, темы по уровням) → раунд из 10 предложений;
// по теме грамматики — 50 предложений от простых к сложным, у «3 форм глаголов» — 150 заданий (25.12.2026). Длинный тест можно закрыть и продолжить.
// Ответ проверяется сразу: слово встаёт в пропуск, снизу выезжает лист — верно или нет, «Чем отличаются», «Далее».
// Ошибка попадает в «Мои ошибки». Лучший и прошлый результат — progress().best и .last.
import { html, useState, useRef, useEffect, useLayoutEffect } from '../../lib/preact-htm.js';
import { L, t, pn, uiLang } from '../i18n/index.js';
import { LEVELS } from '../content/index.js';
import { getState, update, progress } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Button, IconButton, SpeakButton, SettingsRow, ConfirmSheet, LevelTag, Overline, Icon, cx, asText, asHead, focusStart, useEscape } from '../ui/kit.js';
import { Flag } from '../ui/flags.js';
import { ROUND, GAP, shuffle, low, plain } from '../core/gap.js';
import { testLine, ShareRing } from '../ui/test-button.js';
import { drillable, grammarTopics, learnedWords, makeRound, noteAnswer, noteRule, mistakesOf, explain, testId, lastTest, topicTest, startedTest, testState, saveTest, resumeTest, breakdown } from '../core/quiz.js';
import { explainVerb } from '../core/verbs.js';
import { Ring } from '../groups/done.js';

const T = {
  title: { uk: 'Тест', ru: 'Тест', en: 'Test' },   // раньше «Тренажер», «Перевір себе»; кнопка — «Пройти тест» (24.12.2026)
  learned: { uk: 'Вивчені слова', ru: 'Выученные слова', en: 'Known words' },
  learnedSub: { uk: '{n} із {t}', ru: '{n} из {t}', en: '{n} of {t}' },
  learnedFew: { uk: 'Від 4 слів', ru: 'От 4 слов', en: 'From 4 words' },
  learnedNone: { uk: 'Познач «Уже знаю» хоча б 4 слова — тоді їх можна буде перевірити', ru: 'Отметь «Уже знаю» хотя бы 4 слова — тогда их можно будет проверить', en: 'Mark at least 4 words “I know it” to test them' },
  errors: { uk: 'Мої помилки', ru: 'Мои ошибки', en: 'My mistakes' },
  errorsNone: { uk: 'Помилок немає', ru: 'Ошибок нет', en: 'No mistakes' },
  almost: { uk: 'Майже', ru: 'Почти', en: 'Not quite' },
  rightIs: { uk: 'Правильно — {w}', ru: 'Верно — {w}', en: 'Correct: {w}' },
  differ: { uk: 'ЧИМ ВІДРІЗНЯЮТЬСЯ', ru: 'ЧЕМ ОТЛИЧАЮТСЯ', en: 'HOW THEY DIFFER' },
  means: { uk: 'ЩО ОЗНАЧАЄ', ru: 'ЧТО ЗНАЧИТ', en: 'WHAT IT MEANS' },
  when: { uk: 'КОЛИ ВЖИВАЄМО', ru: 'КОГДА ИСПОЛЬЗУЕМ', en: 'WHEN WE USE IT' },
  remember: { uk: 'ЯК ЗАПАМ’ЯТАТИ', ru: 'КАК ЗАПОМНИТЬ', en: 'HOW TO REMEMBER' },
  last: { uk: 'Минулого разу — {n} з {t}', ru: 'В прошлый раз — {n} из {t}', en: 'Last time: {n} of {t}' },
  review: { uk: 'ВАРТО ПОВТОРИТИ', ru: 'СТОИТ ПОВТОРИТЬ', en: 'WORTH REVIEWING' },
  byRule: { uk: 'ЗА ПРАВИЛАМИ', ru: 'ПО ПРАВИЛАМ', en: 'BY RULE' },
  byForm: { uk: 'ЗА ФОРМАМИ', ru: 'ПО ФОРМАМ', en: 'BY FORM' },
  leave: { uk: 'Вийти з тесту?', ru: 'Выйти из теста?', en: 'Leave the test?' },
  leaveText: { uk: 'Помилки збережено, а результат цього раунду — ні.', ru: 'Ошибки сохранены, а результат этого раунда — нет.', en: 'Your mistakes are saved, but the result of this round is not.' },
  keepText: { uk: 'Відповіді збережено. Тест можна продовжити з цього місця.', ru: 'Ответы сохранены. Тест можно продолжить с этого места.', en: 'Your answers are saved. You can continue the test from here.' },
  resume: { uk: 'Продовжити тест?', ru: 'Продолжить тест?', en: 'Continue the test?' },
  resumeText: { uk: 'Пройдено {n} з {t}.', ru: 'Пройдено {n} из {t}.', en: '{n} of {t} done.' },
  goOn: { uk: 'Продовжити', ru: 'Продолжить', en: 'Continue' },
  anew: { uk: 'Спочатку', ru: 'Сначала', en: 'Start over' },
  best: { uk: 'Найкраще: {n} / {t}', ru: 'Лучшее: {n} / {t}', en: 'Best: {n} / {t}' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались', en: 'Not tried yet' },
  grammar: { uk: 'Граматика', ru: 'Грамматика', en: 'Grammar' },
  next: { uk: 'Далі', ru: 'Далее', en: 'Next' },
  right: { uk: 'Правильно', ru: 'Правильно', en: 'Correct' },
  again: { uk: 'Ще раз', ru: 'Ещё раз', en: 'Try again' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки', en: 'Repeat mistakes' },
  finish: { uk: 'Закінчити', ru: 'Закончить', en: 'Finish' },
  of: { uk: 'з {t} правильно', ru: 'из {t} правильно', en: 'of {t} correct' },
  great: { uk: 'Чудово!', ru: 'Отлично!', en: 'Excellent!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!', en: 'Good result!' },
  more: { uk: 'Спробуй ще раз', ru: 'Попробуй ещё раз', en: 'Try once more' },
  gap: { uk: 'пропуск', ru: 'пропуск', en: 'blank' },   // так VoiceOver читает «___»; в английском предложении — blank
  at: { uk: 'Завдання {n} з {t}', ru: 'Задание {n} из {t}', en: 'Question {n} of {t}' },
  none: { uk: 'без артикля', ru: 'без артикля', en: 'no article' },
  nothing: { uk: 'У цій добірці поки замало слів для перевірки', ru: 'В этой подборке пока мало слов для проверки', en: 'Not enough words in this collection for a test yet' },
};
const FORMS = [{ uk: 'Перша форма, V1', ru: 'Первая форма, V1', en: 'First form, V1' }, { uk: 'Друга форма, V2', ru: 'Вторая форма, V2', en: 'Second form, V2' }, { uk: 'Третя форма, V3', ru: 'Третья форма, V3', en: 'Third form, V3' }];
const tx = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', b), L(T[k]));
const lvlOf = (course, tp) => {
  const its = course.groupList.filter((g) => g.topic === tp.id).flatMap((g) => g.items || []);
  return LEVELS.find((l) => its.some((it) => it.lvl === l)) || LEVELS[0];
};

// 3.24 · Выбор темы граматики: блоки «Рівень A1» … C1, строка — тема, лучший результат, шеврон
export function GrammarPick({ course, route = {}, go, back }) {
  const sec = route.section === 'tenses' ? 'tenses' : 'grammar';   // из «Часів» — только Present / Past / Future Tense, без уровней
  const tps = grammarTopics(course, sec);
  const open = (x) => go('drill', x.group ? { group: x.group.id } : { topic: x.topic.id });
  const blocks = sec === 'tenses' ? [{ l: null, items: tps }] : LEVELS.map((l) => ({ l, items: tps.filter((tp) => lvlOf(course, tp) === l) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    ${blocks.map(({ l, items }) => html`${l && html`<${Overline}>${t('today.level', { l })}</${Overline}>`}
      <div class="card settings-card">${items.map((tp) => { const x = topicTest(course, tp), s = testState(course, x); return html`<${SettingsRow} key=${tp.id} title=${L(tp.title)} light
        sub=${s.on || s.last ? testLine(course, x) : L(T.never)} onClick=${() => open(x)} />`; })}</div>`)}
  </${Screen}>`;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back, toast }) {
  const known = learnedWords(course).length, bad = mistakesOf(course).length;
  const { best } = progress(course.id), verbs = (g) => { const s = g.type === 'irregular' && testState(course, { group: g }); return s && (s.on || s.last) && testLine(course, { group: g }); };
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).filter((tp) => tp.section !== 'grammar').map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    <div class="tiles quiz-tiles">${[
      { id: 'learned', icon: 'check', tone: 'lavender', title: L(T.learned), sub: known < 4 ? L(T.learnedFew) : tx('learnedSub', { n: Math.min(ROUND, known), t: known }), off: known < 4 && L(T.learnedNone) },
      { id: 'mistakes', icon: 'refresh', tone: 'coral', title: L(T.errors), sub: bad ? pn(bad, 'words') : L(T.errorsNone), off: !bad && L(T.errorsNone) }]
    .map((x) => html`<button key=${x.id} class=${cx('tile', 'tile--' + x.tone, x.off && 'tile--off')} onClick=${() => (x.off ? toast(x.off) : go('drill', { set: x.id }))}>
      <span class="tile__icon"><${Icon} name=${x.icon} size=${20} /></span>
      <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${x.sub}</span></span></button>`)}</div>
    ${blocks.map(({ tp, items }) => html`<${Overline}>${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</${Overline}>
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} light
        sub=${verbs(g) ? verbs(g) : best[g.id] != null ? tx('best', { n: best[g.id], t: ROUND }) : L(T.never)} onClick=${() => go('drill', { group: g.id })} />`)}</div>`)}
  </${Screen}>`;
}

// Деления вместо линии: верно — чёрное, ошибка — коралловое, впереди — пустое. В длинном тесте деления не разобрать:
// одна полоса из отрезков и рядом «12 / 50» (25.12.2026)
function Marks({ marks, n, at }) {
  if (n <= 20) return html`<div class="quiz-marks" ...${asText(tx('at', { n: at, t: n }))}>${Array.from({ length: n }, (_, i) => html`<i key=${i} class=${marks[i] == null ? '' : marks[i] ? 'ok' : 'err'}></i>`)}</div>`;
  const runs = []; for (const m of marks) { const l = runs[runs.length - 1]; if (l && l.m === m) l.k++; else runs.push({ m, k: 1 }); }
  return html`<div class="quiz-line" ...${asText(tx('at', { n: at, t: n }))}><div class="quiz-line__bar">${runs.map((r, i) => html`<i key=${i} class=${r.m ? 'ok' : 'err'} style=${`flex:${r.k}`}></i>`)}${marks.length < n && html`<i style=${`flex:${n - marks.length}`}></i>`}</div>
    <span class="t-label-13">${`${at} / ${n}`}</span></div>`;
}
// Ряд «go — ___ — gone»: три строки V1, V2, V3; после ответа форма встаёт на своё место (Figma 3.35b)
const Row = ({ q, lang, answered }) => html`<div class="quiz-row" data-start ...${asText(q.row.map((w, k) => `V${k + 1} ${w === GAP ? (answered ? q.right : T.gap.en) : w}`).join(', '), lang)}>${q.row.map((w, k) => html`<div key=${k} class=${cx('quiz-row__line', w === GAP && 'is-gap')}>
  <span class="verb-form__tag t-label-11">${`V${k + 1}`}</span><span class="t-word-m">${w !== GAP ? w : answered ? html`<span class="quiz-fill">${q.right}</span>` : GAP}</span></div>`)}</div>`;
// Предложение: до ответа — пропуск, после — верное слово зелёным
const Sentence = ({ text, word }) => { const [a, b] = text.split(GAP); return html`${a}${word ? html`<span class="quiz-fill">${word}</span>` : GAP}${b}`; };

// 3.30, 3.31 · Лист с ответом: выезжает снизу поверх пустого места, варианты не двигаются
function Answer({ ok, title, sub, rows, head, lang, onNext }) {
  const ref = useRef(null);
  useEffect(() => focusStart(ref.current), []);   // VoiceOver — сразу на «Правильно» или «Почти»
  useLayoutEffect(() => { const s = ref.current.closest('.screen'); s.style.setProperty('--quiz-sheet', ref.current.offsetHeight + 'px'); return () => s.style.removeProperty('--quiz-sheet'); }, []);
  return html`<div class="quiz-sheet" ref=${ref}>
    <div class="quiz-sheet__head"><span class=${cx('quiz-sheet__icon', ok ? 'quiz-sheet__icon--ok' : 'quiz-sheet__icon--err')}><${Icon} name=${ok ? 'check' : 'close'} size=${22} /></span>
      <div class="quiz-sheet__text"><div class="t-title-l" ...${asHead(2)}>${title}</div>${sub && html`<div class="t-label-14 muted">${sub}</div>`}</div></div>
    ${rows.length > 0 && html`<div class="quiz-why"><div class="t-overline muted" ...${asHead(3)}>${head}</div>
      ${rows.map((x) => html`<div key=${x.w} class="quiz-why__row"><div class="t-label-16-strong" lang=${lang}>${x.w}</div><div class="t-label-14 muted">${x.text}</div></div>`)}</div>`}
    <${Button} label=${L(T.next)} onClick=${onNext} /></div>`;
}

// 3.38, 3.39 · «По правилам» и «По формам» в итоге длинного теста (25.12.2026): сколько верно и мятное кольцо, слабые места — сверху
const Parts = ({ rows, lang }) => html`<div class="quiz-review"><div class="t-overline muted" ...${asHead(2)}>${L(rows[0].w ? T.byRule : T.byForm)}</div>
  <div class="card quiz-review__card">${rows.map((x) => html`<div key=${x.w || x.form} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word">
    <span class="t-label-17" ...${x.w ? { lang } : {}}>${x.w || L(FORMS[x.form])}</span>${x.lvl && html`<${LevelTag} lvl=${x.lvl} />`}</div><div class="t-label-14 muted">${t('test.last', x)}</div></div>
    <${ShareRing} a=${x.ok} b=${x.t} cls="prog--test" /></div>`)}</div></div>`;

// 3.29–3.32 · Раунд: подборка (route.group), тема грамматики (route.topic), «Выученные слова» и «Мои ошибки» (route.set)
export function Drill({ course, route, back, toast }) {
  const topic = route.topic && grammarTopics(course, null).find((x) => x.id === route.topic), group = course.groupList.find((x) => x.id === route.group);
  const x = { set: route.set, topic, group }, id = testId(x), lang = ttsLang(course);
  const R = useRef(null);
  const start = (only) => { R.current = { only: !!only, qs: only ? shuffle(only).map((q) => ({ ...q, opts: shuffle(q.opts) })) : makeRound(course, x), marks: [], miss: [], prev: lastTest(course, x) }; };
  const [again, setAgain] = useState(() => { const s = !route.set && id && resumeTest(course, x); if (s) R.current = { ...s, miss: s.qs.filter((_, k) => s.marks[k] === false), prev: lastTest(course, x) }; return s ? startedTest(course, x) : null; });   // «Продолжить тест?»
  if (!R.current && id) start();
  const [i, setI] = useState(() => (R.current ? R.current.marks.length : 0));
  const [pick, setPick] = useState(null);           // выбранный вариант
  const [done, setDone] = useState(false);
  const [leave, setLeave] = useState(false);
  const { qs = [], marks = [], miss = [] } = R.current || {};
  const q = qs[i], n = qs.length, answered = pick != null, long = n > ROUND && !route.set && !(R.current || {}).only;   // длинный тест запоминается после каждого ответа
  useEffect(() => { if (n < (route.set ? 1 : 3)) { toast && toast(L(T.nothing)); back(); } }, []);
  const leaving = () => (!done && marks.length && !again ? setLeave(true) : back());
  useEscape(leaving);
  // следующее предложение или итог — тот же экран: курсор VoiceOver переводим сами
  const first = useRef(true);
  useEffect(() => { if (first.current) { first.current = false; return undefined; } return focusStart(document.querySelector('main')); }, [i, done]);
  if (!q && !done) return null;

  const choose = (o) => {
    if (answered) return;
    const ok = low(o) === low(q.right);
    marks.push(ok); if (!ok) miss.push(q);
    if (topic) noteRule(course, topic, q, ok, R.current.only); else noteAnswer(course, q.key, ok);
    setPick(o);
    if (long && marks.length < n) saveTest(course, x, qs, marks);
    if (getState().autoplay) tts.speak(q.say, lang);
  };
  const clear = () => { setPick(null); scrollTo(0, 0); };
  const next = () => {
    if (i + 1 < n) { setI(i + 1); clear(); return; }
    const r = marks.filter(Boolean).length;
    if (long) saveTest(course, x, null);
    if (n >= ROUND / 2 && !R.current.only) update(() => { const p = progress(course.id); p.best[id] = Math.max(p.best[id] || 0, r); p.last[id] = { n: r, t: n }; });
    setDone(true); clear();
  };
  const restart = (only) => { start(only); setI(0); setDone(false); clear(); };

  if (done) {   // 3.32 · Итог
    const r = marks.filter(Boolean).length, pct = r / n, prev = R.current.prev;
    const parts = R.current.only ? null : breakdown(qs, marks);
    const list = parts && parts[0].w ? [] : [...new Map(miss.map((x) => x.hit || { w: x.answer, tr: x.why, lvl: x.ruleLvl }).map((x) => [x.w, x])).values()];
    return html`<${Screen} cls=${cx('screen--done', !list.length && !parts && 'screen--center')} tone="none" bottom=${html`<div class="done-actions">
        <${Button} label=${L(miss.length ? T.mistakes : T.again)} onClick=${() => restart(miss.length ? miss : null)} />
        <button class="link-btn t-title-m" onClick=${back}>${L(T.finish)}</button></div>`}>
      <div class="done quiz-done">
        <${Ring} value=${r} total=${n} caption=${tx('of', { t: n })} />
        <div class="done__head"><h1 class="t-heading-h1">${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.more)}</h1>
          ${prev && html`<p class="t-body-16 muted">${tx('last', prev)}</p>`}</div>
        ${parts && html`<${Parts} rows=${parts} lang=${lang} />`}
        ${list.length > 0 && html`<div class="quiz-review"><div class="t-overline muted" ...${asHead(2)}>${L(T.review)}</div>
          <div class="card quiz-review__card">${list.map((x) => html`<div key=${x.w} class="quiz-review__row"><div class="quiz-review__text"><div class="quiz-review__word"><span class="t-label-17" lang=${lang}>${x.w}</span><${LevelTag} lvl=${x.lvl} /></div>
            ${x.tr && html`<div class="t-label-14 muted">${plain(L(x.tr)).split('\n')[0]}</div>`}</div>${!topic && html`<${SpeakButton} text=${x.say || x.w} lang=${lang} />`}</div>`)}</div></div>`}
      </div>
    </${Screen}>`;
  }

  const ok = answered && low(pick) === low(q.right), st = (o) => (!answered ? '' : low(o) === low(q.right) ? 'correct' : o === pick ? 'wrong' : 'dim');
  const why = answered && !ok && q.v ? explainVerb(course, q, pick) : null, rows = why ? why.rows : answered && !ok ? explain(course, q, pick) : [];
  const tr = q.hit && L(q.hit.tr || {});
  return html`<${Screen} cls=${cx('screen--drill screen--quiz screen--grey', answered && 'is-answered')} tone="sky">
    <div class="top-bar"><${IconButton} icon="close" onClick=${leaving} label=${t('common.close')} /><div class=${cx('top-bar__mid', n <= 20 && 'top-bar__mid--line')}><${Marks} marks=${marks} n=${n} at=${i + 1} /></div></div>
    <div class="card quiz-card">
      <div class="quiz-card__top"><${LevelTag} lvl=${q.lvl} size="m" />${q.flag && html`<${Flag} course=${course} variant=${q.flag} size=${24} label=${L((course.variants.find((v) => v.id === q.flag) || {}).name)} />`}</div>
      ${q.row ? html`<${Row} q=${q} lang=${lang} answered=${answered} />` : html`<div class=${cx('quiz-sentence', q.sentence.length > 60 ? 't-word-m' : 't-word-l')} data-start ...${asText(q.sentence.replace(GAP, answered ? q.right : course.id === 'en' ? T.gap.en : L(T.gap)), lang)}><${Sentence} text=${q.sentence} word=${answered && q.right} /></div>`}
      ${q.sub && html`<div class="t-translation-m muted">${q.sub}</div>`}
    </div>
    <div class=${cx('drill-opts', q.opts.some((o) => o.length > 16) && 'drill-opts--list')} lang=${lang}>${q.opts.map((o) => html`<button key=${o} class=${cx('dopt', st(o) && 'dopt--' + st(o))} ...${o === '—' ? { 'aria-label': L(T.none), lang: uiLang() } : {}} aria-disabled=${answered ? 'true' : undefined} onClick=${() => choose(o)}>${o}</button>`)}</div>
    ${answered && html`<${Answer} key=${i} ok=${ok} title=${L(ok ? T.right : T.almost)} rows=${rows} head=${L(why ? (why.tip ? T.remember : T.when) : q.grammar ? T.when : rows.length > 1 ? T.differ : T.means)} lang=${lang} onNext=${next}
      sub=${!ok ? tx('rightIs', { w: q.right }) : q.grammar ? q.answer : q.v || !tr ? q.hit.w : `${q.hit.w} — ${tr}`} />`}
    ${leave && html`<${ConfirmSheet} title=${L(T.leave)} text=${L(long ? T.keepText : T.leaveText)} yes=${t('lesson.exit')} no=${t('lesson.stay')} onYes=${back} onNo=${() => setLeave(false)} />`}
    ${again && !leave && html`<${ConfirmSheet} title=${L(T.resume)} text=${tx('resumeText', again)} yes=${L(T.goOn)} no=${L(T.anew)} onYes=${() => setAgain(null)} onClose=${() => setAgain(null)} onNo=${() => { saveTest(course, x, null); setAgain(null); restart(); }} />`}
  </${Screen}>`;
}
