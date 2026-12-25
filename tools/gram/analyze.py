# Разметка грамматики примеров words.tsv (03.12.2026): spaCy (pip install spacy + en_core_web_sm) → коды gram / gram2 / gram3.
# Текст пояснений — src/core/grammar-notes.js. Запуск после добавления слов: python3 tools/gram/run.py
import spacy, re, csv, sys, json
import os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
nlp = spacy.load('en_core_web_sm')
MODALS = {'can','could','must','should','may','might','would','shall'}
HABIT = ['every day','every morning','every week','every year','every night','every evening','always','usually','often','never','sometimes','rarely','every time','on mondays','on weekends','twice a','once a','each day']
NOW = ['now','right now','at the moment','currently','today','at present','look!','listen!']
PAST = ['yesterday','last ','ago','in 19','in 20','when i was','when we were','when they were','when he was','when she was','once upon']
PERF = ['already','just','yet','ever','never','since','for years','so far','recently','lately']
def low(s): return s.lower()
IRR = {}
for l in open(ROOT + '/src/content/en/groups/irregular.tsv', encoding='utf-8').read().split('\n')[1:]:
    if not l or l.startswith('#'): continue
    c = l.split('\t'); v1 = c[0].strip()
    for f in c[1].split('/'): 
        f = f.strip()
        if f and f != v1: IRR[f] = v1
V1 = {l.split('\t')[0].strip() for l in open(ROOT + '/src/content/en/groups/irregular.tsv', encoding='utf-8').read().split('\n')[1:] if l and not l.startswith('#')}
def marker(text, lst):
    t = ' ' + low(text) + ' '
    for m in lst:
        mm0 = re.search(r'(?<![a-z])' + re.escape(m.strip()) + r'(?![a-z])', t)
        if mm0:
            i = mm0.start()
            if m in ('last ', 'in 19', 'in 20'):
                mm = re.match(r"(last (?:week|month|year|night|summer|winter|spring|fall|autumn|time|weekend|season|century|\w+day|january|february|march|april|may|june|july|august|september|october|november|december)|in \d{4})", t[i:]); return mm.group(1) if mm else None   # last question — не о времени
            if m == 'ago':
                mm = re.search(r"(\w+ \w+ ago)", t); return mm.group(1) if mm else 'ago'
            if m.startswith('twice a') or m.startswith('once a'):
                mm = re.match(r"((?:twice|once) a \w+)", t[i:]); return mm.group(1) if mm else m
            if m in ('when i was','when we were','when they were','when he was','when she was'): return m
            return m.strip(' !')
    return None
def verb_group(v):
    """aux chain + main verb"""
    aux = [c for c in v.children if c.dep_ in ('aux', 'auxpass', 'neg') and c.i < v.i]
    return aux
def subj_of(v):
    for c in v.children:
        if c.dep_ in ('nsubj', 'nsubjpass', 'expl'): return c
    return None
# Подробнее о временах (05.12.2026): к кодам времён шестым полем — фраза из предложения «подлежащее + глагол»
# (They live, I am reading, She hasn't eaten, Do you know) для строки «Здесь».
TENSES = {'PS', 'PS3', 'PS_DO', 'PAST', 'PAST_DO', 'PC', 'PASTC', 'PP', 'PPC', 'PASTP', 'PASTPC', 'FUT', 'FC', 'FP', 'FPC', 'BE', 'THERE'}
def quote(v, doc):
    s = subj_of(v)
    toks = verb_group(v) + [v] + ([s] if s is not None else [])
    st = min([t.i for t in toks] + ([min(t.i for t in s.subtree)] if s is not None and len(list(s.subtree)) <= 3 else []))
    if v.i - st > 7: st = min(t.i for t in verb_group(v) + [v])
    en = max([v.i] + [c.i for c in v.children if c.dep_ == 'neg' and c.i <= v.i + 2])
    q = doc[st:en + 1].text
    return q.replace(':', '').replace(';', '').replace('’', "'")
