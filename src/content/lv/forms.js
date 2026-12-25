// Формы латышских слов (25.12.2026): для теста — варианты в той же форме, что ответ, для карточки — род, множественное число, времена.
// Правильные слова изменяем по правилам, остальные перечислены в таблицах. Проверка на всех примерах курса — tools/check-lv-forms.mjs
const set = (s) => new Set(s.trim().split(/\s+/));
const cut = (w, n = 1) => w.slice(0, -n);
const softer = [[/dz$/, 'dž'], [/sn$/, 'šņ'], [/zn$/, 'žņ'], [/sl$/, 'šļ'], [/zl$/, 'žļ'], [/ln$/, 'ļņ'], [/ll$/, 'ļļ'], [/nn$/, 'ņņ'],
  [/([bmpv])$/, '$1j'], [/t$/, 'š'], [/d$/, 'ž'], [/c$/, 'č'], [/s$/, 'š'], [/z$/, 'ž'], [/l$/, 'ļ'], [/n$/, 'ņ']];
const soften = (s) => { for (const [re, to] of softer) if (re.test(s)) return s.replace(re, to); return s; };   // brāl- → brāļ-, skap- → skapj-

// ── Существительные ──
const FEM_S = set('nakts pusnakts zivs haizivs valsts kaimiņvalsts ārvalsts dalībvalsts acs auss sirds sāls govs uguns balss plīts krāsns cepeškrāsns pils telts pults zoss kvīts pirts kūts');   // женский род на -s
const STONE = set('akmens ūdens minerālūdens notekūdens mēness zibens rudens suns');                             // мужской род: akmens → akmeni, akmeņi
const PAIR_IS = set('durvis brokastis debesis asinis kārtis smiltis krūtis');                         // множественное число женского рода
const FIXED = set('radio kino eiro foto metro video veto cv nato sommeljē wi-fi');                    // не изменяются
const HARD = set('tētis viesis mute pase kase gāze dabasgāze valsts kaimiņvalsts ārvalsts dalībvalsts acs auss balss zoss pirts kūts brokastis debesis');   // без чередования: tētis → tēta, mute → mutu
// Нет множественного числа: слово или вся группа
const ONLY_ONE = /(isms|šana|šanās|loģija|nomija)$/;
const MANY = set('čība blakusparādība sūdzība pašvaldība vēstniecība platība zādzība mērvienība struktūrvienība izdevniecība laulība nejaušība tehnoloģija ideoloģija analoģija slimība nodarbība apliecība atšķirība vērtība pamatvērtība valdība biedrība arodbiedrība sabiedrība īpašība parādība liecība līdzība kopība personība priekšrocība ērtība neērtība vajadzība nepieciešamība tautība mazākumtautība prasība likumsakarība cēloņsakarība sakritība darbība apsūdzība rezervācija saimniecība mājsaimniecība saderināšanās vēlēšanās šķiršanās vienošanās operācija');
const ONE = set(`ūdens piens sniegs gaiss cukurs sāls sviests siers internets sports futbols miegs kauns bezdarbs vecums kefīrs krējums biezpiens benzīns sals zibens basketbols hokejs volejbols golfs teniss
  bekons popkorns dievs džezs miers klusums sausums piesārņojums zelts sudrabs stress bezmiegs nogurums uzturs progress ilgums vairākums mazākums godīgums šahs eksports imports mitrums kosmoss visums patēriņš
  privātums lepnums naids entuziasms darbaspēks tiesiskums valstiskums taisnīgums intelekts diabēts smogs apjukums apmulsums izmisums draudzīgums sašutums niknums satraukums gandarījums humors sarkasms haoss
  gribasspēks līdzsvars cikliskums biežums blīvums asinsspiediens spiediens surogātpasts rūgušpiens raugs kardamons rozmarīns timiāns glutēns zīds dopings briedums jūgendstils baroks avangards nozīmīgums svarīgums
  apledojums šampanietis drudzis janvāris februāris marts aprīlis maijs jūnijs jūlijs augusts septembris oktobris novembris decembris medus alus klepus ledus vidus lietus
  kafija tēja nauda gaļa cūkgaļa mūzika atpūta bērnība gripa elektrība matemātika ģeogrāfija fizika ķīmija literatūra gramatika izruna kukurūza joga daba migla informācija peļņa ekonomika inflācija politika saeima
  demokrātija integrācija enerģija vilna depresija cieņa uzmanība statistika muita arhitektūra pārliecība saziņa kontaktinformācija infrastruktūra motivācija labsajūta pašsajūta pašapziņa ikdiena rutīna reputācija
  opozīcija birokrātija korupcija okupācija rehabilitācija emigrācija vara demogrāfija atmosfēra degviela urbanizācija iedvesma dzeja proza folklora dezinformācija propaganda cenzūra digitalizācija autentifikācija
  programmatūra aparatūra iztika naturalizācija loģika nostalģija deflācija recesija stagnācija pašizmaksa izpildvara asimilācija ārpolitika iekšpolitika ģeopolitika diplomātija vaina kontrabanda decentralizācija
  piemiņa ģenētika filozofija medicīna maģistratūra doktorantūra reanimācija anestēzija karantīna astma apziņa bezsamaņa vielmaiņa kūdra nafta erozija krusa nožēla pašcieņa empātija sajūsma apbrīna melanholija ironija
  retorika žurnālistika interpunkcija mīmika intonācija griba evolūcija specifika harmonija administrācija argumentācija ētika sirdsapziņa latvija ukraina lietuva igaunija polija vācija eiropa
  maize saule pieredze kvalitāte satiksme vēsture apkure konkurence koksne izpratne sapratne attieksme nākotne pagātne tagadne laime veiksme drosme efektivitāte produktivitāte profilakse imunitāte invaliditāte
  solidaritāte tolerance mežizstrāde uztvere daiļrade gaume prese realitāte rentabilitāte suverenitāte precizitāte literatūrzinātne majonēze zinātkāre abstinence aprūpe nāve dabasgāze kokapstrāde rezultativitāte
  atbalsts saturs izaugsme atalgojums apbūve patvērums rentgens izsīkums nemiers ēters saskaņa gods ģipškartons jēga kvantitāte tranzīts iedegums kapitāls ekvators
  mārketings siltumnīcefekts kopprodukts integritāte spriedze triatlons grims policija veļa gultasveļa diskriminācija kritika izskats gravitācija santehnika kanalizācija ventilācija dezinsekcija dinamika pelējums izbrīns
  nicinājums bagāža īre pirktspēja maksātnespēja kredītspēja ilgtspēja iztēle pašvērtējums ekspluatācija eskalācija ultrasonogrāfija apmierinājums uzplaukums regresija renovācija modernizācija mēness
  stabilitāte intensitāte eksistence aktualitāte unikalitāte morāle izcelsme pilsētvide vide mode līme laktoze kopdzīve renesanse dzimtene rupjmaize baltmaize šokolāde māksla malumedniecība vairumtirdzniecība mazumtirdzniecība`);
