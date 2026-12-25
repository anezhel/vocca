// Тип группы «irregular»: неправильные глаголы. Глаголы учатся только здесь, в ежедневное занятие не попадают.
// У латышского (25.12.2026) те же экраны: метки, названия групп и спряжение — в pack.js (forms, kinds, conj), лица и времена — content/lv/forms.js.
// 12  — тест на 150 заданий, лента групп («Усі форми однакові», «2 форми однакові», «3 форми різні») и глаголы с ошибками (25.12.2026).
// 12b — карточки глаголов одной сложности (вид — 3.13 из Figma v2, см. VerbCard): «Далі», по CONFIG.verbSessionSize за заход, в конце итог (done.js).
// Тест по формам — общий: src/screens/drill.js, предложения с пропуском собирает src/core/quiz.js (24.12.2026).
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { CONFIG } from '../config.js';
import { tri, tr3, fakesOf } from '../content/index.js';
import { t, L, pn } from '../i18n/index.js';
import { update, progress, getState } from '../core/store.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { Screen, TopBar, Title, Button, Icon, SpeakButton, Overline, Mark, Example, FormTag, LevelTag, cx, useSwipe, enterCls, hideTrCls, revealTr, BigWord, textLang, useKeepScroll } from '../ui/kit.js';
import { GroupDone } from './done.js';
import { TestButton } from '../ui/test-button.js';
import { mistakesOf } from '../core/quiz.js';
import { rightIn } from '../core/test-state.js';
import { addIrregular } from '../core/forms.js';
import { verbForms } from '../core/verbs.js';

const norm = (s) => s.toLowerCase().replace(/\s+/g, ' ').trim();
const kindOf = (v) => (norm(v.v1) === norm(v.v2) && norm(v.v2) === norm(v.v3) ? 'same'
  : norm(v.v2) === norm(v.v3) || norm(v.v1) === norm(v.v3) || norm(v.v1) === norm(v.v2) ? 'two' : 'diff');
const KINDS = ['same', 'two', 'diff'];

const HINTED = { same: 'same', long: 'two' };   // латышские: одинаковые формы, глаголы на -ēt, -īt, -āt, остальные
function load(rows, g, course) {
  return rows.filter((r) => r.v1 && r.v2 && r.v3).map((r) => {
    const v = { id: r.v1, v1: r.v1, v2: r.v2, v3: r.v3, ipa: [r.ipa1 || '', r.ipa2 || '', r.ipa3 || ''], lvl: r.level || 'A2', hint: r.hint || '',
      tr: tr3(r), fakes: fakesOf(r.fakes),
      note: tr3(r, 'note'),
      ex: [1, 2, 3].map((i) => tri(r, 'ex' + i)).filter((x) => x && x.en) };
    v.tags = verbForms(g).map((f) => f.tag);
    if (g.forms) {   // solo — только в третьем лице: vajag, līst; show — «es eju», под ней more — «tu ej, viņš iet»
      const solo = !/^tu /.test(r.more2);
      return Object.assign(v, { kind: HINTED[r.hint] || 'diff', F: course.forms.formsOf(r.v1, 'verb'), solo, show: [r.v1, ...[r.v2, r.v3].map((x) => (solo ? x : 'es ' + x))], more: ['', r.more2, r.more3], conj: r.conj });
    }
    v.kind = kindOf(v); v.show = [r.v1, r.v2, r.v3];
    addIrregular(r.v1, ...[r.v2, r.v3].map((f) => f.split('/').map((x) => x.trim()).filter(Boolean)));   // go → went, gone — для выделения в примерах и для теста
    return v;
  });
}

// Запись глагола в прогрессе: seen — карточку посмотрели (12b)
const cards = (course) => progress(course.id).verbs;
const seen = (c) => !!c;

