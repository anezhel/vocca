// Тест (решение дизайнера, 30.11.2026; вид — 25.12.2026, Figma 3.28–3.39). С 24.12.2026 задание одно: предложение, в которое нужно
// вставить пропущенное слово; заголовка над ним нет, только уровень. Задания собирает core/quiz.js.
// 3.28 старт: подборки по темам (для грамматики — 3.24, темы по уровням), в каждом блоке «Повторить выученное» и «Исправить ошибки» → раунд из 10 предложений;
// по теме грамматики — 50 предложений от простых к сложным, у «3 форм глаголов» — 150 заданий (25.12.2026). Длинный тест можно закрыть и продолжить.
// Ответ проверяется сразу: слово встаёт в пропуск, снизу выезжает лист — верно или нет, «Чем отличаются», «Далее».
// Ошибка попадает в «Мои ошибки» — и слова, и предложения грамматики. Лучший и прошлый результат — progress().best и .last.
import { html, useState, useRef, useEffect, useLayoutEffect } from '../../lib/preact-htm.js';
import { L, t, uiLang } from '../i18n/index.js';
import { getState, update, progress } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, Button, IconButton, ConfirmSheet, LevelTag, FormTag, Icon, cx, asText, asHead, focusStart, useEscape } from '../ui/kit.js';
import { Flag } from '../ui/flags.js';
import { ROUND, GAP, shuffle, low } from '../core/gap.js';
import { grammarTopics, makeRound, noteAnswer, explain } from '../core/quiz.js';
import { testId, lastTest, startedTest, saveTest, resumeTest, noteRule } from '../core/test-state.js';
import { explainVerb, verbForms } from '../core/verbs.js';
import { DrillDone } from './drill-done.js';
import { SETS } from './drill-pick.js';

const T = {
  almost: { uk: 'Майже', ru: 'Почти', en: 'Not quite' },
  rightIs: { uk: 'Правильно — {w}', ru: 'Верно — {w}', en: 'Correct: {w}' },
  differ: { uk: 'ЧИМ ВІДРІЗНЯЮТЬСЯ', ru: 'ЧЕМ ОТЛИЧАЮТСЯ', en: 'HOW THEY DIFFER' },
  means: { uk: 'ЩО ОЗНАЧАЄ', ru: 'ЧТО ЗНАЧИТ', en: 'WHAT IT MEANS' },
  when: { uk: 'КОЛИ ВЖИВАЄМО', ru: 'КОГДА ИСПОЛЬЗУЕМ', en: 'WHEN WE USE IT' },
  remember: { uk: 'ЯК ЗАПАМ’ЯТАТИ', ru: 'КАК ЗАПОМНИТЬ', en: 'HOW TO REMEMBER' },
  leave: { uk: 'Вийти з тесту?', ru: 'Выйти из теста?', en: 'Leave the test?' },
  leaveText: { uk: 'Помилки збережено, а результат цього раунду — ні.', ru: 'Ошибки сохранены, а результат этого раунда — нет.', en: 'Your mistakes are saved, but the result of this round is not.' },
  keepText: { uk: 'Відповіді збережено. Тест можна продовжити з цього місця.', ru: 'Ответы сохранены. Тест можно продолжить с этого места.', en: 'Your answers are saved. You can continue the test from here.' },
  resume: { uk: 'Продовжити тест?', ru: 'Продолжить тест?', en: 'Continue the test?' },
  resumeText: { uk: 'Пройдено {n} з {t}.', ru: 'Пройдено {n} из {t}.', en: '{n} of {t} done.' },
  goOn: { uk: 'Продовжити', ru: 'Продолжить', en: 'Continue' },
  anew: { uk: 'Спочатку', ru: 'Сначала', en: 'Start over' },
  next: { uk: 'Далі', ru: 'Далее', en: 'Next' },
  right: { uk: 'Правильно', ru: 'Правильно', en: 'Correct' },
  gap: { uk: 'пропуск', ru: 'пропуск', en: 'blank' },   // так VoiceOver читает «___»; в английском предложении — blank
  at: { uk: 'Завдання {n} з {t}', ru: 'Задание {n} из {t}', en: 'Question {n} of {t}' },
  none: { uk: 'без артикля', ru: 'без артикля', en: 'no article' },
  nothing: { uk: 'У цій добірці поки замало слів для перевірки', ru: 'В этой подборке пока мало слов для проверки', en: 'Not enough words in this collection for a test yet' },
};
// Деления вместо линии: верно — чёрное, ошибка — коралловое, впереди — пустое. В длинном тесте деления не разобрать:
// одна полоса из отрезков и рядом «12 / 50» (25.12.2026)
function Marks({ marks, n, at }) {
  if (n <= 20) return html`<div class="quiz-marks" ...${asText(L(T.at, { n: at, t: n }))}>${Array.from({ length: n }, (_, i) => html`<i key=${i} class=${marks[i] == null ? '' : marks[i] ? 'ok' : 'err'}></i>`)}</div>`;
  const runs = []; for (const m of marks) { const l = runs[runs.length - 1]; if (l && l.m === m) l.k++; else runs.push({ m, k: 1 }); }
  return html`<div class="quiz-line" ...${asText(L(T.at, { n: at, t: n }))}><div class="quiz-line__bar">${runs.map((r, i) => html`<i key=${i} class=${r.m ? 'ok' : 'err'} style=${`flex:${r.k}`}></i>`)}${marks.length < n && html`<i style=${`flex:${n - marks.length}`}></i>`}</div>
    <span class="t-label-13">${`${at} / ${n}`}</span></div>`;
}
// Ряд «go — ___ — gone»: три строки V1, V2, V3; после ответа форма встаёт на своё место (Figma 3.35b)
const Row = ({ q, lang, answered }) => html`<div class="quiz-row" data-start ...${asText(q.row.map((w, k) => `${verbForms(q.g)[k].tag} ${w === GAP ? (answered ? q.right : T.gap.en) : w}`).join(', '), lang)}>${q.row.map((w, k) => html`<div key=${k} class=${cx('quiz-row__line', w === GAP && 'is-gap')}>
  <${FormTag} tag=${verbForms(q.g)[k].tag} /><span class="t-word-m">${w !== GAP ? w : answered ? html`<span class="quiz-fill">${q.right}</span>` : GAP}</span></div>`)}</div>`;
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