const PLURAL_ONLY = /(i|as|es)$/;

// Слово в начальной форме → род, склонение и основы. many: только множественное число, one: множественного не бывает
export function nounKind(w) {
  const x = w.toLowerCase(), one = ONE.has(x) || (/ība$/.test(x) || ONLY_ONE.test(x)) && !MANY.has(x), hard = HARD.has(x) || /ste$/.test(x), s = (b) => (hard ? b : soften(b));
  if (FIXED.has(x)) return { g: x === 'wi-fi' || x === 'nato' ? '' : 'm', d: 'fixed' };
  if (/šanās$/.test(x)) return { g: 'f', d: 'refl', b: cut(w, 2), one };
  if (/ais$/.test(x)) return { g: 'm', d: 'def', b: cut(w, 3) };
  if (x === 'saderinātie') return { g: 'm', d: 'def', b: cut(w, 2), many: true };
  if (PAIR_IS.has(x)) return { g: 'f', d: 6, b: cut(w, 2), s: s(cut(w, 2)), many: true };
  if (FEM_S.has(x)) return { g: 'f', d: 6, b: cut(w), s: s(cut(w)), one };
  if (STONE.has(x)) return { g: 'm', d: 'stone', b: cut(w), s: soften(cut(w)), one };
  if (/us$/.test(x)) return { g: 'm', d: 3, b: cut(w, 2), one };
  if (/is$/.test(x)) return { g: 'm', d: 2, b: cut(w, 2), s: s(cut(w, 2)), one };
  if (/[sš]$/.test(x) && !/[ae]s$/.test(x)) return { g: 'm', d: 1, b: cut(w), one };
  if (/a$/.test(x)) return { g: 'f', d: 4, b: cut(w), one };
  if (/e$/.test(x)) return { g: 'f', d: 5, b: cut(w), s: s(cut(w)), one };
  if (PLURAL_ONLY.test(x)) return /i$/.test(x) ? { g: 'm', d: 1, b: cut(w), many: true } : /as$/.test(x) ? { g: 'f', d: 4, b: cut(w, 2), many: true } : { g: 'f', d: 5, b: cut(w, 2), s: s(cut(w, 2)), many: true };
  return null;
}
// Падежи: n — именительный, g — родительный, d — дательный, a — винительный, l — местный; s — единственное, p — множественное
function nounForms(w) {
  const k = nounKind(w); if (!k) return null;
  const { b, s = b } = k, f = {}, put = (n, a) => ['n', 'g', 'd', 'a', 'l'].forEach((c, i) => { if (a[i] != null) f[n + c] = a[i]; });
  if (k.d === 'fixed') { put('s', [w, w, w, w, w]); return f; }
  if (k.d === 'refl') { put('s', [w, w, null, b + 'os', null]); return f; }
  if (k.d === 'def') { if (!k.many) put('s', [b + 'ais', b + 'ā', b + (/ēj$/.test(b) ? 'am' : 'ajam'), b + 'o', b + (/ēj$/.test(b) ? 'ā' : 'ajā')]); put('p', [b + 'ie', b + 'o', b + 'ajiem', b + 'os', b + 'ajos']); return f; }
  if (!k.many) put('s', k.d === 1 ? [w, b + 'a', b + 'am', b + 'u', b + 'ā'] : k.d === 2 ? [w, s + 'a', b + 'im', b + 'i', b + 'ī']
    : k.d === 'stone' ? [w, w === 'suns' ? 'suņa' : w, b + 'im', b + 'i', b + 'ī'] : k.d === 3 ? [w, w, b + 'um', b + 'u', b + 'ū']
    : k.d === 4 ? [w, b + 'as', b + 'ai', b + 'u', b + 'ā'] : k.d === 5 ? [w, b + 'es', b + 'ei', b + 'i', b + 'ē'] : [w, w, b + 'ij', b + 'i', b + 'ī']);
  if (!k.one) put('p', k.d === 1 || k.d === 3 ? [b + 'i', b + 'u', b + 'iem', b + 'us', b + 'os'] : k.d === 2 || k.d === 'stone' ? [s + 'i', s + 'u', s + 'iem', s + 'us', s + 'os']
    : k.d === 4 ? [b + 'as', b + 'u', b + 'ām', b + 'as', b + 'ās'] : k.d === 5 ? [b + 'es', s + 'u', b + 'ēm', b + 'es', b + 'ēs'] : [b + 'is', s + 'u', b + 'īm', b + 'is', b + 'īs']);
  return f;
}

