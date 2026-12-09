// Экран 10 «Налаштування». Пункты описаны списком SECTIONS: добавить, убрать или переставить пункт — одна строка.
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { CONFIG, feature } from '../config.js';
import { COURSES, LEVELS } from '../content/index.js';
import { t, L, UI_NAMES, pn } from '../i18n/index.js';
import { getState, update, progress, resetCourse } from '../core/store.js';
import { tts } from '../core/tts.js';
import { ttsLang, variantOf } from '../core/words.js';
import { Screen, Title, TopBar, SettingsRow, PickSheet, Sheet, SheetHead, ApplyButton, ConfirmSheet, Button, Icon } from '../ui/kit.js';
import { ReminderRows } from './onboarding.js';
import { ReportSheet } from './word-menu.js';
import { REL_ORDER } from './lesson.js';

// «Показувати до слова» (решение дизайнера, 29.11.2026; макет 4.2c): «3 форми дієслів» и все добірки, которые бывают в карточке слова
const relGroups = (c) => ['irregular', ...REL_ORDER].map((id) => c.groupList.find((g) => g.id === id)).filter(Boolean);

const set = (fn) => update((s) => fn(s, progress()));
let fromSub = false;   // вернулись со страницы настроек — экран въезжает слева

// Каждый пункт: id, иконка, показывать ли (show), текст, значение и что происходит по нажатию.
const SECTIONS = [
  ['learning', [
    { id: 'uiLang', icon: 'globe', value: (s) => UI_NAMES[s.ui], pick: () => CONFIG.uiLanguages.map((c) => ({ value: c, label: UI_NAMES[c] })), get: (s) => s.ui, put: (v) => set((s) => { s.ui = v; }) },
    { id: 'course', icon: 'cards', value: (s, c) => c.name, pick: () => COURSES.map((c) => ({ value: c.id, label: c.name })), get: (s) => s.course, put: (v) => set((s) => { s.course = v; }) },
    { id: 'variant', icon: 'chat', sub: true, show: (c) => feature('englishVariant') && (c.variants || []).length > 1, value: (s, c) => L(variantOf(c).name),
      pick: (c) => c.variants.map((v) => ({ value: v.id, label: L(v.name) })), get: (s, p) => p.variant, put: (v) => set((s, p) => { p.variant = v; }) },
    // «Рівні» — отдельная страница, как «Показувати до слова» (решение дизайнера, 29.11.2026; раньше лист «Обери рівні»)
    { id: 'levels', icon: 'layers', value: (s, c, p) => p.levels.join(', ') || '—', page: 'settings-levels' },
    // «Показувати до слова» — отдельная страница с переключателями, как в настройках iPhone (решение дизайнера, 29.11.2026; в PR #178 — лист с галочками)
    { id: 'relShow', icon: 'cards', page: 'settings-rel',
      value: (s, c) => { const all = relGroups(c), n = all.filter((g) => !(s.relHide || []).includes(g.id)).length; return n === all.length ? t('settings.relAll') : n ? `${n} / ${all.length}` : t('settings.relNone'); } },
    // «Нових слів на день» и «Повторень на день» убраны 20.11.2026 (решение дизайнера): цель выбирается только при первом запуске (1.4, 1.5)
  ]],
  ['sound', [
    { id: 'autoplay', icon: 'speaker', toggle: (s) => s.autoplay, put: (v) => set((s) => { s.autoplay = v; }) },
    // «Нагадування»: включить / выключить, время — в листе (уведомления пока не приходят: нужен сервер)
    { id: 'reminders', icon: 'bell', show: () => feature('reminders'), toggle: (s) => s.reminder.on, put: (v) => set((s) => { s.reminder = { ...s.reminder, on: v }; }) },
    { id: 'reminderTime', icon: 'clock', show: () => feature('reminders') && getState().reminder.on, value: (s) => s.reminder.time, sheet: 'reminder' },
  ]],
  ['account', [
    { id: 'accountRow', icon: 'user', sub: 'accountSub', show: () => feature('account'), soon: true },
  ]],
  ['data', [
    { id: 'howItWorks', icon: 'info', sheet: 'how' },
    // «Повідомити про помилку» — перенесено из меню «⋯» занятия (решение дизайнера, 05.12.2026)
    { id: 'report', icon: 'flag', sheet: 'report' },
  ]],
  ['about', [
    { id: 'terms', icon: 'doc', show: () => !!CONFIG.links.terms, link: 'terms' },
    { id: 'privacy', icon: 'shield', show: () => !!CONFIG.links.privacy, link: 'privacy' },
    { id: 'support', icon: 'chat', show: () => !!CONFIG.links.support, link: 'support' },
  ]],
];

