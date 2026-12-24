// На выбранных уровнях новых слов не осталось (24.12.2026, Figma 2.5a, 2.5b). Раньше здесь было «Слов нет», и человек,
// который выучил весь уровень, сам искал в настройках, что делать дальше. Вид — как у первого запуска (Start).
import { html, useState } from '../../lib/preact-htm.js';
import { LEVELS } from '../content/index.js';
import { t, pn } from '../i18n/index.js';
import { learnPrefs, levelsLeft, addLevel } from '../core/session.js';
import { Button } from '../ui/kit.js';
import { Start, StartRow } from './onboarding.js';

// A1, A2, B1 → «A1–B1»; A1, B2 → «A1, B2»
export const range = (ls) => (ls.length > 1 && ls.every((l, i) => LEVELS.indexOf(l) === LEVELS.indexOf(ls[0]) + i) ? `${ls[0]}–${ls[ls.length - 1]}` : ls.join(', '));
export const learnMore = (course, go, l) => { addLevel(course, l); go('lesson', { prefs: learnPrefs(course), n: Date.now() }, true); };
const TONE = { A1: 3, A2: 1, B1: 2, B2: 2, C1: 4, C2: 1 };
const low = (s) => s.charAt(0).toLowerCase() + s.slice(1);

export function LevelDone({ course, go }) {
  const [{ mine, more, next, count }] = useState(() => levelsLeft(course));   // выбор не меняется, пока экран открыт
  const [pick, setPick] = useState(next);
  const top = mine[mine.length - 1], onClose = () => go('today', {}, true);
  if (!next) {
    return html`<${Start} tone=${2} onClose=${onClose} big="100%" main=${t('done.course')} accent=${t('done.courseAll')}
      bottom=${html`<${Button} label=${t('today.trainer')} onClick=${() => go('drill', { set: 'learned' }, true)} />`}>
      <p class="t-body-16 muted center">${t('done.courseText', { x: pn(course.words.length, 'words') })}</p></${Start}>`;
  }
  return html`<${Start} tone=${TONE[top]} onClose=${onClose} big=${top} main=${t(mine.length > 1 ? 'done.levels' : 'done.level', { l: range(mine) })} accent=${t(mine.length > 1 ? 'done.levelsAll' : 'done.levelAll')}
    bottom=${html`<${Button} label=${t('done.learn', { l: pick })} onClick=${() => learnMore(course, go, pick)} />`}>
    ${more.map((l) => html`<${StartRow} key=${l} title=${`${l} · ${t('levels.' + l)}`} sub=${`${pn(count[l], 'words')} · ${low(t('levels.desc')[l])}`} on=${pick === l} onClick=${() => setPick(l)} />`)}
  </${Start}>`;
}