// ── Прилагательные: род m / f, число, падеж; D — с определённым окончанием (labais), K — сравнительная степень ──
const ADJ_FIXED = set('rozā koka ārzemju bezmaksas pamata papildu bezvadu pagaidu ilgtermiņa īstermiņa ārštata bezvīzu ikdienas tiešsaistes pirmsskolas');
export const fixedAdj = (w) => ADJ_FIXED.has(w.toLowerCase()) || (/(as|es|a|u|ā)$/.test(w) && !/ies$/.test(w));   // bezskaidras naudas, pēcoperācijas
const END = { m: { s: ['', 'a', 'am', 'u', 'ā'], p: ['i', 'u', 'iem', 'us', 'os'] }, f: { s: ['a', 'as', 'ai', 'u', 'ā'], p: ['as', 'u', 'ām', 'as', 'ās'] } };
const DEF = { m: { s: ['ais', 'ā', 'ajam', 'o', 'ajā'], p: ['ie', 'o', 'ajiem', 'os', 'ajos'] }, f: { s: ['ā', 'ās', 'ajai', 'o', 'ajā'], p: ['ās', 'o', 'ajām', 'ās', 'ajās'] } };
function adjForms(w) {
  if (fixedAdj(w) || !/[sš]$/.test(w)) return null;
  if (/ies$/.test(w)) { const b = cut(w, 3).replace(/c$/, 'k').replace(/dz$/, 'g'); return { msn: w, fsn: b + 'usies', mpn: b + 'ušies', fpn: b + 'ušās' }; }   // vīlies, vīlusies
  if (/[^a]is$/.test(w)) {   // причастие: izsalcis, izsalkusi, izsalkuši
    const b = cut(w, 2).replace(/c$/, 'k').replace(/dz$/, 'g');
    return { msn: w, fsn: b + 'usi', mpn: b + 'uši', fpn: b + 'ušas', msa: b + 'ušu', fsa: b + 'ušu', mpa: b + 'ušus', fpa: b + 'ušas' };
  }
  const f = {}, def = /ais$/.test(w), b = cut(w, def ? 3 : 1), short = /(ēj|^dzīvojam)$/.test(b);   // pēdējam, а не pēdējajam; dzīvojamā istabā
  const put = (tag, base, first, table) => { for (const g of 'mf') for (const n of 'sp') ['n', 'g', 'd', 'a', 'l'].forEach((c, i) => { const e = table[g][n][i]; f[tag + g + n + c] = g + n + c === 'msn' && table === END ? first : base + (short ? e.replace(/^aj/, '') : e); }); };
  if (!def) { put('', b, w, END); put('K', b + 'āk', b + 'āks', END); }
  put('D', b, '', DEF);
  return f;
}

