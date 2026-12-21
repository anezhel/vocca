# Генератор латышской грамматики (21.12.2026): темы → groups/*.tsv + строки в pack.js
H = "name\tlevel\tkind_uk\tkind_ru\tuk\tru\tuse_uk\tuse_ru\tf1_tag\tf1\tf1_ex\tf2_tag\tf2\tf2_ex\tf3_tag\tf3\tf3_ex\tmarkers\tex1\tex1_uk\tex1_ru\tex2\tex2_uk\tex2_ru\tex3\tex3_uk\tex3_ru\tvs\tnote_uk\tnote_ru".split('\t')
C = ("# Один рядок = один екран правила (латиська граматика, 21.12.2026). use — коли вживаємо, ¶ — новий рядок.\n"
     "# f1–f3 — «Як утворюється»: мітка, формула, приклад ([дужками] — форма). ex1–ex3 — приклади з перекладом. Переклади без роду.")

def R(name, lvl, uk, ru, use_uk, use_ru, forms, exs, markers='', vs='', note_uk='', note_ru=''):
    r = dict.fromkeys(H, '')
    r.update(name=name, level=lvl, uk=uk, ru=ru, use_uk=use_uk, use_ru=use_ru, markers=markers, vs=vs, note_uk=note_uk, note_ru=note_ru)
    for i, (t, f, e) in enumerate(forms, 1): r[f'f{i}_tag'], r[f'f{i}'], r[f'f{i}_ex'] = t, f, e
    for i, (lv, u, ru_) in enumerate(exs, 1): r[f'ex{i}'], r[f'ex{i}_uk'], r[f'ex{i}_ru'] = lv, u, ru_
    for k, v in r.items(): assert '\t' not in v and '\n' not in v, (name, k)
    return '\t'.join(r[h] for h in H)

T = {}   # id → (topic, group, rows)

T['nouns'] = (dict(title='Lietvārds', tabs=['Vīr. dzimte', 'Siev. dzimte', 'Daudzskaitlis']), dict(title=('Іменник', 'Существительное'), kind=('Іменник', 'Существительное')), [
 R('Vīriešu dzimte', 'A1', 'Чоловічий рід', 'Мужской род',
   'Іменники чоловічого роду в називному відмінку закінчуються на -s, -š, -is, -us.¶galds, vējš, brālis, tirgus¶Від роду залежать закінчення прикметників.¶liels galds — liela māja',
   'Существительные мужского рода в именительном падеже оканчиваются на -s, -š, -is, -us.¶galds, vējš, brālis, tirgus¶От рода зависят окончания прилагательных.¶liels galds — liela māja',
   [('-s', 'galds, draugs, mežs', 'Mans [draugs] ir students.'), ('-š / -is', 'vējš, kaimiņš, brālis, skapis', 'Mans [brālis] dzīvo Rīgā.'), ('-us', 'tirgus, alus, medus', 'Šis [tirgus] ir liels.')],
   [('Mans [draugs] ir students.', 'Мій друг — студент.', 'Мой друг — студент.'), ('[Vējš] ir stiprs.', 'Вітер сильний.', 'Ветер сильный.'), ('Šis [skapis] ir vecs.', 'Ця шафа стара.', 'Этот шкаф старый.')],
   'galds | draugs | vējš | brālis | tirgus'),
 R('Sieviešu dzimte', 'A1', 'Жіночий рід', 'Женский род',
   'Іменники жіночого роду закінчуються на -a, -e, а деякі — на -s.¶māja, iela, upe, sirds¶Слова жіночого роду на -s треба запам’ятати: sirds, nakts, acs, govs.',
   'Существительные женского рода оканчиваются на -a, -e, а некоторые — на -s.¶māja, iela, upe, sirds¶Слова женского рода на -s нужно запомнить: sirds, nakts, acs, govs.',
   [('-a', 'māja, iela, grāmata', 'Mana [māja] ir zila.'), ('-e', 'upe, maize, egle', '[Upe] ir plata.'), ('-s', 'sirds, nakts, acs', '[Nakts] bija auksta.')],
   [('[Grāmata] ir interesanta.', 'Книжка цікава.', 'Книга интересная.'), ('[Maize] ir svaiga.', 'Хліб свіжий.', 'Хлеб свежий.'), ('Šī [nakts] bija gara.', 'Ця ніч була довга.', 'Эта ночь была длинной.')],
   'māja | iela | upe | sirds | nakts', 'Vīriešu dzimte',
   'Vīriešu dzimte — -s, -š, -is, -us: galds, brālis, tirgus.¶Sieviešu dzimte — -a, -e, -s: māja, upe, sirds.',
   'Vīriešu dzimte — -s, -š, -is, -us: galds, brālis, tirgus.¶Sieviešu dzimte — -a, -e, -s: māja, upe, sirds.'),
 R('Daudzskaitlis', 'A1', 'Множина', 'Множественное число',
   'Множину утворюємо заміною закінчення.¶galds → galdi, māja → mājas¶Чоловічий рід → -i, жіночий → -as, -es, -is.¶Перед -i деякі приголосні змінюються: brālis → brāļi, lācis → lāči.',
   'Множественное число образуем заменой окончания.¶galds → galdi, māja → mājas¶Мужской род → -i, женский → -as, -es, -is.¶Перед -i некоторые согласные меняются: brālis → brāļi, lācis → lāči.',
   [('vīr.', '-s, -š, -is, -us → -i', 'galds → [galdi], brālis → [brāļi]'), ('siev.', '-a → -as, -e → -es', 'māja → [mājas], upe → [upes]'), ('siev. -s', '-s → -is', 'sirds → [sirdis], acs → [acis]')],
   [('Mums ir divi [galdi].', 'У нас два столи.', 'У нас два стола.'), ('Šīs [mājas] ir jaunas.', 'Ці будинки нові.', 'Эти дома новые.'), ('Bērniem ir zilas [acis].', 'У дітей блакитні очі.', 'У детей голубые глаза.')],
   'galdi | brāļi | mājas | upes | sirdis'),
])

T['pronouns'] = (dict(title='Vietniekvārdi', tabs=['Personu', 'Piederības', 'Nenoteiktie']), dict(title=('Займенники', 'Местоимения'), kind=('Займенник', 'Местоимение')), [
 R('Personu vietniekvārdi', 'A1', 'Особові займенники', 'Личные местоимения',
   'Однина: es, tu, viņš, viņa. Множина: mēs, jūs, viņi, viņas.¶Jūs — також увічливе звертання до однієї людини.¶Jūs runājat ļoti labi.',
   'Единственное число: es, tu, viņš, viņa. Множественное: mēs, jūs, viņi, viņas.¶Jūs — также вежливое обращение к одному человеку.¶Jūs runājat ļoti labi.',
   [('vsk.', 'es, tu, viņš, viņa', '[Viņa] ir ārste.'), ('dsk.', 'mēs, jūs, viņi, viņas', '[Mēs] dzīvojam Rīgā.'), ('jūs', 'jūs — pieklājīgi', 'Vai [jūs] runājat latviski?')],
   [('[Es] esmu no Ukrainas.', 'Я з України.', 'Я из Украины.'), ('[Viņi] strādā bankā.', 'Вони працюють у банку.', 'Они работают в банке.'), ('[Jūs] runājat ļoti labi.', 'Ви говорите дуже добре.', 'Вы говорите очень хорошо.')],
   'es | tu | viņš | viņa | mēs | jūs | viņi | viņas'),
 R('Piederības vietniekvārdi', 'A2', 'Присвійні займенники', 'Притяжательные местоимения',
   'mans, tavs, viņa (його), viņas (її), mūsu, jūsu, viņu.¶mans і tavs змінюються за родом: mans draugs, mana draudzene.¶savs — свій (того, хто виконує дію): Viņš mīl savu darbu.',
   'mans, tavs, viņa (его), viņas (её), mūsu, jūsu, viņu.¶mans и tavs меняются по роду: mans draugs, mana draudzene.¶savs — свой (того, кто совершает действие): Viņš mīl savu darbu.',
   [('mans', 'mans / mana, tavs / tava', '[mans] brālis, [mana] māsa'), ('nemainās', 'viņa, viņas, mūsu, jūsu, viņu', '[mūsu] māja, [viņu] bērni'), ('savs', 'savs / sava', 'Viņa ņēma [savu] somu.')],
   [('Šī ir [mana] māja.', 'Це мій будинок.', 'Это мой дом.'), ('[Mūsu] skolotāja ir jauna.', 'Наша вчителька молода.', 'Наша учительница молодая.'), ('Katrs mīl [savu] valodu.', 'Кожен любить свою мову.', 'Каждый любит свой язык.')],
   'mans | tavs | mūsu | jūsu | viņu | savs', 'viņa / sava',
   'viņa / sava — чий саме.¶viņa māja — будинок іншої людини (його).¶sava māja — власний будинок того, хто діє: Viņš remontē savu māju.',
   'viņa / sava — чей именно.¶viņa māja — дом другого человека (его).¶sava māja — собственный дом того, кто действует: Viņš remontē savu māju.'),
 R('Nenoteiktie vietniekvārdi', 'B1', 'Неозначені займенники', 'Неопределённые местоимения',
   'kāds — хтось, якийсь; kaut kas — щось; kaut kur — десь; jebkas — будь-що; jebkurš — будь-який.¶Kāds zvanīja.¶kaut- — щось невідоме, jeb- — будь-що на вибір.',
   'kāds — кто-то, какой-то; kaut kas — что-то; kaut kur — где-то; jebkas — что угодно; jebkurš — любой.¶Kāds zvanīja.¶kaut- — что-то неизвестное, jeb- — что угодно на выбор.',
   [('kaut-', 'kaut kas, kaut kur, kaut kad', 'Vai [kaut kas] notika?'), ('jeb-', 'jebkas, jebkur, jebkurš', 'Zvaniet [jebkurā] laikā.'), ('kāds', 'kāds, kāda', '[Kāds] stāv pie durvīm.')],
   [('[Kāds] atstāja somu.', 'Хтось залишив сумку.', 'Кто-то оставил сумку.'), ('Ejam [kaut kur] paēst.', 'Ходімо десь поїсти.', 'Пойдём куда-нибудь поесть.'), ('Jautājiet [jebkuram] darbiniekam.', 'Запитайте будь-якого працівника.', 'Спросите любого сотрудника.')],
   'kāds | kaut kas | kaut kur | jebkas | jebkurš'),
])