function stats(course, g) {
  const cs = cards(course), total = g.items.length;
  const nSeen = g.items.filter((v) => seen(cs[v.id])).length;
  const status = !nSeen ? 'fresh' : nSeen >= total ? 'done' : 'learning';
  const subtitle = !nSeen ? pn(total, 'verbs') : nSeen >= total ? t('groups.allLearned', { n: total }) : t('groups.learnedOf', { a: nSeen, b: total });
  return { total, learned: nSeen, status, subtitle };
}

// 3.12 (вариант «Лента», 25.12.2026, Figma 3.12e): тест, ряд светло-голубых карточек групп листается вбок, ниже — «Стоит повторить».
// В карточке группы — глагол-пример: одинаковые формы стоят в одном белом блоке, разные — в отдельных.
// Нажатие на карточку — 3.13 (картки дієслова этой группы). С 2.2 сюда же, с выбранной «Кількість слів» (route.size).
// «Стоит повторить» — глаголы с ошибками в тесте (уходят после двух верных ответов), просто список, строки не нажимаются.
// Линия внизу карточки — глаголы группы, на которые в тесте отвечено верно (25.12.2026; раньше — просмотренные карточки).
// Ошибка убирает глагол из линии, пока он в «Стоит повторить».
const SAMPLE = { same: 'put', two: 'have', diff: 'go' };
const kindName = (g, kind) => (g.kinds ? L(g.kinds[kind].title) : t('verbs.' + kind)), sampleOf = (g, kind) => (g.kinds ? g.kinds[kind].sample : SAMPLE[kind]);
const blocksOf = (v) => [v.v1, v.v2, v.v3].reduce((l, w, k) => { const b = l[l.length - 1]; if (b && b[0].w === w) b.push({ w, k }); else l.push([{ w, k }]); return l; }, []);
function Home({ course, group, route, go, back }) {
  const right = (list) => rightIn(course, group, list);
  const lang = ttsLang(course), ref = useRef(null);
  const again = mistakesOf(course).filter((m) => m.g === group).map((m) => m.it).reverse();   // последние ошибки — сверху
  useEffect(() => { if (route.x) ref.current.scrollLeft = route.x; }, []);   // вернулись «Назад» — ряд там же
  return html`<${Screen} cls="screen--verbs" tone="sky">
    <${TopBar} onBack=${back} />
    <div class="verbs-head"><${Title} main=${L(group.title)} /><p class="t-label-16-regular muted">${`${pn(group.items.length, 'verbs')} · ${t('verbs.right', { n: right(group.items) })}`}</p></div>
    <${TestButton} course=${course} x=${{ group }} go=${go} />
    <div class="rail" ref=${ref} onScroll=${(e) => { route.x = e.currentTarget.scrollLeft; }}>${KINDS.map((kind) => {
      const list = group.items.filter((v) => v.kind === kind), ex = list.find((v) => v.id === sampleOf(group, kind)) || list[0], n = right(list);
      if (!ex) return null;
      return html`<button key=${kind} class="verb-tile" onClick=${() => go('verbs', { group: group.id, kind, size: route.size })}>
        <span class="verb-tile__top"><span class="t-title-l">${kindName(group, kind)}</span><${Icon} name="arrow-right" size=${20} /></span>
        <span class="verb-tile__forms" aria-hidden="true">${blocksOf(ex).map((b) => html`<span class="verb-tile__block" style=${`flex-grow:${b.length}`}>${b.map(({ w, k }) => html`<span class="verb-tile__form"><${FormTag} tag=${ex.tags[k]} /><span class="t-word-m" lang=${lang}>${w}</span></span>`)}</span>`)}</span>
        <span class="verb-tile__foot"><span class="meter"><i style=${`width:${(n / list.length) * 100}%`}></i></span><span class="t-label-14">${`${n} / ${list.length}`}</span></span>
      </button>`;
    })}</div>
    ${again.length > 0 && html`<div class="card-section"><${Overline} cls="card-section__title">${t('verbs.again')}</${Overline}>
      <div class="card text-rows">${again.map((v) => html`<div key=${v.id} class="text-rows__row"><div class="t-word-m" lang=${lang}>${[v.v1, v.v2, v.v3].join(' — ')}</div><div class="t-label-14 muted" lang=${textLang(L(v.tr))}>${L(v.tr)}</div></div>`)}</div></div>`}
  </${Screen}>`;
}

