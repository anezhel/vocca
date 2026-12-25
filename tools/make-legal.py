#!/usr/bin/env python3
"""Страницы «Политика конфиденциальности» (privacy/) и «Поддержка» (support/) на трёх языках.
Тексты — здесь; после правки:  python3 tools/make-legal.py && python3 tools/make-sw.py
OWNER и MAIL — кого указать владельцем и куда писать. Пока пусто — на страницах видны пропуски и пометка «Черновик»."""
import html, os, re

OWNER = ''   # имя или компания
MAIL = ''    # отдельная почта для Lalis (будет видна всем)
DATE = {'uk': '24 грудня 2026', 'ru': '24 декабря 2026', 'en': '24 December 2026'}
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GITHUB = 'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement'
NAMES = {'uk': 'Українська', 'ru': 'Русский', 'en': 'English'}
GAP = {'uk': ('ім’я або компанія', 'пошта'), 'ru': ('имя или компания', 'почта'), 'en': ('name or company', 'email')}
DRAFT = {'uk': 'Чернетка: ще не вказано власника й пошту.', 'ru': 'Черновик: ещё не указаны владелец и почта.', 'en': 'Draft: the owner and email are not filled in yet.'}

PRIVACY = {
'ru': dict(big='Privacy', h='Политика', a='конфиденциальности', upd='Обновлено', facts=[
  ('Без аккаунта', 'Имя, почта и телефон не нужны'), ('Всё на телефоне', 'Прогресс не уходит на сервер'), ('Без рекламы', 'И без слежки за действиями')], secs=[
  ('Кто отвечает за Lalis', ['Приложением управляет {owner}. По вопросам о данных пиши на {mail}.']),
  ('Что хранится на телефоне', ['Чтобы помнить твой прогресс, Lalis сохраняет в памяти приложения или браузера:', ['выученные слова, результаты тестов и ошибки', 'дни занятий и время за день', 'настройки: языки, уровни, тему, звук', 'сообщения, написанные в «Сообщить об ошибке»'], 'Эти записи остаются на твоём устройстве. У нас нет к ним доступа. Файл с копией прогресса сохраняется туда, куда укажешь, мы его не получаем.']),
  ('Что видит хостинг', ['Lalis открывается с серверов GitHub. При загрузке GitHub, как любой хостинг, получает IP-адрес и сведения о браузере: они нужны, чтобы доставить страницу и защитить сервис. Мы эти данные не собираем и не используем. Подробнее — в [политике GitHub](' + GITHUB + ').']),
  ('Озвучка слов', ['Слова читает голос телефона или браузера. Некоторые браузеры обрабатывают речь на серверах своего разработчика: тогда туда уходит только текст слова или фразы.']),
  ('Если написать нам', ['Мы увидим твой адрес и то, что есть в письме. Используем это только для ответа, никому не передаём и удаляем по твоей просьбе.']),
  ('Как удалить данные', ['«Сбросить прогресс» в профиле удаляет прогресс выбранного курса. Чтобы стереть всё, удали приложение или данные сайта в настройках браузера. Восстановить их мы не сможем. Копия прогресса есть только у тебя, если её сохранить в «Профиле».']),
  ('Твои права', ['Можно спросить, какие данные о тебе у нас есть, попросить исправить или удалить их, возразить против их использования. Можно и пожаловаться в орган по защите данных своей страны. Чтобы воспользоваться правами, напиши на {mail}.']),
  ('Дети', ['Lalis не спрашивает возраст и не собирает данные о детях.']),
  ('Если что-то изменится', ['Когда появятся аккаунты, подписка или уведомления, мы обновим эту страницу до их включения и поменяем дату вверху.'])]),
'uk': dict(big='Privacy', h='Політика', a='конфіденційності', upd='Оновлено', facts=[
  ('Без акаунта', 'Ім’я, пошта й телефон не потрібні'), ('Усе на телефоні', 'Прогрес не йде на сервер'), ('Без реклами', 'І без стеження за діями')], secs=[
  ('Хто відповідає за Lalis', ['Застосунком керує {owner}. З питаннями про дані пиши на {mail}.']),
  ('Що зберігається на телефоні', ['Щоб пам’ятати твій прогрес, Lalis зберігає в пам’яті застосунку або браузера:', ['вивчені слова, результати тестів і помилки', 'дні занять і час за день', 'налаштування: мови, рівні, тему, звук', 'повідомлення, написані в «Повідомити про помилку»'], 'Ці записи залишаються на твоєму пристрої. Ми не маємо до них доступу. Файл із копією прогресу зберігається туди, куди вкажеш, ми його не отримуємо.']),
  ('Що бачить хостинг', ['Lalis відкривається із серверів GitHub. Під час завантаження GitHub, як будь-який хостинг, отримує IP-адресу й відомості про браузер: вони потрібні, щоб доставити сторінку й захистити сервіс. Ми ці дані не збираємо й не використовуємо. Докладніше — у [політиці GitHub](' + GITHUB + ').']),
  ('Озвучення слів', ['Слова читає голос телефона або браузера. Деякі браузери обробляють мовлення на серверах свого розробника: тоді туди йде лише текст слова або фрази.']),
  ('Якщо написати нам', ['Ми побачимо твою адресу й те, що є в листі. Використовуємо це лише для відповіді, нікому не передаємо й видаляємо на твоє прохання.']),
  ('Як видалити дані', ['«Скинути прогрес» у профілі видаляє прогрес вибраного курсу. Щоб стерти все, видали застосунок або дані сайту в налаштуваннях браузера. Відновити їх ми не зможемо. Копія прогресу є лише в тебе, якщо її зберегти в «Профілі».']),
  ('Твої права', ['Можна запитати, які дані про тебе ми маємо, попросити виправити або видалити їх, заперечити проти їх використання. Можна й поскаржитися до органу із захисту даних своєї країни. Щоб скористатися правами, напиши на {mail}.']),
  ('Діти', ['Lalis не запитує вік і не збирає дані про дітей.']),
  ('Якщо щось зміниться', ['Коли з’являться акаунти, підписка або сповіщення, ми оновимо цю сторінку до їх увімкнення й змінимо дату вгорі.'])]),
'en': dict(big='Privacy', h='Privacy', a='policy', upd='Updated', facts=[
  ('No account', 'No name, email or phone needed'), ('On your phone', 'Progress is not sent to a server'), ('No ads', 'And no tracking')], secs=[
  ('Who runs Lalis', ['Lalis is run by {owner}. For questions about data, write to {mail}.']),
  ('What is kept on your phone', ['To remember your progress, Lalis saves in the app or browser storage:', ['learned words, test results and mistakes', 'study days and time per day', 'settings: languages, levels, theme, sound', 'messages written in “Report a mistake”'], 'These records stay on your device. We have no access to them. A progress backup file is saved where you choose, and we do not receive it.']),
  ('What the hosting sees', ['Lalis loads from GitHub’s servers. Like any hosting, GitHub receives your IP address and browser details, which it needs to deliver the page and keep the service safe. We do not collect or use this data. More in the [GitHub privacy statement](' + GITHUB + ').']),
  ('Reading words aloud', ['Words are read by the voice of your phone or browser. Some browsers process speech on their maker’s servers: in that case only the text of the word or phrase is sent.']),
  ('If you write to us', ['We will see your address and whatever is in your email. We use it only to reply, share it with no one, and delete it if you ask.']),
  ('How to delete your data', ['“Reset progress” in Profile deletes the progress of the current course. To erase everything, delete the app or the site data in your browser settings. We cannot restore it. Only you have a copy, if you saved one in Profile.']),
  ('Your rights', ['You can ask what data we have about you, have it corrected or deleted, and object to its use. You can also complain to the data protection authority in your country. To use these rights, write to {mail}.']),
  ('Children', ['Lalis does not ask for age and does not collect data about children.']),
  ('If something changes', ['When accounts, subscriptions or notifications appear, we will update this page before turning them on and change the date at the top.'])]),
}
SUPPORT = {
'ru': dict(big='Help', h='Нужна', a='помощь?', lead='Напиши на {mail}. Если нашлась ошибка в слове или правиле, пришли само слово и скриншот.', secs=[
  ('Нет звука', ['Прибавь громкость и выключи беззвучный режим. Проверь, что в профиле включено «Озвучивать слова». Если на телефоне нет голоса для языка, слова останутся без звука.']),
  ('Пропал прогресс', ['Прогресс хранится только на телефоне. Он исчезает, если удалить приложение, очистить данные браузера или заниматься в приватной вкладке. Вернуть его можно только из копии. «Профиль» → «Копия прогресса» → «Восстановить из файла».']),
  ('Как перенести прогресс на другой телефон', ['Открой «Профиль» → «Копия прогресса» и нажми «Сохранить копию». Отправь файл на новый телефон, открой там ту же страницу и выбери «Восстановить из файла».']),
  ('Работает ли Lalis без интернета', ['Да, после первой полной загрузки. Интернет нужен только для обновлений.']),
  ('Как поставить Lalis на экран телефона', ['На iPhone открой Lalis в Safari, нажми «Поделиться» и выбери «На экран „Домой“».']),
  ('Слова слишком лёгкие или сложные', ['Открой «Профиль» → «Уровни» и отметь нужные. Можно выбрать несколько.']),
  ('Как начать заново', ['«Профиль» → «Сбросить прогресс». Это удалит прогресс выбранного курса, отменить нельзя.']),
  ('Сколько это стоит', ['Сейчас Lalis бесплатный.'])]),
'uk': dict(big='Help', h='Потрібна', a='допомога?', lead='Напиши на {mail}. Якщо знайшлася помилка в слові або правилі, надішли саме слово й скриншот.', secs=[
  ('Немає звуку', ['Збільш гучність і вимкни беззвучний режим. Перевір, що в профілі ввімкнено «Озвучувати слова». Якщо на телефоні немає голосу для мови, слова залишаться без звуку.']),
  ('Зник прогрес', ['Прогрес зберігається лише на телефоні. Він зникає, якщо видалити застосунок, очистити дані браузера або займатися в приватній вкладці. Повернути його можна лише з копії. «Профіль» → «Копія прогресу» → «Відновити з файлу».']),
  ('Як перенести прогрес на інший телефон', ['Відкрий «Профіль» → «Копія прогресу» й натисни «Зберегти копію». Надішли файл на новий телефон, відкрий там ту саму сторінку й вибери «Відновити з файлу».']),
  ('Чи працює Lalis без інтернету', ['Так, після першого повного завантаження. Інтернет потрібен лише для оновлень.']),
  ('Як поставити Lalis на екран телефона', ['На iPhone відкрий Lalis у Safari, натисни «Поширити» й вибери «На початковий екран».']),
  ('Слова надто легкі або складні', ['Відкрий «Профіль» → «Рівні» й познач потрібні. Можна вибрати кілька.']),
  ('Як почати спочатку', ['«Профіль» → «Скинути прогрес». Це видалить прогрес вибраного курсу, скасувати не можна.']),
  ('Скільки це коштує', ['Зараз Lalis безкоштовний.'])]),
'en': dict(big='Help', h='Need', a='help?', lead='Write to {mail}. If you found a mistake in a word or rule, send the word and a screenshot.', secs=[
  ('No sound', ['Turn up the volume and switch off silent mode. Check that “Read words aloud” is on in Profile. If your phone has no voice for the language, words will have no sound.']),
  ('My progress is gone', ['Progress is kept only on your phone. It disappears if you delete the app, clear browser data or study in a private tab. It can only be brought back from a copy. Profile → Progress backup → Restore from a file.']),
  ('How to move progress to another phone', ['Open Profile → Progress backup and tap “Save a copy”. Send the file to the new phone, open the same page there and choose “Restore from a file”.']),
  ('Does Lalis work offline', ['Yes, after the first full load. The internet is needed only for updates.']),
  ('How to put Lalis on the Home Screen', ['On iPhone, open Lalis in Safari, tap Share and choose “Add to Home Screen”.']),
  ('Words are too easy or too hard', ['Open Profile → Levels and tick the ones you need. You can choose several.']),
  ('How to start over', ['Profile → Reset progress. This deletes the progress of the current course and can’t be undone.']),
  ('How much does it cost', ['Lalis is free now.'])]),
}
OTHER = {'privacy': {'uk': 'Підтримка', 'ru': 'Поддержка', 'en': 'Support'}, 'support': {'uk': 'Політика конфіденційності', 'ru': 'Политика конфиденциальности', 'en': 'Privacy policy'}}
OPEN = {'uk': 'Відкрити Lalis', 'ru': 'Открыть Lalis', 'en': 'Open Lalis'}