export function Settings({ course, route, go, toast }) {
  const s = getState(), p = progress(course.id);
  const enter = fromSub ? 'screen--from-left' : null; fromSub = false;
  const [open, setOpen] = useState(route.pick || null);
  const row = (r) => {
    if (r.show && !r.show(course)) return null;
    const sub = r.sub === true ? t(`settings.${r.id}Sub`) : r.sub ? t('settings.' + r.sub) : null;
    const title = r.id === 'variant' && course.variantTitle ? L(course.variantTitle) : t('settings.' + r.id);
    if (r.toggle) return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} trailing="toggle" on=${r.toggle(s)} onToggle=${r.put} />`;
    if (r.soon) return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} trailing="soon" dim />`;
    if (r.link) return html`<${SettingsRow} icon=${r.icon} title=${title} trailing="external" onClick=${() => window.open(CONFIG.links[r.link], '_blank')} />`;
    return html`<${SettingsRow} icon=${r.icon} title=${title} sub=${sub} value=${r.value ? r.value(s, course, p) : null} onClick=${() => (r.page ? go(r.page) : setOpen(r.sheet || r.id))} />`;
  };
  const picker = SECTIONS.flatMap(([, rows]) => rows).find((r) => r.id === open && r.pick);
  const close = () => setOpen(null);
  return html`<${Screen} cls=${'screen--tab' + (enter ? ' ' + enter : '')}>
    <${CollapsingTitle} text=${t('settings.title')} />
    ${!tts.has(ttsLang(course)) && html`<p class="t-label-13 muted pad-x">${t('settings.noVoice', { lang: L(course.ofLang) })}</p>`}
    ${SECTIONS.map(([name, rows]) => {
      const items = rows.map(row).filter(Boolean);
      return items.length ? html`<div class="t-overline overline">${t('settings.' + name)}</div><div class="card settings-card">${items}</div>` : null;
    })}
    <button class="card danger-btn t-label-16-regular" onClick=${() => setOpen('reset')}><span class="ib ib--white" style="--ib:40px"><${Icon} name="refresh" size=${20} /></span>${t('settings.reset')}</button>
    <p class="t-label-12 muted center version">${t('settings.version', { v: CONFIG.version })}</p>

    ${picker && html`<${PickSheet} title=${t('settings.' + picker.id)} options=${picker.pick(course)} value=${picker.get(s, p)} onPick=${picker.put} onClose=${close} />`}
    ${open === 'reminder' && html`<${ReminderSheet} onClose=${close} />`}
    ${open === 'report' && html`<${ReportSheet} course=${course} onClose=${close} toast=${toast} />`}
    ${open === 'how' && html`<${Sheet} onClose=${close}><div class="sheet__head"><div class="t-heading-h2">${t('settings.howTitle')}</div></div>
      <p class="t-body-16 pre-line">${t('settings.howTextV2')}</p><${Button} variant="dark" label=${t('common.gotIt')} onClick=${close} /></${Sheet}>`}
    ${open === 'reset' && html`<${ConfirmSheet} title=${t('settings.resetTitle')} text=${t('settings.resetText')} yes=${t('settings.resetYes')} no=${t('common.cancel')} danger
      onYes=${() => { resetCourse(course.id); update((st) => { st.onboarded = false; }); close(); go('welcome', {}, true); }} onNo=${close} />`}
  </${Screen}>`;
}