// 3.13 · Картка дієслова (макет обновлён 20.11.2026): без заголовка — сразу под верхней строкой три белые карточки через 4 —
// по одной на форму. В карточке: лаймовый тег V1 / V2 / V3 (Label/12 Semibold, сверху 8), форма (Word/L), транскрипция
// (у V1 — Label/16, у V2 и V3 — Label/14), у V1 под ней перевод глагола; озвучка в обводке; через 12 — пример в сером блоке (поля 6 / 16).
// Заголовок (название группы) убран 20.11.2026. Подписей «теперішній час…» и пояснения в макете нет.
// compact — в занятии (2.3b, макет 20.11.2026): без перевода у V1 (он в карточке слова над формами), форма мельче (Label/17 Medium),
// транскрипция у всех трёх Label/14, тег ближе к слову (сверху 2, до формы 8).
// Примеры трёх форм отдельной карточкой «Приклади · 3 форми дієслова» — в занятии (2.3b), перед «Порівняй» (25.11.2026).
// В компактной карточке форм (compact) примеров нет; на 3.13 они по-прежнему под каждой формой.
// С 06.12.2026 (просьба дизайнера) «Приклади» — подпись над карточкой, в карточке — «3 форми дієслова».
export const VerbExamplesCard = ({ v, gram }) => html`<div class="card card--lesson"><${Overline} h=${3}>${t('lesson.formsLink')}</${Overline}>
  <div class="examples">${v.ex.map((ex, i) => html`<${Example} ex=${ex} pre=${v.tags[i]} hl=${(v['v' + (i + 1)] || '').split(' / ')} gram=${gram} />`)}</div></div>`;
export const VerbExamples = ({ v, gram }) => html`<div class="card-section"><${Overline} cls="card-section__title">${t('lesson.examples')}</${Overline}><${VerbExamplesCard} v=${v} gram=${gram} /></div>`;

export function VerbCard({ v, lang, compact, tr }) {
  const form = (n) => v.show[n - 1], more = (n) => (v.more && v.more[n - 1]) || '';
  // compact (занятие, 2.3b): одна белая карточка, формы через линию — как синонимы (25.11.2026); на 3.13 — три карточки
  return html`<div class=${cx('verb-forms', compact && 'card verb-forms--compact')}>${[1, 2, 3].map((n) => {
    const ex = v.ex[n - 1];
    return html`<div key=${n} class=${cx('verb-form', !compact && 'card')}>
      <div class="verb-form__head">
        <${FormTag} tag=${v.tags[n - 1]} />
        <div class="verb-form__text"><div class="t-word-m" lang=${lang}>${form(n)}</div>
          ${v.ipa[n - 1] && html`<div class="t-label-14 muted" aria-hidden="true">/${v.ipa[n - 1]}/</div>`}
          ${more(n) && html`<div class="t-label-14 muted" lang=${lang}>${more(n)}</div>`}
          ${n === 1 && (!compact || tr) && v.tr && html`<div class="t-label-14 muted tr">${L(v.tr)}</div>`}</div>
        <${SpeakButton} text=${[form(n).replace(' / ', ', '), more(n)].filter(Boolean).join(', ')} lang=${lang} />
      </div>
      ${ex && !compact && html`<div class="verb-ex__box"><div class="t-body-16-medium"><${Mark} text=${ex.en} hl=${form(n).split(' / ')} /></div>
        <div class="t-label-14 muted tr">${L(ex)}</div></div>`}
    </div>`;
  })}</div>`;
}