def analyze_clause(v, doc):
    c = analyze_clause0(v, doc)
    if c and c[0] in TENSES:
        c = (list(c) + [''] * 5)[:5] + [quote(v, doc)]
    return c
def analyze_clause0(v, doc):
    """returns code for verb group of clause headed by v"""
    aux = verb_group(v)
    auxw = [low(a.text) for a in aux if a.dep_ != 'neg']
    neg = any(c.dep_ == 'neg' for c in v.children)
    s = subj_of(v)
    sub = list(s.subtree) if s is not None else []
    sw = (' '.join(t.text for t in sub) if 0 < len(sub) <= 3 else (s.text if s is not None else '')).replace(':', '').replace(';', '')
    pas = any(a.dep_ == 'auxpass' for a in aux)
    tag = v.tag_; lem = low(v.lemma_)
    q = doc.text.strip().endswith('?')
    nx = lambda k: doc[v.i + k] if v.i + k < len(doc) else None
    to_v = nx(1) is not None and low(nx(1).text) == 'to' and nx(2) is not None and nx(2).tag_ == 'VB'
    # have to / used to / be able to (04.12.2026: «I have to write» — это не просто Present Simple)
    if lem == 'have' and to_v:
        mdw = [low(a.text) for a in aux if a.tag_ == 'MD']
        dw = [low(a.text) for a in aux if low(a.lemma_) == 'do']
        if mdw: form = mdw[0].replace("'ll", 'will').replace('wo', 'will') + (' not' if neg else '') + ' have'
        elif dw: form = {'do': "don't", 'does': "doesn't", 'did': "didn't"}.get(dw[0], dw[0]) + ' have' if neg else dw[0] + ' … have'
        else: form = low(v.text)
        return ['HAVETO', form, nx(2).text]
    if low(v.text) == 'used' and to_v and not aux: return ['USEDTO', nx(2).text]
    if lem == 'be':
        for ch in v.children:
            if low(ch.text) == 'able' and ch.i + 2 < len(doc) and low(doc[ch.i + 1].text) == 'to': return ['ABLE', low(v.text), doc[ch.i + 2].text, '1' if neg else '']
    # modal
    md = [a for a in aux if a.tag_ == 'MD']
    if md:
        m = low(md[0].text).replace("'ll", 'will').replace('wo', 'will') if low(md[0].text) in ("'ll", 'wo') else low(md[0].text)
        if m in ("'ll",): m = 'will'
        if m == 'ca': m = 'can'
        if m == "'d": m = 'would'
        if m == 'will':
            if 'been' in auxw and tag == 'VBG': return ['FPC', sw, v.text]
            if 'have' in auxw and tag == 'VBN': return ['FP', sw, v.text]
            if 'be' in auxw and tag == 'VBG': return ['FC', sw, v.text]
            if pas: return ['PASS_FUT', v.text]
            return ['FUT', sw, v.text, '1' if neg else '']
        if m == 'would' and 'have' in auxw: return ['MODPERF', m]
        if m in ('could','should','must','might','may') and 'have' in auxw and tag == 'VBN': return ['MODPERF', m]
        if pas: return ['PASS_MOD', m]
        return ['MOD', m, v.text, '1' if neg else '']
    if tag == 'VBG' and any(low(a.text) in ('am', 'is', 'are', "'m", "'re", "'s") for a in aux):
        # going to
        nxt = doc[v.i + 1] if v.i + 1 < len(doc) else None
        if lem == 'go' and nxt is not None and low(nxt.text) == 'to' and v.i + 2 < len(doc) and doc[v.i + 2].tag_ == 'VB':
            return ['GOING', sw, doc[v.i + 2].text]
        if 'been' in auxw: return ['PPC', sw, v.text]
        return ['PC', sw, v.text]
    if tag == 'VBG' and any(low(a.text) in ('was', 'were') for a in aux): return ['PASTC', sw, v.text]
    if tag == 'VBG' and 'been' in auxw:
        return ['PASTPC', sw, v.text] if 'had' in auxw or "'d" in auxw else ['PPC', sw, v.text]
    if pas:
        be = [a for a in aux if a.dep_ == 'auxpass']
        t = low(be[0].text) if be else ''
        if t in ('was', 'were'): return ['PASS_PAST', v.text]
        if t in ('is', 'are', 'am', "'s", "'re"): return ['PASS_PRES', v.text]
        if t == 'been': return ['PASS_PERF', v.text]
        return ['PASS', v.text]
    if lem == 'get' and tag == 'VBN' and any(low(a.text) in ('have', 'has', "'ve", "'s") for a in aux) and low(v.text) == 'got': return ['HAVEGOT', sw]
    if tag == 'VBN' and any(low(a.text) in ('have', 'has', "'ve", "'s") for a in aux): return ['PP', sw, v.text, '1' if neg else '']
    if tag == 'VBN' and any(low(a.text) in ('had', "'d") for a in aux): return ['PASTP', sw, v.text]
    if lem == 'be' and v.dep_ in ('ROOT', 'ccomp', 'advcl', 'relcl', 'conj'):
        if s is None and neg and low(doc[0].text) in ('do', "don't"): return ['IMP', 'be', '1']
        if s is not None and low(s.text) == 'there': return ['THERE', {"'s": 'is', "'re": 'are'}.get(low(v.text), low(v.text))]
        return ['BE', sw, low(v.text), '1' if neg else '']
    do = [a for a in aux if low(a.lemma_) == 'do']
    if do and s is None and neg: return ['IMP', v.text, '1']
    if do:
        d = low(do[0].text)
        if d in ('did',): return ['PAST_DO', sw, v.text, 'q' if q else ('n' if neg else '')]
        return ['PS_DO', sw, d, v.text, 'q' if q else ('n' if neg else '')]
    if tag in ('VBP', 'VB', 'VBN') and low(v.text) in IRR and low(v.text) not in V1 and not aux:
        return ['PAST', sw, v.text, IRR[low(v.text)], 'i']
    if tag == 'VBD':
        reg = low(v.text).endswith('ed') and low(v.text) not in IRR   # led, fed, bred — неправильные (25.12.2026)
        base = {'hop': 'hope', 'scar': 'scare'}.get(v.lemma_, v.lemma_) if not re.search(r'pped$|rred$', low(v.text)) else v.lemma_   # hoped — от hope, а не от hop
        return ['PAST', sw, v.text, base, 'r' if reg else 'i']
    if tag == 'VBZ': return ['PS3', sw, v.text]
    if tag == 'VBP': return ['PS', sw, v.text]
    if low(v.text) == 'let' and v.i + 1 < len(doc) and low(doc[v.i + 1].text) in ("'s", 'us'): return ['LETS']
    if v.tag_ in ('VB', 'IN', 'NN') and s is None and v.dep_ == 'ROOT' and (v.i == 0 or low(doc[0].text) in ('please', "don't", 'do', 'never', 'always')): return ['IMP', v.text, '1' if neg else '']
    return None
