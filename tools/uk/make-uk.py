#!/usr/bin/env python3
"""Британский английский: src/content/en/uk.tsv — написание (colour, centre) и транскрипция (/ˈwɔːtə/) для выбора «Британия».
Американская транскрипция из таблиц переводится по правилам (oʊ → əʊ, r только перед гласной, bath → bɑːθ, lot → lɒt, new → njuː),
а спорные места решает словарь произношения. Запуск после новых слов:
  python3 tools/uk/make-uk.py <папка со словарями> && python3 tools/make-sw.py
Словари (MIT): britfone.main.3.0.1.csv — github.com/JoseLlarena/Britfone, en_UK.txt — github.com/open-dict-data/ipa-dict.
Исключения — строка O ниже. Написание — SPELL и PHRASES."""
import csv,glob,os,re,sys
B={}
for l in open(os.path.join(sys.argv[1],'britfone.main.3.0.1.csv'),encoding='utf-8'):
    w,p=l.rstrip('\n').split(', ',1);B.setdefault(re.sub(r'\(\d+\)','',w).lower(),[]).append(p.split())
D={}
for l in open(os.path.join(sys.argv[1],'en_UK.txt'),encoding='utf-8'):
    w,p=l.rstrip('\n').split('\t');D[w.lower()]=[x.strip().strip('/') for x in p.split(',')]
N={'ɐ':'ʌ','ɛ':'e','ɛə':'eə','ɹ':'r','g':'ɡ','ʊə':'ʊə'}
def nb(ph):
    out=[]
    for x in ph:
        s=x[0] if x[0] in 'ˈˌ' else '';y=x.lstrip('ˈˌ');out.append((s,N.get(y,y)))
    return out
VOW='iː ɪə ʊə eə əʊ eɪ aɪ aʊ ɔɪ uː ɔː ɑː ɜː ɒ æ ʌ e ə ɪ i ʊ u a'.split()
PH=re.compile('|'.join(sorted(VOW+['tʃ','dʒ']+list('pbtdkɡfvθðszʃʒhmnŋlrjw'),key=len,reverse=True)))
def toks(s):   # -> [(stress,phoneme)] со знаком ударения у гласного слога
    out=[];st=''
    for part in re.split('([ˈˌ])',s):
        if part in('ˈ','ˌ'):st=part;continue
        for p in PH.findall(part):
            if p in VOW and st:out.append((st,p));st=''
            else:out.append(('',p))
    return out
def cost(a,b):
    (sa,x),(sb,y)=a,b;c=0
    if x!=y:
        c=1.0
        if {x,y}in({'ə','ɪ'},{'i','ɪ'},{'i','iː'},{'ʊə','ɔː'},{'u','uː'},{'ə','ʌ'},{'ʊ','ə'},{'u','ʊ'},{'ə','e'}):c=.4
        elif (x in VOW)!=(y in VOW):c=1.8
    if x in VOW and y in VOW and (sa=='ˈ')!=(sb=='ˈ'):c+=.6
    elif sa!=sb:c+=.05
    return c
def dist(a,b):
    p=[0]
    for y in b:p.append(p[-1]+(.35 if y[1]=='ə' else .9))
    for x in a:
        q=[p[0]+(.35 if x[1]=='ə' else .9)]
        for j,y in enumerate(b):q.append(min(q[j]+(.35 if y[1]=='ə' else .9),p[j+1]+(.35 if x[1]=='ə' else .9),p[j]+cost(x,y)))
        p=q
    return p[-1]
V='[iɪʊeəaɔuɑɜɒæʌ]'
def base(s):
    s=s.replace('oʊ','əʊ').replace('ɛ','e').replace('ɝ','ɜːr').replace('ɚ','ər').replace('ɹ','r').replace('g','ɡ').replace('ɾ','t')
    s=re.sub('ɑ(?!ː)','ɑː',s);s=re.sub('ɔ(?![ːɪ])','ɔː',s)
    return s
