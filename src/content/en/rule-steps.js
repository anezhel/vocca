// Подача правил по шагам (22.12.2026, просьба дизайнера: «по такому принципу перепишем всю грамматику»; образец — «Am / Is / Are»).
// Дополняет rule-details.js (там — карточки «+ / − / ?» времён): у правила, у которого здесь есть запись, экран показывает
//   суть (lead + пример leadEx) → 1 схема (who; whoKey: 'who' — заголовок «Хто — яка форма», иначе «Схема») → «Як утворюється» (forms)
//   → «Коли вживаємо» (uses) → «Часта помилка» (mistakes). Номера разделов — по тем, что есть.
// who — строки таблицы, как scheme в rule-details: '@…' — подлежащее, {…} — фиолетовым, tail — последняя ячейка, sep — новая таблица.
// uses — [заголовок, пример, перевод]; mistakes — [неправильно, правильно, почему]. Переводы без рода говорящего.

const u = (uk, ru) => ({ uk, ru });
const w = (uk, ru, en) => ({ uk, ru, en });   // ячейка схемы на языке интерфейса (22.12.2026)

export default {
  // ── A1 ──
  'Was / Were': {
    lead: u('Минуле від am / is / are: was — для одного, were — для багатьох і для you.', 'Прошедшее от am / is / are: was — для одного, were — для многих и для you.'),
    leadEx: ['It {was} cold yesterday.', u('Учора було холодно.', 'Вчера было холодно.')],
    whoKey: 'who',
    who: [{ t: ['@I\nHe\nShe\nIt', '{was}', 'wasn’t'] }, { t: ['@We\nYou\nThey', '{were}', 'weren’t'] }],
    whoNote: u('Праворуч — заперечення. Питання: Was / Were — на початок.', 'Справа — отрицание. Вопрос: Was / Were — в начало.'),
    uses: [
      [u('Де хтось був', 'Где кто-то был'), 'We were at home.', u('Ми були вдома.', 'Мы были дома.')],
      [u('Яким щось було', 'Каким что-то было'), 'The film was good.', u('Фільм був гарний.', 'Фильм был хороший.')],
      [u('Питання про минуле', 'Вопрос о прошлом'), 'Were they late?', u('Вони запізнилися?', 'Они опоздали?')],
    ],
    mistakes: [
      ['You was late.', 'You were late.', u('З you — завжди were, навіть про одну людину.', 'С you — всегда were, даже об одном человеке.')],
      ['I was go home.', 'I went home.', u('Дія в минулому — Past Simple, was не потрібен.', 'Действие в прошлом — Past Simple, was не нужен.')],
    ],
  },
  'Yes / No Questions': {
    lead: u('Питання, на яке відповідають «так» або «ні». Допоміжне слово — на початок.', 'Вопрос, на который отвечают «да» или «нет». Вспомогательное слово — в начало.'),
    leadEx: ['{Do} you like tea?', u('Ви любите чай?', 'Вы любите чай?')],
    who: [{ t: ['{Am / Is / Are}', '@I\nHe\nThey'], tail: '… ?' }, { t: ['{Do / Does}', '@I\nHe\nThey', 'V1'], tail: '… ?' }, { t: ['{Can}', '@I\nHe\nThey', 'V1'], tail: '… ?' }],
    whoNote: u('Немає дієслова-дії — am / is / are; є дія — do / does; уміння — can.', 'Нет глагола-действия — am / is / are; есть действие — do / does; умение — can.'),
    uses: [
      [u('З to be', 'С to be'), 'Is she at work?', u('Вона на роботі?', 'Она на работе?')],
      [u('З дією', 'С действием'), 'Does he play tennis?', u('Він грає в теніс?', 'Он играет в теннис?')],
      [u('Коротка відповідь', 'Краткий ответ'), '— Yes, he does. — No, he doesn’t.', u('Так. — Ні.', 'Да. — Нет.')],
    ],
    mistakes: [
      ['You like tea?', 'Do you like tea?', u('Без do це звучить як здивування, а не питання.', 'Без do это звучит как удивление, а не вопрос.')],
      ['Does she likes tea?', 'Does she like tea?', u('Після does дієслово без -s.', 'После does глагол без -s.')],
    ],
  },
  'Wh- Questions': {
    lead: u('Питання зі словом what, where, when, who, why, how. Питальне слово — на самому початку.', 'Вопрос со словом what, where, when, who, why, how. Вопросительное слово — в самом начале.'),
    leadEx: ['{Where} do you live?', u('Де ви живете?', 'Где вы живёте?')],
    who: [{ t: ['{Wh-}', 'am / is / are', '@I\nHe\nThey'], tail: '… ?' }, { t: ['{Wh-}', 'do / does', '@I\nHe\nThey', 'V1'], tail: '… ?' }],
    whoNote: u('what — що, where — де, when — коли, who — хто, why — чому, how — як.', 'what — что, where — где, when — когда, who — кто, why — почему, how — как.'),
    uses: [
      [u('Місце', 'Место'), 'Where is the bank?', u('Де банк?', 'Где банк?')],
      [u('Час', 'Время'), 'When does the film start?', u('Коли починається фільм?', 'Когда начинается фильм?')],
      [u('Причина', 'Причина'), 'Why are you here?', u('Чому ви тут?', 'Почему вы здесь?')],
    ],
    mistakes: [
      ['Where you live?', 'Where do you live?', u('Після питального слова потрібне do / does.', 'После вопросительного слова нужно do / does.')],
      ['What does she wants?', 'What does she want?', u('Після does дієслово без -s.', 'После does глагол без -s.')],
    ],
  },
  'Imperative': {
    lead: u('Прохання, порада або інструкція: дієслово без підмета — на початку речення.', 'Просьба, совет или инструкция: глагол без подлежащего — в начале предложения.'),
    leadEx: ['{Open} the window, please.', u('Відчиніть вікно, будь ласка.', 'Откройте окно, пожалуйста.')],
    who: [{ t: ['{V1}'], tail: '…' }, { t: ['{Don’t}', 'V1'], tail: '…' }],
    whoNote: u('Ввічливіше — з please на початку або в кінці.', 'Вежливее — с please в начале или в конце.'),
    uses: [
      [u('Прохання', 'Просьба'), 'Close the door, please.', u('Зачиніть двері, будь ласка.', 'Закройте дверь, пожалуйста.')],
      [u('Інструкція', 'Инструкция'), 'Turn left at the bank.', u('Біля банку поверніть ліворуч.', 'У банка поверните налево.')],
      [u('Заборона', 'Запрет'), 'Don’t touch it!', u('Не чіпайте!', 'Не трогайте!')],
    ],
    mistakes: [
      ['You open the window.', 'Open the window.', u('Без you: дієслово одразу на початку.', 'Без you: глагол сразу в начале.')],
      ['No touch it!', 'Don’t touch it!', u('Заборона — з don’t, не з no.', 'Запрет — с don’t, не с no.')],
    ],
  },
  'Let’s': {
    lead: u('Пропозиція зробити щось разом: let’s + дієслово.', 'Предложение сделать что-то вместе: let’s + глагол.'),
    leadEx: ['{Let’s} go to the movies.', u('Ходімо в кіно.', 'Давай сходим в кино.')],
    who: [{ t: ['{Let’s}', 'V1'], tail: '…' }, { t: ['{Let’s not}', 'V1'], tail: '…' }],
    whoNote: u('let’s = let us. Відповідь: Good idea! / OK.', 'let’s = let us. Ответ: Good idea! / OK.'),
    uses: [
      [u('Пропозиція', 'Предложение'), 'Let’s have lunch.', u('Пообідаймо.', 'Давай пообедаем.')],
      [u('Почати щось', 'Начать что-то'), 'Let’s start.', u('Почнімо.', 'Давайте начнём.')],
      [u('Відмовитися', 'Отказаться'), 'Let’s not wait.', u('Не чекаймо.', 'Давай не будем ждать.')],
    ],
    mistakes: [
      ['Let’s to go.', 'Let’s go.', u('Після let’s — дієслово без to.', 'После let’s — глагол без to.')],
      ['Let’s going.', 'Let’s go.', u('Без -ing: let’s + V1.', 'Без -ing: let’s + V1.')],
    ],
  },
  'Have got': {
    lead: u('«У мене є»: have got — у британській розмові, просто have — скрізь.', '«У меня есть»: have got — в британской речи, просто have — везде.'),
    leadEx: ['I {have got} a cat.', u('У мене є кіт.', 'У меня есть кот.')],
    whoKey: 'who',
    who: [{ t: ['@I\nYou\nWe\nThey', '{have got}', '’ve got'] }, { t: ['@He\nShe\nIt', '{has got}', '’s got'] }],
    whoNote: u('Заперечення: haven’t got / hasn’t got. Питання: Have you got …?', 'Отрицание: haven’t got / hasn’t got. Вопрос: Have you got …?'),
    uses: [
      [u('Що є', 'Что есть'), 'She has got two brothers.', u('У неї двоє братів.', 'У неё двое братьев.')],
      [u('Зовнішність', 'Внешность'), 'He’s got blue eyes.', u('У нього блакитні очі.', 'У него голубые глаза.')],
      [u('Хвороба', 'Болезнь'), 'I’ve got a cold.', u('У мене застуда.', 'У меня простуда.')],
    ],
    mistakes: [
      ['She have got a car.', 'She has got a car.', u('З he / she / it — has got.', 'С he / she / it — has got.')],
      ['Do you have got a pen?', 'Have you got a pen?', u('З have got do не потрібен.', 'С have got do не нужен.')],
    ],
  },
  'Would like': {
    lead: u('Ввічливо сказати, чого хочеться: would like = want, тільки м’якше.', 'Вежливо сказать, чего хочется: would like = want, только мягче.'),
    leadEx: ['I{’d like} a coffee, please.', u('Мені каву, будь ласка.', 'Мне кофе, пожалуйста.')],
    who: [{ t: ['@I\nYou\nHe\nThey', '{would like}', w('щось', 'что-то', 'something')] }, { t: ['@I\nYou\nHe\nThey', '{would like}', 'to V1'] }, { t: ['{Would}', '@You', 'like'], tail: '… ?' }],
    whoNote: u('Скорочено: I’d like, she’d like.', 'Сокращённо: I’d like, she’d like.'),
    uses: [
      [u('Замовлення', 'Заказ'), 'I’d like the soup.', u('Мені суп.', 'Мне суп.')],
      [u('Бажання', 'Желание'), 'She’d like to travel.', u('Вона хотіла б подорожувати.', 'Она хотела бы путешествовать.')],
      [u('Пропозиція', 'Предложение'), 'Would you like some tea?', u('Хочете чаю?', 'Хотите чаю?')],
    ],
    mistakes: [
      ['I would like go.', 'I would like to go.', u('Перед дієсловом — to.', 'Перед глаголом — to.')],
      ['I like a coffee, please.', 'I’d like a coffee, please.', u('I like — «мені подобається», а не «я хочу».', 'I like — «мне нравится», а не «я хочу».')],
    ],
  },
  'Possessive ’s': {
    lead: u('Чиє щось: до імені або іменника додаємо ’s.', 'Чьё что-то: к имени или существительному добавляем ’s.'),
    leadEx: ['This is {Anna’s} bag.', u('Це сумка Анни.', 'Это сумка Анны.')],
    who: [{ t: ['Anna', '{’s}', 'bag'] }, { t: ['my parents', '{’}', 'house'] }, { t: ['the children', '{’s}', 'toys'] }],
    whoNote: u('Множина на -s — тільки апостроф: parents’. Інша множина — ’s: children’s.', 'Множественное на -s — только апостроф: parents’. Другое множественное — ’s: children’s.'),
    uses: [
      [u('Людина', 'Человек'), 'Tom’s car is red.', u('Машина Тома червона.', 'Машина Тома красная.')],
      [u('Кілька людей', 'Несколько людей'), 'my friends’ party', u('вечірка моїх друзів', 'вечеринка моих друзей')],
      [u('Тварина', 'Животное'), 'the dog’s bed', u('лежанка собаки', 'лежанка собаки')],
    ],
    mistakes: [
      ['the car of Tom', 'Tom’s car', u('Про людей кажемо через ’s.', 'О людях говорим через ’s.')],
      [u('my parent’s house (про обох)', 'my parent’s house (про обоих)'), 'my parents’ house', u('Двоє батьків — апостроф після s.', 'Двое родителей — апостроф после s.')],
    ],
  },
  'Adverbs of Frequency': {
    lead: u('Як часто: always, usually, often, sometimes, never. Стоять перед дієсловом, але після am / is / are.', 'Как часто: always, usually, often, sometimes, never. Стоят перед глаголом, но после am / is / are.'),
    leadEx: ['I {often} walk to work.', u('Я часто ходжу на роботу пішки.', 'Я часто хожу на работу пешком.')],
    who: [{ t: ['@I\nShe\nThey', '{often}', 'V1'], tail: '…' }, { t: ['@I\nShe\nThey', 'am / is / are', '{often}'], tail: '…' }],
    whoNote: u('always 100 % → usually → often → sometimes → rarely → never 0 %.', 'always 100 % → usually → often → sometimes → rarely → never 0 %.'),
    uses: [
      [u('Звичка', 'Привычка'), 'She always drinks tea.', u('Вона завжди п’є чай.', 'Она всегда пьёт чай.')],
      [u('З to be', 'С to be'), 'He is never late.', u('Він ніколи не запізнюється.', 'Он никогда не опаздывает.')],
      [u('Питання', 'Вопрос'), 'Do you often cook?', u('Ви часто готуєте?', 'Вы часто готовите?')],
    ],
    mistakes: [
      ['I go always to bed late.', 'I always go to bed late.', u('Прислівник — перед дієсловом.', 'Наречие — перед глаголом.')],
      ['I don’t never eat meat.', 'I never eat meat.', u('never уже заперечення — don’t не потрібен.', 'never уже отрицание — don’t не нужен.')],
    ],
  },
  'There is / There are': {
    lead: u('Щось є десь: there is — одне, there are — багато. Місце — в кінці.', 'Что-то есть где-то: there is — одно, there are — много. Место — в конце.'),
    leadEx: ['{There is} a cat in the garden.', u('У саду кіт.', 'В саду кошка.')],
    who: [{ t: ['There', '{is}', 'a / one …'] }, { t: ['There', '{are}', 'two / some …'] }, { t: ['{Is / Are}', 'there'], tail: '… ?' }],
    whoNote: u('Заперечення: there isn’t / there aren’t. Скорочено: there’s.', 'Отрицание: there isn’t / there aren’t. Сокращённо: there’s.'),
    uses: [
      [u('Що є в місці', 'Что есть в месте'), 'There are two beds in the room.', u('У кімнаті два ліжка.', 'В комнате две кровати.')],
      [u('Чого немає', 'Чего нет'), 'There isn’t any milk.', u('Молока немає.', 'Молока нет.')],
      [u('Питання', 'Вопрос'), 'Is there a bank near here?', u('Тут поблизу є банк?', 'Здесь поблизости есть банк?')],
    ],
    mistakes: [
      ['In the room is a bed.', 'There is a bed in the room.', u('Почати речення з there, місце — в кінці.', 'Начать предложение с there, место — в конце.')],
      ['There is two cats.', 'There are two cats.', u('Багато — there are.', 'Много — there are.')],
    ],
  },
  'Prepositions of Time': {
    lead: u('Коли: at — точний час, on — день і дата, in — місяць, рік, частина дня.', 'Когда: at — точное время, on — день и дата, in — месяц, год, часть дня.'),
    leadEx: ['See you {on} Monday {at} 5.', u('Побачимося в понеділок о п’ятій.', 'Увидимся в понедельник в пять.')],
    who: [{ t: ['{at}', '5 o’clock, night, the weekend'] }, { t: ['{on}', 'Monday, 3 May, my birthday'] }, { t: ['{in}', 'May, 2020, the morning, summer'] }],
    whoNote: u('Від точного до широкого: at → on → in.', 'От точного к широкому: at → on → in.'),
    uses: [
      [u('Година', 'Час'), 'The film starts at 8.', u('Фільм починається о восьмій.', 'Фильм начинается в восемь.')],
      [u('День', 'День'), 'I work on Saturdays.', u('Я працюю по суботах.', 'Я работаю по субботам.')],
      [u('Місяць, рік', 'Месяц, год'), 'She was born in 1995.', u('Вона народилася в 1995 році.', 'Она родилась в 1995 году.')],
    ],
    mistakes: [
      ['in Monday', 'on Monday', u('Дні тижня — з on.', 'Дни недели — с on.')],
      ['at the morning', 'in the morning', u('Частина дня — in (але at night).', 'Часть дня — in (но at night).')],
    ],
  },
  'Prepositions of Place': {
    lead: u('Де: in — всередині, on — на поверхні, at — у точці, біля.', 'Где: in — внутри, on — на поверхности, at — в точке, у.'),
    leadEx: ['The keys are {on} the table.', u('Ключі на столі.', 'Ключи на столе.')],
    who: [{ t: ['{in}', 'the box, the room, London'] }, { t: ['{on}', 'the table, the wall, the floor'] }, { t: ['{at}', 'the door, the bus stop, work'] }],
    whoNote: u('Ще: under — під, next to — поруч, between — між, behind — за.', 'Ещё: under — под, next to — рядом, between — между, behind — за.'),
    uses: [
      [u('Всередині', 'Внутри'), 'The milk is in the fridge.', u('Молоко в холодильнику.', 'Молоко в холодильнике.')],
      [u('На поверхні', 'На поверхности'), 'The picture is on the wall.', u('Картина на стіні.', 'Картина на стене.')],
      [u('У місці, точці', 'В месте, точке'), 'I’m at the bus stop.', u('Я на зупинці.', 'Я на остановке.')],
    ],
    mistakes: [
      ['I’m in work.', 'I’m at work.', u('Робота, школа, дім як місце — at: at work, at school, at home.', 'Работа, школа, дом как место — at: at work, at school, at home.')],
      ['on the room', 'in the room', u('Всередині кімнати — in.', 'Внутри комнаты — in.')],
    ],
  },
  'A / An': {
    lead: u('Один, будь-який, уперше: a — перед приголосним звуком, an — перед голосним.', 'Один, любой, впервые: a — перед согласным звуком, an — перед гласным.'),
    leadEx: ['I have {a} dog and {an} old cat.', u('У мене є собака і старий кіт.', 'У меня есть собака и старая кошка.')],
    who: [{ t: ['{a}', 'book, car, university'] }, { t: ['{an}', 'apple, egg, hour'] }],
    whoNote: u('Важливий звук, а не буква: a university (ю), an hour (h не читається).', 'Важен звук, а не буква: a university (ю), an hour (h не читается).'),
    uses: [
      [u('Уперше згадуємо', 'Упоминаем впервые'), 'We saw a film yesterday.', u('Учора ми дивилися фільм.', 'Вчера мы смотрели фильм.')],
      [u('Професія', 'Профессия'), 'She is a doctor.', u('Вона лікарка.', 'Она врач.')],
      [u('Один із багатьох', 'Один из многих'), 'Can I have an apple?', u('Можна яблуко?', 'Можно яблоко?')],
    ],
    mistakes: [
      ['She is doctor.', 'She is a doctor.', u('Професія з a / an.', 'Профессия — с a / an.')],
      ['a apple', 'an apple', u('Перед голосним звуком — an.', 'Перед гласным звуком — an.')],
    ],
  },
  'The': {
    lead: u('Конкретний, уже відомий або єдиний: the.', 'Конкретный, уже известный или единственный: the.'),
    leadEx: ['{The} sun is hot.', u('Сонце гаряче.', 'Солнце горячее.')],
    who: [{ t: ['{the}', w('уже згадане: the film', 'уже упомянутое: the film', 'already mentioned: the film')] }, { t: ['{the}', w('єдине: the sun, the sea', 'единственное: the sun, the sea', 'the only one: the sun, the sea')] }, { t: ['{the}', w('зрозуміло яке: the door', 'понятно какое: the door', 'clear which: the door')] }],
    whoNote: u('Читається «зе» перед приголосним, «зі» перед голосним: the apple.', 'Читается «зэ» перед согласным, «зи» перед гласным: the apple.'),
    uses: [
      [u('Уже згадали', 'Уже упомянули'), 'We bought a book. The book is good.', u('Ми купили книжку. Книжка гарна.', 'Мы купили книгу. Книга хорошая.')],
      [u('Єдиний такий', 'Единственный такой'), 'Look at the moon!', u('Подивіться на місяць!', 'Посмотрите на луну!')],
      [u('Зрозуміло, про що мова', 'Понятно, о чём речь'), 'Close the window, please.', u('Зачиніть вікно, будь ласка.', 'Закройте окно, пожалуйста.')],
    ],
    mistakes: [
      ['Sun is hot.', 'The sun is hot.', u('Єдине у світі — з the.', 'Единственное в мире — с the.')],
      ['I like the music.', 'I like music.', u('Про щось загалом — без the.', 'О чём-то вообще — без the.')],
    ],
  },
  'Can / Could': {
    lead: u('Уміння і можливість: can — зараз, could — у минулому або ввічливе прохання.', 'Умение и возможность: can — сейчас, could — в прошлом или вежливая просьба.'),
    leadEx: ['She {can} swim.', u('Вона вміє плавати.', 'Она умеет плавать.')],
    who: [{ t: ['@I\nHe\nThey', '{can}', 'V1'] }, { t: ['@I\nHe\nThey', '{can’t}', 'V1'] }, { t: ['{Can}', '@I\nHe\nThey', 'V1'], tail: '… ?' }],
    whoNote: u('Однаково для всіх: he can, без -s. Минуле — could / couldn’t.', 'Одинаково для всех: he can, без -s. Прошедшее — could / couldn’t.'),
    uses: [
      [u('Уміння', 'Умение'), 'I can speak English.', u('Я вмію говорити англійською.', 'Я умею говорить по-английски.')],
      [u('Уміння в минулому', 'Умение в прошлом'), 'He could read at four.', u('Він умів читати в чотири роки.', 'Он умел читать в четыре года.')],
      [u('Прохання', 'Просьба'), 'Could you help me?', u('Можете мені допомогти?', 'Можете мне помочь?')],
    ],
    mistakes: [
      ['She cans swim.', 'She can swim.', u('can не змінюється: без -s.', 'can не меняется: без -s.')],
      ['I can to swim.', 'I can swim.', u('Після can — дієслово без to.', 'После can — глагол без to.')],
    ],
  },
  'Much / Many': {
    lead: u('«Багато»: many — те, що можна порахувати, much — те, що не рахується.', '«Много»: many — то, что можно посчитать, much — то, что не считается.'),
    leadEx: ['How {many} apples? How {much} water?', u('Скільки яблук? Скільки води?', 'Сколько яблок? Сколько воды?')],
    who: [{ t: ['{many}', 'books, people, days'] }, { t: ['{much}', 'water, time, money'] }, { t: ['{a lot of}', w('обидва: a lot of books / time', 'оба: a lot of books / time', 'both: a lot of books / time')] }],
    whoNote: u('much і many — переважно в питаннях і запереченнях; у ствердженні — a lot of.', 'much и many — в основном в вопросах и отрицаниях; в утверждении — a lot of.'),
    uses: [
      [u('Питання', 'Вопрос'), 'How much is it?', u('Скільки це коштує?', 'Сколько это стоит?')],
      [u('Заперечення', 'Отрицание'), 'I don’t have many friends here.', u('У мене тут небагато друзів.', 'У меня здесь немного друзей.')],
      [u('Ствердження', 'Утверждение'), 'We have a lot of time.', u('У нас багато часу.', 'У нас много времени.')],
    ],
    mistakes: [
      ['many money', 'much money', u('Гроші не рахуємо поштучно — much.', 'Деньги не считаем поштучно — much.')],
      ['I have much friends.', 'I have a lot of friends.', u('У ствердженні природніше a lot of.', 'В утверждении естественнее a lot of.')],
    ],
  },
  'Some / Any': {
    lead: u('Трохи, кілька: some — у ствердженні, any — у питанні й запереченні.', 'Немного, несколько: some — в утверждении, any — в вопросе и отрицании.'),
    leadEx: ['I have {some} bread. Do you have {any} milk?', u('У мене є хліб. У вас є молоко?', 'У меня есть хлеб. У вас есть молоко?')],
    who: [{ t: ['+', '{some}', 'There are some eggs.'] }, { t: ['−', '{any}', 'There aren’t any eggs.'] }, { t: ['?', '{any}', 'Are there any eggs?'] }],
    whoNote: u('Пропонуємо або просимо — some і в питанні: Would you like some tea?', 'Предлагаем или просим — some и в вопросе: Would you like some tea?'),
    uses: [
      [u('Є трохи', 'Есть немного'), 'We need some sugar.', u('Нам потрібно трохи цукру.', 'Нам нужно немного сахара.')],
      [u('Немає зовсім', 'Нет совсем'), 'I don’t have any money.', u('У мене зовсім немає грошей.', 'У меня совсем нет денег.')],
      [u('Пропозиція', 'Предложение'), 'Would you like some cake?', u('Хочете торта?', 'Хотите торта?')],
    ],
    mistakes: [
      ['I don’t have some money.', 'I don’t have any money.', u('У запереченні — any.', 'В отрицании — any.')],
      [u('Do you have some questions? (просто питаємо)', 'Do you have some questions? (просто спрашиваем)'), 'Do you have any questions?', u('Звичайне питання — any.', 'Обычный вопрос — any.')],
    ],
  },
  // ── A2 ──
  'Whose': {
    lead: u('Питання «чий?»: whose + річ або просто whose.', 'Вопрос «чей?»: whose + вещь или просто whose.'),
    leadEx: ['{Whose} phone is this?', u('Чий це телефон?', 'Чей это телефон?')],
    who: [{ t: ['{Whose}', w('річ', 'вещь', 'thing'), 'is this'], tail: '… ?' }, { t: ['{Whose}', 'is this'], tail: '… ?' }, { t: ['It’s', 'mine / yours / Anna’s'] }],
    whoNote: u('Відповідь: mine, yours, his, hers, ours, theirs або ім’я + ’s.', 'Ответ: mine, yours, his, hers, ours, theirs или имя + ’s.'),
    uses: [
      [u('Про одну річ', 'Про одну вещь'), 'Whose bag is this? — It’s mine.', u('Чия це сумка? — Моя.', 'Чья это сумка? — Моя.')],
      [u('Про кілька', 'Про несколько'), 'Whose shoes are these?', u('Чиє це взуття?', 'Чья это обувь?')],
      [u('Без іменника', 'Без существительного'), 'Whose is this car?', u('Чия це машина?', 'Чья это машина?')],
    ],
    mistakes: [
      ['Who’s bag is this?', 'Whose bag is this?', u('who’s = who is; «чий» — whose.', 'who’s = who is; «чей» — whose.')],
      ['It’s my.', 'It’s mine.', u('Без іменника — mine, yours, hers.', 'Без существительного — mine, yours, hers.')],
    ],
  },
  'Adverbs of Manner': {
    lead: u('Як робимо: прикметник + -ly. Стоїть після дієслова або після додатка.', 'Как делаем: прилагательное + -ly. Стоит после глагола или после дополнения.'),
    leadEx: ['She sings {beautifully}.', u('Вона гарно співає.', 'Она красиво поёт.')],
    who: [{ t: ['slow', '→', '{slowly}'] }, { t: ['easy', '→', '{easily}'] }, { t: ['good', '→', '{well}'] }, { t: ['fast, hard, late', '→', '{fast, hard, late}'] }],
    whoNote: u('-y → -ily; good → well; fast, hard, late — без змін.', '-y → -ily; good → well; fast, hard, late — без изменений.'),
    uses: [
      [u('Як іде дія', 'Как идёт действие'), 'He drives carefully.', u('Він обережно їздить.', 'Он аккуратно водит.')],
      [u('Після додатка', 'После дополнения'), 'She speaks English well.', u('Вона добре говорить англійською.', 'Она хорошо говорит по-английски.')],
      [u('Винятки', 'Исключения'), 'They work hard.', u('Вони багато працюють.', 'Они много работают.')],
    ],
    mistakes: [
      ['He speaks English good.', 'He speaks English well.', u('Як говорить — прислівник well.', 'Как говорит — наречие well.')],
      ['She works hardly.', 'She works hard.', u('hardly — «ледве», а «старанно» — hard.', 'hardly — «едва», а «усердно» — hard.')],
    ],
  },
  'There was / There were': {
    lead: u('Щось було десь у минулому: there was — одне, there were — багато.', 'Что-то было где-то в прошлом: there was — одно, there were — много.'),
    leadEx: ['{There were} many people at the party.', u('На вечірці було багато людей.', 'На вечеринке было много людей.')],
    who: [{ t: ['There', '{was}', 'a / one …'] }, { t: ['There', '{were}', 'two / some …'] }, { t: ['{Was / Were}', 'there'], tail: '… ?' }],
    whoNote: u('Заперечення: there wasn’t / there weren’t.', 'Отрицание: there wasn’t / there weren’t.'),
    uses: [
      [u('Що було', 'Что было'), 'There was a park here.', u('Тут був парк.', 'Здесь был парк.')],
      [u('Чого не було', 'Чего не было'), 'There weren’t any taxis.', u('Таксі не було.', 'Такси не было.')],
      [u('Питання', 'Вопрос'), 'Was there a problem?', u('Була проблема?', 'Была проблема?')],
    ],
    mistakes: [
      ['There was two cars.', 'There were two cars.', u('Багато — there were.', 'Много — there were.')],
      ['It was a lot of people.', 'There were a lot of people.', u('«Було» в сенсі «знаходилося» — there.', '«Было» в смысле «находилось» — there.')],
    ],
  },
  'There will be': {
    lead: u('Щось буде: there will be — однаково для одного й багатьох.', 'Что-то будет: there will be — одинаково для одного и многих.'),
    leadEx: ['{There will be} a test tomorrow.', u('Завтра буде контрольна.', 'Завтра будет контрольная.')],
    who: [{ t: ['There', '{will be}', '…'] }, { t: ['There', '{won’t be}', '…'] }, { t: ['{Will}', 'there', 'be'], tail: '… ?' }],
    whoNote: u('won’t = will not.', 'won’t = will not.'),
    uses: [
      [u('Подія', 'Событие'), 'There will be a concert on Friday.', u('У п’ятницю буде концерт.', 'В пятницу будет концерт.')],
      [u('Прогноз', 'Прогноз'), 'There won’t be any rain.', u('Дощу не буде.', 'Дождя не будет.')],
      [u('Питання', 'Вопрос'), 'Will there be food?', u('Їжа буде?', 'Еда будет?')],
    ],
    mistakes: [
      ['There will are many people.', 'There will be many people.', u('Після will — завжди be.', 'После will — всегда be.')],
      ['Will be there a party?', 'Will there be a party?', u('У питанні: will + there + be.', 'В вопросе: will + there + be.')],
    ],
  },
  'Zero Conditional': {
    lead: u('Те, що завжди так: якщо одне — то й інше. В обох частинах — теперішній час.', 'То, что всегда так: если одно — то и другое. В обеих частях — настоящее время.'),
    leadEx: ['If you heat ice, it {melts}.', u('Якщо нагріти лід, він тане.', 'Если нагреть лёд, он тает.')],
    who: [{ t: ['If', 'Present Simple', ',', 'Present Simple'] }],
    whoNote: u('if можна замінити на when — сенс той самий.', 'if можно заменить на when — смысл тот же.'),
    uses: [
      [u('Факти, закони природи', 'Факты, законы природы'), 'If it rains, the grass gets wet.', u('Якщо йде дощ, трава мокне.', 'Если идёт дождь, трава намокает.')],
      [u('Звички', 'Привычки'), 'If I’m tired, I go to bed early.', u('Коли я втомлююсь, лягаю рано.', 'Когда я устаю, ложусь рано.')],
      [u('Інструкції', 'Инструкции'), 'If the light is red, stop.', u('Якщо світло червоне — зупиніться.', 'Если свет красный — остановитесь.')],
    ],
    mistakes: [
      [u('If you heat ice, it will melt. (завжди)', 'If you heat ice, it will melt. (всегда)'), 'If you heat ice, it melts.', u('Завжди так — без will.', 'Всегда так — без will.')],
    ],
  },
  'First Conditional': {
    lead: u('Реальна умова в майбутньому: if + теперішній, потім will.', 'Реальное условие в будущем: if + настоящее, потом will.'),
    leadEx: ['If it rains, we {will stay} at home.', u('Якщо піде дощ, ми залишимося вдома.', 'Если пойдёт дождь, мы останемся дома.')],
    who: [{ t: ['If', 'Present Simple', ',', '{will} V1'] }],
    whoNote: u('Після if — без will, хоча мова про майбутнє.', 'После if — без will, хотя речь о будущем.'),
    uses: [
      [u('Можливий наслідок', 'Возможное последствие'), 'If you study, you’ll pass.', u('Якщо вчитиметеся, складете іспит.', 'Если будете учиться, сдадите экзамен.')],
      [u('Попередження', 'Предупреждение'), 'If you touch it, it will break.', u('Якщо торкнетеся, воно зламається.', 'Если тронете, оно сломается.')],
      [u('Обіцянка', 'Обещание'), 'If I see her, I’ll tell her.', u('Якщо побачу її, скажу їй.', 'Если увижу её, скажу ей.')],
    ],
    mistakes: [
      ['If it will rain, we will stay.', 'If it rains, we will stay.', u('Після if — Present Simple.', 'После if — Present Simple.')],
    ],
  },
  'No Article': {
    lead: u('Без артикля: загалом про щось, множина й незлічувані — коли не конкретні; назви, мови, їжа.', 'Без артикля: вообще о чём-то, множественное и неисчисляемые — когда не конкретные; названия, языки, еда.'),
    leadEx: ['I love {music}.', u('Я люблю музику.', 'Я люблю музыку.')],
    who: [{ t: [w('загалом', 'в целом', 'in general'), 'Dogs are friendly.'] }, { t: [w('мови, предмети', 'языки, предметы', 'languages, subjects'), 'I study English.'] }, { t: [w('їжа, ігри', 'еда, игры', 'food, games'), 'We have lunch at 1.'] }, { t: [w('імена, країни, міста', 'имена, страны, города', 'names, countries, cities'), 'Anna lives in Riga.'] }],
    whoNote: u('Але the — коли конкретне: The music in this café is loud.', 'Но the — когда конкретное: The music in this café is loud.'),
    uses: [
      [u('Загалом', 'Вообще'), 'Cats like fish.', u('Коти люблять рибу.', 'Кошки любят рыбу.')],
      [u('Звичні місця', 'Привычные места'), 'She goes to school by bus.', u('Вона їздить до школи автобусом.', 'Она ездит в школу на автобусе.')],
      [u('Назви', 'Названия'), 'We visited Paris.', u('Ми були в Парижі.', 'Мы были в Париже.')],
    ],
    mistakes: [
      ['The life is beautiful.', 'Life is beautiful.', u('Загалом про життя — без the.', 'Вообще о жизни — без the.')],
      ['I play the football.', 'I play football.', u('Спорт і ігри — без артикля.', 'Спорт и игры — без артикля.')],
    ],
  },
  'Must / Have to': {
    lead: u('Обов’язок: must — так вважає той, хто говорить, have to — так треба через правила.', 'Обязанность: must — так считает говорящий, have to — так надо из-за правил.'),
    leadEx: ['I {have to} wear a uniform.', u('Мені треба носити форму.', 'Мне надо носить форму.')],
    who: [{ t: ['@I\nHe\nThey', '{must}', 'V1'] }, { t: ['@I\nYou\nThey', '{have to}', 'V1'] }, { t: ['@He\nShe\nIt', '{has to}', 'V1'] }],
    whoNote: u('mustn’t — не можна; don’t have to — не обов’язково.', 'mustn’t — нельзя; don’t have to — не обязательно.'),
    uses: [
      [u('Власне рішення', 'Своё решение'), 'I must call my mom.', u('Мені треба подзвонити мамі.', 'Мне надо позвонить маме.')],
      [u('Правила', 'Правила'), 'She has to start at 8.', u('Їй треба починати о восьмій.', 'Ей надо начинать в восемь.')],
      [u('Заборона', 'Запрет'), 'You mustn’t smoke here.', u('Тут не можна курити.', 'Здесь нельзя курить.')],
    ],
    mistakes: [
      [u('You mustn’t come. (=не обов’язково)', 'You mustn’t come. (=не обязательно)'), 'You don’t have to come.', u('mustn’t — заборона, don’t have to — можна не робити.', 'mustn’t — запрет, don’t have to — можно не делать.')],
      ['She musts go.', 'She must go.', u('must не змінюється: без -s.', 'must не меняется: без -s.')],
    ],
  },
  'Should': {
    lead: u('Порада: should — «варто», shouldn’t — «не варто».', 'Совет: should — «стоит», shouldn’t — «не стоит».'),
    leadEx: ['You {should} see a doctor.', u('Вам варто піти до лікаря.', 'Вам стоит сходить к врачу.')],
    who: [{ t: ['@I\nHe\nThey', '{should}', 'V1'] }, { t: ['@I\nHe\nThey', '{shouldn’t}', 'V1'] }, { t: ['{Should}', '@I\nWe', 'V1'], tail: '… ?' }],
    whoNote: u('Однаково для всіх, без -s і без to.', 'Одинаково для всех, без -s и без to.'),
    uses: [
      [u('Порада', 'Совет'), 'You should sleep more.', u('Вам варто більше спати.', 'Вам стоит больше спать.')],
      [u('Думка', 'Мнение'), 'We shouldn’t be late.', u('Нам не варто запізнюватися.', 'Нам не стоит опаздывать.')],
      [u('Питаємо поради', 'Просим совета'), 'What should I do?', u('Що мені робити?', 'Что мне делать?')],
    ],
    mistakes: [
      ['You should to go.', 'You should go.', u('Після should — без to.', 'После should — без to.')],
    ],
  },
  'A Few / A Little': {
    lead: u('Трохи, кілька: a few — те, що рахується, a little — те, що не рахується.', 'Немного, несколько: a few — то, что считается, a little — то, что не считается.'),
    leadEx: ['I have {a few} friends and {a little} time.', u('У мене кілька друзів і трохи часу.', 'У меня несколько друзей и немного времени.')],
    who: [{ t: ['{a few}', 'books, days, people'] }, { t: ['{a little}', 'water, money, time'] }, { t: ['few / little', w('без a — «мало», з сумом', 'без a — «мало», с грустью', 'without a — “not much”, sadly')] }],
    whoNote: u('a few — «кілька, вистачає»; few — «мало, замало».', 'a few — «несколько, хватает»; few — «мало, недостаточно».'),
    uses: [
      [u('Кілька штук', 'Несколько штук'), 'Wait a few minutes.', u('Зачекайте кілька хвилин.', 'Подождите несколько минут.')],
      [u('Трохи', 'Немного'), 'Add a little salt.', u('Додайте трохи солі.', 'Добавьте немного соли.')],
      [u('Мало', 'Мало'), 'Few people came.', u('Прийшло мало людей.', 'Пришло мало людей.')],
    ],
    mistakes: [
      ['a little friends', 'a few friends', u('Друзів рахуємо — a few.', 'Друзей считаем — a few.')],
    ],
  },
  'Comparatives': {
    lead: u('Порівняння двох: коротке слово + -er, довге — more + слово. Далі than.', 'Сравнение двух: короткое слово + -er, длинное — more + слово. Дальше than.'),
    leadEx: ['My brother is {taller than} me.', u('Мій брат вищий за мене.', 'Мой брат выше меня.')],
    who: [{ t: ['short', '→', '{shorter} than'] }, { t: ['big, happy', '→', '{bigger, happier}'] }, { t: ['expensive', '→', '{more} expensive'] }, { t: ['good / bad', '→', '{better / worse}'] }],
    whoNote: u('1 склад — -er; 3+ склади — more; на -y — -ier.', '1 слог — -er; 3+ слога — more; на -y — -ier.'),
    uses: [
      [u('Коротке слово', 'Короткое слово'), 'Today is colder than yesterday.', u('Сьогодні холодніше, ніж учора.', 'Сегодня холоднее, чем вчера.')],
      [u('Довге слово', 'Длинное слово'), 'This hotel is more expensive.', u('Цей готель дорожчий.', 'Этот отель дороже.')],
      [u('Винятки', 'Исключения'), 'Your plan is better.', u('Ваш план кращий.', 'Ваш план лучше.')],
    ],
    mistakes: [
      ['more bigger', 'bigger', u('-er і more разом не вживаємо.', '-er и more вместе не используем.')],
      ['taller that me', 'taller than me', u('Після порівняння — than.', 'После сравнения — than.')],
    ],
  },
  'Superlatives': {
    lead: u('Найбільший серед усіх: the + слово + -est або the most + слово.', 'Самый среди всех: the + слово + -est или the most + слово.'),
    leadEx: ['It’s {the biggest} city in the country.', u('Це найбільше місто в країні.', 'Это самый большой город в стране.')],
    who: [{ t: ['tall', '→', '{the tallest}'] }, { t: ['happy', '→', '{the happiest}'] }, { t: ['beautiful', '→', '{the most} beautiful'] }, { t: ['good / bad', '→', '{the best / the worst}'] }],
    whoNote: u('Завжди з the. Далі — in (місце) або of (група).', 'Всегда с the. Дальше — in (место) или of (группа).'),
    uses: [
      [u('Коротке слово', 'Короткое слово'), 'She is the youngest in the family.', u('Вона наймолодша в родині.', 'Она самая младшая в семье.')],
      [u('Довге слово', 'Длинное слово'), 'This is the most interesting book.', u('Це найцікавіша книжка.', 'Это самая интересная книга.')],
      [u('Винятки', 'Исключения'), 'It was the best day of my life.', u('Це був найкращий день у моєму житті.', 'Это был лучший день в моей жизни.')],
    ],
    mistakes: [
      ['the most tallest', 'the tallest', u('-est і most разом не вживаємо.', '-est и most вместе не используем.')],
      ['She is best student.', 'She is the best student.', u('Перед найвищим ступенем — the.', 'Перед превосходной степенью — the.')],
    ],
  },
  'Too / Enough': {
    lead: u('too — забагато, понад міру; enough — достатньо.', 'too — слишком; enough — достаточно.'),
    leadEx: ['The coffee is {too} hot to drink.', u('Кава занадто гаряча, щоб пити.', 'Кофе слишком горячий, чтобы пить.')],
    who: [{ t: ['{too}', w('прикметник', 'прилагательное', 'adjective')], tail: '…' }, { t: [w('прикметник', 'прилагательное', 'adjective'), '{enough}'], tail: '…' }, { t: ['{enough}', w('іменник', 'существительное', 'noun')], tail: '…' }],
    whoNote: u('too — перед словом; enough — після прикметника, але перед іменником.', 'too — перед словом; enough — после прилагательного, но перед существительным.'),
    uses: [
      [u('Забагато', 'Слишком'), 'This bag is too heavy.', u('Ця сумка занадто важка.', 'Эта сумка слишком тяжёлая.')],
      [u('Достатньо', 'Достаточно'), 'He isn’t old enough.', u('Він ще замалий.', 'Он ещё недостаточно взрослый.')],
      [u('Чогось вистачає', 'Чего-то хватает'), 'We have enough time.', u('У нас достатньо часу.', 'У нас достаточно времени.')],
    ],
    mistakes: [
      ['enough old', 'old enough', u('enough — після прикметника.', 'enough — после прилагательного.')],
      ['It’s too much hot.', 'It’s too hot.', u('Перед прикметником — просто too.', 'Перед прилагательным — просто too.')],
    ],
  },
  'Stative Verbs': {
    lead: u('Дієслова стану — не дії: know, like, want, need, believe. Зазвичай без -ing.', 'Глаголы состояния — не действия: know, like, want, need, believe. Обычно без -ing.'),
    leadEx: ['I {know} the answer.', u('Я знаю відповідь.', 'Я знаю ответ.')],
    who: [{ t: [w('думки', 'мысли', 'thoughts'), 'know, think, believe, understand'] }, { t: [w('почуття', 'чувства', 'feelings'), 'like, love, hate, want, need'] }, { t: [w('відчуття', 'ощущения', 'senses'), 'see, hear, smell, taste'] }, { t: [w('володіння', 'владение', 'possession'), 'have, own, belong'] }],
    whoNote: u('Навіть «прямо зараз» — Present Simple: I understand now.', 'Даже «прямо сейчас» — Present Simple: I understand now.'),
    uses: [
      [u('Думка', 'Мнение'), 'I think it’s a good idea.', u('Думаю, це гарна ідея.', 'Думаю, это хорошая идея.')],
      [u('Бажання', 'Желание'), 'She wants a new phone.', u('Вона хоче новий телефон.', 'Она хочет новый телефон.')],
      [u('Відчуття', 'Ощущение'), 'I hear music.', u('Я чую музику.', 'Я слышу музыку.')],
    ],
    mistakes: [
      ['I am knowing him.', 'I know him.', u('know — стан, без -ing.', 'know — состояние, без -ing.')],
      ['She is wanting a coffee.', 'She wants a coffee.', u('want — стан, без -ing.', 'want — состояние, без -ing.')],
    ],
  },
  'State or Action': {
    lead: u('Деякі дієслова — то стан, то дія. Дія — можна з -ing, стан — ні.', 'Некоторые глаголы — то состояние, то действие. Действие — можно с -ing, состояние — нет.'),
    leadEx: ['I {think} it’s good. I’m {thinking} about it.', u('Думаю, це добре. Я про це думаю.', 'Думаю, это хорошо. Я об этом думаю.')],
    who: [{ t: ['think', w('стан: думка', 'состояние: мнение', 'state: opinion'), w('дія: обмірковувати', 'действие: обдумывать', 'action: consider')] }, { t: ['have', w('стан: мати', 'состояние: иметь', 'state: own'), w('дія: have lunch, have fun', 'действие: have lunch, have fun', 'action: have lunch, have fun')] }, { t: ['see', w('стан: бачити', 'состояние: видеть', 'state: see'), w('дія: зустрічатися', 'действие: встречаться', 'action: meet')] }, { t: ['taste', w('стан: на смак', 'состояние: на вкус', 'state: taste of'), w('дія: куштувати', 'действие: пробовать', 'action: try food')] }],
    whoNote: u('Можна сказати «займаюся цим» — дія, тоді -ing.', 'Можно сказать «занимаюсь этим» — действие, тогда -ing.'),
    uses: [
      [u('Стан', 'Состояние'), 'She has a car.', u('У неї є машина.', 'У неё есть машина.')],
      [u('Дія', 'Действие'), 'She is having lunch.', u('Вона обідає.', 'Она обедает.')],
      [u('Зустріч', 'Встреча'), 'I’m seeing Tom tonight.', u('Сьогодні ввечері я бачуся з Томом.', 'Сегодня вечером я встречаюсь с Томом.')],
    ],
    mistakes: [
      ['I’m having a car.', 'I have a car.', u('«Мати» — стан, без -ing.', '«Иметь» — состояние, без -ing.')],
      ['This soup is tasting good.', 'This soup tastes good.', u('«На смак» — стан.', '«На вкус» — состояние.')],
    ],
  },
  // ── B1 ──
  'Second Conditional': {
    lead: u('Уявна ситуація зараз або в майбутньому: if + минулий час, потім would.', 'Воображаемая ситуация сейчас или в будущем: if + прошедшее время, потом would.'),
    leadEx: ['If we had more time, we {would travel}.', u('Якби в нас було більше часу, ми б подорожували.', 'Если бы у нас было больше времени, мы бы путешествовали.')],
    who: [{ t: ['If', 'Past Simple', ',', '{would} V1'] }],
    whoNote: u('Із to be часто were для всіх: If I were you…', 'С to be часто were для всех: If I were you…'),
    uses: [
      [u('Мрія', 'Мечта'), 'If we won the lottery, we would buy a house.', u('Якби ми виграли в лотерею, купили б будинок.', 'Если бы мы выиграли в лотерею, купили бы дом.')],
      [u('Порада', 'Совет'), 'If I were you, I’d call her.', u('На вашому місці варто було б їй подзвонити.', 'На вашем месте стоило бы ей позвонить.')],
      [u('Малоймовірне', 'Маловероятное'), 'If it snowed in July, people would be surprised.', u('Якби в липні пішов сніг, люди б здивувалися.', 'Если бы в июле пошёл снег, люди бы удивились.')],
    ],
    mistakes: [
      ['If I would have money, I would buy it.', 'If I had money, I would buy it.', u('Після if — без would.', 'После if — без would.')],
    ],
  },
  'May / Might': {
    lead: u('Можливо: may і might — «може бути». might — трохи менш упевнено.', 'Возможно: may и might — «может быть». might — чуть менее уверенно.'),
    leadEx: ['It {might} rain later.', u('Пізніше, можливо, піде дощ.', 'Позже, возможно, пойдёт дождь.')],
    who: [{ t: ['@I\nHe\nThey', '{may / might}', 'V1'] }, { t: ['@I\nHe\nThey', '{may not / might not}', 'V1'] }],
    whoNote: u('may ще — офіційний дозвіл: May I come in?', 'may ещё — официальное разрешение: May I come in?'),
    uses: [
      [u('Можливість', 'Возможность'), 'She may be at home.', u('Можливо, вона вдома.', 'Возможно, она дома.')],
      [u('Невпевнено', 'Неуверенно'), 'We might go out tonight.', u('Може, ми сьогодні кудись підемо.', 'Может, мы сегодня куда-нибудь пойдём.')],
      [u('Дозвіл', 'Разрешение'), 'May I ask a question?', u('Можна запитати?', 'Можно спросить?')],
    ],
    mistakes: [
      ['It mights rain.', 'It might rain.', u('Без -s і без to.', 'Без -s и без to.')],
      ['Maybe it will might rain.', 'It might rain.', u('might уже означає «можливо».', 'might уже значит «возможно».')],
    ],
  },
  'As … as': {
    lead: u('Однаковий: as + прикметник + as. Не такий: not as … as.', 'Одинаковый: as + прилагательное + as. Не такой: not as … as.'),
    leadEx: ['He is {as tall as} his father.', u('Він такий самий високий, як батько.', 'Он такой же высокий, как отец.')],
    who: [{ t: ['{as}', w('прикметник', 'прилагательное', 'adjective'), '{as}'], tail: '…' }, { t: ['{not as}', w('прикметник', 'прилагательное', 'adjective'), '{as}'], tail: '…' }],
    whoNote: u('Прикметник — у звичайній формі, без -er.', 'Прилагательное — в обычной форме, без -er.'),
    uses: [
      [u('Однакові', 'Одинаковые'), 'This phone is as good as that one.', u('Цей телефон такий самий гарний, як той.', 'Этот телефон такой же хороший, как тот.')],
      [u('Менше', 'Меньше'), 'Today isn’t as cold as yesterday.', u('Сьогодні не так холодно, як учора.', 'Сегодня не так холодно, как вчера.')],
      [u('Вирази', 'Выражения'), 'Come as soon as possible.', u('Приходьте якомога швидше.', 'Приходите как можно скорее.')],
    ],
    mistakes: [
      ['as taller as', 'as tall as', u('Між as … as — без -er.', 'Между as … as — без -er.')],
      ['as tall than', 'as tall as', u('Друге слово теж as.', 'Второе слово тоже as.')],
    ],
  },
  'Passive Voice': {
    lead: u('Важливо, що зроблено, а не хто зробив: be + V3.', 'Важно, что сделано, а не кто сделал: be + V3.'),
    leadEx: ['The bridge {was built} in 1900.', u('Міст збудували в 1900 році.', 'Мост построили в 1900 году.')],
    who: [{ t: [w('зараз', 'сейчас', 'now'), 'am / is / are', '{V3}'] }, { t: [w('минуле', 'прошлое', 'past'), 'was / were', '{V3}'] }, { t: [w('майбутнє', 'будущее', 'future'), 'will be', '{V3}'] }, { t: [w('хто зробив', 'кто сделал', 'who did it'), '… by', w('людина', 'человек', 'person')] }],
    whoNote: u('Хто зробив — після by, якщо це важливо.', 'Кто сделал — после by, если это важно.'),
    uses: [
      [u('Невідомо хто', 'Неизвестно кто'), 'My bike was stolen.', u('У мене вкрали велосипед.', 'У меня украли велосипед.')],
      [u('Процес, правило', 'Процесс, правило'), 'English is spoken here.', u('Тут говорять англійською.', 'Здесь говорят по-английски.')],
      [u('З автором', 'С автором'), 'The book was written by Orwell.', u('Книжку написав Орвелл.', 'Книгу написал Оруэлл.')],
    ],
    mistakes: [
      ['The house built in 1990.', 'The house was built in 1990.', u('Без be — це не пасив.', 'Без be — это не пассив.')],
      ['It was wrote by…', 'It was written by…', u('Потрібна третя форма — V3.', 'Нужна третья форма — V3.')],
    ],
  },
  'Reported Speech': {
    lead: u('Переказ чужих слів: час «зсувається» на крок у минуле.', 'Пересказ чужих слов: время «сдвигается» на шаг в прошлое.'),
    leadEx: ['She said (that) she {was} tired.', u('Вона сказала, що втомилася.', 'Она сказала, что устала.')],
    who: [{ t: ['am / is', '→', '{was}'] }, { t: ['V1', '→', '{V2}'] }, { t: ['will', '→', '{would}'] }, { t: ['can', '→', '{could}'] }],
    whoNote: u('Ще змінюються слова: now → then, here → there, tomorrow → the next day.', 'Ещё меняются слова: now → then, here → there, tomorrow → the next day.'),
    uses: [
      [u('Твердження', 'Утверждение'), '“I like it.” → He said he liked it.', u('Він сказав, що йому подобається.', 'Он сказал, что ему нравится.')],
      [u('Питання', 'Вопрос'), '“Where do you live?” → She asked where I lived.', u('Вона запитала, де я живу.', 'Она спросила, где я живу.')],
      [u('Прохання', 'Просьба'), '“Sit down.” → He told me to sit down.', u('Він попросив мене сісти.', 'Он попросил меня сесть.')],
    ],
    mistakes: [
      ['She said me…', 'She told me… / She said…', u('said — без «кому»; told — з «кому».', 'said — без «кому»; told — с «кому».')],
      ['He asked where do I live.', 'He asked where I lived.', u('У переказаному питанні — звичайний порядок слів.', 'В пересказанном вопросе — обычный порядок слов.')],
    ],
  },
  'Verb + -ing': {
    lead: u('Після деяких дієслів інше дієслово — з -ing: enjoy, finish, avoid, mind.', 'После некоторых глаголов другой глагол — с -ing: enjoy, finish, avoid, mind.'),
    leadEx: ['I {enjoy cooking}.', u('Мені подобається готувати.', 'Мне нравится готовить.')],
    who: [{ t: ['enjoy, finish, avoid, mind', '+', '{V-ing}'] }, { t: ['keep, suggest, miss, imagine', '+', '{V-ing}'] }, { t: [w('після прийменника', 'после предлога', 'after a preposition'), 'about / of / for', '{V-ing}'] }],
    whoNote: u('Після прийменника — завжди -ing: good at swimming.', 'После предлога — всегда -ing: good at swimming.'),
    uses: [
      [u('Задоволення', 'Удовольствие'), 'She enjoys reading.', u('Вона любить читати.', 'Она любит читать.')],
      [u('Закінчити', 'Закончить'), 'Have you finished eating?', u('Ви вже поїли?', 'Вы уже поели?')],
      [u('Після прийменника', 'После предлога'), 'Thanks for helping.', u('Дякую за допомогу.', 'Спасибо за помощь.')],
    ],
    mistakes: [
      ['I enjoy to cook.', 'I enjoy cooking.', u('enjoy + -ing.', 'enjoy + -ing.')],
      ['I’m interested in learn.', 'I’m interested in learning.', u('Після прийменника — -ing.', 'После предлога — -ing.')],
    ],
  },
  'Verb + to': {
    lead: u('Після деяких дієслів інше дієслово — з to: want, decide, hope, plan, need.', 'После некоторых глаголов другой глагол — с to: want, decide, hope, plan, need.'),
    leadEx: ['We {decided to stay}.', u('Ми вирішили залишитися.', 'Мы решили остаться.')],
    who: [{ t: ['want, need, hope, plan', '+', '{to V1}'] }, { t: ['decide, agree, promise, refuse', '+', '{to V1}'] }, { t: ['would like', '+', '{to V1}'] }],
    whoNote: u('Здебільшого це дієслова про плани й бажання — про майбутнє.', 'В основном это глаголы о планах и желаниях — о будущем.'),
    uses: [
      [u('Бажання', 'Желание'), 'I want to learn Spanish.', u('Я хочу вивчити іспанську.', 'Я хочу выучить испанский.')],
      [u('Рішення', 'Решение'), 'They decided to move.', u('Вони вирішили переїхати.', 'Они решили переехать.')],
      [u('Обіцянка', 'Обещание'), 'He promised to call.', u('Він пообіцяв подзвонити.', 'Он обещал позвонить.')],
    ],
    mistakes: [
      ['I want go.', 'I want to go.', u('want + to.', 'want + to.')],
      ['She decided going.', 'She decided to go.', u('decide + to.', 'decide + to.')],
    ],
  },
  'Both': {
    lead: u('Деякі дієслова бувають і з -ing, і з to: like, love, start. А в remember, stop, try сенс змінюється.', 'Некоторые глаголы бывают и с -ing, и с to: like, love, start. А у remember, stop, try смысл меняется.'),
    leadEx: ['He {stopped smoking}. He {stopped to smoke}.', u('Він кинув палити. Він зупинився, щоб покурити.', 'Он бросил курить. Он остановился, чтобы покурить.')],
    who: [{ t: ['like, love, start, begin', '{-ing} = {to}', w('сенс той самий', 'смысл тот же', 'same meaning')] }, { t: ['stop -ing', w('кинути', 'бросить', 'quit'), w('stop to — зупинитися, щоб', 'stop to — остановиться, чтобы', 'stop to — stop in order to')] }, { t: ['remember -ing', w('пам’ятати, що було', 'помнить, что было', 'remember the past'), w('remember to — не забути', 'remember to — не забыть', 'remember to — not forget')] }, { t: ['try -ing', w('спробувати як спосіб', 'попробовать как способ', 'try as an experiment'), w('try to — намагатися', 'try to — стараться', 'try to — make an effort')] }],
    whoNote: u('-ing — про те, що вже є або було; to — про те, що попереду.', '-ing — о том, что уже есть или было; to — о том, что впереди.'),
    uses: [
      [u('Сенс той самий', 'Смысл тот же'), 'It started raining. / It started to rain.', u('Почався дощ.', 'Начался дождь.')],
      [u('Не забути', 'Не забыть'), 'Remember to lock the door.', u('Не забудьте замкнути двері.', 'Не забудьте запереть дверь.')],
      [u('Пам’ятати минуле', 'Помнить прошлое'), 'I remember meeting her.', u('Пам’ятаю, як ми познайомилися.', 'Помню, как мы познакомились.')],
    ],
    mistakes: [
      [u('Remember locking the door! (=не забудьте)', 'Remember locking the door! (=не забудьте)'), 'Remember to lock the door!', u('Наказ на майбутнє — to.', 'Указание на будущее — to.')],
    ],
  },
  'Used to': {
    lead: u('Колись було, а тепер ні: used to + дієслово.', 'Раньше было, а теперь нет: used to + глагол.'),
    leadEx: ['We {used to} live in Kyiv.', u('Раніше ми жили в Києві.', 'Раньше мы жили в Киеве.')],
    who: [{ t: ['@I\nHe\nThey', '{used to}', 'V1'] }, { t: ['@I\nHe\nThey', '{didn’t use to}', 'V1'] }, { t: ['{Did}', '@You', 'use to', 'V1'], tail: '… ?' }],
    whoNote: u('Із did — use to, без -d.', 'С did — use to, без -d.'),
    uses: [
      [u('Звичка в минулому', 'Привычка в прошлом'), 'He used to smoke.', u('Раніше він курив.', 'Раньше он курил.')],
      [u('Стан у минулому', 'Состояние в прошлом'), 'There used to be a movie theater here.', u('Колись тут був кінотеатр.', 'Раньше здесь был кинотеатр.')],
      [u('Питання', 'Вопрос'), 'Did you use to play football?', u('Ви раніше грали у футбол?', 'Вы раньше играли в футбол?')],
    ],
    mistakes: [
      [u('I use to live there. (про минуле)', 'I use to live there. (о прошлом)'), 'I used to live there.', u('Про минуле — used.', 'О прошлом — used.')],
      ['Did you used to…?', 'Did you use to…?', u('Після did — use.', 'После did — use.')],
    ],
  },
  'Who / Which / That': {
    lead: u('Пояснюємо, про кого або що мова: who — люди, which — речі, that — і те, і те.', 'Поясняем, о ком или о чём речь: who — люди, which — вещи, that — и то, и то.'),
    leadEx: ['The man {who} called is my uncle.', u('Чоловік, який дзвонив, — мій дядько.', 'Мужчина, который звонил, — мой дядя.')],
    who: [{ t: [w('люди', 'люди', 'people'), '{who / that}', 'the girl who lives here'] }, { t: [w('речі, тварини', 'вещи, животные', 'things, animals'), '{which / that}', 'the book which I read'] }],
    whoNote: u('Якщо після who / which іде підмет — їх можна пропустити: the book (that) I read.', 'Если после who / which идёт подлежащее — их можно пропустить: the book (that) I read.'),
    uses: [
      [u('Люди', 'Люди'), 'She’s the teacher who helped me.', u('Це вчителька, яка мені допомогла.', 'Это учительница, которая мне помогла.')],
      [u('Речі', 'Вещи'), 'This is the car which we bought.', u('Це машина, яку ми купили.', 'Это машина, которую мы купили.')],
      [u('Без слова', 'Без слова'), 'The film we saw was great.', u('Фільм, який ми дивилися, був чудовий.', 'Фильм, который мы смотрели, был отличный.')],
    ],
    mistakes: [
      ['the man which…', 'the man who…', u('Про людей — who.', 'О людях — who.')],
      ['the book which I read it', 'the book which I read', u('Не повторюємо it.', 'Не повторяем it.')],
    ],
  },
  'Where / Whose': {
    lead: u('where — «де» про місце, whose — «чий».', 'where — «где» о месте, whose — «чей».'),
    leadEx: ['That’s the café {where} we met.', u('Це кафе, де ми познайомилися.', 'Это кафе, где мы познакомились.')],
    who: [{ t: [w('місце', 'место', 'place'), '{where}', 'the town where I grew up'] }, { t: [w('чий', 'чей', 'whose'), '{whose}', 'the girl whose dog is lost'] }],
    whoNote: u('Після whose — одразу іменник: whose car, whose name.', 'После whose — сразу существительное: whose car, whose name.'),
    uses: [
      [u('Місце', 'Место'), 'This is the house where she lives.', u('Це будинок, де вона живе.', 'Это дом, где она живёт.')],
      [u('Чий', 'Чей'), 'I know a man whose son is a pilot.', u('Я знаю чоловіка, син якого — пілот.', 'Я знаю мужчину, чей сын — пилот.')],
    ],
    mistakes: [
      ['the city which I live', 'the city where I live / the city which I live in', u('Без in — тільки where.', 'Без in — только where.')],
      ['the man who his car…', 'the man whose car…', u('«Чий» — одним словом whose.', '«Чей» — одним словом whose.')],
    ],
  },
  'So / Such': {
    lead: u('«Такий», «так»: so + прикметник, such + (a) + прикметник + іменник.', '«Такой», «так»: so + прилагательное, such + (a) + прилагательное + существительное.'),
    leadEx: ['It was {so} cold! It was {such a} cold day!', u('Було так холодно! Був такий холодний день!', 'Было так холодно! Был такой холодный день!')],
    who: [{ t: ['{so}', w('прикметник / прислівник', 'прилагательное / наречие', 'adjective / adverb')] }, { t: ['{such a}', w('прикметник + іменник', 'прилагательное + существительное', 'adjective + noun')] }, { t: ['{such}', w('прикметник + множина', 'прилагательное + множественное', 'adjective + plural')] }],
    whoNote: u('Можна продовжити: so tired that… — такий утомлений, що…', 'Можно продолжить: so tired that… — такой уставший, что…'),
    uses: [
      [u('З прикметником', 'С прилагательным'), 'The film was so boring.', u('Фільм був такий нудний.', 'Фильм был такой скучный.')],
      [u('З іменником', 'С существительным'), 'She is such a nice person.', u('Вона така приємна людина.', 'Она такой приятный человек.')],
      [u('Наслідок', 'Следствие'), 'It was so hot that we stayed inside.', u('Було так спекотно, що ми сиділи вдома.', 'Было так жарко, что мы сидели дома.')],
    ],
    mistakes: [
      ['so a nice day', 'such a nice day', u('Є іменник — such.', 'Есть существительное — such.')],
    ],
  },
  'Question Tags': {
    lead: u('«…, так?» у кінці речення: стверджуємо — тег заперечний, заперечуємо — тег ствердний.', '«…, да?» в конце предложения: утверждаем — тег отрицательный, отрицаем — тег утвердительный.'),
    leadEx: ['You’re tired, {aren’t you}?', u('Ви втомилися, так?', 'Вы устали, да?')],
    who: [{ t: ['+', '…,', '{− tag}'], tail: '?' }, { t: ['−', '…,', '{+ tag}'], tail: '?' }],
    whoNote: u('Тег бере допоміжне дієслово з речення: is → isn’t, does → doesn’t, can → can’t.', 'Тег берёт вспомогательный глагол из предложения: is → isn’t, does → doesn’t, can → can’t.'),
    uses: [
      [u('To be', 'To be'), 'It’s cold, isn’t it?', u('Холодно, правда?', 'Холодно, правда?')],
      [u('Present Simple', 'Present Simple'), 'She lives here, doesn’t she?', u('Вона тут живе, так?', 'Она здесь живёт, да?')],
      [u('Заперечення', 'Отрицание'), 'You can’t swim, can you?', u('Ви не вмієте плавати, так?', 'Вы не умеете плавать, да?')],
    ],
    mistakes: [
      ['She likes it, isn’t it?', 'She likes it, doesn’t she?', u('Допоміжне — does, підмет — she.', 'Вспомогательный — does, подлежащее — she.')],
      ['I’m right, amn’t I?', 'I’m right, aren’t I?', u('Виняток: I am → aren’t I.', 'Исключение: I am → aren’t I.')],
    ],
  },
  'Both / Either / Neither': {
    lead: u('Про двох: both — обидва, either — будь-який із двох, neither — жоден.', 'О двоих: both — оба, either — любой из двух, neither — ни один.'),
    leadEx: ['{Both} films are good, but I can’t see {either} today.', u('Обидва фільми гарні, але сьогодні не можу подивитися жодного.', 'Оба фильма хорошие, но сегодня не могу посмотреть ни один.')],
    who: [{ t: ['{both}', 'A and B', w('+ множина', '+ множественное', '+ plural')] }, { t: ['{either}', 'A or B', w('будь-який', 'любой', 'any')] }, { t: ['{neither}', 'A nor B', w('жоден', 'ни один', 'none')] }],
    whoNote: u('neither — уже заперечення: дієслово ствердне.', 'neither — уже отрицание: глагол утвердительный.'),
    uses: [
      [u('Обидва', 'Оба'), 'Both my sisters live abroad.', u('Обидві мої сестри живуть за кордоном.', 'Обе мои сестры живут за границей.')],
      [u('Будь-який', 'Любой'), 'You can take either seat.', u('Можете сісти на будь-яке з двох місць.', 'Можете сесть на любое из двух мест.')],
      [u('Жоден', 'Ни один'), 'Neither answer is correct.', u('Жодна з двох відповідей не правильна.', 'Ни один из двух ответов не верен.')],
    ],
    mistakes: [
      ['Neither of them didn’t come.', 'Neither of them came.', u('Двох заперечень не буває.', 'Двух отрицаний не бывает.')],
    ],
  },
  'So do I / Neither do I': {
    lead: u('«Я теж»: so — після ствердження, neither — після заперечення.', '«Я тоже»: so — после утверждения, neither — после отрицания.'),
    leadEx: ['— I love jazz. — {So do I}.', u('— Я люблю джаз. — Я теж.', '— Я люблю джаз. — Я тоже.')],
    who: [{ t: ['+', '{So}', 'do / am / can', '@I'] }, { t: ['−', '{Neither}', 'do / am / can', '@I'] }],
    whoNote: u('Допоміжне — як у першому реченні: I can → So can I.', 'Вспомогательный — как в первом предложении: I can → So can I.'),
    uses: [
      [u('Я теж', 'Я тоже'), '— I’m hungry. — So am I.', u('— Я хочу їсти. — Я теж.', '— Я хочу есть. — Я тоже.')],
      [u('Я теж ні', 'Я тоже нет'), '— I don’t smoke. — Neither do I.', u('— Я не палю. — Я теж.', '— Я не курю. — Я тоже.')],
      [u('Уміння', 'Умение'), '— She can ski. — So can he.', u('— Вона вміє кататися на лижах. — Він теж.', '— Она умеет кататься на лыжах. — Он тоже.')],
    ],
    mistakes: [
      ['— I like it. — So I do.', '— So do I.', u('Порядок: so + допоміжне + підмет.', 'Порядок: so + вспомогательный + подлежащее.')],
      ['— I don’t like it. — Neither don’t I.', '— Neither do I.', u('neither уже заперечення.', 'neither уже отрицание.')],
    ],
  },
  'Indirect Questions': {
    lead: u('Ввічливе питання: Could you tell me… / Do you know… — далі звичайний порядок слів.', 'Вежливый вопрос: Could you tell me… / Do you know… — дальше обычный порядок слов.'),
    leadEx: ['Do you know where {the station is}?', u('Не підкажете, де вокзал?', 'Не подскажете, где вокзал?')],
    who: [{ t: ['Could you tell me', 'wh-', w('{підмет + дієслово}', '{подлежащее + глагол}', '{subject + verb}')], tail: '?' }, { t: ['Do you know', 'if', w('{підмет + дієслово}', '{подлежащее + глагол}', '{subject + verb}')], tail: '?' }],
    whoNote: u('Без do / does і без перестановки: where it is, what time it starts.', 'Без do / does и без перестановки: where it is, what time it starts.'),
    uses: [
      [u('Де', 'Где'), 'Could you tell me where the bank is?', u('Підкажіть, будь ласка, де банк?', 'Подскажите, пожалуйста, где банк?')],
      [u('Коли', 'Когда'), 'Do you know when the shop opens?', u('Не знаєте, коли відчиняється магазин?', 'Не знаете, когда открывается магазин?')],
      [u('Так / ні', 'Да / нет'), 'I wonder if she’s coming.', u('Цікаво, чи вона прийде.', 'Интересно, придёт ли она.')],
    ],
    mistakes: [
      ['Do you know where is the station?', 'Do you know where the station is?', u('Після where — підмет, потім дієслово.', 'После where — подлежащее, потом глагол.')],
      ['Can you tell me when does it start?', 'Can you tell me when it starts?', u('Без does.', 'Без does.')],
    ],
  },
  'Had better': {
    lead: u('Сильна порада «краще б…», інакше буде погано: had better + дієслово.', 'Сильный совет «лучше бы…», иначе будет плохо: had better + глагол.'),
    leadEx: ['You{’d better} hurry.', u('Вам краще поквапитися.', 'Вам лучше поторопиться.')],
    who: [{ t: ['@I\nYou\nWe', '{had better}', 'V1'] }, { t: ['@I\nYou\nWe', '{had better not}', 'V1'] }],
    whoNote: u('Скорочено: you’d better. Хоч had — мова про зараз.', 'Сокращённо: you’d better. Хоть had — речь о сейчас.'),
    uses: [
      [u('Попередження', 'Предупреждение'), 'We’d better leave now.', u('Нам краще вже йти.', 'Нам лучше уже идти.')],
      [u('Заборона', 'Запрет'), 'You’d better not be late.', u('Краще не запізнюйтеся.', 'Лучше не опаздывайте.')],
    ],
    mistakes: [
      ['You had better to go.', 'You had better go.', u('Без to.', 'Без to.')],
      ['You hadn’t better…', 'You’d better not…', u('Заперечення — had better not.', 'Отрицание — had better not.')],
    ],
  },
  'All / Every / Each': {
    lead: u('Усі: all — разом, every — кожен із групи, each — кожен окремо.', 'Все: all — вместе, every — каждый из группы, each — каждый по отдельности.'),
    leadEx: ['{Every} student has a book.', u('У кожного студента є книжка.', 'У каждого студента есть книга.')],
    who: [{ t: ['{all}', w('+ множина', '+ множественное', '+ plural'), 'all students'] }, { t: ['{every}', w('+ однина', '+ единственное', '+ singular'), 'every student'] }, { t: ['{each}', w('+ однина', '+ единственное', '+ singular'), 'each student'] }],
    whoNote: u('every і each — з однинним дієсловом: every day is…', 'every и each — с глаголом в единственном числе: every day is…'),
    uses: [
      [u('Усі разом', 'Все вместе'), 'All the shops are closed.', u('Усі магазини зачинені.', 'Все магазины закрыты.')],
      [u('Кожен', 'Каждый'), 'I go there every week.', u('Я буваю там щотижня.', 'Я бываю там каждую неделю.')],
      [u('Кожен окремо', 'Каждый по отдельности'), 'Each room has a balcony.', u('У кожній кімнаті є балкон.', 'В каждой комнате есть балкон.')],
    ],
    mistakes: [
      ['Every students', 'Every student', u('Після every — однина.', 'После every — единственное число.')],
      [u('All day (=щодня)', 'All day (=каждый день)'), 'Every day', u('all day — «увесь день», every day — «щодня».', 'all day — «весь день», every day — «каждый день».')],
    ],
  },
  'Whole': {
    lead: u('Увесь, цілий: the whole + однина (a / the / my whole …).', 'Весь, целый: the whole + единственное число (a / the / my whole …).'),
    leadEx: ['He ate {the whole} cake.', u('Він з’їв увесь торт.', 'Он съел весь торт.')],
    who: [{ t: ['{the / my whole}', w('однина', 'единственное', 'singular')] }, { t: ['{all (of) the}', w('однина або множина', 'единственное или множественное', 'singular or plural')] }],
    whoNote: u('whole — між артиклем та іменником: the whole day = all day.', 'whole — между артиклем и существительным: the whole day = all day.'),
    uses: [
      [u('Увесь час', 'Всё время'), 'It rained the whole week.', u('Дощ ішов увесь тиждень.', 'Дождь шёл всю неделю.')],
      [u('Цілий', 'Целый'), 'She told me the whole story.', u('Вона розповіла мені всю історію.', 'Она рассказала мне всю историю.')],
    ],
    mistakes: [
      ['the whole people', 'all the people', u('З множиною — all.', 'С множественным — all.')],
      ['whole the day', 'the whole day', u('the — перед whole.', 'the — перед whole.')],
    ],
  },
  // ── B2 ──
  'Third Conditional': {
    lead: u('Уявне минуле, якого вже не змінити: if + had V3, потім would have V3.', 'Воображаемое прошлое, которое уже не изменить: if + had V3, потом would have V3.'),
    leadEx: ['If we had left earlier, we {would have caught} the train.', u('Якби ми вийшли раніше, встигли б на потяг.', 'Если бы мы вышли раньше, успели бы на поезд.')],
    who: [{ t: ['If', 'had V3', ',', '{would have} V3'] }],
    whoNote: u('Скорочено: If I’d known, I’d have come.', 'Сокращённо: If I’d known, I’d have come.'),
    uses: [
      [u('Жаль про минуле', 'Сожаление о прошлом'), 'If she had studied, she would have passed.', u('Якби вона вчилася, то склала б іспит.', 'Если бы она училась, то сдала бы экзамен.')],
      [u('Інакше було б', 'Иначе было бы'), 'If it hadn’t rained, we would have gone out.', u('Якби не дощ, ми б кудись пішли.', 'Если бы не дождь, мы бы куда-нибудь пошли.')],
    ],
    mistakes: [
      ['If I would have known…', 'If I had known…', u('Після if — had V3, без would.', 'После if — had V3, без would.')],
    ],
  },
  'Be used to': {
    lead: u('Звикнути: be used to — уже звичний, get used to — звикати. Далі іменник або -ing.', 'Привыкнуть: be used to — уже привычно, get used to — привыкать. Дальше существительное или -ing.'),
    leadEx: ['She {is used to} working at night.', u('Вона звикла працювати вночі.', 'Она привыкла работать ночью.')],
    who: [{ t: ['@I\nShe\nThey', '{am / is / are used to}', w('V-ing / іменник', 'V-ing / существительное', 'V-ing / noun')] }, { t: ['@I\nShe\nThey', '{get used to}', w('V-ing / іменник', 'V-ing / существительное', 'V-ing / noun')] }],
    whoNote: u('Не плутати з used to V1 — «колись було».', 'Не путать с used to V1 — «раньше было».'),
    uses: [
      [u('Звично', 'Привычно'), 'We are used to the cold.', u('Ми звикли до холоду.', 'Мы привыкли к холоду.')],
      [u('Звикаємо', 'Привыкаем'), 'You’ll get used to it.', u('Ви до цього звикнете.', 'Вы к этому привыкнете.')],
    ],
    mistakes: [
      ['She is used to work at night.', 'She is used to working at night.', u('Після be used to — -ing.', 'После be used to — -ing.')],
    ],
  },
  'Non-defining': {
    lead: u('Додаткова інформація в комах: без неї речення зрозуміле. that тут не вживаємо.', 'Дополнительная информация в запятых: без неё предложение понятно. that здесь не используем.'),
    leadEx: ['My brother, {who} lives in Rome, is a chef.', u('Мій брат, який живе в Римі, — кухар.', 'Мой брат, который живёт в Риме, — повар.')],
    who: [{ t: ['…,', '{who / which / whose}', '…,'], tail: '…' }],
    whoNote: u('Завжди коми; that — не можна; who / which не пропускаємо.', 'Всегда запятые; that — нельзя; who / which не пропускаем.'),
    uses: [
      [u('Про людину', 'О человеке'), 'Anna, who is my neighbor, is a doctor.', u('Анна, моя сусідка, — лікарка.', 'Анна, моя соседка, — врач.')],
      [u('Про річ', 'О вещи'), 'Our car, which is ten years old, still works.', u('Наша машина, якій десять років, досі їздить.', 'Наша машина, которой десять лет, до сих пор ездит.')],
      [u('Про все речення', 'О всём предложении'), 'He was late, which annoyed everyone.', u('Він запізнився, що всіх роздратувало.', 'Он опоздал, что всех раздражило.')],
    ],
    mistakes: [
      ['My mother, that is a teacher, …', 'My mother, who is a teacher, …', u('У комах — не that.', 'В запятых — не that.')],
    ],
  },
  'Must have / Can’t have': {
    lead: u('Висновок про минуле: must have V3 — напевно було, can’t have V3 — точно не було.', 'Вывод о прошлом: must have V3 — наверняка было, can’t have V3 — точно не было.'),
    leadEx: ['The streets are wet. It {must have rained}.', u('Вулиці мокрі. Напевно, ішов дощ.', 'Улицы мокрые. Наверное, шёл дождь.')],
    who: [{ t: ['@He\nShe\nThey', '{must have}', 'V3'] }, { t: ['@He\nShe\nThey', '{can’t have}', 'V3'] }],
    whoNote: u('Ми не бачили — робимо висновок із фактів.', 'Мы не видели — делаем вывод из фактов.'),
    uses: [
      [u('Майже впевнені — так', 'Почти уверены — да'), 'She must have forgotten.', u('Вона, мабуть, забула.', 'Она, наверное, забыла.')],
      [u('Упевнені — ні', 'Уверены — нет'), 'He can’t have seen us.', u('Він не міг нас бачити.', 'Он не мог нас видеть.')],
    ],
    mistakes: [
      ['He mustn’t have seen us.', 'He can’t have seen us.', u('«Не може бути» — can’t have.', '«Не может быть» — can’t have.')],
    ],
  },
  'Might have / Could have': {
    lead: u('Можливо, у минулому так було: might / could have V3. Ще could have — «міг би, але не зробив».', 'Возможно, в прошлом так было: might / could have V3. Ещё could have — «мог бы, но не сделал».'),
    leadEx: ['She {might have missed} the bus.', u('Можливо, вона спізнилася на автобус.', 'Возможно, она опоздала на автобус.')],
    who: [{ t: ['@He\nShe\nThey', '{might / could have}', 'V3'] }, { t: ['@He\nShe\nThey', '{might not have}', 'V3'] }],
    whoNote: u('could have ще про невикористану можливість: You could have told me!', 'could have ещё о неиспользованной возможности: You could have told me!'),
    uses: [
      [u('Можливо, було', 'Возможно, было'), 'They might have gone home.', u('Можливо, вони пішли додому.', 'Возможно, они ушли домой.')],
      [u('Могли, але ні', 'Могли, но нет'), 'You could have called!', u('Ви могли б подзвонити!', 'Вы могли бы позвонить!')],
    ],
    mistakes: [
      ['She might has missed it.', 'She might have missed it.', u('Після might — have, не has.', 'После might — have, не has.')],
    ],
  },
  'Should have': {
    lead: u('Жаль або докір про минуле: should have V3 — треба було, shouldn’t have — не треба було.', 'Сожаление или упрёк о прошлом: should have V3 — надо было, shouldn’t have — не надо было.'),
    leadEx: ['You {should have told} me.', u('Вам слід було мені сказати.', 'Вам следовало мне сказать.')],
    who: [{ t: ['@I\nYou\nThey', '{should have}', 'V3'] }, { t: ['@I\nYou\nThey', '{shouldn’t have}', 'V3'] }],
    uses: [
      [u('Треба було', 'Надо было'), 'We should have booked a table.', u('Треба було забронювати столик.', 'Надо было забронировать столик.')],
      [u('Не треба було', 'Не надо было'), 'They shouldn’t have left so early.', u('Не варто було їм іти так рано.', 'Не стоило им уходить так рано.')],
    ],
    mistakes: [
      ['You should told me.', 'You should have told me.', u('Про минуле — should have + V3.', 'О прошлом — should have + V3.')],
    ],
  },
  'Wish + Past': {
    lead: u('Хотілося б, щоб зараз було інакше: wish + минулий час.', 'Хотелось бы, чтобы сейчас было иначе: wish + прошедшее время.'),
    leadEx: ['I wish I {had} a car.', u('Шкода, що в мене немає машини.', 'Жаль, что у меня нет машины.')],
    who: [{ t: ['@I\nShe\nThey', 'wish', '{V2 / were / could}'] }],
    whoNote: u('Мова про зараз, хоча форма минула. to be — were для всіх.', 'Речь о сейчас, хотя форма прошедшая. to be — were для всех.'),
    uses: [
      [u('Стан', 'Состояние'), 'I wish I were taller.', u('Хотілося б бути вищим.', 'Хотелось бы быть выше.')],
      [u('Уміння', 'Умение'), 'She wishes she could sing.', u('Вона хотіла б уміти співати.', 'Ей хотелось бы уметь петь.')],
      [u('Скарга', 'Жалоба'), 'I wish you would stop.', u('Хоч би ви перестали.', 'Хоть бы вы перестали.')],
    ],
    mistakes: [
      ['I wish I have a car.', 'I wish I had a car.', u('Після wish про зараз — минула форма.', 'После wish о сейчас — прошедшая форма.')],
    ],
  },
  'Wish + Past Perfect': {
    lead: u('Жаль про минуле: wish + had V3.', 'Сожаление о прошлом: wish + had V3.'),
    leadEx: ['I wish I {had studied} harder.', u('Шкода, що не вийшло вчитися старанніше.', 'Жаль, что не получилось учиться старательнее.')],
    who: [{ t: ['@I\nShe\nThey', 'wish', '{had V3}'] }],
    whoNote: u('Уже сталося — змінити не можна.', 'Уже случилось — изменить нельзя.'),
    uses: [
      [u('Зробили б інакше', 'Сделали бы иначе'), 'We wish we had come earlier.', u('Шкода, що ми не прийшли раніше.', 'Жаль, что мы не пришли раньше.')],
      [u('Не треба було', 'Не надо было'), 'She wishes she hadn’t said that.', u('Їй шкода, що вона це сказала.', 'Ей жаль, что она это сказала.')],
    ],
    mistakes: [
      [u('I wish I studied harder. (про минуле)', 'I wish I studied harder. (о прошлом)'), 'I wish I had studied harder.', u('Про минуле — had V3.', 'О прошлом — had V3.')],
    ],
  },
  'If only': {
    lead: u('Сильніше, ніж wish: «якби ж…». Ті самі форми, що з wish.', 'Сильнее, чем wish: «если бы только…». Те же формы, что с wish.'),
    leadEx: ['{If only} it would stop raining!', u('Хоч би вже перестав дощ!', 'Хоть бы уже перестал дождь!')],
    who: [{ t: ['{If only}', 'V2 / were', w('зараз', 'сейчас', 'now')] }, { t: ['{If only}', 'had V3', w('минуле', 'прошлое', 'past')] }, { t: ['{If only}', 'would V1', w('хочемо змін', 'хотим перемен', 'want a change')] }],
    uses: [
      [u('Зараз', 'Сейчас'), 'If only I knew her number!', u('Знати б її номер!', 'Знать бы её номер!')],
      [u('Минуле', 'Прошлое'), 'If only we had listened!', u('Якби ж ми послухали!', 'Если бы мы только послушали!')],
    ],
    mistakes: [
      ['If only I know…', 'If only I knew…', u('Про зараз — минула форма.', 'О сейчас — прошедшая форма.')],
    ],
  },
  'Have something done': {
    lead: u('Хтось робить це для нас (послуга): have + річ + V3.', 'Кто-то делает это для нас (услуга): have + вещь + V3.'),
    leadEx: ['She {had her hair cut}.', u('Вона підстриглася (у перукаря).', 'Она подстриглась (у парикмахера).')],
    who: [{ t: ['@I\nShe\nThey', '{have}', w('річ', 'вещь', 'thing'), '{V3}'] }],
    whoNote: u('have змінюється за часом: had … done, will have … done, is having … done.', 'have меняется по времени: had … done, will have … done, is having … done.'),
    uses: [
      [u('Послуга', 'Услуга'), 'We had the car repaired.', u('Нам полагодили машину.', 'Нам починили машину.')],
      [u('Плани', 'Планы'), 'I’m having my eyes tested tomorrow.', u('Завтра в мене перевірка зору.', 'Завтра у меня проверка зрения.')],
      [u('Неприємність', 'Неприятность'), 'He had his phone stolen.', u('У нього вкрали телефон.', 'У него украли телефон.')],
    ],
    mistakes: [
      [u('I cut my hair. (у перукаря)', 'I cut my hair. (в парикмахерской)'), 'I had my hair cut.', u('Стриже майстер — have … done.', 'Стрижёт мастер — have … done.')],
      [u('I had repaired my car. (майстер)', 'I had repaired my car. (мастер)'), 'I had my car repaired.', u('Порядок: have + річ + V3.', 'Порядок: have + вещь + V3.')],
    ],
  },
  'Get something done': {
    lead: u('Те саме, що have something done, тільки розмовніше: get + річ + V3.', 'То же, что have something done, только разговорнее: get + вещь + V3.'),
    leadEx: ['I need to {get my phone fixed}.', u('Треба віддати телефон у ремонт.', 'Надо отдать телефон в ремонт.')],
    who: [{ t: ['@I\nShe\nThey', '{get}', w('річ', 'вещь', 'thing'), '{V3}'] }],
    whoNote: u('get часто — коли треба докласти зусиль, щоб це зробили.', 'get часто — когда нужно приложить усилия, чтобы это сделали.'),
    uses: [
      [u('Послуга', 'Услуга'), 'She got her nails done.', u('Вона зробила манікюр.', 'Она сделала маникюр.')],
      [u('Наказ', 'Указание'), 'Get it done by Friday.', u('Зробіть це до п’ятниці.', 'Сделайте это к пятнице.')],
    ],
    mistakes: [
      ['I got fixed my car.', 'I got my car fixed.', u('Річ — між get і V3.', 'Вещь — между get и V3.')],
    ],
  },
  'Would rather': {
    lead: u('Вибір «краще я…»: would rather + дієслово без to. Про іншу людину — would rather + минулий час.', 'Выбор «лучше я…»: would rather + глагол без to. О другом человеке — would rather + прошедшее время.'),
    leadEx: ['I{’d rather} stay home.', u('Я краще залишуся вдома.', 'Я лучше останусь дома.')],
    who: [{ t: ['@I\nShe', '{would rather}', 'V1 (than …)'] }, { t: ['@I', '{would rather}', 'you V2'] }],
    whoNote: u('Скорочено: I’d rather. Заперечення: I’d rather not.', 'Сокращённо: I’d rather. Отрицание: I’d rather not.'),
    uses: [
      [u('Свій вибір', 'Свой выбор'), 'I’d rather walk than take a taxi.', u('Я краще пройдуся, ніж поїду на таксі.', 'Я лучше пройдусь, чем поеду на такси.')],
      [u('Про іншу людину', 'О другом человеке'), 'I’d rather you didn’t smoke here.', u('Краще тут не паліть.', 'Лучше здесь не курите.')],
    ],
    mistakes: [
      ['I’d rather to stay.', 'I’d rather stay.', u('Без to.', 'Без to.')],
      ['I’d rather you don’t smoke.', 'I’d rather you didn’t smoke.', u('Про іншу людину — минула форма.', 'О другом человеке — прошедшая форма.')],
    ],
  },
  'As if / As though': {
    lead: u('«Ніби», «наче»: as if / as though + речення.', '«Как будто», «словно»: as if / as though + предложение.'),
    leadEx: ['He talks {as if} he knew everything.', u('Він говорить так, ніби все знає.', 'Он говорит так, будто всё знает.')],
    who: [{ t: ['look / sound / act', '{as if}', w('речення', 'предложение', 'clause')] }],
    whoNote: u('Неправда або малоймовірно — минула форма: as if he were rich.', 'Неправда или маловероятно — прошедшая форма: as if he were rich.'),
    uses: [
      [u('Схоже на правду', 'Похоже на правду'), 'It looks as if it’s going to rain.', u('Схоже, що буде дощ.', 'Похоже, что будет дождь.')],
      [u('Неправда', 'Неправда'), 'She acts as if she were the boss.', u('Вона поводиться так, ніби вона начальниця.', 'Она ведёт себя так, будто она начальница.')],
    ],
    mistakes: [
      ['It looks like as if…', 'It looks as if…', u('like і as if разом не вживаємо.', 'like и as if вместе не используем.')],
    ],
  },
  'The more … the more': {
    lead: u('«Чим більше…, тим…»: the + порівняльна форма, the + порівняльна форма.', '«Чем больше…, тем…»: the + сравнительная степень, the + сравнительная степень.'),
    leadEx: ['{The more} you practice, {the better} you get.', u('Що більше практикуєтеся, то краще виходить.', 'Чем больше практикуетесь, тем лучше получается.')],
    who: [{ t: ['{The}', '-er / more …', ',', '{the}', '-er / more …'] }],
    whoNote: u('Обидві частини починаються з the.', 'Обе части начинаются с the.'),
    uses: [
      [u('Залежність', 'Зависимость'), 'The sooner, the better.', u('Що раніше, то краще.', 'Чем раньше, тем лучше.')],
      [u('З підметом', 'С подлежащим'), 'The older he gets, the calmer he becomes.', u('Що старшим він стає, то спокійнішим.', 'Чем старше он становится, тем спокойнее.')],
    ],
    mistakes: [
      ['More you study, more you know.', 'The more you study, the more you know.', u('Перед кожною частиною — the.', 'Перед каждой частью — the.')],
    ],
  },
  // ── C1 ──
  'Mixed Conditional': {
    lead: u('Минуле впливає на теперішнє (або навпаки): частини з різних умовних речень.', 'Прошлое влияет на настоящее (или наоборот): части из разных условных предложений.'),
    leadEx: ['If I had taken the job, I {would be} rich now.', u('Якби тоді погодитися на ту роботу, зараз були б гроші.', 'Если бы тогда согласиться на ту работу, сейчас были бы деньги.')],
    who: [{ t: ['If', 'had V3', ',', '{would} V1', w('зараз', 'сейчас', 'now')] }, { t: ['If', 'V2', ',', '{would have} V3', w('тоді', 'тогда', 'then')] }],
    whoNote: u('Дивимося на час кожної частини окремо.', 'Смотрим на время каждой части отдельно.'),
    uses: [
      [u('Минуле → зараз', 'Прошлое → сейчас'), 'If she hadn’t missed the flight, she would be here.', u('Якби вона не спізнилася на рейс, вона була б тут.', 'Если бы она не опоздала на рейс, она была бы здесь.')],
      [u('Завжди → тоді', 'Всегда → тогда'), 'If he were more careful, he wouldn’t have crashed.', u('Якби він був уважніший, не потрапив би в аварію.', 'Если бы он был внимательнее, не попал бы в аварию.')],
    ],
    mistakes: [
      ['If I had studied medicine, I would have been a doctor now.', 'If I had studied medicine, I would be a doctor now.', u('Наслідок зараз — would + V1, не would have.', 'Следствие сейчас — would + V1, не would have.')],
    ],
  },
  'Negative Inversion': {
    lead: u('Для наголосу заперечне слово — на початок, а далі порядок як у питанні.', 'Для выразительности отрицательное слово — в начало, а дальше порядок как в вопросе.'),
    leadEx: ['{Never have I seen} such a view.', u('Ніколи не доводилося бачити такого краєвиду.', 'Никогда не доводилось видеть такого вида.')],
    who: [{ t: ['{Never}', 'have / do', w('підмет + V', 'подлежащее + V', 'subject + V')] }, { t: ['{Not only}', 'is / do', w('підмет + V', 'подлежащее + V', 'subject + V')] }, { t: ['{No sooner}', 'had', w('підмет + V3', 'подлежащее + V3', 'subject + V3')] }],
    whoNote: u('Книжний стиль: промови, статті, література.', 'Книжный стиль: речи, статьи, литература.'),
    uses: [
      [u('Рідко', 'Редко'), 'Rarely do we see such talent.', u('Такий талант трапляється рідко.', 'Такой талант встречается редко.')],
      [u('Не лише', 'Не только'), 'Not only is it cheap, but it’s also fast.', u('Це не лише дешево, а й швидко.', 'Это не только дёшево, но и быстро.')],
      [u('Щойно…, як', 'Едва…, как'), 'No sooner had we arrived than it started raining.', u('Щойно ми приїхали, як пішов дощ.', 'Едва мы приехали, как пошёл дождь.')],
    ],
    mistakes: [
      ['Never I have seen…', 'Never have I seen…', u('Після never — допоміжне перед підметом.', 'После never — вспомогательный перед подлежащим.')],
      ['Not only it is cheap…', 'Not only is it cheap…', u('Перестановка, як у питанні.', 'Перестановка, как в вопросе.')],
    ],
  },
  'It-cleft': {
    lead: u('Виділити головне: It is / was + те, що виділяємо, + that / who + решта.', 'Выделить главное: It is / was + то, что выделяем, + that / who + остальное.'),
    leadEx: ['{It was Anna who} called, not Tom.', u('Дзвонила саме Анна, а не Том.', 'Звонила именно Анна, а не Том.')],
    who: [{ t: ['{It is / was}', 'X', '{that / who}'], tail: '…' }],
    whoNote: u('По-українськи / по-русски — «саме», «якраз», «именно».', 'По-украински / по-русски — «саме», «именно».'),
    uses: [
      [u('Хто', 'Кто'), 'It’s my sister who lives in Paris.', u('Саме моя сестра живе в Парижі.', 'Именно моя сестра живёт в Париже.')],
      [u('Коли', 'Когда'), 'It was in 2010 that we met.', u('Познайомилися ми саме у 2010-му.', 'Познакомились мы именно в 2010-м.')],
    ],
    mistakes: [
      ['It was Anna which called.', 'It was Anna who called.', u('Про людину — who або that.', 'О человеке — who или that.')],
    ],
  },
  'What-cleft': {
    lead: u('Спершу інтрига, потім головне: What + речення + is / was + те, що виділяємо.', 'Сначала интрига, потом главное: What + предложение + is / was + то, что выделяем.'),
    leadEx: ['{What I need is} a vacation.', u('Що мені потрібно — так це відпустка.', 'Что мне нужно — так это отпуск.')],
    who: [{ t: ['{What}', w('підмет + дієслово', 'подлежащее + глагол', 'subject + verb'), '{is / was}', 'X'] }],
    whoNote: u('Про дію: What we did was (to) call the police.', 'О действии: What we did was (to) call the police.'),
    uses: [
      [u('Річ', 'Вещь'), 'What I love is the sea.', u('Що я люблю — так це море.', 'Что я люблю — так это море.')],
      [u('Дія', 'Действие'), 'What she did was leave early.', u('А вона просто пішла раніше.', 'А она просто ушла раньше.')],
    ],
    mistakes: [
      ['That I need is time.', 'What I need is time.', u('Початок — what, не that.', 'Начало — what, не that.')],
    ],
  },
  'Present Participle Clauses': {
    lead: u('Стисло замість «коли / тому що / і»: V-ing на початку або в середині речення.', 'Коротко вместо «когда / потому что / и»: V-ing в начале или в середине предложения.'),
    leadEx: ['{Feeling tired}, she went to bed.', u('Відчуваючи втому, вона пішла спати.', 'Чувствуя усталость, она пошла спать.')],
    who: [{ t: ['{V-ing}', '…,', w('головне речення', 'главное предложение', 'main clause')] }, { t: ['{Having V3}', '…,', w('головне речення', 'главное предложение', 'main clause')] }],
    whoNote: u('Підмет обох частин має бути той самий. Having V3 — спочатку одне, потім інше.', 'Подлежащее обеих частей должно быть одно. Having V3 — сначала одно, потом другое.'),
    uses: [
      [u('Причина', 'Причина'), 'Not knowing the way, we asked a man.', u('Не знаючи дороги, ми запитали в чоловіка.', 'Не зная дороги, мы спросили у мужчины.')],
      [u('Одночасно', 'Одновременно'), 'Walking home, I met Tom.', u('Дорогою додому — зустріч із Томом.', 'По дороге домой — встреча с Томом.')],
      [u('Спершу одне', 'Сначала одно'), 'Having finished, he left.', u('Закінчивши, він пішов.', 'Закончив, он ушёл.')],
    ],
    mistakes: [
      ['Walking home, the rain started.', 'Walking home, I got caught in the rain.', u('Іде людина, а не дощ — підмет має збігатися.', 'Идёт человек, а не дождь — подлежащее должно совпадать.')],
    ],
  },
  'Past Participle Clauses': {
    lead: u('Стисло про те, що зроблено з кимось або чимось: V3 на початку або після іменника.', 'Коротко о том, что сделано с кем-то или чем-то: V3 в начале или после существительного.'),
    leadEx: ['{Built in 1900}, the house is very old.', u('Будинок, збудований у 1900 році, дуже старий.', 'Дом, построенный в 1900 году, очень старый.')],
    who: [{ t: ['{V3}', '…,', w('головне речення', 'главное предложение', 'main clause')] }, { t: [w('іменник', 'существительное', 'noun'), '{V3}', '…'] }],
    whoNote: u('Сенс пасивний: зроблений, написаний, побудований.', 'Смысл пассивный: сделанный, написанный, построенный.'),
    uses: [
      [u('На початку', 'В начале'), 'Shocked by the news, she sat down.', u('Приголомшена новиною, вона сіла.', 'Потрясённая новостью, она села.')],
      [u('Після іменника', 'После существительного'), 'The book written by her became a hit.', u('Книжка, яку вона написала, стала хітом.', 'Книга, которую она написала, стала хитом.')],
    ],
    mistakes: [
      ['Writing in 1950, the book is a classic.', 'Written in 1950, the book is a classic.', u('Книжку написали — пасив, V3.', 'Книгу написали — пассив, V3.')],
    ],
  },
  'Impersonal Passive': {
    lead: u('«Кажуть, що…», «вважається, що…»: It is said that… або підмет + is said to…', '«Говорят, что…», «считается, что…»: It is said that… или подлежащее + is said to…'),
    leadEx: ['{It is said that} he is very rich.', u('Кажуть, що він дуже багатий.', 'Говорят, что он очень богат.')],
    who: [{ t: ['{It is}', 'said / believed / thought', '{that}'], tail: '…' }, { t: [w('підмет', 'подлежащее', 'subject'), '{is}', 'said / believed', '{to V1 / to have V3}'] }],
    whoNote: u('to have V3 — коли мова про минуле: He is said to have left.', 'to have V3 — когда речь о прошлом: He is said to have left.'),
    uses: [
      [u('It is …', 'It is …'), 'It is believed that the fire started at night.', u('Вважають, що пожежа почалася вночі.', 'Считается, что пожар начался ночью.')],
      [u('Через підмет', 'Через подлежащее'), 'She is thought to be in Paris.', u('Вважають, що вона в Парижі.', 'Считается, что она в Париже.')],
    ],
    mistakes: [
      ['He is said that he is rich.', 'He is said to be rich. / It is said that he is rich.', u('Або it … that, або підмет … to.', 'Либо it … that, либо подлежащее … to.')],
    ],
  },
  'Passive Infinitive & Gerund': {
    lead: u('Пасив після інших дієслів: to be V3 або being V3.', 'Пассив после других глаголов: to be V3 или being V3.'),
    leadEx: ['She hates {being told} what to do.', u('Вона не терпить, коли їй указують.', 'Она терпеть не может, когда ей указывают.')],
    who: [{ t: ['want / need / expect', '{to be}', 'V3'] }, { t: ['enjoy / hate / avoid', '{being}', 'V3'] }],
    whoNote: u('Вибір to або -ing — як у звичайних дієслів (Verb + to, Verb + -ing).', 'Выбор to или -ing — как у обычных глаголов (Verb + to, Verb + -ing).'),
    uses: [
      [u('to be V3', 'to be V3'), 'The work needs to be finished today.', u('Роботу треба закінчити сьогодні.', 'Работу нужно закончить сегодня.')],
      [u('being V3', 'being V3'), 'He avoided being seen.', u('Він намагався, щоб його не побачили.', 'Он старался, чтобы его не увидели.')],
    ],
    mistakes: [
      ['I don’t like to be lying to.', 'I don’t like being lied to.', u('Пасив — be + V3: being lied to.', 'Пассив — be + V3: being lied to.')],
    ],
  },
  'It’s time': {
    lead: u('«Час щось робити»: It’s time to V1. З докором «давно пора» — It’s (high) time + минулий час.', '«Пора что-то делать»: It’s time to V1. С упрёком «давно пора» — It’s (high) time + прошедшее время.'),
    leadEx: ['{It’s time} we {went} home.', u('Нам давно пора додому.', 'Нам давно пора домой.')],
    who: [{ t: ['{It’s time}', 'to V1'] }, { t: ['{It’s (high) time}', w('підмет', 'подлежащее', 'subject'), 'V2'] }],
    whoNote: u('Мова про зараз, хоча форма минула.', 'Речь о сейчас, хотя форма прошедшая.'),
    uses: [
      [u('Просто пора', 'Просто пора'), 'It’s time to go.', u('Час іти.', 'Пора идти.')],
      [u('Давно пора', 'Давно пора'), 'It’s high time you found a job.', u('Вам давно час знайти роботу.', 'Вам давно пора найти работу.')],
    ],
    mistakes: [
      ['It’s time we go.', 'It’s time we went.', u('Після підмета — минула форма.', 'После подлежащего — прошедшая форма.')],
    ],
  },
  'Emphatic Do': {
    lead: u('Наголос «справді», «таки»: do / does / did перед дієсловом у ствердженні.', 'Ударение «правда», «всё-таки»: do / does / did перед глаголом в утверждении.'),
    leadEx: ['I {do} like your dress!', u('Мені справді подобається ваша сукня!', 'Мне правда нравится ваше платье!')],
    who: [{ t: ['@I\nYou\nThey', '{do}', 'V1'] }, { t: ['@He\nShe\nIt', '{does}', 'V1'] }, { t: [w('минуле', 'прошлое', 'past'), '{did}', 'V1'] }],
    whoNote: u('Дієслово після do / does / did — у першій формі.', 'Глагол после do / does / did — в первой форме.'),
    uses: [
      [u('Заперечуємо сумнів', 'Возражаем сомнению'), 'We did call you!', u('Ми ж вам дзвонили!', 'Мы же вам звонили!')],
      [u('Ввічливо', 'Вежливо'), 'Do sit down.', u('Сідайте, будь ласка.', 'Садитесь, пожалуйста.')],
    ],
    mistakes: [
      ['She does likes it.', 'She does like it.', u('Після does — без -s.', 'После does — без -s.')],
    ],
  },
  // ── C2 ──
  'Inverted Conditionals': {
    lead: u('Офіційно без if: Should / Were / Had — на початок умови.', 'Официально без if: Should / Were / Had — в начало условия.'),
    leadEx: ['{Had I known}, I would have come.', u('Якби знати заздалегідь — прийшли б.', 'Знать бы заранее — пришли бы.')],
    who: [{ t: ['{Should}', w('підмет + V1', 'подлежащее + V1', 'subject + V1'), '…, will'] }, { t: ['{Were}', w('підмет + …', 'подлежащее + …', 'subject + …'), '…, would'] }, { t: ['{Had}', w('підмет + V3', 'подлежащее + V3', 'subject + V3'), '…, would have'] }],
    whoNote: u('Should = If …, Were = If … were, Had = If … had.', 'Should = If …, Were = If … were, Had = If … had.'),
    uses: [
      [u('Реальна умова', 'Реальное условие'), 'Should you need help, call us.', u('Якщо знадобиться допомога — телефонуйте.', 'Если понадобится помощь — звоните.')],
      [u('Уявна', 'Воображаемое'), 'Were I in your place, I would wait.', u('На вашому місці варто було б почекати.', 'На вашем месте стоило бы подождать.')],
      [u('Минуле', 'Прошлое'), 'Had we left earlier, we wouldn’t have missed it.', u('Якби ми вийшли раніше, не пропустили б.', 'Если бы мы вышли раньше, не пропустили бы.')],
    ],
    mistakes: [
      ['If had I known…', 'Had I known… / If I had known…', u('Або if, або перестановка — не разом.', 'Либо if, либо перестановка — не вместе.')],
    ],
  },
  'Subjunctive': {
    lead: u('Вимога або порада в офіційній мові: suggest / insist / it’s important that + дієслово без змін.', 'Требование или совет в официальной речи: suggest / insist / it’s important that + глагол без изменений.'),
    leadEx: ['They insisted that he {be} present.', u('Вони наполягли, щоб він був присутній.', 'Они настояли, чтобы он присутствовал.')],
    who: [{ t: ['suggest / insist / demand', '{that}', w('підмет', 'подлежащее', 'subject'), '{V1}'] }, { t: ['It’s essential / vital', '{that}', w('підмет', 'подлежащее', 'subject'), '{V1}'] }],
    whoNote: u('Без -s і без змін часу: that she go, that it be.', 'Без -s и без смены времени: that she go, that it be.'),
    uses: [
      [u('Порада', 'Совет'), 'I suggest that she see a doctor.', u('Раджу їй звернутися до лікаря.', 'Советую ей обратиться к врачу.')],
      [u('Вимога', 'Требование'), 'It is vital that everyone arrive on time.', u('Дуже важливо, щоб усі прийшли вчасно.', 'Очень важно, чтобы все пришли вовремя.')],
    ],
    mistakes: [
      [u('I suggest that he goes. (офіційно)', 'I suggest that he goes. (официально)'), 'I suggest that he go.', u('В офіційній мові — без -s.', 'В официальной речи — без -s.')],
    ],
  },
  'So / Such … that': {
    lead: u('Для наголосу so / such … на початок, далі — інверсія: So tired was she that…', 'Для выразительности so / such … в начало, дальше — инверсия: So tired was she that…'),
    leadEx: ['{So strong was} the wind {that} trees fell.', u('Вітер був такий сильний, що падали дерева.', 'Ветер был такой сильный, что падали деревья.')],
    who: [{ t: ['{So}', w('прикметник', 'прилагательное', 'adjective'), 'be … {that}'] }, { t: ['{Such} be', w('іменник … {that}', 'существительное … {that}', 'noun … {that}')] }],
    whoNote: u('Книжний стиль. Звичайний варіант: The wind was so strong that…', 'Книжный стиль. Обычный вариант: The wind was so strong that…'),
    uses: [
      [u('So', 'So'), 'So loud was the music that we left.', u('Музика була така гучна, що ми пішли.', 'Музыка была такой громкой, что мы ушли.')],
      [u('Such', 'Such'), 'Such was his anger that nobody spoke.', u('Він був такий злий, що всі мовчали.', 'Он был так зол, что все молчали.')],
    ],
    mistakes: [
      ['So strong the wind was that…', 'So strong was the wind that…', u('Після so + прикметник — дієслово перед підметом.', 'После so + прилагательное — глагол перед подлежащим.')],
    ],
  },
  'Only / Not until': {
    lead: u('Only when / only after / not until на початку — далі інверсія.', 'Only when / only after / not until в начале — дальше инверсия.'),
    leadEx: ['{Not until} midnight {did} he call.', u('Він подзвонив лише опівночі.', 'Он позвонил только в полночь.')],
    who: [{ t: ['{Only then}', 'did', w('підмет + V', 'подлежащее + V', 'subject + V')] }, { t: ['{Not until} …', 'did', w('підмет + V', 'подлежащее + V', 'subject + V')] }],
    whoNote: u('Інверсія — у головній частині, не одразу після only when.', 'Инверсия — в главной части, не сразу после only when.'),
    uses: [
      [u('Лише тоді', 'Только тогда'), 'Only then did I understand.', u('Лише тоді все стало зрозуміло.', 'Только тогда всё стало понятно.')],
      [u('Лише після', 'Только после'), 'Only after the meeting did they decide.', u('Вони вирішили лише після зустрічі.', 'Они решили только после встречи.')],
    ],
    mistakes: [
      ['Not until midnight he called.', 'Not until midnight did he call.', u('Після not until … — інверсія.', 'После not until … — инверсия.')],
    ],
  },
  'Substitution': {
    lead: u('Щоб не повторюватися: one / ones замість іменника, so / not замість речення, do замість дії.', 'Чтобы не повторяться: one / ones вместо существительного, so / not вместо предложения, do вместо действия.'),
    leadEx: ['— Is it raining? — I think {so}.', u('— Дощ іде? — Здається, так.', '— Дождь идёт? — Кажется, да.')],
    who: [{ t: [w('іменник', 'существительное', 'noun'), '→', '{one / ones}'] }, { t: [w('речення', 'предложение', 'clause'), '→', '{so / not}'] }, { t: [w('дія', 'действие', 'action'), '→', '{do / does / did}'] }],
    whoNote: u('think so / hope so / I’m afraid not / I hope not.', 'think so / hope so / I’m afraid not / I hope not.'),
    uses: [
      [u('one', 'one'), 'I like the red one.', u('Мені подобається червоний.', 'Мне нравится красный.')],
      [u('so / not', 'so / not'), '— Will it rain? — I hope not.', u('— Буде дощ? — Сподіваюся, що ні.', '— Будет дождь? — Надеюсь, нет.')],
      [u('do', 'do'), 'She speaks French better than I do.', u('Вона говорить французькою краще за мене.', 'Она говорит по-французски лучше меня.')],
    ],
    mistakes: [
      ['I don’t hope so.', 'I hope not.', u('Із hope — hope not.', 'С hope — hope not.')],
    ],
  },
  'Ellipsis': {
    lead: u('Пропускаємо те, що й так зрозуміло: лишаємо допоміжне або to.', 'Пропускаем то, что и так понятно: оставляем вспомогательный или to.'),
    leadEx: ['— Can you swim? — Yes, I {can}.', u('— Ви вмієте плавати? — Так, умію.', '— Вы умеете плавать? — Да, умею.')],
    who: [{ t: [w('відповідь', 'ответ', 'answer'), 'I {can}. / She {did}.'] }, { t: ['want / try', 'I’d like {to}.'] }, { t: ['and / but', '… and (she) danced.'] }],
    whoNote: u('Пропускати можна, тільки якщо сенс однозначний.', 'Пропускать можно, только если смысл однозначен.'),
    uses: [
      [u('Коротка відповідь', 'Краткий ответ'), '— Have you finished? — Not yet, I haven’t.', u('— Ви закінчили? — Ще ні.', '— Вы закончили? — Ещё нет.')],
      [u('to замість дії', 'to вместо действия'), '— Come with us! — I’d love to.', u('— Ходімо з нами! — Із задоволенням.', '— Пойдёмте с нами! — С удовольствием.')],
    ],
    mistakes: [
      ['— Do you want to come? — Yes, I want.', '— Yes, I want to.', u('Після want лишаємо to.', 'После want оставляем to.')],
    ],
  },
  'Fronting': {
    lead: u('Для наголосу частину речення переносимо на початок.', 'Для выразительности часть предложения переносим в начало.'),
    leadEx: ['{This} I cannot accept.', u('Із цим я погодитися не можу.', 'С этим я согласиться не могу.')],
    who: [{ t: [w('{додаток}', '{дополнение}', '{object}'), w('підмет + дієслово', 'подлежащее + глагол', 'subject + verb')] }, { t: [w('{місце}', '{место}', '{place}'), w('дієслово + підмет', 'глагол + подлежащее', 'verb + subject')] }],
    whoNote: u('Місце на початку + дієслово руху — підмет у кінці: Here comes the bus.', 'Место в начале + глагол движения — подлежащее в конце: Here comes the bus.'),
    uses: [
      [u('Додаток', 'Дополнение'), 'Strange people they were.', u('Дивні це були люди.', 'Странные это были люди.')],
      [u('Місце', 'Место'), 'On the hill stood a castle.', u('На пагорбі стояв замок.', 'На холме стоял замок.')],
    ],
    mistakes: [
      ['Here the bus comes.', 'Here comes the bus.', u('Після here — дієслово, потім іменник.', 'После here — глагол, потом существительное.')],
    ],
  },
  'Concessive As': {
    lead: u('«Хоч який…»: прикметник + as + підмет + дієслово.', '«Как бы ни…»: прилагательное + as + подлежащее + глагол.'),
    leadEx: ['{Tired as she was}, she kept working.', u('Хоч яка вона була втомлена, працювала далі.', 'Хоть она и устала, но продолжала работать.')],
    who: [{ t: [w('{прикметник}', '{прилагательное}', '{adjective}'), 'as', w('підмет + дієслово', 'подлежащее + глагол', 'subject + verb')] }],
    whoNote: u('= Although she was tired, … Книжний стиль.', '= Although she was tired, … Книжный стиль.'),
    uses: [
      [u('Прикметник', 'Прилагательное'), 'Rich as he is, he isn’t happy.', u('Хоч він і багатий, щастя немає.', 'Хоть он и богат, счастья нет.')],
      [u('Прислівник', 'Наречие'), 'Hard as we tried, we failed.', u('Як ми не старалися, не вийшло.', 'Как мы ни старались, не вышло.')],
    ],
    mistakes: [
      [u('As tired as she was, … (=хоч)', 'As tired as she was, … (=хоть)'), 'Tired as she was, …', u('Без першого as.', 'Без первого as.')],
    ],
  },
  'Nominalization': {
    lead: u('Офіційний стиль: дію називаємо іменником — decide → decision.', 'Официальный стиль: действие называем существительным — decide → decision.'),
    leadEx: ['The {decision} was made quickly.', u('Рішення ухвалили швидко.', 'Решение приняли быстро.')],
    who: [{ t: ['decide', '→', '{decision}'] }, { t: ['improve', '→', '{improvement}'] }, { t: ['fail', '→', '{failure}'] }, { t: ['arrive', '→', '{arrival}'] }],
    whoNote: u('Звучить коротше й об’єктивніше — для статей і звітів.', 'Звучит короче и объективнее — для статей и отчётов.'),
    uses: [
      [u('Звіт', 'Отчёт'), 'There has been an improvement in sales.', u('Продажі покращилися.', 'Продажи улучшились.')],
      [u('Новина', 'Новость'), 'The arrival of the president was delayed.', u('Приїзд президента затримався.', 'Приезд президента задержался.')],
    ],
    mistakes: [
      ['The decide was…', 'The decision was…', u('Після the — іменник.', 'После the — существительное.')],
    ],
  },
  'The fact that': {
    lead: u('Ціле речення як іменник: the fact that + речення.', 'Целое предложение как существительное: the fact that + предложение.'),
    leadEx: ['{The fact that} he lied upset me.', u('Те, що він збрехав, мене засмутило.', 'То, что он солгал, меня расстроило.')],
    who: [{ t: ['{The fact that} …', w('дієслово', 'глагол', 'verb')] }, { t: ['{Despite the fact that}', w('речення', 'предложение', 'clause')] }],
    whoNote: u('Після despite, due to, in spite of не можна просто that — тільки the fact that.', 'После despite, due to, in spite of нельзя просто that — только the fact that.'),
    uses: [
      [u('Як підмет', 'Как подлежащее'), 'The fact that it’s free is a bonus.', u('Те, що це безкоштовно, — плюс.', 'То, что это бесплатно, — плюс.')],
      [u('Після прийменника', 'После предлога'), 'Despite the fact that it rained, we went out.', u('Попри дощ, ми пішли гуляти.', 'Несмотря на дождь, мы пошли гулять.')],
    ],
    mistakes: [
      ['Despite that it rained…', 'Despite the fact that it rained…', u('Після despite — the fact that.', 'После despite — the fact that.')],
    ],
  },
  'Needn’t have / Didn’t need to': {
    lead: u('Не треба було: needn’t have V3 — зробили, а виявилося зайвим; didn’t need to — не треба, тож і не робили.', 'Не нужно было: needn’t have V3 — сделали, а оказалось лишним; didn’t need to — не нужно, поэтому и не делали.'),
    leadEx: ['You {needn’t have brought} food.', u('Не варто було приносити їжу (а ви принесли).', 'Не стоило приносить еду (а вы принесли).')],
    who: [{ t: ['{needn’t have}', 'V3', w('даремно', 'зря', 'unnecessary')] }, { t: ['{didn’t need to}', 'V1', w('не робили', 'не делали', 'not done')] }],
    uses: [
      [u('Зайве', 'Лишнее'), 'We needn’t have hurried.', u('Даремно ми поспішали.', 'Зря мы спешили.')],
      [u('Не треба', 'Не нужно'), 'She didn’t need to work on Monday.', u('У понеділок їй не треба було працювати.', 'В понедельник ей не нужно было работать.')],
    ],
    mistakes: [
      ['I needn’t have go.', 'I needn’t have gone.', u('Після have — V3.', 'После have — V3.')],
    ],
  },
  'Be to': {
    lead: u('Офіційно про план, розклад або наказ: be to + дієслово.', 'Официально о плане, расписании или приказе: be to + глагол.'),
    leadEx: ['The president {is to visit} Kyiv.', u('Президент має відвідати Київ.', 'Президент должен посетить Киев.')],
    who: [{ t: [w('підмет', 'подлежащее', 'subject'), '{am / is / are to}', 'V1'] }, { t: [w('підмет', 'подлежащее', 'subject'), '{was / were to}', 'V1'] }],
    whoNote: u('Часто в новинах і правилах. was to — план у минулому.', 'Часто в новостях и правилах. was to — план в прошлом.'),
    uses: [
      [u('План', 'План'), 'The meeting is to take place on Monday.', u('Зустріч відбудеться в понеділок.', 'Встреча состоится в понедельник.')],
      [u('Наказ', 'Указание'), 'You are to stay here.', u('Ви повинні залишатися тут.', 'Вы должны оставаться здесь.')],
    ],
    mistakes: [
      ['He is to visiting…', 'He is to visit…', u('Після be to — V1.', 'После be to — V1.')],
    ],
  },
  'Spoken Markers': {
    lead: u('Слова, що «склеюють» розмову: well, actually, anyway, I mean, you know.', 'Слова, которые «склеивают» разговор: well, actually, anyway, I mean, you know.'),
    leadEx: ['{Well}, I’m not sure.', u('Ну, не знаю напевно.', 'Ну, не знаю точно.')],
    who: [{ t: ['{well}', w('пауза, «ну»', 'пауза, «ну»', 'a pause, “um”')] }, { t: ['{actually}', w('«насправді», заперечуємо', '«на самом деле», возражаем', '“in fact”, contradicting')] }, { t: ['{anyway}', w('«загалом», повертаємося до теми', '«в общем», возвращаемся к теме', 'back to the topic')] }, { t: ['{I mean}', w('«тобто», уточнюємо', '«то есть», уточняем', '“that is”, clarifying')] }],
    whoNote: u('Тільки в розмові й неофіційних листах.', 'Только в разговоре и неофициальных письмах.'),
    uses: [
      [u('Заперечити', 'Возразить'), 'Actually, the plans have changed.', u('Насправді плани змінилися.', 'Вообще-то планы изменились.')],
      [u('Повернутися до теми', 'Вернуться к теме'), 'Anyway, let’s get back to work.', u('Загалом, повернімося до роботи.', 'В общем, вернёмся к работе.')],
    ],
    mistakes: [
      [u('Actually (=зараз) I live in Riga.', 'Actually (=сейчас) I live in Riga.'), 'Currently I live in Riga.', u('actually — «насправді», а не «зараз».', 'actually — «на самом деле», а не «сейчас».')],
    ],
  },
  'Formal Markers': {
    lead: u('Зв’язки для текстів і листів: however, moreover, therefore, nevertheless.', 'Связки для текстов и писем: however, moreover, therefore, nevertheless.'),
    leadEx: ['It was late. {However}, we continued.', u('Було пізно. Проте ми продовжили.', 'Было поздно. Однако мы продолжили.')],
    who: [{ t: ['{however / nevertheless}', w('але, проте', 'но, однако', 'but')] }, { t: ['{moreover / furthermore}', w('крім того', 'кроме того', 'in addition')] }, { t: ['{therefore / thus}', w('тому', 'поэтому', 'so')] }, { t: ['{in contrast}', w('натомість', 'напротив', 'in contrast')] }],
    whoNote: u('Зазвичай на початку речення, після них — кома.', 'Обычно в начале предложения, после них — запятая.'),
    uses: [
      [u('Протиставлення', 'Противопоставление'), 'The plan is good. Nevertheless, it’s expensive.', u('План гарний. Утім, дорогий.', 'План хороший. Тем не менее, дорогой.')],
      [u('Висновок', 'Вывод'), 'Prices rose. Therefore, sales fell.', u('Ціни зросли. Тому продажі впали.', 'Цены выросли. Поэтому продажи упали.')],
    ],
    mistakes: [
      ['It was late, however we continued.', 'It was late. However, we continued.', u('however — новим реченням або після крапки з комою.', 'however — новым предложением или после точки с запятой.')],
    ],
  },
  'But for / Were it not for': {
    lead: u('«Якби не…»: but for + іменник або were it not for / had it not been for.', '«Если бы не…»: but for + существительное или were it not for / had it not been for.'),
    leadEx: ['{But for} your help, we {would have failed}.', u('Якби не ваша допомога, у нас нічого б не вийшло.', 'Если бы не ваша помощь, у нас ничего бы не вышло.')],
    who: [{ t: ['{But for} X', 'would …'] }, { t: ['{Were it not for} X', 'would V1'] }, { t: ['{Had it not been for} X', 'would have V3'] }],
    whoNote: u('X — іменник. Книжний стиль. Звичайний: If it weren’t for…', 'X — существительное. Книжный стиль. Обычный: If it weren’t for…'),
    uses: [
      [u('Зараз', 'Сейчас'), 'Were it not for the rain, we’d go out.', u('Якби не дощ, ми пішли б гуляти.', 'Если бы не дождь, мы пошли бы гулять.')],
      [u('Минуле', 'Прошлое'), 'Had it not been for him, I would have gotten lost.', u('Якби не він, можна було б заблукати.', 'Если бы не он, можно было бы заблудиться.')],
    ],
    mistakes: [
      ['But for you helped…', 'But for your help…', u('Після but for — іменник, не речення.', 'После but for — существительное, не предложение.')],
    ],
  },
  'Otherwise / Provided that': {
    lead: u('Інші способи умови: otherwise — «інакше», provided / providing that — «за умови що».', 'Другие способы условия: otherwise — «иначе», provided / providing that — «при условии, что».'),
    leadEx: ['Hurry, {otherwise} we’ll be late.', u('Поквапмося, інакше запізнимося.', 'Поторопимся, иначе опоздаем.')],
    who: [{ t: [w('речення', 'предложение', 'clause'), '{otherwise}', w('наслідок', 'следствие', 'result')] }, { t: ['{provided (that) / as long as}', w('умова', 'условие', 'condition'), w('головне', 'главное', 'main clause')] }, { t: ['{unless}', w('умова', 'условие', 'condition'), '= if … not'] }],
    whoNote: u('Після provided / unless — теперішній час, без will.', 'После provided / unless — настоящее время, без will.'),
    uses: [
      [u('Інакше', 'Иначе'), 'Take a map, otherwise you’ll get lost.', u('Візьміть карту, інакше заблукаєте.', 'Возьмите карту, иначе заблудитесь.')],
      [u('За умови', 'При условии'), 'You can go provided you finish your work.', u('Можете йти, якщо закінчите роботу.', 'Можете идти, если закончите работу.')],
      [u('Якщо не', 'Если не'), 'We’ll go unless it rains.', u('Підемо, якщо не буде дощу.', 'Пойдём, если не будет дождя.')],
    ],
    mistakes: [
      ['provided you will finish', 'provided you finish', u('Після provided — без will.', 'После provided — без will.')],
      ['unless it doesn’t rain', 'unless it rains', u('unless уже містить «не».', 'unless уже содержит «не».')],
    ],
  },
  // ── Времена: только вступление и ошибки, остальное — в rule-details.js ──
  'Present Simple': {
    lead: u('Те, що відбувається регулярно або завжди правда.', 'То, что происходит регулярно или всегда правда.'),
    leadEx: ['She {works} every day.', u('Вона працює щодня.', 'Она работает каждый день.')],
    mistakes: [['He work here.', 'He works here.', u('He / she / it — дієслово з -s.', 'He / she / it — глагол с -s.')], ['Do she like it?', 'Does she like it?', u('Із he / she / it — does.', 'С he / she / it — does.')]],
  },
  'Present Continuous': {
    lead: u('Те, що відбувається саме зараз або в цей період.', 'То, что происходит прямо сейчас или в этот период.'),
    leadEx: ['We {are reading} now.', u('Ми зараз читаємо.', 'Мы сейчас читаем.')],
    mistakes: [['I reading now.', 'I am reading now.', u('Без am / is / are не можна.', 'Без am / is / are нельзя.')], ['I am knowing it.', 'I know it.', u('Дієслова стану (know, like) — без -ing.', 'Глаголы состояния (know, like) — без -ing.')]],
  },
  'Present Perfect': {
    lead: u('Минула дія, важливий результат зараз. Коли саме — не кажемо.', 'Прошлое действие, важен результат сейчас. Когда именно — не говорим.'),
    leadEx: ['They {have lost} the keys.', u('Вони загубили ключі (і досі їх немає).', 'Они потеряли ключи (и до сих пор их нет).')],
    mistakes: [['I have seen him yesterday.', 'I saw him yesterday.', u('Є точний час у минулому — Past Simple.', 'Есть точное время в прошлом — Past Simple.')], ['She have finished.', 'She has finished.', u('He / she / it — has.', 'He / she / it — has.')]],
  },
  'Present Perfect Continuous': {
    lead: u('Дія почалася в минулому й триває досі (або щойно закінчилася). Важливо, як довго.', 'Действие началось в прошлом и продолжается до сих пор (или только что закончилось). Важно, как долго.'),
    leadEx: ['We {have been waiting} for an hour.', u('Ми чекаємо вже годину.', 'Мы ждём уже час.')],
    mistakes: [['I am waiting for an hour.', 'I have been waiting for an hour.', u('«Уже стільки часу» — have been + -ing.', '«Уже столько времени» — have been + -ing.')]],
  },
  'Past Simple': {
    lead: u('Закінчена дія в минулому, часто з точним часом.', 'Законченное действие в прошлом, часто с точным временем.'),
    leadEx: ['We {visited} Riga last year.', u('Торік ми були в Ризі.', 'В прошлом году мы были в Риге.')],
    mistakes: [['Did you went?', 'Did you go?', u('Після did — перша форма.', 'После did — первая форма.')], ['He didn’t came.', 'He didn’t come.', u('Минуле показує did, не дієслово.', 'Прошлое показывает did, не глагол.')]],
  },
  'Past Continuous': {
    lead: u('Дія тривала в певний момент минулого — часто її щось перериває.', 'Действие длилось в определённый момент прошлого — часто его что-то прерывает.'),
    leadEx: ['They {were sleeping} when he called.', u('Вони спали, коли він подзвонив.', 'Они спали, когда он позвонил.')],
    mistakes: [['When he called, they slept.', 'When he called, they were sleeping.', u('Процес у той момент — was / were + -ing.', 'Процесс в тот момент — was / were + -ing.')], ['They was sleeping.', 'They were sleeping.', u('You / we / they — were.', 'You / we / they — were.')]],
  },
  'Past Perfect': {
    lead: u('Дія сталася раніше за іншу дію в минулому.', 'Действие случилось раньше другого действия в прошлом.'),
    leadEx: ['The train {had left} when we arrived.', u('Коли ми приїхали, потяг уже пішов.', 'Когда мы приехали, поезд уже ушёл.')],
    mistakes: [['When we arrived, the train left.', 'When we arrived, the train had left.', u('Що сталося раніше — had + V3.', 'Что случилось раньше — had + V3.')]],
  },
  'Past Perfect Continuous': {
    lead: u('Дія тривала якийсь час до моменту в минулому.', 'Действие длилось какое-то время до момента в прошлом.'),
    leadEx: ['She {had been working} for hours before the break.', u('Вона працювала кілька годин до перерви.', 'Она работала несколько часов до перерыва.')],
    mistakes: [['He had been work…', 'He had been working…', u('Після been — -ing.', 'После been — -ing.')]],
  },
  'Future Simple': {
    lead: u('Рішення в момент мовлення, обіцянка або прогноз.', 'Решение в момент речи, обещание или прогноз.'),
    leadEx: ['We {will call} you tomorrow.', u('Ми подзвонимо вам завтра.', 'Мы позвоним вам завтра.')],
    mistakes: [['I will to go.', 'I will go.', u('Після will — без to.', 'После will — без to.')], ['If it will rain, …', 'If it rains, …', u('Після if і when — без will.', 'После if и when — без will.')]],
  },
  'Be going to': {
    lead: u('Заздалегідь вирішений план або те, що от-от станеться.', 'Заранее принятый план или то, что вот-вот случится.'),
    leadEx: ['We {are going to move} in May.', u('У травні ми переїжджаємо (вже вирішено).', 'В мае мы переезжаем (уже решено).')],
    mistakes: [['I going to buy it.', 'I am going to buy it.', u('Потрібне am / is / are.', 'Нужно am / is / are.')]],
  },
  'Future Continuous': {
    lead: u('Дія триватиме в певний момент майбутнього.', 'Действие будет длиться в определённый момент будущего.'),
    leadEx: ['At 8 we {will be having} dinner.', u('О восьмій ми вечерятимемо.', 'В восемь мы будем ужинать.')],
    mistakes: [['I will be work.', 'I will be working.', u('Після will be — -ing.', 'После will be — -ing.')]],
  },
  'Future Perfect': {
    lead: u('Дія завершиться до певного моменту в майбутньому.', 'Действие завершится к определённому моменту в будущем.'),
    leadEx: ['They {will have finished} by Friday.', u('Вони закінчать до п’ятниці.', 'Они закончат к пятнице.')],
    mistakes: [['By Friday we will finish.', 'By Friday we will have finished.', u('«До якогось часу вже» — will have + V3.', '«К какому-то времени уже» — will have + V3.')]],
  },
  'Future Perfect Continuous': {
    lead: u('Скільки часу дія вже триватиме до моменту в майбутньому.', 'Сколько времени действие уже будет длиться к моменту в будущем.'),
    leadEx: ['By June we {will have been living} here for a year.', u('У червні буде рік, як ми тут живемо.', 'В июне будет год, как мы здесь живём.')],
    mistakes: [['will have been live', 'will have been living', u('Після been — -ing.', 'После been — -ing.')]],
  },
  'Future in the Past': {
    lead: u('Майбутнє з погляду минулого: казали, що зроблять. will → would.', 'Будущее с точки зрения прошлого: говорили, что сделают. will → would.'),
    leadEx: ['He said he {would come}.', u('Він сказав, що прийде.', 'Он сказал, что придёт.')],
    mistakes: [['He said he will come.', 'He said he would come.', u('Після said — would.', 'После said — would.')]],
  },
};
