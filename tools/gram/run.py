# Грамматика ко всем примерам (04.12.2026): все английские предложения из words.tsv и groups/*.tsv →
# src/content/en/grammar.tsv: «ключ \t коды». Ключ — FNV-1a 32 от нормализованного предложения (как keyOf в src/core/grammar-notes.js).
# После него — python3 tools/gram/fix.py: правила уровней (R:…), поправки и ручная разметка из own.txt.
import os, sys, glob, re
sys.path.insert(0, os.path.dirname(__file__))
from analyze import analyze, enc, ROOT
def norm(s): return re.sub(r'\s+', ' ', s.replace('[', '').replace(']', '').replace('’', "'").strip().lower())
def key(s):
    h = 0x811c9dc5
    for ch in norm(s):
        h ^= ord(ch); h = (h * 0x01000193) & 0xffffffff
    return format(h, '08x')
def sentences():
    files = [ROOT + '/src/content/en/words.tsv'] + sorted(glob.glob(ROOT + '/src/content/en/groups/*.tsv'))
    for f in files:
        lines = open(f, encoding='utf-8').read().split('\n')
        H = lines[0].split('\t')
        cols = [i for i, h in enumerate(H) if re.fullmatch(r'(ex\d|example\d?)', h)]
        for l in lines[1:]:
            if not l or l.startswith('#'): continue
            r = l.split('\t')
            for i in cols:
                if i < len(r) and r[i].strip() and re.search(r'[A-Za-z]', r[i]): yield r[i].strip()
seen = {}
for s in sentences():
    k = key(s)
    if k not in seen: seen[k] = s
out = []
for k, s in seen.items(): out.append(k + '\t' + enc(analyze(s)))
open(ROOT + '/src/content/en/grammar.tsv', 'w', encoding='utf-8').write('key\tgram\n# Ключ — FNV-1a от примера (нижний регистр, без [ ]); коды — tools/gram/analyze.py, текст — src/core/grammar-notes.js\n' + '\n'.join(sorted(out)) + '\n')
print(len(out))
