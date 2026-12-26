// Экран 10 «Налаштування». Пункты описаны списком SECTIONS: добавить, убрать или переставить пункт — одна строка.
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { CONFIG, feature } from '../config.js';
import { COURSES, LEVELS } from '../content/index.js';
import { t, L, UI_NAMES, pn, uiLang, trLang } from '../i18n/index.js';
import { getState, update, progress, resetCourse } from '../core/store.js';
import { tts } from '../core/tts.js';
import { ttsLang, variantOf } from '../core/words.js';
import { learnedStats } from '../core/stats.js';
import { isLearned } from '../core/srs.js';
import { Screen, Title, TopBar, SettingsRow, ConfirmSheet, Button, Icon, Overline, asText, cx } from '../ui/kit.js';
import { Wheel, asksTr } from './onboarding.js';
import { Flag } from '../ui/flags.js';
import { REL_ORDER } from './lesson.js';
import { PRACTICE_VIEWS, practiceView } from './topics.js';

// «Показувати до слова» (решение дизайнера, 29.11.2026; макет 4.2c): «3 форми дієслів» и все добірки, которые бывают в карточке слова
const relGroups = (c) => ['irregular', ...REL_ORDER].map((id) => c.groupList.find((g) => g.id === id)).filter(Boolean);

const set = (fn) => update((s) => fn(s, progress()));
let fromSub = false;   // вернулись со страницы настроек — экран въезжает слева

// Каждый пункт: id, иконка, показывать ли (show), текст, значение и что происходит по нажатию.
const SECTIONS = [
  ['learning', [
    { id: 'uiLang', icon: 'globe', value: (s) => L(UI_NAMES[s.ui]), pick: () => CONFIG.uiLanguages.map((c) => ({ value: c, label: L(UI_NAMES[c]) })), get: (s) => s.ui, put: (v) => set((s) => { s.ui = v; }) },
    // английский интерфейс: язык переводов слов и правил (24.12.2026); у латышского они и на английском — строки нет
    { id: 'tr', icon: 'chat', show: asksTr, value: () => UI_NAMES[trLang()], pick: () => ['uk', 'ru'].map((c) => ({ value: c, label: UI_NAMES[c] })), get: () => trLang(), put: (v) => set((s) => { s.tr = v; }) },
    { id: 'course', icon: 'book', value: (s, c) => c.name, pick: () => COURSES.map((c) => ({ value: c.id, label: c.name })), get: (s) => s.course, put: (v) => set((s) => { s.course = v; }) },
    // «Варіант мови / Вариант языка» — без названия языка и без подписи (10.12.2026)
    { id: 'variant', icon: 'chat', show: (c) => feature('englishVariant') && (c.variants || []).length > 1, value: (s, c) => L(variantOf(c).name),
      pick: (c) => c.variants.map((v) => ({ value: v.id, label: L(v.name) })), get: (s, p) => p.variant, put: (v) => set((s, p) => { p.variant = v; }) },
    // «Рівні» — отдельная страница, как «Показувати до слова» (решение дизайнера, 29.11.2026; раньше лист «Обери рівні»)
    { id: 'levels', icon: 'layers', value: (s, c, p) => { const all = LEVELS.filter((l) => levelCounts(c)[l]); return all.every((l) => p.levels.includes(l)) ? t('levels.all') : p.levels.join(', ') || '—'; }, page: 'settings-levels' },
    // «Показувати до слова» — отдельная страница с переключателями, как в настройках iPhone (решение дизайнера, 29.11.2026; в PR #178 — лист с галочками)
    { id: 'relShow', icon: 'cards', page: 'settings-rel',
      value: (s, c) => { const all = relGroups(c), n = all.filter((g) => !(s.relHide || []).includes(g.id)).length; return n === all.length ? t('settings.relAll') : n ? `${n} / ${all.length}` : t('settings.relNone'); } },
    // «Нових слів на день» и «Повторень на день» убраны 20.11.2026 (решение дизайнера): цель выбирается только при первом запуске (1.4, 1.5)
  ]],
  ['sound', [
    { id: 'autoplay', icon: 'speaker', toggle: (s) => s.autoplay, put: (v) => set((s) => { s.autoplay = v; }) },
    // «Нагадування» — одна строка со временем (или «Вимк.»), по нажатию — страница 4.2i: переключатель и время в спливному колесі (11.12.2026)
    { id: 'reminders', icon: 'bell', show: () => feature('reminders'), value: (s) => (s.reminder.on ? s.reminder.time : t('settings.off')), page: 'settings-reminder' },
  ]],
  // «Тема» (21.12.2026): Светлая · Тёмная · Системная и вид «Практики» (Список · Мозаика · Лента; 23.12.2026) — страница выбора, как «Язык интерфейса»
  ['look', [
    { id: 'appearance', icon: 'sparkle', value: (s) => `${t('settings.theme.' + ({ graphite: 'dark' }[s.appearance] || s.appearance || 'system'))} · ${t('settings.view.' + practiceView())}`,
      pick: () => ['system', 'light', 'dark'].map((v) => ({ value: v, label: t('settings.theme.' + v) })), get: (s) => ({ graphite: 'dark' }[s.appearance] || s.appearance || 'system'), put: (v) => set((s) => { s.appearance = v; }) },
  ]],
  // строка «Акаунт» убрана — аккаунт теперь вверху экрана (AccountBlock, 10.12.2026)
  // Блок «Lalis» (10.12.2026, по образцу дизайнера; Figma 4.2): про застосунок, оцінити, поділитися, техпідтримка, політика.
  // «Повідомити про помилку» (бывший раздел «Дані») теперь открывается из «Техпідтримка» — та же страница 4.2h.
  ['app', [
    { id: 'aboutApp', icon: 'info', page: 'settings-about' },
    // «Оценить» и «Техподдержка» появляются, когда в CONFIG.links есть адрес (25.12.2026; раньше — тост «скоро» и сообщение, которое никто не получит)
    { id: 'rate', icon: 'star', show: () => !!CONFIG.links.appStore, act: () => window.open(CONFIG.links.appStore, '_blank'), trailing: 'external' },
    { id: 'share', icon: 'share', act: (toast) => shareApp(toast), trailing: 'none' },
    { id: 'support', icon: 'chat', show: () => !!CONFIG.links.support, page: 'settings-report' },
    // своя страница с текстом, пока нет адреса на сайте (CONFIG.links.privacy)
    { id: 'privacy', icon: 'shield', act: (toast, go) => (CONFIG.links.privacy ? window.open(CONFIG.links.privacy, '_blank') : go('settings-privacy')),
      trailing: () => (CONFIG.links.privacy ? 'external' : 'chevron') },
  ]],
  ['data', [{ id: 'copy', icon: 'download', page: 'settings-copy' }]],   // «Копия прогресса» (25.12.2026) — рядом со сбросом
];