T['questions'] = (dict(title='Jautājumi', tabs=['Vai', 'Jautājamie vārdi']), dict(title=('Питання', 'Вопросы'), kind=('Питання', 'Вопрос')), [
 R('Vai jautājumi', 'A1', 'Питання з vai', 'Вопросы с vai',
   'Загальне питання починаємо з vai, порядок слів не змінюється.¶Tu runā latviski. → Vai tu runā latviski?¶Коротка відповідь — дієсловом: Jā, runāju. Nē, nerunāju.',
   'Общий вопрос начинаем с vai, порядок слов не меняется.¶Tu runā latviski. → Vai tu runā latviski?¶Краткий ответ — глаголом: Jā, runāju. Nē, nerunāju.',
   [('?', 'Vai + teikums?', '[Vai] tev ir laiks?'), ('jā', 'Jā, + darbības vārds', 'Jā, [ir].'), ('nē', 'Nē, + ne- / nav', 'Nē, [nav].')],
   [('[Vai] jūs esat no Rīgas?', 'Ви з Риги?', 'Вы из Риги?'), ('[Vai] veikals ir atvērts?', 'Крамниця відчинена?', 'Магазин открыт?'), ('[Vai] tev garšo kafija?', 'Тобі смакує кава?', 'Тебе нравится кофе?')],
   'vai | jā | nē'),
 R('Jautājamie vārdi', 'A1', 'Питальні слова', 'Вопросительные слова',
   'kas — хто, що; ko — кого, що; kur — де, куди; kad — коли; kāpēc — чому; kā — як; cik — скільки; kurš / kura — який (з кількох).¶Kur tu dzīvo?¶З питальним словом vai не вживаємо.',
   'kas — кто, что; ko — кого, что; kur — где, куда; kad — когда; kāpēc — почему; kā — как; cik — сколько; kurš / kura — какой (из нескольких).¶Kur tu dzīvo?¶С вопросительным словом vai не употребляем.',
   [('kas', 'kas, ko, kam', '[Kas] tas ir?'), ('kur', 'kur, kad, kāpēc, kā', '[Kad] sākas koncerts?'), ('cik', 'cik, kurš, kāds', '[Cik] tas maksā?')],
   [('[Kur] ir stacija?', 'Де вокзал?', 'Где вокзал?'), ('[Kāpēc] tu smejies?', 'Чому ти смієшся?', 'Почему ты смеёшься?'), ('[Kurš] autobuss iet uz centru?', 'Який автобус їде до центру?', 'Какой автобус идёт в центр?')],
   'kas | ko | kur | kad | kāpēc | kā | cik | kurš'),
])

T['negation'] = (dict(title='Noliegums', tabs=['Ne- / nav', 'Nekas, neviens']), dict(title=('Заперечення', 'Отрицание'), kind=('Заперечення', 'Отрицание')), [
 R('Noliegums ar ne-', 'A1', 'Заперечення з ne-', 'Отрицание с ne-',
   'ne- пишемо разом із дієсловом: strādāju → nestrādāju.¶Від būt: ir → nav (не «neir»).¶Після nav те, чого немає, — у родовому відмінку: Man nav laika.',
   'ne- пишем слитно с глаголом: strādāju → nestrādāju.¶От būt: ir → nav (не «neir»).¶После nav то, чего нет, — в родительном падеже: Man nav laika.',
   [('ne-', 'ne + darbības vārds', 'Es [ne]saprotu.'), ('nav', 'ir → nav', 'Šodien [nav] auksti.'), ('nav + ģen.', 'nav + ģenitīvs', 'Man [nav] mašīnas.')],
   [('Es [ne]runāju vāciski.', 'Я не розмовляю німецькою.', 'Я не говорю по-немецки.'), ('Mājās [nav] neviena.', 'Вдома нікого немає.', 'Дома никого нет.'), ('Mums [nav] naudas.', 'У нас немає грошей.', 'У нас нет денег.')],
   'ne- | nav'),
 R('Dubultais noliegums', 'A2', 'Подвійне заперечення', 'Двойное отрицание',
   'З nekas, neviens, nekad, nekur дієслово теж має ne-.¶Es neko neredzu.¶Так само, як в українській і російській: нічого не бачу.',
   'С nekas, neviens, nekad, nekur глагол тоже с ne-.¶Es neko neredzu.¶Так же, как в русском: ничего не вижу.',
   [('neko', 'neko + ne-', 'Es [neko] [ne]zinu.'), ('neviens', 'neviens + ne-', '[Neviens] [ne]atnāca.'), ('nekad', 'nekad, nekur + ne-', 'Viņš [nekad] [ne]kavējas.')],
   [('Viņa [neko] [ne]teica.', 'Вона нічого не сказала.', 'Она ничего не сказала.'), ('Šeit [neviens] [ne]dzīvo.', 'Тут ніхто не живе.', 'Здесь никто не живёт.'), ('Mēs [nekur] [ne]braucam.', 'Ми нікуди не їдемо.', 'Мы никуда не едем.')],
   'nekas | neviens | nekad | nekur'),
])

T['numerals'] = (dict(title='Skaitļa vārdi', tabs=['Pamata', 'Kārtas']), dict(title=('Числівники', 'Числительные'), kind=('Числівник', 'Числительное')), [
 R('Pamata skaitļa vārdi', 'A1', 'Кількісні числівники', 'Количественные числительные',
   'Числівники 1–9 мають рід: viens / viena, divi / divas, četri / četras.¶viens galds, viena māja¶Після 2 і більше іменник — у множині: divi galdi. Після 21, 31 … — в однині: divdesmit viens skolēns.¶desmit і 11–19 не змінюються: desmit minūtes.',
   'Числительные 1–9 имеют род: viens / viena, divi / divas, četri / četras.¶viens galds, viena māja¶После 2 и больше существительное — во множественном числе: divi galdi. После 21, 31 … — в единственном: divdesmit viens skolēns.¶desmit и 11–19 не изменяются: desmit minūtes.',
   [('1–9', 'viens / viena, divi / divas', '[divi] brāļi, [divas] māsas'), ('10–19', 'desmit, vienpadsmit … deviņpadsmit', '[desmit] minūtes'), ('20+', 'divdesmit, simts, tūkstotis', '[divdesmit] eiro')],
   [('Man ir [divi] bērni.', 'У мене двоє дітей.', 'У меня двое детей.'), ('Tas maksā [trīs] eiro.', 'Це коштує три євро.', 'Это стоит три евро.'), ('Klasē ir [divdesmit viens] skolēns.', 'У класі двадцять один учень.', 'В классе двадцать один ученик.')],
   'viens | divi | trīs | desmit | simts | tūkstotis'),
 R('Kārtas skaitļa vārdi', 'A2', 'Порядкові числівники', 'Порядковые числительные',
   'pirmais, otrais, trešais, ceturtais … — змінюються як прикметники: pirmā diena.¶Дати: piektais maijs, piektajā maijā.¶На письмі — цифра з крапкою: 5. maijs, 3. stāvs.',
   'pirmais, otrais, trešais, ceturtais … — изменяются как прилагательные: pirmā diena.¶Даты: piektais maijs, piektajā maijā.¶На письме — цифра с точкой: 5. maijs, 3. stāvs.',
   [('-ais', 'pirmais, otrais, desmitais', '[otrais] stāvs'), ('-ā', 'pirmā, otrā, desmitā', '[trešā] iela'), ('5.', '5. — piektais', '[1.] klase')],
   [('Mēs dzīvojam [trešajā] stāvā.', 'Ми живемо на третьому поверсі.', 'Мы живём на третьем этаже.'), ('Šī ir mana [pirmā] reize Rīgā.', 'Це мій перший раз у Ризі.', 'Это мой первый раз в Риге.'), ('Dzimšanas diena ir [divdesmitajā] jūnijā.', 'День народження — двадцятого червня.', 'День рождения — двадцатого июня.')],
   'pirmais | otrais | trešais | ceturtais | piektais'),
])