def extras(doc):
    out = []
    t = low(doc.text)
    for tok in doc:
        if tok.tag_ in ('JJR', 'RBR') and any(low(x.text) == 'than' for x in doc[tok.i:tok.i + 6]):
            out.append(['CMP', tok.text]); break
    for tok in doc:
        if tok.tag_ in ('JJS', 'RBS') and tok.i > 0 and low(doc[tok.i - 1].text) in ('the', 'most') or (tok.tag_ == 'JJS' and any(low(x.text) == 'the' for x in doc[max(0, tok.i - 2):tok.i])):
            out.append(['SUP', tok.text]); break
    for tok in doc:
        if tok.tag_ == 'VBG' and tok.dep_ in ('xcomp', 'dobj', 'ccomp') and tok.head.pos_ == 'VERB' and not any(c.dep_ == 'aux' for c in tok.children):
            out.append(['GER', tok.head.text, tok.text]); break
        if tok.tag_ == 'VBG' and tok.dep_ == 'pcomp': out.append(['GERP', tok.head.text, tok.text]); break
    for tok in doc:
        if tok.tag_ == 'VB' and tok.dep_ == 'xcomp' and any(c.text == 'to' for c in tok.children) and tok.head.pos_ in ('VERB', 'AUX') and low(tok.head.lemma_) not in ('go', 'be', 'have', 'use', 'ought'):
            out.append(['INF', tok.head.text, tok.text]); break
    for tok in doc:
        if tok.tag_ == 'POS' and tok.text in ("'s", "’s", "'"):
            out.append(['POSS', doc[tok.i - 1].text]); break
    if re.search(r'\bif\b', t): out.append(['IF'])
    for tok in doc:
        if tok.dep_ == 'relcl': 
            rel = [c for c in tok.children if low(c.text) in ('who', 'which', 'that', 'where', 'whose', 'whom')]
            if rel: out.append(['REL', low(rel[0].text)]); break
    return out
