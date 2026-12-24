"""Поправки к разметке грамматики примеров (24.12.2026). Запуск: python3 tools/gram/fix.py — после run.py или правки примеров.

Разборщик (analyze.py) узнаёт времена и части речи, но не конструкции: «She did show…» он называл отрицанием,
«Built in 1850, …» — Past Simple, «We wish we had…» — действием в прошлом. Здесь:
1. у примера, построенного на правиле уровня (колонки rule в words.tsv, таблицы правил, конструкция в самом предложении),
   первым пунктом — это правило: код R:<название правила>, текст — «суть» из rule-steps.js;
2. убираем коды, которые этому правилу противоречат;
3. общие поправки (has got, Has the movie started, a / an перед показанным словом) и ручные — OWN.
Повторный запуск ничего не меняет."""
import csv, glob, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from rules import RULES
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
DIR = ROOT + '/src/content/en/'
def norm(s): return re.sub(r'\s+', ' ', s.replace('[', '').replace(']', '').replace('’', "'").strip())
def key(s):
    h = 0x811c9dc5
    for ch in norm(s).lower(): h = ((h ^ ord(ch)) * 0x01000193) & 0xffffffff
    return format(h, '08x')
rows = lambda f: list(csv.DictReader([l for l in open(f, encoding='utf-8') if not l.startswith('#')], delimiter='\t', quoting=3))

NAME = {k: v[0].split('/', 1)[1] for k, v in RULES.items()}
# правила со своим пунктом в окне; остальные (времена, модальные, условия) окно уже называет кодами разборщика
OWN_NOTE = set('''PTIME PPLACE MUCH SOME TOO FEW NOART STACT ADV REP INDQ ASAS SOSUCH QTAG HADB BOTH SODO ALL WHOLE VBOTH WHERE WHOSE
NDEF WISH WISHPP IFONLY RATHER ASIF HAVEDONE GETDONE BEUSED THEMORE MIXED NEGINV PRESPART PASTPART ITCLEFT WHATCLEFT IMPPASS PASSINF FUTPAST EMPHDO ITSTIME
INVCOND SUBJ BUTFOR OTHERWISE SOTHAT ONLYINV NEEDNT FRONT BETO FACTTHAT CONCAS NOMIN ELLIP SUBST SPOKEN FORMAL'''.split())
CODE = {(v[0].split('/')[0], NAME[k]): k for k, v in RULES.items() if k in OWN_NOTE}

S = {}   # ключ → (предложение, код правила)
for r in rows(DIR + 'words.tsv'):
    for e, k in (('example', 'rule'), ('example2', 'rule2'), ('example3', 'rule3'), ('example4', 'rule4')):
        if r.get(e): S.setdefault(key(r[e]), (norm(r[e]), r[k] or ''))
for f in sorted(glob.glob(DIR + 'groups/*.tsv')):
    g = os.path.basename(f)[:-4]
    for r in rows(f):
        for e in ('ex1', 'ex2', 'ex3', 'ex4'):
            if r.get(e) and re.search('[A-Za-z]', r[e]): S.setdefault(key(r[e]), (norm(r[e]), CODE.get((g, r.get('name') or ''), '')))
TWIN = {}   # в британской версии — got и per cent: у таких предложений свой ключ, пояснение то же
for k, (s, c) in list(S.items()):
    for a, b in (('gotten', 'got'), ('percent', 'per cent')):
        if re.search(rf'\b{a}\b', s): u = re.sub(rf'\b{a}\b', b, s); S.setdefault(key(u), (u, c)); TWIN[key(u)] = (k, a, b)