T['cases'] = (dict(title='Locījumi', tabs=['Nom.', 'Ģen.', 'Dat.', 'Akuz.', 'Instr.', 'Lok.', 'Vok.']), dict(title=('Відмінки', 'Падежи'), kind=('Відмінок', 'Падеж')), [
 R('Nominatīvs', 'A1', 'Називний відмінок', 'Именительный падеж',
   'Хто, що (kas?) — підмет речення, словникова форма.¶Galds ir liels.¶Також після ir: Tas ir mans draugs.',
   'Кто, что (kas?) — подлежащее, словарная форма.¶Galds ir liels.¶Также после ir: Tas ir mans draugs.',
   [('vīr.', '-s, -š, -is, -us', '[galds], [brālis]'), ('siev.', '-a, -e, -s', '[māja], [upe], [sirds]'), ('dsk.', '-i, -as, -es, -is', '[galdi], [mājas]')],
   [('[Kaķis] guļ.', 'Кіт спить.', 'Кот спит.'), ('[Pilsēta] ir skaista.', 'Місто гарне.', 'Город красивый.'), ('Mani [vecāki] dzīvo laukos.', 'Мої батьки живуть у селі.', 'Мои родители живут в деревне.')],
   'kas?'),
 R('Ģenitīvs', 'A2', 'Родовий відмінок', 'Родительный падеж',
   'Кого, чого (kā?) — належність і частина цілого.¶Annas māja, glāze ūdens¶Стоїть перед словом, яке пояснює: Rīgas centrs.¶Після nav і прийменників no, pie, bez, līdz, uz (місце) — в однині.',
   'Кого, чего (kā?) — принадлежность и часть целого.¶Annas māja, glāze ūdens¶Стоит перед словом, которое поясняет: Rīgas centrs.¶После nav и предлогов no, pie, bez, līdz, uz (место) — в единственном числе.',
   [('vīr.', '-s → -a, -is → -a, -us → -us', 'galda, brāļa, tirgus'), ('siev.', '-a → -as, -e → -es, -s → -s', 'mājas, upes, sirds'), ('dsk.', '-u', 'galdu, māju')],
   [('Tā ir [Annas] grāmata.', 'Це книжка Анни.', 'Это книга Анны.'), ('Lūdzu, glāzi [ūdens].', 'Склянку води, будь ласка.', 'Стакан воды, пожалуйста.'), ('Mēs dzīvojam [Rīgas] centrā.', 'Ми живемо в центрі Риги.', 'Мы живём в центре Риги.')],
   'kā?'),
 R('Datīvs', 'A2', 'Давальний відмінок', 'Дательный падеж',
   'Кому, чому (kam?) — кому даємо, кому подобається, хто має.¶Es dodu draugam grāmatu.¶Man ir — у мене є; man patīk, man garšo.¶У множині всі прийменники вживаємо з давальним: ar draugiem, uz mājām.',
   'Кому, чему (kam?) — кому даём, кому нравится, у кого есть.¶Es dodu draugam grāmatu.¶Man ir — у меня есть; man patīk, man garšo.¶Во множественном числе все предлоги употребляем с дательным: ar draugiem, uz mājām.',
   [('vīr.', '-s → -am, -is → -im, -us → -um', 'draugam, brālim, tirgum'), ('siev.', '-a → -ai, -e → -ei, -s → -ij', 'mammai, upei, sirdij'), ('dsk.', '-iem, -ām, -ēm, -īm', 'draugiem, mājām')],
   [('Viņš uzdāvināja [mammai] ziedus.', 'Він подарував мамі квіти.', 'Он подарил маме цветы.'), ('[Man] patīk mūzika.', 'Мені подобається музика.', 'Мне нравится музыка.'), ('[Bērniem] ir brīvdienas.', 'У дітей канікули.', 'У детей каникулы.')],
   'kam?'),
 R('Akuzatīvs', 'A1', 'Знахідний відмінок', 'Винительный падеж',
   'Кого, що (ko?) — прямий додаток.¶Es lasu grāmatu.¶Після par, pa, caur, pret, ap, gar і після uz — куди: Es eju uz veikalu.',
   'Кого, что (ko?) — прямое дополнение.¶Es lasu grāmatu.¶После par, pa, caur, pret, ap, gar и после uz — куда: Es eju uz veikalu.',
   [('vīr.', '-s → -u, -is → -i, -us → -u', 'galdu, brāli, tirgu'), ('siev.', '-a → -u, -e → -i, -s → -i', 'māju, upi, sirdi'), ('dsk.', '-us, -as, -es, -is', 'galdus, mājas')],
   [('Es dzeru [kafiju].', 'Я п’ю каву.', 'Я пью кофе.'), ('Mēs gaidām [autobusu].', 'Ми чекаємо на автобус.', 'Мы ждём автобус.'), ('Paldies par [palīdzību]!', 'Дякую за допомогу!', 'Спасибо за помощь!')],
   'ko?'),
 R('Instrumentālis', 'B1', 'Орудний відмінок', 'Творительный падеж',
   'З ким, чим (ar ko?) — завжди з ar.¶В однині форма як у знахідному: ar draugu, ar māsu.¶У множині — як у давальному: ar draugiem.¶Транспорт: braukt ar vilcienu.',
   'С кем, чем (ar ko?) — всегда с ar.¶В единственном числе форма как в винительном: ar draugu, ar māsu.¶Во множественном — как в дательном: ar draugiem.¶Транспорт: braukt ar vilcienu.',
   [('vsk.', 'ar + akuzatīvs', 'ar [draugu], ar [karoti]'), ('dsk.', 'ar + datīvs', 'ar [draugiem], ar [bērniem]'), ('transp.', 'ar + transports', 'ar [vilcienu], ar [mašīnu]')],
   [('Es runāju ar [kolēģi].', 'Я розмовляю з колегою.', 'Я говорю с коллегой.'), ('Viņi brauc ar [autobusu].', 'Вони їдуть автобусом.', 'Они едут на автобусе.'), ('Ēdiet zupu ar [karoti].', 'Їжте суп ложкою.', 'Ешьте суп ложкой.')],
   'ar ko?'),
 R('Lokatīvs', 'A1', 'Місцевий відмінок', 'Местный падеж',
   'Де (kur?) — місце і час, без прийменника.¶Rīgā, mājā, skolā, ziemā¶Закінчення: -ā, -ī, -ē, -ū; у множині -os, -ās, -ēs, -īs.',
   'Где (kur?) — место и время, без предлога.¶Rīgā, mājā, skolā, ziemā¶Окончания: -ā, -ī, -ē, -ū; во множественном -os, -ās, -ēs, -īs.',
   [('vīr.', '-s → -ā, -is → -ī, -us → -ū', 'galdā, skapī, tirgū'), ('siev.', '-a → -ā, -e → -ē, -s → -ī', 'mājā, upē, sirdī'), ('dsk.', '-os, -ās, -ēs, -īs', 'mežos, mājās, upēs')],
   [('Mēs dzīvojam [Rīgā].', 'Ми живемо в Ризі.', 'Мы живём в Риге.'), ('Grāmata ir [somā].', 'Книжка в сумці.', 'Книга в сумке.'), ('[Ziemā] ir auksti.', 'Узимку холодно.', 'Зимой холодно.')],
   'kur?'),
 R('Vokatīvs', 'A2', 'Кличний відмінок', 'Звательный падеж',
   'Звертання до людини.¶Чоловічі імена втрачають -s: Jānis → Jāni!, Pēteris → Pēter!¶Жіночі зазвичай не змінюються: Anna!¶У множині — як у називному: Dārgie draugi!',
   'Обращение к человеку.¶Мужские имена теряют -s: Jānis → Jāni!, Pēteris → Pēter!¶Женские обычно не меняются: Anna!¶Во множественном — как в именительном: Dārgie draugi!',
   [('-s', 'Juris → Juri!', '[Juri], nāc šurp!'), ('-is', 'Jānis → Jāni!', '[Jāni], paldies!'), ('siev.', 'Anna → Anna!', '[Anna], kur tu esi?')],
   [('Labrīt, [Jāni]!', 'Доброго ранку, Янісе!', 'Доброе утро, Янис!'), ('[Pēter], nāc šurp!', 'Петере, іди сюди!', 'Петер, иди сюда!'), ('Dārgie [draugi]!', 'Дорогі друзі!', 'Дорогие друзья!')]),
])

