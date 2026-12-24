// Тексты интерфейса. Новый язык интерфейса: файл src/i18n/<код>.js с теми же ключами + строка в UI ниже + код в CONFIG.uiLanguages.
import uk from './uk.js';
import ru from './ru.js';
import en from './en.js';

export const UI = { uk, ru, en };
export const UI_NAMES = { system: { uk: 'Системна', ru: 'Системный', en: 'System' }, uk: 'Українська', ru: 'Русский', en: 'English', lv: 'Latviešu' };

let code = 'uk';
let current = uk;
let trCode = 'uk';   // язык переводов английского курса: uk или ru
// 'system' — язык телефона, если он есть среди языков интерфейса, иначе английский (10.12.2026)
export const systemLang = () => { const d = (navigator.language || '').slice(0, 2); return UI[d] ? d : 'en'; };
// tr — на какой язык переводить слова и правила английского курса в английском интерфейсе (24.12.2026): сами себя английские слова
// не переведут. У латышского переводы есть и на английском. В украинском и русском интерфейсе переводы на языке интерфейса.
// ещё не выбран — тот из двух языков, который в настройках телефона стоит выше
const phoneTr = () => ((navigator.languages || []).find((x) => /^(uk|ru)/.test(x)) || 'uk').slice(0, 2);
export const setUiLang = (c, tr) => {
  if (c === 'system') c = systemLang();
  code = UI[c] ? c : 'uk'; current = UI[code]; document.documentElement.lang = code;
  trCode = code === 'en' ? tr || phoneTr() : code;
};
export const uiLang = () => code;
export const trLang = () => trCode;
// Язык перевода, когда он не совпадает с языком интерфейса (английский интерфейс, перевод на украинский), — для голоса VoiceOver
export const trCodeOf = (s) => (code === 'en' && /[а-яёіїєґ]/i.test(s || '') ? trCode : undefined);

const get = (obj, path) => path.split('.').reduce((o, k) => (o == null ? o : o[k]), obj);

// t('today.review', { n: 7 }) — {name} заполняются из vars.
export function t(path, vars) {
  let s = get(current, path);
  if (s == null) s = get(uk, path);
  if (s == null) return path;
  if (typeof s !== 'string' || !vars) return s;
  return s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
}

// Текст из объекта { uk, ru, en } на языке интерфейса; нет английского — на языке переводов.
// src — это слово или пример с переводами: в en лежит сам исходный текст, а перевод на английский — в eng (tri в content/index.js)
export const L = (obj, vars) => {
  if (!obj) return '';
  let s = typeof obj === 'string' ? obj : obj[obj.src && code === 'en' ? 'eng' : code] || obj[trCode] || obj.uk || obj.ru || obj.en || '';
  if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));
  return s;
};

// Русский и украинский: 1 слово, 2 слова, 5 слов
export function plural(n, key) {
  const forms = get(current, 'pl.' + key) || get(uk, 'pl.' + key);
  if (code === 'en') return Math.abs(n) === 1 ? forms[0] : forms[1];
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b === 1) return forms[0];
  if (b >= 2 && b <= 4) return forms[1];
  return forms[2];
}
export const pn = (n, key) => `${num(n)}\u00a0${plural(n, key)}`;

// 1240 → «1 240», по-английски — 1,240
export const num = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, code === 'en' ? ',' : '\u00a0');
