#!/usr/bin/env python3
"""Размечает правило у существующих примеров уровня (A1) по кодам разборщика и пишет их в tools/examples/<level>/existing.txt
в формате word|slot|rule|en|uk|ru — чтобы переписать часть под доли по важности и влить через merge.py."""
import os, sys, re, csv, collections
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'gram'))
from analyze import analyze
from rules import RULES
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
level = sys.argv[1]
FREQ = re.compile(r'\b(always|usually|often|sometimes|never|rarely|seldom)\b', re.I)
TIME = re.compile(r'\b(in (the )?(morning|evening|afternoon|summer|winter|spring|autumn|fall|january|february|march|april|may|june|july|august|september|october|november|december|\d{4})|on (monday|tuesday|wednesday|thursday|friday|saturday|sunday|sundays|mondays|weekends?|the weekend)|at (night|noon|midnight|\d+|the weekend))\b', re.I)
PLACE = re.compile(r'\b(in the|on the|at the|under the|next to|behind|between|near the)\b', re.I)


def tag(en):
    cs = analyze(en); hs = {c[0] for c in cs}; low = en.lower()
    mods = {str(c[1]).lower() for c in cs if c[0] == 'MOD' and len(c) > 1}
    be = [str(c[2]).lower() for c in cs if c[0] == 'BE' and len(c) > 2]
    if 'PC' in hs: return 'PC'
    if hs & {'PAST', 'PAST_DO'}: return 'PAST'
    if any(b in ('was', 'were') for b in be): return 'WASW'
    if 'THERE' in hs: return 'THERE'
    if 'HAVEGOT' in hs or re.search(r"\b(have|has|'ve|'s) got\b", low): return 'HGOT'
    if re.search(r"\b(would|'d) like\b", low): return 'WLIKE'
    if mods & {'can', 'could', "can't", 'cannot'}: return 'CAN'
    if 'LETS' in hs: return 'LETS'
    if 'POSS' in hs: return 'POSS'
    if re.search(r'\b(much|many)\b', low): return 'MUCH'
    if re.search(r'\b(some|any)\b', low): return 'SOME'
    if FREQ.search(low): return 'FREQ'
    if 'WH' in hs: return 'WH'
    if low.rstrip().endswith('?'): return 'YN'
    if 'IMP' in hs: return 'IMP'
    if TIME.search(low): return 'PTIME'
    if hs & {'PS', 'PS3', 'PS_DO'}: return 'PS'
    if 'BE' in hs: return 'BE'
    if PLACE.search(low): return 'PPLACE'
    return 'BE'


rd = csv.reader(open(os.path.join(ROOT, 'src/content/en/words.tsv')), delimiter='\t', quoting=csv.QUOTE_NONE)
h = next(rd); I = {x: i for i, x in enumerate(h)}
out = []; cnt = collections.Counter()
for r in rd:
    r += [''] * (len(h) - len(r))
    if r[I['level']] != level: continue
    for slot, sfx in ((1, ''), (2, '2'), (3, '3')):
        en = r[I['example' + sfx]]
        if not en: continue
        t = tag(en.replace('[', '').replace(']', '')); cnt[t] += 1
        out.append('|'.join([r[I['word']], str(slot), t, en, r[I['example' + sfx + '_uk']], r[I['example' + sfx + '_ru']]]))
open(os.path.join(ROOT, 'tools/examples', level.lower(), 'existing.txt'), 'w').write('\n'.join(out) + '\n')
T = sum(cnt.values())
for k, v in sorted(cnt.items(), key=lambda x: -x[1]): print(f'{k:6} {v:4} {100*v/T:5.1f}%  цель {RULES[k][2]}%  → {round(T*RULES[k][2]/100)}')
print(T)