T['prepositions'] = (dict(title='Prievārdi', tabs=['+ ģenitīvs', '+ akuzatīvs', 'Daudzskaitlī']), dict(title=('Прийменники', 'Предлоги'), kind=('Прийменник', 'Предлог')), [
 R('Prievārdi ar ģenitīvu', 'A2', 'Прийменники з родовим', 'Предлоги с родительным',
   'no — з, від; pie — біля, у (когось); bez — без; līdz — до; uz — на (де?); zem — під; virs — над; aiz — за; pēc — після; pirms — перед.¶Grāmata ir uz galda.¶uz з родовим — «на» (де?), зі знахідним — «куди»: uz galdu.',
   'no — из, от; pie — у, возле; bez — без; līdz — до; uz — на (где?); zem — под; virs — над; aiz — за; pēc — после; pirms — перед.¶Grāmata ir uz galda.¶uz с родительным — «на» (где?), с винительным — «куда»: uz galdu.',
   [('no', 'no, pie, līdz', '[no] Rīgas, [pie] ārsta'), ('uz', 'uz, zem, virs, aiz', '[uz] galda, [zem] gultas'), ('bez', 'bez, pēc, pirms', '[bez] cukura, [pēc] darba')],
   [('Es esmu [no] Ukrainas.', 'Я з України.', 'Я из Украины.'), ('Kaķis guļ [zem] galda.', 'Кіт спить під столом.', 'Кот спит под столом.'), ('Kafiju, lūdzu, [bez] cukura.', 'Каву, будь ласка, без цукру.', 'Кофе, пожалуйста, без сахара.')],
   'no | pie | bez | līdz | uz | zem | pēc | pirms'),
 R('Prievārdi ar akuzatīvu', 'A2', 'Прийменники зі знахідним', 'Предлоги с винительным',
   'par — про, за; pa — по; caur — крізь; pret — проти; ap — навколо; gar — уздовж; uz — куди; ar — з (в однині).¶Mēs runājam par filmu.¶Es eju uz darbu.',
   'par — о, за; pa — по; caur — сквозь; pret — против; ap — вокруг; gar — вдоль; uz — куда; ar — с (в единственном числе).¶Mēs runājam par filmu.¶Es eju uz darbu.',
   [('par', 'par, pret', '[par] filmu, [pret] vēju'), ('pa', 'pa, caur, gar, ap', '[pa] ielu, [caur] mežu'), ('uz', 'uz — kurp?', '[uz] veikalu, [uz] Rīgu')],
   [('Paldies [par] dāvanu!', 'Дякую за подарунок!', 'Спасибо за подарок!'), ('Mēs gājām [pa] krastmalu.', 'Ми йшли набережною.', 'Мы шли по набережной.'), ('Rīt braucam [uz] Liepāju.', 'Завтра їдемо до Лієпаї.', 'Завтра едем в Лиепаю.')],
   'par | pa | caur | pret | ap | gar | uz'),
 R('Prievārdi daudzskaitlī', 'A2', 'Прийменники в множині', 'Предлоги во множественном числе',
   'У множині всі прийменники вживаємо з давальним відмінком.¶uz galda → uz galdiem, ar draugu → ar draugiem¶Це просте правило: не треба пам’ятати, який відмінок у множині.',
   'Во множественном числе все предлоги употребляем с дательным падежом.¶uz galda → uz galdiem, ar draugu → ar draugiem¶Это простое правило: не нужно помнить, какой падеж во множественном числе.',
   [('dsk.', 'prievārds + datīvs', '[ar] draugiem, [bez] bērniem'), ('vīr.', '-iem', '[pie] ārstiem'), ('siev.', '-ām, -ēm, -īm', '[uz] mājām, [par] upēm')],
   [('Viņa runā ar [kolēģiem].', 'Вона розмовляє з колегами.', 'Она говорит с коллегами.'), ('Grāmatas ir uz [plauktiem].', 'Книжки на полицях.', 'Книги на полках.'), ('Viņi ceļo bez [bērniem].', 'Вони подорожують без дітей.', 'Они путешествуют без детей.')]),
])

T['adjectives'] = (dict(title='Īpašības vārdi', tabs=['Saskaņošana', 'Noteiktā galotne', 'Pakāpes', 'Apstākļa v.']), dict(title=('Прикметники', 'Прилагательные'), kind=('Прикметник', 'Прилагательное')), [
 R('Īpašības vārdu saskaņošana', 'A1', 'Узгодження прикметників', 'Согласование прилагательных',
   'Прикметник узгоджується з іменником у роді, числі й відмінку.¶liels galds — liela māja — lieli galdi — lielas mājas',
   'Прилагательное согласуется с существительным в роде, числе и падеже.¶liels galds — liela māja — lieli galdi — lielas mājas',
   [('vīr.', '-s / -š; dsk. -i', '[liels] galds, [lieli] galdi'), ('siev.', '-a; dsk. -as', '[liela] māja, [lielas] mājas'), ('lok.', '-ā', '[lielā] mājā')],
   [('Tas ir [jauns] dators.', 'Це новий комп’ютер.', 'Это новый компьютер.'), ('Mums ir [jauna] mašīna.', 'У нас нова машина.', 'У нас новая машина.'), ('Bērni dzīvo [lielā] pilsētā.', 'Діти живуть у великому місті.', 'Дети живут в большом городе.')]),
 R('Noteiktā galotne', 'B1', 'Означене закінчення', 'Определённое окончание',
   'Означена форма -ais / -ā показує, що предмет уже відомий (як артикль the).¶liels galds — якийсь великий стіл; lielais galds — той великий стіл¶Завжди після šis, tas, mans і у звертаннях: mans mīļais draugs.',
   'Определённая форма -ais / -ā показывает, что предмет уже известен (как артикль the).¶liels galds — какой-то большой стол; lielais galds — тот большой стол¶Всегда после šis, tas, mans и в обращениях: mans mīļais draugs.',
   [('vīr.', '-s → -ais', '[lielais] galds'), ('siev.', '-a → -ā', '[lielā] māja'), ('dsk.', '-ie, -ās', '[lielie] galdi, [lielās] mājas')],
   [('Man patīk [zilā] kleita.', 'Мені подобається ця синя сукня.', 'Мне нравится то синее платье.'), ('Kur ir [vecais] tilts?', 'Де старий міст?', 'Где старый мост?'), ('[Mīļie] draugi, paldies!', 'Любі друзі, дякую!', 'Дорогие друзья, спасибо!')],
   '', 'liels / lielais',
   'liels / lielais — невідоме чи вже відоме.¶liels galds — новий, ще не відомий: Tur ir liels galds.¶lielais galds — уже відомий: Lielais galds ir virtuvē.',
   'liels / lielais — неизвестное или уже известное.¶liels galds — новый, ещё неизвестный: Tur ir liels galds.¶lielais galds — уже известный: Lielais galds ir virtuvē.'),
 R('Salīdzināmās pakāpes', 'A2', 'Ступені порівняння', 'Степени сравнения',
   'Вищий ступінь: -āks / -āka: lielāks, skaistāka.¶Найвищий: vis- + -ākais / -ākā: vislielākais.¶Порівняння — nekā або par: Rīga ir lielāka nekā Jelgava.',
   'Сравнительная степень: -āks / -āka: lielāks, skaistāka.¶Превосходная: vis- + -ākais / -ākā: vislielākais.¶Сравнение — nekā или par: Rīga ir lielāka nekā Jelgava.',
   [('-āks', 'liels → lielāks', '[lētāks] par'), ('vis-', 'vis… -ākais', '[visaugstākais] kalns'), ('nekā', 'A ir -āks nekā B', '[ātrāks] nekā vilciens')],
   [('Šī soma ir [lētāka].', 'Ця сумка дешевша.', 'Эта сумка дешевле.'), ('Rīga ir [lielāka] nekā Jūrmala.', 'Рига більша за Юрмалу.', 'Рига больше Юрмалы.'), ('Tā ir [visskaistākā] vieta.', 'Це найкрасивіше місце.', 'Это самое красивое место.')],
   'nekā | par | vis-'),
 R('Apstākļa vārdi', 'A2', 'Прислівники', 'Наречия',
   'Прислівник від прикметника: -s / -š → -i.¶labs → labi, ātrs → ātri¶Вищий ступінь: -āk (ātrāk), найвищий: vis-…-āk (vislabāk).',
   'Наречие от прилагательного: -s / -š → -i.¶labs → labi, ātrs → ātri¶Сравнительная степень: -āk (ātrāk), превосходная: vis-…-āk (vislabāk).',
   [('-i', 'labs → labi', '[ātri], [skaļi]'), ('-āk', '-i → -āk', '[lēnāk], [biežāk]'), ('vis-', 'vis… -āk', '[vislabāk]')],
   [('Viņš runā [lēni].', 'Він говорить повільно.', 'Он говорит медленно.'), ('Lūdzu, runājiet [skaļāk].', 'Будь ласка, говоріть голосніше.', 'Пожалуйста, говорите громче.'), ('[Vislabāk] man patīk vasara.', 'Найбільше мені подобається літо.', 'Больше всего мне нравится лето.')]),
])

