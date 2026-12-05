// Грамматика примера (решение дизайнера, 03–04.12.2026): у каждого примера под переводом ссылка «Граматика»,
// по ней — модальное окно со всеми правилами предложения (одно или несколько).
// Коды — src/content/en/grammar.tsv («ключ \t коды»), размечены tools/gram/analyze.py (spaCy) для всех примеров слов и добірок.
// Ключ — FNV-1a 32 от предложения в нижнем регистре без [ ]; код — поля через «:», коды через «;».
import { getCourse, fetchTable } from '../content/index.js';

const norm = (s) => s.replace(/[[\]]/g, '').replace(/’/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();
export function keyOf(s) {
  let h = 0x811c9dc5;
  for (const ch of norm(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
}
let MAP = null, LOADING = null;
export function loadGrammar() {
  if (MAP) return Promise.resolve(MAP);
  if (!LOADING) LOADING = fetchTable(getCourse('en'), 'grammar.tsv').then((rows) => (MAP = new Map(rows.map((r) => [r.key, r.gram])))).catch(() => (MAP = new Map()));
  return LOADING;
}
export const gramOf = (sentence) => (MAP ? MAP.get(keyOf(sentence)) || '' : null);

const U = (uk, ru) => ({ uk, ru });
const MOD = {
  can: U('уміння або можливість', 'умение или возможность'), could: U('можливість, уміння в минулому або ввічливе прохання', 'возможность, умение в прошлом или вежливая просьба'),
  must: U('обов’язок: треба', 'обязанность: надо'), should: U('порада: варто', 'совет: стоит'), may: U('можливо або дозвіл', 'возможно или разрешение'),
  might: U('можливо, але не напевно', 'возможно, но не наверняка'), would: U('умовність або ввічливість: «би»', 'условность или вежливость: «бы»'), shall: U('пропозиція: давай…?', 'предложение: давай…?'),
};
const MODPERF = {
  should: U('варто було, але не зробили', 'стоило, но не сделали'), could: U('могло б статися, але не сталося', 'могло бы случиться, но не случилось'),
  must: U('напевно так було — висновок про минуле', 'наверняка так было — вывод о прошлом'), might: U('можливо, так було', 'возможно, так было'), may: U('можливо, так було', 'возможно, так было'),
  would: U('було б, якби…', 'было бы, если бы…'),
};
const MK = {
  habit: { with: ['PS', 'PS3', 'PS_DO', 'BE'], t: U('«{m}» — звичка або повторювана дія, тому Present Simple.', '«{m}» — привычка или повторяющееся действие, поэтому Present Simple.') },
  now: { with: ['PC'], t: U('«{m}» — дія відбувається зараз, тому Continuous.', '«{m}» — действие происходит сейчас, поэтому Continuous.') },
  past: { with: ['PAST', 'PAST_DO', 'PASTC', 'PASS_PAST', 'BE'], t: U('«{m}» — вказує на минуле.', '«{m}» — указывает на прошлое.') },
  perf: { with: ['PP', 'PPC'], t: U('«{m}» — типове слово для Present Perfect.', '«{m}» — типичное слово для Present Perfect.') },
};
const sfx = (w) => (/(ss|sh|ch|x|z|o)es$/i.test(w) ? '-es' : /[^aeiou]ies$/i.test(w) ? '-ies (y → ies)' : '-s');
const BEN = { am: 'am', "'m": 'am', is: 'is', "'s": 'is', are: 'are', "'re": 'are', was: 'was', were: 'were' };
const BENEG = { am: 'am not', is: 'isn’t', are: 'aren’t', was: 'wasn’t', were: 'weren’t' };
const NG = { can: 'can’t', could: 'couldn’t', must: 'mustn’t', should: 'shouldn’t', would: 'wouldn’t', may: 'may not', might: 'might not', shall: 'shall not' };

// код → [заголовок, пояснение]
function item(c, lang) {
  const [k, a = '', b = '', d = '', e = ''] = c;
  const T = (uk, ru) => (lang === 'ru' ? ru : uk);
  const S = (x) => (x ? x + ' ' : '');
  switch (k) {
    case 'PS3': return ['Present Simple', /^has$/i.test(b) ? T(`${S(a)}→ has: з he / she / it have стає has.`, `${S(a)}→ has: с he / she / it have становится has.`)
      : T(`${S(a)}→ ${b}: звичайна дія, факт або стан; з he / she / it до дієслова додаємо ${sfx(b)}.`, `${S(a)}→ ${b}: обычное действие, факт или состояние; с he / she / it к глаголу добавляем ${sfx(b)}.`)];
    case 'PS': return ['Present Simple', T(`${S(a)}${b}: звичайна дія, факт або стан; з I / you / we / they дієслово без -s.`, `${S(a)}${b}: обычное действие, факт или состояние; с I / you / we / they глагол без -s.`)];
    case 'PS_DO': return e === 'n' ? [T('Present Simple: заперечення', 'Present Simple: отрицание'), T(`${b === 'does' ? 'doesn’t' : 'don’t'} + ${d}: після do / does дієслово без -s.`, `${b === 'does' ? 'doesn’t' : 'don’t'} + ${d}: после do / does глагол без -s.`)]
      : [T('Present Simple: питання', 'Present Simple: вопрос'), T(`${b.charAt(0).toUpperCase() + b.slice(1)} + ${a || '…'} + ${d}? Do — з I / you / we / they, does — з he / she / it; дієслово без -s.`, `${b.charAt(0).toUpperCase() + b.slice(1)} + ${a || '…'} + ${d}? Do — с I / you / we / they, does — с he / she / it; глагол без -s.`)];
    case 'PAST': return ['Past Simple', e === 'r' ? T(`${d} → ${b}: правильне дієслово, додаємо -ed. Дія завершилася в минулому.`, `${d} → ${b}: правильный глагол, добавляем -ed. Действие завершилось в прошлом.`)
      : T(`${d} → ${b}: неправильне дієслово, друга форма. Дія завершилася в минулому.`, `${d} → ${b}: неправильный глагол, вторая форма. Действие завершилось в прошлом.`)];
    case 'PAST_DO': return d === 'q' ? [T('Past Simple: питання', 'Past Simple: вопрос'), T(`Did + ${a || '…'} + ${b}? Після did дієслово в першій формі.`, `Did + ${a || '…'} + ${b}? После did глагол в первой форме.`)]
      : [T('Past Simple: заперечення', 'Past Simple: отрицание'), T(`didn’t + ${b}: після did дієслово в першій формі.`, `didn’t + ${b}: после did глагол в первой форме.`)];
    case 'BE': { const v = BEN[b]; if (!v) return null;
      if (d) return [(/^(was|were)$/.test(v) ? 'Past Simple' : 'Present Simple') + T(': to be, заперечення', ': to be, отрицание'), T(`${S(a)}→ ${BENEG[v]}: not стоїть після am / is / are / was / were.`, `${S(a)}→ ${BENEG[v]}: not стоит после am / is / are / was / were.`)];
      return /^(was|were)$/.test(v) ? ['Past Simple: to be', T(`${S(a)}→ ${v}: was — з I / he / she / it, were — з you / we / they.`, `${S(a)}→ ${v}: was — с I / he / she / it, were — с you / we / they.`)]
        : ['Present Simple: to be', T(`${S(a)}→ ${v}: am — з I, is — з he / she / it, are — з you / we / they.`, `${S(a)}→ ${v}: am — с I, is — с he / she / it, are — с you / we / they.`)]; }
    case 'THERE': return [/^(was|were)$/.test(a) ? 'Past Simple: there was / were' : 'Present Simple: there is / are', /^(was|were)$/.test(a) ? T(`There ${a} — «був / були»: was для одного, were для кількох.`, `There ${a} — «был / были»: was для одного, were для нескольких.`)
      : T(`There ${a} — кажемо, що щось є: is для одного, are для кількох.`, `There ${a} — говорим, что что-то есть: is для одного, are для нескольких.`)];
    case 'PC': return ['Present Continuous', T(`am / is / are + ${b}: дія відбувається зараз або тимчасово.`, `am / is / are + ${b}: действие происходит сейчас или временно.`)];
    case 'PASTC': return ['Past Continuous', T(`was / were + ${b}: дія тривала в певний момент у минулому.`, `was / were + ${b}: действие длилось в определённый момент в прошлом.`)];
    case 'PP': return ['Present Perfect', T(`have / has + ${b} (третя форма): дія в минулому, а результат важливий зараз.`, `have / has + ${b} (третья форма): действие в прошлом, а результат важен сейчас.`)];
    case 'PPC': return ['Present Perfect Continuous', T('have / has been + -ing: дія триває досі або щойно скінчилася.', 'have / has been + -ing: действие длится до сих пор или только что закончилось.')];
    case 'PASTP': return ['Past Perfect', T(`had + ${b}: дія сталася раніше за іншу дію в минулому.`, `had + ${b}: действие случилось раньше другого действия в прошлом.`)];
    case 'PASTPC': return ['Past Perfect Continuous', T('had been + -ing: дія тривала до певного моменту в минулому.', 'had been + -ing: действие длилось до определённого момента в прошлом.')];
    case 'FUT': return ['Future Simple', d ? T(`won’t + ${b}: «не буде» — обіцянка чи прогноз.`, `won’t + ${b}: «не будет» — обещание или прогноз.`) : T(`will + ${b}: рішення, обіцянка чи прогноз на майбутнє.`, `will + ${b}: решение, обещание или прогноз на будущее.`)];
    case 'FC': return ['Future Continuous', T('will be + -ing: дія триватиме в певний момент у майбутньому.', 'will be + -ing: действие будет длиться в определённый момент в будущем.')];
    case 'FP': return ['Future Perfect', T('will have + третя форма: дія завершиться до певного моменту.', 'will have + третья форма: действие завершится к определённому моменту.')];
    case 'FPC': return ['Future Perfect Continuous', T('will have been + -ing: скільки часу триватиме дія до певного моменту.', 'will have been + -ing: сколько времени будет длиться действие к определённому моменту.')];
    case 'HAVETO': return /not|n't/.test(a) && !/will not|won't/.test(a)
      ? [T('Present Simple: have to, заперечення', 'Present Simple: have to, отрицание'), T(`${a.replace("'", '’')} to ${b}: не обов’язково, можна не робити (≠ mustn’t — не можна).`, `${a.replace("'", '’')} to ${b}: не обязательно, можно не делать (≠ mustn’t — нельзя).`)]
      : /^(had|did)/.test(a) ? ['Past Simple: had to', T(`had to + ${b}: довелося, треба було.`, `had to + ${b}: пришлось, нужно было.`)]
      : /will|'ll|won/.test(a) ? ['Future Simple: will have to', T(`will have to + ${b}: доведеться.`, `will have to + ${b}: придётся.`)]
      : ['Present Simple: have to', T(`${a} to + ${b}: треба, обов’язок через обставини; has — з he / she / it.`, `${a} to + ${b}: надо, обязанность из-за обстоятельств; has — с he / she / it.`)];
    case 'USEDTO': return ['Past Simple: used to', T(`used to + ${a}: так було раніше, а тепер — ні.`, `used to + ${a}: так было раньше, а теперь — нет.`)];
    case 'ABLE': return [(/^(was|were)$/.test(a) ? 'Past Simple: ' : /^(am|is|are|'m|'s|'re)$/.test(a) ? 'Present Simple: ' : /^(will|'ll)$/.test(a) ? 'Future Simple: ' : '') + 'be able to', T(`${a}${d ? ' not' : ''} able to + ${b}: могти, змогти — як can, але в будь-якому часі.`, `${a}${d ? ' not' : ''} able to + ${b}: мочь, суметь — как can, но в любом времени.`)];
    case 'OUGHT': return ['ought to', T(`ought to + ${a}: слід, варто — як should.`, `ought to + ${a}: следует, стоит — как should.`)];
    case 'GOING': return [T('Майбутнє: be going to', 'Будущее: be going to'), T(`be going to + ${b}: план або намір.`, `be going to + ${b}: план или намерение.`)];
    case 'MOD': if (a === 'would' && /^like$/i.test(b)) return ['would like', T('Ввічливе «хочу»: I’d like a coffee.', 'Вежливое «хочу»: I’d like a coffee.')];
      { const m = MOD[a]; if (!m) return null; return [T('Модальне дієслово ', 'Модальный глагол ') + a, T(`${d ? NG[a] : a} + ${b}: ${m.uk}. Після ${a} дієслово без to.`, `${d ? NG[a] : a} + ${b}: ${m.ru}. После ${a} глагол без to.`)]; }
    case 'MODPERF': { const m = MODPERF[a]; if (!m) return null; return [`${a} have + V3`, T(`Про минуле: ${m.uk}.`, `О прошлом: ${m.ru}.`)]; }
    case 'PASS_PRES': case 'PASS_PAST': case 'PASS_PERF': case 'PASS_FUT': case 'PASS_MOD': case 'PASS': {
      const when = { PASS_PRES: 'am / is / are', PASS_PAST: 'was / were', PASS_PERF: 'have / has been', PASS_FUT: 'will be', PASS_MOD: T('модальне + be', 'модальный + be'), PASS: 'be' }[k];
      const tn = { PASS_PRES: 'Present Simple: ', PASS_PAST: 'Past Simple: ', PASS_PERF: 'Present Perfect: ', PASS_FUT: 'Future Simple: ' }[k] || '';
      return [tn + (tn ? T('пасив', 'пассив') : T('Пасив', 'Пассив')), T(`${when} + ${a} (третя форма): важлива дія, а не хто її зробив.`, `${when} + ${a} (третья форма): важно действие, а не кто его совершил.`)];
    }
    case 'IMP': return [T('Наказовий спосіб', 'Повелительное наклонение'), b ? T(`Don’t + ${a}: просимо чогось не робити.`, `Don’t + ${a}: просим чего-то не делать.`) : T(`${a} — дієслово без підмета: прохання, порада чи інструкція.`, `${a} — глагол без подлежащего: просьба, совет или инструкция.`)];
    case 'HAVEGOT': return [T('Теперішній час: have got', 'Настоящее время: have got'), T('have / has got — «мати»; частіше в британській англійській.', 'have / has got — «иметь»; чаще в британском английском.')];
    case 'LETS': return ['Let’s', T('Let’s + дієслово: пропонуємо зробити щось разом.', 'Let’s + глагол: предлагаем сделать что-то вместе.')];
    case 'C0': return ['Zero Conditional', T('if + Present Simple, Present Simple: так буває завжди.', 'if + Present Simple, Present Simple: так бывает всегда.')];
    case 'C1': return ['First Conditional', T('if + Present Simple, will + дієслово: реальна умова в майбутньому.', 'if + Present Simple, will + глагол: реальное условие в будущем.')];
    case 'C2': return ['Second Conditional', T('if + Past Simple, would + дієслово: уявна ситуація зараз.', 'if + Past Simple, would + глагол: воображаемая ситуация сейчас.')];
    case 'C3': return ['Third Conditional', T('if + had + третя форма, would have + третя форма: уявне минуле.', 'if + had + третья форма, would have + третья форма: воображаемое прошлое.')];
    case 'CMP': return [T('Порівняння', 'Сравнение'), T(`${a} than: порівнюємо двох — -er або more + than.`, `${a} than: сравниваем двоих — -er или more + than.`)];
    case 'SUP': return [T('Найвищий ступінь', 'Превосходная степень'), T(`the ${a}: найбільший з усіх — the + -est або the most.`, `the ${a}: самый из всех — the + -est или the most.`)];
    case 'GER': return [T('Дієслово + -ing', 'Глагол + -ing'), T(`${a} + ${b}: після ${a.toLowerCase()} дієслово з -ing.`, `${a} + ${b}: после ${a.toLowerCase()} глагол с -ing.`)];
    case 'GERP': return [T('Прийменник + -ing', 'Предлог + -ing'), T(`${a} + ${b}: після прийменника дієслово з -ing.`, `${a} + ${b}: после предлога глагол с -ing.`)];
    case 'INF': return [T('Дієслово + to', 'Глагол + to'), T(`${a} to ${b}: після ${a.toLowerCase()} дієслово з to.`, `${a} to ${b}: после ${a.toLowerCase()} глагол с to.`)];
    case 'POSS': return [T('Присвійний відмінок', 'Притяжательный падеж'), T(`${a}’s — «чий?»: ’s після того, кому належить.`, `${a}’s — «чей?»: ’s после того, кому принадлежит.`)];
    case 'REL': return [T('Підрядне речення', 'Придаточное предложение'), T(`${a} — сполучне слово: ${{ who: 'про людей', which: 'про речі', that: 'про людей і речі', where: 'про місце', whose: 'чий', whom: 'кого (книжно)' }[a] || ''}.`,
      `${a} — союзное слово: ${{ who: 'о людях', which: 'о вещах', that: 'о людях и вещах', where: 'о месте', whose: 'чей', whom: 'кого (книжно)' }[a] || ''}.`)];
    case 'WH': return [T('Питальне слово', 'Вопросительное слово'), T(`${a.charAt(0).toUpperCase() + a.slice(1)} на початку питання, далі допоміжне дієслово (do / does / did, to be) і підмет.`, `${a.charAt(0).toUpperCase() + a.slice(1)} в начале вопроса, дальше вспомогательный глагол (do / does / did, to be) и подлежащее.`)];
    case 'ART': return [T('Артикль ', 'Артикль ') + a, a === 'the' ? T(`the ${b}: конкретний або вже відомий предмет.`, `the ${b}: конкретный или уже известный предмет.`)
      : a === 'an' ? T(`an ${b}: «один, якийсь»; an — перед голосним звуком.`, `an ${b}: «один, какой-то»; an — перед гласным звуком.`) : T(`a ${b}: «один, якийсь», згадуємо вперше; a — перед приголосним звуком.`, `a ${b}: «один, какой-то», упоминаем впервые; a — перед согласным звуком.`)];
    case 'QA': { const M = { 'a lot': U('багато', 'много'), 'a few': U('кілька (злічувані)', 'несколько (исчисляемые)'), 'a little': U('трохи (незлічувані)', 'немного (неисчисляемые)'), 'a bit': U('трохи', 'немного'), 'a couple': U('пара, кілька', 'пара, несколько') }[a];
      return M ? [a, T(`«${M.uk}» — сталий вираз; a тут не означає «один».`, `«${M.ru}» — устойчивое выражение; a здесь не значит «один».`)] : null; }
    case 'PLIRR': return [T('Особлива множина', 'Особое множественное число'), T(`${b} → ${a}: множина без -s.`, `${b} → ${a}: множественное число без -s.`)];
    case 'STAT': return [T('Дієслово стану', 'Глагол состояния'), T(`${a} — описує стан, а не дію, тому Present / Past Simple, а не Continuous (не I’m ${a.replace(/e$/, '')}ing).`, `${a} — описывает состояние, а не действие, поэтому Present / Past Simple, а не Continuous (не I’m ${a.replace(/e$/, '')}ing).`)];
    case 'FRAG': return [T('Коротка фраза', 'Короткая фраза'), T('Речення без дієслова — так кажуть у розмові, на табличках чи у відповідях.', 'Предложение без глагола — так говорят в разговоре, на табличках или в ответах.')];
    default: return null;
  }
}
// коды → [{ title, text }]: все правила предложения; маркер времени — к своему времени.
// Порядок (решение дизайнера, 05.12.2026): сначала время (заголовок начинается с названия времени), потом слово-подсказка, потом остальные правила.
const TENSE = /^(Present|Past|Future|Майбутнє|Будущее|Теперішній|Настоящее)/;
export function gramItems(code, lang) {
  const rank = (x) => (x.mk ? 1 : TENSE.test(x.title) ? 0 : 2);
  return gramList(code, lang).map((x, i) => [x, i]).sort((p, q) => rank(p[0]) - rank(q[0]) || p[1] - q[1]).map(([x]) => ({ title: x.title, text: x.text }));
}
function gramList(code, lang) {
  if (!code) return [];
  const cs = code.split(';').map((x) => x.split(':'));
  const out = [];
  const heads = cs.map((c) => c[0]);
  for (const c of cs) {
    if (c[0] === 'MK') {
      const m = MK[c[1]]; if (!m || !heads.some((h) => m.with.includes(h))) continue;
      out.push({ mk: 1, title: T(lang, 'Слово-підказка', 'Слово-подсказка'), text: (lang === 'ru' ? m.t.ru : m.t.uk).replace('{m}', c[2]) });
      continue;
    }
    const it = item(c, lang);
    if (it) out.push({ title: it[0], text: it[1] });
  }
  return out;
}
const T = (lang, uk, ru) => (lang === 'ru' ? ru : uk);
