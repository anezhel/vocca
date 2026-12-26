// «Подборки слов» и «Грамматика» (23.12.2026). Вид «Практики» выбирают в настройках, «Тема» (s.practice):
//   'list' — «Список»: строки раскрываются на месте (practice-list.js);
//   'mosaic' — «Мозаика» (Figma 2.1d–2.1g): строка → экран с переключателем и плитками по две в ряд;
//   'lenta' — «Лента» (Figma 2.1L): карточки листаются вбок, следующая выглядывает справа.
// В «Мозаике» и «Ленте» нажатие → список: подборки темы или правила уровня. Данные у всех видов одни.
import { feature } from '../config.js';
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { LEVELS } from '../content/index.js';
import { t, L, pn, uiLang } from '../i18n/index.js';
import { getState, progress } from '../core/store.js';
import { learnPrefs } from '../core/session.js';
import { GROUP_TYPES } from '../groups/index.js';
import { TEST } from '../core/gap.js';
import { grammarTopics } from '../core/quiz.js';
import { drillable, testGroups } from '../core/quiz-groups.js';
import { topicTest, testState, rightIn } from '../core/test-state.js';
import { TopicRow, ShareRing, testLine } from '../ui/test-button.js';
import { Screen, TopBar, Segmented, SpringButton, Icon, IconButton, cx, useKeepScroll, useEscape } from '../ui/kit.js';

export const PRACTICE_VIEWS = ['list', 'mosaic', 'lenta'];
export const practiceView = () => (PRACTICE_VIEWS.includes(getState().practice) ? getState().practice : 'lenta');

// Вид темы слов: цвет и иконка. Новая тема без строки здесь — лавандовая с сеткой.
const LOOK = { verbs: ['lavender', 'bolt'], links: ['sky', 'layers'], forms: ['mint', 'edit'], phrases: ['peach', 'chat'], confusing: ['pink', 'refresh'] };

// ── Данные ──
// Темы раздела (course.topics в pack.js) с их подборками или правилами; порядок — как в pack.js.
export function topicsOf(course, section) {
  const list = course.groupList.map((g) => ({ g, s: GROUP_TYPES[g.type].stats(course, g) }));
  const topics = (course.topics || []).filter((tp) => (tp.section || 'words') === section);
  const known = new Set((course.topics || []).map((tp) => tp.id));
  const blocks = topics.map((tp) => ({ id: tp.id, title: L(tp.title), tr: tp.tr, tabs: !!tp.tabs, direct: !!tp.direct, items: tp.list === 'items' ? ruleRows(list, tp) : list.filter(({ g }) => g.topic === tp.id) }));
  // подборки без темы (или с темой, которой нет в списке) — в «Другие подборки»
  if (section === 'words') blocks.push({ id: 'other', title: t('today.groupsOther'), items: list.filter(({ g }) => !known.has(g.topic)) });
  // уровень темы — самый низкий из её правил / слов
  const lvOf = (items) => LEVELS.find((l) => items.some(({ g, rule }) => (rule ? rule.lvl === l : (g.items || []).some((it) => it.lvl === l)))) || LEVELS[0];
  return blocks.filter((b) => b.items.length).map((b) => ({ ...b, lvl: lvOf(b.items) }));
}

// Тема-список правил (tp.list === 'items'): сами правила по порядку. Конструкции (свой kind, be going to) не входят.
// labels — свои подписи; short: true — без первого слова (Present Simple → Simple), 'first' — только первое, 'last' — последнее.
function ruleRows(list, tp) {
  let n = 0;
  return list.filter(({ g }) => g.topic === tp.id).flatMap(({ g, s }) => (g.items || []).filter((it) => !it.kind).map((it) => {
    const [head, ...rest] = it.name.split(' ');
    const short = tp.labels ? tp.labels[n++] || it.name : tp.short === 'first' ? head : tp.short === 'last' ? rest[rest.length - 1] || it.name : tp.short ? rest.join(' ') || it.name : it.name;
    return { g, s, rule: { ...it, short } };
  }));
}