# слабый слог в конце: market, office, engine — /ɪ/; climate, happiness, useless, tablet, foreign — /ə/ (как в Oxford)
WEAK=re.compile('((ck|k|g|p|an|wall|os|po|v|m|c)et|it|is|in|ine|ice|age|ege|ip|im|ange|enge|oem)s?$')
# места, где британский отличается: (образец, варианты; первый — по умолчанию)
def options(s,word):
    R='(?=[ˈˌ]?'+V+')'   # r перед гласной
    rules=[
     (r'ˌeri(?=$|z)',['əri','ri']),(r'ˌɔːri(?=$|z)',['əri','ri']),(r'(?<=[a-zʃʒθð])eri(?=$)',['əri','eəri','eri'] if len(word)>6 else ['eri','eəri']),(r'(aɪ|aʊ)r(?!'+V+')',['aɪə']),
     (r'(?<=[ətɡdn])ɔːri(?=$|z$)',['ɔːri','əri']),
     (r'ˌeri(?=[a-zə])',['ˌeri','ərɪ','ˌeəri']),
     (r'(?<=t)[ɪə]ˈzeɪʃ',['aɪˈzeɪʃ']),(r'[ɪə]ˈzeɪʃ',['aɪˈzeɪʃ']),
     (r'ɜːr'+R,['ʌr','ɜːr']),(r'ɜːr',['ɜː']),(r'ər'+R,['ər','r']),(r'ər',['ə']),
     (r'ɪr'+R,['ɪər','ɪr']),(r'ɪr',['ɪə']),(r'er'+R,['eər','er','ær']),(r'er',['eə']),(r'ʊr'+R,['ʊər','ɔːr']),(r'ʊr',['ʊə','ɔː']),
     (r'(?:ɔː|əʊ)r'+R,['ɔːr','ɒr']),(r'(?:ɔː|əʊ)r',['ɔː']),(r'ɑːr'+R,['ɑːr','ɒr']),(r'ɑːr',['ɑː']),(r'ær',['ær','eər']),
     (r'(aɪ|aʊ)ər'+R,None),(r'r'+R,['r']),(r'r',['']),
     (r'ɑː$',['ɑː']),(r'ɑː',['ɒ','ɑː','ɔː','æ']),(r'ɔː',['ɔː','ɒ']),(r'æ',['æ','ɑː']),
     (r'(?<=[tdnslzθ])uː',['uː','juː']),(r'(?<=[tdnslzθ])ˈuː',['ˈuː']),(r'(?<=[^ː])əl$',['əl','aɪl']),(r'ʌ',['ʌ','ɒ']),
     (r'eɪ',['eɪ','ɑː'] if len(word)<9 else ['eɪ']),(r'iː',['iː']),(r'aɪ',['aɪ','ɪ']),(r'ə(?=st$|zmənt|t(?:uː|u|juː)d|d$|z$)',['ə','ɪ']),(r'ə(?=[^iɪeæɑɒɔʊuʌəaoɜjr]+$)',['ə','ɪ'] if WEAK.search(word) else ['ə']),(r'(?<=[tdnslz])u(?!ː)(?=$|[^əeɪ])',['u','juː','uː']),(r'(?<![aeɔ])e',['e','iː'] if len(word)<9 else ['e'])]
    comp=[(re.compile(a),b) for a,b in rules if b]
    i=0;segs=[]
    while i<len(s):
        for rx,o in comp:
            m=rx.match(s,i)
            if m and m.end()>i:
                segs.append(o);i=m.end();break
        else:segs.append([s[i]]);i+=1
    return segs
ON=set('p b t d k ɡ f v θ ð s z ʃ ʒ h m n l r j w tʃ dʒ'.split())
CL={'pl','pr','pj','bl','br','bj','tr','tj','tw','dr','dj','dw','kl','kr','kw','kj','ɡl','ɡr','ɡw','fl','fr','fj','vj','θr','sp','st','sk','sm','sn','sl','sw','sf','ʃr','mj','nj','hj','lj','spr','spl','str','skr','skw','stj','spj','θj','sj'}
def direct(ph):
    t=nb(ph);out=[]
    for i,(st,x) in enumerate(t):
        if st:
            k=len(out);on=[]
            while k>0 and out[k-1] in ON and (len(on)==0 or ''.join([out[k-1]]+on) in CL):on.insert(0,out[k-1]);k-=1
            # один закрытый слог после краткой гласной не ломаем
            out.insert(k,st)
        out.append(x)
    return ''.join(out)
