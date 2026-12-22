// Экран 2.1 «Практика» (вкладка; до 18.11.2026 — «Сьогодні»): сколько слов пройдено сегодня и минут, цель на день,
// три плитки (дні поспіль · вивчено слів · % курсу), «Вчити слова» → 2.2 «Що тренуємо», «Добірки слів» раскрываются на месте,
// карточка «Статистика» — доля выученных слов по уровням.
import { html, useState, useEffect } from '../../lib/preact-htm.js';
import { feature } from '../config.js';
import { LEVELS } from '../content/index.js';
import { t, L, plural, num } from '../i18n/index.js';
import { progress } from '../core/store.js';
import { dayGoal, practicePrefs, learnPrefs } from '../core/session.js';

const LEVEL_DONE = 0.8;   // доля выученных слов уровня, с которой он показывается в чипе
import { GROUP_TYPES } from '../groups/index.js';
import { learnedStats, streak, todayStats } from '../core/stats.js';
import { Screen, Title, Button, Icon, Stat, Modal, cx, SpringButton } from '../ui/kit.js';

// Вид «Практика» при возврате (просьба дизайнера, 26.11.2026): открыли добірку из раскрытых «Добірки слів» / «Граматика»,
// закрыли крестиком — те же блоки и темы раскрыты, прокрутка та же. Помним для этой «Практика» в стеке (route.n): переход
// с нижнего меню или «Закінчити» создаёт новую — она открывается свёрнутой, как раньше.
const view = { n: null, sec: null, shown: {}, lv: {}, y: 0 };

