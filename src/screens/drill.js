// Тренажёры добірок (решение дизайнера, 30.11.2026; макеты 3.18–3.23).
// «Тренажер» в «Добірках слів» → 3.18 выбор добірки (блоки по темам, как «Показувати до слова») → раунд из 10 заданий.
// Задания собираются из таблиц добірок (слова, переводы, примеры), отдельно ничего писать не нужно. Четыре вида:
//   А «Вибери слово» (related / meaning) — слово сверху, 4 варианта;
//   Б «Встав пропущене» (gap / particle / verb) — предложение или фраза с пропуском, 2–4 варианта;
//   В «З’єднай пари» (pairs) — 4 пары, два столбика;
//   Г «Послухай і вибери» (listen) — звучит слово, выбрать из похожих.
// Ответ проверяется сразу: верный вариант мятный, ошибка коралловая (как тренажёр глаголов 3.14), ниже — правильный ответ
// с примером и переводом, «Далі». Итог 3.23: число верных, «Ще раз», «Повторити помилки», «Закінчити»; лучший результат —
// в state.drillBest и в подписи на 3.18. «3 форми дієслів» — свой тренажёр 3.14.
import { html, useState, useRef, useEffect } from '../../lib/preact-htm.js';
import { L } from '../i18n/index.js';
import { getState, update } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Button, SpeakButton, SettingsRow, cx } from '../ui/kit.js';
import { Ring } from '../groups/done.js';

const T = {
  title: { uk: 'Тренажер', ru: 'Тренажёр' },
  best: { uk: 'Найкраще: {n} / {t}', ru: 'Лучшее: {n} / {t}' },
  never: { uk: 'Ще не тренувалися', ru: 'Ещё не тренировались' },
  grammar: { uk: 'Граматика', ru: 'Грамматика' },
  next: { uk: 'Далі', ru: 'Далее' },
  right: { uk: 'Правильно', ru: 'Правильно' },
  wrong: { uk: 'Помилка', ru: 'Ошибка' },
  again: { uk: 'Ще раз', ru: 'Ещё раз' },
  mistakes: { uk: 'Повторити помилки', ru: 'Повторить ошибки' },
  finish: { uk: 'Закінчити', ru: 'Закончить' },
  of: { uk: 'з {t} правильно', ru: 'из {t} правильно' },
  great: { uk: 'Чудово!', ru: 'Отлично!' },
  good: { uk: 'Гарний результат!', ru: 'Хороший результат!' },
  more: { uk: 'Варто повторити', ru: 'Стоит повторить' },
  sub: { uk: '{g} · найкраще {b} / {t}.', ru: '{g} · лучшее {b} / {t}.' },
  subMiss: { uk: ' Повтори помилки, щоб закріпити.', ru: ' Повтори ошибки, чтобы закрепить.' },
  gap: { uk: 'ВСТАВ ПРОПУЩЕНЕ', ru: 'ВСТАВЬ ПРОПУЩЕННОЕ' },
  pairs: { uk: 'З’ЄДНАЙ ПАРИ', ru: 'СОЕДИНИ ПАРЫ' },
  listen: { uk: 'ПОСЛУХАЙ', ru: 'ПОСЛУШАЙ' },
  listenQ: { uk: 'Яке слово прозвучало?', ru: 'Какое слово прозвучало?' },
  meaning: { uk: 'ЩО ЦЕ ОЗНАЧАЄ?', ru: 'ЧТО ЭТО ЗНАЧИТ?' },
  pairsOk: { uk: 'Усі пари знайдено', ru: 'Все пары найдены' },
  nothing: { uk: 'У цій добірці поки замало слів для тренажера', ru: 'В этой подборке пока мало слов для тренажёра' },
};
const tx = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replace('{' + a + '}', b), L(T[k]));

