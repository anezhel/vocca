#!/usr/bin/env python3
"""Проверка таблиц слов и групп после правок.  Запуск:  python3 tools/check-content.py
Находит: пустые обязательные колонки, неверный уровень, повторы слов, незакрытые [скобки] в примерах, сдвинутые колонки,
экраны добірок, где примеров меньше, чем слов (у каждого слова на экране — свой пример, по порядку слов),
пояснения («У чому різниця» и др.), где названы не все слова экрана, и экраны без пояснения там, где оно нужно; у правил грамматики — пустые обязательные колонки.
У курса с английскими переводами (english: true в pack.js — латышский) — всё, что переведено на русский, должно быть переведено и на английский."""
import re
import os, sys
import make_words

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONTENT = os.path.join(ROOT, 'src', 'content')
LEVELS = {'A1', 'A2', 'B1', 'B2', 'C1', 'C2'}
# Добірки, где примеры нужны только к связанным словам (give up, make a decision), а не к самому слову (give, decision)
TARGETS_ONLY = {'prepositions.tsv', 'noun-prepositions.tsv', 'adj-prepositions.tsv', 'strong-adjectives.tsv', 'comparatives.tsv', 'phrasal.tsv', 'collocations.tsv', 'make-do.tsv', 'intensifiers.tsv', 'affixes.tsv'}   # strong-adjectives: само слово (cold) в пояснении не нужно — только сильные (07.12.2026)
MAX_EX = 4  # src/groups/relation.js читает ex1–ex4
# Пояснение обязательно: у синонимов — всегда, у остальных добірок — когда на экране 2–3 связанных слова
NOTE_ALWAYS = {'synonyms.tsv'}
# Пояснение не нужно, если в нём был бы только перевод (решение дизайнера, 25.11.2026): у фразовых дієслів — только там,
# где есть что-то кроме перевода (разница, грамматика, «звучить грубо»…)
NOTE_OPTIONAL = {'phrasal.tsv'}
problems = 0
# Уровни, у которых примеры слов уже переписаны под правила своего уровня (A1, A2, B1 — 05.12.2026); дальше — B2, C1–C2
RULE_LEVELS = {'A1', 'A2', 'B1', 'B2', 'C1', 'C2'}
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gram'))
from rules import RULES, OWN_SHARE, LV
shares, lower = {}, {}
# «Как запомнить» у неправильных глаголов: подсказка (verbHints в pack.js) должна подходить к формам
VERB_HINTS = {
    'iau': lambda a, b, c: 'i' in a and 'a' in b and 'u' in c, 'same': lambda a, b, c: a == b == c, 'twin': lambda a, b, c: b == c != a,
    'ought': lambda a, b, c: b == c and re.search('(ought|aught)$', b), 'aba': lambda a, b, c: a == c != b, 'en': lambda a, b, c: c.endswith('n'),
    'own': lambda a, b, c: b.endswith('ew') and re.search('(own|awn)$', c), 'oken': lambda a, b, c: 'o' in b and re.search('o.*en$', c),
    'itten': lambda a, b, c: 'o' in b and re.search('i.*en$', c), 'idden': lambda a, b, c: c == b + b[-1] + 'en',
    'ore': lambda a, b, c: b.endswith('ore') and c.endswith('orn'), 'us': lambda *x: True, 'unique': lambda *x: True,
}


def warn(file, line, text):
    global problems
    problems += 1
    print(f'  {os.path.relpath(file, ROOT)}:{line}  {text}')


def table(path):
    lines = open(path, encoding='utf-8').read().replace('\r', '').split('\n')
    head = lines[0].split('\t')
    rows = []
    for n, l in enumerate(lines[1:], 2):
        if not l.strip() or l.startswith('#'):
            continue
        cells = l.split('\t')
        if len(cells) > len(head):
            warn(path, n, f'лишние колонки ({len(cells)} вместо {len(head)}) — возможно, табуляция внутри текста')
        rows.append((n, {h: (cells[i].strip() if i < len(cells) else '') for i, h in enumerate(head)}))
    return head, rows


def brackets(path, n, r):
    for k, v in r.items():
        if v.count('[') != v.count(']'):
            warn(path, n, f'в колонке {k} не закрыта [скобка]: {v[:60]}')