// «Поділитися застосунком»: системное меню «Поделиться»; нет его — ссылка копируется
async function shareApp(toast) {
  const url = location.origin + location.pathname.replace(/index\.html$/, '');
  try {
    if (navigator.share) { await navigator.share({ title: 'Lalis', text: t('settings.shareText'), url }); return; }
    await navigator.clipboard.writeText(url); toast && toast(t('settings.shareCopied'));
  } catch (e) { /* закрыли меню «Поделиться» — ничего не делаем */ }
}

export function Settings({ course, route, go, toast }) {
  const s = getState(), p = progress(course.id);
  const enter = fromSub ? 'screen--from-left' : null; fromSub = false;
  const [open, setOpen] = useState(route.pick || null);
  const row = (r) => {
    if (r.show && !r.show(course)) return null;
    const sub = r.sub === true ? t(`settings.${r.id}Sub`) : r.sub ? t('settings.' + r.sub) : null;
    const title = t('settings.' + r.id);
    if (r.toggle) return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} trailing="toggle" on=${r.toggle(s)} onToggle=${r.put} />`;
    if (r.soon) return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} trailing="soon" dim />`;
    if (r.act) { const tr = typeof r.trailing === 'function' ? r.trailing() : r.trailing;
      return html`<${SettingsRow} icon=${r.icon} title=${title} trailing=${tr} onClick=${() => r.act(toast, go)} />`; }
    if (r.link) return html`<${SettingsRow} icon=${r.icon} title=${title} trailing="external" onClick=${() => window.open(CONFIG.links[r.link], '_blank')} />`;
    // все пункты открываются страницей справа, как «Рівні» (решение дизайнера, 09.12.2026; раньше — листы снизу)
    return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} value=${r.value ? r.value(s, course, p) : null} onClick=${() => (r.page ? go(r.page) : go('settings-pick', { id: r.id }))} />`;
  };
  const close = () => setOpen(null);
  return html`<${Screen} cls=${'screen--tab' + (enter ? ' ' + enter : '')}>
    <${CollapsingTitle} text=${t('settings.title')} />
    <${AccountBlock} course=${course} go=${go} toast=${toast} />
    ${!tts.has(ttsLang(course)) && html`<p class="t-label-13 muted pad-x">${t('settings.noVoice', { lang: L(course.ofLang) })}</p>`}
    ${SECTIONS.map(([name, rows]) => {
      const items = rows.map(row).filter(Boolean);
      return items.length ? html`<${Overline}>${t('settings.' + name)}</${Overline}><div class="card settings-card">${items}</div>` : null;
    })}
    <button class="card danger-btn t-label-16-regular" onClick=${() => setOpen('reset')}><${Icon} name="trash" size=${24} />${t('settings.reset')}</button>
    <p class="t-label-13 muted reset-note">${t('settings.resetNote')}</p>   ${'' /* что удаляет сброс (10.12.2026) */}
    <p class="t-label-12 muted center version">${t('settings.version', { v: CONFIG.version })}</p>

    ${open === 'reset' && html`<${ConfirmSheet} title=${t('settings.resetTitle')} text=${t('settings.resetText')} yes=${t('settings.resetYes')} no=${t('common.cancel')} danger
      onYes=${() => { resetCourse(course.id); update((st) => { st.onboarded = false; }); close(); go('welcome', {}, true); }} onNo=${close} />`}
  </${Screen}>`;
}

// 4.2c «Показувати до слова» (решение дизайнера, 29.11.2026; с 10.12.2026 — галочки вместо переключателей, нажатие на строку): отдельная страница, въезжает справа, как в настройках iPhone.
// Добірки по темам, как на «Практика» (Дієслова, Зв’язки слів, Форми слів, Вирази, Не плутай, Граматика): подзаголовок темы и
// белая карточка, строки — название и переключатель, без значков (решение дизайнера; в PR #179 были значки в круге). Меняется сразу.
export function RelShow({ course, back }) {
  const s = getState(), hide = s.relHide || [];
  const flip = (id, on) => update((st) => { const h = (st.relHide || []).filter((x) => x !== id); st.relHide = on ? h : [...h, id]; });
  const groups = relGroups(course);
  // Латышский (25.12.2026): формы есть почти у каждого слова, поэтому «Формы слова» — отдельной карточкой сверху, а не «3 формы глаголов» в глаголах
  const forms = course.formLabels ? groups.find((g) => g.id === 'irregular') : null;
  const blocks = (course.topics || []).map((tp) => ({ tp, items: groups.filter((g) => g !== forms && g.topic === tp.id) })).filter((b) => b.items.length);
  if (forms) blocks.unshift({ tp: null, items: [forms] });
  const rest = groups.filter((g) => !blocks.some((b) => b.items.includes(g)));
  if (rest.length) blocks.push({ tp: null, items: rest });
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${() => { fromSub = true; back(); }} title=${t('settings.relShow')} />   ${'' /* H2 24 (29.11.2026), в строке с «Назад» (09.12.2026) */}
    ${blocks.map(({ tp, items }) => html`${tp && html`<${Overline}>${tp.section === 'grammar' ? t('today.grammar') : L(tp.title)}</${Overline}>`}
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g === forms ? course.formLabels.title : g.title)} trailing="check" light
        on=${!hide.includes(g.id)} onClick=${() => flip(g.id, hide.includes(g.id))} />`)}</div>`)}
  </${Screen}>`;
}

// 4.2d «Рівні» (решение дизайнера, 29.11.2026): отдельная страница, как «Показувати до слова». Белая карточка, строка — «A1 · Початковий»,
// под ним пояснение и с новой строки число слов (без « · »), справа переключатель; меняется сразу. Последний включённый уровень выключить нельзя.
// 4.2d «Рівні» (21.12.2026, просьба дизайнера): уровни по одному, галочками — можно несколько, как «Повтор» в будильнике iPhone.
// Нажатие ставит или снимает галочку; последнюю снять нельзя. Раньше: готовые наборы + «Свій вибір» (PR #466), до того — переключатели.
const levelCounts = (course) => (course.words || []).reduce((o, w) => { if (!w.custom) o[w.lvl] = (o[w.lvl] || 0) + 1; return o; }, {});
export function LevelsPage({ course, back }) {
  const p = progress(course.id);
  const counts = levelCounts(course);
  const flip = (l) => { const on = !p.levels.includes(l); if (!on && p.levels.length === 1) return;
    update(() => { const pr = progress(course.id); pr.levels = LEVELS.filter((x) => (x === l ? on : pr.levels.includes(x))); }); };
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${() => { fromSub = true; back(); }} title=${t('settings.levels')} />
    <div class="card settings-card">${LEVELS.filter((l) => counts[l]).map((l) => html`<${SettingsRow} key=${l} title=${`${l} · ${t('levels.' + l)}`} light trailing="check"
      sub=${html`${t('levels.desc.' + l)}<br />${pn(counts[l] || 0, 'words')}`} on=${p.levels.includes(l)} onClick=${() => flip(l)} />`)}</div>
    <p class="t-label-14 settings-note">${t('levels.many')}</p>
  </${Screen}>`;
}

