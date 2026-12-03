// Пояснение грамматики под примером слова (решение дизайнера, 03.12.2026).
// В words.tsv у примера — колонка gram / gram2 / gram3: коды через «;», поля кода через «:».
// Коды размечены автоматически (tools/gram/analyze.py, spaCy) и проверены выборочно; текст — здесь, на языке интерфейса.
// Пример: «PS3:She:goes;MK:habit:every day» → «Present Simple: She → goes — з he / she / it додаємо -s.» + «every day — звичка, тому Present Simple.»
const U = (uk, ru) => ({ uk, ru });
const MOD = {
  can: U('уміння або можливість', 'умение или возможность'),
  could: U('можливість, уміння в минулому або ввічливе прохання', 'возможность, умение в прошлом или вежливая просьба'),
  must: U('обов’язок: треба, мусиш', 'обязанность: надо, должен'),
  should: U('порада: варто', 'совет: стоит'),
  may: U('можливо або дозвіл', 'возможно или разрешение'),
  might: U('можливо, але не напевно', 'возможно, но не наверняка'),
  would: U('умовність або ввічливість: було б', 'условность или вежливость: было бы'),
  shall: U('пропозиція: давай…?', 'предложение: давай…?'),
};
const MODPERF = {
  should: U('варто було, але не зробили', 'стоило, но не сделали'),
  could: U('могло б статися, але не сталося', 'могло бы случиться, но не случилось'),
  must: U('напевно так було — висновок про минуле', 'наверняка так было — вывод о прошлом'),
  might: U('можливо, так було', 'возможно, так было'),
  may: U('можливо, так було', 'возможно, так было'),
  would: U('було б, якби…', 'было бы, если бы…'),
};
const BE_PRES = U('am з I, is з he / she / it, are з you / we / they', 'am с I, is с he / she / it, are с you / we / they');
const BE_PAST = U('was з I / he / she / it, were з you / we / they', 'was с I / he / she / it, were с you / we / they');
const MK = {
  habit: { tenses: ['PS', 'PS3', 'PS_DO', 'BE'], t: U('{m} — звичка, тому Present Simple', '{m} — привычка, поэтому Present Simple') },
  now: { tenses: ['PC'], t: U('{m} — відбувається зараз, тому Continuous', '{m} — происходит сейчас, поэтому Continuous') },
  past: { tenses: ['PAST', 'PAST_DO', 'PASTC', 'PASS_PAST', 'BE'], t: U('{m} — минулий час', '{m} — прошедшее время') },
  perf: { tenses: ['PP', 'PPC'], t: U('{m} — часто з Present Perfect', '{m} — часто с Present Perfect') },
};
const sfx = (w) => (/(ss|sh|ch|x|z|o)es$/i.test(w) ? '-es' : /[^aeiou]ies$/i.test(w) ? '-ies (y → ies)' : '-s');
const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
function line(c, lang) {
  const [k, a = '', b = '', d = '', e = ''] = c;
  const L = (x) => x[lang] || x.uk;
  const T = (uk, ru) => (lang === 'ru' ? ru : uk);
  switch (k) {
    case 'PS3': return /^has$/i.test(b) ? T(`Present Simple: ${a} → has — з he / she / it have стає has.`, `Present Simple: ${a} → has — с he / she / it have становится has.`)
      : T(`Present Simple: ${a} → ${b} — з he / she / it до дієслова додаємо ${sfx(b)}.`, `Present Simple: ${a} → ${b} — с he / she / it к глаголу добавляем ${sfx(b)}.`);
    case 'PS': return T(`Present Simple: ${a} ${b} — звичайна дія або факт; з I / you / we / they дієслово без -s.`, `Present Simple: ${a} ${b} — обычное действие или факт; с I / you / we / they глагол без -s.`);
    case 'PS_DO': return e === 'n' ? T(`Заперечення в Present Simple: ${b === 'does' ? 'doesn’t' : 'don’t'} + ${c[3]} — після do / does дієслово без -s.`, `Отрицание в Present Simple: ${b === 'does' ? 'doesn’t' : 'don’t'} + ${c[3]} — после do / does глагол без -s.`)
      : T(`Питання в Present Simple: ${cap(b)} + ${a || '…'} + ${c[3]}? — do з I / you / we / they, does з he / she / it.`, `Вопрос в Present Simple: ${cap(b)} + ${a || '…'} + ${c[3]}? — do с I / you / we / they, does с he / she / it.`);
    case 'PAST': return e === 'r' ? T(`Past Simple: ${c[3]} → ${b} — правильне дієслово, додаємо -ed.`, `Past Simple: ${c[3]} → ${b} — правильный глагол, добавляем -ed.`)
      : T(`Past Simple: ${c[3]} → ${b} — неправильне дієслово, друга форма.`, `Past Simple: ${c[3]} → ${b} — неправильный глагол, вторая форма.`);
    case 'PAST_DO': return d === 'q' ? T(`Питання в Past Simple: Did + ${a || '…'} + ${b}? — після did дієслово в першій формі.`, `Вопрос в Past Simple: Did + ${a || '…'} + ${b}? — после did глагол в первой форме.`)
      : T(`Заперечення в Past Simple: didn’t + ${b} — після did дієслово в першій формі.`, `Отрицание в Past Simple: didn’t + ${b} — после did глагол в первой форме.`);
    case 'BE': if (d) { const n = { am: 'am not', "'m": 'am not', is: 'isn’t', "'s": 'isn’t', are: 'aren’t', "'re": 'aren’t', was: 'wasn’t', were: 'weren’t' }[b]; if (n) return T(`to be із запереченням: ${a ? a + ' → ' : ''}${n} — not стоїть після am / is / are / was / were.`, `to be с отрицанием: ${a ? a + ' → ' : ''}${n} — not стоит после am / is / are / was / were.`); }
      return /^(was|were)$/.test(b) ? T(`to be в минулому: ${a ? a + ' → ' : ''}${b} — ${BE_PAST.uk}.`, `to be в прошлом: ${a ? a + ' → ' : ''}${b} — ${BE_PAST.ru}.`)
      : /^(am|is|are|'m|'s|'re)$/.test(b) ? T(`to be: ${a ? a + ' → ' : ''}${b.replace("'m", 'am').replace("'re", 'are').replace("'s", 'is')} — ${BE_PRES.uk}.`, `to be: ${a ? a + ' → ' : ''}${b.replace("'m", 'am').replace("'re", 'are').replace("'s", 'is')} — ${BE_PRES.ru}.`) : null;
    case 'THERE': return /^(was|were)$/.test(a) ? T(`There ${a} — «був / були»: ${a === 'was' ? 'was для одного' : 'were для кількох'}.`, `There ${a} — «был / были»: ${a === 'was' ? 'was для одного' : 'were для нескольких'}.`)
      : T(`There ${a} — так кажемо, що щось є: is для одного, are для кількох.`, `There ${a} — так говорим, что что-то есть: is для одного, are для нескольких.`);
    case 'PC': return T(`Present Continuous: am / is / are + ${b} — дія відбувається зараз.`, `Present Continuous: am / is / are + ${b} — действие происходит сейчас.`);
    case 'PASTC': return T(`Past Continuous: was / were + ${b} — дія тривала в певний момент у минулому.`, `Past Continuous: was / were + ${b} — действие длилось в определённый момент в прошлом.`);
    case 'PP': return T(`Present Perfect: have / has + ${b} (третя форма) — важливий результат зараз.`, `Present Perfect: have / has + ${b} (третья форма) — важен результат сейчас.`);
    case 'PPC': return T('Present Perfect Continuous: have / has been + -ing — дія триває досі або щойно скінчилася.', 'Present Perfect Continuous: have / has been + -ing — действие длится до сих пор или только что закончилось.');
    case 'PASTP': return T(`Past Perfect: had + ${b} — дія сталася раніше за іншу в минулому.`, `Past Perfect: had + ${b} — действие случилось раньше другого в прошлом.`);
    case 'PASTPC': return T('Past Perfect Continuous: had been + -ing — дія тривала до певного моменту в минулому.', 'Past Perfect Continuous: had been + -ing — действие длилось до определённого момента в прошлом.');
    case 'FUT': return d ? T(`Future Simple: won’t + ${b} — «не буде», обіцянка чи прогноз.`, `Future Simple: won’t + ${b} — «не будет», обещание или прогноз.`)
      : T(`Future Simple: will + ${b} — рішення, обіцянка чи прогноз на майбутнє.`, `Future Simple: will + ${b} — решение, обещание или прогноз на будущее.`);
    case 'FC': return T('Future Continuous: will be + -ing — дія триватиме в певний момент у майбутньому.', 'Future Continuous: will be + -ing — действие будет длиться в определённый момент в будущем.');
    case 'FP': return T('Future Perfect: will have + третя форма — дія завершиться до певного моменту.', 'Future Perfect: will have + третья форма — действие завершится к определённому моменту.');
    case 'FPC': return T('Future Perfect Continuous: will have been + -ing — скільки часу триватиме дія до певного моменту.', 'Future Perfect Continuous: will have been + -ing — сколько времени будет длиться действие к определённому моменту.');
    case 'GOING': return T(`be going to + ${b} — план або намір.`, `be going to + ${b} — план или намерение.`);
    case 'MOD': { if (a === 'would' && /^like$/i.test(b)) return T('would like — ввічливе «хочу»: I’d like a coffee.', 'would like — вежливое «хочу»: I’d like a coffee.');
      const m = MOD[a]; if (!m) return null; const ng = { can: 'can’t', could: 'couldn’t', must: 'mustn’t', should: 'shouldn’t', would: 'wouldn’t', may: 'may not', might: 'might not', shall: 'shall not' }[a]; return T(`${d ? ng : a} + ${b} — ${m.uk}; після ${a} дієслово без to.`, `${d ? ng : a} + ${b} — ${m.ru}; после ${a} глагол без to.`); }
    case 'MODPERF': { const m = MODPERF[a]; if (!m) return null; return T(`${a} have + третя форма — ${m.uk}.`, `${a} have + третья форма — ${m.ru}.`); }
    case 'PASS_PRES': case 'PASS_PAST': case 'PASS_PERF': case 'PASS_FUT': case 'PASS_MOD': case 'PASS': {
      const when = { PASS_PRES: T('am / is / are', 'am / is / are'), PASS_PAST: 'was / were', PASS_PERF: 'have / has been', PASS_FUT: 'will be', PASS_MOD: T('модальне + be', 'модальный + be'), PASS: 'be' }[k];
      return T(`Пасив: ${when} + ${a} (третя форма) — важлива дія, а не хто її зробив.`, `Пассив: ${when} + ${a} (третья форма) — важно действие, а не кто его совершил.`);
    }
    case 'IMP': return b ? T(`Наказовий спосіб: Don’t + ${a} — прохання чогось не робити.`, `Повелительное наклонение: Don’t + ${a} — просьба чего-то не делать.`)
      : T(`Наказовий спосіб: ${a} без підмета — прохання, порада чи інструкція.`, `Повелительное наклонение: ${a} без подлежащего — просьба, совет или инструкция.`);
    case 'HAVEGOT': return T('have / has got — «мати»; частіше в британській англійській.', 'have / has got — «иметь»; чаще в британском английском.');
    case 'LETS': return T('Let’s + дієслово — пропонуємо зробити щось разом.', 'Let’s + глагол — предлагаем сделать что-то вместе.');
    case 'C0': return T('Zero Conditional: if + Present Simple, Present Simple — так буває завжди.', 'Zero Conditional: if + Present Simple, Present Simple — так бывает всегда.');
    case 'C1': return T('First Conditional: if + Present Simple, will + дієслово — реальна умова в майбутньому.', 'First Conditional: if + Present Simple, will + глагол — реальное условие в будущем.');
    case 'C2': return T('Second Conditional: if + Past Simple, would + дієслово — уявна ситуація зараз.', 'Second Conditional: if + Past Simple, would + глагол — воображаемая ситуация сейчас.');
    case 'C3': return T('Third Conditional: if + had + третя форма, would have + третя форма — уявне минуле.', 'Third Conditional: if + had + третья форма, would have + третья форма — воображаемое прошлое.');
    case 'CMP': return T(`${a} than — порівнюємо двох: -er або more + than.`, `${a} than — сравниваем двоих: -er или more + than.`);
    case 'SUP': return T(`the ${a} — найвищий ступінь: the + -est або the most.`, `the ${a} — превосходная степень: the + -est или the most.`);
    case 'GER': return T(`${a} + ${b} — після ${a.toLowerCase()} дієслово з -ing.`, `${a} + ${b} — после ${a.toLowerCase()} глагол с -ing.`);
    case 'GERP': return T(`${a} + ${b} — після прийменника дієслово з -ing.`, `${a} + ${b} — после предлога глагол с -ing.`);
    case 'INF': return T(`${a} to ${b} — після ${a.toLowerCase()} дієслово з to.`, `${a} to ${b} — после ${a.toLowerCase()} глагол с to.`);
    case 'POSS': return T(`${a}’s — присвійна форма: чий?`, `${a}’s — притяжательная форма: чей?`);
    case 'REL': return T(`${a} — сполучне слово: ${{ who: 'про людей', which: 'про речі', that: 'про людей і речі', where: 'про місце', whose: 'чий', whom: 'кого (книжно)' }[a] || ''}.`,
      `${a} — союзное слово: ${{ who: 'о людях', which: 'о вещах', that: 'о людях и вещах', where: 'о месте', whose: 'чей', whom: 'кого (книжно)' }[a] || ''}.`);
    default: return null;
  }
}
// codes → строки пояснения (до трёх): время / условие, маркер (если подходит к времени), одна-две конструкции
export function gramLines(code, lang) {
  if (!code) return [];
  const cs = code.split(';').map((x) => x.split(':'));
  const head = cs.find((c) => !['MK', 'CMP', 'SUP', 'GER', 'GERP', 'INF', 'POSS', 'REL'].includes(c[0]));
  const out = [];
  const first = head && line(head, lang);
  if (first) out.push(first);
  const mk = cs.find((c) => c[0] === 'MK');
  if (mk && head && MK[mk[1]] && MK[mk[1]].tenses.includes(head[0]) && !(mk[1] === 'past' && head[0] === 'BE' && !/^(was|were)$/.test(head[2]))) {
    const t = MK[mk[1]].t; out.push(cap((lang === 'ru' ? t.ru : t.uk).replace('{m}', mk[2])) + '.');
  }
  for (const c of cs) {
    if (out.length >= 3) break;
    if (['CMP', 'SUP', 'GER', 'GERP', 'INF', 'POSS', 'REL'].includes(c[0])) { const l = line(c, lang); if (l) out.push(l); }
  }
  return out;
}
