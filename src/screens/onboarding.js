// Первый запуск (дизайн v2, 18.11.2026), 3 шага:
// 1.1 мова інтерфейсу → 1.2 що вивчаємо → 1.3 рівень (24.12.2026: без него первые слова шли вперемешку от A1 до C2).
// Английский интерфейс и английский курс — между 1.2 и 1.3 ещё 1.2b, на какой язык переводить.
// Подписка скрыта, пока нет оплаты (features.paywall в config.js).
// Шаги «нових слів на день», «повторень на день» и «нагадування» убраны 06.12.2026 (решение дизайнера):
// цели на день — по умолчанию; напоминание — в настройках (ReminderRows ниже используется там).
import { html, useState, useEffect, useLayoutEffect, useRef } from '../../lib/preact-htm.js';
import { CONFIG, feature } from '../config.js';
import { COURSES, PREVIEW, getCourse } from '../content/index.js';
import { t, L, UI_NAMES, num, uiLang, trLang } from '../i18n/index.js';
import { getState, update, progress } from '../core/store.js';
import { Screen, Title, Button, Icon, IconButton, BigWord, asText, cx } from '../ui/kit.js';
import { Flag } from '../ui/flags.js';

// Нужен ли шаг «на какой язык переводить»: английский интерфейс и курс без английских переводов (сам английский)
export const asksTr = (course) => uiLang() === 'en' && !course.english;
const steps = (course = getCourse(getState().course || CONFIG.defaultCourse)) => (asksTr(course) ? 4 : 3);
// Прогресс: чёрточки вместо «1 / 3» (24.12.2026)
const Steps = ({ n, total = steps() }) => html`<span class="start-steps" ...${asText(t('common.step', { n, t: total }))}>${Array.from({ length: total }, (_, i) => html`<i key=${i} class=${cx(i < n && 'on')}></i>`)}</span>`;
const Head = ({ n, total, onBack, onClose, brand }) => html`<div class="top-bar">
  ${brand ? html`<span class="t-brand-wordmark brand">Lalis</span>`
    : onClose ? html`<${IconButton} icon="close" size=${48} onClick=${onClose} label=${t('common.close')} />`
    : html`<${IconButton} icon="arrow-left" size=${48} onClick=${onBack} label=${t('common.back')} />`}
  <span class="top-bar__mid"></span>${n && html`<${Steps} n=${n} total=${total} />`}</div>`;

// Круглая радиокнопка (один вариант) и квадратный чекбокс (несколько) — Aura/Checkbox
export const Radio = ({ on }) => html`<span class=${cx('radio', on && 'radio--on')}>${on && html`<${Icon} name="check" size=${16} />`}</span>`;
export const Check = ({ on }) => html`<span class=${cx('checkbox', on && 'checkbox--on')}>${on && html`<${Icon} name="check" size=${16} />`}</span>`;

// Экран первого запуска (24.12.2026, Figma 1.1 A – 1.3 A): яркий градиент своего цвета на каждом шаге, огромное слово,
// которое меняется вместе с выбором, заголовок по центру и варианты строками. top — цвет верхнего края: им же красим фон
// страницы, чтобы полоса состояния iPhone продолжала градиент, а не была белой.
const TOP = { 1: ['#ab8dff', '#3f3470'], 2: ['#ff94cb', '#6b3355'], 3: ['#93e3b4', '#2b5a42'], 4: ['#8cc4ff', '#28486b'] };
// Слово, заголовок и начало списка на всех шагах на одной высоте; не поместился список — прокручивается сам, низ тает.
// Выбранная строка видна сразу, даже если она далеко внизу.
function StartList({ children }) {
  const ref = useRef(null);
  const [more, setMore] = useState(false);
  const check = () => { const e = ref.current; if (e) setMore(e.scrollHeight - e.clientHeight - e.scrollTop > 4); };
  useLayoutEffect(() => {
    const e = ref.current, on = e.querySelector('.is-on');
    if (on && on.offsetTop + on.offsetHeight > e.clientHeight) e.scrollTop = on.offsetTop - (e.clientHeight - on.offsetHeight) / 2;
    check(); addEventListener('resize', check);
    return () => removeEventListener('resize', check);
  }, []);
  return html`<div class=${cx('start-list', more && 'start-list--more')} ref=${ref} onScroll=${check}>${children}</div>`;
}
// n — номер шага; без него (экран «Уровень пройден», level-done.js) чёрточек нет
export function Start({ n, tone = n, big, main, accent, bottom, children, ...head }) {
  useEffect(() => {
    const dark = document.documentElement.dataset.mode === 'dark', color = TOP[tone][dark ? 1 : 0];
    const meta = document.querySelector('meta[name="theme-color"]'), was = meta && meta.content;
    document.body.style.backgroundColor = color; if (meta) meta.content = color;
    return () => { document.body.style.backgroundColor = ''; if (meta) meta.content = was; };
  }, []);
  return html`<${Screen} cls=${'screen--start start--' + tone} tone="none" bottom=${bottom}>
    <div class="start-bg" aria-hidden="true"></div>
    <${Head} n=${n} ...${head} />
    <div class="start-big" aria-hidden="true" key=${big}><${BigWord} text=${big} cls="t-number-xl" /></div>
    <${Title} main=${main} accent=${accent} cls="center" />
    <${StartList}>${children}</${StartList}>
  </${Screen}>`;
}
// Строка выбора: флаг (если есть), название и подпись, кружок справа
export const StartRow = ({ flag, title, sub, on, onClick }) => html`<button class=${cx('start-row', on && 'is-on', flag && 'start-row--flag')} aria-pressed=${on} onClick=${onClick}>
  ${flag}<span class="start-row__text"><span class="t-label-17">${title}</span>${sub && html`<span class="t-label-13 muted">${sub}</span>`}</span>
  <${Radio} on=${on} /></button>`;

