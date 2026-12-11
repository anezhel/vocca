// Языковой пакет: латышский. Включён 11.12.2026 (строка в COURSES, src/content/index.js).
// Слова — words.tsv (A1 — 564 слова, A2 — 690, B1 — 837; B2 дописывается; переводы и примеры стоит проверить с носителем языка).
// count — для подписи «600+ слів» на экране выбора курса, пока слова не загружены; обновлять вместе с words.tsv.
// Группы добавляются так же, как в английском: таблица в папке groups/ + строка в списке groups (см. src/content/en/pack.js).
export default {
  id: 'lv',
  code: 'LV',
  name: 'Latviešu',
  inflected: true,                                      // слова меняют окончания: примеры добірок узнают слово по основе ([liela] → liels)
  count: 2112,
  tts: 'lv-LV',                                         // голос телефона для озвучки
  inLang: { uk: 'латиською', ru: 'по-латышски' },        // «Згадай латиською»
  ofLang: { uk: 'латиської', ru: 'латышского' },         // «твій рівень латиської»
  files: { words: 'words.tsv' },
  // Темы добірок — как в английском (11.12.2026): пока одна тема «Зв’язки слів».
  topics: [
    { id: 'links', section: 'words', title: { uk: 'Зв’язки слів', ru: 'Связи слов' } },
  ],
  groups: [
    { id: 'word-family', topic: 'links', type: 'relation', file: 'groups/word-family.tsv',
      title: { uk: 'Спільнокореневі', ru: 'Однокоренные' }, chip: { uk: '≈ одна родина', ru: '≈ одна семья' },
      examples: { uk: 'Приклади', ru: 'Примеры' }, note: { uk: 'Як утворюються', ru: 'Как образуются' } },
    { id: 'synonyms', topic: 'links', type: 'relation', file: 'groups/synonyms.tsv',
      title: { uk: 'Синоніми', ru: 'Синонимы' }, chip: { uk: '≈ синоніми', ru: '≈ синонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
    { id: 'antonyms', topic: 'links', type: 'relation', file: 'groups/antonyms.tsv',
      title: { uk: 'Антоніми', ru: 'Антонимы' }, chip: { uk: '↔ антоніми', ru: '↔ антонимы' },
      examples: { uk: 'Порівняй', ru: 'Сравни' }, note: { uk: 'Чим відрізняються', ru: 'Чем отличаются' } },
  ],
};
