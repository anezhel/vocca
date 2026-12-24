// Первый запуск (дизайн v2, 18.11.2026), 3 шага:
// 1.1 мова інтерфейсу → 1.2 що вивчаємо → 1.3 рівень (24.12.2026: без него первые слова шли вперемешку от A1 до C2).
// Подписка скрыта, пока нет оплаты (features.paywall в config.js).
// Шаги «нових слів на день», «повторень на день» и «нагадування» убраны 06.12.2026 (решение дизайнера):
// цели на день — по умолчанию; напоминание — в настройках (ReminderRows ниже используется там).
import { html, useState, useEffect, useRef } from '../../lib/preact-htm.js';
import { CONFIG, feature } from '../config.js';
import { COURSES, PREVIEW } from '../content/index.js';
import { t, UI_NAMES, num, uiLang } from '../i18n/index.js';
import { getState, update, progress } from '../core/store.js';
import { Screen, Title, Button, Icon, IconButton, Counter, cx } from '../ui/kit.js';

const STEPS = 3;
const Head = ({ n, onBack, onClose, brand }) => html`<div class="top-bar">
  ${brand ? html`<span class="t-brand-wordmark brand">Lalis</span>`
    : onClose ? html`<${IconButton} icon="close" size=${48} onClick=${onClose} label=${t('common.close')} />`
    : html`<${IconButton} icon="arrow-left" size=${48} onClick=${onBack} label=${t('common.back')} />`}
  <span class="top-bar__mid"></span><${Counter}>${n} / ${STEPS}</${Counter}></div>`;

// Круглая радиокнопка (один вариант) и квадратный чекбокс (несколько) — Aura/Checkbox
export const Radio = ({ on }) => html`<span class=${cx('radio', on && 'radio--on')}>${on && html`<${Icon} name="check" size=${16} />`}</span>`;
export const Check = ({ on }) => html`<span class=${cx('checkbox', on && 'checkbox--on')}>${on && html`<${Icon} name="check" size=${16} />`}</span>`;

// Строка выбора: крупное значение слева, название и подпись, кружок справа (1.1, 1.4, 1.5, 1.6)
const OptRow = ({ big, unit, title, sub, on, onClick, disabled }) => html`<button class=${cx('opt-row card', on && 'is-on')} onClick=${onClick} disabled=${disabled}>
  <span class="opt-row__big"><span class="t-number-m">${big}</span>${unit && html`<span class="t-label-12 muted">${unit}</span>`}</span>
  <span class="opt-row__text"><span class="t-label-16-regular">${title}</span>${sub && html`<span class="t-label-13 muted">${sub}</span>`}</span>
  <${Radio} on=${on} /></button>`;

// 1.1 · Мова інтерфейсу
const UI_CODE = { uk: 'UA', ru: 'RU', en: 'EN' };
const UI_SUB = { uk: 'Інтерфейс українською', ru: 'Интерфейс на русском', en: 'Interface in English' };
export function Welcome({ go }) {
  // Адреса на сайте пока нет — политика открывается своей страницей. «Условия использования» вернуть сюда, когда будет их текст
  const privacy = CONFIG.links.privacy ? html`<a href=${CONFIG.links.privacy} target="_blank" rel="noopener">${t('onboarding.privacyLink')}</a>`
    : html`<button class="terms__link" onClick=${() => go('settings-privacy')}>${t('onboarding.privacyLink')}</button>`;
  const terms = t('onboarding.terms', { privacy: '\u0002' }).split(/(\u0002)/).map((p) => (p === '\u0002' ? privacy : p));
  // Кнопка над мелким текстом про условия (как в макете 1.1; просьба дизайнера, 06.12.2026)
  return html`<${Screen} tone="cool" bottom=${html`<${Button} variant="dark" label=${t('common.continue')} onClick=${() => go('course')} />
      <p class="t-label-12 muted terms">${terms}</p>`}>
    <${Head} n=${1} brand />
    <${Title} main=${t('onboarding.hello')} accent=${t('onboarding.setup')} />
    <div class="t-overline overline">${t('onboarding.uiLang')}</div>
    <div class="opt-list">${CONFIG.uiLanguages.filter((c) => c !== 'system').map((code) => html`<${OptRow} key=${code} big=${UI_CODE[code]} title=${UI_NAMES[code]} sub=${UI_SUB[code]}
      on=${uiLang() === code} onClick=${() => update((st) => { st.ui = code; })} />`)}</div>
    <p class="t-label-13 muted ob-hint">${t('onboarding.uiHint')}</p>
  </${Screen}>`;
}

// 1.2 · Яку мову будемо вчити? Латышский пока не включён — после выбора всё равно учим английский.
export function Course({ go, back }) {
  const s = getState();
  const [course, setCourse] = useState(s.course || CONFIG.defaultCourse);
  const cards = [...COURSES, ...PREVIEW.filter((x) => !COURSES.some((c) => c.id === x.id))];
  const real = (id) => (COURSES.some((c) => c.id === id) ? id : CONFIG.defaultCourse);
  return html`<${Screen} tone="cool" bottom=${html`<${Button} label=${t('common.continue')} onClick=${() => { update((st) => { st.course = real(course); }); go('level'); }} />`}>
    <${Head} n=${2} onBack=${back} />
    <${Title} main=${t('onboarding.courseTitle')} accent=${t('onboarding.courseTitle2')} />
    <div class="course-cards">${cards.map((c) => html`<button class=${cx('course-card', 'card', c.id === course && 'course-card--on')} onClick=${() => setCourse(c.id)}>
      <${Radio} on=${c.id === course} />
      <span class="t-number-l">${c.code}</span><span class="t-label-16-strong">${c.name}</span>
      ${(c.words || c.count) && html`<span class="t-label-13">${num(Math.floor((c.words ? c.words.length : c.count) / 100) * 100)}+ ${t('pl.words.2')}</span>`}</button>`)}</div>
  </${Screen}>`;
}

// 1.3 · Рівень: какие слова показывать первыми. Поменять можно в «Профиле» → «Рівні»
const START = [['A', ['A1', 'A2']], ['B', ['B1', 'B2']], ['C', ['C1', 'C2']]];
export function Level({ go, back }) {
  const [pick, setPick] = useState('A');
  const next = () => { update(() => { progress().levels = START.find(([k]) => k === pick)[1]; }); paywallOrFinish(go); };
  return html`<${Screen} tone="cool" bottom=${html`<${Button} label=${t('common.continue')} onClick=${next} />`}>
    <${Head} n=${3} onBack=${back} />
    <${Title} main=${t('onboarding.levelTitle')} accent=${t('onboarding.levelTitle2')} />
    <div class="opt-list">${START.map(([k, l]) => html`<${OptRow} key=${k} big=${l[0]} title=${t('onboarding.level' + k)} sub=${t('onboarding.level' + k + 'sub')}
      on=${pick === k} onClick=${() => setPick(k)} />`)}</div>
    <p class="t-label-13 muted ob-hint">${t('onboarding.levelHint')}</p>
  </${Screen}>`;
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
    <${Head} n=${3} onClose=${finish} />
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