// ── Глаголы ──
// 1-е спряжение и другие неправильные: es, tu, viņš и прошедшее es. С приставками изменяются так же
const VERBS = new Map(`būt esmu esi ir biju|iet eju ej iet gāju|dot dodu dod dod devu|ēst ēdu ēd ēd ēdu|dzert dzeru dzer dzer dzēru|pirkt pērku pērc pērk pirku|braukt braucu brauc brauc braucu|patikt patīku patīc patīk patiku
prast protu proti prot pratu|aizmirst aizmirstu aizmirsti aizmirst aizmirsu|lemt lemju lem lemj lēmu|teikt saku saki saka teicu|krist krītu krīti krīt kritu|sniegt sniedzu sniedz sniedz sniedzu|likt lieku liec liek liku
svērt sveru sver sver svēru|snigt snigu snigi snieg snigu|nākt nāku nāc nāk nācu|ņemt ņemu ņem ņem ņēmu|vērt veru ver ver vēru|tvert tveru tver tver tvēru|sākt sāku sāc sāk sāku|beigt beidzu beidz beidz beidzu|rast rodu rodi rod radu
saukt saucu sauc sauc saucu|skriet skrienu skrien skrien skrēju|nest nesu nes nes nesu|vest vedu ved ved vedu|cept cepu cep cep cepu|dzimt dzimstu dzimsti dzimst dzimu|mirt mirstu mirsti mirst miru|tikt tieku tiec tiek tiku
lēkt lecu lec lec lēcu|slēgt slēdzu slēdz slēdz slēdzu|slimt slimstu slimsti slimst slimu|slāpt slāpstu slāpsti slāpst slāpu|lauzt laužu lauz lauž lauzu|celt ceļu cel ceļ cēlu|lūzt lūstu lūsti lūst lūzu|griezt griežu griez griež griezu
jaukt jaucu jauc jauc jaucu|kāpt kāpju kāp kāpj kāpu|zust zūdu zūdi zūd zudu|dzēst dzēšu dzēs dzēš dzēsu|nīst nīstu nīsti nīst nīdu|lūgt lūdzu lūdz lūdz lūdzu|salt salstu salsti salst salu|ļaut ļauju ļauj ļauj ļāvu
liegt liedzu liedz liedz liedzu|ķert ķeru ķer ķer ķēru|ilgt ilgstu ilgsti ilgst ilgu|degt degu dedz deg degu|augt augu audz aug augu|trūkt trūkstu trūksti trūkst trūku|pūst pūšu pūt pūš pūtu|migt miegu miedz mieg migu
mest metu met met metu|vilkt velku velc velk vilku|spert speru sper sper spēru|zagt zogu zodz zog zagu|kļūt kļūstu kļūsti kļūst kļuvu|šķist šķietu šķieti šķiet šķitu|šķirt šķiru šķir šķir šķīru|sist situ sit sit situ
spiest spiežu spied spiež spiedu|laist laižu laid laiž laidu|spriest spriežu spried spriež spriedu|bilst bilstu bilsti bilst bildu|glābt glābju glāb glābj glābu|skaut skauju skauj skauj skāvu|skaust skaužu skaud skauž skaudu
gūt gūstu gūsti gūst guvu|vērst vēršu vērs vērš vērsu|kārt karu kar kar kāru|slēpt slēpju slēp slēpj slēpu|grūst grūžu grūd grūž grūdu|graut grauju grauj grauj grāvu|sveikt sveicu sveic sveic sveicu|kliegt kliedzu kliedz kliedz kliedzu
skumt skumstu skumsti skumst skumu|steigt steidzu steidz steidz steidzu|šūt šuju šuj šuj šuvu|viest viešu vies vieš viesu|cirst cērtu cērt cērt cirtu|vākt vācu vāc vāc vācu|kust kūstu kūsti kūst kusu|veikt veicu veic veic veicu
traukt traucu trauc trauc traucu|raut rauju rauj rauj rāvu|just jūtu jūti jūt jutu|paust paužu paud pauž paudu|skart skaru skar skar skāru|labt labstu labsti labst labu|plūst plūstu plūsti plūst plūdu|vilt viļu vil viļ vīlu
rukt rūku rūc rūk ruku|jaust jaušu jaut jauš jautu|grimt grimstu grimsti grimst grimu|kļaut kļauju kļauj kļauj kļāvu|lenkt lencu lenc lenc lencu|bēgt bēgu bēdz bēg bēgu|gaist gaistu gaisti gaist gaisu|stumt stumju stum stumj stūmu
mākt mācu māc māc mācu|ģērbt ģērbju ģērb ģērbj ģērbu|smiet smeju smej smej smēju|sēst sēžu sēd sēž sēdu|gult guļu gul guļ gūlu|most mostu mosti most modu|censt cenšu cent cenš centu|šķelt šķeļu šķel šķeļ šķēlu|smelt smeļu smel smeļ smēlu
tiekt tiecu tiec tiec tiecu|stāt stāju stāj stāj stāju|zīt zīstu zīsti zīst zinu|līt līstu līsti līst liju|krāt krāju krāj krāj krāju|klāt klāju klāj klāj klāju|spēt spēju spēj spēj spēju|sēt sēju sēj sēj sēju
pateikties pateicos pateicies pateicas pateicos|uzteikt uzteicu uzteic uzteic uzteicu|apieties apejos apejies apietas apgājos|sēdēt sēžu sēdi sēž sēdēju|gulēt guļu guli guļ gulēju|vajadzēt vajagu vajagi vajag vajadzēju|velt veļu vel veļ vēlu`.split(/[|\n]/).map((l) => { const [v, ...f] = l.trim().split(' '); return [v, f]; }));
// 3-е спряжение на -ēt, -āt: dzirdu, dzirdi, dzird; у остальных на -ēt, -āt — strādāju, strādā, strādā
const SHORT = set('redzēt gribēt mīlēt atbildēt peldēt sāpēt stāvēt palīdzēt varēt dzirdēt turēt spīdēt derēt cerēt atcerēt drīkstēt ziedēt uzvarēt ticēt minēt skanēt draudēt čukstēt vēlēt sūdzēt svinēt ritēt rietēt strīdēt kaunēt precēt raudāt dziedāt');
const LONG_I = set('medīt sarežģīt bažīt');   // medīju, medī; остальные на -īt — lasu, lasi, lasa
const PRE = ['aiz', 'ap', 'at', 'ie', 'iz', 'ne', 'no', 'pa', 'pār', 'pie', 'sa', 'uz'];
const known = (v) => {   // глагол из таблиц, возможно с приставками: [приставка, основа глагола]
  if (VERBS.has(v) || SHORT.has(v)) return ['', v];
  for (const p of PRE) if (v.startsWith(p)) { const k = known(v.slice(p.length)); if (k) return [p + k[0], k[1]]; }
  return null;
};
// Четыре главные формы: es, tu, viņš, прошедшее es
export function verbParts(v) {
  if (VERBS.has(v)) return VERBS.get(v);
  if (/ties$/.test(v)) {
    const act = cut(v, 3);
    const [a, b, c, q] = verbParts(act), root = cut(a), long = /a$/.test(c);
    return [root + 'os', (/i$/.test(b) ? cut(b) : /[āēīo]$/.test(b) ? root : b) + 'ies', root + (long ? 'ās' : 'as'), cut(q) + 'os'];
  }
  const k = known(v);
  if (k && VERBS.has(k[1])) return VERBS.get(k[1]).map((x) => k[0] + x);
  const root = cut(v, 2), past = cut(v) + 'ju';
  if (k) return [root + 'u', root + 'i', root, past];
  if (/(ināt|zināt)$/.test(v) || (/īt$/.test(v) && !LONG_I.has(v))) {   // slaucīt → slauku, sacīt → saku, uzraudzīt → uzraugu; mācīt → mācu
    const r = /(slaucīt|sacīt|locīt|braucīt|mocīt)$/.test(v) ? cut(root) + 'k' : /raudzīt$/.test(v) ? cut(root, 2) + 'g' : root;
    return [r + 'u', r + 'i', r + 'a', past];
  }
  return [cut(v) + 'ju', cut(v), cut(v), past];
}
// Только в третьем лице: vajag, līst, notiek
const THIRD = set('vajadzēt sāpēt līt snigt gribēties slāpt pietrūkt trūkt pietikt ilgt ieilgt norisināties izdoties neizdoties izrietēt noritēt applūst izskanēt notikt garšot smaržot interesēt ziedēt pastāvēt šķist kust degt derēt piestāvēt');
// 1–5: es, tu, viņš, mēs, jūs; t — настоящее, p — прошедшее, f — будущее, i5 — «работайте», j — jā- (нужно), u — -tu (бы), inf — начальная
function verbForms(v) {
  const refl = /ties$/.test(v), [a, b, c, q] = verbParts(v), act = refl ? cut(v, 3) : v, stem = cut(act), f = { inf: v };
  const end = (r, plain, re) => r + (refl ? re : plain), ra = refl ? cut(a, 2) : cut(a), rq = refl ? cut(q, 2) : cut(q), long = refl ? /ās$/.test(c) : /a$/.test(c);
  Object.assign(f, { t1: a, t2: b, t3: c, t4: end(ra, long ? 'ām' : 'am', long ? 'āmies' : 'amies'), t5: end(ra, long ? 'āt' : 'at', long ? 'āties' : 'aties') });
  Object.assign(f, { p1: q, p2: end(rq, 'i', 'ies'), p3: end(rq, 'a', 'ās'), p4: end(rq, 'ām', 'āmies'), p5: end(rq, 'āt', 'āties') });
  const fu = /[sz]t$/.test(act) ? rq + 'ī' : stem;   // mest → metīšu, nākt → nākšu
  Object.assign(f, { f1: end(fu, 'šu', 'šos'), f2: end(fu, 'si', 'sies'), f3: end(fu, 's', 'sies'), f4: end(fu, 'sim', 'simies'), f5: end(fu, 'siet', 'sieties') });
  const im = /[āēīo]$/.test(b) || (refl && /j$/.test(ra) && /[āēīo]j$/.test(ra)) ? ra : refl ? cut(b, 3) : b.replace(/i$/, '');
  f.i5 = end(im, 'iet', 'ieties'); f.j = 'jā' + c; f.u = end(stem, 'tu', 'tos');
  if (v === 'būt') Object.assign(f, { t4: 'esam', t5: 'esat', i5: 'esiet', j: 'jābūt' });
  // причастия: lasījis, lasījusi; у глаголов с k и g чередование — nācis, nākusi
  const hard = rq.replace(/c$/, 'k').replace(/dz$/, 'g'), k = /[kg]t$/.test(act), h = k ? hard : rq, sf = k ? hard.replace(/k$/, 'c').replace(/g$/, 'dz') : rq;
  Object.assign(f, { am: end(sf, 'is', 'ies'), af: end(h, 'usi', 'usies'), amp: end(h, 'uši', 'ušies'), afp: end(h, 'ušas', 'ušās') });
  if (THIRD.has(v)) for (const x of Object.keys(f)) if (/^([tpf][1245]|i5)$/.test(x)) delete f[x];
  if (/^ne/.test(v)) delete f.j;
  if (!refl) Object.entries(adjForms(act + 's')).forEach(([s, x]) => { if (s[0] !== 'K') f['P' + s] = x; });   // atcelts, atcelta
  return f;
}