T['verbs'] = (dict(title='Darbības vārdi', tabs=['1. konj.', '2. konj.', '3. konj.', '-ties']), dict(title=('Дієслова', 'Глаголы'), kind=('Дієслово', 'Глагол')), [
 R('1. konjugācija', 'B1', '1-ше дієвідмінювання', '1-е спряжение',
   'Односкладові дієслова: iet, nākt, ēst, dzert, nest.¶Основа теперішнього часу часто інша, ніж в інфінітиві: ēst → es ēdu, iet → es eju.¶Ці форми треба запам’ятати.',
   'Односложные глаголы: iet, nākt, ēst, dzert, nest.¶Основа настоящего времени часто другая, чем в инфинитиве: ēst → es ēdu, iet → es eju.¶Эти формы нужно запомнить.',
   [('tag.', 'dzert: es dzeru, tu dzer', 'es [dzeru] tēju'), ('pag.', 'dzert: es dzēru, viņš dzēra', 'viņš [dzēra] kafiju'), ('nāk.', 'dzert: es dzeršu', 'mēs [dzersim]')],
   [('Viņi [dzer] kafiju.', 'Вони п’ють каву.', 'Они пьют кофе.'), ('Mēs [ejam] mājās.', 'Ми йдемо додому.', 'Мы идём домой.'), ('Vakar viņš [ēda] zivi.', 'Учора він їв рибу.', 'Вчера он ел рыбу.')]),
 R('2. konjugācija', 'B1', '2-ге дієвідмінювання', '2-е спряжение',
   'Дієслова на -āt, -ēt, -īt, -ot з однаковою основою: strādāt, runāt, dzīvot, mazgāt.¶es strādāju, tu strādā, viņš strādā, mēs strādājam¶Минулий: viņš strādāja; майбутній: viņš strādās.',
   'Глаголы на -āt, -ēt, -īt, -ot с одинаковой основой: strādāt, runāt, dzīvot, mazgāt.¶es strādāju, tu strādā, viņš strādā, mēs strādājam¶Прошедшее: viņš strādāja; будущее: viņš strādās.',
   [('tag.', 'es -ju, tu -, mēs -jam', 'es [runāju], tu [runā]'), ('pag.', '-ju, -ji, -ja', 'viņš [runāja]'), ('nāk.', '-šu, -s', 'es [runāšu], viņš [runās]')],
   [('Mēs [dzīvojam] Rīgā.', 'Ми живемо в Ризі.', 'Мы живём в Риге.'), ('Viņa [strādāja] skolā.', 'Вона працювала в школі.', 'Она работала в школе.'), ('Rīt mēs [runāsim] ar ārstu.', 'Завтра ми поговоримо з лікарем.', 'Завтра мы поговорим с врачом.')]),
 R('3. konjugācija', 'B1', '3-тє дієвідмінювання', '3-е спряжение',
   'Дієслова на -īt, -ēt, у яких основа теперішнього часу коротша: lasīt → es lasu, redzēt → es redzu, gulēt → es guļu.¶viņš lasa, viņš redz¶Майбутній — від інфінітива: lasīšu, redzēšu.',
   'Глаголы на -īt, -ēt, у которых основа настоящего времени короче: lasīt → es lasu, redzēt → es redzu, gulēt → es guļu.¶viņš lasa, viņš redz¶Будущее — от инфинитива: lasīšu, redzēšu.',
   [('-īt', 'lasīt: es lasu, viņš lasa', 'tu [lasi]'), ('-ēt', 'redzēt: es redzu, viņš redz', 'viņš [redz]'), ('nāk.', 'lasīšu, redzēšu', 'mēs [redzēsim]')],
   [('Ko tu [lasi]?', 'Що ти читаєш?', 'Что ты читаешь?'), ('Es tevi [redzu].', 'Я тебе бачу.', 'Я тебя вижу.'), ('Bērns [guļ].', 'Дитина спить.', 'Ребёнок спит.')]),
 R('Atgriezeniskie darbības vārdi', 'A2', 'Зворотні дієслова', 'Возвратные глаголы',
   'Закінчення -ties (як -ся): mazgāties, smieties, priecāties.¶es mazgājos, tu mazgājies, viņš mazgājas, mēs mazgājamies, jūs mazgājaties¶Минулий: viņš mazgājās.',
   'Окончание -ties (как -ся): mazgāties, smieties, priecāties.¶es mazgājos, tu mazgājies, viņš mazgājas, mēs mazgājamies, jūs mazgājaties¶Прошедшее: viņš mazgājās.',
   [('tag.', 'es -os, tu -ies, viņš -as', 'es [mazgājos]'), ('dsk.', 'mēs -amies, jūs -aties', 'mēs [priecājamies]'), ('pag.', 'viņš -ās', 'viņš [smējās]')],
   [('Mēs [priecājamies] jūs redzēt.', 'Ми раді вас бачити.', 'Мы рады вас видеть.'), ('Bērni [smejas].', 'Діти сміються.', 'Дети смеются.'), ('Viņš [interesējas] par mākslu.', 'Він цікавиться мистецтвом.', 'Он интересуется искусством.')],
   '-ties | -os | -ies | -as'),
])

T['modals'] = (dict(title='Modālie darbības vārdi', tabs=['Varēt', 'Gribēt', 'Vajadzēt', 'Drīkstēt']), dict(title=('Модальні дієслова', 'Модальные глаголы'), kind=('Модальне дієслово', 'Модальный глагол')), [
 R('Varēt', 'A1', 'Могти', 'Мочь',
   'varēt + інфінітив: могти, мати змогу.¶es varu, tu vari, viņš var¶Vai jūs varat palīdzēt?',
   'varēt + инфинитив: мочь, иметь возможность.¶es varu, tu vari, viņš var¶Vai jūs varat palīdzēt?',
   [('tag.', 'es varu, tu vari, viņš var', 'es [varu] nākt'), ('pag.', 'varēju, varēja', 'mēs [varējām] palikt'), ('ne-', 'nevaru, nevar', 'viņš [nevar] atnākt')],
   [('Vai jūs [varat] atkārtot?', 'Ви можете повторити?', 'Вы можете повторить?'), ('Es [nevaru] atrast atslēgas.', 'Я не можу знайти ключі.', 'Я не могу найти ключи.'), ('Šeit [var] peldēties.', 'Тут можна купатися.', 'Здесь можно купаться.')]),
 R('Gribēt', 'A1', 'Хотіти', 'Хотеть',
   'gribēt + інфінітив або іменник у знахідному.¶es gribu, tu gribi, viņš grib¶Ввічливо — gribētu: Mēs gribētu rezervēt galdiņu.',
   'gribēt + инфинитив или существительное в винительном.¶es gribu, tu gribi, viņš grib¶Вежливо — gribētu: Mēs gribētu rezervēt galdiņu.',
   [('tag.', 'es gribu, tu gribi, viņš grib', 'es [gribu] ēst'), ('-tu', 'gribētu — pieklājīgi', 'mēs [gribētu] kafiju'), ('ne-', 'negribu, negrib', 'bērni [negrib] gulēt')],
   [('Es [gribu] dzert.', 'Я хочу пити.', 'Я хочу пить.'), ('Mēs [gribētu] rezervēt galdiņu.', 'Ми хотіли б забронювати столик.', 'Мы хотели бы забронировать столик.'), ('Bērni [negrib] gulēt.', 'Діти не хочуть спати.', 'Дети не хотят спать.')]),
 R('Vajadzēt', 'A2', 'Треба', 'Нужно',
   'Той, кому треба, — у давальному: man vajag, tev vajag.¶Mums vajag iet.¶Порада — vajadzētu: Tev vajadzētu atpūsties.¶Обов’язок — також дебітив: man jāiet.',
   'Тот, кому нужно, — в дательном: man vajag, tev vajag.¶Mums vajag iet.¶Совет — vajadzētu: Tev vajadzētu atpūsties.¶Обязанность — также дебитив: man jāiet.',
   [('vajag', 'man / tev vajag + infinitīvs', 'man [vajag] iet'), ('-tu', 'vajadzētu — padoms', 'tev [vajadzētu] atpūsties'), ('ne-', 'nevajag', 'tev [nevajag] uztraukties')],
   [('Mums [vajag] iet.', 'Нам треба йти.', 'Нам нужно идти.'), ('Tev [vajadzētu] izgulēties.', 'Тобі варто виспатися.', 'Тебе стоит выспаться.'), ('[Nevajag] steigties.', 'Не треба поспішати.', 'Не нужно спешить.')]),
 R('Drīkstēt', 'A2', 'Мати дозвіл', 'Иметь разрешение',
   'drīkstēt — можна (дозвіл).¶Vai drīkstu ienākt? — Можна увійти?¶nedrīkst — не можна, заборонено: Šeit nedrīkst smēķēt.',
   'drīkstēt — можно (разрешение).¶Vai drīkstu ienākt? — Можно войти?¶nedrīkst — нельзя, запрещено: Šeit nedrīkst smēķēt.',
   [('tag.', 'es drīkstu, viņš drīkst', 'vai [drīkstu] jautāt'), ('ne-', 'nedrīkst — aizliegts', 'šeit [nedrīkst] stāvēt'), ('pag.', 'drīkstēja', 'bērni [drīkstēja] spēlēties')],
   [('Vai [drīkstu] ienākt?', 'Можна увійти?', 'Можно войти?'), ('Šeit [nedrīkst] smēķēt.', 'Тут не можна палити.', 'Здесь нельзя курить.'), ('Vai šeit [drīkst] fotografēt?', 'Тут можна фотографувати?', 'Здесь можно фотографировать?')],
   '', 'Varēt',
   'varēt — можливість: Es varu peldēt.¶drīkstēt — дозвіл: Šeit drīkst peldēt.',
   'varēt — возможность: Es varu peldēt.¶drīkstēt — разрешение: Šeit drīkst peldēt.'),
])

