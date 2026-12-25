// Тип группы «alphabet»: «Алфавит и чтение» (25.12.2026, Figma 3.16b, вариант A «Плитки букв»). Сейчас — латышский, тема «Alfabēts» (A1).
// Карточка выбранной буквы: сама буква, что это за звук, слово с переводом и озвучкой. Ниже все буквы плитками: нажатие показывает букву
// и произносит её слово. Цвет плитки — правило чтения (долгие, мягкие, шипящие), сами правила — внизу, в «Как читать» (read в pack.js).
// Тест — по теме, как у правил грамматики (core/quiz.js): варианты отличаются буквами, после ошибки показываем обе буквы.
import { html, useState } from '../../lib/preact-htm.js';
import { tr3 } from '../content/index.js';
import { t, L, pn } from '../i18n/index.js';
import { ttsLang } from '../core/words.js';
import { tts } from '../core/tts.js';
import { topicTest } from '../core/test-state.js';
import { Screen, TopBar, Title, SpeakButton, Overline, cx } from '../ui/kit.js';
import { TestButton } from '../ui/test-button.js';
import relation from './relation.js';

const load = (rows) => rows.filter((r) => r.letter).map((r) => ({ id: r.letter, lvl: 'A1', kind: r.kind, name: tr3(r, 'name'), sound: tr3(r, 'sound'), word: r.word, tr: tr3(r) }));

const About = ({ x, ghost }) => html`<div class=${cx('letter-card__about', ghost && 'is-ghost')} aria-hidden=${ghost ? 'true' : undefined}>
  <div class="t-title-l">${L(x.name)}</div><div class="t-body-14 muted">${L(x.sound)}</div></div>`;

function Page({ course, group, route, go, back }) {
  const [at, setAt] = useState(route.letter || group.items[0].id), x = group.items.find((i) => i.id === at);
  const lang = ttsLang(course), kinds = group.read.filter((r) => r.name);
  const tone = (kind) => { const r = kinds.find((y) => y.name === kind); return r ? `--tone: var(--tint-${r.tone})` : undefined; };
  // самое длинное пояснение держит высоту карточки: иначе плитки прыгали бы под пальцем
  const long = group.items.reduce((a, b) => (L(b.sound).length > L(a.sound).length ? b : a));
  const pick = (i) => { route.letter = i.id; setAt(i.id); tts.speak(i.word, lang); };
  return html`<${Screen} cls="screen--grey screen--alphabet" tone="sky">
    <${TopBar} onBack=${back} />
    <div class="verbs-head"><${Title} main=${L(group.title)} /><p class="t-label-13 muted">${`${pn(group.items.length, 'letters')} · ${t('alphabet.tap')}`}</p></div>
    <${TestButton} course=${course} x=${topicTest(course, course.topics.find((y) => y.id === group.topic))} go=${go} />
    <section class="card letter-card">
      <div class="letter-card__tile t-number-l" style=${tone(x.kind)} lang=${lang}>${x.id}</div>
      <div class="letter-card__text" aria-live="polite">
        <div class="letter-card__fit"><${About} x=${x} /><${About} x=${long} ghost /></div>
        <div class="letter-card__word"><div class="grow"><div class="t-word-s" lang=${lang}>${x.word}</div><div class="t-label-14 muted">${L(x.tr)}</div></div><${SpeakButton} text=${x.word} lang=${lang} /></div>
      </div></section>
    <div class="letters">${group.items.map((i) => html`<button key=${i.id} class=${cx('letter t-word-m', i === x && 'is-on')} style=${tone(i.kind)} aria-label=${`${i.id}, ${L(i.name)}`} aria-pressed=${i === x} onClick=${() => pick(i)}>${i.id}</button>`)}</div>
    <div class="letters-key">${kinds.map((r) => html`<span key=${r.name} class="t-label-13 muted"><i style=${tone(r.name)}></i>${L(r.label)}</span>`)}</div>
    <div class="card-section"><${Overline} cls="card-section__title">${t('alphabet.how')}</${Overline}>
      <div class="card text-rows">${group.read.map((r) => html`<div key=${L(r.h)} class="text-rows__row"><div class="t-label-16">${L(r.h)}</div>${L(r.text).split('\n').map((s) => html`<div class="t-body-14 muted">${s}</div>`)}</div>`)}</div></div>
  </${Screen}>`;
}

export default { ...relation, load, Screen: Page };