def rich(s, l):
    s = html.escape(s, quote=False)
    s = re.sub(r'\[([^\]]+)\]\(([^)]+)\)', r'<a href="\2" rel="noopener">\1</a>', s)
    s = s.replace('{owner}', html.escape(OWNER) if OWNER else f'<mark>[{GAP[l][0]}]</mark>')
    return s.replace('{mail}', f'<a href="mailto:{MAIL}">{MAIL}</a>' if MAIL else f'<mark>[{GAP[l][1]}]</mark>')

def body(parts, l):
    return ''.join('<ul>' + ''.join(f'<li>{rich(x, l)}</li>' for x in p) + '</ul>' if isinstance(p, list) else f'<p>{rich(p, l)}</p>' for p in parts)

def article(kind, l, d):
    o = [f'<article lang="{l}" data-lang="{l}">', f'<header><div class="big" aria-hidden="true">{d["big"]}</div><h1>{d["h"]}<br><em>{d["a"]}</em></h1>']
    if kind == 'privacy': o.append(f'<p class="upd">{d["upd"]}: {DATE[l]}</p>')
    o.append('</header>')
    if not (OWNER and MAIL): o.append(f'<p class="draft">{DRAFT[l]}</p>')
    if 'lead' in d: o.append(f'<section class="card lead"><p>{rich(d["lead"], l)}</p></section>')
    if 'facts' in d: o.append('<div class="facts">' + ''.join(f'<div class="fact fact--{i}"><b>{a}</b><span>{b}</span></div>' for i, (a, b) in enumerate(d['facts'])) + '</div>')
    if kind == 'support': o.append('<div class="card faq">' + ''.join(f'<details><summary>{q}</summary>{body(p, l)}</details>' for q, p in d['secs']) + '</div>')
    else: o += [f'<section class="card"><h2>{h}</h2>{body(p, l)}</section>' for h, p in d['secs']]
    other = 'support' if kind == 'privacy' else 'privacy'
    o.append(f'<footer><a class="cta" href="../">{OPEN[l]}</a><a class="other" href="../{other}/?lang={l}">{OTHER[kind][l]}</a></footer></article>')
    return '\n'.join(o)