# конструкция видна в самом предложении (примеры фразовых глаголов, идиом и других подборок)
def guess(s):
    l = s.lower()
    if re.search(r"\bwish(es|ed)? (?:that )?(?:i|we|you|he|she|it|they|there|(?:the|my|our|his|her|their) \w+) (?:had|hadn't|were|weren't|was|wasn't|could|couldn't|would|didn't|\w+ed)\b", l): return 'WISHPP' if re.search(r"\bwish\w* .*?\bhad(n't)? \w+", l) and not re.search(r"\bwish\w* .*?\bhad (a|an|the|more|no|some|enough|to)\b", l) else 'WISH'
    if re.search(r'\bif only\b', l): return 'IFONLY'
    if re.search(r"('d|would) rather\b", l): return 'RATHER'
    if re.search(r"('d|had) better\b", l): return 'HADB'
    if re.search(r'\bas (if|though)\b', l): return 'ASIF'
    if re.search(r"\bit's (about |high )?time (we|you|he|she|they|i|the|this|that)\b", l): return 'ITSTIME'
    if re.search(r"(\b(am|is|are|was|were|be|been|get|gets|got|getting|gotten)|'s|'re|'m)( not| \w+ly)? used to\b", l) or re.search(r"\bhardworking and used to\b", l): return 'BEUSED'
    if re.match(r"(never|rarely|seldom|hardly|not once|not only|at no|under no|little did|never before|never again)\b.*?\b(had|has|have|did|does|do|was|were|is|are|can|could|will|would|should)\b (?!not)", l) and '?' not in l and re.match(r"(?:\w+ ){1,4}?(had|has|have|did|does|do|was|were|is|are|can|could|will|would|should) (i|you|he|she|it|we|they|the|a|an|anyone|our|his|her|my|their)\b", l): return 'NEGINV'
    if re.match(r"(only|not until)\b.*\b(did|had|has|have|do|does|was|were|can|could|will) (i|you|he|she|it|we|they|the|a|his|her)\b", l) and '?' not in l: return 'ONLYINV'
    if re.match(r'(so|such)\b.*\b(is|are|was|were|did)\b.* that ', l) and re.match(r'(so \w+ly? ?\w* (is|are|was|were|did)|such (is|are|was|were|a))', l): return 'SOTHAT'
    m = re.match(r"([a-z]+)\b[^,.!?]*, (the|a|an|he|she|it|we|they|i|you|his|her|our|my|several|\w+) ", l)
    if m and m.group(1) in PART: return 'PASTPART'
    return ''
PART = set('built made found left caught held given known seen told born written taken driven chosen forced based located supported designed inspired surrounded damaged stored organized founded'.split())

UNREAL = {'PAST', 'PASTP', 'PASTPC', 'PASTC', 'PAST_DO', 'PASS_PAST', 'PASS_PERF'}
def was(c): return c[0] in UNREAL or c[0] == 'BE' and c[2] in ('was', 'were') or c[0] == 'THERE' and c[1] in ('was', 'were') or c[0] == 'HAVETO' and c[1].startswith('had')
def at(c, s):   # где в предложении то, о чём код
    x = (c[5] if len(c) > 5 and c[5] else c[2] if c[0] in ('PASS_DO',) else c[1]).lower()
    return s.lower().find(x) if x else -1
LASTBAD = re.compile(r'^last (one|straw|a|brush|bus|carriage|chapter|day|game|line|minute|name|only|piece)$')
ADJ = set('married exhausted divorced concerned confused annoyed frustrated relieved experienced retired stressed opposed curved flawed hackneyed gone'.split())
VOWEL = re.compile(r"(?:[aeio]|u(?!ni|s[eu]|ti|k\b)|hour|honest|heir|hono|11|18|8|MP|FBI|X-)", re.I)