def english(path, n, name, r):
    """Английские переводы (24.12.2026): к каждой колонке …_ru — такая же …_en, без кириллицы, с теми же строками, апостроф ’"""
    for k, v in r.items():
        if not v or not (k == 'ru' or k.endswith('_ru')) or re.match(r'f\d', k):
            continue
        en = r.get(k[:-2] + 'en', '')
        if not en:
            warn(path, n, f'«{name}»: нет перевода на английский ({k[:-2]}en)')
        elif re.search('[А-Яа-яЁёІіЇїЄєҐґ]', en) or "'" in en:
            warn(path, n, f'«{name}»: в {k[:-2]}en кириллица или прямой апостроф: {en[:60]}')
        elif v.count('¶') != en.count('¶'):
            warn(path, n, f'«{name}»: в {k[:-2]}en другое число строк (¶), чем в {k}')


def gaps(path, n, name, r, ex, fakes):
    """Тест — предложения с пропуском (24.12.2026): в каждом примере выделен ответ, среди неверных вариантов его нет"""
    marks = [m.lower() for m in re.findall(r'\[([^\]]+)\]', r.get(ex) or '')]
    if r.get(ex) and not marks:
        warn(path, n, f'«{name}»: в {ex} выдели [слово] — без этого не будет задания в тесте')
    fk = r.get(fakes) or ''
    wrong = [x.strip() for x in fk.split('|' if '|' in fk else ',') if x.strip()]   # запятая внутри варианта — тогда через «|»
    if wrong and (not 2 <= len(wrong) <= 3 or len({x.lower() for x in wrong}) < len(wrong) or any(x.lower() in marks for x in wrong)):
        warn(path, n, f'«{name}»: в {fakes} нужно 2–3 разных неверных варианта, без самого ответа')
    return marks, wrong


# «Алфавит и чтение» (25.12.2026): буквы по порядку; BASE — буквы без значков, шипящие и свистящие вместе
ALPHABET = {'lv': 'AĀBCČDEĒFGĢHIĪJKĶLĻMNŅOPRSŠTUŪVZŽ'}
BASE = str.maketrans('āēīūģķļņčšžzc', 'aeiugklnsssss')


def alphabet(path, lang, head, rows, words, tests):
    """Таблица букв и её тест: слово начинается с этой буквы и есть в words.tsv с тем же переводом, варианты в тесте отличаются только значками"""
    if ''.join(r['letter'] for _, r in rows) != ALPHABET.get(lang):
        warn(path, 0, 'буквы не все или не по порядку')
    for n, r in rows:
        name, w = r['letter'], words.get(r.get('word'), {})
        empty = [c for c in head if c != 'kind' and not r.get(c)]
        if empty: warn(path, n, f'«{name}»: пустые колонки {", ".join(empty)}')
        if r.get('word', '')[:1].upper() != name: warn(path, n, f'«{name}»: слово «{r.get("word")}» начинается с другой буквы')
        if any(r.get(l) not in re.split(r'[;,] ', w.get(l, '')) for l in ('uk', 'ru', 'en')): warn(path, n, f'«{r.get("word")}»: нет в words.tsv или перевод там другой')
        if any(':' in r.get(c, '') for c in head): warn(path, n, f'«{name}»: двоеточие в пояснении')
    kinds = {r['kind'] for _, r in rows if r.get('kind')}
    for n, rule, marks, wrong in tests:
        if rule in kinds and any(len(x) != len(marks[0]) or x.lower().translate(BASE) != marks[0].translate(BASE) for x in wrong):
            warn(os.path.join(os.path.dirname(os.path.dirname(path)), 'rule-test.tsv'), n, f'«{rule}»: вариант отличается от «{marks[0]}» не только значками над буквами')
    return kinds


