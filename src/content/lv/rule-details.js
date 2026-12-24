// Подробные правила латышского (21.12.2026): времена (Tagadne · Pagātne · Nākotne, простые и сложные) и наклонения.
// Формат — как у английского (src/content/en/rule-details.js): tr, uses, forms (tag, title, scheme, rules, ex), markers.
// Схемы — на примере глагола: lasīt (простые времена), ēst (сложные), окончания — {…} фиолетовым.
// Переводы без рода: примеры с причастиями (-is / -usi) — во множественном числе (mēs, viņi) или про предметы.
// Ответы на вопрос — строки «Jā,» / «Nē,» (голубым, как Yes / No).
const u = (uk, ru, en) => ({ uk, ru, en });

const S3 = '@Viņš\nViņa\nViņi\nViņas';   // 3-е лицо: одна форма для единственного и множественного числа
const ALL = '@Es\nTu\nViņš\nViņa\nMēs\nJūs\nViņi';
const DAT = '@Man\nTev\nViņam\nMums\nJums';

// таблица «быть + причастие» для сложных времён: aux — формы būt по лицам
const perfect = (aux) => [
  { t: ['@Es', aux[0], 'ēd{is} / ēd{usi}'] },
  { t: ['@Tu', aux[1], 'ēd{is} / ēd{usi}'] },
  { t: ['@Viņš\nViņa', aux[2], 'ēd{is} / ēd{usi}'] },
  { t: ['@Mēs', aux[3], 'ēd{uši} / ēd{ušas}'] },
  { t: ['@Jūs', aux[4], 'ēd{uši} / ēd{ušas}'] },
  { t: ['@Viņi\nViņas', aux[2], 'ēd{uši} / ēd{ušas}'] },
];
const perfectNeg = (aux) => [
  { t: ['@Es', aux[0], 'ēdis / ēdusi'] }, { t: ['@Tu', aux[1], 'ēdis / ēdusi'] }, { t: ['@Viņš\nViņa', aux[2], 'ēdis / ēdusi'] },
  { t: ['@Mēs', aux[3], 'ēduši / ēdušas'] }, { t: ['@Jūs', aux[4], 'ēduši / ēdušas'] }, { t: ['@Viņi\nViņas', aux[2], 'ēduši / ēdušas'] },
];
const PART = [
  u('Причастя узгоджується з підметом: він — {-is}, вона — {-usi}, вони — {-uši}, вони (ж.) — {-ušas}.', 'Причастие согласуется с подлежащим: он — {-is}, она — {-usi}, они — {-uši}, они (ж.) — {-ušas}.', 'The participle agrees with the subject: he takes {-is}, she takes {-usi}, they take {-uši}, they (women only) take {-ušas}.'),
  u('Причастя — від основи минулого часу: lasīju → lasīj{is}, gāju → gāj{is}, ēdu → ēd{is}.', 'Причастие — от основы прошедшего времени: lasīju → lasīj{is}, gāju → gāj{is}, ēdu → ēd{is}.', 'The participle comes from the past stem: lasīju → lasīj{is}, gāju → gāj{is}, ēdu → ēd{is}.'),
];