def cond(doc):
    t = low(doc.text)
    if not re.search(r'\bif\b', t): return None
    ifv = None
    for tok in doc:
        if low(tok.text) == 'if' and tok.head.pos_ in ('VERB', 'AUX'): ifv = tok.head; break
    if ifv is None: return None
    main = ifv.head if ifv.dep_ == 'advcl' else None
    if main is None: return None
    a = analyze_clause(ifv, doc) or ['?']; b = analyze_clause(main, doc) or ['?']
    if a[0] in ('PASTP',) and b[0] == 'MODPERF': return ['C3']
    if a[0] in ('PAST', 'PAST_DO', 'BE', 'PASTC') and (b[0] == 'MOD' and b[1] in ('would', 'could', 'might')):
        if a[0] == 'BE' and a[2] not in ('was', 'were'): return None
        return ['C2']
    if a[0] in ('PS', 'PS3', 'PS_DO', 'BE', 'PC', 'PP') and b[0] in ('FUT', 'MOD', 'IMP', 'GOING'):
        if b[0] == 'MOD' and b[1] in ('would',): return None
        return ['C1']
    if a[0] in ('PS', 'PS3', 'PS_DO', 'BE') and b[0] in ('PS', 'PS3', 'BE', 'PS_DO'): return ['C0']
    return None
