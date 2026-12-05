#!/usr/bin/env python3
"""Проверка пачки новых примеров (tools/examples/<level>/outNN.txt) перед вливанием в words.tsv.
Строка: word|slot|rule|en|uk|ru.  Запуск:  python3 tools/examples/check_batch.py A2 out00.txt [out01.txt …]
Проверяет: слово есть в примере; правило — из списка уровня; разборщик не видит грамматики выше уровня;
в переводах нет «я / ти / ты» с прошедшим временем или словами с родом (гендерно-нейтральные тексты)."""
import os, re, sys, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gram'))
from rules import RULES, code_level, LV, OWN_SHARE
from analyze import analyze, nlp

level, files = sys.argv[1], sys.argv[2:]
here = os.path.join(os.path.dirname(os.path.abspath(__file__)), level.lower())
bad = 0; cnt = collections.Counter()


def forms(w):
    out = set()
    for t in re.findall(r"[a-z']+", w.lower()):
        b = t[:-1] if t.endswith('e') else t
        b2 = t[:-1] if t.endswith('y') else t
        out |= {t, t + 's', t + 'es', t + 'd', t + 'ed', b + 'ing', t + 'er', t + 'est', b + 'ed', b2 + 'ies', b2 + 'ied', b2 + 'ier', b2 + 'iest', t + t[-1] + 'ed', t + t[-1] + 'ing', t + t[-1] + 'er', t + t[-1] + 'est'}
    return out


GEND = re.compile(r"(^|[\s«—,])(я|ти|ты|Я|Ти|Ты)\s+(\S+\s+)?\S*(в|ла|л|вся|лась|лся|ний|на|ен|ена|ний|ный|ная|ій|ий|ый|ая|ен|ов|ова|ад|ада|ят|ята)([\s,.!?]|$)")


ALLOW = {'A1': {('if', 'C1'), ('little', 'QA'), ('mom', 'REL'), ('try', 'QA'), ('why', 'PASS_PRES')}}


def gram_level(text):
    codes = analyze(text)
    if re.search(r"\b(has|have|'s|'ve) got\b", text): codes = [c for c in codes if not c[0].startswith('PASS')]
    m, why = 1, ''
    for c in codes:
        v = code_level(c)
        if v > m: m, why = v, c[0]
    return m, why, codes


rows = {}
for f in files:
    for n, l in enumerate(open(os.path.join(here, f), encoding='utf-8'), 1):
        l = l.rstrip('\n')
        if l.strip(): rows['|'.join(l.split('|')[:2])] = (f, n, l)