// ── Любое слово или фраза ──
const cache = new Map();
// darba diena, brīvais laiks, nosacīts sods: изменяется последнее слово, а определение согласуется с ним
const LOOSE = set('atcelts nosacīts divvietīgs vienvietīgs attālināts sabiedrisks skaidra pilna nepilna pazaudēta aizsargājama ļaundabīga');
function modifier(m, k) {
  const e = k.many ? (k.g === 'm' ? 'ie' : 'ās') : k.g === 'm' ? 'ais' : 'ā';
  const def = m.length > 3 && m.endsWith(e), a = def ? adjForms(m.slice(0, -e.length) + 'ais') : LOOSE.has(m) ? adjForms(m.replace(/a$/, 's')) : null;
  return (slot) => (a ? a[(def ? 'D' : '') + k.g + slot] : m);
}
const tailOf = (w) => (/ (?:ar|bez|no|uz|par|pie|pēc|pret) .+$/.exec(w) || / \S+[āēī]$/.exec(w) || [''])[0];   // cilvēks ar invaliditāti, apkalpošana numurā
function phrase(w, pos) {
  const tail = pos === 'noun' && tailOf(w);
  if (tail) { const f = formsOf(w.slice(0, -tail.length), pos); return f && Object.fromEntries(Object.entries(f).map(([s, x]) => [s, x + tail])); }
  const ws = w.split(' '), last = ws.at(-1), each = (f, make) => f && Object.fromEntries(Object.entries(f).map(([s, x]) => [s, make(s, x).join(' ')]));
  if (pos === 'verb') return each(verbForms(ws[0]), (s, x) => [x, ...ws.slice(1)]);           // pieņemt lēmumu
  if (pos === 'adj') return each(adjForms(last), (s, x) => [...ws.slice(0, -1), x]);           // videi draudzīgs
  const k = ws[0] === 'viss' ? null : nounKind(last), mods = k && ws.slice(0, -1).map((m) => modifier(m, k));
  return k && each(nounForms(last), (s, x) => [...mods.map((m) => m(s)), x]);
}
export function formsOf(w, pos) {
  const key = pos + ' ' + w; if (cache.has(key)) return cache.get(key);
  let f = null;
  if (/^(noun|verb|adj)$/.test(pos)) f = w.includes(' ') ? phrase(w, pos) : pos === 'noun' ? nounForms(w) : pos === 'verb' ? verbForms(w) : adjForms(w);
  cache.set(key, f); return f;
}
const low = (s) => s.toLowerCase();
const genders = new Map();
export function genderOf(w, pos = 'noun') {   // род существительного: m или f; у фразы — по последнему слову
  if (pos !== 'noun') return '';
  if (!genders.has(w)) { const t = w.includes(' ') ? tailOf(w) : ''; genders.set(w, (nounKind((t ? w.slice(0, -t.length) : w).split(' ').at(-1)) || { g: '' }).g); }
  return genders.get(w);
}
// В каких формах слово стоит в предложении: («sienas», siena) → ['sg', 'pn', 'pa']; 'N' впереди — с отрицанием ne-
// next — слово после пропуска: по нему видно форму неизменяемых rozā, koka (rozā [kleita] → варианты женского рода)
export function slotsOf(w, pos, form, next = '') {
  if (pos === 'adj' && fixedAdj(w)) return next ? [/[ae]$/.test(next) ? 'fsn' : /[ae]s$/.test(next) ? 'fpn' : /u$/.test(next) ? 'msa' : 'msn'] : [];
  const f = formsOf(w, pos); if (!f) return [];
  const x = low(form), find = (y) => Object.keys(f).filter((s) => low(f[s]) === y), a = find(x);
  return a.length || pos !== 'verb' || !x.startsWith('ne') ? a : find(x.slice(2)).map((s) => 'N' + s);
}
// То же место в предложении для другого слова: форма должна совпасть во всех вариантах, иначе ответ был бы виден по окончанию
export function formAs(w, pos, slots) {
  const f = formsOf(w, pos); if (!f || !slots.length) return null;
  const all = slots.map((s) => (s[0] === 'N' ? f[s.slice(1)] && 'ne' + f[s.slice(1)] : f[s]));
  return all.every((x) => x && x === all[0]) ? all[0] : null;
}