export default {
  // ——— Tagadne ———
  'Tagadne': {
    tr: u('Теперішній час', 'Настоящее время', 'Present tense'),
    uses: [
      [u('Те, що відбувається зараз', 'То, что происходит сейчас', 'What is happening now'), 'Es tagad lasu grāmatu.', u('Я зараз читаю книгу.', 'Я сейчас читаю книгу.', 'I’m reading a book now.')],
      [u('Звички й регулярні дії', 'Привычки и регулярные действия', 'Habits and regular actions'), 'Mēs katru rītu dzeram kafiju.', u('Ми щоранку п’ємо каву.', 'Мы каждое утро пьём кофе.', 'We drink coffee every morning.')],
      [u('Факти', 'Факты', 'Facts'), 'Ūdens vārās simt grādos.', u('Вода кипить при ста градусах.', 'Вода кипит при ста градусах.', 'Water boils at a hundred degrees.')],
      [u('Найближче майбутнє за планом', 'Ближайшее будущее по плану', 'Near future, as planned'), 'Rīt mēs braucam uz Liepāju.', u('Завтра ми їдемо до Лієпаї.', 'Завтра мы едем в Лиепаю.', 'Tomorrow we are going to Liepāja.')],
      [u('Триває досі (з jau, kopš)', 'Длится до сих пор (с jau, kopš)', 'Still going on (with jau, kopš)'), 'Mēs šeit dzīvojam jau piecus gadus.', u('Ми живемо тут уже п’ять років.', 'Мы живём здесь уже пять лет.', 'We have lived here for five years already.'),
        u('В англійській тут був би Present Perfect, у латиській — теперішній час.', 'В английском здесь был бы Present Perfect, в латышском — настоящее время.', 'In English this would be the Present Perfect, in Latvian it’s the present tense.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Закінчення залежить від особи. Дієслова на кшталт lasīt: es las{u}, tu las{i}, viņš las{a}, mēs las{ām}, jūs las{āt}.', 'Окончание зависит от лица. Глаголы вроде lasīt: es las{u}, tu las{i}, viņš las{a}, mēs las{ām}, jūs las{āt}.', 'The ending depends on the person. Verbs like lasīt: es las{u}, tu las{i}, viņš las{a}, mēs las{ām}, jūs las{āt}.'),
          u('Дієслова на -āt, -ot (strādāt, dzīvot): es strādāj{u}, tu strādā, mēs strādāj{am}, jūs strādāj{at}.', 'Глаголы на -āt, -ot (strādāt, dzīvot): es strādāj{u}, tu strādā, mēs strādāj{am}, jūs strādāj{at}.', 'Verbs in -āt, -ot (strādāt, dzīvot): es strādāj{u}, tu strādā, mēs strādāj{am}, jūs strādāj{at}.'),
          u('Для viņš, viņa, viņi, viņas — одна форма: viņi las{a}.', 'Для viņš, viņa, viņi, viņas — одна форма: viņi las{a}.', 'There is one form for viņš, viņa, viņi, viņas: viņi las{a}.'),
          u('Займенник часто пропускають: Lasu grāmatu. — Читаю книгу.', 'Местоимение часто опускают: Lasu grāmatu. — Читаю книгу.', 'The pronoun is often left out: Lasu grāmatu. — I’m reading a book.')],
        scheme: [{ t: ['@Es', 'las{u}'] }, { t: ['@Tu', 'las{i}'] }, { t: [S3, 'las{a}'] }, { t: ['@Mēs', 'las{ām}'] }, { t: ['@Jūs', 'las{āt}'] }],
        ex: [
          ['Es las{u} grāmatu.', u('Я читаю книгу.', 'Я читаю книгу.', 'I’m reading a book.')],
          ['Mēs dzīvoj{am} Rīgā.', u('Ми живемо в Ризі.', 'Мы живём в Риге.', 'We live in Riga.')],
          ['Viņi run{ā} latviski.', u('Вони розмовляють латиською.', 'Они говорят по-латышски.', 'They speak Latvian.')],
          ['Strādāj{u} no mājām.', u('Працюю з дому.', 'Работаю из дома.', 'I work from home.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} пишемо разом із дієсловом: es {ne}lasu, viņi {ne}strādā.', '{ne} пишем слитно с глаголом: es {ne}lasu, viņi {ne}strādā.', 'We write {ne} together with the verb: es {ne}lasu, viņi {ne}strādā.'),
          u('Подвійне заперечення — норма: Es {nekad} {ne}lasu avīzes.', 'Двойное отрицание — норма: Es {nekad} {ne}lasu avīzes.', 'A double negative is normal: Es {nekad} {ne}lasu avīzes.')],
        scheme: [{ t: ['@Es', '{ne}lasu'] }, { t: ['@Tu', '{ne}lasi'] }, { t: [S3, '{ne}lasa'] }, { t: ['@Mēs', '{ne}lasām'] }, { t: ['@Jūs', '{ne}lasāt'] }],
        ex: [
          ['Es {ne}lasu avīzes.', u('Я не читаю газет.', 'Я не читаю газеты.', 'I don’t read newspapers.')],
          ['Mēs {ne}strādājam svētdienās.', u('Ми не працюємо в неділю.', 'Мы не работаем по воскресеньям.', 'We don’t work on Sundays.')],
          ['Viņš {ne}runā krieviski.', u('Він не розмовляє російською.', 'Он не говорит по-русски.', 'He doesn’t speak Russian.')],
          ['Mēs {nekad} {ne}ēdam gaļu.', u('Ми ніколи не їмо м’яса.', 'Мы никогда не едим мясо.', 'We never eat meat.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}; порядок слів і форма дієслова не змінюються.', 'Вопрос начинаем с {Vai}; порядок слов и форма глагола не меняются.', 'A question starts with {Vai}; the word order and the form of the verb don’t change.'),
          u('Коротка відповідь — дієсловом: Jā, {lasu}. Nē, {nelasu}.', 'Краткий ответ — глаголом: Jā, {lasu}. Nē, {nelasu}.', 'The short answer uses the verb: Jā, {lasu}. Nē, {nelasu}.')],
        scheme: [{ t: ['Vai', '@Tu', 'lasi'], tail: '… ?' }, { t: ['Jā,', 'lasu'] }, { t: ['Nē,', '{ne}lasu'] }],
        ex: [
          ['{Vai} tu lasi latviski?', u('Ти читаєш латиською?', 'Ты читаешь по-латышски?', 'Do you read Latvian?'), { ans: [['— Jā, {lasu}.', u('Так, читаю.', 'Да, читаю.', 'Yes, I do.')], ['— Nē, {nelasu}.', u('Ні, не читаю.', 'Нет, не читаю.', 'No, I don’t.')]] }],
          ['{Vai} jūs dzīvojat Rīgā?', u('Ви живете в Ризі?', 'Вы живёте в Риге?', 'Do you live in Riga?'), { ans: [['— Jā, {dzīvojam}.', u('Так, живемо.', 'Да, живём.', 'Yes, we do.')], ['— Nē, {nedzīvojam}.', u('Ні, не живемо.', 'Нет, не живём.', 'No, we don’t.')]] }],
        ] },
      { tag: 'wh', title: u('Спеціальні питання', 'Специальные вопросы', 'Question words'),
        rules: [u('Питальне слово — на початку: {kas}, {ko}, {kur}, {kad}, {kāpēc}, {kā}.', 'Вопросительное слово — в начале: {kas}, {ko}, {kur}, {kad}, {kāpēc}, {kā}.', 'The question word comes first: {kas}, {ko}, {kur}, {kad}, {kāpēc}, {kā}.'),
          u('Vai тут не потрібне: Ko tu lasi?', 'Vai здесь не нужно: Ko tu lasi?', 'You don’t need vai here: Ko tu lasi?'),
          u('Відповідаємо не jā / nē, а по суті — коротко або повним реченням.', 'Отвечаем не jā / nē, а по сути — коротко или полным предложением.', 'We don’t answer jā / nē, we give the information, briefly or in a full sentence.')],
        scheme: [{ t: ['Ko', '@Tu', 'lasi'], tail: '?' }, { t: ['@Es', 'lasu'], tail: '…' }],
        ex: [
          ['{Ko} tu lasi?', u('Що ти читаєш?', 'Что ты читаешь?', 'What are you reading?'), { ans: [['— Es {lasu} grāmatu.', u('Я читаю книгу.', 'Я читаю книгу.', 'I’m reading a book.'), '— Grāmatu.']] }],
          ['{Kur} jūs strādājat?', u('Де ви працюєте?', 'Где вы работаете?', 'Where do you work?'), { ans: [['— Mēs {strādājam} skolā.', u('Ми працюємо в школі.', 'Мы работаем в школе.', 'We work at a school.')]] }],
        ] },
      { tag: 'be', title: u('Дієслово būt', 'Глагол būt', 'The verb būt'),
        rules: [u('es {esmu}, tu {esi}, viņš / viņa / viņi {ir}, mēs {esam}, jūs {esat}.', 'es {esmu}, tu {esi}, viņš / viņa / viņi {ir}, mēs {esam}, jūs {esat}.', 'es {esmu}, tu {esi}, viņš / viņa / viņi {ir}, mēs {esam}, jūs {esat}.'),
          u('Заперечення: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.', 'Отрицание: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.', 'Negative: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.'),
          u('Būt не пропускаємо, на відміну від української: Viņi {ir} studenti.', 'Būt не пропускаем, в отличие от русского: Viņi {ir} studenti.', 'Just like in English, we don’t leave out the verb: Viņi {ir} studenti.')],
        scheme: [{ t: ['@Es', 'esmu'] }, { t: ['@Tu', 'esi'] }, { t: [S3, 'ir'] }, { t: ['@Mēs', 'esam'] }, { t: ['@Jūs', 'esat'] }],
        ex: [
          ['Es {esmu} mājās.', u('Я вдома.', 'Я дома.', 'I’m at home.')],
          ['Viņi {ir} studenti.', u('Вони студенти.', 'Они студенты.', 'They are students.')],
          ['Šodien {nav} auksti.', u('Сьогодні не холодно.', 'Сегодня не холодно.', 'It’s not cold today.')],
        ] },
    ],
    markers: [
      ['tagad', u('зараз', 'сейчас', 'now')],
      ['šodien', u('сьогодні', 'сегодня', 'today')],
      ['katru dienu', u('щодня', 'каждый день', 'every day')],
      ['parasti', u('зазвичай', 'обычно', 'usually')],
      ['bieži', u('часто', 'часто', 'often')],
      ['dažreiz', u('інколи', 'иногда', 'sometimes')],
      ['vienmēr', u('завжди', 'всегда', 'always')],
      ['nekad', u('ніколи', 'никогда', 'never')],
      ['jau', u('вже', 'уже', 'already')],
      ['kopš', u('відколи, з (якогось часу)', 'с тех пор как, с', 'since')],
    ],
  },

  // ——— Pagātne ———
  'Pagātne': {
    tr: u('Минулий час', 'Прошедшее время', 'Past tense'),
    uses: [
      [u('Завершена дія в минулому', 'Завершённое действие в прошлом', 'A completed action in the past'), 'Vakar mēs skatījāmies filmu.', u('Учора ми дивилися фільм.', 'Вчера мы смотрели фильм.', 'Yesterday we watched a film.')],
      [u('Дії одна за одною', 'Действия одно за другим', 'Actions one after another'), 'Viņš atnāca, apsēdās un sāka runāt.', u('Він прийшов, сів і почав говорити.', 'Он пришёл, сел и начал говорить.', 'He came, sat down and began to speak.')],
      [u('Тривала чи повторювана дія в минулому', 'Длительное или повторявшееся действие в прошлом', 'A long or repeated action in the past'), 'Bērnībā mēs bieži braucām uz jūru.', u('У дитинстві ми часто їздили на море.', 'В детстве мы часто ездили на море.', 'As children we often went to the sea.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Закінчення: es {-u}, tu {-i}, viņš / viņi {-a}, mēs {-ām}, jūs {-āt}. У багатьох дієслів перед ними -j-: lasīj{u}, strādāj{u}.', 'Окончания: es {-u}, tu {-i}, viņš / viņi {-a}, mēs {-ām}, jūs {-āt}. У многих глаголов перед ними -j-: lasīj{u}, strādāj{u}.', 'Endings: es {-u}, tu {-i}, viņš / viņi {-a}, mēs {-ām}, jūs {-āt}. Many verbs have -j- before them: lasīj{u}, strādāj{u}.'),
          u('Деякі дієслова змінюють основу: iet → {gāju}, nākt → {nācu}, būt → {biju}, ēst → {ēdu}.', 'Некоторые глаголы меняют основу: iet → {gāju}, nākt → {nācu}, būt → {biju}, ēst → {ēdu}.', 'Some verbs change their stem: iet → {gāju}, nākt → {nācu}, būt → {biju}, ēst → {ēdu}.'),
          u('Для viņš, viņa, viņi, viņas — одна форма: viņi lasīj{a}.', 'Для viņš, viņa, viņi, viņas — одна форма: viņi lasīj{a}.', 'There is one form for viņš, viņa, viņi, viņas: viņi lasīj{a}.')],
        scheme: [{ t: ['@Es', 'lasīj{u}'] }, { t: ['@Tu', 'lasīj{i}'] }, { t: [S3, 'lasīj{a}'] }, { t: ['@Mēs', 'lasīj{ām}'] }, { t: ['@Jūs', 'lasīj{āt}'] }],
        ex: [
          ['Mēs lasīj{ām} visu vakaru.', u('Ми читали весь вечір.', 'Мы читали весь вечер.', 'We read all evening.')],
          ['Viņi {gāja} uz kino.', u('Вони ходили в кіно.', 'Они ходили в кино.', 'They went to the movies.')],
          ['Bērnībā mēs dzīvoj{ām} pie jūras.', u('У дитинстві ми жили біля моря.', 'В детстве мы жили у моря.', 'As children we lived by the sea.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} пишемо разом із дієсловом: es {ne}lasīju, viņi {ne}gāja.', '{ne} пишем слитно с глаголом: es {ne}lasīju, viņi {ne}gāja.', 'We write {ne} together with the verb: es {ne}lasīju, viņi {ne}gāja.')],
        scheme: [{ t: ['@Es', '{ne}lasīju'] }, { t: ['@Tu', '{ne}lasīji'] }, { t: [S3, '{ne}lasīja'] }, { t: ['@Mēs', '{ne}lasījām'] }, { t: ['@Jūs', '{ne}lasījāt'] }],
        ex: [
          ['Mēs {ne}redzējām filmu.', u('Ми не бачили фільм.', 'Мы не видели фильм.', 'We didn’t see the film.')],
          ['Viņa vakar {ne}strādāja.', u('Вона вчора не працювала.', 'Она вчера не работала.', 'She didn’t work yesterday.')],
          ['Viņi {ne}zvanīja.', u('Вони не дзвонили.', 'Они не звонили.', 'They didn’t call.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai tu lasīji?', 'Вопрос начинаем с {Vai}: Vai tu lasīji?', 'A question starts with {Vai}: Vai tu lasīji?'),
          u('Коротка відповідь — дієсловом: Jā, {lasīju}. Nē, {nelasīju}.', 'Краткий ответ — глаголом: Jā, {lasīju}. Nē, {nelasīju}.', 'The short answer uses the verb: Jā, {lasīju}. Nē, {nelasīju}.')],
        scheme: [{ t: ['Vai', '@Tu', 'lasīji'], tail: '… ?' }, { t: ['Jā,', 'lasīju'] }, { t: ['Nē,', '{ne}lasīju'] }],
        ex: [
          ['{Vai} jūs bijāt Liepājā?', u('Ви були в Лієпаї?', 'Вы были в Лиепае?', 'Were you in Liepāja?'), { ans: [['— Jā, {bijām}.', u('Так, були.', 'Да, были.', 'Yes, we were.')], ['— Nē, {nebijām}.', u('Ні, не були.', 'Нет, не были.', 'No, we weren’t.')]] }],
          ['{Vai} viņa zvanīja?', u('Вона дзвонила?', 'Она звонила?', 'Did she call?'), { ans: [['— Jā, {zvanīja}.', u('Так, дзвонила.', 'Да, звонила.', 'Yes, she did.')], ['— Nē, {nezvanīja}.', u('Ні, не дзвонила.', 'Нет, не звонила.', 'No, she didn’t.')]] }],
        ] },
      { tag: 'be', title: u('Дієслово būt', 'Глагол būt', 'The verb būt'),
        rules: [u('es {biju}, tu {biji}, viņš / viņa / viņi {bija}, mēs {bijām}, jūs {bijāt}.', 'es {biju}, tu {biji}, viņš / viņa / viņi {bija}, mēs {bijām}, jūs {bijāt}.', 'es {biju}, tu {biji}, viņš / viņa / viņi {bija}, mēs {bijām}, jūs {bijāt}.'),
          u('Заперечення: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.', 'Отрицание: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.', 'Negative: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.')],
        scheme: [{ t: ['@Es', 'biju'] }, { t: ['@Tu', 'biji'] }, { t: [S3, 'bija'] }, { t: ['@Mēs', 'bijām'] }, { t: ['@Jūs', 'bijāt'] }],
        ex: [
          ['Vakar mēs {bijām} mājās.', u('Учора ми були вдома.', 'Вчера мы были дома.', 'Yesterday we were at home.')],
          ['Laiks {bija} jauks.', u('Погода була гарна.', 'Погода была хорошая.', 'The weather was nice.')],
          ['Viņi {nebija} darbā.', u('Їх не було на роботі.', 'Их не было на работе.', 'They weren’t at work.')],
        ] },
    ],
    markers: [
      ['vakar', u('учора', 'вчера', 'yesterday')],
      ['aizvakar', u('позавчора', 'позавчера', 'the day before yesterday')],
      ['pagājušajā nedēļā', u('минулого тижня', 'на прошлой неделе', 'last week')],
      ['pagājušajā gadā', u('минулого року', 'в прошлом году', 'last year')],
      ['pirms gada', u('рік тому', 'год назад', 'a year ago')],
      ['toreiz', u('тоді', 'тогда', 'then, back then')],
      ['bērnībā', u('у дитинстві', 'в детстве', 'in childhood')],
    ],
  },

  // ——— Nākotne ———
  'Nākotne': {
    tr: u('Майбутній час', 'Будущее время', 'Future tense'),
    uses: [
      [u('Дія в майбутньому', 'Действие в будущем', 'An action in the future'), 'Rīt būs silts.', u('Завтра буде тепло.', 'Завтра будет тепло.', 'It will be warm tomorrow.')],
      [u('Обіцянка, рішення', 'Обещание, решение', 'A promise, a decision'), 'Es tev piezvanīšu vakarā.', u('Я подзвоню тобі ввечері.', 'Я позвоню тебе вечером.', 'I’ll call you in the evening.')],
      [u('Припущення', 'Предположение', 'A guess'), 'Viņi droši vien kavēsies.', u('Вони, мабуть, запізняться.', 'Они, наверное, опоздают.', 'They will probably be late.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('До основи інфінітива (без -t) додаємо: es {-šu}, tu {-si}, viņš / viņi {-s}, mēs {-sim}, jūs {-siet}: lasī{šu}, lasī{s}.', 'К основе инфинитива (без -t) добавляем: es {-šu}, tu {-si}, viņš / viņi {-s}, mēs {-sim}, jūs {-siet}: lasī{šu}, lasī{s}.', 'To the infinitive stem (without -t) we add: es {-šu}, tu {-si}, viņš / viņi {-s}, mēs {-sim}, jūs {-siet}: lasī{šu}, lasī{s}.'),
          u('Деякі дієслова: iet → {iešu}, ēst → {ēdīšu}, būt → {būšu}.', 'Некоторые глаголы: iet → {iešu}, ēst → {ēdīšu}, būt → {būšu}.', 'Some special verbs: iet → {iešu}, ēst → {ēdīšu}, būt → {būšu}.'),
          u('Для viņš і viņi — одна форма: viņi lasī{s}.', 'Для viņš и viņi — одна форма: viņi lasī{s}.', 'There is one form for viņš and viņi: viņi lasī{s}.')],
        scheme: [{ t: ['@Es', 'lasī{šu}'] }, { t: ['@Tu', 'lasī{si}'] }, { t: [S3, 'lasī{s}'] }, { t: ['@Mēs', 'lasī{sim}'] }, { t: ['@Jūs', 'lasī{siet}'] }],
        ex: [
          ['Rīt mēs brauk{sim} uz jūru.', u('Завтра ми поїдемо на море.', 'Завтра мы поедем на море.', 'Tomorrow we will go to the sea.')],
          ['Es tev piezvanī{šu} vakarā.', u('Я подзвоню тобі ввечері.', 'Я позвоню тебе вечером.', 'I’ll call you in the evening.')],
          ['Viņi atnāk{s} vēlāk.', u('Вони прийдуть пізніше.', 'Они придут позже.', 'They will come later.')],
          ['Rīt es {iešu} pie ārsta.', u('Завтра я піду до лікаря.', 'Завтра я пойду к врачу.', 'Tomorrow I’ll go to the doctor.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} пишемо разом із дієсловом: es {ne}lasīšu, rīt {ne}līs.', '{ne} пишем слитно с глаголом: es {ne}lasīšu, rīt {ne}līs.', 'We write {ne} together with the verb: es {ne}lasīšu, rīt {ne}līs.')],
        scheme: [{ t: ['@Es', '{ne}lasīšu'] }, { t: ['@Tu', '{ne}lasīsi'] }, { t: [S3, '{ne}lasīs'] }, { t: ['@Mēs', '{ne}lasīsim'] }, { t: ['@Jūs', '{ne}lasīsiet'] }],
        ex: [
          ['Es {ne}aizmirsīšu.', u('Я не забуду.', 'Я не забуду.', 'I won’t forget.')],
          ['Rīt {ne}līs.', u('Завтра не буде дощу.', 'Завтра не будет дождя.', 'It won’t rain tomorrow.')],
          ['Mēs {ne}gaidīsim.', u('Ми не чекатимемо.', 'Мы не будем ждать.', 'We won’t wait.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai tu nāksi?', 'Вопрос начинаем с {Vai}: Vai tu nāksi?', 'A question starts with {Vai}: Vai tu nāksi?'),
          u('Коротка відповідь — дієсловом: Jā, {nākšu}. Nē, {nenākšu}.', 'Краткий ответ — глаголом: Jā, {nākšu}. Nē, {nenākšu}.', 'The short answer uses the verb: Jā, {nākšu}. Nē, {nenākšu}.')],
        scheme: [{ t: ['Vai', '@Tu', 'lasīsi'], tail: '… ?' }, { t: ['Jā,', 'lasīšu'] }, { t: ['Nē,', '{ne}lasīšu'] }],
        ex: [
          ['{Vai} tu nāksi rīt?', u('Ти прийдеш завтра?', 'Ты придёшь завтра?', 'Will you come tomorrow?'), { ans: [['— Jā, {nākšu}.', u('Так, прийду.', 'Да, приду.', 'Yes, I will.')], ['— Nē, {nenākšu}.', u('Ні, не прийду.', 'Нет, не приду.', 'No, I won’t.')]] }],
          ['{Vai} jūs brauksiet ar vilcienu?', u('Ви поїдете потягом?', 'Вы поедете на поезде?', 'Will you go by train?'), { ans: [['— Jā, {brauksim}.', u('Так, поїдемо.', 'Да, поедем.', 'Yes, we will.')], ['— Nē, {nebrauksim}.', u('Ні, не поїдемо.', 'Нет, не поедем.', 'No, we won’t.')]] }],
        ] },
      { tag: 'be', title: u('Дієслово būt', 'Глагол būt', 'The verb būt'),
        rules: [u('es {būšu}, tu {būsi}, viņš / viņa / viņi {būs}, mēs {būsim}, jūs {būsiet}.', 'es {būšu}, tu {būsi}, viņš / viņa / viņi {būs}, mēs {būsim}, jūs {būsiet}.', 'es {būšu}, tu {būsi}, viņš / viņa / viņi {būs}, mēs {būsim}, jūs {būsiet}.'),
          u('Заперечення: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.', 'Отрицание: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.', 'Negative: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.')],
        scheme: [{ t: ['@Es', 'būšu'] }, { t: ['@Tu', 'būsi'] }, { t: [S3, 'būs'] }, { t: ['@Mēs', 'būsim'] }, { t: ['@Jūs', 'būsiet'] }],
        ex: [
          ['Rīt {būs} silts.', u('Завтра буде тепло.', 'Завтра будет тепло.', 'It will be warm tomorrow.')],
          ['Mēs {būsim} mājās.', u('Ми будемо вдома.', 'Мы будем дома.', 'We will be at home.')],
          ['Viņš {nebūs} darbā.', u('Його не буде на роботі.', 'Его не будет на работе.', 'He won’t be at work.')],
        ] },
    ],
    markers: [
      ['rīt', u('завтра', 'завтра', 'tomorrow')],
      ['parīt', u('післязавтра', 'послезавтра', 'the day after tomorrow')],
      ['nākamnedēļ', u('наступного тижня', 'на следующей неделе', 'next week')],
      ['nākamgad', u('наступного року', 'в следующем году', 'next year')],
      ['drīz', u('скоро', 'скоро', 'soon')],
      ['pēc stundas', u('за годину', 'через час', 'in an hour')],
      ['vēlāk', u('пізніше', 'позже', 'later')],
    ],
  },

  // ——— Saliktā tagadne ———
  'Saliktā tagadne': {
    tr: u('Складений теперішній (перфект)', 'Сложное настоящее (перфект)', 'Present perfect'),
    uses: [
      [u('Результат важливий зараз', 'Результат важен сейчас', 'The result matters now'), 'Mēs jau esam paēduši.', u('Ми вже поїли.', 'Мы уже поели.', 'We have already eaten.')],
      [u('Досвід за життя', 'Опыт за жизнь', 'Life experience'), 'Viņi nekad nav bijuši Parīzē.', u('Вони ніколи не були в Парижі.', 'Они никогда не были в Париже.', 'They have never been to Paris.')],
      [u('Щойно завершена дія', 'Только что завершённое действие', 'An action that has just been completed'), 'Vilciens ir tikko atbraucis.', u('Потяг щойно прибув.', 'Поезд только что прибыл.', 'The train has just arrived.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Būt у теперішньому часі + причастя на {-is}: es esmu ēd{is}.', 'Būt в настоящем времени + причастие на {-is}: es esmu ēd{is}.', 'Būt in the present tense + participle in {-is}: es esmu ēd{is}.'), ...PART],
        scheme: perfect(['esmu', 'esi', 'ir', 'esam', 'esat']),
        ex: [
          ['Mēs jau {esam} paēduši.', u('Ми вже поїли.', 'Мы уже поели.', 'We have already eaten.')],
          ['Vilciens {ir} atbraucis.', u('Потяг прибув.', 'Поезд прибыл.', 'The train has arrived.')],
          ['Viņi {ir} nopirkuši māju.', u('Вони купили будинок.', 'Они купили дом.', 'They have bought a house.')],
          ['Viņa jau {ir} aizgājusi.', u('Вона вже пішла.', 'Она уже ушла.', 'She has already left.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} додаємо до būt: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.', '{ne} добавляем к būt: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.', 'We add {ne} to būt: {neesmu}, {neesi}, {nav}, {neesam}, {neesat}.'),
          u('Причастя не змінюється: Mēs vēl {neesam} ēduši.', 'Причастие не меняется: Mēs vēl {neesam} ēduši.', 'The participle doesn’t change: Mēs vēl {neesam} ēduši.')],
        scheme: perfectNeg(['{ne}esmu', '{ne}esi', '{nav}', '{ne}esam', '{ne}esat']),
        ex: [
          ['Mēs vēl {neesam} ēduši.', u('Ми ще не їли.', 'Мы ещё не ели.', 'We haven’t eaten yet.')],
          ['Viņi nekad {nav} bijuši Parīzē.', u('Вони ніколи не були в Парижі.', 'Они никогда не были в Париже.', 'They have never been to Paris.')],
          ['Vēstule vēl {nav} pienākusi.', u('Лист ще не прийшов.', 'Письмо ещё не пришло.', 'The letter hasn’t come yet.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai jūs esat ēduši?', 'Вопрос начинаем с {Vai}: Vai jūs esat ēduši?', 'A question starts with {Vai}: Vai jūs esat ēduši?'),
          u('Коротка відповідь — формою būt: Jā, {esam}. Nē, {neesam}.', 'Краткий ответ — формой būt: Jā, {esam}. Nē, {neesam}.', 'The short answer uses the form of būt: Jā, {esam}. Nē, {neesam}.')],
        scheme: [{ t: ['Vai', '@Jūs', 'esat', 'ēduši'], tail: '?' }, { t: ['Jā,', 'esam'] }, { t: ['Nē,', '{ne}esam'] }],
        ex: [
          ['{Vai} jūs esat bijuši Rīgā?', u('Ви бували в Ризі?', 'Вы бывали в Риге?', 'Have you been to Riga?'), { ans: [['— Jā, {esam}.', u('Так, бували.', 'Да, бывали.', 'Yes, we have.')], ['— Nē, {neesam}.', u('Ні, не бували.', 'Нет, не бывали.', 'No, we haven’t.')]] }],
          ['{Vai} vilciens ir atbraucis?', u('Потяг уже прибув?', 'Поезд уже прибыл?', 'Has the train arrived yet?'), { ans: [['— Jā, {ir}.', u('Так, прибув.', 'Да, прибыл.', 'Yes, it has.')], ['— Nē, {nav}.', u('Ні, ще ні.', 'Нет, ещё нет.', 'No, not yet.')]] }],
        ] },
    ],
    markers: [
      ['jau', u('вже', 'уже', 'already')],
      ['vēl ne', u('ще ні', 'ещё нет', 'not yet')],
      ['tikko', u('щойно', 'только что', 'just')],
      ['nekad', u('ніколи', 'никогда', 'never')],
      ['kādreiz', u('колись', 'когда-нибудь', 'ever, at some time')],
      ['līdz šim', u('досі', 'до сих пор', 'so far, until now')],
      ['šogad', u('цього року', 'в этом году', 'this year')],
    ],
  },

  // ——— Saliktā pagātne ———
  'Saliktā pagātne': {
    tr: u('Складений минулий (плюсквамперфект)', 'Сложное прошедшее (плюсквамперфект)', 'Past perfect'),
    uses: [
      [u('Дія завершилася раніше за іншу в минулому', 'Действие закончилось раньше другого в прошлом', 'An action that ended before another one in the past'), 'Kad mēs atnācām, filma jau bija sākusies.', u('Коли ми прийшли, фільм уже почався.', 'Когда мы пришли, фильм уже начался.', 'When we came, the film had already started.')],
      [u('Результат до моменту в минулому', 'Результат к моменту в прошлом', 'A result by a moment in the past'), 'Līdz vakaram viņi bija visu izdarījuši.', u('До вечора вони все зробили.', 'К вечеру они всё сделали.', 'By evening they had done everything.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Būt у минулому часі + причастя на {-is}: es biju ēd{is}.', 'Būt в прошедшем времени + причастие на {-is}: es biju ēd{is}.', 'Būt in the past tense + participle in {-is}: es biju ēd{is}.'), ...PART],
        scheme: perfect(['biju', 'biji', 'bija', 'bijām', 'bijāt']),
        ex: [
          ['Filma jau {bija} sākusies.', u('Фільм уже почався.', 'Фильм уже начался.', 'The film had already started.')],
          ['Līdz vakaram viņi {bija} visu izdarījuši.', u('До вечора вони все зробили.', 'К вечеру они всё сделали.', 'By evening they had done everything.')],
          ['Mēs {bijām} aizmirsuši atslēgas.', u('Ми забули ключі.', 'Мы забыли ключи.', 'We had forgotten the keys.')],
          ['Kad atnācām, vilciens jau {bija} aizgājis.', u('Коли ми прийшли, потяг уже пішов.', 'Когда мы пришли, поезд уже ушёл.', 'When we came, the train had already left.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} додаємо до būt: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.', '{ne} добавляем к būt: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.', 'We add {ne} to būt: {nebiju}, {nebiji}, {nebija}, {nebijām}, {nebijāt}.')],
        scheme: perfectNeg(['{ne}biju', '{ne}biji', '{ne}bija', '{ne}bijām', '{ne}bijāt']),
        ex: [
          ['Mēs to vēl {nebijām} redzējuši.', u('Ми цього ще не бачили.', 'Мы этого ещё не видели.', 'We hadn’t seen it yet.')],
          ['Viņi tur nekad {nebija} bijuši.', u('Вони там ніколи не бували.', 'Они там никогда не бывали.', 'They had never been there.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai jūs bijāt ēduši?', 'Вопрос начинаем с {Vai}: Vai jūs bijāt ēduši?', 'A question starts with {Vai}: Vai jūs bijāt ēduši?'),
          u('Коротка відповідь — формою būt: Jā, {bijām}. Nē, {nebijām}.', 'Краткий ответ — формой būt: Jā, {bijām}. Nē, {nebijām}.', 'The short answer uses the form of būt: Jā, {bijām}. Nē, {nebijām}.')],
        scheme: [{ t: ['Vai', '@Jūs', 'bijāt', 'ēduši'], tail: '?' }, { t: ['Jā,', 'bijām'] }, { t: ['Nē,', '{ne}bijām'] }],
        ex: [
          ['{Vai} jūs bijāt jau paēduši?', u('Ви вже поїли (на той момент)?', 'Вы уже поели (к тому моменту)?', 'Had you already eaten (by then)?'), { ans: [['— Jā, {bijām}.', u('Так, поїли.', 'Да, поели.', 'Yes, we had.')], ['— Nē, {nebijām}.', u('Ні, ще ні.', 'Нет, ещё нет.', 'No, not yet.')]] }],
        ] },
    ],
    markers: [
      ['jau', u('вже', 'уже', 'already')],
      ['līdz tam', u('до того', 'до того', 'before that, by then')],
      ['pirms tam', u('перед тим', 'перед этим', 'before that')],
      ['kad…', u('коли…', 'когда…', 'when…')],
      ['līdz vakaram', u('до вечора', 'к вечеру', 'by evening')],
    ],
  },

  // ——— Saliktā nākotne ———
  'Saliktā nākotne': {
    tr: u('Складений майбутній', 'Сложное будущее', 'Future perfect'),
    uses: [
      [u('Завершиться до моменту в майбутньому', 'Закончится к моменту в будущем', 'It will be finished by a moment in the future'), 'Līdz piektdienai mēs būsim pabeiguši darbu.', u('До п’ятниці ми закінчимо роботу.', 'К пятнице мы закончим работу.', 'By Friday we will have finished the work.')],
      [u('Припущення про те, що вже сталося', 'Предположение о том, что уже случилось', 'A guess about something that has already happened'), 'Viņi droši vien jau būs aizbraukuši.', u('Вони, мабуть, уже поїхали.', 'Они, наверное, уже уехали.', 'They have probably already left.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Būt у майбутньому часі + причастя на {-is}: es būšu ēd{is}.', 'Būt в будущем времени + причастие на {-is}: es būšu ēd{is}.', 'Būt in the future tense + participle in {-is}: es būšu ēd{is}.'), ...PART],
        scheme: perfect(['būšu', 'būsi', 'būs', 'būsim', 'būsiet']),
        ex: [
          ['Līdz piektdienai mēs {būsim} pabeiguši darbu.', u('До п’ятниці ми закінчимо роботу.', 'К пятнице мы закончим работу.', 'By Friday we will have finished the work.')],
          ['Viņi droši vien jau {būs} aizbraukuši.', u('Вони, мабуть, уже поїхали.', 'Они, наверное, уже уехали.', 'They have probably already left.')],
          ['Līdz vakaram viņa {būs} izlasījusi grāmatu.', u('До вечора вона дочитає книжку.', 'К вечеру она дочитает книгу.', 'By evening she will have finished the book.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} додаємо до būt: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.', '{ne} добавляем к būt: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.', 'We add {ne} to būt: {nebūšu}, {nebūsi}, {nebūs}, {nebūsim}, {nebūsiet}.')],
        scheme: perfectNeg(['{ne}būšu', '{ne}būsi', '{ne}būs', '{ne}būsim', '{ne}būsiet']),
        ex: [
          ['Līdz rītam mēs vēl {nebūsim} beiguši.', u('До ранку ми ще не закінчимо.', 'К утру мы ещё не закончим.', 'By morning we still won’t have finished.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai jūs būsiet beiguši?', 'Вопрос начинаем с {Vai}: Vai jūs būsiet beiguši?', 'A question starts with {Vai}: Vai jūs būsiet beiguši?'),
          u('Коротка відповідь — формою būt: Jā, {būsim}. Nē, {nebūsim}.', 'Краткий ответ — формой būt: Jā, {būsim}. Nē, {nebūsim}.', 'The short answer uses the form of būt: Jā, {būsim}. Nē, {nebūsim}.')],
        scheme: [{ t: ['Vai', '@Jūs', 'būsiet', 'ēduši'], tail: '?' }, { t: ['Jā,', 'būsim'] }, { t: ['Nē,', '{ne}būsim'] }],
        ex: [
          ['{Vai} līdz vakaram jūs būsiet beiguši?', u('Ви закінчите до вечора?', 'Вы закончите к вечеру?', 'Will you have finished by evening?'), { ans: [['— Jā, {būsim}.', u('Так, закінчимо.', 'Да, закончим.', 'Yes, we will.')], ['— Nē, {nebūsim}.', u('Ні, не встигнемо.', 'Нет, не успеем.', 'No, we won’t make it.')]] }],
        ] },
    ],
    markers: [
      ['līdz rītam', u('до ранку', 'к утру', 'by morning')],
      ['līdz piektdienai', u('до п’ятниці', 'к пятнице', 'by Friday')],
      ['līdz tam laikam', u('до того часу', 'к тому времени', 'by that time')],
      ['pēc gada', u('за рік', 'через год', 'in a year')],
    ],
  },

  // ——— Izteiksmes (наклонения) ———
  'Vēlējuma izteiksme': {
    tr: u('Умовний спосіб', 'Условное наклонение', 'Conditional mood'),
    uses: [
      [u('Бажання', 'Желание', 'A wish'), 'Mēs gribētu ceļot.', u('Ми хотіли б подорожувати.', 'Мы хотели бы путешествовать.', 'We would like to travel.')],
      [u('Ввічливе прохання', 'Вежливая просьба', 'A polite request'), 'Vai jūs varētu atkārtot?', u('Ви не могли б повторити?', 'Вы не могли бы повторить?', 'Could you repeat that?')],
      [u('Умова', 'Условие', 'A condition'), 'Ja būtu nauda, mēs nopirktu māju.', u('Якби були гроші, ми б купили будинок.', 'Если бы были деньги, мы бы купили дом.', 'If we had money, we would buy a house.')],
      [u('Порада', 'Совет', 'Advice'), 'Tev vajadzētu atpūsties.', u('Тобі варто було б відпочити.', 'Тебе стоило бы отдохнуть.', 'You should rest.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Для всіх осіб одна форма: інфінітив без -t + {-tu}: lasīt → lasī{tu}, braukt → brauk{tu}.', 'Для всех лиц одна форма: инфинитив без -t + {-tu}: lasīt → lasī{tu}, braukt → brauk{tu}.', 'One form for all persons: the infinitive without -t + {-tu}: lasīt → lasī{tu}, braukt → brauk{tu}.'),
          u('Нереальне в минулому: {būtu} + причастя: mēs {būtu} braukuši.', 'Нереальное в прошлом: {būtu} + причастие: mēs {būtu} braukuši.', 'Unreal in the past: {būtu} + participle: mēs {būtu} braukuši.'),
          u('Умова — з {ja}: Ja būtu laiks, mēs brauktu.', 'Условие — с {ja}: Ja būtu laiks, mēs brauktu.', 'A condition uses {ja}: Ja būtu laiks, mēs brauktu.')],
        scheme: [{ t: [ALL, 'lasī{tu}'] }],
        ex: [
          ['Mēs labprāt iedzer{tu} kafiju.', u('Ми б із задоволенням випили кави.', 'Мы бы с удовольствием выпили кофе.', 'We would love some coffee.')],
          ['Ja būtu laiks, mēs brauk{tu} uz jūru.', u('Якби був час, ми б поїхали на море.', 'Если бы было время, мы бы поехали на море.', 'If we had time, we would go to the sea.')],
          ['Ja zinātu, mēs {būtu} atbraukuši agrāk.', u('Якби знали, ми б приїхали раніше.', 'Если бы знали, мы бы приехали раньше.', 'If we had known, we would have come earlier.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} пишемо разом із дієсловом: {ne}lasītu, {ne}būtu.', '{ne} пишем слитно с глаголом: {ne}lasītu, {ne}būtu.', 'We write {ne} together with the verb: {ne}lasītu, {ne}būtu.')],
        scheme: [{ t: [ALL, '{ne}lasītu'] }],
        ex: [
          ['Mēs to {ne}darītu.', u('Ми б цього не робили.', 'Мы бы этого не делали.', 'We wouldn’t do that.')],
          ['Bez tevis mēs {ne}tiktu galā.', u('Без тебе ми б не впоралися.', 'Без тебя мы бы не справились.', 'We wouldn’t manage without you.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Ввічливе прохання — з {Vai}: Vai jūs varētu palīdzēt?', 'Вежливая просьба — с {Vai}: Vai jūs varētu palīdzēt?', 'A polite request uses {Vai}: Vai jūs varētu palīdzēt?')],
        scheme: [{ t: ['Vai', '@Jūs', 'varē{tu}'], tail: '… ?' }],
        ex: [
          ['{Vai} jūs varētu palīdzēt?', u('Ви не могли б допомогти?', 'Вы не могли бы помочь?', 'Could you help?'), { ans: [['— Jā, protams.', u('Так, звісно.', 'Да, конечно.', 'Yes, of course.')]] }],
        ] },
    ],
  },
  'Vajadzības izteiksme': {
    tr: u('Спосіб необхідності (дебітив)', 'Долженствовательное наклонение', 'Debitive mood (have to)'),
    uses: [
      [u('Обов’язок', 'Обязанность', 'A duty'), 'Man jāstrādā līdz sešiem.', u('Мені треба працювати до шостої.', 'Мне нужно работать до шести.', 'I have to work until six.')],
      [u('Необхідність', 'Необходимость', 'A necessity'), 'Tev jāiedzer zāles.', u('Тобі треба випити ліки.', 'Тебе нужно выпить лекарство.', 'You need to take your medicine.')],
      [u('Правила', 'Правила', 'Rules'), 'Šeit jāmaksā par stāvvietu.', u('Тут треба платити за паркування.', 'Здесь нужно платить за парковку.', 'You have to pay for parking here.')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Хто мусить — у давальному відмінку: {man}, {tev}, {viņam}, {viņai}, {mums}, {jums}, {viņiem}.', 'Кто должен — в дательном падеже: {man}, {tev}, {viņam}, {viņai}, {mums}, {jums}, {viņiem}.', 'The person who has to do it is in the dative: {man}, {tev}, {viņam}, {viņai}, {mums}, {jums}, {viņiem}.'),
          u('Дієслово: {jā} + форма 3-ї особи теперішнього часу: lasa → {jā}lasa, iet → {jā}iet.', 'Глагол: {jā} + форма 3-го лица настоящего времени: lasa → {jā}lasa, iet → {jā}iet.', 'The verb: {jā} + the 3rd person form of the present: lasa → {jā}lasa, iet → {jā}iet.'),
          u('Минуле — {bija} jā…, майбутнє — {būs} jā…', 'Прошлое — {bija} jā…, будущее — {būs} jā…', 'The past is {bija} jā…, the future is {būs} jā…'),
          u('Додаток — у називному: Man jāizlasa {grāmata}.', 'Дополнение — в именительном: Man jāizlasa {grāmata}.', 'The object is in the nominative: Man jāizlasa {grāmata}.')],
        scheme: [{ t: [DAT, '{jā}lasa'] }, { sep: true, t: [DAT, 'bija', '{jā}lasa'] }, { sep: true, t: [DAT, 'būs', '{jā}lasa'] }],
        ex: [
          ['Man {jā}iet uz darbu.', u('Мені треба йти на роботу.', 'Мне нужно идти на работу.', 'I have to go to work.')],
          ['Mums {bija} jāgaida stundu.', u('Нам довелося чекати годину.', 'Нам пришлось ждать час.', 'We had to wait for an hour.')],
          ['Jums {būs} jāaizpilda anketa.', u('Вам треба буде заповнити анкету.', 'Вам нужно будет заполнить анкету.', 'You will have to fill out a form.')],
          ['Mums jānopērk {maize}.', u('Нам треба купити хліб.', 'Нам нужно купить хлеб.', 'We need to buy bread.')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('Заперечуємо būt: {nav} jā…, {nebija} jā…, {nebūs} jā…', 'Отрицаем būt: {nav} jā…, {nebija} jā…, {nebūs} jā…', 'We make būt negative: {nav} jā…, {nebija} jā…, {nebūs} jā…')],
        scheme: [{ t: [DAT, '{nav}', 'jālasa'] }],
        ex: [
          ['Tev {nav} jāsteidzas.', u('Тобі не треба поспішати.', 'Тебе не нужно спешить.', 'You don’t have to hurry.')],
          ['Mums {nebija} jāgaida.', u('Нам не довелося чекати.', 'Нам не пришлось ждать.', 'We didn’t have to wait.')],
        ] },
      { tag: '?', title: u('Питання', 'Вопрос', 'Question'),
        rules: [u('Питання починаємо з {Vai}: Vai tev jāiet?', 'Вопрос начинаем с {Vai}: Vai tev jāiet?', 'A question starts with {Vai}: Vai tev jāiet?'),
          u('Коротка відповідь: Jā, {jāiet}. Nē, {nav} jāiet.', 'Краткий ответ: Jā, {jāiet}. Nē, {nav} jāiet.', 'The short answer: Jā, {jāiet}. Nē, {nav} jāiet.')],
        scheme: [{ t: ['Vai', '@Tev', '{jā}iet'], tail: '… ?' }, { t: ['Jā,', '{jā}iet'] }, { t: ['Nē,', '{nav}', 'jāiet'] }],
        ex: [
          ['{Vai} tev jāiet uz darbu?', u('Тобі треба йти на роботу?', 'Тебе нужно идти на работу?', 'Do you have to go to work?'), { ans: [['— Jā, {jāiet}.', u('Так, треба.', 'Да, нужно.', 'Yes, I have to.')], ['— Nē, {nav} jāiet.', u('Ні, не треба.', 'Нет, не нужно.', 'No, I don’t have to.')]] }],
        ] },
    ],
  },
  'Pavēles izteiksme': {
    tr: u('Наказовий спосіб', 'Повелительное наклонение', 'Imperative mood'),
    uses: [
      [u('Прохання', 'Просьба', 'A request'), 'Lūdzu, pagaidiet!', u('Будь ласка, зачекайте!', 'Пожалуйста, подождите!', 'Please wait!')],
      [u('Інструкція', 'Инструкция', 'An instruction'), 'Nospied sarkano pogu!', u('Натисни червону кнопку!', 'Нажми красную кнопку!', 'Press the red button!')],
      [u('Пропозиція', 'Предложение', 'A suggestion'), 'Iesim pusdienās!', u('Ходімо обідати!', 'Пойдём обедать!', 'Let’s go to lunch!')],
      [u('Заборона', 'Запрет', 'A prohibition'), 'Nestaigājiet pa zālienu!', u('Не ходіть по газону!', 'Не ходите по газону!', 'Keep off the grass!')],
    ],
    forms: [
      { tag: '+', title: u('Ствердження', 'Утверждение', 'Affirmative'),
        rules: [u('Для tu — форма 2-ї особи теперішнього часу: tu lasi → {lasi}!', 'Для tu — форма 2-го лица настоящего времени: tu lasi → {lasi}!', 'For tu, the 2nd person form of the present: tu lasi → {lasi}!'),
          u('Для jūs — додаємо {-iet}: las{iet}!, nāc{iet}!', 'Для jūs — добавляем {-iet}: las{iet}!, nāc{iet}!', 'For jūs, we add {-iet}: las{iet}!, nāc{iet}!'),
          u('«Давай(те)» — форма майбутнього для mēs: {lasīsim}!, {iesim}!', '«Давай(те)» — форма будущего для mēs: {lasīsim}!, {iesim}!', '“Let’s” is the future form for mēs: {lasīsim}!, {iesim}!'),
          u('Для 3-ї особи — {lai} + форма 3-ї особи: {Lai} viņš lasa!', 'Для 3-го лица — {lai} + форма 3-го лица: {Lai} viņš lasa!', 'For the 3rd person, {lai} + the 3rd person form: {Lai} viņš lasa!')],
        scheme: [{ t: ['@Tu', 'las{i}!'] }, { t: ['@Jūs', 'las{iet}!'] }, { t: ['@Mēs', 'lasī{sim}!'] }, { t: ['@Viņš\nViņi', '{lai} lasa!'] }],
        ex: [
          ['Lūdzu, {aizver} logu!', u('Будь ласка, зачини вікно!', 'Пожалуйста, закрой окно!', 'Please close the window!')],
          ['Nāc{iet} iekšā!', u('Заходьте!', 'Заходите!', 'Come in!')],
          ['{Iesim} uz parku!', u('Ходімо в парк!', 'Пойдём в парк!', 'Let’s go to the park!')],
          ['{Lai} viņš piezvana vēlāk!', u('Хай він подзвонить пізніше!', 'Пусть он позвонит позже!', 'Have him call later!')],
        ] },
      { tag: '−', title: u('Заперечення', 'Отрицание', 'Negative'),
        rules: [u('{ne} пишемо разом із дієсловом: {ne}lasi!, {ne}aizmirstiet!', '{ne} пишем слитно с глаголом: {ne}lasi!, {ne}aizmirstiet!', 'We write {ne} together with the verb: {ne}lasi!, {ne}aizmirstiet!'),
          u('Ввічливіше — з lūdzu: Lūdzu, {ne}smēķējiet!', 'Вежливее — с lūdzu: Lūdzu, {ne}smēķējiet!', 'To be more polite, add lūdzu: Lūdzu, {ne}smēķējiet!')],
        scheme: [{ t: ['@Tu', '{ne}lasi!'] }, { t: ['@Jūs', '{ne}lasiet!'] }],
        ex: [
          ['{Ne}aizmirsti atslēgas!', u('Не забудь ключі!', 'Не забудь ключи!', 'Don’t forget the keys!')],
          ['Lūdzu, {ne}smēķējiet!', u('Будь ласка, не паліть!', 'Пожалуйста, не курите!', 'Please don’t smoke!')],
        ] },
    ],
  },
};