def fix(s, rule, codes):
    l = s.lower(); C = [c.split(':') for c in codes if c and not c.startswith('R:')]
    R = rule if rule in OWN_NOTE else ''
    if not R: R = guess(s)
    drop = lambda f: [c for c in C if not f(c)]
    neg = lambda c: c[0] == 'PAST_DO' and len(c) > 3 and c[3] in ('n', 'q') or c[0] == 'PS_DO' and len(c) > 4 and c[4] in ('n', 'q')
    # --- общие поправки
    out = []
    for c in C:
        h, fr = c[0], (c[5].lower() if len(c) > 5 else '')
        if h in ('PASS_PRES', 'PAST') and (c[1] == 'got' or c[2:3] == ['got']) and re.search(r"('s|'ve|\bhas|\bhave)( only| all)? got\b", l) and h != 'PASTP' and not re.search(r"('s|'ve|has|have) (just|already) got", l): c = ['HAVEGOT', '']
        elif h == 'PASS_PRES' and c[1] == 'been': c = ['PP', '', 'been', '', '', '']
        elif h == 'PASS_PRES' and c[1] == 'lost' and "he's lost" in l: c = ['PP', '', 'lost', '', '', '']
        elif h == 'PAST' and re.search(r"(^| )(had|hadn't)( |$)", fr) and c[2] != 'had': c = ['PASTP', c[1], c[2], '', '', c[5]]
        elif h == 'PAST' and re.search(r"(^| )(has|have|hasn't|haven't)( |$)", fr): c = ['PP', c[1], c[2], '', '', c[5]]
        elif h == 'PAST' and c[1] == '' and c[2].lower() in ('left', 'found', 'used') : continue
        elif h == 'PAST' and c[1] == '' and len(c) > 5 and c[5][:1].isupper() and s.startswith(c[5]) and not c[5].lower().startswith('never'): continue   # Built in 1850, …
        elif h == 'PAST' and c[1] == '' and c[2] == 'had' and re.search(r'\bhad\b', fr): continue   # Never had the students seen…
        elif h == 'PS3' and c[1] == '' and c[2] == 'has': continue
        elif h == 'PP' and re.search(r"(needn't|must|should|could|might|would|may)\b", fr):
            m = re.search(r"\b(must|should|could|might|would|may)\b", fr)
            if not m or any(x[0] == 'MODPERF' for x in C): continue
            c = ['MODPERF', m.group(1)]
        elif h == 'C0' and re.search(r'\bas (if|though)\b', l) and not re.search(r'(?<!as )\bif\b', l): continue
        elif h == 'MK' and c[1] == 'past' and LASTBAD.match(c[2]): continue
        elif h in ('PASS_PRES', 'PASS_PAST') and c[1] in ADJ: c = ['BE', '', 'is' if h == 'PASS_PRES' else 'was', '', '', '']
        elif h == 'BE' and c[2] == 'be':   # Be careful! — просьба; To be honest — просто оборот
            if not re.match(r'(please )?be\b', l): continue
            c = ['IMP', 'Be' if s[0] == 'B' else 'be', '']
        elif h == 'PASS' and c[1] in ('married', 'lost', 'used'): continue
        elif h == 'PASS_MOD' and len(c) < 3:   # must be solved — показываем и глагол, и модальное; confused, stuck, expired — прилагательные, не пассив
            m = re.search(r'\b' + c[1] + r"(?:n't)? (?:\w+ )*?be (?:readily |still )?(\w+)", l)
            if not m or m.group(1) in ADJ | {'stuck', 'expired'}: continue
            c = ['PASS_MOD', m.group(1), c[1]]
        elif h == 'ART' and c[1] in ('a', 'an') and bool(VOWEL.match(c[2])) != (c[1] == 'an'):
            m = re.search(r'\b' + c[1] + r"\s+((?:[\w'-]+\s+){1,5}?" + re.escape(c[2]) + r')\b', s, re.I)   # показываем фразу целиком: an old friend, а не «an friend»
            if m: c = ['ART', c[1], m.group(1)]
        if c not in out: out.append(c)
    C = out
    if len([c for c in C if c[0] == 'BE' and c[1:2] == ['']]) and len([c for c in C if c[0] == 'BE']) > 1:   # одно и то же to be не повторяем
        seen = {c[2] in ('was', 'were') for c in C if c[0] == 'BE' and c[1]}; C = drop(lambda c: c[0] == 'BE' and c[1] == '' and (c[2] in ('was', 'were')) in seen)
    # --- по правилу примера
    if R in ('WISH', 'WISHPP', 'IFONLY', 'ITSTIME'): C = drop(lambda c: was(c) or c[0] == 'MODPERF' or c[0] == 'MOD' and c[1] in ('could', 'would'))
    if R == 'ASIF':
        p = min([x for x in (l.find(' as if'), l.find(' as though')) if x >= 0] or [len(l)])
        C = drop(lambda c: (was(c) or c[0] == 'MOD') and at(c, s) > p)
    if R in ('MIXED', 'INVCOND', 'BUTFOR'): C = drop(lambda c: was(c) or c[0] == 'MOD' and c[1] == 'should')
    if R in ('RATHER', 'HADB'): C = drop(lambda c: c[0] == 'MOD' and c[1] == 'would')
    if R == 'EMPHDO': C = drop(lambda c: c[0] in ('PS_DO', 'PAST_DO') and not neg(c))
    if R in ('NEGINV', 'ONLYINV', 'SOTHAT'): C = drop(lambda c: c[0] in ('PS_DO', 'PAST_DO') and "n't" not in (c[5] if len(c) > 5 else '') or c == ['REL', 'that'] or c[0] == 'FRAG')
    if R == 'ITCLEFT': C = drop(lambda c: c[0] == 'REL')
    if R == 'SOSUCH': C = drop(lambda c: c == ['REL', 'that'])
    if R == 'WHERE': C = drop(lambda c: c[0] == 'REL' and c[1] in ('where', 'whose'))
    if R in ('FUTPAST', 'REP'): C = drop(lambda c: c[0] == 'MOD' and c[1] == 'would' or R == 'FUTPAST' and c[0] == 'C2')
    if R == 'BEUSED': C = drop(lambda c: c[0].startswith('PASS') and c[1] == 'used' or c[0] == 'USEDTO' and re.search(r"\bget used\b|\bused to \w+ing", l))
    if R == 'NEEDNT': C = drop(lambda c: c[0] in ('FRAG', 'PP'))
    if R == 'SUBJ':
        p = l.find(' that ')
        C = drop(lambda c: (c[0] in ('PS', 'PASS') or c[0] == 'BE' and c[2] == 'be') and at(c, s) > p >= 0)
    if R in ('THEMORE', 'NOMIN', 'FORMAL', 'ELLIP', 'SUBST'): C = drop(lambda c: c[0] == 'FRAG')
    if R == 'SODO': C = drop(lambda c: len(c) > 5 and re.fullmatch(r'(so |neither |nor )?(do|does|did|am|is|are|was|were|have|has)', c[5]))
    if R == 'FEW': C = drop(lambda c: c[0] == 'QA' and c[1] in ('a few', 'a little'))
    if R == 'PASTPART': C = drop(lambda c: c[0] == 'PAST' and c[1] == '' and c[2][:1].isupper())
    return ([f'R:{NAME[R]}'] if R in OWN_NOTE else []) + [':'.join(c) for c in C]

