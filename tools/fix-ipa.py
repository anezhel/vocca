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
refer rɪˈfɜːr|preserve prɪˈzɜːrv|presumably prɪˈzuːməbli
mission ˈmɪʃən|aluminum əˈluːmɪnəm|harassment həˈræsmənt|default dɪˈfɔːlt|integral ˈɪntɪɡrəl|width wɪdθ|explosive ɪkˈsploʊsɪv|usage ˈjuːsɪdʒ|mature məˈtʃʊr|imagination ɪˌmædʒɪˈneɪʃən|wireless ˈwaɪərləs
varied ˈverid|variable ˈveriəbəl|arrogant ˈærəɡənt|character ˈkærəktər|charity ˈtʃærəti|clarify ˈklærəfaɪ|clarity ˈklærəti|disparity dɪˈspærəti|embarrassed ɪmˈbærəst|embarrassment ɪmˈbærəsmənt|guarantee ˌɡærənˈtiː
marathon ˈmærəθɑːn|married ˈmærid|marry ˈmæri|narrow ˈnæroʊ|parrot ˈpærət|transparent trænˈspærənt|narrow-minded ˌnæroʊˈmaɪndɪd
august ˈɔːɡəst|awful ˈɔːfəl|cough kɔːf|cause kɔːz|audience ˈɔːdiəns|raw rɔː|crosswalk ˈkrɔːswɔːk|audacious ɔːˈdeɪʃəs|cost kɔːst|soft sɔːft|frog frɔːɡ|costly ˈkɔːstli|foster ˈfɔːstər|podcast ˈpɑːdkæst
coupon ˈkuːpɑːn|nostalgia nəˈstældʒə|wallet ˈwɑːlɪt|profit ˈprɑːfɪt|gossip ˈɡɑːsɪp|magazine ˈmæɡəziːn|protein ˈproʊtiːn|series ˈsɪriːz|athlete ˈæθliːt|colleague ˈkɑːliːɡ|sunscreen ˈsʌnskriːn|windshield ˈwɪndʃiːld
swimsuit ˈswɪmsuːt|attitude ˈætɪtuːd|volume ˈvɑːljuːm|contribute kənˈtrɪbjuːt|gratitude ˈɡrætɪtuːd
advertisement ˌædvərˈtaɪzmənt|amalgamate əˈmælɡəmeɪt|amenable əˈmiːnəbəl|ambition æmˈbɪʃən|ambitious æmˈbɪʃəs|article ˈɑːrtɪkəl|artificial ˌɑːrtɪˈfɪʃəl|aspire əˈspaɪər|bacteria bækˈtɪriə|bankrupt ˈbæŋkrʌpt|beneficial ˌbenɪˈfɪʃəl|acquisition ˌækwɪˈzɪʃən
apparent əˈpærənt|apparently əˈpærəntli|calculate ˈkælkjuleɪt|catalyst ˈkætəlɪst|caveat ˈkæviæt|celebrate ˈselɪbreɪt|challenge ˈtʃælɪndʒ|chemistry ˈkemɪstri|citizen ˈsɪtɪzən|confidence ˈkɑːnfɪdəns|contribution ˌkɑːntrɪˈbjuːʃən|criminal ˈkrɪmɪnəl
decade ˈdekeɪd|deficit ˈdefɪsɪt|definitely ˈdefɪnətli|definition ˌdefɪˈnɪʃən|delegate ˈdelɪɡeɪt|desperate ˈdespərət|detrimental ˌdetrɪˈmentəl|directory dəˈrektəri|dishonest dɪsˈɑːnɪst|dislike dɪsˈlaɪk|dismiss dɪsˈmɪs|discard dɪsˈkɑːrd
discourage dɪsˈkɜːrɪdʒ|documentary ˌdɑːkjuˈmentəri|dominant ˈdɑːmɪnənt|editor ˈedɪtər|electronic ɪˌlekˈtrɑːnɪk|elegant ˈelɪɡənt|element ˈelɪmənt|eligible ˈelɪdʒəbəl|epidemic ˌepɪˈdemɪk|episode ˈepɪsoʊd|evident ˈevɪdənt|exclude ɪkˈskluːd
expedition ˌekspɪˈdɪʃən|experiment ɪkˈsperɪmənt|explicit ɪkˈsplɪsɪt|feminist ˈfemɪnɪst|exile ˈeksaɪl|habit ˈhæbɪt|habitat ˈhæbɪtæt|homemade ˌhoʊmˈmeɪd|humid ˈhjuːmɪd|imminent ˈɪmɪnənt|impact ˈɪmpækt|implement ˈɪmplɪment
inevitable ɪnˈevɪtəbəl|intelligence ɪnˈtelɪdʒəns|intelligent ɪnˈtelɪdʒənt|inherit ɪnˈherɪt|insecure ˌɪnsɪˈkjʊr|inspire ɪnˈspaɪər|interact ˌɪntərˈækt|intention ɪnˈtenʃən|intricate ˈɪntrɪkət|limit ˈlɪmɪt|limited ˈlɪmɪtɪd|luckily ˈlʌkɪli
magnificent mæɡˈnɪfɪsənt|management ˈmænɪdʒmənt|manipulate məˈnɪpjuleɪt|manufacture ˌmænjuˈfæktʃər|maximum ˈmæksɪməm|medieval ˌmediˈiːvəl|merit ˈmerɪt|minimal ˈmɪnɪməl|minimum ˈmɪnɪməm|misleading ˌmɪsˈliːdɪŋ|monitor ˈmɑːnɪtər|negligible ˈneɡlɪdʒəbəl
ominous ˈɑːmɪnəs|one-way ˌwʌnˈweɪ|optimism ˈɑːptɪmɪzəm|optimistic ˌɑːptɪˈmɪstɪk|origin ˈɔːrɪdʒɪn|pandemic pænˈdemɪk|particularly pərˈtɪkjələrli|personal ˈpɜːrsənəl|population ˌpɑːpjuˈleɪʃən|prejudice ˈpredʒudɪs|prerequisite ˌpriːˈrekwəzɪt|privilege ˈprɪvəlɪdʒ
prohibit proʊˈhɪbɪt|profitable ˈprɑːfɪtəbəl|prominent ˈprɑːmɪnənt|promising ˈprɑːmɪsɪŋ|rapid ˈræpɪd|readily ˈredɪli|recovery rɪˈkʌvəri|reminiscent ˌremɪˈnɪsənt|requirement rɪˈkwaɪərmənt|retire rɪˈtaɪər|rudimentary ˌruːdɪˈmentəri|satisfaction ˌsætɪsˈfækʃən
satisfied ˈsætɪsfaɪd|satisfy ˈsætɪsfaɪ|self-confident ˌselfˈkɑːnfɪdənt|seminar ˈsemɪnɑːr|sentiment ˈsentɪmənt|significance sɪɡˈnɪfɪkəns|solid ˈsɑːlɪd|spinach ˈspɪnɪtʃ|steadily ˈstedɪli|speculate ˈspekjuleɪt|stimulate ˈstɪmjuleɪt|subsequent ˈsʌbsɪkwənt
substitute ˈsʌbstɪtuːt|superb suːˈpɜːrb|superior suːˈpɪriər|supreme suːˈpriːm|transfer trænsˈfɜːr|transform trænsˈfɔːrm|translation trænzˈleɪʃən|tuition tuˈɪʃən|ultimate ˈʌltɪmət|ultimately ˈʌltɪmətli|unemployed ˌʌnɪmˈplɔɪd|unite juˈnaɪt
utilities juːˈtɪlətiz|valuable ˈvæljuəbəl|vegan ˈviːɡən|victim ˈvɪktɪm|vinegar ˈvɪnɪɡər|vivid ˈvɪvɪd|withdrawal wɪðˈdrɔːəl|worldwide ˌwɜːrldˈwaɪd|worthwhile ˌwɜːrθˈwaɪl
worried ˈwɜːrid|worry ˈwɜːri|comfortable ˈkʌmftərbəl|incorrect ˌɪnkəˈrekt|outside ˌaʊtˈsaɪd|rigid ˈrɪdʒɪd|inaccurate ɪnˈækjərət|obey oʊˈbeɪ|interested ˈɪntrɪstɪd|interesting ˈɪntrɪstɪŋ|temporarily ˌtempəˈrerəli|difficulty ˈdɪfɪkəlti|accident ˈæksɪdənt|accidentally ˌæksɪˈdentəli
emigrate ˈemɪɡreɪt|immigrate ˈɪmɪɡreɪt|physician fɪˈzɪʃən|biscuit ˈbɪskɪt|dogs dɔːɡz|because bɪˈkɔːz|belong bɪˈlɔːŋ|bought bɔːt|benefit ˈbenɪfɪt|inquiry ɪnˈkwaɪəri|instructor ɪnˈstrʌktər|noisily ˈnɔɪzɪli
courageous kəˈreɪdʒəs|uneven ʌnˈiːvən|misplace ˌmɪsˈpleɪs|triumph ˈtraɪʌmf|indoors ˌɪnˈdɔːrz|beautifully ˈbjuːtɪfli|difference ˈdɪfrəns|beautiful ˈbjuːtɪfəl|different ˈdɪfrənt|fantastic fænˈtæstɪk|unknown ˌʌnˈnoʊn|tired ˈtaɪərd|inquire ɪnˈkwaɪər|moreover mɔːrˈoʊvər|shampoo ʃæmˈpuː""".replace('\n', '|').split('|'))
# только эти записи меняем: у слова бывает второе, верное произношение (OVERCOME-глагол, research-глагол)
ONLY = {'present': ('priˈzent', 'prɪˈzent'), 'record': ('rəˈkɔːrd', 'rɪˈkɔːrd'), 'refuse': ('rəˈfjuːz', 'rɪˈfjuːz'), 'upgrade': ('əpˈɡreɪd', 'ˌʌpˈɡreɪd')}

# Окончания — одинаково во всех словах: -tion /ʃən/, -ble /bəl/, -ist /ɪst/, -age /ɪdʒ/, -ity /əti/, -ify /ɪfaɪ/ (24.12.2026). В исходном словаре было то так, то так
C = 'pbtdkɡfvθðszʃʒmnŋ'
SYLLABIC = [(f'(?<=[{C}])l(?=$|[ˈˌ]?[dzstmnfvkɡpbθʃʒwh])', 'əl'), ('(?<=[pbtdkɡfvθðszʃʒ])n(?=$|əl|[ˈˌ]?[tdszlmkɡfvpbθʃʒw])', 'ən'), ('(?<=[zðʒsθ])m(?=$|z)', 'əm')]
ET = set('market supermarket planet pocket carpet wallet closet blanket basket bucket gadget target interpret packet'.split())
IN = set('vitamin muffin imagine ruin dolphin engine origin discipline cabin'.split())
ENDINGS = [   # какие слова, что в транскрипции, на что
    ('age[sd]?$', 'ədʒ(?=$|d$|ɪz$)', 'ɪdʒ'), ('ists?$', 'əst(?=s?$)', 'ɪst'), ('[^aeiou]ests?$', 'əst(?=s?$)', 'ɪst'), ('ed$', '(?<=[td])əd$', 'ɪd'), ('es$', '(?<=[szʃʒ])əz$', 'ɪz'),
    ('i(fy|fie[sdr]|fying|fications?|fice)$', 'əf(?=aɪ|[əɪ]ˈk)', 'ɪf'), ('ifications?$', 'ɪfəˈk', 'ɪfɪˈk'), ('i[cgdntvpm]at(e[sd]?|ing|ors?|ive|ively|ions?|ional)$', 'ə(?=ˈ?[kɡdntvpm]eɪ)', 'ɪ'),
    ('(ice|is|ices)$', 'əs$', 'ɪs'), ('.{4}it(y|ies)$', 'ɪti(?=z?$)', 'əti'), ('ical(ly)?$', 'ək(?=əl$|li$)', 'ɪk'), ('less$', 'lɪs$', 'ləs'), ('ibl[ey]$', 'ɪb(?=əl$|li$)', 'əb')]

def endings(w, ipa):
    ipa = re.sub('(?<![aɔeo])ɪər', 'ɪr', re.sub('(?<![aoə])ʊər', 'ʊr', ipa.replace('eər', 'er')))   # в американском r вместо скользящего гласного: /ker/, /klɪr/
    for a, b in SYLLABIC: ipa = re.sub(a, b, ipa)
    if w in ET or w[:-1] in ET: ipa = re.sub('ət(?=s?$)', 'ɪt', ipa)
    if w in IN: ipa = re.sub('ən$', 'ɪn', ipa)
    for a, b, c in ENDINGS:
        if re.search(a, w): ipa = re.sub(b, c, ipa)
    return ipa

def fix(word, ipa):
    w = word.lower().strip('.,?!…')
    if w in ONLY and ipa == ONLY[w][0]: return ONLY[w][1]
    if w in FIX:   # во фразе ударение остаётся таким, как было: /ˌiːvən ˈðoʊ/, /ˌkæts ənd ˈdɔːɡz/
        x = FIX[w]
        if ipa[0] in 'ˈˌ' and not re.search('[ˈˌ]', x): return ipa[0] + x
        return 'ˌ' + x[1:] if x[0] == 'ˈ' and ipa[0] == 'ˌ' and 'ˈ' not in ipa else x
    return endings(w, 'ʌn' + ipa[2:] if w.startswith('un') and re.match('ən', ipa) else ipa)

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
            if len(a) != len(b): a = [''] * len(b)   # фраза записана иначе — правим только окончания
            new = ' '.join('əv' if y == 'ʌv' and len(b) > 1 else fix(x, y) for x, y in zip(a, b))   # of во фразе — слабое
            if new != c[k]: c[k] = new; n += 1; changed = True
        lines[i] = '\t'.join(c)
    if changed: open(f, 'w', encoding='utf-8', newline='').write('\n'.join(lines))
print('исправлено транскрипций:', n)
