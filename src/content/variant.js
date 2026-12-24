// Британский английский (24.12.2026): те же слова курса, но с британским написанием (colour, centre) и транскрипцией.
// Данные — en/uk.tsv (tools/uk/make-uk.py). Таблицы курса переписываются при загрузке, поэтому экраны ничего о вариантах не знают.
// Прогресс общий: ключ слова всегда американский (_id), при смене варианта ничего не пропадает.
let WORDS = null, PHR = null, IPA = null;
const BACK = new Map();   // британское → американское (кроме got: это и обычное прошедшее)

export async function loadUk(url) {
  if (WORDS) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error('uk.tsv: ' + res.status);
  const words = new Map(), phr = [], ipa = new Map();
  for (const line of (await res.text()).split('\n')) {
    const [k, a, b, c] = line.split('\t');
    if (k === 's') { words.set(a, b); if (b !== 'got') BACK.set(b, a); } else if (k === 'p') phr.push([a, b]); else if (k === 'i') ipa.set(a + '|' + b, c);
  }
  phr.forEach(([a, b]) => BACK.set(b.split(' ').pop().replace(/[[\]]/g, ''), a.split(' ').pop().replace(/[[\]]/g, '')));
  WORDS = words; PHR = phr; IPA = ipa;
}
const like = (from, to) => (from === from.toUpperCase() && from.length > 1 ? to.toUpperCase() : from[0] !== from[0].toLowerCase() ? to[0].toUpperCase() + to.slice(1) : to);
export function british(text) {
  if (!WORDS || !/[a-z]/i.test(text)) return text;
  let s = text;
  for (const [a, b] of PHR) if (s.includes(a)) s = s.split(a).join(b);
  return s.replace(/[A-Za-z]+/g, (w) => { const to = WORDS.get(w.toLowerCase()); return to ? like(w, to) : w; });
}
// colour → color: ключи подсказок и грамматики записаны по-американски
export const american = (text) => (BACK.size ? text.replace(/[A-Za-z]+/g, (w) => { const to = BACK.get(w.toLowerCase()); return to ? like(w, to) : w; }) : text);

const textOf = (k) => (k === 'ipa' ? 'word' : /^ipa[123]$/.test(k) ? 'v' + k[3] : k.endsWith('_ipa') ? k.slice(0, -4) : '');
export function britishRow(row) {
  const out = { _id: row.word };
  for (const k of Object.keys(row)) {
    const v = row[k], t = v && textOf(k);
    // пояснение «американская форма …» не трогаем
    out[k] = !v || k === 'id' ? v : t ? IPA.get((row[t] || '').trim() + '|' + v) || v : /америк/i.test(v) ? v : british(v);
  }
  return out;
}