O="reschedule ˌriːˈʃedjuːl|address əˈdres|aluminum ˌæljəˈmɪniəm|aluminium ˌæljəˈmɪniəm|audience ˈɔːdiəns|ballet ˈbæleɪ|baton ˈbætɒn|blouse blaʊz|buffet ˈbʊfeɪ|clerk klɑːk|cigarette ˌsɪɡəˈret|cashier kæˈʃɪə|debris ˈdebriː|debut ˈdeɪbjuː|detailed ˈdiːteɪld|dictate dɪkˈteɪt|dictator dɪkˈteɪtə|docile ˈdəʊsaɪl|dove dʌv|either ˈaɪðə|neither ˈnaɪðə|excursion ɪkˈskɜːʃən|familiar fəˈmɪliə|frustrated frʌˈstreɪtɪd|frustrating frʌˈstreɪtɪŋ|frustrate frʌˈstreɪt|garage ˈɡærɑːʒ|glorious ˈɡlɔːriəs|herb hɜːb|insecure ˌɪnsɪˈkjʊə|laboratory ləˈbɒrətri|leisure ˈleʒə|magazine ˌmæɡəˈziːn|missile ˈmɪsaɪl|futile ˈfjuːtaɪl|hostile ˈhɒstaɪl|fertile ˈfɜːtaɪl|agile ˈædʒaɪl|sterile ˈsteraɪl|fragile ˈfrædʒaɪl|mobile ˈməʊbaɪl|volatile ˈvɒlətaɪl|versatile ˈvɜːsətaɪl|reconcile ˈrekənsaɪl|nonchalant ˈnɒnʃələnt|partisan ˌpɑːtɪˈzæn|penchant ˈpɒŋʃɒŋ|placate pləˈkeɪt|predecessor ˈpriːdɪsesə|premier ˈpremiə|proceeds ˈprəʊsiːdz|progress ˈprəʊɡres|process ˈprəʊses|processor ˈprəʊsesə|processing ˈprəʊsesɪŋ|pronunciation prəˌnʌnsiˈeɪʃən|protester prəˈtestə|querulous ˈkwerələs|real rɪəl|refugee ˌrefjuˈdʒiː|rotate rəʊˈteɪt|scenario səˈnɑːriəʊ|schedule ˈʃedjuːl|shone ʃɒn|spectator spekˈteɪtə|status ˈsteɪtəs|suggest səˈdʒest|suggests səˈdʒests|suggestion səˈdʒestʃən|temporarily ˈtempərərəli|thorough ˈθʌrə|thoroughly ˈθʌrəli|translate trænzˈleɪt|translation trænzˈleɪʃən|trauma ˈtrɔːmə|vaccine ˈvæksiːn|verbose vɜːˈbəʊs|width wɪdθ|withdrawal wɪðˈdrɔːəl|yogurt ˈjɒɡət|figure ˈfɪɡə|figures ˈfɪɡəz|ceremony ˈserəməni|testimony ˈtestɪməni|authority ɔːˈθɒrəti|particularly pəˈtɪkjələli|research rɪˈsɜːtʃ|administrative ədˈmɪnɪstrətɪv|legislative ˈledʒɪslətɪv|squirrel ˈskwɪrəl|era ˈɪərə|usage ˈjuːsɪdʒ|drawer drɔː|during ˈdjʊərɪŋ|duration djuˈreɪʃən|endure ɪnˈdjʊə|mature məˈtʃʊə|union ˈjuːniən|unite juˈnaɪt|baseball ˈbeɪsbɔːl|sightseeing ˈsaɪtsiːɪŋ|marry ˈmæri|marathon ˈmærəθən|sacrosanct ˈsækrəʊsæŋkt|surveillance sɜːˈveɪləns|diagnose ˈdaɪəɡnəʊz|idiosyncrasy ˌɪdiəˈsɪŋkrəsi|kangaroo ˌkæŋɡəˈruː|chagrin ˈʃæɡrɪn|amenable əˈmiːnəbəl|romance rəʊˈmæns|espouse ɪˈspaʊz|coincide ˌkəʊɪnˈsaɪd|impasse ˈæmpɑːs|obdurate ˈɒbdjərət|eraser ɪˈreɪzə|transient ˈtrænziənt|vase vɑːz|tomato təˈmɑːtəʊ|adult ˈædʌlt|advertisement ədˈvɜːtɪsmənt|zebra ˈzebrə|privacy ˈprɪvəsi|vitamin ˈvɪtəmɪn|route ruːt|semi ˈsemi|lieutenant lefˈtenənt|z zed|patriot ˈpætriət|patriotic ˌpætriˈɒtɪk|weekend ˌwiːkˈend|café ˈkæfeɪ|cafe ˈkæfeɪ|controversy ˈkɒntrəvɜːsi|been biːn|ate et|says sez|again əˈɡen|tourist ˈtʊərɪst|medicine ˈmedsən|restaurant ˈrestrɒnt|strawberry ˈstrɔːbəri|raspberry ˈrɑːzbəri|inquiry ɪnˈkwaɪəri|brochure ˈbrəʊʃə|chauffeur ˈʃəʊfə|massage ˈmæsɑːʒ|perfume ˈpɜːfjuːm|moustache məˈstɑːʃ|mustache məˈstɑːʃ|pajamas pəˈdʒɑːməz|shampoo ʃæmˈpuː|ambition æmˈbɪʃən|ambitious æmˈbɪʃəs|expert ˈekspɜːt|accept əkˈsept|pandemic pænˈdemɪk|fantastic fænˈtæstɪk|transport trænˈspɔːt|transform trænsˈfɔːm|transfer trænsˈfɜː|preside prɪˈzaɪd|prestigious preˈstɪdʒəs|juxtapose ˌdʒʌkstəˈpəʊz|somewhat ˈsʌmwɒt|seriously ˈsɪəriəsli|cordial ˈkɔːdiəl|raw rɔː|poor pɔː|portrait ˈpɔːtrət|prohibit prəˈhɪbɪt|really ˈrɪəli|idea aɪˈdɪə|ideas aɪˈdɪəz|vacation vəˈkeɪʃən|basketball ˈbɑːskɪtbɔːl|captain ˈkæptɪn|giraffe dʒəˈrɑːf|vocabulary vəˈkæbjələri|mom mʌm|moms mʌmz|math mæθs|upstairs ˌʌpˈsteəz|bathtub ˈbɑːθtʌb|toilet ˈtɔɪlət|confrontation ˌkɒnfrʌnˈteɪʃən|february ˈfebruəri|aftermath ˈɑːftəmæθ|broadcaster ˈbrɔːdkɑːstə|exasperate ɪɡˈzɑːspəreɪt|classmate ˈklɑːsmeɪt|version ˈvɜːʃən|worldwide ˌwɜːldˈwaɪd|got ɡɒt|water ˈwɔːtə|entrepreneur ˌɒntrəprəˈnɜː|adherent ədˈhɪərənt|bargain ˈbɑːɡən|belligerent bəˈlɪdʒərənt|beneficiary ˌbenɪˈfɪʃəri|apparatus ˌæpəˈreɪtəs|assiduous əˈsɪdjuəs|harassment ˈhærəsmənt|brusque bruːsk|cafeteria ˌkæfəˈtɪəriə|calorie ˈkæləri|conversion kənˈvɜːʃən|deference ˈdefərəns|deleterious ˌdeləˈtɪəriəs|dishonest dɪsˈɒnɪst|discourage dɪsˈkʌrɪdʒ|electronic ɪˌlekˈtrɒnɪk|endearing ɪnˈdɪərɪŋ|enthusiasm ɪnˈθjuːziæzəm|enthusiast ɪnˈθjuːziæst|evolution ˌiːvəˈluːʃən|evolutionary ˌiːvəˈluːʃənəri|fiancé fiˈɒnseɪ|freelance ˈfriːlɑːns|glacier ˈɡlæsiə|glory ˈɡlɔːri|imagery ˈɪmɪdʒəri|long-standing ˌlɒŋ_ˈstændɪŋ|long-term ˌlɒŋ_ˈtɜːm|long-time ˈlɒŋ_taɪm|niche niːʃ|perseverance ˌpɜːsəˈvɪərəns|princess ˌprɪnˈses|prohibitive prəˈhɪbətɪv|reprimand ˈreprɪmɑːnd|respite ˈrespaɪt|resume ˈrezjumeɪ|reverence ˈrevərəns|steadfast ˈstedfɑːst|storage ˈstɔːrɪdʒ|tuition tjuˈɪʃən|worthwhile ˌwɜːθˈwaɪl|your jɔː|yours jɔːz|yourself jɔːˈself|yourselves jɔːˈselvz|you're jɔː|was wɒz|obey əˈbeɪ"
OV=dict(x.rsplit(' ',1) for x in O.split('|'))
OV2={('record','ˈrekərd'):'ˈrekɔːd'}   # только для этой американской записи: у глагола другое произношение
TR=[]
def one(word,us):
    w=word.lower().strip(".,?!…").replace('’',"'")
    segs=options(base(us),w)
    refs=[nb(p) for p in B.get(w,[])];src='brit'
    more=[]
    for q in refs:
        z=[]
        for st,x in q:
            if x in('ɪə','ʊə') and not st:z+=[(st,'i' if x=='ɪə' else 'u'),('','ə')]
            else:z.append((st,x))
        if z!=q:more.append(z)
    refs+=more
    if (w,us) in OV2:return OV2[w,us],0,'ov'
    if w in OV:return OV[w].replace('_',' '),0,'ov'
    if not refs and w in D and len(w)>3:
        refs=[toks(x.replace('ɐ','ʌ').replace('ɹ','r').replace('g','ɡ').replace('ɛ','e')) for x in D[w]];src='dict'
    default=''.join(o[0] for o in segs)
    if not refs:return default,0,'rule'
    # жадный подбор: по одному месту
    cur=[0]*len(segs);j=lambda c:''.join(segs[i][c[i]] for i in range(len(segs)))
    def sc(c):
        t=toks(j(c));return min(dist(t,r) for r in refs)+.02*sum(1 for x in c if x)
    best=sc(cur)
    if src=='dict':   # словарь грубее: только выбор ɒ/ɑː/ɔː, æ/ɑː, j
        ok=[i for i,o in enumerate(segs) if len(o)>1 and o[0] not in('æ','ə','ɪ','e','eɪ','iː','aɪ')]
    else:ok=[i for i,o in enumerate(segs) if len(o)>1]
    for _ in range(3):
        ch=False
        for i in ok:
            for k in range(len(segs[i])):
                if k==cur[i]:continue
                c=cur[:];c[i]=k;v=sc(c)
                if v<best-1e-6:best,cur,ch=v,c,True
        if not ch:break
    return j(cur),best,src

