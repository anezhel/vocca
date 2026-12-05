"""Правила грамматики для примеров слов (решение дизайнера, 05.12.2026): у слова уровня A1–B2 каждый пример
построен на правиле того же уровня, правила распределены по важности. Уровни — из тем «Граматика» / «Часи» приложения
(src/content/en/groups/*.tsv, колонка level). Код правила (PP, FUT…) пишется в колонку rule / rule2 / rule3 words.tsv.
code_level — уровень кода разборщика (analyze.py) по тем же темам: так видно, нет ли в примере грамматики выше уровня."""
OWN_SHARE = {'C1': 60, 'C2': 60}   # у C1, C2 — доля примеров на правилах своего уровня, остальное — ниже
LV = {'A1': 1, 'A2': 2, 'B1': 3, 'B2': 4, 'C1': 5, 'C2': 6}

# код → (тема/правило в приложении, уровень, доля по важности в %)
RULES = {
    # A1
    'PS': ('tenses-present/Present Simple', 'A1', 13),
    'BE': ('to-be/Am / Is / Are', 'A1', 12),
    'PC': ('tenses-present/Present Continuous', 'A1', 9),
    'PAST': ('tenses-past/Past Simple', 'A1', 9),
    'CAN': ('modals/Can / Could', 'A1', 7),
    'THERE': ('there-is/There is / There are', 'A1', 6),
    'IMP': ('imperative/Imperative', 'A1', 6),
    'WH': ('questions/Wh- Questions', 'A1', 5),
    'WASW': ('to-be/Was / Were', 'A1', 5),
    'YN': ('questions/Yes / No Questions', 'A1', 4),
    'FREQ': ('adverbs/Adverbs of Frequency', 'A1', 4),
    'HGOT': ('have-got/Have got', 'A1', 3),
    'WLIKE': ('have-got/Would like', 'A1', 3),
    'POSS': ('possessive/Possessive ’s', 'A1', 3),
    'PPLACE': ('in-on-at/Prepositions of Place', 'A1', 2),
    'PTIME': ('in-on-at/Prepositions of Time', 'A1', 2),
    'LETS': ('imperative/Let’s', 'A1', 2),
    'MUCH': ('countable/Much / Many', 'A1', 1.5),
    'SOME': ('countable/Some / Any', 'A1', 1.5),
    'AAN': ('articles/A / An', 'A1', 1),
    'THE': ('articles/The', 'A1', 1),
    # B2
    'C3': ('conditionals/Third Conditional', 'B2', 11),
    'SHDH': ('past-modals/Should have', 'B2', 10),
    'MUSTH': ('past-modals/Must have / Can’t have', 'B2', 8),
    'NDEF': ('relative/Non-defining', 'B2', 8),
    'MIGHTH': ('past-modals/Might have / Could have', 'B2', 8),
    'WISH': ('wish/Wish + Past', 'B2', 8),
    'PASTPC': ('tenses-past/Past Perfect Continuous', 'B2', 7),
    'BEUSED': ('used-to/Be used to', 'B2', 7),
    'HAVEDONE': ('causative/Have something done', 'B2', 6),
    'FP': ('tenses-future/Future Perfect', 'B2', 6),
    'WISHPP': ('wish/Wish + Past Perfect', 'B2', 5),
    'RATHER': ('had-better/Would rather', 'B2', 4),
    'ASIF': ('as-if/As if / As though', 'B2', 4),
    'GETDONE': ('causative/Get something done', 'B2', 3),
    'IFONLY': ('wish/If only', 'B2', 3),
    'THEMORE': ('emphasis/The more … the more', 'B2', 2),
    # C2 — у слов C2 ~60 % примеров на этих правилах, ~40 % — на C1, B2
    'INVCOND': ('inversion/Inverted Conditionals', 'C2', 10),
    'SUBJ': ('subjunctive/Subjunctive', 'C2', 9),
    'BUTFOR': ('implied-conditionals/But for / Were it not for', 'C2', 8),
    'OTHERWISE': ('implied-conditionals/Otherwise / Provided that', 'C2', 8),
    'SOTHAT': ('advanced-inversion/So / Such … that', 'C2', 7),
    'ONLYINV': ('advanced-inversion/Only / Not until', 'C2', 7),
    'NEEDNT': ('advanced-modals/Needn’t have / Didn’t need to', 'C2', 7),
    'FRONT': ('fronting/Fronting', 'C2', 6),
    'BETO': ('advanced-modals/Be to', 'C2', 6),
    'FACTTHAT': ('nominalisation/The fact that', 'C2', 6),
    'CONCAS': ('fronting/Concessive As', 'C2', 5),
    'NOMIN': ('nominalisation/Nominalisation', 'C2', 5),
    'ELLIP': ('ellipsis/Ellipsis', 'C2', 4),
    'SUBST': ('ellipsis/Substitution', 'C2', 4),
    'SPOKEN': ('discourse/Spoken Markers', 'C2', 4),
    'FORMAL': ('discourse/Formal Markers', 'C2', 4),
    # C1 — у слов C1 ~60 % примеров на этих правилах, ~40 % — на правилах ниже (B2, B1); доли — внутри своих 60 %
    'MIXED': ('conditionals/Mixed Conditional', 'C1', 14),
    'NEGINV': ('inversion/Negative Inversion', 'C1', 11),
    'PRESPART': ('participle/Present Participle Clauses', 'C1', 11),
    'ITCLEFT': ('cleft/It-cleft', 'C1', 10),
    'WHATCLEFT': ('cleft/What-cleft', 'C1', 9),
    'IMPPASS': ('passive-adv/Impersonal Passive', 'C1', 9),
    'PASTPART': ('participle/Past Participle Clauses', 'C1', 8),
    'PASSINF': ('passive-adv/Passive Infinitive & Gerund', 'C1', 8),
    'FUTPAST': ('future-past/Future in the Past', 'C1', 7),
    'EMPHDO': ('emphasis/Emphatic Do', 'C1', 5),
    'ITSTIME': ('subjunctive/It’s time', 'C1', 4),
    'FPCONT': ('tenses-future/Future Perfect Continuous', 'C1', 4),
    # B1
    'PASS': ('passive-reported/Passive Voice', 'B1', 11),
    'REL': ('relative/Who / Which / That', 'B1', 10),
    'C2': ('conditionals/Second Conditional', 'B1', 9),
    'PPC': ('tenses-present/Present Perfect Continuous', 'B1', 8),
    'PASTP': ('tenses-past/Past Perfect', 'B1', 7),
    'MAY': ('modals/May / Might', 'B1', 7),
    'REP': ('passive-reported/Reported Speech', 'B1', 7),
    'VTO': ('gerund-infinitive/Verb + to', 'B1', 5),
    'VING': ('gerund-infinitive/Verb + -ing', 'B1', 5),
    'USED': ('used-to/Used to', 'B1', 5),
    'FC': ('tenses-future/Future Continuous', 'B1', 4),
    'ASAS': ('comparison/As … as', 'B1', 4),
    'SOSUCH': ('too-enough/So / Such', 'B1', 3),
    'INDQ': ('indirect-questions/Indirect Questions', 'B1', 3),
    'WHERE': ('relative/Where / Whose', 'B1', 2),
    'QTAG': ('question-tags/Question Tags', 'B1', 2),
    'HADB': ('had-better/Had better', 'B1', 2),
    'BOTH': ('both-either/Both / Either / Neither', 'B1', 2),
    'ALL': ('all-every/All / Every / Each', 'B1', 1.5),
    'SODO': ('both-either/So do I / Neither do I', 'B1', 1),
    'VBOTH': ('gerund-infinitive/Both', 'B1', 1),
    'WHOLE': ('all-every/Whole', 'B1', 0.5),
    # A2
    'PP': ('tenses-present/Present Perfect', 'A2', 11),
    'FUT': ('tenses-future/Future Simple', 'A2', 11),
    'GO': ('tenses-future/Be going to', 'A2', 8),
    'CMP': ('comparison/Comparatives', 'A2', 8),
    'MUST': ('modals/Must / Have to', 'A2', 8),
    'PASTC': ('tenses-past/Past Continuous', 'A2', 7),
    'SHD': ('modals/Should', 'A2', 7),
    'SUP': ('comparison/Superlatives', 'A2', 6),
    'C1': ('conditionals/First Conditional', 'A2', 6),
    'ADV': ('adverbs/Adverbs of Manner', 'A2', 5),
    'TOO': ('too-enough/Too / Enough', 'A2', 4),
    'C0': ('conditionals/Zero Conditional', 'A2', 3),
    'FEW': ('countable/A Few / A Little', 'A2', 3),
    'WAS': ('there-is/There was / There were', 'A2', 3),
    'NOART': ('articles/No Article', 'A2', 3),
    'WILLB': ('there-is/There will be', 'A2', 2),
    'STAT': ('stative/Stative Verbs', 'A2', 2),
    'WHOSE': ('possessive/Whose', 'A2', 1.5),
    'STACT': ('stative/State or Action', 'A2', 1.5),
}