// Какие задания у какой добірки и подпись над словом (А) / подсказка к парам (В)
const DRILL = {
  synonyms: { modes: ['related', 'related', 'pairs'], label: { uk: 'СИНОНІМ ДО', ru: 'СИНОНИМ К' }, pairHint: { uk: 'Знайди синонім до кожного слова', ru: 'Найди синоним к каждому слову' } },
  antonyms: { modes: ['related', 'related', 'pairs'], label: { uk: 'ПРОТИЛЕЖНЕ ДО', ru: 'ПРОТИВОПОЛОЖНОЕ К' }, pairHint: { uk: 'Знайди протилежне до кожного слова', ru: 'Найди противоположное к каждому слову' } },
  'british-american': { modes: ['related', 'pairs'], label: { uk: 'У США КАЖУТЬ', ru: 'В США ГОВОРЯТ' }, pairHint: { uk: 'Знайди американське слово до британського', ru: 'Найди американское слово к британскому' } },
  plurals: { modes: ['plural'], label: { uk: 'МНОЖИНА', ru: 'МНОЖЕСТВЕННОЕ ЧИСЛО' } },
  situations: { modes: ['related'], label: { uk: 'ЯК СКАЗАТИ ВВІЧЛИВІШЕ?', ru: 'КАК СКАЗАТЬ ВЕЖЛИВЕЕ?' } },
  'false-friends': { modes: ['meaning'] },
  idioms: { modes: ['meaning'] },
  confusing: { modes: ['gap'] },
  similar: { modes: ['gap', 'listen'] },
  'word-family': { modes: ['gap'] },
  comparatives: { modes: ['gap'] },
  linkers: { modes: ['gap'] },
  pronouns: { modes: ['gap'] },
  phrasal: { modes: ['particle'] },
  prepositions: { modes: ['particle'] },
  'adj-prepositions': { modes: ['particle'] },
  collocations: { modes: ['verb'] },
};
export const drillable = (g) => g.type === 'irregular' || !!DRILL[g.id];
const ROUND = 10;
const PARTICLES = ['up', 'down', 'in', 'out', 'on', 'off', 'away', 'back', 'over', 'for', 'at', 'to', 'of', 'with', 'about', 'from', 'by'];

const shuffle = (a) => { const r = [...a]; for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const low = (s) => (s || '').trim().toLowerCase();
const plain = (en) => (en || '').replace(/[[\]]/g, '');
const marked = (en) => [...(en || '').matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]).join(' ');
const uniq = (a) => [...new Map(a.filter(Boolean).map((x) => [low(x), x])).values()];
const pad = (right, own, pool, n = 4) => shuffle(uniq([right, ...shuffle(uniq(own.filter((x) => low(x) !== low(right)))).slice(0, n - 1),
  ...shuffle(uniq(pool.filter((x) => low(x) !== low(right) && !own.some((o) => low(o) === low(x)))))]).slice(0, n));
const exOf = (it, slot) => it.ex.find((e) => e.slot === slot) || null;
const words = (it) => [it.w, ...it.targets.map((x) => x.w)].filter(Boolean);