// Большой заголовок, как в настройках iPhone (просьба дизайнера, 09.12.2026; макет 4.2e): прокрутили, и он ушёл под верх
// экрана — сверху появляется полоса с тем же заголовком меньше (Title/M 17) по центру, полупрозрачный фон с размытием и линия снизу.
function CollapsingTitle({ text }) {
  const ref = useRef(null);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const check = () => { const el = ref.current; if (el) setSmall(el.getBoundingClientRect().bottom < 56); };
    check();
    addEventListener('scroll', check, { passive: true });
    return () => removeEventListener('scroll', check);
  }, []);
  return html`<div class="top-space"></div>
    <div ref=${ref}><${Title} main=${text} /></div>
    <div class=${'nav-small' + (small ? ' nav-small--on' : '')} aria-hidden=${small ? 'false' : 'true'}><span class="t-title-m">${text}</span></div>`;
}

// Страница настроек: «Назад», заголовок H2, белые карточки (как 4.2c, 4.2d). Въезжает справа, назад — настройки въезжают слева.
export const SubPage = ({ title, back, children }) => html`<${Screen} cls="screen--tab screen--from-right">
  <${TopBar} onBack=${() => { fromSub = true; back(); }} title=${title} />${children}</${Screen}>`;

// 4.2f «Мова інтерфейсу», «Вчу мову», «Англійська» (09.12.2026; раньше листы снизу): варианты списком, у выбранного — галочка; меняется сразу.
export function PickPage({ course, route, back }) {
  const s = getState(), p = progress(course.id);
  const r = SECTIONS.flatMap(([, rows]) => rows).find((x) => x.id === route.id && x.pick);
  if (!r) return null;
  const cur = r.get(s, p);
  const title = t('settings.' + r.id);
  return html`<${SubPage} title=${title} back=${back}>
    ${r.id === 'appearance' && html`<${Overline}>${t('settings.colors')}</${Overline}>`}
    <div class="card settings-card">${r.pick(course).map((o) => html`<${SettingsRow} key=${o.value} title=${o.label} sub=${o.sub} trailing="check" on=${o.value === cur}
      onClick=${() => o.value !== cur && r.put(o.value)} />`)}</div>
    ${r.id === 'uiLang' && html`<p class="t-label-14 settings-note">${t('settings.systemNote')}</p>`}
    ${r.id === 'appearance' && html`<p class="t-label-14 settings-note">${t('settings.themeNote')}</p>
      <${Overline}>${t('settings.viewTitle')}</${Overline}>
      <div class="card settings-card">${PRACTICE_VIEWS.map((v) => html`<${SettingsRow} key=${v} title=${t('settings.view.' + v)} sub=${t('settings.viewSub.' + v)} trailing="check"
        on=${v === practiceView()} onClick=${() => set((s) => { s.practice = v; })} />`)}</div>`}</${SubPage}>`;
}