# уровень кода разборщика; по темам приложения (Past Simple — A1, will / going to / Present Perfect — A2 …)
CODE = {
    **{k: 1 for k in 'ART BE PS PS3 PS_DO PC PAST PAST_DO IMP THERE WH FRAG LETS PLIRR POSS HAVEGOT INF GER STAT MK'.split()},
    **{k: 2 for k in 'PP FUT GOING HAVETO CMP SUP C0 C1 PASTC ABLE'.split()},
    **{k: 3 for k in 'GERP PASS_PRES PASS_PAST PASS PASS_PERF PASS_FUT REL C2 PASTP PPC USEDTO OUGHT'.split()},
    **{k: 4 for k in 'C3 MODPERF PASS_MOD FP PASTPC'.split()}, 'FC': 3,
    'FPC': 5,
}
MODAL = {'can': 1, 'could': 1, "can't": 1, 'cannot': 1, "couldn't": 1, 'must': 2, "mustn't": 2, 'should': 2, "shouldn't": 2,
         'would': 1, "'d": 1, "wouldn't": 1, 'may': 3, 'might': 3, 'shall': 2}   # would like — A1 (have-got / Would like)


def code_level(c):
    k = c[0]
    if k == 'MOD': return MODAL.get(str(c[1]).lower(), 2) if len(c) > 1 else 2
    if k == 'THERE': return 2 if len(c) > 1 and str(c[1]).lower() in ('was', 'were', 'will', "'ll") else 1
    if k == 'QA': return 2 if len(c) > 1 and str(c[1]).lower() in ('a few', 'a little') else 1
    if k == 'BE': return 1
    return CODE.get(k, 1)