// 3.13 (решение дизайнера, 25.11.2026): как в занятии (2.3b) — одна карточка форм с линиями (у V1 перевод — здесь нет карточки
// слова над формами) и под ней «Приклади · 3 форми дієслова». Раньше — три карточки с примером под каждой формой.
// С 25.11.2026 (макет 3.13 дизайнера) сверху — карточка самого слова, как в занятии: уровень, на котором слово учится
// (из words.tsv), «НЕПРАВИЛЬНЕ ДІЄСЛОВО», слово Word/XL, транскрипция, озвучка, перевод Translation/M; поэтому у V1 перевода нет.
const cap = (x) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : x);
function VerbForms({ course, group, v, lang }) {
  const word = v.v1.split(' / ')[0];
  // уровень — как у слова в words.tsv (там его и учат); нет в words.tsv (be, burst, arise… — 15 глаголов) — уровень из таблицы глаголов
  const lvl = (course.byText && course.byText.get(word.toLowerCase()) || {}).lvl || v.lvl;
  return html`<div class="verb-stack verb-stack--12">
    <div class="card word-main">
      <div class="word-main__top"><${LevelTag} lvl=${lvl} size="m" /><${Overline} h=${0}>${group.conj ? L(group.conj[v.conj]) : t('verbs.irregular')}</${Overline}></div>
      <div class="new-head"><div class="new-head__text">
        <${BigWord} text=${cap(word)} h=${1} lang=${lang} />
        ${v.ipa[0] && html`<div class="t-label-16-regular muted" aria-hidden="true">/${v.ipa[0]}/</div>`}</div>
        <${SpeakButton} text=${word} lang=${lang} /></div>
      <div class="t-translation-m tr" lang=${textLang(L(v.tr))}>${cap(L(v.tr))}</div>
    </div>
    <${VerbCard} v=${v} lang=${lang} compact /><${VerbExamples} v=${v} /></div>`;
}