// Пройдено в списке темы: у подборок — выученные слова, у правил — открытые правила (правило отмечается, когда его открыли)
function doneOf(course, items) {
  const seen = progress(course.id).groups;
  return items.reduce((a, { g, s, rule }) => (rule
    ? { a: a.a + ((seen[g.id] || { seen: {} }).seen[rule.id] ? 1 : 0), b: a.b + 1 }
    : { a: a.a + s.learned, b: a.b + s.total }), { a: 0, b: 0 });
}

// Линии и кольца — верные ответы в тестах (25.12.2026; раньше — выученное и открытое). Предложения для тестов ещё скачиваются —
// считаем, что в тесте 50 заданий
const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);
function testShare(course, tps) {
  const tests = tps.map((tp) => testState(course, topicTest(course, tp)));
  return tests.length ? sum(tests, (s) => s.ok) / sum(tests, (s) => s.t || TEST) : 0;
}

// Плитки раздела: темы слов или уровни грамматики
export function tilesOf(course, section) {
  const blocks = topicsOf(course, section);
  if (section === 'words') {
    return blocks.map((b) => {
      const n = sum(b.items, ({ s }) => s.total), [tone, icon] = LOOK[b.id] || ['lavender', 'grid'];
      return { id: b.id, title: b.title, sub: pn(b.items.length, 'collections'), words: pn(n, 'words'), tone, icon, share: n ? sum(b.items, ({ g }) => rightIn(course, g)) / n : 0 };
    });
  }
  return LEVELS.map((l) => ({ l, bs: blocks.filter((b) => b.lvl === l) })).filter((x) => x.bs.length).map(({ l, bs }) => ({
    id: l, lvl: l, title: t('levels.' + l), sub: pn(bs.length, 'topics'), kind: t('today.grammar'),   // kind — раздел перед числом тем, в «Ленте» заголовков рядов нет
    share: testShare(course, bs.map((b) => course.topics.find((tp) => tp.id === b.id))),
  }));
}

// ── Что открывается ──
// подборка — занятие, правило — его экран; «3 формы глаголов» и алфавит — свои экраны (алфавит из итога теста — сразу на букве этого правила)
export function openItem(course, go, { g, s, rule }) {
  if (GROUP_TYPES[g.type].Screen) return go('group', { group: g.id, letter: rule && g.items.find((x) => x.kind === rule.name).id });
  if (rule) return go('collection', { groups: [g.id], from: rule.id, review: true });
  return go('collection', { groups: [g.id], size: learnPrefs(course).size, review: s.status === 'done' });
}
// тема с табами — один экран с переключателем правил вверху
export const openTabs = (go, b) => go('collection', { groups: [b.items[0].g.id], from: b.items[0].rule.id, review: true, tabs: true });

// ── Плитка («Мозаика») и карточка («Лента») ──
export const Bar = ({ share }) => html`<span class="tile__bar"><i style=${`width:${share > 0 ? Math.max(share * 100, 4) : 0}%`}></i></span>`;

// Пружинит вся карточка; в ленте — только от нажатия, при свайпе стоит на месте (spring="tap", 25.12.2026)
function Tile({ x, big, onClick }) {
  return html`<${SpringButton} cls=${cx('tile', big && 'tile--big', x.act && 'tile--act', x.tone && 'tile--' + x.tone)} spring=${big ? 'tap' : true} data-level=${x.lvl} onClick=${onClick}>
    <span class="tile__top">${x.lvl ? html`<span class="tile__lvl">${x.lvl}</span>` : html`<span class="tile__icon"><${Icon} name=${x.icon} size=${big ? 22 : 20} /></span>`}
      ${big && html`<span class="tile__go"><${Icon} name="arrow-right" size=${20} /></span>`}</span>
    <span class="tile__text"><span class="tile__title">${x.title}</span><span class="t-label-13">${big && x.kind && `${x.kind} · `}${x.sub}${big && x.words && ` · ${x.words}`}</span>${big && x.all && html`<span class="t-label-13 tile__all"><span>${x.all} · </span>${x.count}</span>`}</span>
    ${!x.act && html`<${Bar} share=${x.share} />`}</${SpringButton}>`;
}