T['participles'] = (dict(title='Divdabji', tabs=['-ošs', '-is, -usi', '-ams', '-dams', '-ot']), dict(title=('Дієприкметники', 'Причастия'), kind=('Дієприкметник', 'Причастие')), [
 R('Divdabis -ošs', 'B1', 'Дієприкметник на -ošs', 'Причастие на -ošs',
   'Дійсний дієприкметник теперішнього часу — той, що робить.¶augt → augošs, smaidīt → smaidošs¶Уживається як прикметник: augošas cenas.',
   'Действительное причастие настоящего времени — тот, кто делает.¶augt → augošs, smaidīt → smaidošs¶Употребляется как прилагательное: augošas cenas.',
   [('-ošs', 'tagadnes celms + -ošs', '[smaidošs] bērns'), ('-oša', 'sieviešu dzimte', '[augoša] interese'), ('dsk.', '-oši, -ošas, -ošie', '[strādājošie] vecāki')],
   [('Mēs redzam [augošas] cenas.', 'Ми бачимо зростання цін.', 'Мы видим растущие цены.'), ('Tas ir [satraucošs] signāls.', 'Це тривожний сигнал.', 'Это тревожный сигнал.'), ('[Strādājošie] vecāki saņem atbalstu.', 'Працюючі батьки отримують підтримку.', 'Работающие родители получают поддержку.')]),
 R('Divdabis -is, -usi', 'B1', 'Дієприкметник на -is, -usi', 'Причастие на -is, -usi',
   'Дійсний дієприкметник минулого часу — той, що зробив. Потрібен для складених часів.¶ēst → ēdis, ēdusi, ēduši, ēdušas¶Як прикметник: kritušas lapas — опале листя.',
   'Действительное причастие прошедшего времени — тот, кто сделал. Нужно для сложных времён.¶ēst → ēdis, ēdusi, ēduši, ēdušas¶Как прилагательное: kritušas lapas — опавшие листья.',
   [('vīr.', '-is; dsk. -uši', '[nogurušie] tūristi'), ('siev.', '-usi; dsk. -ušas', '[kritušās] lapas'), ('perf.', 'būt + -is', 'esam [ēduši]')],
   [('Uz zemes ir [kritušas] lapas.', 'На землі опале листя.', 'На земле опавшие листья.'), ('[Nogurušie] tūristi atpūtās.', 'Утомлені туристи відпочивали.', 'Уставшие туристы отдыхали.'), ('Mēs jau esam [paēduši].', 'Ми вже поїли.', 'Мы уже поели.')]),
 R('Divdabis -ams, -āms', 'B2', 'Дієприкметник на -ams, -āms', 'Причастие на -ams, -āms',
   'Пасивний дієприкметник теперішнього часу — часто означає можливість.¶redzēt → redzams (видно), saprast → saprotams (зрозуміло), lasīt → lasāms¶Tas nav salīdzināms — це неможливо порівняти.',
   'Страдательное причастие настоящего времени — часто означает возможность.¶redzēt → redzams (видно), saprast → saprotams (понятно), lasīt → lasāms¶Tas nav salīdzināms — это невозможно сравнить.',
   [('-ams', 'redzams, saprotams', '[redzams] no tālienes'), ('-āms', 'lasāms', '[lasāms] teksts'), ('nav', 'nav + -ams', 'tas [nav] [salīdzināms]')],
   [('No torņa ir [redzama] jūra.', 'З вежі видно море.', 'С башни видно море.'), ('Tas ir [saprotams].', 'Це зрозуміло.', 'Это понятно.'), ('Rokraksts nav [lasāms].', 'Почерк неможливо прочитати.', 'Почерк невозможно прочитать.')]),
 R('Divdabis -dams, -dama', 'B2', 'Дієприслівник на -dams, -dama', 'Деепричастие на -dams, -dama',
   'Одночасна дія того самого підмета: роблячи.¶Viņš gāja, dziedādams. — Він ішов, співаючи.¶Узгоджується з підметом: -dams (він), -dama (вона), -dami (вони).',
   'Одновременное действие того же подлежащего: делая.¶Viņš gāja, dziedādams. — Он шёл, напевая.¶Согласуется с подлежащим: -dams (он), -dama (она), -dami (они).',
   [('vīr.', '-dams', '[smaidīdams]'), ('siev.', '-dama', '[runādama]'), ('dsk.', '-dami, -damas', '[dziedādami]')],
   [('Viņš gāja pa ielu, [dziedādams].', 'Він ішов вулицею, співаючи.', 'Он шёл по улице, напевая.'), ('Viņa atbildēja, [smaidīdama].', 'Вона відповіла, усміхаючись.', 'Она ответила, улыбаясь.'), ('Bērni skrēja, [smiedamies].', 'Діти бігли, сміючись.', 'Дети бежали, смеясь.')]),
 R('Divdabis -ot', 'C1', 'Дієприслівник на -ot', 'Деепричастие на -ot',
   'Незмінна форма. Після дієслів сприйняття — дія іншої особи: Mēs dzirdējām viņu dziedot.¶В офіційній мові — зворот на початку речення: Ierodoties Rīgā, zvaniet.¶Зворотні дієслова: -oties (mazgājoties).',
   'Неизменяемая форма. После глаголов восприятия — действие другого лица: Mēs dzirdējām viņu dziedot.¶В официальной речи — оборот в начале предложения: Ierodoties Rīgā, zvaniet.¶Возвратные глаголы: -oties (mazgājoties).',
   [('-ot', 'dziedāt → dziedot', 'dzirdējām [dziedot]'), ('-oties', 'ierasties → ierodoties', '[ierodoties]'), ('apst.', '-ot, teikums', '[Izejot] aizveriet durvis.')],
   [('Mēs redzējām viņus [spēlējot] futbolu.', 'Ми бачили, як вони грають у футбол.', 'Мы видели, как они играют в футбол.'), ('[Izejot] aizveriet durvis.', 'Виходячи, зачиніть двері.', 'Выходя, закройте дверь.'), ('[Ierodoties] viesnīcā, uzrādiet pasi.', 'Після прибуття до готелю пред’явіть паспорт.', 'По прибытии в отель предъявите паспорт.')]),
])

T['passive'] = (dict(title='Ciešamā kārta', tabs=['Tikt', 'Būt']), dict(title=('Пасив', 'Страдательный залог'), kind=('Пасив', 'Страдательный залог')), [
 R('Ciešamā kārta ar tikt', 'B2', 'Пасив із tikt', 'Пассив с tikt',
   'Процес: tikt + дієприкметник на -ts / -ta.¶Māja tiek būvēta. — Будинок будують.¶Минулий: tika būvēta; майбутній: tiks būvēta.',
   'Процесс: tikt + причастие на -ts / -ta.¶Māja tiek būvēta. — Дом строится.¶Прошедшее: tika būvēta; будущее: tiks būvēta.',
   [('tag.', 'tiek + -ts / -ta', '[tiek] remontēts'), ('pag.', 'tika + -ts / -ta', '[tika] atvērta'), ('nāk.', 'tiks + -ts / -ta', '[tiks] paziņots')],
   [('Tilts [tiek] remontēts.', 'Міст ремонтують.', 'Мост ремонтируется.'), ('Muzejs [tika] atvērts 1920. gadā.', 'Музей відкрили 1920 року.', 'Музей был открыт в 1920 году.'), ('Rezultāti [tiks] paziņoti rīt.', 'Результати оголосять завтра.', 'Результаты объявят завтра.')],
   'tiek | tika | tiks'),
 R('Ciešamā kārta ar būt', 'B2', 'Пасив із būt', 'Пассив с būt',
   'Результат, стан: būt + -ts / -ta.¶Durvis ir aizvērtas. — Двері зачинені.¶Порівняй: Durvis tiek aizvērtas — двері зачиняють (процес).',
   'Результат, состояние: būt + -ts / -ta.¶Durvis ir aizvērtas. — Дверь закрыта.¶Сравни: Durvis tiek aizvērtas — дверь закрывают (процесс).',
   [('tag.', 'ir + -ts / -ta', '[ir] slēgts'), ('pag.', 'bija + -ts / -ta', '[bija] izpārdotas'), ('nāk.', 'būs + -ts / -ta', '[būs] pabeigts')],
   [('Veikals [ir] slēgts.', 'Крамниця зачинена.', 'Магазин закрыт.'), ('Biļetes [bija] izpārdotas.', 'Квитки були розпродані.', 'Билеты были распроданы.'), ('Darbs [būs] pabeigts rīt.', 'Робота буде закінчена завтра.', 'Работа будет закончена завтра.')],
   'ir | bija | būs', 'Ciešamā kārta ar tikt',
   'Ciešamā kārta ar tikt — процес: tiek būvēts (будують).¶Ar būt — результат: ir uzbūvēts (уже збудовано).',
   'Ciešamā kārta ar tikt — процесс: tiek būvēts (строят).¶С būt — результат: ir uzbūvēts (уже построено).'),
])