def page(kind, data):
    robots = '' if OWNER and MAIL else '\n  <meta name="robots" content="noindex">'
    title = {'privacy': 'Lalis — Privacy policy', 'support': 'Lalis — Support'}[kind]
    tabs = ''.join(f'<button type="button" data-to="{l}">{n}</button>' for l, n in NAMES.items())
    out = f'''<!doctype html>
<!-- GENERATED by tools/make-legal.py -->
<html lang="en" data-theme="aura">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>{robots}
  <link rel="icon" type="image/png" sizes="32x32" href="../icons/favicon-32.png">
  <link rel="stylesheet" href="../src/theme/tokens.css">
  <link rel="stylesheet" href="../legal/legal.css">
  <script src="../legal/legal.js"></script>
</head>
<body class="page--{kind}">
<div class="sky" aria-hidden="true"></div>
<main>
<nav><a class="brand" href="../">LALIS</a><div class="tabs">{tabs}</div></nav>
{chr(10).join(article(kind, l, data[l]) for l in NAMES)}
</main>
</body>
</html>
'''
    os.makedirs(os.path.join(ROOT, kind), exist_ok=True)
    open(os.path.join(ROOT, kind, 'index.html'), 'w', encoding='utf-8').write(out)

page('privacy', PRIVACY); page('support', SUPPORT)
print('privacy/ и support/ готовы' + ('' if OWNER and MAIL else ' (черновик: OWNER и MAIL пустые)'))