SPELL = dict(x.split('>') for x in """aluminum>aluminium analyze>analyse analyzed>analysed antagonize>antagonise antagonized>antagonised apologize>apologise apologized>apologised appetizer>appetiser authorize>authorise authorized>authorised behavior>behaviour canceled>cancelled canceling>cancelling catalog>catalogue center>centre characterize>characterise characterized>characterised civilization>civilisation color>colour colored>coloured colorful>colourful colors>colours councilor>councillor counseling>counselling counselor>counsellor cozy>cosy criticize>criticise criticized>criticised defense>defence demeanor>demeanour emphasize>emphasise emphasized>emphasised endeavor>endeavour enroll>enrol favor>favour favorable>favourable favorite>favourite fiber>fibre flavor>flavour fulfill>fulfil galvanize>galvanise galvanized>galvanised globalization>globalisation gray>grey harbor>harbour honor>honour humor>humour jeopardize>jeopardise jewelry>jewellery judgment>judgement labor>labour license>licence liter>litre liters>litres math>maths maximize>maximise memorize>memorise meters>metres minimize>minimise mobilize>mobilise mobilizing>mobilising modernize>modernise mom>mum neighbor>neighbour neighborhood>neighbourhood neighboring>neighbouring neighbors>neighbours offense>offence organization>organisation organizational>organisational organize>organise organized>organised organizer>organiser organizers>organisers pajamas>pyjamas percent>per_cent plagiarize>plagiarise plagiarized>plagiarised practiced>practised practicing>practising privatization>privatisation program>programme quarreling>quarrelling realization>realisation realize>realise realized>realised recognize>recognise recognized>recognised rumor>rumour rumors>rumours scrutinize>scrutinise scrutinized>scrutinised skeptical>sceptical specialize>specialise specialized>specialised stabilize>stabilise stabilized>stabilised summarize>summarise summarized>summarised tantalizing>tantalising theater>theatre tire>tyre tires>tyres traveled>travelled travelers>travellers traveling>travelling tumor>tumour utilize>utilise utilized>utilised gotten>got""".split())
PHRASES = {'you practice': 'you practise', 'you [practice]': 'you [practise]', 'to practice': 'to practise', 'should [practice]': 'should [practise]'}

ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DIR=os.path.join(ROOT,'src/content/en')
pairs={}
for f in sorted(glob.glob(DIR+'/groups/*.tsv'))+[DIR+'/words.tsv']:
    if f.endswith('british-american.tsv'):continue   # там пары и есть британское — американское
    for r in csv.DictReader([l for l in open(f,encoding='utf-8') if not l.startswith('#')],delimiter='\t',quoting=3):
        for k in r:
            if not k or not r[k]:continue
            t=r.get('word') if k=='ipa' else r.get(k[:-4]) if k.endswith('_ipa') else r.get('v'+k[3]) if re.fullmatch('ipa[123]',k) else None
            if t:pairs[(t.strip(),r[k].strip())]=1