T['clauses'] = (dict(title='Saliktie teikumi', tabs=['Ka, lai', 'Kas, kurš', 'Ja, kad', 'Kārtība']), dict(title=('Складні речення', 'Сложные предложения'), kind=('Речення', 'Предложение')), [
 R('Palīgteikumi ar ka, lai', 'B1', 'Підрядні з ka, lai', 'Придаточные с ka, lai',
   'ka — що: Es zinu, ka viņš nāks.¶lai — щоб: після lai — умовний спосіб (-tu) або теперішній час.¶Перед ka і lai завжди ставимо кому.',
   'ka — что: Es zinu, ka viņš nāks.¶lai — чтобы: после lai — условное наклонение (-tu) или настоящее время.¶Перед ka и lai всегда ставим запятую.',
   [('ka', ', ka + teikums', 'zinām, [ka] …'), ('lai -tu', ', lai + -tu', '… , [lai] nopelnītu'), ('lai', 'lai + tagadne', 'Pasaki, [lai] viņa piezvana.')],
   [('Mēs zinām, [ka] tas ir grūti.', 'Ми знаємо, що це важко.', 'Мы знаем, что это трудно.'), ('Viņš strādā, [lai] nopelnītu naudu.', 'Він працює, щоб заробити гроші.', 'Он работает, чтобы заработать деньги.'), ('Pasaki, [lai] viņa piezvana.', 'Скажи, щоб вона зателефонувала.', 'Скажи, чтобы она позвонила.')],
   'ka | lai'),
 R('Palīgteikumi ar kas, kurš', 'B1', 'Підрядні з kas, kurš', 'Придаточные с kas, kurš',
   'Означальні підрядні: kas (не змінюється) або kurš / kura (змінюється за родом і відмінком).¶Cilvēks, kas tur stāv, ir mans kaimiņš.¶Māja, kurā mēs dzīvojam, ir veca.',
   'Определительные придаточные: kas (не изменяется) или kurš / kura (изменяется по роду и падежу).¶Cilvēks, kas tur stāv, ir mans kaimiņš.¶Māja, kurā mēs dzīvojam, ir veca.',
   [('kas', ', kas …', 'cilvēks, [kas] …'), ('kurš', ', kurš / kura …', 'grāmata, [kuru] …'), ('lok.', ', kurā / kurās …', 'pilsēta, [kurā] …')],
   [('Tā ir grāmata, [kuru] es lasu.', 'Це книжка, яку я читаю.', 'Это книга, которую я читаю.'), ('Pazīstu cilvēku, [kas] tur strādā.', 'Я знаю людину, яка там працює.', 'Я знаю человека, который там работает.'), ('Pilsēta, [kurā] mēs dzīvojam, ir maza.', 'Місто, у якому ми живемо, маленьке.', 'Город, в котором мы живём, маленький.')],
   'kas | kurš | kura | kurā'),
 R('Palīgteikumi ar ja, kad', 'B1', 'Підрядні з ja, kad', 'Придаточные с ja, kad',
   'ja — якщо: Ja līs, mēs paliksim mājās.¶Про майбутнє — майбутній час в обох частинах.¶Нереальна умова — умовний спосіб: Ja būtu laiks, mēs brauktu.¶kad — коли: Kad atbrauksi, piezvani.',
   'ja — если: Ja līs, mēs paliksim mājās.¶О будущем — будущее время в обеих частях.¶Нереальное условие — условное наклонение: Ja būtu laiks, mēs brauktu.¶kad — когда: Kad atbrauksi, piezvani.',
   [('ja', 'ja + nākotne, … nākotne', '[Ja] līs, paliksim'), ('ja -tu', 'ja + -tu, … -tu', '[Ja] būtu, brauktu'), ('kad', 'kad + …', '[Kad] atbrauksi, …')],
   [('[Ja] būs silts, iesim peldēties.', 'Якщо буде тепло, підемо купатися.', 'Если будет тепло, пойдём купаться.'), ('[Ja] mums būtu laiks, mēs palīdzētu.', 'Якби в нас був час, ми допомогли б.', 'Если бы у нас было время, мы бы помогли.'), ('[Kad] atbrauksi, piezvani.', 'Коли приїдеш, зателефонуй.', 'Когда приедешь, позвони.')],
   'ja | kad'),
 R('Vārdu kārtība', 'B1', 'Порядок слів', 'Порядок слов',
   'Звичайний порядок: підмет — присудок — додаток: Es lasu grāmatu.¶Порядок вільний: на початку — уже відоме, наприкінці — нове, важливе.¶Grāmatu lasa Anna. — Книжку читає (саме) Анна.¶Означення стоїть перед іменником: liela māja.',
   'Обычный порядок: подлежащее — сказуемое — дополнение: Es lasu grāmatu.¶Порядок свободный: в начале — уже известное, в конце — новое, важное.¶Grāmatu lasa Anna. — Книгу читает (именно) Анна.¶Определение стоит перед существительным: liela māja.',
   [('S V O', 'subjekts — darbības vārds — objekts', 'Anna [lasa] grāmatu'), ('jauns', 'jaunā informācija — beigās', 'Grāmatu lasa [Anna]'), ('apz.', 'apzīmētājs pirms lietvārda', '[liela] māja')],
   [('Es [dzeru] kafiju katru rītu.', 'Я п’ю каву щоранку.', 'Я пью кофе каждое утро.'), ('Šo māju uzcēla [mans vectēvs].', 'Цей будинок збудував мій дідусь.', 'Этот дом построил мой дедушка.'), ('Rīt mēs [brauksim] uz jūru.', 'Завтра ми поїдемо на море.', 'Завтра мы поедем на море.')]),
])

T['prefixes'] = (dict(title='Priedēkļi', tabs=['Virziens', 'Pabeigtība']), dict(title=('Префікси дієслів', 'Приставки глаголов'), kind=('Префікс', 'Приставка')), [
 R('Priedēkļi: virziens', 'B2', 'Префікси: напрямок', 'Приставки: направление',
   'Префікс уточнює напрямок руху.¶ieiet — увійти, iziet — вийти, aiziet — піти, atnākt — прийти, pāriet — перейти, uzkāpt — піднятися, nokāpt — спуститися, pieiet — підійти, apiet — обійти.¶Viņš iegāja istabā.',
   'Приставка уточняет направление движения.¶ieiet — войти, iziet — выйти, aiziet — уйти, atnākt — прийти, pāriet — перейти, uzkāpt — подняться, nokāpt — спуститься, pieiet — подойти, apiet — обойти.¶Viņš iegāja istabā.',
   [('ie- / iz-', 'iekšā / ārā', '[ie]iet, [iz]iet'), ('aiz- / at-', 'prom / šurp', '[aiz]iet, [at]nākt'), ('uz- / no-', 'augšā / lejā', '[uz]kāpt, [no]kāpt')],
   [('Lūdzu, [ie]nāciet!', 'Будь ласка, заходьте!', 'Пожалуйста, заходите!'), ('Viņš [iz]gāja no mājas.', 'Він вийшов із дому.', 'Он вышел из дома.'), ('Mēs [pār]gājām pāri ielai.', 'Ми перейшли через вулицю.', 'Мы перешли через улицу.')],
   'ie- | iz- | aiz- | at- | pār- | uz- | no- | pie- | ap-'),
 R('Priedēkļi: pabeigtība', 'B2', 'Префікси: завершеність', 'Приставки: завершённость',
   'Префікс часто робить дію завершеною (як «с-», «про-»).¶rakstīt → uzrakstīt, lasīt → izlasīt, ēst → paēst, darīt → izdarīt¶Viņš lasīja grāmatu (процес). — Viņš izlasīja grāmatu (до кінця).',
   'Приставка часто делает действие завершённым (как «с-», «про-»).¶rakstīt → uzrakstīt, lasīt → izlasīt, ēst → paēst, darīt → izdarīt¶Viņš lasīja grāmatu (процесс). — Viņš izlasīja grāmatu (до конца).',
   [('iz-', 'lasīt → izlasīt', '[iz]lasīt'), ('uz-', 'rakstīt → uzrakstīt', '[uz]rakstīt'), ('pa-', 'ēst → paēst', '[pa]ēst')],
   [('Viņa [iz]lasīja grāmatu vienā vakarā.', 'Вона прочитала книжку за один вечір.', 'Она прочитала книгу за один вечер.'), ('Vai jūs jau [pa]ēdāt?', 'Ви вже поїли?', 'Вы уже поели?'), ('Viņš [uz]rakstīja vēstuli.', 'Він написав листа.', 'Он написал письмо.')],
   'iz- | uz- | pa- | sa- | no-'),
])

