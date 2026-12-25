// Перевод слова по нажатию в латышском курсе (25.12.2026): node tools/check-lv-lookup.mjs — у скольких слов из примеров нет перевода
import { readFileSync, readdirSync } from 'node:fs';
import { lookup } from '../src/content/lv/lookup.js';
const dir = new URL('../src/content/lv/', import.meta.url), tsv = (f) => { const [h, ...r] = readFileSync(new URL(f, dir), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t')); return r.map((x) => Object.fromEntries(h.map((k, i) => [k, x[i] || '']))); };
const tr = (r, p = '') => ({ ru: r[p + 'ru'], uk: r[p + 'uk'], en: r[p + 'en'] }), files = readdirSync(new URL('groups', dir)).filter((x) => x.endsWith('.tsv')), rows = tsv('words.tsv');
const course = { words: rows.map((r) => ({ w: r.word, pos: r.pos, tr: tr(r) })), groupList: files.filter((x) => !/^(gr-|tenses|moods)/.test(x)).map((f) => ({ type: f === 'irregular.tsv' ? 'irregular' : 'relation',
  items: tsv('groups/' + f).map((r) => ({ w: r.word, v1: r.v1, tr: tr(r), hint: { ru: r.hint_ru, uk: r.hint_uk, en: r.hint_en }, targets: [1, 2, 3].filter((i) => r['to' + i]).map((i) => ({ w: r['to' + i], tr: tr(r, `to${i}_`) })) })) })) };
const ex = [...rows.map((r) => [r.example, r.example_ru]), ...tsv('rule-test.tsv').map((r) => [r.ex, r.ex_ru]), ...files.flatMap((f) => tsv('groups/' + f).flatMap((r) => Object.keys(r).filter((k) => /^(ex\d*|f\d_ex)$/.test(k) && r[k]).map((k) => [r[k], r[k + '_ru']])))];
let n = 0; const miss = new Set();
for (const [s, ru] of ex) (s.replace(/[[\]{}]/g, '').match(/[A-Za-zÀ-ɏ’'][A-Za-zÀ-ɏ’'-]*/g) || []).forEach((w, i) => { n++; const r = lookup(course, w, 'ru', i === 0, ru); if (!r.tr) miss.add(w); });
console.log(`предложений ${ex.length}, слов ${n}, без перевода ${miss.size}: ${[...miss].join(', ')}`);