for f, n, l in rows.values():
    if True:
        p = l.split('|')
        def w(msg):
            global bad; bad += 1; print(f'  {f}:{n} {p[0] if p else ""}: {msg}')
        if len(p) != 6: w(f'{len(p)} полей вместо 6'); continue
        word, slot, rule, en, uk, ru = p
        r = RULES.get(rule)
        if not r: w(f'нет правила {rule}'); continue
        if level in OWN_SHARE:
            if LV[r[1]] > LV[level] or LV[r[1]] < LV[level] - 2: w(f'правило {rule} уровня {r[1]}: у {level} — свой уровень или до двух ниже')
        elif r[1] != level: w(f'правило {rule} уровня {r[1]}, а не {level}')
        cnt[rule] += 1
        toks = set(re.findall(r"[a-z']+", en.lower().replace('’', "'")))
        fw = forms(word)
        main = [t for t in re.findall(r"[a-z']+", word.lower()) if len(t) > 2] or re.findall(r"[a-z']+", word.lower())
        lem = {t.lemma_.lower() for t in nlp(en)}
        if not any(any(x in toks for x in forms(t)) or t in lem for t in main) and word.lower() not in en.lower():
            w(f'слова нет в примере: {en}')
        g, why, codes = gram_level(en)
        heads = {(c[0], str(c[1]).lower() if len(c) > 1 else '') for c in codes}
        hs = {h for h, _ in heads}; low = en.lower()
        need = {'PP': lambda: 'PP' in hs or re.match(r'(have|has)\b', low) or re.search(r"\b(have|has|'ve)(n't)?\s+(never|just|already|ever|not|always|been|\w+(ed|en|wn|ne|ung|um|ot|ut|ught|ade|ld|nt|ft|pt|id))\b", low), 'FUT': lambda: 'FUT' in hs or "'ll" in low or 'will ' in low, 'GO': lambda: 'GOING' in hs or 'going to' in low,
                'CMP': lambda: 'CMP' in hs or ' than ' in low or re.search(r'\b(better|worse|\w{3,}(ier|er))\b', low) or re.search(r'\bmore\b', low), 'SUP': lambda: 'SUP' in hs or re.search(r'\b(most|best|worst)\b|est\b', low),
                'MUST': lambda: re.search(r"\b(must|mustn't|have to|has to|had to|don't have to|doesn't have to)\b", low), 'SHD': lambda: re.search(r"\bshould(n't)?\b", low),
                'PASTC': lambda: 'PASTC' in hs, 'C1': lambda: 'C1' in hs or (low.startswith('if ') or ' if ' in low or 'when ' in low) and ("'ll" in low or 'will' in low or "won't" in low or re.match(r'.*\b(if|when)\b.*,\s*(\w+\s)?(stay|ask|call|take|go|come|tell|let|don|be|wear|try|use|turn|put|bring|wait)\b', low)),
                'C0': lambda: re.search(r'\b(if|when)\b', low), 'WAS': lambda: re.search(r'\bthere (was|were|wasn\'t|weren\'t)\b', low),
                'WILLB': lambda: re.search(r"\bthere('ll| will| won't) be\b|\bwill there be\b", low), 'TOO': lambda: re.search(r'\b(too|enough)\b', low),
                'FEW': lambda: re.search(r'\b(a few|a little|few|little)\b', low), 'WHOSE': lambda: 'whose' in low,
                'PC': lambda: 'PC' in hs or re.search(r"\b(am|is|are|'m|'s|'re) \w+ing\b", low), 'PAST': lambda: hs & {'PAST', 'PAST_DO'}, 'WASW': lambda: re.search(r"\b(was|were|wasn't|weren't)\b", low),
                'THERE': lambda: re.search(r"\bthere (is|are|'s|isn't|aren't)\b|\b(is|are) there\b|there's", low), 'HGOT': lambda: re.search(r"\bgot\b", low),
                'WLIKE': lambda: re.search(r"\b(would|'d)( you| they| we| he| she)? like\b", low), 'CAN': lambda: re.search(r"\b(can|could|can't|cannot|couldn't)\b", low),
                'POSS': lambda: 'POSS' in hs or re.search(r"\b[A-Za-z]+(?<!it|he|at|re)'s\b(?! (a|an|the|very|not|\w+ing)\b)|\w+s' ", en.replace('’', "'")),
                'FREQ': lambda: re.search(r'\b(always|usually|often|sometimes|never|rarely)\b', low), 'PPLACE': lambda: re.search(r'\b(in|on|at|under|behind|next to|above|between|near)\b', low),
                'PTIME': lambda: re.search(r'\b(in|on|at)\b', low), 'MUCH': lambda: re.search(r'\b(much|many)\b', low), 'SOME': lambda: re.search(r'\b(some|any|something|anything)\b', low),
                'YN': lambda: low.rstrip().endswith('?'), 'AAN': lambda: re.search(r'\b(a|an)\b', low), 'THE': lambda: re.search(r'\bthe\b', low),
                'PASS': lambda: any(h.startswith('PASS') for h in hs) or re.search(r"\b(is|are|was|were|be|been|being|'s|'re)\s+(\w+ly\s+)?\w+(ed|en|wn|ght|ld|nt|ne|ung|un|ade|id|it)\b", low),
                'REL': lambda: 'REL' in hs or re.search(r'\b(who|which|that)\b', low), 'C2': lambda: 'C2' in hs or (re.search(r'\bif\b', low) and re.search(r"\b(would|'d|could|wouldn't|couldn't)\b", low)),
                'PPC': lambda: 'PPC' in hs or re.search(r"\bbeen \w+ing\b", low), 'PASTP': lambda: 'PASTP' in hs or re.search(r"\b(had|'d) (already |just |never |not )?\w+(ed|en|wn|ght|ne|ung|un|ade|id|it|lt|pt|ft|ld|ot|ad)\b", low),
                'MAY': lambda: re.search(r'\b(may|might)\b', low), 'REP': lambda: re.search(r'\b(said|told|asked|explained|promised|replied|says|tells|advised|warned|suggested|admitted|insisted|mentioned|announced|reported|agreed|asserted|claimed|stated|denied|confirmed|argued|complained|revealed|conceded|acknowledged|contended|maintained|claims|insists|argues|remarked|noted|added)\b', low),
                'VTO': lambda: re.search(r'\b\w+ (to) \w+', low), 'VING': lambda: re.search(r'\b\w+ing\b', low), 'USED': lambda: re.search(r'\bused to\b', low),
                'FC': lambda: re.search(r"\b(will|'ll|won't) (\w+ )?be \w+ing\b", low), 'ASAS': lambda: re.search(r'\bas (\w+ )?\w+ as\b', low), 'SOSUCH': lambda: re.search(r'\b(so|such)\b', low),
                'INDQ': lambda: re.search(r'\b(know|knows|matter|depends|tell|wonder|ask|asked|idea|sure|remember|explain|show|understand|figure|find|check|see|decide|guess|forget|forgot|knew)\b.*\b(where|what|if|whether|when|how|why|who|which)\b', low),
                'WHERE': lambda: re.search(r'\b(where|whose)\b', low), 'QTAG': lambda: re.search(r",\s*(isn't|aren't|don't|doesn't|didn't|won't|can't|wasn't|weren't|haven't|hasn't|shouldn't|is|are|do|does|did|will|can|was|were|have|has)\s+(it|he|she|they|we|you|there|i)\?", low),
                'HADB': lambda: re.search(r"\b(had|'d) better\b", low), 'BOTH': lambda: re.search(r'\b(both|either|neither)\b', low), 'ALL': lambda: re.search(r'\b(all|every|each)\b', low),
                'SODO': lambda: re.search(r'\b(so|neither|nor) (do|does|did|am|is|are|can|have|has|was|were|will|would) (i|we|they|he|she|you|the|my|our|\w+)\b', low),
                'VBOTH': lambda: re.search(r'\b(start|began|begin|like|love|hate|continue|prefer)\w* (to \w+|\w+ing)\b', low), 'WHOLE': lambda: 'whole' in low,
                'C3': lambda: 'C3' in hs or (re.search(r'\bif\b', low) and re.search(r"\b(would|could|might|wouldn't|couldn't|'d) (not )?have\b", low)),
                'SHDH': lambda: re.search(r"\bshould(n't)? (not )?have\b", low), 'MUSTH': lambda: re.search(r"\b(must|can't|cannot|couldn't|mustn't) (not |\w+ )?have\b", low),
                'MIGHTH': lambda: re.search(r"\b(might|may|could)( not| \w+)? have\b", low), 'WISH': lambda: re.search(r'\bwish(es|ed)?\b', low),
                'NDEF': lambda: re.search(r',\s*(who|which|whose|where|whom|when)\b', low), 'PASTPC': lambda: re.search(r"\b(had|'d) (not |\w+ )?been \w+ing\b", low),
                'FP': lambda: re.search(r"\b(will|'ll|won't) (\w+ )?have \w+", low),
                'BEUSED': lambda: re.search(r"\b(am|is|are|was|were|'m|'s|'re|be|been|get|got|getting|gets|aren't|isn't|wasn't|weren't) (\w+ ){0,2}used to\b", low),
                'HAVEDONE': lambda: re.search(r"\b(have|has|had|having|'ve)\b (my|our|the|their|his|her|its|a|an|your|it|them) (\w+ ){0,4}\w+(ed|en|ut|ne|wn|ght|t|id|de)\b", low),
                'GETDONE': lambda: re.search(r"\b(get|got|getting|gets)\b (my|our|the|their|his|her|its|a|an|your|it|them) (\w+ ){0,4}\w+(ed|en|ut|ne|wn|ght|t|id|de)\b", low),
                'WISHPP': lambda: re.search(r"\bwish(es|ed)?\b.*\b(had|hadn't) \w+", low), 'RATHER': lambda: re.search(r"\b(would|'d) rather\b", low),
                'ASIF': lambda: re.search(r'\bas (if|though)\b', low), 'IFONLY': lambda: 'if only' in low, 'THEMORE': lambda: re.search(r'\bthe (more|less|\w+er)\b.*,\s*the (more|less|\w+er)\b', low),
                'MIXED': lambda: re.search(r'\bif\b', low) and (re.search(r"\b(would|could|might|'d|wouldn't|couldn't) (not |still |\w+ly )?(be|have|know|live|feel|work|need|own|speak|understand|\w+)\b(?! have)", low) and re.search(r"\b(if|unless)\b[^,]*\b(had|hadn't|'d) (\w+ )?\w+", low) or re.search(r"\b(would|could|might|'d|wouldn't|couldn't) (not )?have \w+", low) and re.search(r"\bif (\w+ ){1,3}(were|was|weren't|wasn't|knew|had|didn't|did|could|spoke|lived|\w+ed)\b", low)),
                'NEGINV': lambda: re.match(r"\s*(never|rarely|seldom|hardly|scarcely|barely|no sooner|not only|not until|only (when|after|then|by|once|if|in|later)|little|under no|at no|in no|on no|nowhere|not once|not a single|no longer|only recently|not since)\b.*\b(had|have|has|did|do|does|was|were|is|are|will|would|could|can|should|must|might)\b", low),
                'PRESPART': lambda: re.match(r"\s*(not |while |whilst |when |after |before |having )?\w+ing\b[^,]*,", low) or re.search(r",\s*\w+ing\b", low),
                'ITCLEFT': lambda: re.match(r"\s*(it|it's|it was|it is|it wasn't|it isn't|was it|is it)\b.*\b(that|who|which|when|where|until|before)\b", low),
                'WHATCLEFT': lambda: re.match(r"\s*(what|all|the (thing|reason|place|person|one thing|only thing)|where|why|how)\b[^,]*\b(is|was|are|were|'s)\b", low),
                'IMPPASS': lambda: re.search(r"\b(it is|it's|it was|it has been|is|are|was|were|has been|have been) (widely |generally |often |now |still |commonly |once )?(said|believed|thought|reported|known|expected|claimed|estimated|considered|rumou?red|alleged|understood|assumed|supposed|feared|hoped|agreed|felt|argued|suggested|predicted|presumed|accepted|speculated|recognized|acknowledged|regarded|seen)\b( that| to)?", low),
                'PASTPART': lambda: re.match(r"\s*(once |when |if |unless |though |although |as )?(\w+ly )?\w+(ed|en|wn|ght|ne|ung|un|ade|id|it|lt|pt|ft|ld|ot|ad|ost|und|eld)\b( \w+){0,8},", low) or re.search(r",\s*\w+(ed|en|wn|ght|ung|ade|lt|pt|ft)\b (by|in|with|from|at|for|to|on)\b", low) or re.search(r"\b(the|a|an) \w+ \w+(ed|en|wn|ght)\b (by|in|at|from|for|on) ", low),
                'PASSINF': lambda: re.search(r"\b(to be|to have been|being|having been) (\w+ly )?\w+(ed|en|wn|ght|ne|ung|un|ade|id|it|lt|pt|ft|ld|ot|ad|ost|ard)\b", low),
                'FUTPAST': lambda: re.search(r"\b(would|was going to|were going to|was to|were to|was about to|were about to|wouldn't|was due to|were due to|'d) ", low) and re.search(r"\b(knew|thought|said|told|was|were|didn't|had|promised|expected|hoped|guessed|believed|realized|realised|felt|seemed|decided|planned|wondered|assumed)\b", low),
                'EMPHDO': lambda: re.search(r"\b(do|does|did)( \w+ly)? (\w+)\b", low) and not re.search(r"\b(do|does|did) (you|we|they|he|she|it|i|not|n't)\b|\?", low) and not re.search(r"\b(do|does|did)n't\b", low) or re.search(r"\b(do|does|did) (really|actually|indeed) \w+", low),
                'ITSTIME': lambda: re.search(r"\bit'?s? (is )?(high |about )?time\b", low) or re.search(r"\bit is (high |about )?time\b", low),
                'FPCONT': lambda: re.search(r"\b(will|'ll|won't) (\w+ )?have been \w+ing\b", low),
                'ADV': lambda: re.search(r"\b\w{3,}ly\b|\b(well|hard|fast|late|early)\b", low)}.get(rule)
        if need and not need(): w(f'правила {rule} не видно в примере: {en}')
        if g > LV[level] and (word.lower(), why) not in ALLOW.get(level, set()) and not (why == 'PASS_PRES' and re.search(r'\b(is|are) (closed|broken|open|made|done)\b', en.lower()) and level == 'A1'): w(f'грамматика выше уровня ({why}): {en}')
        if LV[level] < 3 and re.search(r'\bas \w+ as\b', en.lower()): w(f'as … as — это B1: {en}')
        for tr, lang in ((uk, 'uk'), (ru, 'ru')):
            if GEND.search(tr): w(f'проверь род ({lang}): {tr}')
tot = sum(cnt.values())
print(f'Строк: {tot}, замечаний: {bad}')
if level in OWN_SHARE and tot:
    own = sum(v for k, v in cnt.items() if RULES[k][1] == level)
    print(f'  своего уровня {level}: {own} ({100 * own / tot:.0f} %, цель {OWN_SHARE[level]} %)')
    for k, v in sorted(((k, v) for k, v in cnt.items() if RULES[k][1] == level), key=lambda x: -x[1]):
        print(f'    {k:9} {v:4}  {100 * v / own:4.1f} % (цель {RULES[k][2]} %)')
for k, v in cnt.most_common(): print(f'  {k:6} {v:4}  {RULES[k][0]}')