// 4.2i «Нагадування» (11.12.2026, по образцу дизайнера): «Щодня» — переключатель; ниже «Час нагадування» — строка «Час»
// с плашкой времени. Нажатие на плашку — спливне вікно с колесом годин і хвилин под строкой; время меняется сразу, закрыть — нажатие мимо.
// Раньше (4.2g, 09.12.2026) — Вранці / Вдень / Увечері и «Свій час» в листе.
const pad2 = (n) => String(n).padStart(2, '0');
export function ReminderPage({ back }) {
  const r = getState().reminder;
  const [open, setOpen] = useState(false);
  const put = (patch) => update((s) => { s.reminder = { ...s.reminder, ...patch }; });
  const [hh, mm] = r.time.split(':');
  const setTime = (h, m) => put({ time: `${h}:${m}`, custom: `${h}:${m}` });
  return html`<${SubPage} title=${t('settings.reminders')} back=${back}>
    <div class="card settings-card"><${SettingsRow} icon="bell" title=${t('reminder.daily')} trailing="toggle" on=${r.on} onToggle=${(v) => { put({ on: v }); if (!v) setOpen(false); }} /></div>
    <${Overline}>${t('settings.reminderTime')}</${Overline}>
    <div class=${cx('card settings-card time-card', !r.on && 'is-dim')}>
      <div class="srow"><span class="ib ib--grey srow__icon" style="--ib:40px"><${Icon} name="clock" size=${20} /></span>
        <span class="srow__text" aria-hidden="true"><span class="t-label-16-regular">${t('reminder.time')}</span></span>
        ${/* VoiceOver и клавиатура — обычное поле времени (откроется колесо самого телефона), рисованное колесо им не прочитать (25.12.2026) */ ''}
        <input class="sr-only time-native" type="time" aria-label=${t('settings.reminderTime')} value=${r.time} disabled=${!r.on} onInput=${(e) => e.target.value && setTime(...e.target.value.split(':'))} />
        <button class=${cx('time-pill t-label-17', open && 'is-open')} disabled=${!r.on} tabindex="-1" aria-hidden="true" onClick=${() => setOpen(!open)}>${r.time}</button></div>
      ${open && html`<div class="time-pop__backdrop" onClick=${() => setOpen(false)}></div>
        <div class="time-pop card" aria-hidden="true"><div class="wheel wheel--pop"><div class="wheel__band"></div>
          <${Wheel} values=${Array.from({ length: 24 }, (_, i) => pad2(i))} value=${hh} onChange=${(h) => setTime(h, mm)} />
          <span class="wheel__colon t-title-l">:</span>
          <${Wheel} values=${Array.from({ length: 60 }, (_, i) => pad2(i))} value=${mm} onChange=${(m) => setTime(hh, m)} /></div></div>`}
    </div>
  </${SubPage}>`;
}

