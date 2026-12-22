#!/usr/bin/env python3
"""Проверка кода на мусор (22.12.2026). Запуск: python3 tools/check-code.py
Ищет: экспорты, которыми никто не пользуется; CSS-классы, которых нет в коде; ключи текстов, которые есть
в одном языке и нет в другом (ru / uk / en); t('…'), у которых нет текста. Ничего не меняет — только список.
Классы, которые собираются из кусков ('dslot--' + состояние), попадают в список «может, не используется» — их смотреть глазами."""
import glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
js = {f: open(f, encoding='utf-8').read() for f in glob.glob('src/**/*.js', recursive=True)}
code = '\n'.join(s for f, s in js.items() if '/i18n/' not in f) + open('index.html', encoding='utf-8').read()
allcode = '\n'.join(js.values())
problems = 0

# Задел под скрытые функции («Мої слова», «Повідомити про помилку») — пока не подключены, но нужны
RESERVED = {'addToLearning', 'isAdded', 'ReportSheet'}
print('— Экспорты без использования:')
for f, s in js.items():
    for m in re.finditer(r'export (?:function|const|let|class) ([A-Za-z_]\w*)', s):
        if m.group(1) in RESERVED: continue
        if len(re.findall(r'\b' + m.group(1) + r'\b', allcode)) <= 1:
            print(f'   {f}: {m.group(1)}'); problems += 1

print('— CSS-классы, которых нет в коде:')
css = re.sub(r'/\*.*?\*/', '', ''.join(open(p, encoding='utf-8').read() for p in glob.glob('src/theme/*.css')), flags=re.S)
classes = sorted(set(re.findall(r'\.([a-z][a-z0-9_-]*)', css)))
for c in classes:
    if c in code or c.startswith('t-'): continue
    root = c.split('--')[0]
    dyn = re.search(re.escape(root + '--') + r"['\"`]?\s*\+|" + re.escape(root + '--') + r'\$\{', code)
    if not dyn: print(f'   .{c}'); problems += 1   # классы из кусков ('btn--' + variant) не показываем

print('— Тексты (ru / uk / en):')
node = r"""
const flat=(o,p='',r={})=>{for(const[k,v]of Object.entries(o)){const q=p?p+'.'+k:k;if(v&&typeof v==='object'&&!Array.isArray(v))flat(v,q,r);else r[q]=1}return r};
const L={};for(const l of ['ru','uk','en'])L[l]=flat((await import(process.cwd()+'/src/i18n/'+l+'.js')).default);
console.log(JSON.stringify(L));"""
out = subprocess.run(['node', '--input-type=module', '-e', node], capture_output=True, text=True)
if out.returncode: print('   не удалось прочитать тексты:', out.stderr[:200]); sys.exit(1)
L = json.loads(out.stdout)
for a in L:
    for b in L:
        miss = [k for k in L[a] if k not in L[b]]
        if a != b and miss: print(f'   есть в {a}, нет в {b}: {", ".join(miss[:20])}{" …" if len(miss) > 20 else ""}'); problems += len(miss)
keys = set(re.findall(r"\bt\('([\w.]+)'\s*[,)]", code))   # только целые ключи; t('menu.k_' + x) — собранные, их не проверяем
pre = lambda k: any('.'.join(k.split('.')[:i]) in L['uk'] for i in range(1, k.count('.') + 2))   # pl.words.2 — элемент списка pl.words
bad = [k for k in keys if not pre(k) and not any(x.startswith(k + '.') for x in L['uk'])]
for k in sorted(bad): print(f"   t('{k}') — нет текста"); problems += 1

print('Всё в порядке' if not problems else f'Найдено: {problems}')