// ── Карточка слова в занятии (25.12.2026, вариант 2C) ──
// Только множественное число: durvis, brilles, dusmas
const ONLY_MANY = set(`durvis brokastis pusdienas vakariņas zāles bikses svārki džinsi šorti svētki ārzemes kāzas griesti beigas saulesbrilles brilles iesnas kāpnes ziemassvētki ziepes milti
  galvassāpes vēdersāpes jūtas bailes mācības lieldienas jāņi šķēres klavieres sacensības zeķubikses smaržas krūtis izmaksas vēlēšanas tiesības plūdi ziemeļi dienvidi austrumi rietumi smadzenes
  attiecības rūpes studijas zināšanas dati viduslaiki sekas šaubas kaimiņattiecības dzemdības briesmas meli skumjas dusmas finanses cilvēktiesības aizdomas nokrišņi saistības svinības
  debates ilgas autortiesības balsstiesības bēres sēras saulgrieži šausmas domstarpības statūti bažas pārdomas īpašumtiesības bēniņi
  uzturlīdzekļi partnerattiecības vecumdienas aizkulises aplausi ērģeles memuāri gaidas laikapstākļi`);
// Слово в таблице стоит во множественном, но обычное единственное у него есть: zemenes — zemene. Остальные (rīsi, vecāki) — без пометки
export const SINGLE = new Map(`brīvdiena kurpe dārzenis mats zābaks zeķe auglis grāds cents ziņa radinieks vīnoga zirnis keda trauks mēbele kāposts biete sēne oga zemene pankūka saldums nūdele sandale pārsla pupiņa čība
  dvīnis auskars brokolis slida prasme spēja zaudējums ienākums izdevums investīcija uzkrājums medijs rotaslieta cimds analīze vitamīns kalorija plauša iemaņa austiņa iestatījums pārmaiņa izmaiņa
  virsstunda emocija resurss grozījums uzskats sankcija blakusparādība atvieglojums aizspriedums grauds pasākums daina akcija dividende aktīvs antibiotika kontrindikācija šuve ogle gājputns sēkla pesticīds slēpe
  vadlīnija pamatvērtība flīze tapete kaitēklis prusaks aizkars paziņojums sīkdatne aplāde drons garšaugs pīrādziņš mājputns garnele reņģe šprote krustnagliņa brūklene dzērvene upene ērkšķoga smiltsērkšķis
  uzturviela olbaltumviela ogļhidrāts šķiedrviela aksesuārs sencis subtitrs robeža makarons apstāklis atkritums pipars panākums rokdarbs narkotika represija emisija lops notekūdens`.trim().split(/\s+/)
  .map((w) => [(nounForms(w) || {}).pn, w]));
