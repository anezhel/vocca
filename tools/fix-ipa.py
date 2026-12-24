#!/usr/bin/env python3
"""Американская транскрипция в таблицах: правка по словам (24.12.2026). Исходные транскрипции взяты из словаря, где слабые гласные
записаны одним знаком, поэтому un- было /ən/, toothbrush — /ˈtuːθbrəʃ/, Monday — /ˈmʌndi/. Список слов — FIX.
Запуск: python3 tools/fix-ipa.py, потом tools/uk/make-uk.py и tools/make-sw.py."""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FIX = dict(x.split(' ', 1) for x in """grandmother ˈɡrænmʌðər|grandson ˈɡrænsʌn|everyone ˈevriwʌn|makeup ˈmeɪkʌp|umbrella ʌmˈbrelə|upstairs ˌʌpˈsterz|downstairs ˌdaʊnˈsterz
cucumber ˈkjuːkʌmbər|donut ˈdoʊnʌt|peanut ˈpiːnʌt|coconut ˈkoʊkənʌt|income ˈɪnkʌm|outcome ˈaʊtkʌm|overcome ˌoʊvərˈkʌm|product ˈprɑːdʌkt|agriculture ˈæɡrɪkʌltʃər
frustration frʌˈstreɪʃən|misunderstanding ˌmɪsʌndərˈstændɪŋ|bathtub ˈbæθtʌb|toothbrush ˈtuːθbrʌʃ|adult əˈdʌlt
usual ˈjuːʒuəl|usually ˈjuːʒuəli|actual ˈæktʃuəl|casual ˈkæʒuəl|february ˈfebrueri|undergraduate ˌʌndərˈɡrædʒuət
required rɪˈkwaɪərd|require rɪˈkwaɪər|remind rɪˈmaɪnd|report rɪˈpɔːrt|relationship rɪˈleɪʃənʃɪp|release rɪˈliːs|responsible rɪˈspɑːnsəbəl|responsibility rɪˌspɑːnsəˈbɪləti
remove rɪˈmuːv|replace rɪˈpleɪs|retirement rɪˈtaɪərmənt|pretend prɪˈtend|review rɪˈvjuː|reality riˈæləti|prevention prɪˈvenʃən|resolve rɪˈzɑːlv|renewable rɪˈnuːəbəl
restrict rɪˈstrɪkt|comprehensive ˌkɑːmprɪˈhensɪv|refrigerator rɪˈfrɪdʒəreɪtər|accept əkˈsept|admire ədˈmaɪər|accelerate əkˈseləreɪt
continue kənˈtɪnjuː|avenue ˈævənuː|statue ˈstætʃuː|barbecue ˈbɑːrbɪkjuː|value ˈvæljuː|rescue ˈreskjuː|argue ˈɑːrɡjuː|nephew ˈnefjuː|revenue ˈrevənuː|employee ɪmˈplɔɪiː
encourage ɪnˈkɜːrɪdʒ|employ ɪmˈplɔɪ|enjoy ɪnˈdʒɔɪ|endanger ɪnˈdeɪndʒər|research ˈriːsɜːrtʃ|expert ˈekspɜːrt|suburb ˈsʌbɜːrb|intern ˈɪntɜːrn
monday ˈmʌndeɪ|tuesday ˈtuːzdeɪ|wednesday ˈwenzdeɪ|friday ˈfraɪdeɪ|saturday ˈsætərdeɪ|sausage ˈsɔːsɪdʒ|promise ˈprɑːmɪs|credit ˈkredɪt|officer ˈɔːfɪsər
hamburger ˈhæmbɜːrɡər|grandfather ˈɡrænfɑːðər|grandparents ˈɡrænperənts|bathroom ˈbæθruːm|bedroom ˈbedruːm|classroom ˈklæsruːm|mushroom ˈmʌʃruːm|seafood ˈsiːfuːd
really ˈriːəli|every ˈevri|without wɪˈðaʊt|even ˈiːvən|president ˈprezɪdənt|someone ˈsʌmwʌn|education ˌedʒuˈkeɪʃən|educate ˈedʒukeɪt|congratulations kənˌɡrætʃuˈleɪʃənz
cycling ˈsaɪklɪŋ|vacuum ˈvækjuːm|menu ˈmenjuː|into ˈɪntuː|onto ˈɑːntuː|roommate ˈruːmmeɪt|baseball ˈbeɪsbɔːl|somewhat ˈsʌmwʌt|whatever wʌtˈevər
disagree ˌdɪsəˈɡriː|disapproval ˌdɪsəˈpruːvəl|disconnect ˌdɪskəˈnekt|chandelier ˌʃændəˈlɪr|electricity ɪˌlekˈtrɪsəti|electrician ɪˌlekˈtrɪʃən|unimportant ˌʌnɪmˈpɔːrtənt
thanksgiving ˌθæŋksˈɡɪvɪŋ|full-time ˌfʊlˈtaɪm|part-time ˌpɑːrtˈtaɪm|straightforward ˌstreɪtˈfɔːrwərd|whereas ˌwerˈæz
reduce rɪˈduːs|receive rɪˈsiːv|especially ɪˈspeʃli|debate dɪˈbeɪt|select sɪˈlekt|regret rɪˈɡret|deposit dɪˈpɑːzɪt|prescription prɪˈskrɪpʃən|determine dɪˈtɜːrmɪn
refer rɪˈfɜːr|preserve prɪˈzɜːrv|presumably prɪˈzuːməbli""".replace('\n', '|').split('|'))
# только эти записи меняем: у слова бывает второе, верное произношение (OVERCOME-глагол, research-глагол)
ONLY = {'present': ('priˈzent', 'prɪˈzent'), 'record': ('rəˈkɔːrd', 'rɪˈkɔːrd'), 'refuse': ('rəˈfjuːz', 'rɪˈfjuːz'), 'upgrade': ('əpˈɡreɪd', 'ˌʌpˈɡreɪd')}

def fix(word, ipa):
    w = word.lower().strip('.,?!…')
    if w in ONLY and ipa == ONLY[w][0]: return ONLY[w][1]
    if w in FIX: return FIX[w]
    return 'ʌn' + ipa[2:] if w.startswith('un') and re.match('ən', ipa) else ipa

n = 0
for f in sorted(glob.glob(ROOT + '/src/content/en/groups/*.tsv')) + [ROOT + '/src/content/en/words.tsv']:
    if f.endswith('british-american.tsv'): continue
    lines, head, changed = open(f, encoding='utf-8', newline='').read().split('\n'), None, False
    for i, line in enumerate(lines):
        if not line.strip() or line.startswith('#'): continue
        c = line.split('\t')
        if head is None: head = [x.strip() for x in c]; continue
        for k, h in enumerate(head):
            src = 'word' if h == 'ipa' else h[:-4] if h.endswith('_ipa') else 'v' + h[3] if re.fullmatch('ipa[123]', h) else None
            if not src or k >= len(c) or not c[k] or src not in head: continue
            a, b = c[head.index(src)].split(), c[k].split()
            if len(a) != len(b): continue
            new = ' '.join(fix(x, y) for x, y in zip(a, b))
            if new != c[k]: c[k] = new; n += 1; changed = True
        lines[i] = '\t'.join(c)
    if changed: open(f, 'w', encoding='utf-8', newline='').write('\n'.join(lines))
print('исправлено транскрипций:', n)