// «Таблица времён» — первая карточка ленты «Грамматика» (23.12.2026); полоска — от всех заданий в тестах Past, Present и Future
export const tensesTile = (course, sub) => ({ id: 'tenses', icon: 'clock', tone: 'pink', title: t('today.tenses'), sub, share: testShare(course, grammarTopics(course, 'tenses')) });
// «Проверь себя / Пройти тест / Все грамматические темы · 43 темы» (26.12.2026); в узкой плитке «Мозаики» — без третьей строки
const trainerTile = (course, section) => {
  const words = section === 'words', n = words ? testGroups(course).length : grammarTopics(course).length;
  return { act: true, icon: 'question', title: t('today.trainerHead'), sub: t('today.trainer'), all: t(words ? 'today.trainerSub' : 'today.trainerTopics'), count: pn(n, words ? 'collections' : 'topics') };
};
export const openTrainer = (go, section) => (section === 'words' ? go('drill-pick') : go('grammar-pick', { section }));

// «Лента»: ряд карточек, листается вбок. Место в ряду помним — вернулись из списка на ту же карточку (rail — объект экрана «Практика»).
// first — своя карточка в начале ряда: { x, run }
export function Rail({ course, section, title, go, rail, first }) {
  const ref = useRef(null);
  useEffect(() => { if (rail[section]) ref.current.scrollLeft = rail[section]; }, []);
  const tiles = tilesOf(course, section);
  if (!tiles.length) return null;
  return html`<section class="rail-wrap" aria-label=${title}>
    ${feature('railTitles') && html`<h2 class="t-title-l rail-title">${title}</h2>`}
    <div class="rail" ref=${ref} onScroll=${(e) => { rail[section] = e.currentTarget.scrollLeft; }}>
      ${first && html`<div key="first" class="rail__cell"><${Tile} x=${first.x} big onClick=${first.run} /></div>`}
      ${tiles.map((x) => html`<div key=${x.id} class="rail__cell"><${Tile} x=${x} big onClick=${() => go('topic', { section, id: x.id })} /></div>`)}
      <div key="act" class="rail__cell"><${Tile} x=${trainerTile(course, section)} big onClick=${() => openTrainer(go, section)} /></div></div></section>`;
}

const enter = (route) => cx('screen--tab', !route.seen && 'screen--from-right');   // вернулись «Назад» — без выезда справа

// 2.1d / 2.1e — «Мозаика»: переключатель «Подборки | Грамматика» и плитки
export function Topics({ course, route, go: go0, back }) {
  const go = useKeepScroll(route, go0);
  const has = { words: tilesOf(course, 'words'), grammar: tilesOf(course, 'grammar') };
  const [section, setSection] = useState(route.section || 'words');
  const pick = (v) => { route.section = v; setSection(v); };   // запомнить в стеке: из списка вернёмся в тот же раздел
  return html`<${Screen} cls=${enter(route)}>
    <${TopBar} onBack=${back} />
    ${has.words.length > 0 && has.grammar.length > 0 && html`<${Segmented} value=${section} onChange=${pick}
      options=${[{ value: 'words', label: t('today.collectionsShort') }, { value: 'grammar', label: t('today.grammar') }]} />`}
    <div class="tiles">${has[section].map((x) => html`<${Tile} key=${x.id} x=${x} onClick=${() => go('topic', { section, id: x.id })} />`)}
      ${section === 'words' && html`<${Tile} key="act" x=${trainerTile(course, section)} onClick=${() => openTrainer(go, section)} />`}</div>
    ${section === 'grammar' && html`<button class="trainer-btn t-label-16-strong" onClick=${() => openTrainer(go, section)}>${t('today.trainer')}</button>`}
  </${Screen}>`;
}