const COMMON = set('paziņa');   // общий род: mans paziņa, mana paziņa
// «Я» здесь странно или не говорят: man patīk, cena krītas, dators uzkaras — показываем третье лицо
const IT = set(`patikt karāties nokārtoties iznākt zust absorbēt apputeksnēt izrādīties likties kristies sākties beigties turpināties palielināties pasliktināties uzlaboties pastiprināties pieaugt sarukt sašķelties izmirt mirt nomirt piedzimt uzkārties rasties attiekties izlādēties izbalēt nozīmēt
  dubultoties bojāties noslēgties izgaist izzust sasalt spīdēt sastāvēt saturēt ietvert eksistēt atbilst salūzt iegrimt attīstīties svārstīties atjaunoties`);
// Род (m, f, c — общий), пометка (many — только множественное, fixed — не изменяется) и до трёх плиток: [подпись, форма]. Подписи — formLabels в pack.js
export function cardForms(w, pos) {
  const x = low(w), f = formsOf(w, pos) || {}, tiles = (...list) => list.filter((y) => y && y[1]);
  if (pos === 'adj' && fixedAdj(w)) return { note: 'fixed', tiles: [] };
  if (w.includes(' ') && (pos !== 'noun' || x === 'viss iekļauts')) return null;
  if (pos === 'adj') return { tiles: tiles(['m', f.msn || f.Dmsn], ['f', f.fsn || f.Dfsn]) };
  if (pos === 'verb') return { tiles: f.t1 && !IT.has(x) ? tiles(['t1', f.t1], ['t3', f.t3], ['p1', f.p1]) : tiles(['now', f.t3], ['past', f.p3]) };
  if (pos !== 'noun') return null;
  const g = COMMON.has(x) ? 'c' : genderOf(w), k = !w.includes(' ') && nounKind(w); if (!g) return null;
  if (!k) return { g, tiles: [] };                              // фраза — только род
  if (k.d === 'fixed') return { g, note: 'fixed', tiles: [] };
  if (k.many) return { g, note: ONLY_MANY.has(x) ? 'many' : '', tiles: tiles(['sn', SINGLE.get(x)], ['no', f.pg], ['see', f.pa]) };
  return { g, tiles: tiles(['pn', f.pn], ['no', f.sg], ['see', f.sa]) };
}
