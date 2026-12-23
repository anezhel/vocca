// Языковой пакет: английский. Слова — words.tsv, группы — папка groups/ (все таблицы открываются в Excel, Numbers, Google Таблицах).
//
// Как добавить группу: положите таблицу в groups/ и добавьте строку в список groups ниже.
// Как убрать группу: удалите или закомментируйте её строку (// в начале). Таблицу можно оставить.
// Порядок строк = порядок добірок внутри темы и чипов на 2.2 (в теме в процессе всё равно идут первыми, потом новые, потом пройденные).
//
// type — как выглядит экран группы:
//   'relation'  — слово и связанные с ним слова (синонимы, антонимы, ложные друзья…) — src/groups/relation.js
//   'irregular' — неправильные глаголы с тренажёром трёх форм — src/groups/irregular.js
//   'rule'      — правило грамматики: времена, условные предложения (3.15, 3.16) — src/groups/rule.js; kind — подпись над названием
// chip — подпись-связка между карточками, examples / note — заголовки блоков «Порівняй» и пояснения.

export default {
  id: 'en',
  code: 'EN',
  name: 'English',
  grammar: true,                                        // есть «Граматика» и «Часи» (у латышского пока нет — блоки и ссылка «Граматика» скрыты)
  inLang: { uk: 'англійською', ru: 'по-английски' },   // «Згадай англійською»
  ofLang: { uk: 'англійської', ru: 'английского' },    // «твій рівень англійської»
  files: { words: 'words.tsv' },

  // Вариант английского (Настройки → «Англійська · вимова й слова»). tts — голос телефона для озвучки.
  variants: [
    { id: 'us', name: { uk: 'США', ru: 'США' }, tts: 'en-US' },
    { id: 'uk', name: { uk: 'Британія', ru: 'Британия' }, tts: 'en-GB' },
  ],

  // Темы добірок (19.11.2026): на «Практика» добірки сгруппированы по темам, а не по «В процесі / Нові / Пройдені».
  // section: 'words' — в «Добірки слів», 'grammar' — в «Граматика». Порядок тем — порядок блоков на экране.
  // У каждой группы ниже — topic: id темы. Группа без темы попадёт в блок «Інші добірки».
  // tr — перевод названия темы, подпись в списке уровня (23.12.2026)
  topics: [
    { id: 'verbs', section: 'words', title: { uk: 'Дієслова', ru: 'Глаголы' } },
    { id: 'links', section: 'words', title: { uk: 'Зв’язки слів', ru: 'Связи слов' } },
    { id: 'forms', section: 'words', title: { uk: 'Форми слів', ru: 'Формы слов' } },   // ступені порівняння, неправильна множина (29.11.2026)
    { id: 'phrases', section: 'words', title: { uk: 'Вирази', ru: 'Выражения' } },
    { id: 'confusing', section: 'words', title: { uk: 'Не плутай', ru: 'Не путай' } },
    // list: 'items' — на «Практика» список правил, а не добірок; short: true — без первого слова (Present Simple → Simple)
    // Времена — три темы Present / Past / Future Tense (решение дизайнера, 26.11.2026; раньше одна тема «Часи» с подзаголовками)
    // A1 / A2 (29.11.2026)
    { id: 'to-be', section: 'grammar', title: { uk: 'To be', ru: 'To be' }, tr: { uk: 'Дієслово to be', ru: 'Глагол to be' }, list: 'items', tabs: true },   // табы Am / Is / Are · Was / Were (10.12.2026, Figma 3.16b). tabs: [...] — свои короткие подписи табов по порядку правил (A1, 10.12.2026, Figma 3.16c)
    { id: 'tense-present', section: 'tenses', title: { uk: 'Present Tense', ru: 'Present Tense' }, list: 'items', short: true },
    { id: 'tense-past', section: 'tenses', title: { uk: 'Past Tense', ru: 'Past Tense' }, list: 'items', short: true },
    { id: 'tense-future', section: 'tenses', title: { uk: 'Future Tense', ru: 'Future Tense' }, list: 'items', short: true },
    { id: 'questions', section: 'grammar', title: { uk: 'Questions', ru: 'Questions' }, tr: { uk: 'Питання', ru: 'Вопросы' }, tabs: ['Yes / No', 'Wh-'], list: 'items' },
    { id: 'there-is', section: 'grammar', title: { uk: 'There is / are', ru: 'There is / are' }, tr: { uk: 'Є, знаходиться', ru: 'Есть, находится' }, tabs: ['is / are', 'was / were', 'will be'], list: 'items', labels: ['Present', 'Past', 'Future'] },   // строки по порядку правил — Present / Past / Future (29.11.2026; было There is / There are …)   // есть / был / будет (26.11.2026)
    { id: 'imperative', section: 'grammar', title: { uk: 'Imperative', ru: 'Imperative' }, tr: { uk: 'Наказовий спосіб', ru: 'Повелительное наклонение' }, tabs: ['Imperative', 'Let’s'], list: 'items' },
    { id: 'have-got', section: 'grammar', title: { uk: 'Have got / Would like', ru: 'Have got / Would like' }, tr: { uk: 'Мати / хотілося б', ru: 'Иметь / хотелось бы' }, tabs: ['Have got', 'Would like'], list: 'items' },
    { id: 'possessive', section: 'grammar', title: { uk: 'Possessives', ru: 'Possessives' }, tr: { uk: 'Присвійність', ru: 'Принадлежность' }, tabs: ['’s', 'Whose'], list: 'items' },
    { id: 'adverbs', section: 'grammar', title: { uk: 'Adverbs', ru: 'Adverbs' }, tr: { uk: 'Прислівники', ru: 'Наречия' }, tabs: ['Frequency', 'Manner'], list: 'items', short: 'last' },
    { id: 'conditionals', section: 'grammar', title: { uk: 'Conditionals', ru: 'Conditionals' }, tr: { uk: 'Умовні речення', ru: 'Условные предложения' }, tabs: ['Zero', 'First', 'Second', 'Third', 'Mixed'], list: 'items', short: 'first' },   // заголовок по-английски, как Present Tense; строки — первое слово, без «Conditional»: Zero · First · Second · Third · Mixed (решение дизайнера, 26.11.2026; было «Умовні речення» и «Zero Conditional»…)
    // нові теми (29.11.2026); short: 'last' — останнє слово (Prepositions of Time → Time)
    { id: 'in-on-at', section: 'grammar', title: { uk: 'In / On / At', ru: 'In / On / At' }, tr: { uk: 'Прийменники часу й місця', ru: 'Предлоги времени и места' }, tabs: ['Time', 'Place'], list: 'items', short: 'last' },
    { id: 'articles', section: 'grammar', title: { uk: 'Articles', ru: 'Articles' }, tr: { uk: 'Артиклі', ru: 'Артикли' }, list: 'items', tabs: true },   // одна кнопка «Вчити» — экран с табами A / An · The · No Article (10.12.2026, Figma 3.16a)
    { id: 'modals', section: 'grammar', title: { uk: 'Modal Verbs', ru: 'Modal Verbs' }, tr: { uk: 'Модальні дієслова', ru: 'Модальные глаголы' }, tabs: ['Can', 'Must', 'Should', 'May'], list: 'items' },
    { id: 'countable', section: 'grammar', title: { uk: 'Quantity', ru: 'Quantity' }, tr: { uk: 'Кількість: багато, мало', ru: 'Количество: много, мало' }, tabs: ['Much / Many', 'Some / Any', 'Few / Little'], list: 'items' },
    { id: 'comparison', section: 'grammar', title: { uk: 'Comparison', ru: 'Comparison' }, tr: { uk: 'Порівняння', ru: 'Сравнение' }, tabs: ['Bigger', 'The biggest', 'As big as'], list: 'items' },
    { id: 'passive-reported', section: 'grammar', title: { uk: 'Passive & Reported', ru: 'Passive & Reported' }, tr: { uk: 'Пасив і непряма мова', ru: 'Пассив и косвенная речь' }, tabs: ['Passive', 'Reported'], list: 'items' },
    // B1 и B2 (29.11.2026)
    { id: 'gerund-infinitive', section: 'grammar', title: { uk: '-ing or to', ru: '-ing or to' }, tr: { uk: 'Герундій чи інфінітив', ru: 'Герундий или инфинитив' }, tabs: ['-ing', 'to', '-ing / to'], list: 'items' },
    { id: 'used-to', section: 'grammar', title: { uk: 'Used to', ru: 'Used to' }, tr: { uk: 'Колись / бути звиклим до', ru: 'Раньше / быть привычным к' }, tabs: ['Used to', 'Be used to'], list: 'items' },
    { id: 'relative', section: 'grammar', title: { uk: 'Relative Clauses', ru: 'Relative Clauses' }, tr: { uk: 'Означальні речення', ru: 'Определительные предложения' }, tabs: ['Who / Which', 'Where', 'Non-defining'], list: 'items' },
    { id: 'too-enough', section: 'grammar', title: { uk: 'Too / Enough', ru: 'Too / Enough' }, tr: { uk: 'Занадто / достатньо', ru: 'Слишком / достаточно' }, tabs: ['Too / Enough', 'So / Such'], list: 'items' },
    { id: 'stative', section: 'grammar', title: { uk: 'Stative Verbs', ru: 'Stative Verbs' }, tr: { uk: 'Дієслова стану', ru: 'Глаголы состояния' }, tabs: ['Stative', 'State / Action'], list: 'items' },   // A2 (04.12.2026)
    { id: 'question-tags', section: 'grammar', title: { uk: 'Question Tags', ru: 'Question Tags' }, tr: { uk: 'Питання-хвостики: чи не так?', ru: 'Вопросы-хвостики: не так ли?' }, tabs: true, list: 'items' },
    { id: 'past-modals', section: 'grammar', title: { uk: 'Past Modals', ru: 'Past Modals' }, tr: { uk: 'Модальні дієслова про минуле', ru: 'Модальные глаголы о прошлом' }, tabs: ['Must have', 'Might have', 'Should have'], list: 'items' },
    { id: 'wish', section: 'grammar', title: { uk: 'Wish', ru: 'Wish' }, tr: { uk: 'Бажання й жаль', ru: 'Желания и сожаления' }, tabs: ['Past', 'Past Perfect', 'If only'], list: 'items' },
    { id: 'causative', section: 'grammar', title: { uk: 'Causative', ru: 'Causative' }, tr: { uk: 'Дію виконує хтось інший', ru: 'Действие делает кто-то другой' }, tabs: ['Have done', 'Get done'], list: 'items' },
    { id: 'both-either', section: 'grammar', title: { uk: 'Both / Either', ru: 'Both / Either' }, tr: { uk: 'Обидва / будь-який із двох', ru: 'Оба / любой из двух' }, tabs: ['Both / Either', 'So do I'], list: 'items' },
    { id: 'indirect-questions', section: 'grammar', title: { uk: 'Indirect Questions', ru: 'Indirect Questions' }, tr: { uk: 'Непрямі питання', ru: 'Косвенные вопросы' }, tabs: true, list: 'items' },
    { id: 'had-better', section: 'grammar', title: { uk: 'Better / Rather', ru: 'Better / Rather' }, tr: { uk: 'Краще б / радше', ru: 'Лучше бы / скорее' }, tabs: ['Had better', 'Would rather'], list: 'items' },
    { id: 'all-every', section: 'grammar', title: { uk: 'All / Every / Whole', ru: 'All / Every / Whole' }, tr: { uk: 'Усі / кожен / цілий', ru: 'Все / каждый / целый' }, tabs: ['All / Every', 'Whole'], list: 'items' },
    { id: 'as-if', section: 'grammar', title: { uk: 'As if', ru: 'As if' }, tr: { uk: 'Ніби, наче', ru: 'Как будто' }, tabs: true, list: 'items' },
    // C1 / C2 (30.11.2026)
    { id: 'inversion', section: 'grammar', title: { uk: 'Inversion', ru: 'Inversion' }, tr: { uk: 'Інверсія: зворотний порядок слів', ru: 'Инверсия: обратный порядок слов' }, tabs: ['Negative', 'Conditionals'], list: 'items' },
    { id: 'cleft', section: 'grammar', title: { uk: 'Cleft Sentences', ru: 'Cleft Sentences' }, tr: { uk: 'Виділення частини речення', ru: 'Выделение части предложения' }, tabs: ['It-', 'What-'], list: 'items' },
    { id: 'participle', section: 'grammar', title: { uk: 'Participle Clauses', ru: 'Participle Clauses' }, tr: { uk: 'Дієприкметникові звороти', ru: 'Причастные обороты' }, tabs: ['Present', 'Past'], list: 'items' },
    { id: 'passive-adv', section: 'grammar', title: { uk: 'Advanced Passive', ru: 'Advanced Passive' }, tr: { uk: 'Складний пасив', ru: 'Сложный пассив' }, tabs: ['Impersonal', 'Infinitive'], list: 'items' },
    { id: 'subjunctive', section: 'grammar', title: { uk: 'Subjunctive', ru: 'Subjunctive' }, tr: { uk: 'Умовний спосіб', ru: 'Сослагательное наклонение' }, tabs: ['Subjunctive', 'It’s time'], list: 'items' },
    { id: 'future-past', section: 'grammar', title: { uk: 'Future in the Past', ru: 'Future in the Past' }, tr: { uk: 'Майбутнє в минулому', ru: 'Будущее в прошедшем' }, tabs: true, list: 'items' },
    { id: 'emphasis', section: 'grammar', title: { uk: 'Emphasis', ru: 'Emphasis' }, tr: { uk: 'Підсилення', ru: 'Усиление' }, tabs: ['Do', 'The more'], list: 'items' },
    // C2 (01.12.2026)
    { id: 'advanced-inversion', section: 'grammar', title: { uk: 'Advanced Inversion', ru: 'Advanced Inversion' }, tr: { uk: 'Складна інверсія', ru: 'Сложная инверсия' }, tabs: ['So / Such', 'Only'], list: 'items' },
    { id: 'ellipsis', section: 'grammar', title: { uk: 'Ellipsis & Substitution', ru: 'Ellipsis & Substitution' }, tr: { uk: 'Пропуск і заміна слів', ru: 'Пропуск и замена слов' }, tabs: ['Substitution', 'Ellipsis'], list: 'items' },
    { id: 'fronting', section: 'grammar', title: { uk: 'Fronting', ru: 'Fronting' }, tr: { uk: 'Винесення на початок речення', ru: 'Вынос в начало предложения' }, tabs: ['Fronting', 'As'], list: 'items' },
    { id: 'nominalisation', section: 'grammar', title: { uk: 'Nominalisation', ru: 'Nominalisation' }, tr: { uk: 'Іменник замість дієслова', ru: 'Существительное вместо глагола' }, tabs: ['Nominalisation', 'The fact that'], list: 'items' },
    { id: 'advanced-modals', section: 'grammar', title: { uk: 'Advanced Modals', ru: 'Advanced Modals' }, tr: { uk: 'Складні модальні конструкції', ru: 'Сложные модальные конструкции' }, tabs: ['Needn’t have', 'Be to'], list: 'items' },
    { id: 'discourse', section: 'grammar', title: { uk: 'Discourse Markers', ru: 'Discourse Markers' }, tr: { uk: 'Слова-зв’язки в мовленні', ru: 'Слова-связки в речи' }, tabs: ['Spoken', 'Formal'], list: 'items' },
    { id: 'implied-conditionals', section: 'grammar', title: { uk: 'Implied Conditionals', ru: 'Implied Conditionals' }, tr: { uk: 'Приховані умови', ru: 'Скрытые условия' }, tabs: ['But for', 'Otherwise'], list: 'items' },
    { id: 'grammar', section: 'grammar', title: { uk: 'Pronouns', ru: 'Pronouns' }, tr: { uk: 'Займенники', ru: 'Местоимения' }, direct: true },   // direct — без вложенности: «Вчити» у темы открывает её единственную добірку (10.12.2026)   // заголовки тем «Граматики» — по-английски, в одну строку (29.11.2026; было «Граматичні слова»)
  ],

  // Названия добірок — в одну строку на «Практиці» (решение дизайнера, 01.12.2026): Дієслова з прийменниками → Дієслово + to, at,
  // Нейтральне → формальне → Формальні слова, Британська vs американська → Британія vs США и др.
  groups: [
    // ── verbs
    { id: 'irregular', topic: 'verbs', type: 'irregular', file: 'groups/irregular.tsv',
      title: { uk: '3 форми дієслів', ru: '3 формы глаголов' } },
    { id: 'phrasal', topic: 'verbs', type: 'relation', file: 'groups/phrasal.tsv',
      title: { uk: 'Фразові дієслова', ru: 'Фразовые глаголы' }, chip: { uk: '+ частка', ru: '+ частица' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // ── нові добірки (01.12.2026)
    { id: 'phrasal-nouns', topic: 'verbs', type: 'relation', file: 'groups/phrasal-nouns.tsv', ownExamples: false,
      title: { uk: 'Фразові іменники', ru: 'Слова из фразовых' }, chip: { uk: '→ іменник', ru: '→ существительное' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюється', ru: 'Как образуется' } },
    { id: 'make-do', topic: 'verbs', type: 'relation', file: 'groups/make-do.tsv',
      title: { uk: 'Make, do, take, have', ru: 'Make, do, take, have' }, chip: { uk: '+ з чим уживаємо', ru: '+ с чем употребляем' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чому саме це дієслово', ru: 'Почему именно этот глагол' },
      lessonTitle: { uk: 'Сполучення з {word}', ru: 'Сочетания с {word}' } },   // заголовок карточки в занятии: «Сочетания с do» (06.12.2026)
    // Дієслова з прийменниками (26.11.2026): arrive in / at, listen to, wait for… — не фразові: прийменник не змінює значення
    { id: 'prepositions', topic: 'verbs', type: 'relation', file: 'groups/prepositions.tsv',
      title: { uk: 'Дієслово + to, at', ru: 'Глагол + to, at' }, chip: { uk: '+ прийменник', ru: '+ предлог' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог' } },   // в занятии: «wait + предлог», слово жирным (06.12.2026)
    // ── нові добірки (29.11.2026)
    { id: 'comparatives', topic: 'forms', type: 'relation', file: 'groups/comparatives.tsv',
      title: { uk: 'Ступені порівняння', ru: 'Степени сравнения' }, chip: { uk: '→ ступені', ru: '→ степени' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюється', ru: 'Как образуется' } },
    { id: 'plurals', topic: 'forms', type: 'relation', file: 'groups/plurals.tsv',
      title: { uk: 'Множина-виняток', ru: 'Особое мн. число' }, chip: { uk: '→ множина', ru: '→ множественное' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Правило', ru: 'Правило' } },
    { id: 'numbers', topic: 'forms', type: 'relation', file: 'groups/numbers.tsv',
      title: { uk: 'Числа, дати й час', ru: 'Числа, даты и время' }, chip: { uk: '→ як читати', ru: '→ как читать' },
      // у самих чисел (two → second, twelve, twenty) — «родственные числа»; «как читать» — у годов, дат, времени, цен (07.12.2026)
      chipFor: { words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'twenty', 'hundred', 'thousand'], chip: { uk: '→ споріднені числа', ru: '→ родственные числа' } },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як читати', ru: 'Как читать' },
      lessonNote: false },   // в занятии блок «Як читати» не показываем — повторяет карточки выше (решение дизайнера, 06.12.2026)
    { id: 'affixes', topic: 'forms', type: 'relation', file: 'groups/affixes.tsv', ownExamples: false,
      title: { uk: 'Префікси й суфікси', ru: 'Приставки, суффиксы' }, chip: { uk: '+ слова з ним', ru: '+ слова с ним' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюється', ru: 'Как образуется' } },
    { id: 'adj-prepositions', topic: 'phrases', type: 'relation', file: 'groups/adj-prepositions.tsv',
      title: { uk: 'Прикметник + of, at', ru: 'Прилагательное + of' }, chip: { uk: '+ прийменник', ru: '+ предлог' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог' } },
    { id: 'linkers', topic: 'phrases', type: 'relation', file: 'groups/linkers.tsv',
      title: { uk: 'Слова-зв’язки', ru: 'Слова-связки' }, chip: { uk: '≈ схожі за змістом', ru: '≈ похожие по смыслу' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // ownExamples: false — пример самого слова только из таблицы (у фраз нет строки в words.tsv)
    { id: 'situations', topic: 'phrases', type: 'relation', file: 'groups/situations.tsv', ownExamples: false,
      title: { uk: 'Фрази для ситуацій', ru: 'Фразы для ситуаций' }, chip: { uk: '+ як ще сказати', ru: '+ как ещё сказать' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Коли що казати', ru: 'Когда что говорить' } },
    { id: 'noun-prepositions', topic: 'phrases', type: 'relation', file: 'groups/noun-prepositions.tsv',
      title: { uk: 'Іменник + for, in', ru: 'Существительное + in' }, chip: { uk: '+ прийменник', ru: '+ предлог' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог' } },
    { id: 'intensifiers', topic: 'phrases', type: 'relation', file: 'groups/intensifiers.tsv',
      title: { uk: 'Слова-підсилювачі', ru: 'Слова-усилители' }, chip: { uk: '+ з чим уживають', ru: '+ с чем употребляют' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'З чим уживають', ru: 'С чем употребляют' } },
    { id: 'binomials', topic: 'phrases', type: 'relation', file: 'groups/binomials.tsv', meaning: true, ownExamples: false,
      title: { uk: 'Парні вирази', ru: 'Парные выражения' }, chip: { uk: '= значення', ru: '= значение' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як уживають', ru: 'Как употребляют' } },
    { id: 'hedging', topic: 'phrases', type: 'relation', file: 'groups/hedging.tsv',
      title: { uk: 'Обережні фрази', ru: 'Осторожные фразы' }, chip: { uk: '≈ м’якше', ru: '≈ мягче' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // у британского слова в words.tsv часто другое значение (flat — «плоский», chips — «чипсы»): примеры только из таблицы
    { id: 'british-american', topic: 'confusing', type: 'relation', file: 'groups/british-american.tsv', ownExamples: false,
      title: { uk: 'Британія vs США', ru: 'Британия vs США' }, chip: { uk: '🇺🇸 у США', ru: '🇺🇸 в США' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Де як кажуть', ru: 'Где как говорят' } },
    // ── links
    { id: 'strong-adjectives', topic: 'links', type: 'relation', file: 'groups/strong-adjectives.tsv',
      title: { uk: 'Сильні слова', ru: 'Сильные слова' }, chip: { uk: '↑ сильніше', ru: '↑ сильнее' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'formal', topic: 'links', type: 'relation', file: 'groups/formal.tsv',
      title: { uk: 'Формальні слова', ru: 'Формальные слова' }, chip: { uk: '↗ формальніше', ru: '↗ формальнее' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Де вживають', ru: 'Где употребляют' } },
    { id: 'word-family', topic: 'links', type: 'relation', file: 'groups/word-family.tsv',
      title: { uk: 'Спільнокореневі', ru: 'Однокоренные' }, chip: { uk: '≈ одна родина', ru: '≈ одна семья' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюються', ru: 'Как образуются' } },
    { id: 'synonyms', topic: 'links', type: 'relation', file: 'groups/synonyms.tsv',
      title: { uk: 'Синоніми', ru: 'Синонимы' }, chip: { uk: '≈ синоніми', ru: '≈ синонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'antonyms', topic: 'links', type: 'relation', file: 'groups/antonyms.tsv',
      title: { uk: 'Антоніми', ru: 'Антонимы' }, chip: { uk: '↔ антоніми', ru: '↔ антонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // ── phrases
    { id: 'collocations', topic: 'phrases', type: 'relation', file: 'groups/collocations.tsv',
      title: { uk: 'Сталі вирази', ru: 'Устойчивые фразы' }, chip: { uk: '+ {link}', ru: '+ {link}' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чому {link}', ru: 'Почему {link}' } },
    { id: 'idioms', topic: 'phrases', type: 'relation', file: 'groups/idioms.tsv', meaning: true,
      title: { uk: 'Ідіоми', ru: 'Идиомы' }, chip: { uk: '= насправді', ru: '= на самом деле' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // ── confusing
    { id: 'false-friends', topic: 'confusing', type: 'relation', file: 'groups/false-friends.tsv',
      title: { uk: 'Хибні друзі', ru: 'Ложные друзья' }, chip: { uk: '≠ не плутай', ru: '≠ не путай' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'confusing', topic: 'confusing', type: 'relation', file: 'groups/confusing.tsv',
      title: { uk: 'Слова, які плутають', ru: 'Часто путают' }, chip: { uk: '⇄ не плутай', ru: '⇄ не путай' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Як запам’ятати', ru: 'Как запомнить' } },
    { id: 'similar', topic: 'confusing', type: 'relation', file: 'groups/similar.tsv',
      title: { uk: 'Схожі слова', ru: 'Похожие слова' }, chip: { uk: '≈ звучить схоже', ru: '≈ звучит похоже' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    // ── tenses / conditionals (25.11.2026): экраны правил 3.15 / 3.16
    // ── A1 / A2 (29.11.2026)
    { id: 'to-be', topic: 'to-be', type: 'rule', file: 'groups/to-be.tsv',
      title: { uk: 'Дієслово to be', ru: 'Глагол to be' }, kind: { uk: 'Дієслово', ru: 'Глагол' } },
    { id: 'questions', topic: 'questions', type: 'rule', file: 'groups/questions.tsv',
      title: { uk: 'Питання', ru: 'Вопросы' }, kind: { uk: 'Питання', ru: 'Вопрос' } },
    { id: 'imperative', topic: 'imperative', type: 'rule', file: 'groups/imperative.tsv',
      title: { uk: 'Наказовий спосіб', ru: 'Повелительное наклонение' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'have-got', topic: 'have-got', type: 'rule', file: 'groups/have-got.tsv',
      title: { uk: 'Have got / Would like', ru: 'Have got / Would like' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'possessive', topic: 'possessive', type: 'rule', file: 'groups/possessive.tsv',
      title: { uk: 'Присвійність', ru: 'Принадлежность' }, kind: { uk: 'Присвійність', ru: 'Принадлежность' } },
    { id: 'adverbs', topic: 'adverbs', type: 'rule', file: 'groups/adverbs.tsv',
      title: { uk: 'Прислівники', ru: 'Наречия' }, kind: { uk: 'Прислівник', ru: 'Наречие' } },
    { id: 'tenses-present', topic: 'tense-present', type: 'rule', file: 'groups/tenses-present.tsv',
      title: { uk: 'Теперішні часи', ru: 'Настоящие времена' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'tenses-past', topic: 'tense-past', type: 'rule', file: 'groups/tenses-past.tsv',
      title: { uk: 'Минулі часи', ru: 'Прошедшие времена' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'tenses-future', topic: 'tense-future', type: 'rule', file: 'groups/tenses-future.tsv',
      title: { uk: 'Майбутні часи', ru: 'Будущие времена' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'there-is', topic: 'there-is', type: 'rule', file: 'groups/there-is.tsv',
      title: { uk: 'There is / There are', ru: 'There is / There are' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'conditionals', topic: 'conditionals', type: 'rule', file: 'groups/conditionals.tsv',
      title: { uk: 'Умовні речення', ru: 'Условные предложения' }, kind: { uk: 'Умовне речення', ru: 'Условное предложение' } },
    // ── нові правила (29.11.2026)
    { id: 'in-on-at', topic: 'in-on-at', type: 'rule', file: 'groups/in-on-at.tsv',
      title: { uk: 'In / On / At', ru: 'In / On / At' }, kind: { uk: 'Прийменники', ru: 'Предлоги' } },
    { id: 'articles', topic: 'articles', type: 'rule', file: 'groups/articles.tsv',
      title: { uk: 'Артиклі', ru: 'Артикли' }, kind: { uk: 'Артикль', ru: 'Артикль' } },
    { id: 'modals', topic: 'modals', type: 'rule', file: 'groups/modals.tsv',
      title: { uk: 'Модальні дієслова', ru: 'Модальные глаголы' }, kind: { uk: 'Модальне дієслово', ru: 'Модальный глагол' } },
    { id: 'countable', topic: 'countable', type: 'rule', file: 'groups/countable.tsv',
      title: { uk: 'Злічувані й незлічувані', ru: 'Исчисляемые и неисчисляемые' }, kind: { uk: 'Кількість', ru: 'Количество' } },
    { id: 'comparison', topic: 'comparison', type: 'rule', file: 'groups/comparison.tsv',
      title: { uk: 'Порівняння', ru: 'Сравнение' }, kind: { uk: 'Порівняння', ru: 'Сравнение' } },
    { id: 'passive-reported', topic: 'passive-reported', type: 'rule', file: 'groups/passive-reported.tsv',
      title: { uk: 'Пасив і непряма мова', ru: 'Пассив и косвенная речь' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    // ── B1 / B2 (29.11.2026)
    { id: 'gerund-infinitive', topic: 'gerund-infinitive', type: 'rule', file: 'groups/gerund-infinitive.tsv',
      title: { uk: 'Дієслово + -ing чи to', ru: 'Глагол + -ing или to' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'used-to', topic: 'used-to', type: 'rule', file: 'groups/used-to.tsv',
      title: { uk: 'Used to', ru: 'Used to' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'relative', topic: 'relative', type: 'rule', file: 'groups/relative.tsv',
      title: { uk: 'Підрядні означальні', ru: 'Придаточные определительные' }, kind: { uk: 'Сполучне слово', ru: 'Союзное слово' } },
    { id: 'too-enough', topic: 'too-enough', type: 'rule', file: 'groups/too-enough.tsv',
      title: { uk: 'Too / Enough, So / Such', ru: 'Too / Enough, So / Such' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'stative', topic: 'stative', type: 'rule', file: 'groups/stative.tsv',
      title: { uk: 'Дієслова стану', ru: 'Глаголы состояния' }, kind: { uk: 'Правило', ru: 'Правило' } },
    { id: 'question-tags', topic: 'question-tags', type: 'rule', file: 'groups/question-tags.tsv',
      title: { uk: 'Розділові питання', ru: 'Разделительные вопросы' }, kind: { uk: 'Питання', ru: 'Вопрос' } },
    { id: 'past-modals', topic: 'past-modals', type: 'rule', file: 'groups/past-modals.tsv',
      title: { uk: 'Модальні про минуле', ru: 'Модальные о прошлом' }, kind: { uk: 'Модальне дієслово', ru: 'Модальный глагол' } },
    { id: 'wish', topic: 'wish', type: 'rule', file: 'groups/wish.tsv',
      title: { uk: 'Wish / If only', ru: 'Wish / If only' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'causative', topic: 'causative', type: 'rule', file: 'groups/causative.tsv',
      title: { uk: 'Have something done', ru: 'Have something done' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    // ── B1 / B2, ещё 5 тем (30.11.2026)
    { id: 'both-either', topic: 'both-either', type: 'rule', file: 'groups/both-either.tsv',
      title: { uk: 'Both / Either / Neither', ru: 'Both / Either / Neither' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'indirect-questions', topic: 'indirect-questions', type: 'rule', file: 'groups/indirect-questions.tsv',
      title: { uk: 'Непрямі питання', ru: 'Косвенные вопросы' }, kind: { uk: 'Питання', ru: 'Вопрос' } },
    { id: 'had-better', topic: 'had-better', type: 'rule', file: 'groups/had-better.tsv',
      title: { uk: 'Had better / Would rather', ru: 'Had better / Would rather' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'all-every', topic: 'all-every', type: 'rule', file: 'groups/all-every.tsv',
      title: { uk: 'All / Every / Whole', ru: 'All / Every / Whole' }, kind: { uk: 'Кількість', ru: 'Количество' } },
    { id: 'as-if', topic: 'as-if', type: 'rule', file: 'groups/as-if.tsv',
      title: { uk: 'As if / As though', ru: 'As if / As though' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    // ── C1 / C2 (30.11.2026)
    { id: 'inversion', topic: 'inversion', type: 'rule', file: 'groups/inversion.tsv',
      title: { uk: 'Інверсія', ru: 'Инверсия' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'cleft', topic: 'cleft', type: 'rule', file: 'groups/cleft.tsv',
      title: { uk: 'Виділення в реченні', ru: 'Выделение в предложении' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'participle', topic: 'participle', type: 'rule', file: 'groups/participle.tsv',
      title: { uk: 'Дієприслівникові звороти', ru: 'Деепричастные обороты' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'passive-adv', topic: 'passive-adv', type: 'rule', file: 'groups/passive-adv.tsv',
      title: { uk: 'Складний пасив', ru: 'Сложный пассив' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'subjunctive', topic: 'subjunctive', type: 'rule', file: 'groups/subjunctive.tsv',
      title: { uk: 'Умовний спосіб', ru: 'Сослагательное наклонение' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'future-past', topic: 'future-past', type: 'rule', file: 'groups/future-past.tsv',
      title: { uk: 'Майбутнє в минулому', ru: 'Будущее в прошедшем' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'emphasis', topic: 'emphasis', type: 'rule', file: 'groups/emphasis.tsv',
      title: { uk: 'Підсилення', ru: 'Усиление' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'advanced-inversion', topic: 'advanced-inversion', type: 'rule', file: 'groups/advanced-inversion.tsv',
      title: { uk: 'Розширена інверсія', ru: 'Расширенная инверсия' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'ellipsis', topic: 'ellipsis', type: 'rule', file: 'groups/ellipsis.tsv',
      title: { uk: 'Пропуск і заміна', ru: 'Пропуск и замена' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'fronting', topic: 'fronting', type: 'rule', file: 'groups/fronting.tsv',
      title: { uk: 'Винесення на початок', ru: 'Вынос в начало' }, kind: { uk: 'Конструкція', ru: 'Конструкция' } },
    { id: 'nominalisation', topic: 'nominalisation', type: 'rule', file: 'groups/nominalisation.tsv',
      title: { uk: 'Іменниковий стиль', ru: 'Именной стиль' }, kind: { uk: 'Стиль', ru: 'Стиль' } },
    { id: 'advanced-modals', topic: 'advanced-modals', type: 'rule', file: 'groups/advanced-modals.tsv',
      title: { uk: 'Складні модальні', ru: 'Сложные модальные' }, kind: { uk: 'Модальне', ru: 'Модальное' } },
    { id: 'discourse', topic: 'discourse', type: 'rule', file: 'groups/discourse.tsv',
      title: { uk: 'Дискурсивні маркери', ru: 'Дискурсивные маркеры' }, kind: { uk: 'Зв’язка', ru: 'Связка' } },
    { id: 'implied-conditionals', topic: 'implied-conditionals', type: 'rule', file: 'groups/implied-conditionals.tsv',
      title: { uk: 'Умова без if', ru: 'Условие без if' }, kind: { uk: 'Умовне речення', ru: 'Условное предложение' } },
    // ── grammar
    { id: 'pronouns', topic: 'grammar', type: 'relation', file: 'groups/pronouns.tsv',
      title: { uk: 'Займенники', ru: 'Местоимения' }, chip: { uk: '→ інші форми', ru: '→ другие формы' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Коли яка форма', ru: 'Когда какая форма' } },
  ],

  // Подсказки тренажёра неправильных глаголов (колонка hint в groups/irregular.tsv)
  verbHints: {
    iau: { ru: 'i → a → u, как sing — sang — sung и swim — swam — swum.', uk: 'i → a → u, як sing — sang — sung і swim — swam — swum.' },
    same: { ru: 'Все три формы одинаковые, как cut — cut — cut и put — put — put.', uk: 'Усі три форми однакові, як cut — cut — cut і put — put — put.' },
    ought: { ru: 'Вторая и третья формы на -ought / -aught, как buy — bought — bought и teach — taught — taught.', uk: 'Друга й третя форми на -ought / -aught, як buy — bought — bought і teach — taught — taught.' },
    twin: { ru: 'Вторая и третья формы совпадают, как send — sent — sent и keep — kept — kept.', uk: 'Друга й третя форми збігаються, як send — sent — sent і keep — kept — kept.' },
    aba: { ru: 'Третья форма совпадает с первой, как come — came — come и run — ran — run.', uk: 'Третя форма збігається з першою, як come — came — come і run — ran — run.' },
    en: { ru: 'Третья форма на -en или -n, как take — took — taken и give — gave — given.', uk: 'Третя форма на -en або -n, як take — took — taken і give — gave — given.' },
    own: { ru: '-ew во второй форме и -own / -awn в третьей, как know — knew — known и draw — drew — drawn.', uk: '-ew у другій формі та -own / -awn у третій, як know — knew — known і draw — drew — drawn.' },
    oken: { ru: '-o- во второй форме и -o-…-en в третьей, как speak — spoke — spoken и choose — chose — chosen.', uk: '-o- у другій формі та -o-…-en у третій, як speak — spoke — spoken і choose — chose — chosen.' },
    itten: { ru: '-o- во второй форме и -i-…-en в третьей, как write — wrote — written и drive — drove — driven.', uk: '-o- у другій формі та -i-…-en у третій, як write — wrote — written і drive — drove — driven.' },
    ore: { ru: '-ore во второй форме и -orn в третьей, как wear — wore — worn и tear — tore — torn.', uk: '-ore у другій формі та -orn у третій, як wear — wore — worn і tear — tore — torn.' },
    us: { ru: 'Американский вариант: get — got — gotten, prove — proved — proven.', uk: 'Американський варіант: get — got — gotten, prove — proved — proven.' },
    unique: { ru: 'Особый глагол — формы стоит запомнить целиком.', uk: 'Особливе дієслово — форми варто запам’ятати повністю.' },
  },
};
