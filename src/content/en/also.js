// Что тоже правильно, хотя в подборке этого нет (24.12.2026): такие варианты в тест не берём.
// head — другой глагол перед сочетанием: take a rest и have a rest. tail — другой предлог или частица: angry about и angry at.
// pos — часть речи слов из подборок, которую не подскажут словарь и перевод (posOf в core/gap.js).
export default {
  head: {
    'a rest': 'take have get', 'a break': 'take have get', 'a shower': 'take have get', 'a bath': 'take have', 'a look': 'take have get', 'a nap': 'take have get', 'a seat': 'take have get', 'a walk': 'take have go',
    'a party': 'have throw make', 'a cold': 'catch get have', 'a job': 'get take have', 'a bus': 'take catch get', 'the bus': 'take catch get', 'the train': 'take catch get make', breakfast: 'have get make', exercise: 'do take get', home: 'get go come',
  },
  tail: {
    'angry about': 'at with', 'angry with': 'at', 'surprised at': 'by', 'pleased with': 'about by', 'excited about': 'for', 'bored with': 'of by', 'different from': 'to', 'sorry about': 'for', 'tired of': 'from',
    'attitude to': 'towards', 'attitude towards': 'to', 'experience in': 'with of', 'experience of': 'in with', 'invitation to': 'for', 'damage to': 'on', 'solution to': 'for', 'increase of': 'by', 'answer to': 'for', 'advantage of': 'in',
    'talk to': 'with', 'agree on': 'to', 'think about': 'of', 'think of': 'about', 'worry about': 'for', 'care about': 'for', 'care for': 'about', 'complain about': 'of', 'wait for': 'on',
    'give in': 'up', 'give up': 'in', 'give away': 'out', 'hold on': 'up', 'hold back': 'in', 'fill in': 'out', 'fill out': 'in', 'knock over': 'down off', 'hand in': 'over', 'hand over': 'in', 'look over': 'through', 'look through': 'over',
    'go over': 'through', 'go for': 'with', 'go along with': 'with for', 'come over': 'around along in by', 'drop by': 'in over around', 'set off': 'out', 'set out': 'off', 'put away': 'back', 'put aside': 'away by', 'take out': 'away',
    'get on': 'in into onto', 'get back': 'in', 'get through': 'over by', 'get over': 'through', 'get away': 'out', 'get along with': 'on with', 'get across': 'through', 'fall down': 'over', 'log in': 'on', 'sign in': 'on',
    'speak up': 'out', 'stand by': 'up for with', 'wear out': 'down away', 'burn down': 'up', 'clean up': 'out', 'cool down': 'off', 'cross out': 'off', 'live on': 'off', 'pull over': 'in', 'stick to': 'with',
  },
  pos: {
    noun: 'rubbish timetable silicon broadcaster officer suspect honey peace', adj: 'sorry living yummy soaked away up', adv: 'alone earlier inside outside nowhere', prep: 'over', verb: 'might', int: 'hey bye', num: 'eighth ninth twentieth twenty-first',
    pron: "he i me you she her hers itself we us our they them their these those anyone everybody whose myself yourselves ourselves himself herself themselves my mine your yours they're you're",
  },
};