export function Today({ course, go, toast, route = {} }) {
  if (view.n !== route.n) Object.assign(view, { n: route.n, sec: null, shown: {}, lv: {}, y: 0 });
  // Открыт только один список (просьба дизайнера, 09.12.2026): открыли «Граматику» — «Добірки слів» и «Часи» свернулись.
  // Свёрнутый список закрывает и всё внутри: при следующем открытии уровни и темы свёрнуты.
  const [sec, setSec0] = useState(view.sec);
  const setSec = (v) => { if (view.sec && view.sec !== v) { view.shown[view.sec] = {}; view.lv[view.sec] = {}; } view.sec = v; setSec0(v); };
  const secProps = (section) => ({ open: sec === section, onOpen: (on) => setSec(on ? section : null) });
  useEffect(() => { if (view.y) { const y = view.y; view.y = 0; requestAnimationFrame(() => scrollTo(0, y)); } }, []);
  const p = progress(course.id);
  const goal = dayGoal(course);
  const learned = learnedStats(course);
  const st = streak();
  const day = todayStats();
  // Заголовков «Час повторити слова» и «Сьогодні план виконано!» нет (19.11.2026): сверху только чип «🔥 B1» справа,
  // и всё содержимое поднимается выше. Состояния «Обери рівні» больше нет (06.12.2026): по умолчанию выбраны все уровни, выбор — в настройках.
  // Главная кнопка ведёт на 2.2 «Що тренуємо». Цель на день выполнена — «Вчити ще», иначе «Вчити слова».
  // кнопка всегда «Вчити слова» (просьба дизайнера, 10.12.2026; раньше после цели дня — «Вчити ще»)
  const main = html`<${Button} spring="soft" cls="btn--center" label=${t('today.learnWords')} onClick=${() => go('lesson', { prefs: learnPrefs(course), n: Date.now() })} />`;
  const totalWords = course.words.length;
  // доля в процентах: 245 из 3 447 → «7%»; меньше половины процента, но не ноль → «<1%»
  const share = (a, b) => (!a || !b ? 0 : (a / b) * 100);
  const pctText = (v) => (v > 0 && v < 0.5 ? '<1%' : `${Math.round(v)}%`);
  const perLevel = Object.fromEntries(LEVELS.map((l) => [l, course.words.filter((w) => w.lvl === l).length]));
  // Чип «🔥 A2» (решение дизайнера, 25.11.2026): самый высокий уровень, где в «Вивчено» не меньше 80 % слов уровня
  // (A1 100 % и A2 80 % → A2). Ни один уровень не дошёл до 80 % — «0». Раньше: уровень по тесту или самый высокий из выбранных, по нажатию — лист «Обери рівні».
  const me = [...LEVELS].reverse().find((l) => perLevel[l] && learned.byLevel[l] / perLevel[l] >= LEVEL_DONE) || null;
  // По нажатию — модальное окно по центру, фон затемнён (макеты 2.1d / 2.1e, 25.11.2026): заголовок и текст по центру,
  // белый фон, чёрный текст; закрывается нажатием мимо окна или Esc. Процент — вниз, чтобы при 79,6 % не показать 80.
  const [info, setInfo] = useState(false);
  const pct = me ? Math.floor((learned.byLevel[me] / perLevel[me]) * 100) : 0;
  const infoTitle = me ? t('today.levelTitle', { lvl: me }) : t('today.noLevelTitle');
  const infoText = me ? t('today.levelText', { p: pct }) : t('today.noLevelText');
  return html`<${Screen} cls="screen--tab screen--today" tone="today">
    ${html`<div class="today-head">
      <button class="level-chip t-label-13" onClick=${() => setInfo(true)} aria-label=${infoTitle}><${Icon} name="flame" size=${18} /><b>${me || '0'}</b></button>
    </div>`}
    ${info && html`<${Modal} cls="level-modal" onClose=${() => setInfo(false)}>
      <div class="t-heading-h2">${infoTitle}</div><p class="t-body-16">${infoText}</p></${Modal}>`}
    <div class="hero hero--today"><div class="t-number-hero">${num(day.words)}</div>
      <div class="hero__label"><div class="t-label-16 hero__text">${t('today.passed')}</div>
        <div class="t-label-15 muted">${t('today.about', { n: day.minutes, u: plural(day.minutes, 'minutes') })}</div></div></div>
    <div class="stats">
      <${Stat} value=${num(st.days)} label=${t('today.statStreak', { d: plural(st.days, 'days') })} />
      <${Stat} value=${num(learned.total)} label=${t('today.statLearned')} />
      <${Stat} value=${pctText(share(learned.inCourse, totalWords))} label=${t('today.statCourse')} />
    </div>
    <div class="cta-wrap">${main}</div>
    <div class="practice-rows">
      ${feature('groups') && course.groupList?.length > 0 && html`<${Topics} course=${course} go=${go} section="words" ...${secProps('words')} icon="grid" title="today.collections" sub="today.groupsSub" toast=${toast} />`}
      ${(course.grammar || (course.topics || []).some((tp) => tp.section === 'grammar')) && html`<${Topics} course=${course} go=${go} section="grammar" ...${secProps('grammar')} icon="doc" title="today.grammar" sub="today.grammarSub" tone="sky" soon="today.grammarSoon" toast=${toast} />`}
      ${/* «Часи» — своя карточка после «Граматики», розовая (решение дизайнера, 02.12.2026): Present / Past / Future Tense, внутри Simple … Perfect Continuous */ ''}
      ${(course.grammar || course.tenseMatrix) && html`<${Topics} course=${course} go=${go} section="tenses" ...${secProps('tenses')} icon="clock" title="today.tenses" sub="today.tensesSub" tone="pink" toast=${toast} />`}
    </div>
    <div class="card learned-levels">
      <div class="learned-levels__top"><span class="t-label-16-strong">${t('today.stats')}</span></div>
      <div class="level-bars">${LEVELS.map((l) => {
        const v = share(learned.byLevel[l], perLevel[l]);
        return html`<div key=${l} class="level-bars__row"><span class="t-label-13-strong level-bars__lvl">${l}</span>
          <span class="level-bars__track">${v > 0 && html`<i data-level=${l} style=${`width:${Math.max(v, 8)}%`}></i>`}</span>
          <span class="t-label-13-strong level-bars__pct">${pctText(v)}</span></div>`;
      })}</div>
    </div>
  </${Screen}>`;
}