// 1.1 · Мова інтерфейсу
export function Welcome({ go }) {
  // Адреса на сайте пока нет — политика открывается своей страницей. «Условия использования» вернуть сюда, когда будет их текст
  const privacy = CONFIG.links.privacy ? html`<a href=${CONFIG.links.privacy} target="_blank" rel="noopener">${t('onboarding.privacyLink')}</a>`
    : html`<button class="terms__link" onClick=${() => go('settings-privacy')}>${t('onboarding.privacyLink')}</button>`;
  const terms = t('onboarding.terms', { privacy: '\u0002' }).split(/(\u0002)/).map((p) => (p === '\u0002' ? html`<br />${privacy}` : p.trim()));   // ссылка всегда с новой строки: на всех языках две строки
  return html`<${Start} n=${1} brand big=${t('onboarding.hello')} main=${t('onboarding.setup')} accent=${t('onboarding.uiLang')} bottom=${html`<${Button} label=${t('common.continue')} onClick=${() => go('course')} />
      <p class="t-label-12 muted terms">${terms}</p>`}>
    ${CONFIG.uiLanguages.filter((c) => c !== 'system').map((code) => html`<${StartRow} key=${code} title=${UI_NAMES[code]} on=${uiLang() === code} onClick=${() => update((st) => { st.ui = code; })} />`)}
  </${Start}>`;
}

// 1.2b · Английский интерфейс и английский курс: на какой язык переводить слова и правила (24.12.2026; с 24.12.2026 — после выбора языка:
// у латышского переводы есть и на английском). Других языков переводов пока нет, и человек узнаёт об этом сразу, а не посреди занятия
export function Translations({ go, back }) {
  const tr = trLang();
  return html`<${Start} n=${3} tone=${4} onBack=${back} big=${tr === 'ru' ? 'RU' : 'UA'} main=${t('onboarding.trTitle')} accent=${t('onboarding.trTitle2')} bottom=${html`<${Button} label=${t('common.continue')} onClick=${() => { update((st) => { st.tr = tr; }); go('level'); }} />
      <p class="t-label-12 muted terms">${t('onboarding.trNote')}</p>`}>
    ${['uk', 'ru'].map((code) => html`<${StartRow} key=${code} title=${UI_NAMES[code]} on=${tr === code} onClick=${() => update((st) => { st.tr = code; })} />`)}
  </${Start}>`;
}

// 1.2 · Яку мову будемо вчити?
export function Course({ go, back }) {
  const [course, setCourse] = useState(getState().course || CONFIG.defaultCourse);
  const [variant, setVariant] = useState(progress('en').variant);
  const cards = [...COURSES, ...PREVIEW.filter((x) => !COURSES.some((c) => c.id === x.id))];
  // у английского две строки: США и Британия (24.12.2026)
  const rows = cards.flatMap((c) => (feature('englishVariant') && c.variants ? c.variants.map((v) => ({ c, v })) : [{ c }]));
  const on = (r) => r.c.id === course && (!r.v || r.v.id === variant);
  const real = (id) => (COURSES.some((c) => c.id === id) ? id : CONFIG.defaultCourse);
  const picked = getCourse(real(course));
  return html`<${Start} n=${2} total=${steps(picked)} tone=${2} onBack=${back} big=${cards.find((c) => c.id === course).code} main=${t('onboarding.courseTitle')} accent=${t('onboarding.courseTitle2')}
    bottom=${html`<${Button} label=${t('common.continue')} onClick=${() => { update((st) => { st.course = real(course); if (rows.some((r) => r.v && r.c.id === course)) progress(course).variant = variant; }); go(asksTr(picked) ? 'start-tr' : 'level'); }} />`}>
    ${rows.map((r) => html`<${StartRow} key=${r.c.id + (r.v ? r.v.id : '')} flag=${html`<${Flag} course=${r.c} variant=${r.v && r.v.id} size=${40} />`} title=${r.c.name} on=${on(r)}
      onClick=${() => { setCourse(r.c.id); if (r.v) setVariant(r.v.id); }}
      sub=${[r.v && L(r.v.name), (r.c.words || r.c.count) && `${num(Math.floor((r.c.words ? r.c.words.length : r.c.count) / 100) * 100)}+ ${t('pl.words.2')}`].filter(Boolean).join(' · ')} />`)}
  </${Start}>`;
}