T['wordformation'] = (dict(title='Vārddarināšana', tabs=['Lietvārdi', 'Īpašības v.', 'Salikteņi']), dict(title=('Словотвір', 'Словообразование'), kind=('Словотвір', 'Словообразование')), [
 R('Lietvārdu darināšana', 'C1', 'Утворення іменників', 'Образование существительных',
   '-šana — дія: lasīšana, peldēšana.¶-ība — властивість, стан: brīvība, draudzība.¶-tājs, -ējs — хто робить: skolotājs, braucējs; жіночий рід — -tāja, -ēja.¶-nieks — пов’язаний із місцем чи справою: zvejnieks, dārznieks.',
   '-šana — действие: lasīšana, peldēšana.¶-ība — свойство, состояние: brīvība, draudzība.¶-tājs, -ējs — кто делает: skolotājs, braucējs; женский род — -tāja, -ēja.¶-nieks — связанный с местом или делом: zvejnieks, dārznieks.',
   [('-šana', 'darbības vārds + -šana', '[lasīšana], [peldēšana]'), ('-ība', 'īpašība, stāvoklis', '[brīvība], [draudzība]'), ('-tājs', '-tājs, -ējs — darītājs', '[skolotājs], [braucējs]')],
   [('[Smēķēšana] ir aizliegta.', 'Паління заборонено.', 'Курение запрещено.'), ('Mums svarīga ir [vienlīdzība].', 'Для нас важлива рівність.', 'Для нас важно равенство.'), ('[Skolotāja] pārbaudīja darbus.', 'Учителька перевірила роботи.', 'Учительница проверила работы.')],
   '-šana | -ība | -tājs | -ējs | -nieks'),
 R('Īpašības vārdu darināšana', 'C1', 'Утворення прикметників', 'Образование прилагательных',
   '-īgs — з певною рисою: laime → laimīgs, spēks → spēcīgs.¶-isks — пов’язаний із чимось: vēsturisks, ekonomisks.¶ne- — заперечення: neparasts, neiespējams.¶bez- — без: bezmaksas, bezgalīgs.',
   '-īgs — с определённой чертой: laime → laimīgs, spēks → spēcīgs.¶-isks — связанный с чем-то: vēsturisks, ekonomisks.¶ne- — отрицание: neparasts, neiespējams.¶bez- — без: bezmaksas, bezgalīgs.',
   [('-īgs', 'lietvārds + -īgs', '[laimīgs], [spēcīgs]'), ('-isks', '-isks — saistīts ar', '[vēsturisks], [ekonomisks]'), ('ne-', 'ne- + īpašības vārds', '[ne]parasts, [ne]iespējams')],
   [('Tā ir [vēsturiska] ēka.', 'Це історична будівля.', 'Это историческое здание.'), ('Viņi ir [laimīgi].', 'Вони щасливі.', 'Они счастливы.'), ('Tas ir [neiespējami].', 'Це неможливо.', 'Это невозможно.')],
   '-īgs | -isks | ne- | bez-'),
 R('Salikteņi', 'C2', 'Складні слова', 'Сложные слова',
   'Два корені в одному слові, пишемо разом.¶Перша частина — корінь або родовий відмінок: lid+osta, ledus+skapis, dzelz+ceļš.¶Перша частина уточнює другу; наголос — на першому складі.',
   'Два корня в одном слове, пишем слитно.¶Первая часть — корень или родительный падеж: lid+osta, ledus+skapis, dzelz+ceļš.¶Первая часть уточняет вторую; ударение — на первом слоге.',
   [('sakne', 'sakne + vārds', '[lid]osta'), ('ģen.', 'ģenitīvs + vārds', '[ledus]skapis'), ('kopā', 'raksta kopā', '[dzelz]ceļš')],
   [('[Lidosta] ir tuvu pilsētai.', 'Аеропорт близько до міста.', 'Аэропорт близко к городу.'), ('Piens ir [ledusskapī].', 'Молоко в холодильнику.', 'Молоко в холодильнике.'), ('[Dzelzceļa] stacija ir centrā.', 'Залізнична станція в центрі.', 'Железнодорожная станция в центре.')]),
])

MOODS_EXTRA = [
 R('Atstāstījuma izteiksme', 'B2', 'Переказовий спосіб', 'Пересказывательное наклонение',
   'Передаємо чужі слова, не ручаючись за них: основа + -ot.¶Viņš esot slims. — Кажуть, він хворий.¶Минуле — esot + -is: Viņš esot aizbraucis.¶Часто в новинах: Policija ziņo, ka vadītājs esot bijis noguris.',
   'Передаём чужие слова, не ручаясь за них: основа + -ot.¶Viņš esot slims. — Говорят, он болен.¶Прошлое — esot + -is: Viņš esot aizbraucis.¶Часто в новостях: Policija ziņo, ka vadītājs esot bijis noguris.',
   [('tag.', '-ot (visām personām)', 'viņš [strādājot]'), ('pag.', 'esot + -is / -usi', '[esot] aizbraukusi'), ('nāk.', '-šot', 'viņi [braukšot]')],
   [('Viņš [esot] slims.', 'Кажуть, він хворий.', 'Говорят, он болен.'), ('Rīt [līšot] lietus.', 'Кажуть, завтра буде дощ.', 'Говорят, завтра будет дождь.'), ('Viņa [esot] aizbraukusi uz Londonu.', 'Кажуть, вона поїхала до Лондона.', 'Говорят, она уехала в Лондон.')],
   'esot | -ot | -šot'),
 R('Izteiksmju kombinācijas', 'C2', 'Поєднання способів', 'Сочетания наклонений',
   'Дебітив + умовний: tev būtu jāatpūšas — тобі слід було б відпочити.¶Дебітив + переказовий: viņam esot jāstrādā — кажуть, йому треба працювати.¶Умовний минулий: mēs būtu braukuši — ми поїхали б (але не поїхали).',
   'Дебитив + условное: tev būtu jāatpūšas — тебе следовало бы отдохнуть.¶Дебитив + пересказывательное: viņam esot jāstrādā — говорят, ему нужно работать.¶Условное прошедшее: mēs būtu braukuši — мы бы поехали (но не поехали).',
   [('-tu jā-', 'būtu jā…', 'tev [būtu] jāatpūšas'), ('-ot jā-', 'esot jā…', 'viņam [esot] jāstrādā'), ('-tu + -is', 'būtu + -is', 'mēs [būtu] braukuši')],
   [('Tev [būtu] jāatpūšas.', 'Тобі слід було б відпочити.', 'Тебе следовало бы отдохнуть.'), ('Viņam [esot] jāstrādā arī svētdien.', 'Кажуть, йому доводиться працювати й у неділю.', 'Говорят, ему приходится работать и в воскресенье.'), ('Ja zinātu, mēs [būtu] atbraukuši agrāk.', 'Якби знали, ми приїхали б раніше.', 'Если бы знали, мы бы приехали раньше.')]),
]

import os, json
G = 'src/content/lv/groups'
order = ['nouns', 'pronouns', 'questions', 'negation', 'numerals', 'cases', 'prepositions', 'adjectives', 'verbs', 'modals', 'participles', 'passive', 'clauses', 'prefixes', 'wordformation']
topics, groups = [], []
for k in order:
    tp, g, rows = T[k]
    assert len(tp['tabs']) == len(rows), k
    open(f'{G}/gr-{k}.tsv', 'w').write('\t'.join(H) + '\n' + C + '\n' + '\n'.join(rows) + '\n')
    topics.append(f"    {{ id: 'gr-{k}', section: 'grammar', title: {{ uk: '{tp['title']}', ru: '{tp['title']}' }}, tabs: {json.dumps(tp['tabs'], ensure_ascii=False).replace('\"', chr(39)).replace('","', '", "')}, list: 'items' }},")
    groups.append(f"    {{ id: 'gr-{k}', topic: 'gr-{k}', type: 'rule', file: 'groups/gr-{k}.tsv',\n      title: {{ uk: '{g['title'][0]}', ru: '{g['title'][1]}' }}, kind: {{ uk: '{g['kind'][0]}', ru: '{g['kind'][1]}' }} }},")
m = open(f'{G}/moods.tsv').read().rstrip('\n') + '\n' + '\n'.join(MOODS_EXTRA) + '\n'
open(f'{G}/moods.tsv', 'w').write(m)
open('/tmp/lvgram_pack.txt', 'w').write('\n'.join(topics) + '\n@@\n' + '\n'.join(groups))
print(sum(len(T[k][2]) for k in order) + len(MOODS_EXTRA))