// 4.2h «Повідомити про помилку» (09.12.2026; раньше лист): «Що не так?» — варианты с галочкой, комментарий, «Надіслати».
// Сервера нет: «Отправить» открывает готовое письмо на адрес поддержки (CONFIG.links.support).
const KINDS = ['translation', 'example', 'grammar', 'audio', 'other'];
export function ReportPage({ course, back }) {
  const [kind, setKind] = useState('translation');
  const [text, setText] = useState('');
  const send = () => {
    const body = [t('menu.k_' + kind), text.trim(), `${course.name}, Lalis ${CONFIG.version}`].filter(Boolean).join('\n\n');
    location.href = `${CONFIG.links.support}?subject=${encodeURIComponent(`Lalis. ${t('settings.report')}`)}&body=${encodeURIComponent(body)}`;
    fromSub = true; back();
  };
  return html`<${SubPage} title=${t('settings.report')} back=${back}>
    <${Overline}>${t('menu.reportTitle')}</${Overline}>
    <div class="card settings-card">${KINDS.map((k) => html`<${SettingsRow} key=${k} title=${t('menu.k_' + k)} trailing="check" on=${kind === k} onClick=${() => setKind(k)} />`)}</div>
    <textarea class="card report-text report-text--page t-label-16" rows="3" placeholder=${t('menu.reportPh')} value=${text} onInput=${(e) => setText(e.target.value)}></textarea>
    <${Button} variant="dark" label=${t('menu.send')} onClick=${send} />
  </${SubPage}>`;
}

// «Про застосунок» (10.12.2026; 12.12.2026 — иконка, название, слоган, вступление и карточка возможностей, как у описаний в App Store)
const ABOUT = [['cards', 'aboutF1', 'pink'], ['sliders', 'aboutF2', 'lavender'], ['refresh', 'aboutF3', 'mint'], ['globe', 'aboutF4', 'sky']];
const bold = (s) => s.split('**').map((x, i) => (i % 2 ? html`<b>${x}</b>` : x));
export function AboutPage({ back }) {
  return html`<${SubPage} title=${t('settings.aboutApp')} back=${back}>
    <div class="about-hero"><img class="about-icon" src="icons/icon-192.png" alt="" width="96" height="96" />
      <div class="t-heading-h1 about-name">Lalis</div>
      <div class="t-label-16-regular about-tag">${t('settings.aboutTag')}</div></div>
    <p class="t-body-16 about-intro" ...${asText(t('settings.aboutIntro').replace(/\*\*/g, ''))}>${bold(t('settings.aboutIntro'))}</p>
    <div class="card card--pad about-feats">${ABOUT.map(([ic, k, tint]) => html`<div class="about-feat">
      <span class="about-feat__ico" style=${`background: var(--tint-${tint})`}><${Icon} name=${ic} size=${22} /></span>
      <div class="about-feat__text"><div class="t-label-16-strong">${t('settings.' + k)}</div><div class="t-label-14 muted">${t('settings.' + k + 'd')}</div></div></div>`)}</div>
    <p class="t-label-13 muted about-ver">${t('settings.version', { v: CONFIG.version })}</p>
    ${CONFIG.links.terms && html`<div class="card settings-card"><${SettingsRow} icon="doc" title=${t('settings.terms')} trailing="external" onClick=${() => window.open(CONFIG.links.terms, '_blank')} /></div>`}
  </${SubPage}>`;
}