// 3.29–3.32 · Раунд: подборка (route.group), тема грамматики (route.topic), выученное и ошибки блока (route.set, route.block)
export function Drill({ course, route, go, back, toast }) {
  const topic = route.topic && grammarTopics(course, null).find((x) => x.id === route.topic), group = course.groupList.find((x) => x.id === route.group);
  const x = { set: route.set, block: route.block, topic, group }, id = testId(x), lang = ttsLang(course);
  const R = useRef(null);
  const start = (only) => { R.current = { only: !!only, qs: only ? shuffle(only).map((q) => ({ ...q, opts: shuffle(q.opts) })) : makeRound(course, x), marks: [], miss: [], prev: lastTest(course, x) }; };
  const [again, setAgain] = useState(() => { if (route.over) { R.current = route.over; return null; } const s = !route.set && id && resumeTest(course, x); if (s) R.current = { ...s, miss: s.qs.filter((_, k) => s.marks[k] === false), prev: lastTest(course, x) }; return s ? startedTest(course, x) : null; });   // «Продолжить тест?»
  if (!R.current && id) start();
  const [i, setI] = useState(() => (R.current ? R.current.marks.length : 0));
  const [pick, setPick] = useState(null);           // выбранный вариант
  const [done, setDone] = useState(!!route.over);   // route.over — итог: открыли из него правило и вернулись «Назад»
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
    if (q.grammar) noteRule(course, topic || q.topic, q, ok, R.current.only); else noteAnswer(course, q.key, ok);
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
    route.over = R.current; setDone(true); clear();
  };
  const restart = (only) => { delete route.over; delete route.y; start(only); setI(0); setDone(false); clear(); };

  if (done) return html`<${DrillDone} course=${course} x=${x} title=${route.set ? L(SETS[route.set]) : L((topic || group).title)} round=${R.current} route=${route} go=${go} onRestart=${restart} onFinish=${back} />`;

  const ok = answered && low(pick) === low(q.right), st = (o) => (!answered ? '' : low(o) === low(q.right) ? 'correct' : o === pick ? 'wrong' : 'dim');
  const why = answered && !ok && q.v ? explainVerb(course, q, pick) : null, rows = why ? why.rows : answered && !ok ? explain(course, q, pick) : [];
  const tr = q.hit && L(q.hit.tr || {});
  return html`<${Screen} cls=${cx('screen--drill screen--quiz', answered && 'is-answered')} tone="sky">
    <div class="top-bar"><${IconButton} icon="close" onClick=${leaving} label=${t('common.close')} /><div class=${cx('top-bar__mid', n <= 20 && 'top-bar__mid--line')}><${Marks} marks=${marks} n=${n} at=${i + 1} /></div></div>
    <div class="card quiz-card">
      <div class="quiz-card__top"><${LevelTag} lvl=${q.lvl} size="m" />${q.flag && html`<${Flag} course=${course} variant=${q.flag} size=${24} label=${L((course.variants.find((v) => v.id === q.flag) || {}).name)} />`}</div>
      ${q.row ? html`<${Row} q=${q} lang=${lang} answered=${answered} />` : html`<div class=${cx('quiz-sentence', q.sentence.length > 60 ? 't-word-m' : 't-word-l')} data-start ...${asText(q.sentence.replace(GAP, answered ? q.right : course.id === 'en' ? T.gap.en : L(T.gap)), lang)}><${Sentence} text=${q.sentence} word=${answered && q.right} /></div>`}
      ${q.sub && html`<div class="t-translation-m muted">${q.sub}</div>`}
    </div>
    <div class=${cx('drill-opts', q.opts.some((o) => o.length > 16) && 'drill-opts--list')} lang=${lang}>${q.opts.map((o) => html`<button key=${o} class=${cx('dopt', st(o) && 'dopt--' + st(o))} ...${o === '—' ? { 'aria-label': L(T.none), lang: uiLang() } : {}} aria-disabled=${answered ? 'true' : undefined} onClick=${() => choose(o)}>${o}</button>`)}</div>
    ${answered && html`<${Answer} key=${i} ok=${ok} title=${L(ok ? T.right : T.almost)} rows=${rows} head=${L(why ? (why.tip ? T.remember : T.when) : q.grammar && !q.letters ? T.when : rows.length > 1 ? T.differ : T.means)} lang=${lang} onNext=${next}
      sub=${!ok ? L(T.rightIs, { w: q.right }) : q.grammar ? (q.title ? L(q.title) : q.answer) : q.v || !tr ? q.hit.w : `${q.hit.w} — ${tr}`} />`}
    ${leave && html`<${ConfirmSheet} title=${L(T.leave)} text=${L(long ? T.keepText : T.leaveText)} yes=${t('lesson.exit')} no=${t('lesson.stay')} onYes=${back} onNo=${() => setLeave(false)} />`}
    ${again && !leave && html`<${ConfirmSheet} title=${L(T.resume)} text=${L(T.resumeText, again)} yes=${L(T.goOn)} no=${L(T.anew)} onYes=${() => setAgain(null)} onClose=${() => setAgain(null)} onNo=${() => { saveTest(course, x, null); setAgain(null); restart(); }} />`}
  </${Screen}>`;
}