// Экран уровня грамматики (25.12.2026; были строки с кольцом в одной карточке): без градиента; сверху та же карточка уровня, что на «Практике», но без полоски, слева от неё «Назад»;
// ниже темы — каждая на своей карточке: серое кольцо (верные ответы в тесте — чёрным), название, перевод; «32 из 50» — когда тест начат или пройден
// Такая же шапка у «Пройти тест» (26.12.2026): act и icon вместо уровня
export function LevelHead({ x, back }) {
  useEscape(back);
  return html`<div class="top-bar top-bar--level"><${IconButton} icon="arrow-left" size=${48} onClick=${back} label=${t('common.back')} /><div class=${cx('tile tile--big tile--head', x.act && 'tile--act')} data-level=${x.lvl}>${x.lvl ? html`<span class="tile__lvl" aria-hidden="true">${x.lvl}</span>` : html`<span class="tile__icon"><${Icon} name=${x.icon} size=${22} /></span>`}
  <span class="tile__text"><h1 class="tile__title" aria-label=${x.lvl ? `${x.lvl}, ${x.title}` : null}>${x.title}</h1><span class="t-label-13">${x.kind} · ${x.sub}</span></span></div></div>`;
}
const LevelTopic = ({ lvl, title, sub, test, tried, d, run }) => html`<${SpringButton} cls="tile tile--topic" spring=${true} data-level=${lvl} aria-label=${[title, sub, test].filter(Boolean).join('. ')} onClick=${run}>
  <${ShareRing} a=${d.a} b=${d.b} cls="prog--level" />
  <span class="srow__text"><span class="t-label-16">${title}</span>${sub && html`<span class="t-label-13 muted">${sub}</span>`}</span>
  ${tried ? html`<span class="tile__score t-label-13">${t('test.of', { ok: d.a, t: d.b })}</span>` : html`<span class="srow__chev"><${Icon} name="chevron-right" size=${18} /></span>`}</${SpringButton}>`;

// 2.1f / 2.1g — подборки темы или темы уровня; route.sub — тема без табов, где правил несколько: её правила
export function TopicList({ course, route, go: go0, back }) {
  const go = useKeepScroll(route, go0);
  const blocks = topicsOf(course, route.section);
  const one = blocks.find((b) => b.id === (route.sub || route.id));
  const item = (x) => openItem(course, go, x);
  const openTopic = (b) => (b.tabs ? openTabs(go, b)
    : b.direct || b.items.length === 1 ? item(b.items[0]) : go('topic', { section: route.section, id: route.id, sub: b.id }));
  // подпись: у подборок — «Выучено: 40 / 113», у тем грамматики — перевод названия; перевода на язык интерфейса нет — «Просмотрено»
  // кольцо и третья строка — тест: у темы грамматики «Правильно 3, пройдено 5, всего 50», у подборки «Правильно 3, всего 113» (25.12.2026)
  const row = (id, title, items, run, tr, b) => {
    const d = doneOf(course, items);
    const sub = !items[0].rule && !tr ? t('groups.learnedOf', d) : tr && tr[uiLang()] ? tr[uiLang()]
      : !d.a ? t('today.ruleNew') : d.a >= d.b ? t('today.ruleSeen') : t('today.ruleSeenOf', d);
    const tp = b && route.section === 'grammar' && course.topics.find((y) => y.id === b.id), x = tp && topicTest(course, tp), s = x && testState(course, x);
    if (s) return { id, title, sub, run, d: { a: s.ok, b: s.t, cls: 'prog--test' }, test: testLine(course, x), tried: s.on || s.last };
    const { g, rule } = items[0], n = !rule && drillable(g) && rightIn(course, g);
    return n === false ? { id, title, sub, run, d } : { id, title, sub, run, d: { a: n, b: d.b, cls: 'prog--test' }, test: t('test.last', { ok: n, t: d.b }) };
  };
  const rows = one ? one.items.map((x) => row(x.rule ? x.rule.id : x.g.id, x.rule ? x.rule.short : L(x.g.title), [x], () => item(x)))
    : blocks.filter((b) => b.lvl === route.id).map((b) => row(b.id, b.title, b.items, () => openTopic(b), b.tr, b));
  return html`<${Screen} cls=${enter(route)} tone=${one ? undefined : 'none'}>
    ${one && html`<${TopBar} onBack=${back} title=${one.title} />`}   ${'' /* в строке с «Назад», счётчика тем нет (25.12.2026) */}
    ${one ? html`<div class="card topic-list">${rows.map((r) => html`<${TopicRow} key=${r.id} ...${r} onClick=${r.run} />`)}</div>`
    : html`<${LevelHead} x=${tilesOf(course, 'grammar').find((x) => x.id === route.id)} back=${back} />
      <div class="level-topics">${rows.map((r) => html`<${LevelTopic} key=${r.id} ...${r} lvl=${route.id} />`)}</div>`}
  </${Screen}>`;
}
