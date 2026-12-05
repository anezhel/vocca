#!/usr/bin/env python3
"""Вливает новые примеры (tools/examples/<level>/out*.txt, строки word|slot|rule|en|uk|ru) в src/content/en/words.tsv.
Пример №1 → example / example_uk / example_ru / rule, №2 → example2 … / rule2, №3 → example3 … / rule3.
Колонки rule, rule2, rule3 добавляются в конец таблицы, если их нет.  Запуск:  python3 tools/examples/merge.py a2"""
import os, sys, glob, re
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "gram"))
from analyze import nlp
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WORDS = os.path.join(ROOT, 'src', 'content', 'en', 'words.tsv')
level = sys.argv[1].lower()


def mark(word, en):
    """[слово] в примере — для подсветки: точная фраза, иначе форма слова по лемме (forgot → [forgotten])"""
    if '[' in en: return en
    m = re.search(r'\b' + re.escape(word) + r'\b', en, re.I)
    if m: return en[:m.start()] + '[' + m.group(0) + ']' + en[m.end():]
    words = [w for w in re.findall(r"[A-Za-z']+", word.lower())]
    key = max(words, key=len) if words else word.lower()
    for t in nlp(en):
        tl = t.text.lower()
        if t.lemma_.lower() in (key, word.lower()) or tl.startswith(key[:max(4, len(key) - 2)]) and len(key) > 3:
            return en[:t.idx] + '[' + t.text + ']' + en[t.idx + len(t.text):]
    return en
new = {}
for f in sorted(glob.glob(os.path.join(ROOT, 'tools', 'examples', level, 'out*.txt'))):
    for l in open(f, encoding='utf-8'):
        p = l.rstrip('\n').split('|')
        if len(p) == 6: new[(p[0], int(p[1]))] = p[2:]
lines = open(WORDS, encoding='utf-8').read().split('\n')
head = lines[0].split('\t')
for c in ('rule', 'rule2', 'rule3'):
    if c not in head: head.append(c)
I = {h: i for i, h in enumerate(head)}
out, used = ['\t'.join(head)], set()
for l in lines[1:]:
    if not l.strip() or l.startswith('#'): out.append(l); continue
    cells = l.split('\t'); cells += [''] * (len(head) - len(cells)); changed = False
    if cells[I['level']].lower() == level:
        for slot, sfx in ((1, ''), (2, '2'), (3, '3')):
            k = (cells[I['word']], slot)
            if k in new:
                rule, en, uk, ru = new[k]; used.add(k); changed = True
                en = mark(cells[I['word']], en)
                cells[I['example' + sfx]], cells[I['example' + sfx + '_uk']], cells[I['example' + sfx + '_ru']], cells[I['rule' + sfx]] = en, uk, ru, rule
    out.append('\t'.join(cells) if changed else l)   # остальные строки не трогаем
open(WORDS, 'w', encoding='utf-8').write('\n'.join(out))
print(f'влито {len(used)} из {len(new)} примеров')
missing = set(new) - used
if missing: print('не найдены слова:', sorted(missing)[:20])