// «Добірки слів» и «Граматика» (2.1–2.1c): строка раскрывается на месте, внутри — блоки-темы (course.topics в pack.js:
// «Дієслова», «Зв’язки слів», «Вирази», «Не плутай»; в «Граматиці» — «Граматичні слова»). Каждый блок тоже свёрнут, пока
// не нажать; рядом с названием — сколько в теме добірок. Свёрнуто — шеврон вниз, развёрнуто — вверх.
// Порядок добірок в теме — как в pack.js (с 09.12.2026; раньше — в процессе, новые, пройденные). Все темы — в одной белой карточке, без линий
// (решение дизайнера, 25.11.2026); у каждой добірки — «Вивчено: 20 / 34» и жёлтая «Вчити» (раньше «Почати» / «Повторити»
// и полоска прогресса у тех, что в процессе). Пройденная добірка по «Вчити» начинается заново, как раньше «Повторити».
const STATUS = { learning: ['learning', 'learn'], due: ['learning', 'learn'], fresh: ['fresh', 'start'], done: ['done', 'repeat'] };
function topicsOf(course, section) {
  const list = course.groupList.map((g) => ({ g, s: GROUP_TYPES[g.type].stats(course, g) }))
    .map((x) => ({ ...x, k: STATUS[x.s.status][0], btn: STATUS[x.s.status][1] }));
  const topics = (course.topics || []).filter((tp) => (tp.section || 'words') === section);
  const known = new Set((course.topics || []).map((tp) => tp.id));
  const blocks = topics.map((tp) => ({ id: tp.id, title: L(tp.title), tabs: !!tp.tabs, direct: !!tp.direct, items: tp.list === 'items' ? ruleRows(list, tp) : list.filter(({ g }) => g.topic === tp.id) }));
  // добірки без темы (или с темой, которой нет в списке) — в «Інші добірки»
  if (section === 'words') blocks.push({ id: 'other', title: t('today.groupsOther'), items: list.filter(({ g }) => !known.has(g.topic)) });
  // уровень темы — самый низкий из её правил / слов (решение дизайнера, 30.11.2026: «Граматика» по уровням A1–C2)
  const lvOf = (items) => LEVELS.find((l) => items.some(({ g, rule }) => (rule ? rule.lvl === l : (g.items || []).some((it) => it.lvl === l)))) || LEVELS[0];
  // порядок добірок в теме — всегда как в pack.js, от статуса не зависит (просьба дизайнера, 09.12.2026; раньше: в процессе → новые → пройденные)
  return blocks.filter((b) => b.items.length).map((b) => ({ ...b, lvl: lvOf(b.items) }));
}

// Названия тем и добірок — Label/16 Semibold (решение дизайнера, 26.11.2026; было Title/L 18 и Title/M 17).
// Тема со списком правил (tp.list === 'items': «Часи», «Умовні речення» — Zero … Mixed Conditional, без «Вивчено»; решение дизайнера, 26.11.2026): вместо добірок — сами правила по порядку,
// по-английски, без перевода и без «Вивчено»; подзаголовки PRESENT / PAST / FUTURE (первое слово названия), в строке —
// остальное: Simple, Continuous, Perfect, Perfect Continuous (решение дизайнера, 26.11.2026).
// Только времена — конструкции (be going to, у правила свой kind) в список не входят. «Вчити» открывает добірку на этом правиле.
const TENSE_MATRIX = { times: [['tense-past', 'Past'], ['tense-present', 'Present'], ['tense-future', 'Future']], aspects: ['Simple', 'Continuous', 'Perfect', 'Perfect Continuous'], first: 'Present Simple' };
function ruleRows(list, tp) {
  // labels — свои подписи строк по порядку правил (There is / are: Present · Past · Future)
  let n = 0;
  return list.filter(({ g }) => g.topic === tp.id).flatMap(({ g, s, k }) => (g.items || []).filter((it) => !it.kind)
    // short: true — без первого слова (Present Simple → Simple), 'first' — только первое (Zero Conditional → Zero), 'last' — последнее (Prepositions of Time → Time)
    .map((it) => { const [head, ...rest] = it.name.split(' '); return { g, s, k, rule: { ...it, head: tp.heads ? head : null, short: tp.labels ? tp.labels[n++] || it.name : tp.short === 'first' ? head : tp.short === 'last' ? rest[rest.length - 1] || it.name : tp.heads || tp.short ? rest.join(' ') || it.name : it.name } }; }));
}