// Экран 12b (3.13): карточка глагола, внизу ‹ · «Пройти тест» · ›, как в подборках (25.12.2026; раньше «Уже знаю»);
// из теста возвращаемся на тот же глагол, а глаголы, которые уже смотрели, тест спрашивает раньше. После порции — итог 19c. Свайп вправо — предыдущий глагол, влево — вперёд до уже просмотренного.
function VerbCards({ course, group, route, go: go0, back }) {
  const go = useKeepScroll(route, go0), kept = route.kept || {};
  const lang = ttsLang(course);
  const N = route.size === 'all' ? Infinity : route.size || CONFIG.verbSessionSize;   // «Кількість слів» с 2.2
  const kind = route.kind || (group.items.find((v) => v.id === route.from) || { kind: 'two' }).kind;
  const of = group.items.filter((v) => v.kind === kind);
  // сначала непросмотренные; если просмотрены все — вся подгруппа заново, начиная с давно виденных
  // из поиска (route.from) — сначала этот глагол
  const [{ queue, again }] = useState(() => { if (kept.queue) return kept; const cs = cards(course), one = of.find((v) => v.id === route.from); if (one) return { queue: [one, ...of.filter((v) => v !== one)] }; const unseen = of.filter((v) => !seen(cs[v.id]));
    return unseen.length ? { queue: unseen } : { again: true, queue: [...of].sort((a, b) => (cs[a.id].seen || 0) - (cs[b.id].seen || 0)) }; });
  const [start, setStart] = useState(kept.start || 0);
  const [pos, setPos] = useState(kept.pos || 0);
  const [done, setDone] = useState(false);
  const list = queue.slice(start, start + N);
  const left = Math.max(0, queue.length - start - list.length);
  const v = list[pos];
  const kindTitle = kindName(group, kind);
  const [far, setFar] = useState(kept.far || 0);
  const [enter, setEnter] = useState(null);
  const step = (p, dir) => { setPos(p); setEnter(dir); scrollTo(0, 0); };
  useSwipe(done ? () => { setDone(false); setEnter('left'); scrollTo(0, 0); } : pos > 0 ? () => step(pos - 1, 'left') : null,
    done ? null : () => (pos < far ? step(pos + 1, 'right') : next('right')));   // вперёд — всегда, как «Далі» (25.11.2026)
  const restart = (s) => { setStart(s); setPos(0); setFar(0); setEnter(null); setDone(false); scrollTo(0, 0); };
  // Звук включён — глагол (1-я форма) озвучивается при перелистывании (26.11.2026)
  useEffect(() => { if (!done && v && getState().autoplay !== false) tts.speak(v.v1.split(' / ')[0], lang); }, [start, pos, done]);

  if (done || !v) {
    const cs = cards(course);
    return html`<${GroupDone} title=${kindTitle} seen=${again ? start + list.length : of.filter((x) => seen(cs[x.id])).length} total=${of.length}
      left=${left} next=${Math.min(N, left)} unit="verbs" onFinish=${back} onMore=${() => restart(start + N)} onRepeat=${() => restart(start)} />`;
  }
  function next(dir = null) {
    markSeen(course, group, v);
    if (pos + 1 < list.length) { step(pos + 1, dir); setFar(Math.max(far, pos + 1)); } else { setFar(Math.max(far, pos)); setEnter(dir); setDone(true); }
  }
  function toTest() {
    markSeen(course, group, v); route.kept = { queue, again, start, pos, far }; go('drill', { group: group.id });
  }
  return html`<${Screen} key=${start + ':' + pos} cls=${cx('screen--lesson', hideTrCls(), enterCls(enter))} tone="sky" onClick=${revealTr} bottom=${html`<div class="row-arrows row-arrows--compact">
      <button class="nav-arrow" disabled=${pos === 0} onClick=${() => step(pos - 1, 'left')} aria-label=${t('lesson.prevWord')}><${Icon} name="chevron-left" size=${22} /></button>
      <${Button} variant="secondary" label=${t('today.trainer')} onClick=${toTest} />
      <button class="nav-arrow" onClick=${() => (pos < far ? step(pos + 1, 'right') : next('right'))} aria-label=${t('lesson.nextWord')}><${Icon} name="chevron-right" size=${22} /></button></div>`}>
    <${TopBar} onClose=${back} total=${list.length} done=${pos + 1} count=${`${pos + 1} / ${list.length}`} sound eye />
    <${VerbForms} course=${course} group=${group} v=${v} lang=${lang} />
  </${Screen}>`;
}

// Для занятия по добіркам (src/screens/collection.js): глаголы по одному с «Далі» — сначала непросмотренные,
// от простых (все формы одинаковые) к сложным; если просмотрены все или «Повторити» — все заново.
const KIND_ORDER = { same: 0, two: 1, diff: 2 };
function queue(course, g, review) {
  const cs = cards(course);
  const sorted = [...g.items].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]);
  const unseen = sorted.filter((v) => !seen(cs[v.id]));
  return review || !unseen.length ? sorted : unseen;
}
function markSeen(course, g, v) { update(() => { const cs = cards(course); cs[v.id] = { ...(cs[v.id] || {}), seen: Date.now() }; }); }
function progressOf(course, g) { const cs = cards(course); return { seen: g.items.filter((v) => seen(cs[v.id])).length, total: g.items.length }; }
function Item({ course, group, item }) {
  return html`<${VerbForms} course=${course} group=${group} v=${item} lang=${ttsLang(course)} />`;
}

function GroupScreen(props) {
  return props.route.name === 'verbs' ? html`<${VerbCards} ...${props} />` : html`<${Home} ...${props} />`;
}

export default { load, stats, queue, markSeen, progressOf, Item, noTitle: true, Screen: GroupScreen, routes: ['verbs'] };
