// Проверка форм латышских слов (25.12.2026): node tools/check-lv-forms.mjs [все]
// 1) известные формы; 2) форма в [скобках] каждого примера должна найтись среди форм слова — что не нашлось, печатаем
import { readFileSync } from 'node:fs';
import { formsOf, slotsOf } from '../src/content/lv/forms.js';
const rows = readFileSync(new URL('../src/content/lv/words.tsv', import.meta.url), 'utf8').split('\n').filter(Boolean).map((l) => l.split('\t')), [head, ...words] = rows, at = Object.fromEntries(head.map((h, i) => [h, i]));
let bad = 0;
const KNOWN = `noun galds sg galda|noun brālis sg brāļa|noun brālis pn brāļi|noun skapis pg skapju|noun suns sg suņa|noun ūdens sa ūdeni|noun akmens pn akmeņi|noun tirgus sl tirgū|noun upe pg upju|noun mute pg mutu|noun nakts pg nakšu
noun acs pd acīm|noun durvis pl durvīs|noun brīvais_laiks sl brīvajā_laikā|noun zobu_birste sa zobu_birsti|noun sociālie_tīkli pl sociālajos_tīklos|noun vēlēšanās sa vēlēšanos|adj labs fsa labu|adj labs Dfsl labajā|adj labs Kfsn labāka|adj pēdējais Dmsl pēdējā
verb iet t3 iet|verb iet p1 gāju|verb iet f1 iešu|verb strādāt t3 strādā|verb strādāt i5 strādājiet|verb lasīt t4 lasām|verb slaucīt t1 slauku|verb mest f3 metīs|verb celties t3 ceļas|verb mācīties t3 mācās|verb atteikties t1 atsakos|verb pamosties p3 pamodās
verb nākt af nākusi|verb augt am audzis|verb atcelt Pfsn atcelta|verb neizdoties p3 neizdevās|verb pieņemt_lēmumu p3 pieņēma_lēmumu|verb gribēt t4 gribam|verb uzraudzīt t3 uzrauga|verb iepazīties p1 iepazinos|verb rūpēties t3 rūpējas`;
for (const l of KNOWN.split(/[|\n]/)) { const [pos, w, slot, want] = l.replaceAll('_', ' ').replace(/^(\w+) (.+) (\S+) (.+)$/, '$1|$2|$3|$4').split('|').length === 4 ? l.split(' ').map((x) => x.replaceAll('_', ' ')) : []; const got = (formsOf(w, pos) || {})[slot]; if (got !== want) { bad++; console.log('  не та форма:', w, slot, got, '≠', want); } }
const miss = {}, n = {};
for (const r of words) {
  const pos = r[at.pos]; if (!/^(noun|verb|adj)$/.test(pos)) continue;
  const form = (/\[([^\]]+)\]/.exec(r[at.example]) || [])[1]; n[pos] = (n[pos] || 0) + 1;
  if (form && !slotsOf(r[at.word], pos, form).length) (miss[pos] = miss[pos] || []).push(`${r[at.word]} → ${form}`);
}
for (const p in n) console.log(`  ${p}: ${n[p] - (miss[p] || []).length} из ${n[p]}`);
if (process.argv[2]) for (const p in miss) console.log('\n' + p, miss[p].length, miss[p].join('; '));
// 3) «3 формы глаголов» (groups/irregular.tsv): формы таблицы и примеров — из тех же правил, выдуманные формы не совпадают с настоящими
const [vh, ...verbs] = readFileSync(new URL('../src/content/lv/groups/irregular.tsv', import.meta.url), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
for (const r of verbs) {
  const v = Object.fromEntries(vh.map((h, i) => [h, r[i]])), f = formsOf(v.v1, 'verb'), err = (x) => { bad++; console.log(`  ${v.v1}: ${x}`); }, is = (x, re) => Object.entries(f).some(([k, y]) => re.test(k) && y === x);
  if (/^tu /.test(v.more2) && (v.v2 !== f.t1 || v.v3 !== f.p1 || v.more2 !== `tu ${f.t2}, viņš ${f.t3}` || v.more3 !== `viņš ${f.p3}`)) err('формы не те, что в forms.js');
  [/^inf$/, /^t\d$/, /^p\d$/].forEach((re, i) => { const x = (/\[([^\]]+)\]/.exec(v['ex' + (i + 1)]) || ['', ''])[1].toLowerCase(); if (!is(x, re)) err(`в ex${i + 1} форма ${x}`); });
  v.fakes.split(',').map((x) => x.trim()).filter((x) => is(x, /./)).forEach((x) => err(`${x} — настоящая форма`));
}
console.log(`  3 формы глаголов: ${verbs.length}`);
console.log(bad ? 'Есть ошибки' : 'Всё в порядке'); process.exit(bad ? 1 : 0);