def link(us,uk):   # во фразе: r перед гласной слышно (after all /ˌɑːftər ˈɔːl/), ударение не теряем (real estate)
    if len(us)<2:return uk[0]   # одно слово: ударение своё (weekend, princess)
    for k,(a,b) in enumerate(zip(us,uk)):
        if a[0] in'ˈˌ':uk[k]=b=a[0]+b.lstrip('ˈˌ') if b[0] in'ˈˌ' or not re.search('[ˈˌ]',b) else b
        if k+1<len(us) and a[-1]=='r' and b[-1]!='r' and re.match('[ˈˌ]?'+V,uk[k+1]):uk[k]=b+'r'
    return' '.join(uk)
out=[]
for (t,i) in sorted(pairs):
    tw,ti=t.split(),i.split()
    if len(tw)==len(ti):
        u=link(ti,[one('' if len(tw)>1 and b in('tə','ə','ən','əv','ðə','fər','ənd','ət','frəm','ər','jər','əz','kən','ði') else a,b)[0] for a,b in zip(tw,ti)])
    elif t.lower() in OV:u=OV[t.lower()].replace('_',' ')
    else:u=link(ti,[one('',b)[0] for b in ti])
    if t=='gotten':u='ɡɒt'
    if u!=i:out.append(f'i\t{t}\t{i}\t{u}')
with open(DIR+'/uk.tsv','w',encoding='utf-8') as fh:
    fh.write('# GENERATED by tools/uk/make-uk.py — британский английский. p, s — написание (фраза, слово): американское, британское; i — слово, американская и британская транскрипция.\n')
    for k,v in PHRASES.items():fh.write(f'p\t{k}\t{v}\n')
    for k,v in SPELL.items():fh.write(f's\t{k}\t{v.replace("_"," ")}\n')
    fh.write('\n'.join(out)+'\n')
print('uk.tsv: написание',len(SPELL),'· транскрипция',len(out),'из',len(pairs))