// Одно задание по строке добірки; null — если из этой строки такое не собрать
function build(mode, it, g, items) {
  const tg = it.targets.filter((x) => x.w);
  const others = items.filter((x) => x !== it);
  if (mode === 'related' || mode === 'plural') {
    if (!tg.length) return null;
    const k = Math.floor(Math.random() * tg.length), right = tg[k].w;
    const pool = mode === 'plural' ? [it.w + 's', it.w + 'es', right + 's', right.replace(/en$/, 'ens')].filter((x) => !/ss$/.test(x) || /ss$/.test(it.w))
      : g.id === 'situations' ? others.map((x) => x.w) : others.flatMap((x) => x.targets.map((y) => y.w));
    const opts = pad(right, [], pool.filter((x) => !words(it).some((w) => low(w) === low(x))));
    return opts.length >= 2 && { mode, it, label: L(DRILL[g.id].label), word: it.w, sub: L(it.tr), right, opts, ex: exOf(it, k), say: it.w };
  }
  if (mode === 'meaning') {
    const right = g.id === 'idioms' ? L(it.targets[0] && it.targets[0].tr) : L(it.tr);
    if (!right) return null;
    const own = g.id === 'false-friends' ? tg.map((x) => L(x.tr)) : [];          // ловушка — значение «друга»
    const pool = others.map((x) => (g.id === 'idioms' ? L(x.targets[0] && x.targets[0].tr) : L(x.tr)));
    return { mode, it, label: L(T.meaning), word: it.w, sub: it.literal ? L(it.literal).replace(/^[^\n«]*\n?/, '') : '', right, opts: pad(right, own, pool), ex: exOf(it, -1) || it.ex[0], say: it.w };
  }
  if (mode === 'gap') {
    const ws = words(it);
    const cands = it.ex.filter((e) => ws.some((w) => low(w) === low(marked(e.en))) && (e.en.match(/\[/g) || []).length === 1);
    if (!cands.length || ws.length < 2) return null;
    const e = cands[Math.floor(Math.random() * cands.length)], right = ws.find((w) => low(w) === low(marked(e.en)));
    const isStart = /^\s*\[/.test(e.en);
    const show = (w) => (isStart ? w.charAt(0).toUpperCase() + w.slice(1) : w);
    return { mode, it, label: L(T.gap), sentence: e.en.replace(/\[[^\]]+\]/, '___'), sub: '', right: show(right), opts: shuffle(uniq(ws.map(show))).slice(0, 4), ex: e, say: plain(e.en) };
  }
  if (mode === 'particle') {
    const base = low(it.w), ok = tg.filter((x) => low(x.w).startsWith(base + ' '));
    if (!ok.length) return null;
    const x = ok[Math.floor(Math.random() * ok.length)], right = x.w.slice(it.w.length + 1);
    const own = ok.map((y) => y.w.slice(it.w.length + 1));
    return { mode, it, label: L(T.gap), word: `${it.w} ___`, sub: L(x.tr), right, opts: pad(right, own, PARTICLES), ex: exOf(it, tg.indexOf(x)), say: x.w, answer: x.w };
  }
  if (mode === 'verb') {
    const x = tg[0]; if (!x || !/\s/.test(x.w)) return null;
    const right = x.w.split(' ')[0];
    const pool = items.flatMap((y) => y.targets.map((z) => (z.w || '').split(' ')[0]));
    return { mode, it, label: L(T.gap), word: `___ ${x.w.slice(right.length + 1)}`, sub: L(x.tr), right, opts: pad(right, [], pool), ex: exOf(it, 0), say: x.w, answer: x.w };
  }
  if (mode === 'listen') {
    const ws = words(it); if (ws.length < 2) return null;
    const right = ws[Math.floor(Math.random() * ws.length)];
    return { mode, it, label: L(T.listen), word: '', sub: L(T.listenQ), right, opts: pad(right, ws, others.flatMap(words), Math.max(3, Math.min(4, ws.length + 1))), ex: null, say: right, auto: true };
  }
  if (mode === 'pairs') {
    const pick = shuffle(items.filter((x) => x.targets.some((y) => y.w))).slice(0, 4);
    if (pick.length < 3) return null;
    const pairs = pick.map((x) => [x.w, x.targets.find((y) => y.w).w]);
    return { mode, it: null, label: L(T.pairs), sub: L(DRILL[g.id].pairHint), pairs, left: shuffle(pairs.map((p) => p[0])), rightCol: shuffle(pairs.map((p) => p[1])) };
  }
  return null;
}

export function makeRound(g, only) {
  const cfg = DRILL[g.id], items = g.items.filter((x) => x.targets && x.targets.length);
  const src = shuffle(only && only.length ? only : items);
  const qs = []; let pairsUsed = false;
  for (const it of src) {
    if (qs.length >= ROUND) break;
    for (const m of shuffle(cfg.modes)) {
      if (m === 'pairs' && (pairsUsed || only)) continue;
      const q = build(m, it, g, items);
      if (q) { if (m === 'pairs') pairsUsed = true; qs.push(q); break; }
    }
  }
  return qs;
}

// 3.18 · Выбор добірки (как страница «Показувати до слова»: блоки по темам, строка — название, лучший результат, шеврон)
export function DrillPick({ course, go, back }) {
  const best = getState().drillBest || {};
  const groups = course.groupList.filter(drillable);
  const blocks = (course.topics || []).map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  const open = (g) => (g.type === 'irregular' ? go('verbs', { group: g.id, train: true }) : go('drill', { group: g.id }));
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${back} />
    <h1 class="title t-heading-h2">${L(T.title)}</h1>
    ${blocks.map(({ tp, items }) => html`<div class="t-overline overline">${tp.section === 'grammar' ? L(T.grammar) : L(tp.title)}</div>
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} light
        sub=${best[g.id] != null ? tx('best', { n: best[g.id], t: ROUND }) : L(T.never)} onClick=${() => open(g)} />`)}</div>`)}
  </${Screen}>`;
}

// 3.19–3.23 · Раунд тренажёра одной добірки
export function Drill({ course, route, back, toast }) {
  const g = course.groupList.find((x) => x.id === route.group);
  const lang = ttsLang(course);
  const R = useRef(null);
  const start = (only) => { R.current = { qs: makeRound(g, only), right: 0, miss: [] }; };
  if (!R.current && g) start();
  const [i, setI] = useState(0);
  const [pick, setPick] = useState(null);           // выбранный вариант (А, Б, Г)
  const [pairSel, setPairSel] = useState(null);     // В: выбранное слово слева
  const [pairDone, setPairDone] = useState([]);     // В: найденные пары (слова слева)
  const [pairBad, setPairBad] = useState(null);     // В: неверная пара — подсветить на миг
  const [pairErr, setPairErr] = useState(0);
  const [done, setDone] = useState(false);
  const [, force] = useState(0);
  const qs = R.current ? R.current.qs : [];
  const q = qs[i];
  useEffect(() => { if (!g || qs.length < 3) { toast && toast(L(T.nothing)); back(); } }, []);
  useEffect(() => { if (q && q.auto) setTimeout(() => tts.speak(q.say, lang), 250); }, [i, done]);
  if (!g || !q && !done) return null;
  const n = qs.length;
  const answered = q && (q.mode === 'pairs' ? pairDone.length === q.pairs.length : pick != null);

  const choose = (o) => {
    if (pick != null) return;
    setPick(o);
    const ok = low(o) === low(q.right);
    if (ok) R.current.right++; else if (q.it) R.current.miss.push(q.it);
    if (getState().autoplay && q.mode !== 'listen') tts.speak(q.answer || (q.mode === 'gap' ? q.say : q.right), lang);
  };
  const tapLeft = (w) => { if (!pairDone.includes(w)) setPairSel(w); };
  const tapRight = (w) => {
    if (!pairSel) return;
    const p = q.pairs.find((x) => x[0] === pairSel);
    if (p && p[1] === w) {
      const nd = [...pairDone, pairSel]; setPairDone(nd); setPairSel(null);
      if (nd.length === q.pairs.length && pairErr === 0) R.current.right++;
    } else { setPairBad(w); setPairErr(pairErr + 1); setTimeout(() => setPairBad(null), 500); }
  };
  const next = () => {
    if (i + 1 >= n) {
      const best = Math.max((getState().drillBest || {})[g.id] || 0, R.current.right);
      update((s) => { s.drillBest = { ...(s.drillBest || {}), [g.id]: best }; });
      setDone(true); scrollTo(0, 0); return;
    }
    setI(i + 1); setPick(null); setPairSel(null); setPairDone([]); setPairErr(0); scrollTo(0, 0);
  };
  const restart = (only) => { start(only); setI(0); setPick(null); setPairSel(null); setPairDone([]); setPairErr(0); setDone(false); force((x) => x + 1); scrollTo(0, 0); };

  if (done) {
    const r = R.current.right, best = (getState().drillBest || {})[g.id] || r;
    const miss = [...new Set(R.current.miss)];
    const pct = r / n;
    // 3.23 — как итог добірки 3.11: кольцо, заголовок, кнопки внизу
    return html`<${Screen} cls="screen--done screen--center" tone="none" bottom=${html`<div class="done-actions">
        <${Button} label=${L(T.again)} onClick=${() => restart()} />
        ${miss.length > 0 && html`<${Button} variant="secondary" label=${L(T.mistakes)} onClick=${() => restart(miss)} />`}
        <button class="link-btn t-title-m" onClick=${back}>${L(T.finish)}</button></div>`}>
      <div class="done">
        <${Ring} value=${r} total=${n} caption=${tx('of', { t: n })} />
        <div class="done__head"><h1 class="t-heading-h1">${L(pct >= 0.8 ? T.great : pct >= 0.5 ? T.good : T.more)}</h1>
          <p class="t-body-16 muted">${tx('sub', { g: L(g.title), b: best, t: n })}${miss.length ? L(T.subMiss) : ''}</p></div>
      </div>
    </${Screen}>`;
  }

  const ok = pick != null && low(pick) === low(q.right);
  const st = (o) => (pick == null ? '' : low(o) === low(q.right) ? 'correct' : o === pick ? 'wrong' : 'dim');
  const long = (q.opts || []).some((o) => o.length > 16);
  return html`<${Screen} cls="screen--drill screen--grey" tone="sky" bottom=${html`<${Button} label=${L(T.next)} onClick=${next} disabled=${!answered} />`}>
    <${TopBar} onClose=${back} total=${n} done=${i + (answered ? 1 : 0)} count=${`${i + 1} / ${n}`} />
    <div class="card drill-card">
      <div class="drill-card__head"><div class="drill-card__text">
        <span class="t-overline muted">${q.label}</span>
        ${q.sentence ? html`<span class="t-word-l drill-sentence">${q.sentence}</span>` : q.word && html`<span class="t-word-xl">${q.word}</span>`}
        ${q.sub && html`<span class="t-translation-m muted">${q.sub}</span>`}</div>
        ${q.say && q.mode !== 'pairs' && (q.mode === 'listen' || q.mode === 'related' || q.mode === 'meaning' || q.mode === 'plural')
          && html`<${SpeakButton} text=${q.say} lang=${lang} />`}</div>
      ${answered && q.mode !== 'pairs' && html`<span class=${cx('pill', ok ? 'pill--lime' : 'pill--coral')}>${L(ok ? T.right : T.wrong)}</span>`}
    </div>
    ${answered && q.mode !== 'pairs' && html`<div class="card drill-result">
      <span class="t-label-16-strong">${q.answer || q.right}</span>
      ${q.ex && html`<p class="t-label-14">${plain(q.ex.en)}</p><p class="t-label-14 muted">${L(q.ex)}</p>`}</div>`}
    ${q.mode === 'pairs' ? html`<div class="drill-pairs">
        <div class="drill-pairs__col">${q.left.map((w) => html`<button key=${w} class=${cx('dopt', pairDone.includes(w) && 'dopt--dim', pairSel === w && 'dopt--sel')} onClick=${() => tapLeft(w)}>${w}</button>`)}</div>
        <div class="drill-pairs__col">${q.rightCol.map((w) => {
          const got = q.pairs.some((p) => p[1] === w && pairDone.includes(p[0]));
          return html`<button key=${w} class=${cx('dopt', got && 'dopt--dim', pairBad === w && 'dopt--wrong')} onClick=${() => !got && tapRight(w)}>${w}</button>`;
        })}</div></div>
        ${answered && html`<div class="card drill-result"><span class=${cx('pill', pairErr ? 'pill--coral' : 'pill--lime')}>${L(pairErr ? T.wrong : T.right)}</span>
          <span class="t-label-14 muted">${L(T.pairsOk)}</span></div>`}`
      : html`<div class=${cx('drill-opts', long && 'drill-opts--list')}>${q.opts.map((o) => html`<button key=${o} class=${cx('dopt', st(o) && 'dopt--' + st(o))} onClick=${() => choose(o)}>${o}</button>`)}</div>`}
  </${Screen}>`;
}