for lang in sorted(os.listdir(CONTENT)):
    folder = os.path.join(CONTENT, lang)
    if not os.path.isdir(folder):
        continue
    print(f'Язык {lang}')
    # renamed в pack.js: старых слов в таблице быть не должно, новые — должны, иначе отметка «Вивчено» пропадёт
    pack = os.path.join(folder, 'pack.js')
    pack_js = open(pack, encoding='utf-8').read()
    has_en = 'english: true' in pack_js
    if has_en:   # правила в rule-steps.js и rule-details.js: u(укр., рус., англ.)
        for f in ('rule-steps.js', 'rule-details.js'):
            s = r"'(?:[^'\\]|\\.)*'"
            for x in re.findall(rf"\bu\({s}, {s}\)|\bm\((?:u\([^)]*\)|{s}), {s}, {s}, {s}\)", open(os.path.join(folder, f), encoding='utf-8').read()):
                warn(os.path.join(folder, f), 0, f'нет перевода на английский: {x[:90]}')
    block = re.search(r"renamed: \{(.*?)\n  \}", pack_js, re.S)
    ids = {r.get('id') or r.get('word') for _, r in table(os.path.join(folder, 'words.tsv'))[1]}
    for old, new in re.findall(r"'([^']+)': '([^']+)'", block.group(1)) if block else []:
        if old in ids or new not in ids:
            warn(pack, 0, f'renamed: «{old}» → «{new}» — ' + ('старое слово ещё есть в таблице' if old in ids else 'нового слова нет в таблице'))
    words = os.path.join(folder, 'words.tsv')
    if os.path.exists(words):
        head, rows = table(words)
        seen = {}
        for n, r in rows:
            if not r.get('word'):
                warn(words, n, 'пустое слово (колонка word)')
            if r.get('level') not in LEVELS:
                warn(words, n, f'уровень «{r.get("level")}» — нужен A1, A2, B1, B2, C1 или C2')
            if not (r.get('uk') or r.get('ru')):
                warn(words, n, f'нет перевода: {r.get("word")}')
            key = r.get('word', '').lower()
            if key in seen:
                warn(words, n, f'слово «{r.get("word")}» уже есть в строке {seen[key]} (прогресс у них общий не будет)')
            seen.setdefault(key, n)
            brackets(words, n, r)
            if has_en: english(words, n, r.get('word'), r)
            for sfx in ('', '2', '3', '4'): gaps(words, n, r.get('word'), r, 'example' + sfx, '')
            # грамматика примеров (решение дизайнера, 05.12.2026): у слова уровня из RULE_LEVELS каждый пример — на правиле того же уровня
            if lang == 'en' and r.get('level') in RULE_LEVELS:
                for sfx in ('', '2', '3', '4'):
                    if not r.get('example' + sfx): continue
                    rule = RULES.get(r.get('rule' + sfx, ''))
                    if not rule: warn(words, n, f'«{r.get("word")}»: у примера {sfx or "1"} нет правила (колонка rule{sfx}) — tools/gram/rules.py')
                    elif r['level'] in OWN_SHARE and LV[rule[1]] < LV[r['level']]:
                        if LV[rule[1]] < LV[r['level']] - 2: warn(words, n, f'«{r.get("word")}»: правило {r["rule" + sfx]} уровня {rule[1]} — у {r["level"]} можно на два уровня ниже')
                        lower[r['level']] = lower.get(r['level'], 0) + 1
                    elif rule[1] != r['level']: warn(words, n, f'«{r.get("word")}»: правило {r["rule" + sfx]} уровня {rule[1]}, а слово {r["level"]}')
                    else: shares.setdefault(r['level'], {}).setdefault(r['rule' + sfx], 0); shares[r['level']][r['rule' + sfx]] += 1
        print(f'  words.tsv: {len(rows)} слов')
        for lv, cnt in sorted(shares.items()):
            tot = sum(cnt.values())
            off = [f'{k} {100 * v / tot:.0f}% (цель {RULES[k][2]}%)' for k, v in cnt.items() if abs(100 * v / tot - RULES[k][2]) > 3]
            off += [f'{k} 0% (цель {w[2]}%)' for k, w in RULES.items() if w[1] == lv and k not in cnt and w[2] >= 3]
            if off: warn(words, 0, f'{lv}: доли правил далеко от цели (±3%): ' + ', '.join(off))
            if lv in OWN_SHARE and abs(100 * tot / (tot + lower.get(lv, 0)) - OWN_SHARE[lv]) > 5:
                warn(words, 0, f'{lv}: правил своего уровня {100 * tot / (tot + lower.get(lv, 0)):.0f}% (цель {OWN_SHARE[lv]}% ±5)')
    gdir = os.path.join(folder, 'groups')
    # тест по грамматике: правило → предложения с пропуском
    path = os.path.join(folder, 'rule-test.tsv')
    tests, rows_of, seen_ex = {}, [], set()
    plain_ex = lambda x: re.sub(r'[\[\]]', '', x or '')
    for n, r in table(path)[1]:
        brackets(path, n, r)
        marks, wrong = gaps(path, n, r.get('rule'), r, 'ex', 'fakes')
        if len(marks) != 1 or not wrong or not (r.get('ex_uk') and r.get('ex_ru')):
            warn(path, n, f'«{r.get("rule")}»: нужны предложение с одним [ответом], неверные варианты и перевод')
        if has_en: english(path, n, r.get('rule'), r)
        elif r.get('lvl') not in LEVELS: warn(path, n, f'«{r.get("rule")}»: уровень предложения «{r.get("lvl")}» — нужен A1–C2')
        key = r.get('rule', '') + ' · ' + plain_ex(r.get('ex'))
        if key in seen_ex and not has_en: warn(path, n, f'предложение повторяется: {key}')
        seen_ex.add(key)
        tests[r.get('rule')] = tests.get(r.get('rule'), 0) + 1
        rows_of.append((n, r.get('rule'), marks, wrong))
    print(f'  rule-test.tsv: {sum(tests.values())} предложений')
    for f in sorted(os.listdir(gdir)) if os.path.isdir(gdir) else []:
        if not f.endswith('.tsv'):
            continue
        path = os.path.join(gdir, f)
        head, rows = table(path)
        letters = 'letter' in head and alphabet(path, lang, head, rows, {r['word']: r for _, r in table(words)[1]}, rows_of)
        if 'name' in head or letters:   # в тесте 50 заданий на тему; у алфавита 20, но из запаса не меньше 50
            some = [tests.pop(x, 0) for x in (sorted(letters) if letters else [r['name'] for _, r in rows])]
            need = 50
            if sum(some) < need or min(some) < 3:
                warn(path, 0, f'в rule-test.tsv мало предложений по этой теме: {some} — нужно {need} на тему и 3 на правило')
        note_cols = ('note_uk', 'note_ru') + (('note_en',) if has_en else ())
        for n, r in rows if not letters else []:
            brackets(path, n, r)
            if has_en: english(path, n, r.get('word') or r.get('name'), r)
            if 'word' in head:
                for i in range(1, MAX_EX + 1): gaps(path, n, r.get('word'), r, f'ex{i}', f'fakes{i}')
            if 'name' in head:
                # правило грамматики (rule.js): название, уровень, перевод, «Коли вживаємо», хотя бы одна формула и пример
                if r.get('level') not in LEVELS:
                    warn(path, n, f'«{r.get("name")}»: уровень «{r.get("level")}» — нужен A1–C2')
                for col in ('name', 'uk', 'ru', 'use_uk', 'use_ru', 'f1', 'ex1', 'ex1_uk', 'ex1_ru'):
                    if not r.get(col):
                        warn(path, n, f'«{r.get("name")}»: пустая колонка {col}')
                if bool(r.get('vs')) != bool(r.get('note_uk') and r.get('note_ru')):
                    warn(path, n, f'«{r.get("name")}»: vs и note_uk / note_ru заполняются вместе')
                if r.get('vs') and r.get('vs').lower() not in (r.get('note_uk', '') + r.get('note_ru', '')).lower():
                    warn(path, n, f'«{r.get("name")}»: в пояснении не названо {r.get("vs")}')
            elif 'more2' in head:   # латышские «3 формы» (25.12.2026): начальная форма, настоящее, прошедшее; сами формы сверяет tools/check-lv-forms.mjs
                need = ['v1', 'v2', 'v3', 'more2', 'more3', 'uk', 'ru', 'en', 'level', 'hint'] + [f'ex{i}{x}' for i in (1, 2, 3) for x in ('', '_uk', '_ru', '_en')]
                empty = [c for c in need if not r.get(c)]
                if empty: warn(path, n, f'«{r.get("v1")}»: пустые колонки {", ".join(empty)}')
                if (r.get('hint') == 'same') != (r.get('v2') == r.get('v3')): warn(path, n, f'«{r.get("v1")}»: подсказка «{r.get("hint")}» не подходит к формам')
                if len([x for x in r.get('fakes', '').split(',') if x.strip()]) < 2: warn(path, n, f'«{r.get("v1")}»: в fakes нужно две выдуманные формы')
                if any(len(re.findall(r'\[[^\]]+\]', r.get(f'ex{i}') or '')) != 1 for i in (1, 2, 3)): warn(path, n, f'«{r.get("v1")}»: в каждом примере выдели одну форму')
                if not re.search(r'(^|\s)(vakar|agrāk|bērnībā|pirms|pagājuš\S*)(?=\s)', r.get('ex3') or '', re.I): warn(path, n, f'«{r.get("v1")}»: в примере с прошедшим нужно слово-подсказка — vakar, agrāk, pirms gada')
            elif 'v1' in head:
                if not (r.get('v1') and r.get('v2') and r.get('v3')):
                    warn(path, n, 'нужны все три формы: v1, v2, v3')
                elif not VERB_HINTS.get(r.get('hint'), lambda *x: False)(r['v1'], r['v2'], r['v3']):
                    warn(path, n, f'«{r["v1"]}»: подсказка «{r.get("hint")}» не подходит к формам')
                fakes, real = {x.strip() for x in r.get('fakes', '').split(',') if x.strip()}, {x.strip() for k in ('v1', 'v2', 'v3') for x in r.get(k, '').split('/')}
                if len(fakes) < 3 or fakes & real:
                    warn(path, n, f'«{r.get("v1")}»: в fakes нужно 3–4 неверных формы, без настоящих')
                for i in (1, 2, 3):   # из примеров собираются задания «вставь пропущенное»
                    m = re.findall(r'\[([^\]]+)\]', r.get(f'ex{i}') or '')
                    if len(m) != 1 or m[0].lower() not in [x.strip().lower() for x in r.get(f'v{i}', '').split('/')]:
                        warn(path, n, f'«{r.get("v1")}»: в ex{i} выдели одну форму V{i}')
            elif not r.get('word'):
                warn(path, n, 'пустая колонка word')
            elif not (r.get('to1') or r.get('to1_uk') or r.get('to1_ru')):
                warn(path, n, f'у «{r.get("word")}» нет связанного слова (to1)')
            else:
                # слова на экране: само слово (кроме TARGETS_ONLY) и связанные английские слова to1–to3; у ідіом их нет — один пример
                targets = [r[f'to{i}'] for i in (1, 2, 3) if r.get(f'to{i}')]
                need = max(1, len(targets) + (0 if f in TARGETS_ONLY else 1))
                have = sum(1 for i in range(1, MAX_EX + 1) if r.get(f'ex{i}'))
                if need > MAX_EX:
                    warn(path, n, f'«{r.get("word")}»: слов на экране {need}, а примеров бывает не больше {MAX_EX}')
                elif have < need:
                    warn(path, n, f'«{r.get("word")}»: примеров {have}, а слов на экране {need} — у каждого слова нужен свой пример')
                # в пояснениях без двоеточий: точка и новое предложение (решение дизайнера, 07.12.2026); время 3:00 — можно
                for col in note_cols:
                    if re.search(r'(?<!\d):(?!\d)', r.get(col) or ''):
                        warn(path, n, f'«{r.get("word")}»: двоеточие в {col} — ставь точку и новое предложение')
                # пояснение: называет все слова экрана (на украинском и на русском)
                # у антонимов само слово в пояснении не нужно — только список противоположных (решение дизайнера, 29.11.2026)
                words = targets + ([] if f in TARGETS_ONLY or f == 'antonyms.tsv' else [r['word']])
                if targets and not (r.get('note_uk') or r.get('note_ru')):
                    if f in NOTE_ALWAYS or (len(targets) >= 2 and f not in NOTE_OPTIONAL):
                        warn(path, n, f'«{r.get("word")}»: нет пояснення (note_uk / note_ru)')
                elif targets:
                    for col in note_cols:
                        miss = [w for w in words if not re.search(r'(?<![A-Za-z])' + re.escape(w) + r'(?![A-Za-z])', r.get(col, ''), re.I)]
                        if miss:
                            warn(path, n, f'«{r.get("word")}»: у {col} не названо {", ".join(miss)}')
        print(f'  groups/{f}: {len(rows)} строк')

    for name in tests:
        warn(os.path.join(folder, 'rule-test.tsv'), 0, f'нет правила «{name}»')

