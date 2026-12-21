// Языковой пакет: латышский. Включён 11.12.2026 (строка в COURSES, src/content/index.js).
// Слова — words.tsv (A1 — 564 слова, A2 — 690, B1 — 837, B2 — 712, C1 — 1253, C2 — 451 (C1 / C2 — 21.12.2026); переводы и примеры стоит проверить с носителем языка).
// count — для подписи «600+ слів» на экране выбора курса, пока слова не загружены; обновлять вместе с words.tsv.
// Группы добавляются так же, как в английском: таблица в папке groups/ + строка в списке groups (см. src/content/en/pack.js).
export default {
  id: 'lv',
  code: 'LV',
  name: 'Latviešu',
  inflected: true,                                      // слова меняют окончания: примеры добірок узнают слово по основе ([liela] → liels)
  count: 4507,
  tts: 'lv-LV',                                         // голос телефона для озвучки
  inLang: { uk: 'латиською', ru: 'по-латышски' },        // «Згадай латиською»
  ofLang: { uk: 'латиської', ru: 'латышского' },         // «твій рівень латиської»
  files: { words: 'words.tsv' },
  // Темы добірок — как в английском (11.12.2026). «Дієслова»: приставочные глаголы (вместо фразовых) и глагол + предлог.
  topics: [
    { id: 'verbs', section: 'words', title: { uk: 'Дієслова', ru: 'Глаголы' } },
    { id: 'links', section: 'words', title: { uk: 'Зв’язки слів', ru: 'Связи слов' } },
    { id: 'confusing', section: 'words', title: { uk: 'Не плутай', ru: 'Не путай' } },
    // Граматика (21.12.2026): наклонения — одна тема с табами; «Часи» — сетка Pagātne · Tagadne · Nākotne × Vienkāršā · Saliktā
    { id: 'moods', section: 'grammar', title: { uk: 'Izteiksmes', ru: 'Izteiksmes' }, tabs: ['Vēlējuma', 'Vajadzības', 'Pavēles'], list: 'items' },
    { id: 'tense-present', section: 'tenses', title: { uk: 'Tagadne', ru: 'Tagadne' }, list: 'items', labels: ['Vienkāršā', 'Saliktā'] },
    { id: 'tense-past', section: 'tenses', title: { uk: 'Pagātne', ru: 'Pagātne' }, list: 'items', labels: ['Vienkāršā', 'Saliktā'] },
    { id: 'tense-future', section: 'tenses', title: { uk: 'Nākotne', ru: 'Nākotne' }, list: 'items', labels: ['Vienkāršā', 'Saliktā'] },
  ],
  // Экран «Часи» (21.12.2026): переключатель времени и вида; подробные правила — src/content/lv/rule-details.js
  tenseMatrix: { times: [['tense-past', 'Pagātne'], ['tense-present', 'Tagadne'], ['tense-future', 'Nākotne']], aspects: ['Vienkāršā', 'Saliktā'], first: 'Tagadne' },
  groups: [
    { id: 'prefixes', topic: 'verbs', type: 'relation', file: 'groups/prefixes.tsv',
      title: { uk: 'Дієслова з префіксами', ru: 'Глаголы с приставками' }, chip: { uk: '+ префікс', ru: '+ приставка' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'verb-case', topic: 'verbs', type: 'relation', file: 'groups/verb-case.tsv',
      title: { uk: 'Дієслово + прийменник', ru: 'Глагол + предлог' }, chip: { uk: '+ прийменник', ru: '+ предлог' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' },
      lessonTitle: { uk: '{word} + прийменник', ru: '{word} + предлог' } },
    { id: 'word-family', topic: 'links', type: 'relation', file: 'groups/word-family.tsv',
      title: { uk: 'Спільнокореневі', ru: 'Однокоренные' }, chip: { uk: '≈ одна родина', ru: '≈ одна семья' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюються', ru: 'Как образуются' } },
    { id: 'synonyms', topic: 'links', type: 'relation', file: 'groups/synonyms.tsv',
      title: { uk: 'Синоніми', ru: 'Синонимы' }, chip: { uk: '≈ синоніми', ru: '≈ синонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'antonyms', topic: 'links', type: 'relation', file: 'groups/antonyms.tsv',
      title: { uk: 'Антоніми', ru: 'Антонимы' }, chip: { uk: '↔ антоніми', ru: '↔ антонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'confusing', topic: 'confusing', type: 'relation', file: 'groups/confusing.tsv',
      title: { uk: 'Слова, які плутають', ru: 'Часто путают' }, chip: { uk: '⇄ не плутай', ru: '⇄ не путай' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Як запам’ятати', ru: 'Как запомнить' } },
    { id: 'moods', topic: 'moods', type: 'rule', file: 'groups/moods.tsv',
      title: { uk: 'Способи дієслова', ru: 'Наклонения' }, kind: { uk: 'Спосіб дієслова', ru: 'Наклонение' } },
    { id: 'tenses-present', topic: 'tense-present', type: 'rule', file: 'groups/tenses-present.tsv',
      title: { uk: 'Теперішній час', ru: 'Настоящее время' }, tense: true },
    { id: 'tenses-past', topic: 'tense-past', type: 'rule', file: 'groups/tenses-past.tsv',
      title: { uk: 'Минулий час', ru: 'Прошедшее время' }, tense: true },
    { id: 'tenses-future', topic: 'tense-future', type: 'rule', file: 'groups/tenses-future.tsv',
      title: { uk: 'Майбутній час', ru: 'Будущее время' }, tense: true },
  ],
};
