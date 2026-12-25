#!/usr/bin/env python3
"""Слова для телефона (25.12.2026): из content/<язык>/words.tsv собирает папку words/ — base.tsv (слово, уровень, примеры) и по файлу
на каждый язык перевода (uk.tsv, ru.tsv, en.tsv). Приложение сначала скачивает base и язык интерфейса, остальные — потом.
Правим только words.tsv: make-sw.py запускает сборку сам. Строки во всех файлах идут в одном порядке, первая — метка версии."""
import glob, hashlib, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UNUSED = {'rule', 'rule2', 'rule3', 'rule4', 'ipa_uk', 'word_uk'}   # нужны только скриптам в tools/

def files(path):
    """{имя файла: текст} для одной таблицы слов"""
    lines = [l for l in open(path, encoding='utf-8').read().replace('\r', '').split('\n') if l.strip() and not l.startswith('#')]
    head, *rows = [l.split('\t') for l in lines]
    head = [h.strip() for h in head]
    parts = {'base': []}
    for i, h in enumerate(head):
        if h in UNUSED: continue
        lang = next((l for l in ('uk', 'ru', 'en') if h == l or h.endswith('_' + l)), 'base')
        parts.setdefault(lang, []).append(i)
    stamp = '# ' + hashlib.sha256('\n'.join(lines).encode()).hexdigest()[:10]
    return {f'{name}.tsv': '\n'.join([stamp] + ['\t'.join(r[i] if i < len(r) else '' for i in cols) for r in [head] + rows]) + '\n' for name, cols in parts.items()}

def build():
    for path in glob.glob(ROOT + '/src/content/*/words.tsv'):
        folder = path[:-4]
        os.makedirs(folder, exist_ok=True)
        for name, text in files(path).items():
            open(os.path.join(folder, name), 'w', encoding='utf-8').write(text)

def stale():
    """Файлы, которые собраны не из нынешней words.tsv"""
    out = []
    for path in glob.glob(ROOT + '/src/content/*/words.tsv'):
        for name, text in files(path).items():
            f = os.path.join(path[:-4], name)
            if not os.path.exists(f) or open(f, encoding='utf-8').read() != text: out.append(os.path.relpath(f, ROOT))
    return out

if __name__ == '__main__': build()