# Пояснения «Грамматика» (en/grammar.tsv): есть у каждого примера обеих версий и не противоречат правилу, на котором он построен (24.12.2026)
import fix as gram
GP = os.path.join(CONTENT, 'en', 'grammar.tsv')
notes = {l.split('\t')[0]: (n, l.split('\t')[1]) for n, l in enumerate(open(GP, encoding='utf-8').read().split('\n'), 1) if '\t' in l and not l.startswith(('#', 'key\t'))}
for k, (sent, rule) in gram.S.items():
    if k not in notes:
        warn(GP, 0, f'нет пояснения к примеру «{sent}» — разметь (tools/gram/run.py или own.txt) и запусти tools/gram/fix.py')
    elif ';'.join(gram.fix(sent, rule, (gram.OWN.get(k) or notes[k][1]).split(';'))) != notes[k][1]:
        warn(GP, notes[k][0], f'пояснение к «{sent}» не обновлено — запусти tools/gram/fix.py')
print(f'  пояснения «Грамматика»: {len(gram.S)} примеров')

for f in make_words.stale(): warn(f, 0, 'собран не из нынешней words.tsv — запусти tools/make-sw.py')

print('Всё в порядке' if not problems else f'Найдено замечаний: {problems}')
sys.exit(1 if problems else 0)
