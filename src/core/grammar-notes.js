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
const NG = { can: 'can’t', could: 'couldn’t', must: 'mustn’t', should: 'shouldn’t', would: 'wouldn’t', may: 'may not', might: 'might not', shall: 'shall not' };

// Подробнее о временах (решение дизайнера, 05.12.2026): у времени три строки — без подписи фраза из примера и смысл (подпись «Здесь» убрана по просьбе дизайнера),
// «Формула» (с глаголом из примера), «Когда» (когда используем). Фраза — шестое поле кода (tools/gram/analyze.py).
const base3 = (w) => { const x = w.toLowerCase(); return { has: 'have', does: 'do', goes: 'go', is: 'be' }[x] || (/[^aeiou]ies$/.test(x) ? x.slice(0, -3) + 'y' : /(ss|sh|ch|x|z|o)es$/.test(x) ? x.slice(0, -2) : x.replace(/s$/, '')); };
const s3 = (w) => { const x = w.toLowerCase(); return { have: 'has', do: 'does', go: 'goes', be: 'is' }[x] || (/[^aeiou]y$/.test(x) ? x.slice(0, -1) + 'ies' : /(s|sh|ch|x|z|o)$/.test(x) ? x + 'es' : x + 's'); };
function tense(c, lang) {
  const [k, a = '', b = '', d = '', e = '', q0 = ''] = c;
  const T = (uk, ru) => (lang === 'ru' ? ru : uk);
  // Пояснение — без фрагмента фразы («They bought» — …): просьба дизайнера, 05.12.2026
  const L = (here, formula, when) => [['', here.charAt(0).toUpperCase() + here.slice(1)], ['Формула', formula], [T('Коли', 'Когда'), when]];
  const all = T('для всіх осіб', 'для всех лиц');
  const wPS = T('звички й повторювані дії, факти, постійні стани, розклади: always, usually, every day.', 'привычки и повторяющиеся действия, факты, постоянные состояния, расписания: always, usually, every day.');
  const wPAST = T('завершені дії в минулому: yesterday, last year, ago, in 2020.', 'законченные действия в прошлом: yesterday, last year, ago, in 2020.');
  switch (k) {
    case 'PS': case 'PS3': { const v = k === 'PS' ? b.toLowerCase() : base3(b);
      return ['Present Simple', L(T('звичайна дія, факт або постійний стан.', 'обычное действие, факт или постоянное состояние.'),
        `I / you / we / they + ${v}; he / she / it + ${s3(v)}.`, wPS)]; }
    case 'PS_DO': return e === 'n'
      ? [T('Present Simple: заперечення', 'Present Simple: отрицание'), L(T('заперечення в Present Simple.', 'отрицание в Present Simple.'),
        T(`I / you / we / they + don’t + ${d}; he / she / it + doesn’t + ${d}. Після do / does дієслово без -s.`, `I / you / we / they + don’t + ${d}; he / she / it + doesn’t + ${d}. После do / does глагол без -s.`), wPS)]
      : [T('Present Simple: питання', 'Present Simple: вопрос'), L(T('питання в Present Simple.', 'вопрос в Present Simple.'),
        T(`Do + I / you / we / they + ${d}? Does + he / she / it + ${d}? Дієслово без -s.`, `Do + I / you / we / they + ${d}? Does + he / she / it + ${d}? Глагол без -s.`),
        T('питаємо про звички, факти, постійні стани.', 'спрашиваем о привычках, фактах, постоянных состояниях.'))];
    case 'PAST': return ['Past Simple', L(T('дія завершилася в минулому.', 'действие завершилось в прошлом.'),
      e === 'r' ? T(`${d} + -ed → ${b}: правильне дієслово; одна форма ${all}.`, `${d} + -ed → ${b}: правильный глагол; одна форма ${all}.`)
        : T(`${d} → ${b}: неправильне дієслово, друга форма; одна форма ${all}.`, `${d} → ${b}: неправильный глагол, вторая форма; одна форма ${all}.`), wPAST)];
    case 'PAST_DO': return d === 'q'
      ? [T('Past Simple: питання', 'Past Simple: вопрос'), L(T('питання про минуле.', 'вопрос о прошлом.'),
        T(`Did + підмет + ${b}? Після did дієслово в першій формі.`, `Did + подлежащее + ${b}? После did глагол в первой форме.`), wPAST)]
      : [T('Past Simple: заперечення', 'Past Simple: отрицание'), L(T('заперечення в минулому.', 'отрицание в прошлом.'),
        T(`didn’t + ${b} ${all}; після did дієслово в першій формі.`, `didn’t + ${b} ${all}; после did глагол в первой форме.`), wPAST)];
    case 'PC': return ['Present Continuous', L(T('дія в процесі: зараз або в цей період.', 'действие в процессе: сейчас или в этот период.'),
      `I + am + ${b}; he / she / it + is + ${b}; you / we / they + are + ${b}.`,
      T('зараз, у цей момент; тимчасові ситуації; домовленості на найближче майбутнє: now, at the moment, today.', 'сейчас, в этот момент; временные ситуации; договорённости на ближайшее будущее: now, at the moment, today.'))];
    case 'PASTC': return ['Past Continuous', L(T('дія тривала в певний момент у минулому.', 'действие длилось в определённый момент в прошлом.'),
      `I / he / she / it + was + ${b}; you / we / they + were + ${b}.`,
      T('процес у певний момент минулого або тло для іншої дії: I was reading when the phone rang.', 'процесс в определённый момент прошлого или фон для другого действия: I was reading when the phone rang.'))];
    case 'PP': return ['Present Perfect', L(T('дія в минулому, а результат чи досвід важливі зараз.', 'действие в прошлом, а результат или опыт важны сейчас.'),
      d ? T(`I / you / we / they + haven’t + ${b}; he / she / it + hasn’t + ${b} (третя форма).`, `I / you / we / they + haven’t + ${b}; he / she / it + hasn’t + ${b} (третья форма).`)
        : T(`I / you / we / they + have + ${b}; he / she / it + has + ${b} (третя форма).`, `I / you / we / they + have + ${b}; he / she / it + has + ${b} (третья форма).`),
      T('досвід (ever, never), результат зараз (already, just, yet), дія досі (for, since).', 'опыт (ever, never), результат сейчас (already, just, yet), действие до сих пор (for, since).'))];
    case 'PPC': return ['Present Perfect Continuous', L(T('дія почалася в минулому й триває досі або щойно скінчилася.', 'действие началось в прошлом и длится до сих пор или только что закончилось.'),
      `I / you / we / they + have been + ${b || 'V-ing'}; he / she / it + has been + ${b || 'V-ing'}.`,
      T('скільки часу триває дія: for, since, how long, all day.', 'сколько времени длится действие: for, since, how long, all day.'))];
    case 'PASTP': return ['Past Perfect', L(T('дія сталася раніше за іншу дію в минулому.', 'действие случилось раньше другого действия в прошлом.'),
      T(`had + ${b} (третя форма) ${all}.`, `had + ${b} (третья форма) ${all}.`),
      T('розповідаємо про минуле й повертаємося ще далі назад: before, after, by the time, already.', 'рассказываем о прошлом и возвращаемся ещё дальше назад: before, after, by the time, already.'))];
    case 'PASTPC': return ['Past Perfect Continuous', L(T('дія тривала до певного моменту в минулому.', 'действие длилось до определённого момента в прошлом.'),
      `had been + ${b || 'V-ing'} ${all}.`, T('як довго тривала дія до іншої події в минулому: for, since, before.', 'как долго длилось действие до другого события в прошлом: for, since, before.'))];
    case 'FUT': return ['Future Simple', L(d ? T('«не буде»: обіцянка чи прогноз.', '«не будет»: обещание или прогноз.') : T('рішення, обіцянка чи прогноз на майбутнє.', 'решение, обещание или прогноз на будущее.'),
      T(`will + ${b} ${all}; заперечення — won’t + ${b}.`, `will + ${b} ${all}; отрицание — won’t + ${b}.`),
      T('рішення в момент мовлення, обіцянка, прогноз, пропозиція допомогти: tomorrow, next week, I think…', 'решение в момент речи, обещание, прогноз, предложение помочь: tomorrow, next week, I think…'))];
    case 'FC': return ['Future Continuous', L(T('дія буде в процесі в певний момент у майбутньому.', 'действие будет в процессе в определённый момент в будущем.'),
      `will be + ${b || 'V-ing'} ${all}.`, T('що відбуватиметься в цей момент: this time tomorrow, at 8 tonight.', 'что будет происходить в этот момент: this time tomorrow, at 8 tonight.'))];
    case 'FP': return ['Future Perfect', L(T('дія завершиться до певного моменту в майбутньому.', 'действие завершится к определённому моменту в будущем.'),
      T(`will have + ${b || 'V3'} (третя форма) ${all}.`, `will have + ${b || 'V3'} (третья форма) ${all}.`), T('до якого терміну щось буде зроблено: by Friday, by the end of the year.', 'к какому сроку что-то будет сделано: by Friday, by the end of the year.'))];
    case 'FPC': return ['Future Perfect Continuous', L(T('скільки триватиме дія до певного моменту в майбутньому.', 'сколько будет длиться действие к определённому моменту в будущем.'),
      `will have been + ${b || 'V-ing'} ${all}.`, T('тривалість до моменту в майбутньому: for two hours by 6 pm.', 'длительность к моменту в будущем: for two hours by 6 pm.'))];
    case 'BE': { const v = BEN[b.toLowerCase()]; if (!v) return null; const past = /^(was|were)$/.test(v);
      if (d) return [(past ? 'Past Simple' : 'Present Simple') + T(': to be, заперечення', ': to be, отрицание'), L(T('заперечення з to be.', 'отрицание с to be.'),
        past ? T('wasn’t (was not), weren’t (were not): not стоїть після was / were.', 'wasn’t (was not), weren’t (were not): not стоит после was / were.')
          : T('am not, isn’t (is not), aren’t (are not): not стоїть після am / is / are.', 'am not, isn’t (is not), aren’t (are not): not стоит после am / is / are.'),
        past ? T('яким, де чи ким щось не було в минулому.', 'каким, где или кем что-то не было в прошлом.') : T('хто, який, де — і кажемо, що це не так.', 'кто, какой, где — и говорим, что это не так.'))];
      return past ? ['Past Simple: to be', L(T('to be в минулому: був, була, було, були.', 'to be в прошлом: был, была, было, были.'), 'I / he / she / it + was; you / we / they + were.',
          T('яким, де чи ким щось було в минулому: It was cold yesterday.', 'каким, где или кем что-то было в прошлом: It was cold yesterday.'))]
        : ['Present Simple: to be', L(T('дієслово to be: бути, перебувати, бути кимось.', 'глагол to be: быть, находиться, являться.'), 'I + am; he / she / it + is; you / we / they + are.',
          T('хто, який, де, скільки років — українською дієслово часто не потрібне: It is cold — Холодно.', 'кто, какой, где, сколько лет — по-русски глагол часто не нужен: It is cold — Холодно.'))]; }
    case 'THERE': return /^(was|were)$/.test(a)
      ? ['Past Simple: there was / were', L(T('щось було, знаходилося.', 'что-то было, находилось.'), T('There was + один предмет або незлічуване; There were + кілька.', 'There was + один предмет или неисчисляемое; There were + несколько.'),
        T('кажемо, що колись десь щось було: There was a cinema here.', 'говорим, что когда-то где-то что-то было: There was a cinema here.'))]
      : ['Present Simple: there is / are', L(T('щось є, знаходиться.', 'что-то есть, находится.'), T('There is + один предмет або незлічуване; There are + кілька.', 'There is + один предмет или неисчисляемое; There are + несколько.'),
        T('уперше кажемо, що десь щось є: There is a park near my house.', 'впервые говорим, что где-то что-то есть: There is a park near my house.'))];
    default: return null;
  }
}
// код → [заголовок, пояснение (строка или строки [метка, текст])]
function item(c, lang) {
  const tn = tense(c, lang); if (tn) return tn;
  const [k, a = '', b = '', d = '', e = ''] = c;
  const T = (uk, ru) => (lang === 'ru' ? ru : uk);
  const S = (x) => (x ? x + ' ' : '');
  switch (k) {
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
    case 'POSS': return [T('Присвійний відмінок', 'Притяжательный падеж'), T(`${a}${/s$/.test(a) ? '’' : '’s'} — «чий?»: ’s після того, кому належить.`, `${a}${/s$/.test(a) ? '’' : '’s'} — «чей?»: ’s после того, кому принадлежит.`)];
    case 'REL': return [T('Підрядне речення', 'Придаточное предложение'), T(`${a} — сполучне слово: ${{ who: 'про людей', which: 'про речі', that: 'про людей і речі', where: 'про місце', whose: 'чий', whom: 'кого (книжно)' }[a] || ''}.`,
      `${a} — союзное слово: ${{ who: 'о людях', which: 'о вещах', that: 'о людях и вещах', where: 'о месте', whose: 'чей', whom: 'кого (книжно)' }[a] || ''}.`)];
    case 'WH': return [T('Питальне слово', 'Вопросительное слово'), T(`${a.charAt(0).toUpperCase() + a.slice(1)} на початку питання, далі допоміжне дієслово (do / does / did, to be) і підмет.`, `${a.charAt(0).toUpperCase() + a.slice(1)} в начале вопроса, дальше вспомогательный глагол (do / does / did, to be) и подлежащее.`)];
    case 'ART': return [T('Артикль ', 'Артикль ') + a, a === 'the' ? T(`the ${b}: конкретний або вже відомий предмет.`, `the ${b}: конкретный или уже известный предмет.`)
      : a === 'an' ? T(`an ${b}: «один, якийсь»; an — перед голосним звуком.`, `an ${b}: «один, какой-то»; an — перед гласным звуком.`) : T(`a ${b}: «один, якийсь», згадуємо вперше; a — перед приголосним звуком.`, `a ${b}: «один, какой-то», упоминаем впервые; a — перед согласным звуком.`)];
    case 'QA': { const M = { 'a lot': U('багато', 'много'), 'a few': U('кілька (злічувані)', 'несколько (исчисляемые)'), 'a little': U('трохи (незлічувані)', 'немного (неисчисляемые)'), 'a bit': U('трохи', 'немного'), 'a couple': U('пара, кілька', 'пара, несколько') }[a];
      return M ? [a, T(`«${M.uk}» — сталий вираз; a тут не означає «один».`, `«${M.ru}» — устойчивое выражение; a здесь не значит «один».`)] : null; }
    case 'PLIRR': return [T('Особлива множина', 'Особое множественное число'), T(`${a} — множина від ${b}, без -s.`, `${a} — множественное число от ${b}, без -s.`)];
    case 'STAT': return [T('Дієслово стану', 'Глагол состояния'), T(`${a} — описує стан, а не дію, тому Present / Past Simple, а не Continuous (не I’m ${a.replace(/e$/, '')}ing).`, `${a} — описывает состояние, а не действие, поэтому Present / Past Simple, а не Continuous (не I’m ${a.replace(/e$/, '')}ing).`)];
    case 'FRAG': return [T('Коротка фраза', 'Короткая фраза'), T('Речення без дієслова — так кажуть у розмові, на табличках чи у відповідях.', 'Предложение без глагола — так говорят в разговоре, на табличках или в ответах.')];
    default: return null;
  }
}
// коды → [{ title, text }]: все правила предложения; маркер времени — к своему времени.
// Порядок (решение дизайнера, 05.12.2026): сначала время (заголовок начинается с названия времени), потом слово-подсказка, потом остальные правила.
const TENSE = /^(Present|Past|Future|Майбутнє|Будущее|Теперішній|Настоящее)/;
export function gramItems(code, lang, en = '') {
  const rank = (x) => (x.mk ? 1 : TENSE.test(x.title) ? 0 : 2);
  const q = quoteFrag(en);
  return gramList(code, lang).map((x, i) => [x, i]).sort((p, q) => rank(p[0]) - rank(q[0]) || p[1] - q[1])
    .map(([x]) => ({ title: x.title, text: x.text && q(x.text), lines: x.lines && x.lines.map(([l, t]) => [l, l ? t : q(t)]) }));
}
// Слово или словосочетание из примера в начале пояснения — в кавычках и через тире, без двоеточия (просьба дизайнера, 06.12.2026):
// «can + ask: умение…» → «can ask» — умение…; «Wash — глагол…» → «Wash» — глагол…; «the biggest: самый…» → «the biggest» — самый…
// Формулы, которых нет в примере (if + Present Simple, am / is / are + V3), не трогаем.
const nrm = (w) => w.toLowerCase().replace(/[’']/g, "'");
function quoteFrag(en) {
  const words = (en.replace(/[\[\]]/g, '').match(/[A-Za-zÀ-ÿ’'-]+/g) || []).map(nrm);
  const inEx = (w) => { const x = nrm(w); return words.some((y) => y === x || (x.length >= 3 && y.startsWith(x))); };
  return (t) => {
    const m = /^([^«:—]+?)(: | — )([\s\S]*)$/.exec(t);
    if (!m || /[А-Яа-яЁёІіЇїЄєҐґ()→/]/.test(m[1])) return t;
    const toks = m[1].split(/\s+/).filter((w) => w && w !== '+');
    if (!toks.length || !toks.every(inEx)) return t;
    return `«${toks.join(' ')}» — ${m[3]}`;
  };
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
    if (it) out.push(Array.isArray(it[1]) ? { title: it[0], lines: it[1] } : { title: it[0], text: it[1] });
  }
  return out;
}
const T = (lang, uk, ru) => (lang === 'ru' ? ru : uk);