# предложения, которые разборщик понял неверно: коды целиком (без пункта R — он добавится сам)
OWN = {key(a): b for a, b in (x.split(' | ') for x in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'own.txt'), encoding='utf-8').read().split('\n') if ' | ' in x)}

if __name__ == '__main__':
    p = DIR + 'grammar.tsv'
    L = open(p, encoding='utf-8').read().split('\n'); n = 0; have = set()
    for i, l in enumerate(L):
        if '\t' not in l or l.startswith(('#', 'key\t')): continue
        k, g = l.split('\t'); have.add(k)
        if k not in S: continue
        s, rule = S[k]; new = ';'.join(fix(s, rule, (OWN.get(k) or g).split(';')))
        if new != g: L[i] = k + '\t' + new; n += 1
    new = {k: g for k, g in (l.split('\t') for l in L if '\t' in l and not l.startswith(('#', 'key\t')))}
    for k in S:   # новые предложения: ручная разметка или двойник американского
        if k in have: continue
        g = OWN.get(k) or k in TWIN and re.sub(rf'\b{TWIN[k][1]}\b', TWIN[k][2], new.get(TWIN[k][0], ''))
        if g: L.insert(-1 if L[-1] == '' else len(L), k + '\t' + ';'.join(fix(*S[k], g.split(';')))); have.add(k); n += 1
    L = [l for l in L if l and ('\t' not in l or l.startswith(('#', 'key\t')))] + sorted(l for l in L if '\t' in l and not l.startswith(('#', 'key\t'))) + ['']
    miss = [S[k][0] for k in S if k not in have]
    open(p, 'w', encoding='utf-8').write('\n'.join(L))
    print('исправлено пояснений:', n, '· без пояснения:', len(miss), miss[:5])