// 1.3 · Рівень: какие слова показывать первыми. Поменять можно в «Профиле» → «Рівні»
const START = [['A', ['A1', 'A2']], ['B', ['B1', 'B2']], ['C', ['C1', 'C2']]];
export function Level({ go, back }) {
  const [pick, setPick] = useState('A');
  const levels = START.find(([k]) => k === pick)[1];
  const next = () => { update(() => { progress().levels = levels; }); paywallOrFinish(go); };
  return html`<${Start} n=${steps()} tone=${3} onBack=${back} big=${levels.join('\u2009–\u2009')} main=${t('onboarding.levelTitle')} accent=${t('onboarding.levelTitle2')}
    bottom=${html`<${Button} label=${t('common.continue')} onClick=${next} />`}>
    ${START.map(([k]) => html`<${StartRow} key=${k} title=${t('onboarding.level' + k)} sub=${t('onboarding.level' + k + 'sub')} on=${pick === k} onClick=${() => setPick(k)} />`)}
  </${Start}>`;
}

// 1.6a · Свій час: колесо часов и минут (шаг 5 минут), «Застосувати»
export function Wheel({ values, value, onChange }) {
  const ref = useRef(null);
  const H = 40;
  useEffect(() => { const i = Math.max(0, values.indexOf(value)); if (ref.current) ref.current.scrollTop = i * H; }, []);
  const onScroll = (e) => { const i = Math.round(e.currentTarget.scrollTop / H); if (values[i] != null && values[i] !== value) onChange(values[i]); };
  return html`<div class="wheel__col" ref=${ref} onScroll=${onScroll}>${values.map((v) => html`<div class=${cx('wheel__item', v === value && 'is-on')}
    onClick=${(e) => e.currentTarget.parentNode.scrollTo({ top: values.indexOf(v) * H, behavior: 'smooth' })}>${v}</div>`)}</div>`;
}
// 1.7 · Підписка — заглушка: выбор плана есть, оплаты нет; «Спробувати безкоштовно» и «Продовжити без підписки» ведут на «Практика»
const paywallOrFinish = (go) => (feature('paywall') ? go('paywall') : finishOnboarding(go));
export function Paywall({ go, toast }) {
  const [plan, setPlan] = useState('year');
  const finish = () => finishOnboarding(go);
  return html`<${Screen} tone="paywall" bottom=${html`<${Button} label=${t('paywall.try')} onClick=${() => { if (toast) toast(t('paywall.soon')); finish(); }} />
      <button class="link-btn paywall__free" onClick=${finish}><span class="t-title-m">${t('paywall.free')}</span><span class="t-label-13 muted">${t('paywall.freeSub')}</span></button>
      <p class="t-label-12 muted center">${t('paywall.footer')}</p>`}>
    <${Head} n=${steps()} onClose=${finish} />
    <${Title} main=${t('paywall.title')} accent=${t('paywall.title2')} />
    <div class="t-overline overline">${t('paywall.with')}</div>
    <ul class="benefits">${['b1', 'b2', 'b3'].map((k) => html`<li class="t-label-15-medium"><span class="benefits__check"><${Icon} name="check" size=${14} /></span>${t('paywall.' + k)}</li>`)}</ul>
    ${/* «Обери план» убран 06.12.2026 — карточки планов говорят сами за себя */ ''}
    <div class="plans">
      <button class=${cx('plan plan--year', plan === 'year' && 'is-on')} onClick=${() => setPlan('year')}><span class="plan__tag t-label-12-strong">−50%</span><${Radio} on=${plan === 'year'} />
        <span class="t-number-l">12</span><span class="t-title-m">${t('paywall.months')}</span><span class="t-label-13">$29.99 · $2.50/${t('paywall.mo')}</span></button>
      <button class=${cx('plan plan--month', plan === 'month' && 'is-on')} onClick=${() => setPlan('month')}><${Radio} on=${plan === 'month'} />
        <span class="t-number-l">1</span><span class="t-title-m">${t('paywall.month')}</span><span class="t-label-13">$4.99</span></button>
    </div>
    <p class="t-label-13 muted">${t(plan === 'year' ? 'paywall.noteYear' : 'paywall.noteMonth')}</p>
  </${Screen}>`;
}

// Последний шаг: сохранить и открыть «Практика»
export const finishOnboarding = (go) => { update((s) => { s.onboarded = true; }); go('today', {}, true); };