// Лист «Час нагадування»: те же варианты, что на шаге 1.6, применяются кнопкой «Застосувати»
function ReminderSheet({ onClose }) {
  const [value, setValue] = useState(() => ({ ...getState().reminder }));
  return html`<${Sheet} onClose=${onClose}>
    <${SheetHead} title=${t('settings.reminderTime')} onClose=${onClose} />
    <div class="sheet__scroll"><${ReminderRows} value=${value} onChange=${setValue} /></div>
    <${ApplyButton} onClick=${() => { update((s) => { s.reminder = value; }); onClose(); }} />
  </${Sheet}>`;
}

// 4.2c «Показувати до слова» (решение дизайнера, 29.11.2026): отдельная страница, въезжает справа, как в настройках iPhone.
// Добірки по темам, как на «Практика» (Дієслова, Зв’язки слів, Форми слів, Вирази, Не плутай, Граматика): подзаголовок темы и
// белая карточка, строки — название и переключатель, без значков (решение дизайнера; в PR #179 были значки в круге). Меняется сразу.
export function RelShow({ course, back }) {
  const s = getState(), hide = s.relHide || [];
  const flip = (id, on) => update((st) => { const h = (st.relHide || []).filter((x) => x !== id); st.relHide = on ? h : [...h, id]; });
  const groups = relGroups(course);
  const blocks = (course.topics || []).map((tp) => ({ tp, items: groups.filter((g) => g.topic === tp.id) })).filter((b) => b.items.length);
  const rest = groups.filter((g) => !blocks.some((b) => b.items.includes(g)));
  if (rest.length) blocks.push({ tp: null, items: rest });
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${() => { fromSub = true; back(); }} />
    <h1 class="title t-heading-h2">${t('settings.relShow')}</h1>   ${'' /* заголовок мельче — H2 24 (решение дизайнера, 29.11.2026; был H1 34) */}
    ${blocks.map(({ tp, items }) => html`${tp && html`<div class="t-overline overline">${tp.section === 'grammar' ? t('today.grammar') : L(tp.title)}</div>`}
      <div class="card settings-card">${items.map((g) => html`<${SettingsRow} key=${g.id} title=${L(g.title)} trailing="toggle" light
        on=${!hide.includes(g.id)} onToggle=${(v) => flip(g.id, v)} />`)}</div>`)}
  </${Screen}>`;
}

// 4.2d «Рівні» (решение дизайнера, 29.11.2026): отдельная страница, как «Показувати до слова». Белая карточка, строка — «A1 · Початковий»,
// под ним пояснение и с новой строки число слов (без « · »), справа переключатель; меняется сразу. Последний включённый уровень выключить нельзя.
export function LevelsPage({ course, back }) {
  const p = progress(course.id);
  const counts = (course.words || []).reduce((o, w) => { if (!w.custom) o[w.lvl] = (o[w.lvl] || 0) + 1; return o; }, {});
  const flip = (l, on) => { if (!on && p.levels.length === 1 && p.levels[0] === l) return;
    update(() => { const pr = progress(course.id); pr.levels = LEVELS.filter((x) => (x === l ? on : pr.levels.includes(x))); }); };
  return html`<${Screen} cls="screen--tab screen--from-right">
    <${TopBar} onBack=${() => { fromSub = true; back(); }} />
    <h1 class="title t-heading-h2">${t('settings.levels')}</h1>
    <div class="card settings-card">${LEVELS.map((l) => html`<${SettingsRow} key=${l} title=${`${l} · ${t('levels.' + l)}`} light trailing="toggle"
      sub=${html`${t('levels.desc.' + l)}<br />${pn(counts[l] || 0, 'words')}`}
      on=${p.levels.includes(l)} onToggle=${(v) => flip(l, v)} />`)}</div>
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
