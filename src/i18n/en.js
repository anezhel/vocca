// Interface texts in English (10.12.2026). Keys are the same as in uk.js / ru.js. {n} is replaced with a number.
// The Latvian course is translated into English too. The English course keeps its translations and grammar in Ukrainian or Russian (state.tr).
export default {
  common: {
    ok: 'OK',
    continue: 'Continue', close: 'Close', back: 'Back',
    soon: 'Soon', cancel: 'Cancel', listen: 'Listen', soundOn: 'Turn sound on', soundOff: 'Turn sound off',
    more: 'Show more',
    card: 'Card {n} of {t}', step: 'Step {n} of {t}',   // что читает VoiceOver вместо линии прогресса
  },
  levels: {
    all: 'All levels', many: 'You can pick several levels.',
    A1: 'Beginner', A2: 'Elementary', B1: 'Intermediate', B2: 'Upper intermediate', C1: 'Advanced', C2: 'Proficient',
    desc: { A1: 'Basic everyday words', A2: 'Home, shopping, travel', B1: 'Work, news, opinions', B2: 'Complex topics and idioms', C1: 'Articles, arguments, nuances', C2: 'Literary and precise vocabulary' },
  },
  reminder: {
    daily: 'Every day', time: 'Time', on: 'Turn on reminders', onSub: 'Once a day at the chosen time',
    now: 'now',
  },
  paywall: {
    title: 'Learn without limits', title2: '7 days free', with: 'With a subscription',
    b1: 'All words from A1 to C2', b2: 'All exercises and collections', b3: 'New languages at no extra cost',
    months: 'months', month: 'month', mo: 'mo',
    noteYear: '7 days free, then $29.99 a year. Cancel any time.', noteMonth: '7 days free, then $4.99 a month. Cancel any time.',
    try: 'Try for free', free: 'Continue without a subscription', freeSub: 'A1–A2 — 100 words each, B1–C2 — 50 each',
    footer: 'Restore purchases · Terms · Privacy', soon: 'Payments will come later — everything is free for now',
  },
  practice: { finish: 'Finish' },   // экран “Що тренуємо” убран 22.12.2026 — осталась только “Закінчити” на итоге занятия
  onboarding: {
    courseTitle: 'Which language', courseTitle2: 'shall we learn?',
    hello: 'Hi', setup: 'Choose your', uiLang: 'interface language',
    trTitle: 'Translate words', trTitle2: 'into which language?', trNote: 'Word translations and grammar rules\nwill be in this language',
    levelTitle: 'What’s your', levelTitle2: 'level?', levelA: 'Starting from zero', levelAsub: 'First words and phrases', levelB: 'I know the basics', levelBsub: 'I can keep a conversation going', levelC: 'I’m fluent', levelCsub: 'I need rare words and nuances',
    terms: 'By continuing, you accept the {privacy}', privacyLink: 'Privacy policy',
  },
  today: {
    statLearned: 'words learned', passed: 'Words done\ntoday', statStreak: '{d} in a row', statCourse: 'of the course',
    groupsSub: 'Words and exercises',
    about: '≈ {n} {u}',
    learnWords: 'Learn words', groupsOther: 'Other collections',
    collectionsShort: 'Collections', trainerSub: '10 tasks', trainerTopics: 'By topic', ruleNew: 'Not opened yet', ruleSeen: 'Viewed', ruleSeenOf: 'Viewed: {a} / {b}',
    statsLevels: 'Learned by level',
    grammar: 'Grammar', grammarSub: 'Rules and exercises', tenses: 'Tense table', level: 'Level {l}', trainer: 'Take a test', collections: 'Word collections', stats: 'Progress',
  },
  menu: {
    hideTr: 'Hide translation', showTr: 'Show translation',
    reportTitle: 'What’s wrong?', k_translation: 'Translation', k_example: 'Example', k_grammar: 'Grammar', k_audio: 'Audio', k_other: 'Other',
    reportPh: 'Comment (optional)', send: 'Send', reportDone: 'Thank you! The report is saved',
  },
  lesson: {
    grammar: 'Grammar',
    cardReview: 'Review', meaning: 'Word explanation', difference: 'How they differ', formsLink: '3 verb forms', backToNew: 'Back to new', alreadyKnow: 'I know it', knownToast: 'Added to known words', knownToastMany: 'Added to known words', undo: 'Undo', knownUndone: '{w} — back in new', basicUse: 'Common use', prevWord: 'Previous word', nextWord: 'Next word',
    examples: 'Examples',
    exitTitle: 'Leave the lesson?', exitText: 'Progress is saved.\nWe’ll review the remaining words later.', exit: 'Leave', stay: 'Stay',
  },
  done: {
    level: 'Level {l}', levelAll: 'complete!', levels: 'Levels {l}', levelsAll: 'complete!', learn: 'Learn {l}', add: 'Add {l}',
    course: 'The whole course', courseAll: 'complete!', courseText: '{x} learned. Test yourself so you don’t forget them.',
    few: '{x} left on level {l}. You can add {n}.', fewMany: '{x} left on levels {l}. You can add {n}.',
  },
  groups: {
    nextN: 'Next {x}', repeatSame: 'Repeat this group of words', portionLeftMany: '{x} left in “{title}”. Shall we continue?', allPassedMany: '“{title}” completed.',
    learnedOf: 'Learned: {a} / {b}', allLearned: 'All {n} learned', learn: 'Learn',
    wellDone: 'Keep it up!', ofInGroup: 'of {n} in the group',
    allPassed: 'All words of “{title}” completed.',
    allPassedRules: 'All rules of “{title}” completed.', repeatRules: 'Repeat these rules', portionLeft: '{x} left in “{title}”. Shall we continue?',
  },
  test: { last: '{ok} correct, {t} total', size: '{n} questions', on: '{ok} correct, {k} done, {t} total', go: 'Continue the test' },
  verbs: {
    right: '{n} correct', again: 'Worth reviewing',
    irregular: 'Irregular verb',
    same: 'All forms are the same',
    two: '2 forms are the same',
    diff: '3 forms are different',
  },
  words: {
    filter: 'Filter', statusHead: 'Status', levelHead: 'Level', posHead: 'Part of speech', allLevels: 'All levels', allPos: 'All parts of speech',
    posGroup: { noun: 'Nouns', verb: 'Verbs', adj: 'Adjectives', adv: 'Adverbs', other: 'Other' },
    posShort: { noun: 'n.', verb: 'v.', adj: 'adj.', adv: 'adv.', prep: 'prep.', conj: 'conj.', pron: 'pron.', num: 'num.', det: 'det.', int: 'interj.', phr: 'phrase' },
    posFull: { noun: 'noun', verb: 'verb', adj: 'adjective', adv: 'adverb', prep: 'preposition', conj: 'conjunction', pron: 'pronoun', num: 'number', det: 'determiner', int: 'interjection', phr: 'phrase' },   // для VoiceOver
    title: 'Words', all: 'All', learning: 'Learning', learned: 'Learned', fresh: 'New',
    empty: 'Nothing here yet', search: 'Word, phrase or rule', part: { words: 'Words', grammar: 'Grammar', collections: 'Collections' }, clearSearch: 'Clear search', notFound: 'Nothing found for “{q}”', returnToLearning: 'Back to new', returned: '{w} — back in new', examples: 'Examples',
    returnText: 'The word is learned and no longer shown. Move it back to new? It will appear in lessons again.',
  },
  settings: {
    resetNote: 'Resetting deletes learned words, completed collections and course settings on this device.',
    signIn: 'Sign in', signInSub: 'Progress on all your devices', accountSoon: 'Accounts are coming soon', statsHead: 'Progress', addLang: 'Add language', addLangSoon: 'New languages are coming soon',
    data: 'Data', copy: 'Progress backup', app: 'Lalis', aboutApp: 'About the app', rate: 'Rate on the App Store', rateSoon: 'You can rate Lalis once it is on the App Store', share: 'Share the app', shareText: 'Lalis — learn English and Latvian words and grammar', shareCopied: 'Link copied', support: 'Support', privacy: 'Privacy policy', privacyShort: 'Privacy', aboutTag: 'Words and grammar every day', aboutIntro: '**Lalis** is a few words and one rule instead of long lessons. Step by step you learn **5,800+ English and 4,400+ Latvian words from A1 to C2** and grammar, and regular reviews help them stick.', aboutF1: 'Words and grammar', aboutF1d: 'Words by level, synonym and antonym collections, tenses and rules with examples.', aboutF2: 'Learn at your own pace', aboutF2d: 'The levels, collections and number of words a day are up to you.', aboutF3: 'Regular reviews', aboutF3d: 'Words keep coming back until you mark them as known.', aboutF4: 'Different languages', aboutF4d: 'English and Latvian — switch the course and interface language in Profile.', privacyText: 'Lalis does not collect personal data and needs no account.\nProgress, settings and error reports are stored only on this device and are never sent anywhere.\nThere are no ads and no third-party tracking in the app.\nIf you delete the app or the browser data, your progress will be lost.',
    systemNote: 'System follows your phone’s language and changes with it. If the app doesn’t have that language, it uses English.',
    title: 'Profile', learning: 'Learning', sound: 'Sound', look: 'Appearance', about: 'About',
    appearance: 'Theme', theme: { system: 'System', light: 'Light', dark: 'Dark' }, colors: 'Colors', viewTitle: 'Practice layout', view: { list: 'List', mosaic: 'Mosaic', lenta: 'Ribbon' }, viewSub: { list: 'Sections expand in place', mosaic: 'Color tiles on a separate screen', lenta: 'Swipe the cards sideways' }, themeNote: 'System matches your phone and changes with it.',
    uiLang: 'Interface language', tr: 'Translations', course: 'Course', variant: 'Language variant', levels: 'Levels', relShow: 'Show with a word', relAll: 'All', relNone: 'None',
    reminderTime: 'Reminder time',
    autoplay: 'Read words aloud', off: 'Off', reminders: 'Reminders',
    report: 'Report a mistake', terms: 'Terms of use',
    reset: 'Reset progress', resetTitle: 'Reset progress?', resetText: 'Learned words, completed collections and test results of this course will be deleted, and setup will start from the first step. This can’t be undone.',
    resetYes: 'Reset', version: 'Lalis {v} · free version', noVoice: 'There is no voice for {lang} on this device — words will have no sound.',
  },
  copy: {
    save: 'Save a copy', saveSub: 'A file with your progress and settings', load: 'Restore from a file', loadSub: 'Replaces the progress on this device',
    note: 'The copy has your known words, test results and settings for every language. Save it before you change phones or delete the app.',
    title: 'Restore your progress?', text: 'The copy from {d} has {n} you know, this device has {m}. The progress on this device will be replaced.', yes: 'Restore',
    saved: 'Copy saved', done: 'Progress restored', wrong: 'This is not a Lalis copy. Choose another file.', failed: 'Could not save the copy. Try again.',
  },
  nav: { label: 'Menu', today: 'Practice', stats: 'Progress', words: 'Words', groups: 'Groups', settings: 'Profile' },
  error: 'Couldn’t load the words. Check your internet connection and try again.', retry: 'Try again', loadingNote: 'Loading the words. It takes this long only the first time.',
  grammar: { pickTense: 'Choose a tense', wrong: 'Wrong', right: 'Right', scheme: 'Pattern', who: 'Who — which form', mistakes: 'Common mistake', how: 'How to build it', use: 'When we use it', forms: 'How it is formed', markers: 'Signal words', examples: 'Examples', vs: 'Don’t confuse with {x}' },
  pl: {
    collections: ['collection', 'collections', 'collections'], topics: ['topic', 'topics', 'topics'],
    rules: ['rule', 'rules', 'rules'], mistakes: ['mistake', 'mistakes', 'mistakes'],
    words: ['word', 'words', 'words'], minutes: ['minute', 'minutes', 'minutes'], days: ['day', 'days', 'days'],
    verbs: ['verb', 'verbs', 'verbs'],
  },
};
