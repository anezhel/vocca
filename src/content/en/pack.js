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
//   'alphabet'  — буквы и правила чтения (3.16b, сейчас у латышского) — src/groups/alphabet.js
// chip — подпись-связка между карточками, examples / note — заголовки блоков «Порівняй» и пояснения.

import also from './also.js';

export default {
  id: 'en',
  code: 'EN',
  count: 5818,   // для подписи «5 800+ слов» на первом запуске, пока слова не загружены; обновлять вместе с words.tsv
  name: 'English',
  grammar: true,                                        // есть «Граматика» и «Часи» (у латышского пока нет — блоки и ссылка «Граматика» скрыты)
  inLang: { uk: 'англійською', ru: 'по-английски', en: 'in English' },   // «Згадай англійською»
  ofLang: { uk: 'англійської', ru: 'английского', en: 'English' },    // «твій рівень англійської»
  files: { words: 'words', tests: 'rule-test.tsv' }, also,

  // Вариант английского (Настройки → «Англійська · вимова й слова»). tts — голос телефона для озвучки.
  variants: [
    { id: 'us', name: { uk: 'США', ru: 'США', en: 'US' }, tts: 'en-US' },
    { id: 'uk', name: { uk: 'Британія', ru: 'Британия', en: 'UK' }, tts: 'en-GB' },
  ],

  // «Таблица времён» (3.15b, лист 3.15h): время и вид. sign — знак вида на шкале (ui/tense-switch.js), forms — один глагол во всех временах, в порядке times
  tenseMatrix: {
    times: [['tense-past', 'Past'], ['tense-present', 'Present'], ['tense-future', 'Future']], first: 'Present Simple',
    kinds: [
      { name: 'Simple', sign: 'dot', forms: ['worked', 'works', 'will work'] },
      { name: 'Continuous', sign: 'bar', forms: ['was working', 'is working', 'will be working'] },
      { name: 'Perfect', sign: 'dot-tick', forms: ['had worked', 'has worked', 'will have worked'] },
      { name: 'Perfect Continuous', sign: 'bar-tick', forms: ['had been working', 'has been working', 'will have been working'] },
    ],
  },

  // Темы добірок (19.11.2026): на «Практика» добірки сгруппированы по темам, а не по «В процесі / Нові / Пройдені».
  // section: 'words' — в «Добірки слів», 'grammar' — в «Граматика». Порядок тем — порядок блоков на экране.
  // У каждой группы ниже — topic: id темы. Группа без темы попадёт в блок «Інші добірки».
  // tr — перевод названия темы, подпись в списке уровня (23.12.2026)
  topics: [
    { id: 'verbs', section: 'words', title: { uk: 'Дієслова', ru: 'Глаголы', en: 'Verbs' } },
    { id: 'links', section: 'words', title: { uk: 'Зв’язки слів', ru: 'Связи слов', en: 'Word links' } },
    { id: 'forms', section: 'words', title: { uk: 'Форми слів', ru: 'Формы слов', en: 'Word forms' } },   // ступені порівняння, неправильна множина (29.11.2026)
    { id: 'phrases', section: 'words', title: { uk: 'Вирази', ru: 'Выражения', en: 'Expressions' } },
    { id: 'confusing', section: 'words', title: { uk: 'Не плутай', ru: 'Не путай', en: 'Don’t confuse' } },
    // list: 'items' — на «Практика» список правил, а не добірок; short: true — без первого слова (Present Simple → Simple)
    // Времена — три темы Present / Past / Future Tense (решение дизайнера, 26.11.2026; раньше одна тема «Часи» с подзаголовками)
    // A1 / A2 (29.11.2026)
    { id: 'to-be', section: 'grammar', title: { uk: 'To be', ru: 'To be' }, tr: { uk: 'Дієслово to be', ru: 'Глагол to be', en: 'The verb to be' }, list: 'items', tabs: true },   // табы Am / Is / Are · Was / Were (10.12.2026, Figma 3.16b). tabs: [...] — свои короткие подписи табов по порядку правил (A1, 10.12.2026, Figma 3.16c)
    { id: 'tense-present', section: 'tenses', title: { uk: 'Present Tense', ru: 'Present Tense' }, list: 'items', short: true },
    { id: 'tense-past', section: 'tenses', title: { uk: 'Past Tense', ru: 'Past Tense' }, list: 'items', short: true },
    { id: 'tense-future', section: 'tenses', title: { uk: 'Future Tense', ru: 'Future Tense' }, list: 'items', short: true },
    { id: 'questions', section: 'grammar', title: { uk: 'Questions', ru: 'Questions' }, tr: { uk: 'Питання', ru: 'Вопросы', en: 'Questions' }, tabs: ['Yes / No', 'Wh-'], list: 'items' },
    { id: 'there-is', section: 'grammar', title: { uk: 'There is / are', ru: 'There is / are' }, tr: { uk: 'Є, знаходиться', ru: 'Есть, находится', en: 'There is, there are' }, tabs: ['is / are', 'was / were', 'will be'], list: 'items', labels: ['Present', 'Past', 'Future'] },   // строки по порядку правил — Present / Past / Future (29.11.2026; было There is / There are …)   // есть / был / будет (26.11.2026)
    { id: 'imperative', section: 'grammar', title: { uk: 'Imperative', ru: 'Imperative' }, tr: { uk: 'Наказовий спосіб', ru: 'Повелительное наклонение', en: 'Imperative' }, tabs: ['Imperative', 'Let’s'], list: 'items' },
    { id: 'have-got', section: 'grammar', title: { uk: 'Have got / Would like', ru: 'Have got / Would like' }, tr: { uk: 'Мати / хотілося б', ru: 'Иметь / хотелось бы', en: 'Have / would like' }, tabs: ['Have got', 'Would like'], list: 'items' },
    { id: 'possessive', section: 'grammar', title: { uk: 'Possessives', ru: 'Possessives' }, tr: { uk: 'Присвійність', ru: 'Принадлежность', en: 'Possession' }, tabs: ['’s', 'Whose'], list: 'items' },
    { id: 'adverbs', section: 'grammar', title: { uk: 'Adverbs', ru: 'Adverbs' }, tr: { uk: 'Прислівники', ru: 'Наречия', en: 'Adverbs' }, tabs: ['Frequency', 'Manner'], list: 'items', short: 'last' },
    { id: 'conditionals', section: 'grammar', title: { uk: 'Conditionals', ru: 'Conditionals' }, tr: { uk: 'Умовні речення', ru: 'Условные предложения', en: 'Conditionals' }, tabs: ['Zero', 'First', 'Second', 'Third', 'Mixed'], list: 'items', short: 'first' },   // заголовок по-английски, как Present Tense; строки — первое слово, без «Conditional»: Zero · First · Second · Third · Mixed (решение дизайнера, 26.11.2026; было «Умовні речення» и «Zero Conditional»…)
    // нові теми (29.11.2026); short: 'last' — останнє слово (Prepositions of Time → Time)
    { id: 'in-on-at', section: 'grammar', title: { uk: 'In / On / At', ru: 'In / On / At' }, tr: { uk: 'Прийменники часу й місця', ru: 'Предлоги времени и места', en: 'Prepositions of time and place' }, tabs: ['Time', 'Place'], list: 'items', short: 'last' },
    { id: 'articles', section: 'grammar', title: { uk: 'Articles', ru: 'Articles' }, tr: { uk: 'Артиклі', ru: 'Артикли', en: 'Articles' }, list: 'items', tabs: true },   // одна кнопка «Вчити» — экран с табами A / An · The · No Article (10.12.2026, Figma 3.16a)
    { id: 'modals', section: 'grammar', title: { uk: 'Modal Verbs', ru: 'Modal Verbs' }, tr: { uk: 'Модальні дієслова', ru: 'Модальные глаголы', en: 'Modal verbs' }, tabs: ['Can', 'Must', 'Should', 'May'], list: 'items' },
    { id: 'countable', section: 'grammar', title: { uk: 'Quantity', ru: 'Quantity' }, tr: { uk: 'Кількість: багато, мало', ru: 'Количество: много, мало', en: 'Quantity: many, few' }, tabs: ['Much / Many', 'Some / Any', 'Few / Little'], list: 'items' },
    { id: 'comparison', section: 'grammar', title: { uk: 'Comparison', ru: 'Comparison' }, tr: { uk: 'Порівняння', ru: 'Сравнение', en: 'Comparison' }, tabs: ['Bigger', 'The biggest', 'As big as'], list: 'items' },
    { id: 'passive-reported', section: 'grammar', title: { uk: 'Passive & Reported', ru: 'Passive & Reported' }, tr: { uk: 'Пасив і непряма мова', ru: 'Пассив и косвенная речь', en: 'Passive and reported speech' }, tabs: ['Passive', 'Reported'], list: 'items' },
    // B1 и B2 (29.11.2026)
    { id: 'gerund-infinitive', section: 'grammar', title: { uk: '-ing or to', ru: '-ing or to' }, tr: { uk: 'Герундій чи інфінітив', ru: 'Герундий или инфинитив', en: 'Gerund or infinitive' }, tabs: ['-ing', 'to', '-ing / to'], list: 'items' },
    { id: 'used-to', section: 'grammar', title: { uk: 'Used to', ru: 'Used to' }, tr: { uk: 'Колись / бути звиклим до', ru: 'Раньше / быть привычным к', en: 'In the past / be used to' }, tabs: ['Used to', 'Be used to'], list: 'items' },
    { id: 'relative', section: 'grammar', title: { uk: 'Relative Clauses', ru: 'Relative Clauses' }, tr: { uk: 'Означальні речення', ru: 'Определительные предложения', en: 'Relative clauses' }, tabs: ['Who / Which', 'Where', 'Non-defining'], list: 'items' },
    { id: 'too-enough', section: 'grammar', title: { uk: 'Too / Enough', ru: 'Too / Enough' }, tr: { uk: 'Занадто / достатньо', ru: 'Слишком / достаточно', en: 'Too much / enough' }, tabs: ['Too / Enough', 'So / Such'], list: 'items' },
    { id: 'stative', section: 'grammar', title: { uk: 'Stative Verbs', ru: 'Stative Verbs' }, tr: { uk: 'Дієслова стану', ru: 'Глаголы состояния', en: 'Stative verbs' }, tabs: ['Stative', 'State / Action'], list: 'items' },   // A2 (04.12.2026)
    { id: 'question-tags', section: 'grammar', title: { uk: 'Question Tags', ru: 'Question Tags' }, tr: { uk: 'Питання-хвостики: чи не так?', ru: 'Вопросы-хвостики: не так ли?', en: 'Tag questions' }, tabs: true, list: 'items' },
    { id: 'past-modals', section: 'grammar', title: { uk: 'Past Modals', ru: 'Past Modals' }, tr: { uk: 'Модальні дієслова про минуле', ru: 'Модальные глаголы о прошлом', en: 'Modal verbs about the past' }, tabs: ['Must have', 'Might have', 'Should have'], list: 'items' },
    { id: 'wish', section: 'grammar', title: { uk: 'Wish', ru: 'Wish' }, tr: { uk: 'Бажання й жаль', ru: 'Желания и сожаления', en: 'Wishes and regrets' }, tabs: ['Past', 'Past Perfect', 'If only'], list: 'items' },
    { id: 'causative', section: 'grammar', title: { uk: 'Causative', ru: 'Causative' }, tr: { uk: 'Дію виконує хтось інший', ru: 'Действие делает кто-то другой', en: 'Someone else does it' }, tabs: ['Have done', 'Get done'], list: 'items' },
    { id: 'both-either', section: 'grammar', title: { uk: 'Both / Either', ru: 'Both / Either' }, tr: { uk: 'Обидва / будь-який із двох', ru: 'Оба / любой из двух', en: 'Both / either of two' }, tabs: ['Both / Either', 'So do I'], list: 'items' },
    { id: 'indirect-questions', section: 'grammar', title: { uk: 'Indirect Questions', ru: 'Indirect Questions' }, tr: { uk: 'Непрямі питання', ru: 'Косвенные вопросы', en: 'Indirect questions' }, tabs: true, list: 'items' },
    { id: 'had-better', section: 'grammar', title: { uk: 'Better / Rather', ru: 'Better / Rather' }, tr: { uk: 'Краще б / радше', ru: 'Лучше бы / скорее', en: 'Better / rather' }, tabs: ['Had better', 'Would rather'], list: 'items' },
    { id: 'all-every', section: 'grammar', title: { uk: 'All / Every / Whole', ru: 'All / Every / Whole' }, tr: { uk: 'Усі / кожен / цілий', ru: 'Все / каждый / целый', en: 'All / every / whole' }, tabs: ['All / Every', 'Whole'], list: 'items' },
    { id: 'as-if', section: 'grammar', title: { uk: 'As if', ru: 'As if' }, tr: { uk: 'Ніби, наче', ru: 'Как будто', en: 'As if' }, tabs: true, list: 'items' },
    // C1 / C2 (30.11.2026)
    { id: 'inversion', section: 'grammar', title: { uk: 'Inversion', ru: 'Inversion' }, tr: { uk: 'Інверсія: зворотний порядок слів', ru: 'Инверсия: обратный порядок слов', en: 'Inversion: reversed word order' }, tabs: ['Negative', 'Conditionals'], list: 'items' },
    { id: 'cleft', section: 'grammar', title: { uk: 'Cleft Sentences', ru: 'Cleft Sentences' }, tr: { uk: 'Виділення частини речення', ru: 'Выделение части предложения', en: 'Highlighting part of a sentence' }, tabs: ['It-', 'What-'], list: 'items' },
    { id: 'participle', section: 'grammar', title: { uk: 'Participle Clauses', ru: 'Participle Clauses' }, tr: { uk: 'Дієприкметникові звороти', ru: 'Причастные обороты', en: 'Participle clauses' }, tabs: ['Present', 'Past'], list: 'items' },
    { id: 'passive-adv', section: 'grammar', title: { uk: 'Advanced Passive', ru: 'Advanced Passive' }, tr: { uk: 'Складний пасив', ru: 'Сложный пассив', en: 'Advanced passive' }, tabs: ['Impersonal', 'Infinitive'], list: 'items' },
    { id: 'subjunctive', section: 'grammar', title: { uk: 'Subjunctive', ru: 'Subjunctive' }, tr: { uk: 'Умовний спосіб', ru: 'Сослагательное наклонение', en: 'Subjunctive' }, tabs: ['Subjunctive', 'It’s time'], list: 'items' },
    { id: 'future-past', section: 'grammar', title: { uk: 'Future in the Past', ru: 'Future in the Past' }, tr: { uk: 'Майбутнє в минулому', ru: 'Будущее в прошедшем', en: 'Future in the past' }, tabs: true, list: 'items' },
    { id: 'emphasis', section: 'grammar', title: { uk: 'Emphasis', ru: 'Emphasis' }, tr: { uk: 'Підсилення', ru: 'Усиление', en: 'Emphasis' }, tabs: ['Do', 'The more'], list: 'items' },
    // C2 (01.12.2026)
    { id: 'advanced-inversion', section: 'grammar', title: { uk: 'Advanced Inversion', ru: 'Advanced Inversion' }, tr: { uk: 'Складна інверсія', ru: 'Сложная инверсия', en: 'Advanced inversion' }, tabs: ['So / Such', 'Only'], list: 'items' },
    { id: 'ellipsis', section: 'grammar', title: { uk: 'Ellipsis & Substitution', ru: 'Ellipsis & Substitution' }, tr: { uk: 'Пропуск і заміна слів', ru: 'Пропуск и замена слов', en: 'Leaving out and replacing words' }, tabs: ['Substitution', 'Ellipsis'], list: 'items' },
    { id: 'fronting', section: 'grammar', title: { uk: 'Fronting', ru: 'Fronting' }, tr: { uk: 'Винесення на початок речення', ru: 'Вынос в начало предложения', en: 'Moving to the front' }, tabs: ['Fronting', 'As'], list: 'items' },
    { id: 'nominalisation', section: 'grammar', title: { uk: 'Nominalization', ru: 'Nominalization' }, tr: { uk: 'Іменник замість дієслова', ru: 'Существительное вместо глагола', en: 'Noun instead of a verb' }, tabs: ['Nominalization', 'The fact that'], list: 'items' },
    { id: 'advanced-modals', section: 'grammar', title: { uk: 'Advanced Modals', ru: 'Advanced Modals' }, tr: { uk: 'Складні модальні конструкції', ru: 'Сложные модальные конструкции', en: 'Advanced modal structures' }, tabs: ['Needn’t have', 'Be to'], list: 'items' },
    { id: 'discourse', section: 'grammar', title: { uk: 'Discourse Markers', ru: 'Discourse Markers' }, tr: { uk: 'Слова-зв’язки в мовленні', ru: 'Слова-связки в речи', en: 'Linking words in speech' }, tabs: ['Spoken', 'Formal'], list: 'items' },
    { id: 'implied-conditionals', section: 'grammar', title: { uk: 'Implied Conditionals', ru: 'Implied Conditionals' }, tr: { uk: 'Приховані умови', ru: 'Скрытые условия', en: 'Hidden conditions' }, tabs: ['But for', 'Otherwise'], list: 'items' },
    { id: 'grammar', section: 'grammar', title: { uk: 'Pronouns', ru: 'Pronouns' }, tr: { uk: 'Займенники', ru: 'Местоимения', en: 'Pronouns' }, direct: true },   // direct — без вложенности: «Вчити» у темы открывает её единственную добірку (10.12.2026)   // заголовки тем «Граматики» — по-английски, в одну строку (29.11.2026; было «Граматичні слова»)
  ],

  // Названия добірок — в одну строку на «Практиці» (решение дизайнера, 01.12.2026): Дієслова з прийменниками → Дієслово + to, at,
  // Нейтральне → формальне → Формальні слова, Британська vs американська → Британія vs США и др.
  groups: [
    // ── verbs
    { id: 'irregular', topic: 'verbs', type: 'irregular', file: 'groups/irregular.tsv',
      title: { uk: '3 форми дієслів', ru: '3 формы глаголов', en: '3 verb forms' } },
    { id: 'phrasal', topic: 'verbs', type: 'relation', file: 'groups/phrasal.tsv',
      title: { uk: 'Фразові дієслова', ru: 'Фразовые глаголы', en: 'Phrasal verbs' }, chip: { uk: '+ частка', ru: '+ частица', en: '+ particle' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // ── нові добірки (01.12.2026)
    { id: 'phrasal-nouns', topic: 'verbs', type: 'relation', file: 'groups/phrasal-nouns.tsv', ownExamples: false,
      title: { uk: 'Фразові іменники', ru: 'Слова из фразовых', en: 'Phrasal nouns' }, chip: { uk: '→ іменник', ru: '→ существительное', en: '→ noun' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як утворюється', ru: 'Как образуется', en: 'How it is formed' } },
    { id: 'make-do', topic: 'verbs', type: 'relation', file: 'groups/make-do.tsv',
      title: { uk: 'Make, do, take, have', ru: 'Make, do, take, have' }, chip: { uk: '+ з чим уживаємо', ru: '+ с чем употребляем', en: '+ used with' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чому саме це дієслово', ru: 'Почему именно этот глагол', en: 'Why this verb' },
      lessonTitle: { uk: 'Сполучення з {word}', ru: 'Сочетания с {word}', en: 'Combinations with {word}' } },   // заголовок карточки в занятии: «Сочетания с do» (06.12.2026)
    // Дієслова з прийменниками (26.11.2026): arrive in / at, listen to, wait for… — не фразові: прийменник не змінює значення
    { id: 'prepositions', topic: 'verbs', type: 'relation', file: 'groups/prepositions.tsv',
      title: { uk: 'Дієслово + to, at', ru: 'Глагол + to, at', en: 'Verb + to, at' }, chip: { uk: '+ прийменник', ru: '+ предлог', en: '+ preposition' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог', en: '{word} + preposition' } },   // в занятии: «wait + предлог», слово жирным (06.12.2026)
    // ── нові добірки (29.11.2026)
    { id: 'comparatives', topic: 'forms', type: 'relation', file: 'groups/comparatives.tsv',
      title: { uk: 'Ступені порівняння', ru: 'Степени сравнения', en: 'Degrees of comparison' }, chip: { uk: '→ ступені', ru: '→ степени', en: '→ degrees' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як утворюється', ru: 'Как образуется', en: 'How it is formed' } },
    { id: 'plurals', topic: 'forms', type: 'relation', file: 'groups/plurals.tsv',
      title: { uk: 'Множина-виняток', ru: 'Особое мн. число', en: 'Irregular plurals' }, chip: { uk: '→ множина', ru: '→ множественное', en: '→ plural' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Правило', ru: 'Правило', en: 'Rule' } },
    { id: 'numbers', topic: 'forms', type: 'relation', file: 'groups/numbers.tsv',
      title: { uk: 'Числа, дати й час', ru: 'Числа, даты и время', en: 'Numbers, dates and time' }, chip: { uk: '→ як читати', ru: '→ как читать', en: '→ how to read it' },
      // у самих чисел (two → second, twelve, twenty) — «родственные числа»; «как читать» — у годов, дат, времени, цен (07.12.2026)
      chipFor: { words: ['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'twenty', 'hundred', 'thousand'], chip: { uk: '→ споріднені числа', ru: '→ родственные числа', en: '→ related numbers' } },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як читати', ru: 'Как читать', en: 'How to read it' },
      lessonNote: false },   // в занятии блок «Як читати» не показываем — повторяет карточки выше (решение дизайнера, 06.12.2026)
    { id: 'affixes', topic: 'forms', type: 'relation', file: 'groups/affixes.tsv', ownExamples: false,
      title: { uk: 'Префікси й суфікси', ru: 'Приставки, суффиксы', en: 'Prefixes and suffixes' }, chip: { uk: '+ слова з ним', ru: '+ слова с ним', en: '+ words with it' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як утворюється', ru: 'Как образуется', en: 'How it is formed' } },
    { id: 'adj-prepositions', topic: 'phrases', type: 'relation', file: 'groups/adj-prepositions.tsv',
      title: { uk: 'Прикметник + of, at', ru: 'Прилагательное + of', en: 'Adjective + of, at' }, chip: { uk: '+ прийменник', ru: '+ предлог', en: '+ preposition' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог', en: '{word} + preposition' } },
    { id: 'linkers', topic: 'phrases', type: 'relation', file: 'groups/linkers.tsv',
      title: { uk: 'Слова-зв’язки', ru: 'Слова-связки', en: 'Linking words' }, chip: { uk: '≈ схожі за змістом', ru: '≈ похожие по смыслу', en: '≈ similar in meaning' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // ownExamples: false — пример самого слова только из таблицы (у фраз нет строки в words.tsv)
    { id: 'situations', topic: 'phrases', type: 'relation', file: 'groups/situations.tsv', ownExamples: false,
      title: { uk: 'Фрази для ситуацій', ru: 'Фразы для ситуаций', en: 'Phrases for situations' }, chip: { uk: '+ як ще сказати', ru: '+ как ещё сказать', en: '+ other ways to say it' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Коли що казати', ru: 'Когда что говорить', en: 'When to say which' } },
    { id: 'noun-prepositions', topic: 'phrases', type: 'relation', file: 'groups/noun-prepositions.tsv',
      title: { uk: 'Іменник + for, in', ru: 'Существительное + in', en: 'Noun + for, in' }, chip: { uk: '+ прийменник', ru: '+ предлог', en: '+ preposition' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог', en: '{word} + preposition' } },
    { id: 'intensifiers', topic: 'phrases', type: 'relation', file: 'groups/intensifiers.tsv',
      title: { uk: 'Слова-підсилювачі', ru: 'Слова-усилители', en: 'Intensifiers' }, chip: { uk: '+ з чим уживають', ru: '+ с чем употребляют', en: '+ used with' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'З чим уживають', ru: 'С чем употребляют', en: 'Used with' } },
    { id: 'binomials', topic: 'phrases', type: 'relation', file: 'groups/binomials.tsv', meaning: true, ownExamples: false,
      title: { uk: 'Парні вирази', ru: 'Парные выражения', en: 'Paired expressions' }, chip: { uk: '= значення', ru: '= значение', en: '= meaning' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як уживають', ru: 'Как употребляют', en: 'How it is used' } },
    { id: 'hedging', topic: 'phrases', type: 'relation', file: 'groups/hedging.tsv',
      title: { uk: 'Обережні фрази', ru: 'Осторожные фразы', en: 'Cautious phrases' }, chip: { uk: '≈ м’якше', ru: '≈ мягче', en: '≈ softer' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // у британского слова в words.tsv часто другое значение (flat — «плоский», chips — «чипсы»): примеры только из таблицы
    { id: 'british-american', topic: 'confusing', type: 'relation', file: 'groups/british-american.tsv', ownExamples: false,
      title: { uk: 'Британія vs США', ru: 'Британия vs США', en: 'British vs American' }, chip: { uk: '🇺🇸 у США', ru: '🇺🇸 в США', en: '🇺🇸 in the US' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Де як кажуть', ru: 'Где как говорят', en: 'Where they say it' } },
    // ── links
    { id: 'strong-adjectives', topic: 'links', type: 'relation', file: 'groups/strong-adjectives.tsv',
      title: { uk: 'Сильні слова', ru: 'Сильные слова', en: 'Strong words' }, chip: { uk: '↑ сильніше', ru: '↑ сильнее', en: '↑ stronger' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    { id: 'formal', topic: 'links', type: 'relation', file: 'groups/formal.tsv',
      title: { uk: 'Формальні слова', ru: 'Формальные слова', en: 'Formal words' }, chip: { uk: '↗ формальніше', ru: '↗ формальнее', en: '↗ more formal' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Де вживають', ru: 'Где употребляют', en: 'Where it is used' } },
    { id: 'word-family', topic: 'links', type: 'relation', file: 'groups/word-family.tsv',
      title: { uk: 'Спільнокореневі', ru: 'Однокоренные', en: 'Word families' }, chip: { uk: '≈ одна родина', ru: '≈ одна семья', en: '≈ same family' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Як утворюються', ru: 'Как образуются', en: 'How they are formed' } },
    { id: 'synonyms', topic: 'links', type: 'relation', file: 'groups/synonyms.tsv',
      title: { uk: 'Синоніми', ru: 'Синонимы', en: 'Synonyms' }, chip: { uk: '≈ синоніми', ru: '≈ синонимы', en: '≈ synonyms' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    { id: 'antonyms', topic: 'links', type: 'relation', file: 'groups/antonyms.tsv',
      title: { uk: 'Антоніми', ru: 'Антонимы', en: 'Antonyms' }, chip: { uk: '↔ антоніми', ru: '↔ антонимы', en: '↔ antonyms' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // ── phrases
    { id: 'collocations', topic: 'phrases', type: 'relation', file: 'groups/collocations.tsv',
      title: { uk: 'Сталі вирази', ru: 'Устойчивые фразы', en: 'Set phrases' }, chip: { uk: '+ {link}', ru: '+ {link}' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чому {link}', ru: 'Почему {link}', en: 'Why {link}' } },
    { id: 'idioms', topic: 'phrases', type: 'relation', file: 'groups/idioms.tsv', meaning: true,
      title: { uk: 'Ідіоми', ru: 'Идиомы', en: 'Idioms' }, chip: { uk: '= насправді', ru: '= на самом деле', en: '= actually' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // ── confusing
    { id: 'false-friends', topic: 'confusing', type: 'relation', file: 'groups/false-friends.tsv',
      title: { uk: 'Хибні друзі', ru: 'Ложные друзья', en: 'False friends' }, chip: { uk: '≠ не плутай', ru: '≠ не путай', en: '≠ don’t confuse' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    { id: 'confusing', topic: 'confusing', type: 'relation', file: 'groups/confusing.tsv',
      title: { uk: 'Слова, які плутають', ru: 'Часто путают', en: 'Confusing words' }, chip: { uk: '⇄ не плутай', ru: '⇄ не путай', en: '⇄ don’t confuse' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Як запам’ятати', ru: 'Как запомнить', en: 'How to remember' } },
    { id: 'similar', topic: 'confusing', type: 'relation', file: 'groups/similar.tsv',
      title: { uk: 'Схожі слова', ru: 'Похожие слова', en: 'Similar words' }, chip: { uk: '≈ звучить схоже', ru: '≈ звучит похоже', en: '≈ sounds similar' },
      examples: { uk: 'Порівняй', ru: 'Сравни', en: 'Compare' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются', en: 'How they differ' } },
    // ── tenses / conditionals (25.11.2026): экраны правил 3.15 / 3.16
    // ── A1 / A2 (29.11.2026)
    { id: 'to-be', topic: 'to-be', type: 'rule', file: 'groups/to-be.tsv',
      title: { uk: 'Дієслово to be', ru: 'Глагол to be', en: 'The verb to be' }, kind: { uk: 'Дієслово', ru: 'Глагол', en: 'Verb' } },
    { id: 'questions', topic: 'questions', type: 'rule', file: 'groups/questions.tsv',
      title: { uk: 'Питання', ru: 'Вопросы', en: 'Questions' }, kind: { uk: 'Питання', ru: 'Вопрос', en: 'Questions' } },
    { id: 'imperative', topic: 'imperative', type: 'rule', file: 'groups/imperative.tsv',
      title: { uk: 'Наказовий спосіб', ru: 'Повелительное наклонение', en: 'Imperative' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'have-got', topic: 'have-got', type: 'rule', file: 'groups/have-got.tsv',
      title: { uk: 'Have got / Would like', ru: 'Have got / Would like' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'possessive', topic: 'possessive', type: 'rule', file: 'groups/possessive.tsv',
      title: { uk: 'Присвійність', ru: 'Принадлежность', en: 'Possession' }, kind: { uk: 'Присвійність', ru: 'Принадлежность', en: 'Possession' } },
    { id: 'adverbs', topic: 'adverbs', type: 'rule', file: 'groups/adverbs.tsv',
      title: { uk: 'Прислівники', ru: 'Наречия', en: 'Adverbs' }, kind: { uk: 'Прислівник', ru: 'Наречие', en: 'Adverb' } },
    { id: 'tenses-present', topic: 'tense-present', type: 'rule', file: 'groups/tenses-present.tsv',
      title: { uk: 'Теперішні часи', ru: 'Настоящие времена', en: 'Present tenses' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'tenses-past', topic: 'tense-past', type: 'rule', file: 'groups/tenses-past.tsv',
      title: { uk: 'Минулі часи', ru: 'Прошедшие времена', en: 'Past tenses' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'tenses-future', topic: 'tense-future', type: 'rule', file: 'groups/tenses-future.tsv',
      title: { uk: 'Майбутні часи', ru: 'Будущие времена', en: 'Future tenses' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'there-is', topic: 'there-is', type: 'rule', file: 'groups/there-is.tsv',
      title: { uk: 'There is / There are', ru: 'There is / There are' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'conditionals', topic: 'conditionals', type: 'rule', file: 'groups/conditionals.tsv',
      title: { uk: 'Умовні речення', ru: 'Условные предложения', en: 'Conditionals' }, kind: { uk: 'Умовне речення', ru: 'Условное предложение', en: 'Conditional' } },
    // ── нові правила (29.11.2026)
    { id: 'in-on-at', topic: 'in-on-at', type: 'rule', file: 'groups/in-on-at.tsv',
      title: { uk: 'In / On / At', ru: 'In / On / At' }, kind: { uk: 'Прийменники', ru: 'Предлоги', en: 'Prepositions' } },
    { id: 'articles', topic: 'articles', type: 'rule', file: 'groups/articles.tsv',
      title: { uk: 'Артиклі', ru: 'Артикли', en: 'Articles' }, kind: { uk: 'Артикль', ru: 'Артикль', en: 'Article' } },
    { id: 'modals', topic: 'modals', type: 'rule', file: 'groups/modals.tsv',
      title: { uk: 'Модальні дієслова', ru: 'Модальные глаголы', en: 'Modal verbs' }, kind: { uk: 'Модальне дієслово', ru: 'Модальный глагол', en: 'Modal verb' } },
    { id: 'countable', topic: 'countable', type: 'rule', file: 'groups/countable.tsv',
      title: { uk: 'Злічувані й незлічувані', ru: 'Исчисляемые и неисчисляемые', en: 'Countable and uncountable' }, kind: { uk: 'Кількість', ru: 'Количество', en: 'Quantity' } },
    { id: 'comparison', topic: 'comparison', type: 'rule', file: 'groups/comparison.tsv',
      title: { uk: 'Порівняння', ru: 'Сравнение', en: 'Comparison' }, kind: { uk: 'Порівняння', ru: 'Сравнение', en: 'Comparison' } },
    { id: 'passive-reported', topic: 'passive-reported', type: 'rule', file: 'groups/passive-reported.tsv',
      title: { uk: 'Пасив і непряма мова', ru: 'Пассив и косвенная речь', en: 'Passive and reported speech' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    // ── B1 / B2 (29.11.2026)
    { id: 'gerund-infinitive', topic: 'gerund-infinitive', type: 'rule', file: 'groups/gerund-infinitive.tsv',
      title: { uk: 'Дієслово + -ing чи to', ru: 'Глагол + -ing или to', en: 'Verb + -ing or to' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'used-to', topic: 'used-to', type: 'rule', file: 'groups/used-to.tsv',
      title: { uk: 'Used to', ru: 'Used to' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'relative', topic: 'relative', type: 'rule', file: 'groups/relative.tsv',
      title: { uk: 'Підрядні означальні', ru: 'Придаточные определительные', en: 'Relative clauses' }, kind: { uk: 'Сполучне слово', ru: 'Союзное слово', en: 'Linking word' } },
    { id: 'too-enough', topic: 'too-enough', type: 'rule', file: 'groups/too-enough.tsv',
      title: { uk: 'Too / Enough, So / Such', ru: 'Too / Enough, So / Such' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'stative', topic: 'stative', type: 'rule', file: 'groups/stative.tsv',
      title: { uk: 'Дієслова стану', ru: 'Глаголы состояния', en: 'Stative verbs' }, kind: { uk: 'Правило', ru: 'Правило', en: 'Rule' } },
    { id: 'question-tags', topic: 'question-tags', type: 'rule', file: 'groups/question-tags.tsv',
      title: { uk: 'Розділові питання', ru: 'Разделительные вопросы', en: 'Question tags' }, kind: { uk: 'Питання', ru: 'Вопрос', en: 'Questions' } },
    { id: 'past-modals', topic: 'past-modals', type: 'rule', file: 'groups/past-modals.tsv',
      title: { uk: 'Модальні про минуле', ru: 'Модальные о прошлом', en: 'Past modals' }, kind: { uk: 'Модальне дієслово', ru: 'Модальный глагол', en: 'Modal verb' } },
    { id: 'wish', topic: 'wish', type: 'rule', file: 'groups/wish.tsv',
      title: { uk: 'Wish / If only', ru: 'Wish / If only' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'causative', topic: 'causative', type: 'rule', file: 'groups/causative.tsv',
      title: { uk: 'Have something done', ru: 'Have something done' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    // ── B1 / B2, ещё 5 тем (30.11.2026)
    { id: 'both-either', topic: 'both-either', type: 'rule', file: 'groups/both-either.tsv',
      title: { uk: 'Both / Either / Neither', ru: 'Both / Either / Neither' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'indirect-questions', topic: 'indirect-questions', type: 'rule', file: 'groups/indirect-questions.tsv',
      title: { uk: 'Непрямі питання', ru: 'Косвенные вопросы', en: 'Indirect questions' }, kind: { uk: 'Питання', ru: 'Вопрос', en: 'Questions' } },
    { id: 'had-better', topic: 'had-better', type: 'rule', file: 'groups/had-better.tsv',
      title: { uk: 'Had better / Would rather', ru: 'Had better / Would rather' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'all-every', topic: 'all-every', type: 'rule', file: 'groups/all-every.tsv',
      title: { uk: 'All / Every / Whole', ru: 'All / Every / Whole' }, kind: { uk: 'Кількість', ru: 'Количество', en: 'Quantity' } },
    { id: 'as-if', topic: 'as-if', type: 'rule', file: 'groups/as-if.tsv',
      title: { uk: 'As if / As though', ru: 'As if / As though' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    // ── C1 / C2 (30.11.2026)
    { id: 'inversion', topic: 'inversion', type: 'rule', file: 'groups/inversion.tsv',
      title: { uk: 'Інверсія', ru: 'Инверсия', en: 'Inversion' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'cleft', topic: 'cleft', type: 'rule', file: 'groups/cleft.tsv',
      title: { uk: 'Виділення в реченні', ru: 'Выделение в предложении', en: 'Cleft sentences' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'participle', topic: 'participle', type: 'rule', file: 'groups/participle.tsv',
      title: { uk: 'Дієприслівникові звороти', ru: 'Деепричастные обороты', en: 'Participle clauses' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'passive-adv', topic: 'passive-adv', type: 'rule', file: 'groups/passive-adv.tsv',
      title: { uk: 'Складний пасив', ru: 'Сложный пассив', en: 'Advanced passive' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'subjunctive', topic: 'subjunctive', type: 'rule', file: 'groups/subjunctive.tsv',
      title: { uk: 'Умовний спосіб', ru: 'Сослагательное наклонение', en: 'Subjunctive' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'future-past', topic: 'future-past', type: 'rule', file: 'groups/future-past.tsv',
      title: { uk: 'Майбутнє в минулому', ru: 'Будущее в прошедшем', en: 'Future in the past' }, tense: true },   // без метки «Час» у уровня; в карточке — «… Tense» (11.12.2026)
    { id: 'emphasis', topic: 'emphasis', type: 'rule', file: 'groups/emphasis.tsv',
      title: { uk: 'Підсилення', ru: 'Усиление', en: 'Emphasis' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'advanced-inversion', topic: 'advanced-inversion', type: 'rule', file: 'groups/advanced-inversion.tsv',
      title: { uk: 'Розширена інверсія', ru: 'Расширенная инверсия', en: 'Advanced inversion' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'ellipsis', topic: 'ellipsis', type: 'rule', file: 'groups/ellipsis.tsv',
      title: { uk: 'Пропуск і заміна', ru: 'Пропуск и замена', en: 'Ellipsis and substitution' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'fronting', topic: 'fronting', type: 'rule', file: 'groups/fronting.tsv',
      title: { uk: 'Винесення на початок', ru: 'Вынос в начало', en: 'Fronting' }, kind: { uk: 'Конструкція', ru: 'Конструкция', en: 'Structure' } },
    { id: 'nominalisation', topic: 'nominalisation', type: 'rule', file: 'groups/nominalisation.tsv',
      title: { uk: 'Іменниковий стиль', ru: 'Именной стиль', en: 'Nominal style' }, kind: { uk: 'Стиль', ru: 'Стиль', en: 'Style' } },
    { id: 'advanced-modals', topic: 'advanced-modals', type: 'rule', file: 'groups/advanced-modals.tsv',
      title: { uk: 'Складні модальні', ru: 'Сложные модальные', en: 'Advanced modals' }, kind: { uk: 'Модальне', ru: 'Модальное', en: 'Modal' } },
    { id: 'discourse', topic: 'discourse', type: 'rule', file: 'groups/discourse.tsv',
      title: { uk: 'Дискурсивні маркери', ru: 'Дискурсивные маркеры', en: 'Discourse markers' }, kind: { uk: 'Зв’язка', ru: 'Связка', en: 'Linker' } },
    { id: 'implied-conditionals', topic: 'implied-conditionals', type: 'rule', file: 'groups/implied-conditionals.tsv',
      title: { uk: 'Умова без if', ru: 'Условие без if', en: 'Conditions without if' }, kind: { uk: 'Умовне речення', ru: 'Условное предложение', en: 'Conditional' } },
    // ── grammar
    { id: 'pronouns', topic: 'grammar', type: 'relation', file: 'groups/pronouns.tsv',
      title: { uk: 'Займенники', ru: 'Местоимения', en: 'Pronouns' }, chip: { uk: '→ інші форми', ru: '→ другие формы', en: '→ other forms' },
      examples: { uk: 'Приклади', ru: 'Примеры', en: 'Examples' }, note: { uk: 'Коли яка форма', ru: 'Когда какая форма', en: 'Which form when' } },
  ],

  // «Как запомнить» в тесте «3 формы глаголов» (колонка hint в groups/irregular.tsv)
  verbHints: {
    iau: { ru: 'i → a → u, как sing — sang — sung и swim — swam — swum.', uk: 'i → a → u, як sing — sang — sung і swim — swam — swum.', en: 'i → a → u, like sing — sang — sung and swim — swam — swum.' },
    same: { ru: 'Все три формы одинаковые, как cut — cut — cut и put — put — put.', uk: 'Усі три форми однакові, як cut — cut — cut і put — put — put.', en: 'All three forms are the same, like cut — cut — cut and put — put — put.' },
    ought: { ru: 'Вторая и третья формы на -ought / -aught, как buy — bought — bought и teach — taught — taught.', uk: 'Друга й третя форми на -ought / -aught, як buy — bought — bought і teach — taught — taught.', en: 'The second and third forms end in -ought / -aught, like buy — bought — bought and teach — taught — taught.' },
    twin: { ru: 'Вторая и третья формы совпадают, как send — sent — sent и keep — kept — kept.', uk: 'Друга й третя форми збігаються, як send — sent — sent і keep — kept — kept.', en: 'The second and third forms are the same, like send — sent — sent and keep — kept — kept.' },
    aba: { ru: 'Третья форма совпадает с первой, как come — came — come и run — ran — run.', uk: 'Третя форма збігається з першою, як come — came — come і run — ran — run.', en: 'The third form is the same as the first, like come — came — come and run — ran — run.' },
    en: { ru: 'Третья форма на -en или -n, как take — took — taken и give — gave — given.', uk: 'Третя форма на -en або -n, як take — took — taken і give — gave — given.', en: 'The third form ends in -en or -n, like take — took — taken and give — gave — given.' },
    own: { ru: '-ew во второй форме и -own / -awn в третьей, как know — knew — known и draw — drew — drawn.', uk: '-ew у другій формі та -own / -awn у третій, як know — knew — known і draw — drew — drawn.', en: '-ew in the second form and -own / -awn in the third, like know — knew — known and draw — drew — drawn.' },
    oken: { ru: '-o- во второй форме и -o-…-en в третьей, как speak — spoke — spoken и choose — chose — chosen.', uk: '-o- у другій формі та -o-…-en у третій, як speak — spoke — spoken і choose — chose — chosen.', en: '-o- in the second form and -o-…-en in the third, like speak — spoke — spoken and choose — chose — chosen.' },
    itten: { ru: '-o- во второй форме и -i-…-en в третьей, как write — wrote — written и drive — drove — driven.', uk: '-o- у другій формі та -i-…-en у третій, як write — wrote — written і drive — drove — driven.', en: '-o- in the second form and -i-…-en in the third, like write — wrote — written and drive — drove — driven.' },
    idden: { ru: 'Третья форма — это вторая + -en, как bite — bit — bitten и hide — hid — hidden.', uk: 'Третя форма — це друга + -en, як bite — bit — bitten і hide — hid — hidden.', en: 'The third form is the second one plus -en, like bite — bit — bitten and hide — hid — hidden.' },
    ore: { ru: '-ore во второй форме и -orn в третьей, как wear — wore — worn и tear — tore — torn.', uk: '-ore у другій формі та -orn у третій, як wear — wore — worn і tear — tore — torn.', en: '-ore in the second form and -orn in the third, like wear — wore — worn and tear — tore — torn.' },
    us: { ru: 'Американский вариант: get — got — gotten, prove — proved — proven.', uk: 'Американський варіант: get — got — gotten, prove — proved — proven.', en: 'American forms, like get — got — gotten and prove — proved — proven.' },
    unique: { ru: 'Особый глагол — формы стоит запомнить целиком.', uk: 'Особливе дієслово — форми варто запам’ятати повністю.', en: 'A special verb. It is best to learn its forms as a set.' },
  },
};