// Строка «Добірки слів» / «Граматика» с раскрывающимися темами. Тем нет — строка показывает тост (soon), если он задан.
// Под темами — чёрная кнопка «Тренажер» (решение дизайнера, 25.11.2026, макет 2.1c).
function Topics({ course, go: go0, section, icon, title, sub, tone, soon, toast, open, onOpen }) {
  const [shown, setShown0] = useState(view.shown[section] || {});
  const [lvOpen, setLv0] = useState(view.lv[section] || {});
  // в каждом списке открыт один пункт: открыли другой — прежний свернулся; свернули уровень — свернулись и его темы (09.12.2026)
  const setShown = (v) => { view.shown[section] = v; setShown0(v); };
  const setLv = (v) => { view.lv[section] = v; setLv0(v); setShown({}); };
  const setOpen = (v) => { if (!v) { setShown({}); setLv({}); } onOpen(v); };
  useEffect(() => { if (!open) { setShown0({}); setLv0({}); } }, [open]);   // свернули (в том числе потому, что открыли другой список)
  const go = (...a) => { view.y = scrollY; go0(...a); };   // запомнить прокрутку перед уходом с «Практика»
  const blocks0 = topicsOf(course, section);
  // «Часи» — по видам, не по временам (10.12.2026, Figma 2.1c, 3.15b): строки Simple · Continuous · Perfect · Perfect Continuous с «Вчити»,
  // внутри — табы Past · Present · Future (по умолчанию Present). Be going to (своя подпись kind) сюда не входит, как и раньше.
  // Сетка времён курса (21.12.2026): у английского — по умолчанию; у латышского своя (pack.js tenseMatrix: Pagātne · Tagadne · Nākotne × Vienkāršā · Saliktā)
  const TM = course.tenseMatrix || TENSE_MATRIX;
  const TENSES = TM.times;
  const blocks = section !== 'tenses' ? blocks0 : TM.aspects.map((asp) => {
    const rows = TENSES.map(([id]) => (blocks0.find((b) => b.id === id) || { items: [] }).items.find((x) => x.rule && x.rule.short === asp)).filter(Boolean);
    return { id: 'asp-' + asp, title: asp, aspect: rows, labels: TENSES.filter(([id]) => blocks0.some((b) => b.id === id && b.items.some((x) => x.rule && x.rule.short === asp))).map(([, l]) => l) };
  }).filter((b) => b.aspect.length);
  const size = practicePrefs(course).size;
  // «3 форми дієслів» открывает свой экран с группами и «Тренажер», остальные добірки — сразу занятие
  const open3 = (g, k) => (GROUP_TYPES[g.type].Screen ? go('group', { group: g.id })
    : go('collection', { groups: [g.id], size, review: k === 'done' }));
  const chev = (on) => html`<${Icon} name=${on ? 'chevron-up' : 'chevron-down'} size=${20} />`;
  const CHEV = '.chev-ib';   // шеврон строки пружинит при нажатии на строку (11.12.2026)
  // «Часи» (12.12.2026, Figma 2.1c, 3.15b): не раскрываются — стрелка → сразу экран времён с двумя переключателями:
  // Past · Present · Future и под ним Simple · Continuous · Perfect · Perfect Continuous (по умолчанию Present Simple)
  const matrix = section === 'tenses' && blocks.length ? {
    times: TENSES.map(([, l]) => l), aspects: blocks.map((b) => b.title),
    ids: Object.fromEntries(TENSES.map(([id, l]) => [l, Object.fromEntries(blocks.map((b) => [b.title, (b.aspect.find((x) => (blocks0.find((z) => z.id === id) || { items: [] }).items.some((y) => y.rule && y.rule.id === x.rule.id)) || {}).rule?.id]).filter(([, v]) => v))])) } : null;
  const openTenses = () => { const all = blocks.flatMap((b) => b.aspect); const pres = all.find((x) => x.rule.name === TM.first) || all[0];
    go('collection', { groups: [...new Set(all.map((x) => x.g.id))], from: pres.rule.id, review: true, tabs: true, only: all.map((x) => x.rule.id), matrix, title: t(title) }); };
  const tap = () => (matrix ? openTenses() : blocks.length ? setOpen(!open) : soon && toast && toast(t(soon)));
  // «Тренажер»: в «Добірках слів» — тренажёр «3 форми дієслів» (3.14; решение дизайнера, 25.11.2026 — раньше открывался с 3.12),
  // в «Граматиці» (и если добірки глаголов нет) — пока тост «незабаром»
  // с 30.11.2026 — экран выбора добірки 3.18, потом тренажёр этой добірки (3.19–3.23; «3 форми дієслів» — свой 3.14)
  const trainer = () => (section === 'words' ? go('drill-pick') : go('grammar-pick', { section }));
  // Кружков с числом у тем и уровней пока нет — ни в «Добірках слів», ни в «Граматиці» (решение дизайнера, 01.12.2026);
  // «Рівень A1» — тем же шрифтом, что названия тем (Label/16 Semibold; было Title/L 18)
  const block = (b) => {
      if (b.aspect) { const pres = b.aspect.find((x) => TM.times.findIndex(([id]) => x.g.topic === id) === 1) || b.aspect[0];
        return html`<div key=${b.id} class="coll-block"><div class="coll-block__head">
          <span class="t-label-16-strong">${b.title}</span><span class="grow"></span>
          <${SpringButton} cls="learn-arrow" aria-label=${t('groups.learn')} onClick=${() => go('collection', { groups: b.aspect.map((x) => x.g.id), from: pres.rule.id, review: true, tabs: true,
            only: b.aspect.map((x) => x.rule.id), labels: b.labels, title: b.title })}><${Icon} name="arrow-right" size=${20} /></${SpringButton}></div></div>`; }
      // тема с табами (Articles): вместо раскрытия — «Вчити», один экран с переключателем правил вверху (10.12.2026, Figma 2.1c, 3.16a)
      if (b.tabs) { const { g, rule } = b.items[0]; return html`<div key=${b.id} class="coll-block"><div class="coll-block__head">
          <span class="t-label-16-strong">${b.title}</span><span class="grow"></span>
          <${SpringButton} cls="learn-arrow" aria-label=${t('groups.learn')} onClick=${() => go('collection', { groups: [g.id], from: rule.id, review: true, tabs: true })}><${Icon} name="arrow-right" size=${20} /></${SpringButton}></div></div>`; }
      // тема без вложенности (Pronouns): «Вчити» сразу у темы, открывает её единственную добірку (10.12.2026, Figma 2.1c)
      if (b.direct) { const { g, k } = b.items[0]; return html`<div key=${b.id} class="coll-block"><div class="coll-block__head">
          <span class="t-label-16-strong">${b.title}</span><span class="grow"></span>
          <${SpringButton} cls="learn-arrow" aria-label=${t('groups.learn')} onClick=${() => open3(g, k)}><${Icon} name="arrow-right" size=${20} /></${SpringButton}></div></div>`; }
      const on = !!shown[b.id];
      return html`<div key=${b.id} class="coll-block">
        <${SpringButton} cls="coll-block__head" part=${CHEV} delay=${0} aria-expanded=${on} onClick=${() => setShown(on ? {} : { [b.id]: true })}>
          <span class="t-label-16-strong">${b.title}</span><span class="grow"></span>
          <span class="ib ib--grey chev-ib" style="--ib:40px">${chev(on)}</span></${SpringButton}>
        ${on && html`<div class="coll-rows">${b.items.map(({ g, s, k, rule }, i) => html`${rule && rule.head && rule.head !== (b.items[i - 1] || {}).rule?.head && html`<div key=${'h' + rule.head} class="coll-sub t-overline">${rule.head}</div>`}<div key=${rule ? rule.id : g.id} class="coll-row">
          <div class="coll-row__head"><div class="coll-row__text"><span class="t-label-16-strong">${rule ? rule.short : L(g.title)}</span>
            ${!rule && html`<span class="t-label-12-medium muted">${t('groups.learnedOf', { a: s.learned, b: s.total })}</span>`}</div>
            <${SpringButton} cls="learn-arrow" aria-label=${t('groups.learn')} onClick=${() => (rule ? go('collection', { groups: [g.id], from: rule.id, review: true }) : open3(g, k))}><${Icon} name="arrow-right" size=${20} /></${SpringButton}></div>
        </div>`)}</div>`}
      </div>`;
  };
  // строка и раскрытые темы — одной группой: между ними 1 px (с 05.12.2026; было 2), как в макете 2.1a (а не 20, как между блоками экрана)
  return html`<div class="colls-wrap"><${SpringButton} cls=${cx('choice-row', tone && 'choice-row--' + tone, open && 'is-open')} part=${CHEV} delay=${0} aria-expanded=${open} onClick=${tap}>
      <span class="ib ib--white" style="--ib:48px"><${Icon} name=${icon} size=${22} /></span>
      <span class="choice-row__text"><span class="t-title-l">${t(title)}</span><span class="t-label-13">${section === 'tenses' && course.tenseMatrix ? [1, 0, 2].map((i) => TM.times[i][1]).join(', ') : t(sub)}</span></span>
      <span class="ib ib--outline chev-ib" style="--ib:40px">${matrix ? html`<${Icon} name="arrow-right" size=${20} />` : chev(open)}</span></${SpringButton}>
    ${open && !matrix && html`<div class=${cx('colls', tone && 'colls--' + tone)}>${section === 'grammar'
      // «Граматика» — по уровням (решение дизайнера, 30.11.2026): заголовок «Рівень A1» со счётчиком тем и шевроном, сворачивается;
      // внутри — темы этого уровня (уровень темы — самый низкий из её правил). Пустые уровни не показываем.
      // Каждый уровень — своя белая скруглённая карточка, между карточками 4 (09.12.2026; с 01.12.2026 было 8, до того — одна карточка).
      ? html`<div class="coll-levels">${LEVELS.map((l) => ({ l, bs: blocks.filter((b) => b.lvl === l) })).filter((x) => x.bs.length).map(({ l, bs }) => {
        const lo = !!lvOpen[l];
        return html`<div key=${'lv' + l} class="card coll-list coll-level">
          <${SpringButton} cls="coll-block__head coll-level__head" part=${CHEV} delay=${0} aria-expanded=${lo} onClick=${() => setLv(lo ? {} : { [l]: true })}>
            <span class="t-label-16-strong">${t('today.level', { l })}</span><span class="grow"></span>
            <span class="ib ib--grey chev-ib" style="--ib:40px">${chev(lo)}</span></${SpringButton}>
          ${lo && bs.map(block)}</div>`;
      })}</div>`
      // «Добірки слів» и «Часи» — каждая тема своей карточкой, как уровни «Граматики» (просьба дизайнера, 09.12.2026; было — одна карточка с линиями)
      : html`<div class="coll-levels">${blocks.map((b) => html`<div key=${'c' + b.id} class="card coll-list">${block(b)}</div>`)}</div>`}
      <button class="trainer-btn t-label-16-strong" onClick=${trainer}>${t('today.trainer')}</button>
    </div>`}</div>`;
}