// «Політика конфіденційності» (10.12.2026): пока нет страницы на сайте — текст здесь. Правда о том, как работает приложение сейчас:
// сервера нет, всё хранится на устройстве.
export function PrivacyPage({ back }) {
  return html`<${SubPage} title=${t('settings.privacyShort')} back=${back}>
    <div class="card card--pad privacy-text t-body-16">${t('settings.privacyText').split('\n').map((x) => html`<p>${x}</p>`)}</div>
  </${SubPage}>`;
}

// Аккаунт и статистика вверху настроек (10.12.2026, по образцу дизайнера; Figma 4.2). «Войти» скрыто, пока нет аккаунтов (features.account).
// Статистика сворачивается: свёрнута — карточка курса с «колодой» под ней, нажатие на неё раскладывает языки друг под другом (26.12.2026); развёрнута — карточка каждого языка, который уже учат,
// и «Добавить язык»: открывает список языков, а когда учат все — строки нет (25.12.2026).
const hasProgress = (p) => !!p && (Object.keys(p.cards || {}).length > 0 || Object.keys(p.verbs || {}).length > 0 || Object.keys(p.log || {}).length > 0);
// у языка, который сейчас не открыт, слова не загружены: выученные считаем по карточкам, без слов из подборок (custom)
const learnedIn = (p) => Object.entries(p.cards || {}).filter(([id, c]) => isLearned(c) && !(p.custom || {})[id]).length;
function AccountBlock({ course, go, toast }) {
  const s = getState();
  const open = s.statsOpen !== false, [spread, setSpread] = useState(false);   // spread — раскрыли сейчас: карточки выезжают из-под первой
  const toggle = () => { setSpread(!open); update((st) => { st.statsOpen = !open; }); };
  const mine = [course, ...COURSES.filter((c) => c.id !== course.id && hasProgress(s.courses[c.id]))];
  const card = (c) => {
    const v = c === course ? (learnedStats(c).inCourse / (c.words.length || 1)) * 100 : (learnedIn(s.courses[c.id]) / c.count) * 100;
    const pct = v > 0 && v < 0.5 ? '<1%' : `${Math.round(v)}%`;
    return html`<div key=${c.id} class="card lang-card" ...${asText(`${c.name}: ${pct}`)}><span class="lang-card__flag"><${Flag} course=${c} size=${32} /></span>
      <span class="t-label-16-strong grow">${c.name}</span><span class="t-label-16-strong">${pct}</span></div>`;
  };
  return html`${feature('account') && html`<button class="account-row" onClick=${() => toast && toast(t('settings.accountSoon'))}>
      <span class="ib ib--grey" style="--ib:64px"><${Icon} name="user" size=${28} /></span>
      <span class="account-row__text"><span class="t-title-l">${t('settings.signIn')}</span><span class="t-label-15 muted">${t('settings.signInSub')}</span></span>
      <${Icon} name="chevron-right" size=${20} /></button>`}
    <button class="stats-head" aria-expanded=${open} onClick=${toggle}>
      <span class="t-title-l">${t('settings.statsHead')}</span><${Icon} name=${open ? 'chevron-up' : 'chevron-down'} size=${20} /></button>
    ${open ? html`<div class=${cx('lang-cards', spread && 'lang-cards--spread')}>${mine.map(card)}
        ${mine.length < COURSES.length && html`<button class="card lang-card" onClick=${() => go('settings-pick', { id: 'course' })}><span class="lang-card__plus"><${Icon} name="plus" size=${20} /></span>
          <span class="t-label-16-strong grow">${t('settings.addLang')}</span></button>`}</div>`
      : html`<button class="lang-cards lang-cards--stack" aria-expanded="false" aria-label=${`${t('settings.statsHead')}: ${course.name}`} onClick=${toggle}>${card(course)}</button>`}`;
}