STATIVE = {'love', 'like', 'hate', 'dislike', 'prefer', 'want', 'need', 'wish', 'know', 'understand', 'believe', 'remember', 'forget', 'mean', 'recognize', 'realize', 'suppose', 'doubt', 'own', 'belong', 'possess', 'contain', 'consist', 'seem', 'appear', 'cost', 'weigh', 'deserve', 'matter', 'agree', 'disagree', 'mind', 'care', 'adore', 'depend', 'include', 'involve', 'owe', 'fit', 'equal', 'resemble', 'hear', 'smell', 'recognise', 'realise'}
CLAUSE_DEPS = ('ROOT', 'conj', 'ccomp', 'advcl', 'relcl', 'acl', 'parataxis')
ARTS = {'a', 'an', 'the'}
PLIRR = {'children': 'child', 'women': 'woman', 'men': 'man', 'teeth': 'tooth', 'feet': 'foot', 'people': 'person', 'mice': 'mouse', 'geese': 'goose'}
WH = {'what', 'where', 'when', 'why', 'how', 'who', 'which', 'whose'}
def analyze(text):
    clean = text.replace('[', '').replace(']', '').replace('’', "'")
    doc = nlp(clean)
    codes = []
    seen = set()
    def add(c):
        k = ':'.join(c[:2]) if c and c[0] == 'ART' else ':'.join(c)
        if c and k not in seen: seen.add(k); codes.append(c)
    c = cond(doc)
    skip = set()
    if c:
        add(c)
        for tok in doc:
            if low(tok.text) == 'if' and tok.head.pos_ in ('VERB', 'AUX'): skip.add(tok.head.i); skip.add(tok.head.head.i)
    for tok in doc:
        if low(tok.text) == 'ought' and tok.i + 2 < len(doc) and low(doc[tok.i + 1].text) == 'to': add(['OUGHT', doc[tok.i + 2].text])
    heads = [t for t in doc if t.dep_ in CLAUSE_DEPS and (t.pos_ in ('VERB', 'AUX') or any(ch.dep_ in ('aux', 'nsubj', 'nsubjpass', 'auxpass') for ch in t.children))]
    if not heads:
        r = [t for t in doc if t.dep_ == 'ROOT']
        if r and (r[0].pos_ in ('VERB', 'AUX')): heads = r
    kinds = set()
    for h in heads:
        if h.i in skip: continue
        a = analyze_clause(h, doc)
        if a:
            # одинаковые времена в одном предложении — одной строкой (She cooks and he cleans → Present Simple один раз)
            if a[0] in kinds and a[0] not in ('MOD',): continue
            kinds.add(a[0]); add(a)
            # глагол состояния в Present / Past Simple — отдельной строкой (04.12.2026): love, know, want…
            if a[0] in ('PS', 'PS3', 'PS_DO', 'PAST', 'PAST_DO') and low(h.lemma_) in STATIVE: add(['STAT', low(h.lemma_)])
    # «I read it yesterday»: форма та же, что в Present (read, put, cut) — по маркеру прошлого это Past Simple
    m = marker(clean, HABIT)
    mk = ['MK', 'habit', m] if m else None
    if not mk:
        for kind, lst in (('past', PAST), ('now', NOW), ('perf', PERF)):
            m = marker(clean, lst)
            if m: mk = ['MK', kind, m]; break
    if mk:
        if mk[1] == 'past':
            for k, hd in enumerate(codes):
                if hd[0] == 'PS': codes[k] = ['PAST', hd[1], hd[2], hd[2], 'i' if low(hd[2]) in V1 else 'r']
        add(mk)
    for e in extras(doc): 
        if e[0] != 'IF': add(e)
    # вопросительное слово
    if clean.strip().endswith('?') and low(doc[0].text) in WH: add(['WH', low(doc[0].text)])
    # артикли (каждый вид один раз)
    for tok in doc:
        nxt = low(doc[tok.i + 1].text) if tok.i + 1 < len(doc) else ''
        if low(tok.text) == 'a' and nxt in ('lot', 'few', 'little', 'bit', 'couple'):
            add(['QA', 'a ' + nxt]); continue   # a lot / a few / a little — сталий вираз, не «один»
        if low(tok.text) in ARTS and tok.dep_ == 'det':
            # слово с дефисом (T-shirt, check-up, x-ray) — целиком, а не последняя часть (06.12.2026)
            h = tok.head; i0 = h.i
            while i0 - 2 > tok.i and tok.doc[i0 - 1].text == '-': i0 -= 2
            i1 = h.i
            while i1 + 2 < len(tok.doc) and tok.doc[i1 + 1].text == '-': i1 += 2
            add(['ART', low(tok.text), tok.doc[i0:i1 + 1].text.replace(' ', '')])
    for tok in doc:
        if low(tok.text) in PLIRR: add(['PLIRR', tok.text, PLIRR[low(tok.text)]])
    if not any(x[0] not in ('ART', 'MK', 'PLIRR', 'POSS', 'CMP', 'SUP') for x in codes): codes.insert(0, ['FRAG'])
    return codes
def enc(codes): return ';'.join(':'.join(x) for x in codes)
if __name__ == '__main__':
    for s in sys.argv[1:]: print(s, '→', enc(analyze(s)))
